const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const pool = require('../db');
const { pickLang } = require('../lib/lang');
const { optionalAuth, requireAuth } = require('../middleware/auth');
const { CIRCLE } = require('../lib/invites');
const { APP_TZ, WEEK_START, TODAY } = require('../lib/time');
const { AGE_GROUPS } = require('../curriculum/ageGroups');

// Minors are never on the public board, whatever their own flag says.
const MINORS = `(${AGE_GROUPS.filter(g => g.minor).map(g => `'${g.slug}'`).join(', ')})`;
const listed = a => `${a}.show_on_leaderboard AND COALESCE(${a}.age_group, '18+') NOT IN ${MINORS}`;

// The stored streak only resets on the next activity, so a streak broken
// days ago would still show. A streak is live while yesterday or today counts.
const liveStreak = a => `(CASE WHEN ${a}.last_streak_date >= ${TODAY} - 1 THEN ${a}.current_streak ELSE 0 END)`;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const router = Router();
const profileLimiter = rateLimit({ windowMs: 60_000, max: 120, standardHeaders: true, legacyHeaders: false });

const WEEK_CTE = `
  WITH weekly AS (
    SELECT x.user_id, SUM(x.amount)::int AS total_xp
      FROM xp_events x
      JOIN users hu ON hu.id = x.user_id AND ${listed('hu')}
     WHERE x.created_at >= ${WEEK_START}
     GROUP BY x.user_id
  )`;

// What each row shows about a learner besides the score it is ranked on.
const ROW_EXTRAS = a => `
  ${a}.total_xp AS lifetime_xp,
  ${liveStreak(a)}::int AS streak,
  (SELECT COUNT(*) FROM user_progress up WHERE up.user_id = ${a}.id AND up.is_completed)::int AS modules_completed,
  (SELECT COUNT(*) FROM user_achievements ua WHERE ua.user_id = ${a}.id)::int AS badges`;

const BOARDS = {
  week: {
    sql: `${WEEK_CTE}
      SELECT u.id AS user_id, u.display_name, u.avatar_emoji, w.total_xp AS score, ${ROW_EXTRAS('u')},
             RANK() OVER (ORDER BY w.total_xp DESC)::int AS rank
        FROM weekly w JOIN users u ON u.id = w.user_id
       WHERE ${listed('u')}
       ORDER BY rank, u.id LIMIT $1 OFFSET $2`,
    mine: `${WEEK_CTE}
      SELECT CASE WHEN EXISTS (SELECT 1 FROM weekly WHERE user_id = $1)
             THEN (SELECT COUNT(*)::int + 1 FROM weekly w
                    WHERE w.total_xp > (SELECT total_xp FROM weekly WHERE user_id = $1)) END AS rank`,
  },
  all: {
    sql: `
      SELECT u.id AS user_id, u.display_name, u.avatar_emoji, u.total_xp AS score, ${ROW_EXTRAS('u')},
             RANK() OVER (ORDER BY u.total_xp DESC)::int AS rank
        FROM users u
       WHERE u.total_xp > 0 AND ${listed('u')}
       ORDER BY rank, u.id LIMIT $1 OFFSET $2`,
    mine: `
      SELECT CASE WHEN me.total_xp > 0 AND ${listed('me')}
             THEN (SELECT COUNT(*)::int + 1 FROM users u WHERE ${listed('u')} AND u.total_xp > me.total_xp) END AS rank
        FROM users me WHERE me.id = $1`,
  },
  // Who keeps showing up: days in a row, ties broken by lifetime XP.
  streak: {
    sql: `
      SELECT u.id AS user_id, u.display_name, u.avatar_emoji, ${liveStreak('u')}::int AS score, ${ROW_EXTRAS('u')},
             RANK() OVER (ORDER BY ${liveStreak('u')} DESC)::int AS rank
        FROM users u
       WHERE ${liveStreak('u')} > 0 AND ${listed('u')}
       ORDER BY rank, u.total_xp DESC, u.id LIMIT $1 OFFSET $2`,
    mine: `
      SELECT CASE WHEN ${liveStreak('me')} > 0 AND ${listed('me')}
             THEN (SELECT COUNT(*)::int + 1 FROM users u
                    WHERE ${listed('u')} AND ${liveStreak('u')} > ${liveStreak('me')}) END AS rank
        FROM users me WHERE me.id = $1`,
  },
};

