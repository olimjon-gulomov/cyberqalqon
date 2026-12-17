/**
 * Prep kits: everything for one job role in one ordered plan. A kit only points
 * at content that exists elsewhere: the role's lessons come from its interview
 * skills (curriculum/interviews.js), the rest is listed here by slug.
 * `labs` ids are the ones in frontend/src/lib/blocks.ts (a test compares them).
 */
const KITS = [
  {
    role: 'soc-analyst',
    labs: ['logs', 'phishing', 'terminal'],
    challenges: ['count-failed-logins', 'valid-ipv4', 'suspicious-ips'],
    assessments: ['phishing-and-social-engineering', 'incident-response'],
  },
  {
    role: 'pentester',
    labs: ['sqli', 'terminal', 'subnet'],
    challenges: ['valid-ipv4', 'caesar-cipher', 'balanced-brackets'],
    assessments: ['network-security', 'web-security'],
  },
  {
    role: 'security-engineer',
    labs: ['firewall', 'hash', 'permissions', 'password'],
    challenges: ['mask-card-number', 'strong-password', 'run-length-encode'],
    assessments: ['accounts-and-authentication', 'linux-security'],
  },
];

module.exports = { KITS };
