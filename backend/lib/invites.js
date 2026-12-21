const crypto = require('crypto');

/** Invite codes: 8 characters from an alphabet with no look-alikes (0/O, 1/I/L). */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_RE = /^[A-HJKMNP-Z2-9]{8}$/;

function newCode() {
  const bytes = crypto.randomBytes(8);
  return Array.from(bytes, b => ALPHABET[b % ALPHABET.length]).join('');
}

/** Normalizes what a person typed or a link carried; null if it cannot be a code. */
function cleanCode(raw) {
  if (typeof raw !== 'string') return null;
  const code = raw.trim().toUpperCase();
  return CODE_RE.test(code) ? code : null;
}

/** How long after sign-up an invite can still be claimed. */
const CLAIM_WINDOW_DAYS = 7;

/**
 * Everyone on a learner's friends board: the learner, whoever invited them,
 * and everyone they invited. SQL fragment over `$1` (the learner's id).
 */
const CIRCLE = `
  SELECT $1::uuid AS id
  UNION SELECT invited_by FROM users WHERE id = $1 AND invited_by IS NOT NULL
  UNION SELECT id FROM users WHERE invited_by = $1`;

module.exports = { newCode, cleanCode, CODE_RE, CLAIM_WINDOW_DAYS, CIRCLE };