// Friends: the learner, who invited them and whom they invited, on this
// week's XP. The learner is always on their own board; the others only while
// they are listed (adults who did not opt out), as on the public boards.
const FRIENDS_SQL = `
  WITH circle AS (${CIRCLE}),
  weekly AS (
    SELECT x.user_id, SUM(x.amount)::int AS total_xp
      FROM xp_events x
     WHERE x.user_id IN (SELECT id FROM circle) AND x.created_at >= ${WEEK_START}
     GROUP BY x.user_id
  )
  SELECT u.id AS user_id, u.display_name, u.avatar_emoji, COALESCE(w.total_xp, 0)::int AS score, ${ROW_EXTRAS('u')},
         RANK() OVER (ORDER BY COALESCE(w.total_xp, 0) DESC)::int AS rank,
         COALESCE(u.id = (SELECT invited_by FROM users WHERE id = $1), false) AS invited_me
    FROM users u
    JOIN circle c ON c.id = u.id
    LEFT JOIN weekly w ON w.user_id = u.id
   WHERE u.id = $1 OR ${listed('u')}
   ORDER BY rank, u.total_xp DESC, u.id
   LIMIT 100`;

/**
 * GET /leaderboard/me — where the signed-in learner stands this week, for the
 * dashboard: rank, XP, how many are on the board, and the next learner up
 * with the gap to pass them. `listed: false` for learners kept off the board.
 */
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const { rows: [me] } = await pool.query(`SELECT ${listed('u')} AS listed FROM users u WHERE u.id = $1`, [req.user.id]);
    if (!me?.listed) return res.json({ listed: false });
    const { rows: [r] } = await pool.query(
      `${WEEK_CTE},
       mine AS (SELECT COALESCE((SELECT total_xp FROM weekly WHERE user_id = $1), 0) AS xp)
       SELECT (SELECT xp FROM mine)::int AS xp,
              CASE WHEN EXISTS (SELECT 1 FROM weekly WHERE user_id = $1)
                   THEN (SELECT COUNT(*)::int + 1 FROM weekly WHERE total_xp > (SELECT xp FROM mine)) END AS rank,
              (SELECT COUNT(*)::int FROM weekly) AS players,
              (SELECT json_build_object('user_id', u.id, 'display_name', u.display_name, 'xp', w.total_xp)
                 FROM weekly w JOIN users u ON u.id = w.user_id
                WHERE w.total_xp > (SELECT xp FROM mine)
                ORDER BY w.total_xp ASC, u.id LIMIT 1) AS ahead,
              (SELECT COUNT(*)::int FROM users WHERE invited_by = $1) AS invited`,
      [req.user.id]
    );
    const ahead = r.ahead ? { ...r.ahead, gap: r.ahead.xp - r.xp + 1 } : null;
    res.json({ listed: true, week: { xp: r.xp, rank: r.rank, players: r.players, ahead }, invited: r.invited });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /leaderboard?board=week|all|streak|friends — live rankings.
 *
 * `week` (default) sums this week's xp_events: a fresh league every Monday.
 * `all` ranks on users.total_xp; `streak` on the live day streak. Each row
 * carries `score` (what it is ranked on) and a little about the learner.
 * `period` is the older name of `board` and still accepted.
 */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const asked = req.query.board ?? req.query.period;
    if (asked === 'friends') {
      if (!req.user) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Sign in to see your friends board.' } });
      const { rows } = await pool.query(FRIENDS_SQL, [req.user.id]);
      const leaderboard = rows.map(r => ({ ...r, total_xp: r.score }));
      const my_rank = rows.find(r => r.user_id === req.user.id)?.rank ?? null;
      return res.json({ leaderboard, my_rank, board: 'friends', period: 'friends' });
    }
    const board = Object.hasOwn(BOARDS, asked) ? asked : 'week';
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);

    const { rows } = await pool.query(BOARDS[board].sql, [limit, offset]);
    let my_rank = null;
    if (req.user) {
      const { rows: me } = await pool.query(BOARDS[board].mine, [req.user.id]);
      my_rank = me[0]?.rank ?? null;
    }
    // `total_xp` kept for older clients: the score on XP boards.
    const leaderboard = rows.map(r => ({ ...r, total_xp: board === 'streak' ? r.lifetime_xp : r.score }));
    res.json({ leaderboard, my_rank, board, period: board });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /leaderboard/users/:id?lang= — what anyone may see about a learner on
 * the board: name, progress, streaks, badges, strongest topics and recent
 * activity. Only for learners who are listed (adults who did not opt out);
 * anyone else is "not found", so the route never confirms an account exists.
 * Never returns email, username or anything used to sign in.
 */
