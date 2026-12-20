/** Finding or creating the account behind a Google / GitHub sign-in. */
const USER_COLS = 'u.id, u.display_name, u.total_xp, u.lang, u.email, u.age_group, u.token_version';

/**
 * The account a provider identity signs in to:
 *   1. the one it was linked to before;
 *   2. otherwise the account with the same email, when the provider has
 *      verified that email AND that account has no password. Registration with
 *      a password does not verify the address, so linking into such an account
 *      would let whoever registered it first share the real owner's account.
 *      Those accounts get EMAIL_IN_USE: sign in with the password instead;
 *   3. otherwise a new account.
 * One transaction, holding a lock on this provider identity, so two parallel
 * callbacks for the same account cannot create two users.
 */
async function accountFor(pool, profile, lang) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [`oauth:${profile.provider}:${profile.id}`]);
    const linked = await client.query(
      `SELECT ${USER_COLS} FROM user_identities i JOIN users u ON u.id = i.user_id
        WHERE i.provider = $1 AND i.provider_user_id = $2`,
      [profile.provider, profile.id]
    );
    if (linked.rows.length) {
      await client.query(`UPDATE users SET last_active_at = now() WHERE id = $1`, [linked.rows[0].id]);
      await client.query('COMMIT');
      return { user: linked.rows[0], isNew: false };
    }

    let user = null;
    let isNew = false;
    if (profile.email) {
      const byEmail = await client.query(
        `SELECT ${USER_COLS}, (u.password_hash IS NOT NULL) AS has_password FROM users u WHERE u.email = $1 FOR UPDATE`,
        [profile.email]
      );
      if (byEmail.rows[0]?.has_password) {
        await client.query('ROLLBACK');
        const err = new Error('email belongs to a password account');
        err.code = 'EMAIL_IN_USE';
        throw err;
      }
      if (byEmail.rows[0]) {
        const { has_password, ...found } = byEmail.rows[0];
        user = found;
      }
    }
    if (!user) {
      const created = await client.query(
        `INSERT INTO users (email, display_name, lang) VALUES ($1, $2, $3)
         RETURNING id, display_name, total_xp, lang, email, age_group, token_version`,
        [profile.email, profile.name, lang]
      );
      user = created.rows[0];
      isNew = true;
    }
    await client.query(
      `INSERT INTO user_identities (provider, provider_user_id, user_id, email) VALUES ($1, $2, $3, $4)
       ON CONFLICT (provider, provider_user_id) DO NOTHING`,
      [profile.provider, profile.id, user.id, profile.email]
    );
    await client.query(`UPDATE users SET last_active_at = now() WHERE id = $1`, [user.id]);
    await client.query('COMMIT');
    return { user, isNew };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { accountFor };
