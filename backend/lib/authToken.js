const jwt = require('jsonwebtoken');

const JWT_TTL = '30d';

/** The session token every sign-in method issues (verified in middleware/auth.js). */
function signToken(user) {
  return jwt.sign({ id: user.id, display_name: user.display_name, v: user.token_version ?? 0 }, process.env.JWT_SECRET, { expiresIn: JWT_TTL });
}

module.exports = { signToken };