router.get('/users/:id', profileLimiter, async (req, res, next) => {
  try {
    const notFound = () => res.status(404).json({ error: { code: 'USER_NOT_FOUND', message: 'Learner not found.' } });
    if (!UUID_RE.test(req.params.id)) return notFound();
    const lang = pickLang(req.query);
    const id = req.params.id;

    const { rows: [u] } = await pool.query(
      `SELECT u.id, u.display_name, u.avatar_emoji, u.created_at AS joined_at, u.total_xp,
              ${liveStreak('u')}::int AS streak, u.longest_streak
         FROM users u WHERE u.id = $1 AND ${listed('u')}`,
      [id]
    );
    if (!u) return notFound();

    const [week, ranks, answers, achievements, domains, days, recent, wins] = await Promise.all([
      pool.query(`SELECT COALESCE(SUM(amount), 0)::int AS xp FROM xp_events WHERE user_id = $1 AND created_at >= ${WEEK_START}`, [id]),
      pool.query(
        `${WEEK_CTE}
         SELECT (SELECT COUNT(*)::int + 1 FROM users o WHERE ${listed('o')} AND o.total_xp > $2) AS all_rank,
                CASE WHEN EXISTS (SELECT 1 FROM weekly WHERE user_id = $1)
                THEN (SELECT COUNT(*)::int + 1 FROM weekly w WHERE w.total_xp > (SELECT total_xp FROM weekly WHERE user_id = $1)) END AS week_rank`,
        [id, u.total_xp]
      ),
      pool.query(`SELECT COALESCE(SUM(correct_count), 0)::int AS correct, COALESCE(SUM(wrong_count), 0)::int AS wrong FROM mistakes WHERE user_id = $1`, [id]),
      pool.query(`SELECT key, unlocked_at FROM user_achievements WHERE user_id = $1 ORDER BY unlocked_at DESC`, [id]),
      // Topics they have made real progress in, most complete first.
      pool.query(
        `SELECT d.slug, d.icon, d.title_${lang} AS title,
                COUNT(*) FILTER (WHERE up.is_completed)::int AS modules_completed,
                (SELECT COUNT(*) FROM modules mm WHERE mm.domain_id = d.id AND mm.is_published)::int AS modules_total
           FROM user_progress up
           JOIN modules m ON m.id = up.module_id
           JOIN domains d ON d.id = m.domain_id
          WHERE up.user_id = $1
          GROUP BY d.id
         HAVING COUNT(*) FILTER (WHERE up.is_completed) > 0
          ORDER BY COUNT(*) FILTER (WHERE up.is_completed)::float
                   / GREATEST((SELECT COUNT(*) FROM modules mm WHERE mm.domain_id = d.id AND mm.is_published), 1) DESC,
                   d.order_index
          LIMIT 4`,
        [id]
      ),
      // XP per day for the last 14 days (app timezone), zeros included.
      pool.query(
        `SELECT to_char(g.day, 'YYYY-MM-DD') AS day, COALESCE(SUM(x.amount), 0)::int AS xp
           FROM generate_series(${TODAY} - 13, ${TODAY}, interval '1 day') AS g(day)
           LEFT JOIN xp_events x ON x.user_id = $1
                AND (x.created_at AT TIME ZONE '${APP_TZ}')::date = g.day::date
          GROUP BY g.day ORDER BY g.day`,
        [id]
      ),
      pool.query(
        `SELECT x.kind, x.amount, x.created_at, m.title_${lang} AS module_title
           FROM xp_events x LEFT JOIN modules m ON m.id = x.module_id
          WHERE x.user_id = $1 ORDER BY x.created_at DESC LIMIT 5`,
        [id]
      ),
      pool.query(
        `SELECT (SELECT COUNT(*) FROM user_progress WHERE user_id = $1 AND is_completed)::int AS modules_completed,
                (SELECT COUNT(DISTINCT assessment_slug) FROM assessment_attempts WHERE user_id = $1 AND passed)::int AS checkpoints_passed,
                (SELECT COUNT(*) FROM challenge_progress WHERE user_id = $1 AND solved)::int AS challenges_solved,
                (SELECT MAX(score) FROM interview_sessions WHERE user_id = $1 AND finished_at IS NOT NULL)::int AS best_interview`,
        [id]
      ),
    ]);

    const { correct, wrong } = answers.rows[0];
    res.json({
      user: {
        id: u.id,
        display_name: u.display_name,
        avatar_emoji: u.avatar_emoji,
        joined_at: u.joined_at,
        total_xp: u.total_xp,
        week_xp: week.rows[0].xp,
        streak: u.streak,
        longest_streak: u.longest_streak,
      },
      ranks: { all: ranks.rows[0].all_rank, week: ranks.rows[0].week_rank },
      stats: {
        ...wins.rows[0],
        answers: correct + wrong,
        accuracy: correct + wrong ? Math.round((correct / (correct + wrong)) * 100) : null,
      },
      achievements: achievements.rows,
      domains: domains.rows,
      days: days.rows,
      recent: recent.rows,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
