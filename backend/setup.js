// English sits beside the curriculum (curriculum/en): attach it before anything reads it.
require('./curriculum/english').install();
const pool = require('./db');
const { seedData, DOMAINS, PATHS } = require('./curriculum');
const { validateExercise } = require('./lib/grade');

/**
 * Boot-time migration + curriculum seed. Idempotent: safe to run on every
 * start, against both an empty database and an existing v1 database.
 *
 * Schema story:
 *   v1  users / modules (category TEXT) / user_progress / leaderboard matview
 *   v2  paths + domains + modules.domain_id, modules.exercises[] (replaces the
 *       single `challenge`), xp_events (replaces total_xp bookkeeping),
 *       mistakes, user_achievements, streak/goal columns on users.
 *   Legacy `category` is kept in sync with domain slug as a rollback alias.
 */
async function setup() {
  console.log('Setting up database...');
  await pool.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

  /* ── 1. Base tables (v1) ─────────────────────────────────────────────── */
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      telegram_id        BIGINT UNIQUE,
      telegram_username  TEXT,
      username           TEXT UNIQUE,
      email              TEXT UNIQUE,
      password_hash      TEXT,
      display_name       TEXT NOT NULL,
      avatar_emoji       TEXT DEFAULT '🛡️',
      lang               TEXT NOT NULL DEFAULT 'uz',
      low_bandwidth_mode BOOLEAN NOT NULL DEFAULT false,
      total_xp           INTEGER NOT NULL DEFAULT 0,
      created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
      last_active_at     TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS modules (
      id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      slug         TEXT UNIQUE NOT NULL,
      title_uz     TEXT NOT NULL,
      title_ru     TEXT NOT NULL,
      content_uz   TEXT NOT NULL,
      content_ru   TEXT NOT NULL,
      category     TEXT NOT NULL,
      order_index  INTEGER NOT NULL DEFAULT 0,
      xp_reward    INTEGER NOT NULL DEFAULT 10,
      challenge    JSONB NOT NULL DEFAULT '{}'::jsonb,
      is_published BOOLEAN NOT NULL DEFAULT false,
      created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_progress (
      id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module_id       UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
      is_completed    BOOLEAN NOT NULL DEFAULT false,
      completed_at    TIMESTAMPTZ,
      xp_earned       INTEGER NOT NULL DEFAULT 0,
      attempts        INTEGER NOT NULL DEFAULT 0,
      last_attempt_at TIMESTAMPTZ,
      UNIQUE(user_id, module_id)
    )`);

  /* ── 2. v2 tables ────────────────────────────────────────────────────── */
  await pool.query(`
    CREATE TABLE IF NOT EXISTS paths (
      slug           TEXT PRIMARY KEY,
      icon           TEXT NOT NULL DEFAULT '🛡️',
      order_index    INTEGER NOT NULL DEFAULT 0,
      title_uz       TEXT NOT NULL,
      title_ru       TEXT NOT NULL,
      description_uz TEXT NOT NULL DEFAULT '',
      description_ru TEXT NOT NULL DEFAULT '',
      created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS domains (
      id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      slug           TEXT UNIQUE NOT NULL,
      path_slug      TEXT NOT NULL REFERENCES paths(slug) ON DELETE CASCADE,
      icon           TEXT NOT NULL DEFAULT '📘',
      order_index    INTEGER NOT NULL DEFAULT 0,
      title_uz       TEXT NOT NULL,
      title_ru       TEXT NOT NULL,
      description_uz TEXT NOT NULL DEFAULT '',
      description_ru TEXT NOT NULL DEFAULT '',
      created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS xp_events (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      amount      INTEGER NOT NULL CHECK (amount > 0),
      kind        TEXT NOT NULL,               -- lesson | correct | review
      module_id   UUID REFERENCES modules(id) ON DELETE SET NULL,
      exercise_id TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_xp_events_user ON xp_events (user_id, created_at DESC)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_xp_events_time ON xp_events (created_at DESC)`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS mistakes (
      user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module_id       UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
      exercise_id     TEXT NOT NULL,
      wrong_count     INTEGER NOT NULL DEFAULT 0,
      correct_count   INTEGER NOT NULL DEFAULT 0,
      last_wrong_at   TIMESTAMPTZ,
      last_attempt_at TIMESTAMPTZ,
      PRIMARY KEY (user_id, module_id, exercise_id)
    )`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_mistakes_user ON mistakes (user_id)`);

  // Append-only timeline of graded attempts. `mistakes` holds one running pair
  // of counters per (user, module, exercise); this table keeps every individual
  // verdict so a learner can see what they actually submitted and when.
  //
  // Written in the same statement sequence as `mistakes` (see recordAttempt),
  // so the timeline can never disagree with the aggregates. New table = new
  // columns of history only; attempts made before this shipped simply have no
  // rows, and the UI says so rather than inventing a past.
  //
  // NB the SQL comments below must not mention a column name in backticks: this
  // whole statement is itself a JS template literal, and one would end it early.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS exercise_attempts (
      id          BIGSERIAL PRIMARY KEY,
      user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module_id   UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
      exercise_id TEXT NOT NULL,
      correct     BOOLEAN NOT NULL,
      answered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      -- Ordering key supplied by the caller. A single review submission records
      -- several rows inside one request, where now() is identical for all of
      -- them; without this the order within a session depended on page size.
      seq         BIGINT NOT NULL DEFAULT 0
    )`);
  // The column was added to this table after it first shipped in a local build;
  // IF NOT EXISTS keeps an older database bootable.
  await pool.query(
    `ALTER TABLE exercise_attempts ADD COLUMN IF NOT EXISTS seq BIGINT NOT NULL DEFAULT 0`
  );
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_exercise_attempts_user_time
                      ON exercise_attempts (user_id, answered_at DESC, seq DESC, id DESC)`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_achievements (
      user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      key         TEXT NOT NULL,
      unlocked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, key)
    )`);

  /* ── 2b. Idempotency records (duplicate-safe mutations) ─────────────── */
  // One row per (user, operation, client key). The primary key is the
  // uniqueness guarantee; `runIdempotent` additionally takes an advisory lock on
  // the same tuple so concurrent duplicates serialise instead of racing.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS idempotency_keys (
      user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      scope        TEXT NOT NULL,
      key          TEXT NOT NULL,
      request_hash TEXT NOT NULL,
      status       SMALLINT NOT NULL DEFAULT 200,
      response     JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, scope, key)
    )`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_idempotency_created ON idempotency_keys (created_at)`);
  // Records only need to outlive realistic retry windows; bound growth.
  await pool.query(`DELETE FROM idempotency_keys WHERE created_at < now() - interval '7 days'`);

  // Single-use password reset tokens. Only a hash of the token is stored.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      token_hash TEXT PRIMARY KEY,
      user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL,
      used_at    TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_password_resets_user ON password_resets (user_id)`);
  await pool.query(`DELETE FROM password_resets WHERE expires_at < now() - interval '1 day'`);

  // Scored assessments: the server stores which questions it drew (refs), the
  // answers it received and the grade it computed. One open paper per
  // (user, assessment); pass-XP is unique per (user, assessment).
  await pool.query(`
    CREATE TABLE IF NOT EXISTS assessment_attempts (
      id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      assessment_slug TEXT NOT NULL,
      status          TEXT NOT NULL DEFAULT 'in_progress'
                      CHECK (status IN ('in_progress', 'submitted', 'expired')),
      refs            JSONB NOT NULL,
      answers         JSONB NOT NULL DEFAULT '[]'::jsonb,
      pass_mark       INTEGER NOT NULL,
      total           INTEGER NOT NULL,
      score           INTEGER,
      percent         INTEGER,
      passed          BOOLEAN,
      started_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
      expires_at      TIMESTAMPTZ NOT NULL,
      submitted_at    TIMESTAMPTZ
    )`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_assessment_attempts_user ON assessment_attempts (user_id, assessment_slug, started_at DESC)`);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS uq_assessment_one_open
        ON assessment_attempts (user_id, assessment_slug) WHERE status = 'in_progress'`);

  // Coding challenges (content lives in code). Results are SELF-REPORTED by the
  // browser runner — see lib/challenges.js for the trust model. Kept apart from
  // xp_events on purpose: unverified points must not reach the leaderboard.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS challenge_progress (
      user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      challenge_slug  TEXT NOT NULL,
      solved          BOOLEAN NOT NULL DEFAULT false,
      best_passed     INTEGER NOT NULL DEFAULT 0,
      attempts        INTEGER NOT NULL DEFAULT 0,
      first_solved_at TIMESTAMPTZ,
      PRIMARY KEY (user_id, challenge_slug)
    )`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS challenge_submissions (
      id             BIGSERIAL PRIMARY KEY,
      user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      challenge_slug TEXT NOT NULL,
      passed         INTEGER NOT NULL,
      total          INTEGER NOT NULL,
      solved         BOOLEAN NOT NULL,
      code           TEXT NOT NULL,
      created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_challenge_submissions_user ON challenge_submissions (user_id, challenge_slug, created_at DESC)`);
  // Mock interviews: one row per sitting. `plan` is the paper (question ids),
  // `answers` and the scores are written once, at finish.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS interview_sessions (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role_slug   TEXT NOT NULL,
      plan        JSONB NOT NULL,
      answers     JSONB,
      score       INTEGER,
      dims        JSONB,
      started_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
      deadline_at TIMESTAMPTZ NOT NULL,
      finished_at TIMESTAMPTZ
    )`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_interview_sessions_user ON interview_sessions (user_id, finished_at DESC)`);

  // Google / GitHub sign-in: one row per linked provider account. A user can
  // have several (and a password too); deleting the user removes them.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_identities (
      provider         TEXT NOT NULL,
      provider_user_id TEXT NOT NULL,
      user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      email            TEXT,
      created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (provider, provider_user_id)
    )`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_user_identities_user ON user_identities (user_id)`);

  /* ── 3. v2 columns ───────────────────────────────────────────────────── */
  for (const sql of [
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS email              TEXT UNIQUE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version   INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS age_group       TEXT`,
    `ALTER TABLE paths ADD COLUMN IF NOT EXISTS age_group       TEXT NOT NULL DEFAULT '18+'`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS current_streak  INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS longest_streak  INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS last_streak_date DATE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS daily_goal_xp   INTEGER NOT NULL DEFAULT 20`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS show_on_leaderboard BOOLEAN NOT NULL DEFAULT true`,
    // Invites: a learner's own code, and who brought them in (set once, after sign-up).
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS invited_by UUID REFERENCES users(id) ON DELETE SET NULL`,
    `CREATE INDEX IF NOT EXISTS idx_users_invited_by ON users (invited_by)`,
    `ALTER TABLE modules ADD COLUMN IF NOT EXISTS exercises JSONB`,
    `ALTER TABLE modules ALTER COLUMN challenge SET DEFAULT '{}'::jsonb`,
    `ALTER TABLE modules ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'lesson'`,
    `ALTER TABLE modules ADD COLUMN IF NOT EXISTS domain_id UUID REFERENCES domains(id) ON DELETE SET NULL`,
  ]) await pool.query(sql);

  /* ── 4. Leaderboard matview (v1, kept; routes now also serve live week
         queries from xp_events) ─────────────────────────────────────────── */
  const { rows: viewExists } = await pool.query(
    `SELECT 1 FROM pg_matviews WHERE matviewname = 'leaderboard'`
  );
  if (viewExists.length === 0) {
    await pool.query(`
      CREATE MATERIALIZED VIEW leaderboard AS
      SELECT u.id AS user_id, u.display_name, u.avatar_emoji, u.total_xp,
             RANK() OVER (ORDER BY u.total_xp DESC) AS rank,
             COUNT(up.module_id) FILTER (WHERE up.is_completed) AS modules_completed
        FROM users u
        LEFT JOIN user_progress up ON up.user_id = u.id
       GROUP BY u.id, u.display_name, u.avatar_emoji, u.total_xp
       ORDER BY u.total_xp DESC`);
    await pool.query(`CREATE UNIQUE INDEX idx_leaderboard_user_id ON leaderboard (user_id)`);
    await pool.query(`CREATE INDEX idx_leaderboard_rank ON leaderboard (rank)`);
  }

  /* ── 5. Curriculum seed (always upsert — content lives in code) ──────── */
  // English columns (third language). Filled by the seed below.
  for (const [table, cols] of [['paths', ['title', 'description']], ['domains', ['title', 'description']], ['modules', ['title', 'content']]]) {
    for (const c of cols) await pool.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${c}_en TEXT NOT NULL DEFAULT ''`);
  }
  const { paths, domains, modules } = seedData();

  for (const p of paths) {
    await pool.query(
      `INSERT INTO paths (slug, icon, order_index, title_uz, title_ru, description_uz, description_ru, age_group, title_en, description_en)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (slug) DO UPDATE SET
         icon = EXCLUDED.icon, order_index = EXCLUDED.order_index, age_group = EXCLUDED.age_group,
         title_uz = EXCLUDED.title_uz, title_ru = EXCLUDED.title_ru, title_en = EXCLUDED.title_en,
         description_uz = EXCLUDED.description_uz, description_ru = EXCLUDED.description_ru, description_en = EXCLUDED.description_en`,
      [p.slug, p.icon, p.order_index, p.title.uz, p.title.ru, p.description.uz, p.description.ru, p.age_group ?? '18+', p.title.en, p.description.en]
    );
  }
  for (const d of domains) {
    await pool.query(
      `INSERT INTO domains (slug, path_slug, icon, order_index, title_uz, title_ru, description_uz, description_ru, title_en, description_en)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (slug) DO UPDATE SET
         path_slug = EXCLUDED.path_slug, icon = EXCLUDED.icon, order_index = EXCLUDED.order_index,
         title_uz = EXCLUDED.title_uz, title_ru = EXCLUDED.title_ru, title_en = EXCLUDED.title_en,
         description_uz = EXCLUDED.description_uz, description_ru = EXCLUDED.description_ru, description_en = EXCLUDED.description_en`,
      [d.slug, d.path, d.icon, d.order_index, d.title.uz, d.title.ru, d.description.uz, d.description.ru, d.title.en, d.description.en]
    );
  }

  let seeded = 0;
  for (const m of modules) {
    const errs = [];
    m.exercises.forEach((ex, i) => errs.push(...validateExercise(ex, `${m.slug}/e#${i + 1}`)));
    if (errs.length) {
      errs.forEach(e => console.error(`  ✗ ${e}`));
      throw new Error(`curriculum module "${m.slug}" failed validation`);
    }

    await pool.query(
      `INSERT INTO modules
         (slug, title_uz, title_ru, content_uz, content_ru, category, order_index,
          xp_reward, exercises, kind, domain_id, is_published, title_en, content_en)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,
               (SELECT id FROM domains WHERE slug = $6), true, $11, $12)
       ON CONFLICT (slug) DO UPDATE SET
         title_uz = EXCLUDED.title_uz,   title_ru = EXCLUDED.title_ru,   title_en = EXCLUDED.title_en,
         content_uz = EXCLUDED.content_uz, content_ru = EXCLUDED.content_ru, content_en = EXCLUDED.content_en,
         category = EXCLUDED.category,   order_index = EXCLUDED.order_index,
         xp_reward = EXCLUDED.xp_reward, exercises = EXCLUDED.exercises,
         kind = EXCLUDED.kind,           domain_id = EXCLUDED.domain_id,
         is_published = true`,
      [m.slug, m.title.uz, m.title.ru, m.content.uz, m.content.ru,
       m.domain, m.order_index, m.xp_reward, JSON.stringify(m.exercises), m.kind, m.title.en, m.content.en]
    );
    seeded++;
  }

  /* ── 6. Legacy backfill ──────────────────────────────────────────────── */
  // Modules never covered by the curriculum: give them a domain from their
  // old free-text category so nothing orphans.
  await pool.query(`
    INSERT INTO domains (slug, path_slug, icon, order_index, title_uz, title_ru, title_en)
    SELECT DISTINCT lower(replace(m.category, '_', '-')), 'cybersecurity', '📘', 99,
           m.category, m.category, m.category
      FROM modules m
     WHERE m.domain_id IS NULL
       AND NOT EXISTS (SELECT 1 FROM domains d WHERE d.slug = lower(replace(m.category, '_', '-')))
  `);
  await pool.query(`
    UPDATE modules m SET domain_id = d.id
      FROM domains d
     WHERE m.domain_id IS NULL
       AND d.slug = lower(replace(m.category, '_', '-'))
  `);
  // Modules with no exercises yet (hand-inserted): convert v1 challenge JSON.
  await pool.query(`
    UPDATE modules SET exercises = jsonb_build_array(jsonb_build_object(
      'id', 'e1',
      'type', CASE challenge->>'type'
                WHEN 'multiple_choice' THEN 'mc'
                WHEN 'true_false' THEN 'tf'
                ELSE 'input' END,
      'q', jsonb_build_object('uz', challenge->>'question_uz', 'ru', challenge->>'question_ru'),
      'options', (SELECT COALESCE(jsonb_agg(jsonb_build_object(
                       'id', chr(97 + ord::int), 'uz', val, 'ru', val)), '[]'::jsonb)
                    FROM jsonb_array_elements_text(challenge->'options') WITH ORDINALITY t(val, ord)),
      'answer', challenge->>'correct_answer',
      'explain', jsonb_build_object('uz', challenge->>'explanation_uz', 'ru', challenge->>'explanation_ru')
    ))
    WHERE exercises IS NULL AND challenge ? 'question_uz'
  `);

  /* ── 7. XP trigger migration: xp_events is now the source of truth ───── */
  await pool.query(`DROP TRIGGER IF EXISTS trg_sync_user_xp ON user_progress`);
  await pool.query(`DROP TRIGGER IF EXISTS trg_sync_user_xp ON xp_events`);
  await pool.query(`
    CREATE OR REPLACE FUNCTION sync_user_xp() RETURNS TRIGGER LANGUAGE plpgsql AS $$
    BEGIN
      UPDATE users
         SET total_xp = (SELECT COALESCE(SUM(amount), 0) FROM xp_events WHERE user_id = NEW.user_id),
             last_active_at = now()
       WHERE id = NEW.user_id;
      RETURN NEW;
    END;
    $$`);
  await pool.query(`
    CREATE TRIGGER trg_sync_user_xp
    AFTER INSERT ON xp_events
    FOR EACH ROW EXECUTE FUNCTION sync_user_xp()`);

  // Lesson XP is awarded once per (user, module). Collapse any duplicates a
  // past race produced (keep the earliest), then let the index enforce it.
  await pool.query(`
    DELETE FROM xp_events x
     USING xp_events y
     WHERE x.kind = 'lesson' AND y.kind = 'lesson'
       AND x.user_id = y.user_id AND x.module_id = y.module_id
       AND (x.created_at, x.id) > (y.created_at, y.id)`);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS uq_xp_assessment_once
        ON xp_events (user_id, exercise_id) WHERE kind = 'assessment'`);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS uq_xp_lesson_once
        ON xp_events (user_id, module_id) WHERE kind = 'lesson'`);

  // One-time: import XP already earned under v1 rules, then recompute totals.
  await pool.query(`
    INSERT INTO xp_events (user_id, module_id, amount, kind, created_at)
    SELECT up.user_id, up.module_id, up.xp_earned, 'lesson', COALESCE(up.completed_at, now())
      FROM user_progress up
     WHERE up.xp_earned > 0
       AND NOT EXISTS (
         SELECT 1 FROM xp_events x
          WHERE x.user_id = up.user_id AND x.module_id = up.module_id AND x.kind = 'lesson')
    ON CONFLICT DO NOTHING`);
  await pool.query(`
    UPDATE users u
       SET total_xp = COALESCE((SELECT SUM(x.amount) FROM xp_events x WHERE x.user_id = u.id), 0)
     WHERE u.total_xp IS DISTINCT FROM
           COALESCE((SELECT SUM(x.amount) FROM xp_events x WHERE x.user_id = u.id), 0)`);

  console.log(`Database ready. Curriculum: ${seeded} modules, ${domains.length} domains, ${paths.length} paths.`);
}

module.exports = setup;
