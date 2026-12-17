# Content awaiting native-speaker review

The Uzbek and Russian text below was **drafted** (by an AI assistant) for
beginners. It has **not** been verified by a proficient native speaker and must
be reviewed before production release. It does not block the architecture or
the practice features; the modules are flagged `needs_review: true` in code and
the API reports the flag.

Reviewer checklist: terminology consistent with existing lessons, natural
phrasing (not literal translation), no ambiguity in answer options, explanations
correct, all names/addresses fictional (`example.*` only).

## New modules (draft)

| Module | File | Notes |
|---|---|---|
| `read-the-message` | `backend/curriculum/phishing.js` | uz + ru |
| `social-engineering-tactics` | `backend/curriculum/phishing.js` | uz + ru |
| `links-and-attachments` | `backend/curriculum/phishing.js` | uz + ru |
| `checkpoint-phishing` | `backend/curriculum/phishing.js` | uz + ru |
| `personal-data-basics` | `backend/curriculum/privacy.js` | uz + ru |
| `sharing-and-privacy-settings` | `backend/curriculum/privacy.js` | uz + ru |
| `data-breach-what-to-do` | `backend/curriculum/privacy.js` | uz + ru |
| `checkpoint-privacy` | `backend/curriculum/privacy.js` | uz + ru |

## Age-group paths (draft)

Four new paths, one per age group (1-4 for parents, 5-7, 8-12, 13-17), plus the
group names and descriptions in `backend/curriculum/ageGroups.js` and the
age-picker strings in `frontend/src/lib/i18n.ts`. Children's content needs a
reviewer who works with that age group, not only a language check.

| Module | File | Notes |
|---|---|---|
| `screens-at-1-4` | `backend/curriculum/age-parents-1-4.js` | uz + ru, for parents; screen-time figures follow WHO 2019 guidance as understood by the author - an early-years specialist must confirm |
| `safe-device-for-child` | `backend/curriculum/age-parents-1-4.js` | uz + ru, for parents; screen-time figures follow WHO 2019 guidance as understood by the author - an early-years specialist must confirm |
| `child-data-and-photos` | `backend/curriculum/age-parents-1-4.js` | uz + ru, for parents; screen-time figures follow WHO 2019 guidance as understood by the author - an early-years specialist must confirm |
| `first-safety-rules` | `backend/curriculum/age-parents-1-4.js` | uz + ru, for parents; screen-time figures follow WHO 2019 guidance as understood by the author - an early-years specialist must confirm |
| `secret-words` | `backend/curriculum/age-kids-5-7.js` | uz + ru, read with a grown-up; needs an early-years educator |
| `ask-a-grown-up` | `backend/curriculum/age-kids-5-7.js` | uz + ru, read with a grown-up; needs an early-years educator |
| `what-to-say` | `backend/curriculum/age-kids-5-7.js` | uz + ru, read with a grown-up; needs an early-years educator |
| `be-kind-online` | `backend/curriculum/age-kids-5-7.js` | uz + ru, read with a grown-up; needs an early-years educator |
| `strong-passwords-kids` | `backend/curriculum/age-kids-8-12.js` | uz + ru; needs a child-safety educator |
| `fake-messages-and-offers` | `backend/curriculum/age-kids-8-12.js` | uz + ru; needs a child-safety educator |
| `game-chat-safety` | `backend/curriculum/age-kids-8-12.js` | uz + ru; needs a child-safety educator |
| `when-someone-is-mean` | `backend/curriculum/age-kids-8-12.js` | uz + ru; needs a child-safety educator |
| `safe-downloads-kids` | `backend/curriculum/age-kids-8-12.js` | uz + ru; needs a child-safety educator |
| `digital-footprint` | `backend/curriculum/age-teens-13-17.js` | uz + ru; `pressure-and-blackmail` names no hotline: the project owner must add verified local contacts |
| `protect-your-accounts` | `backend/curriculum/age-teens-13-17.js` | uz + ru; `pressure-and-blackmail` names no hotline: the project owner must add verified local contacts |
| `scams-aimed-at-teens` | `backend/curriculum/age-teens-13-17.js` | uz + ru; `pressure-and-blackmail` names no hotline: the project owner must add verified local contacts |
| `pressure-and-blackmail` | `backend/curriculum/age-teens-13-17.js` | uz + ru; `pressure-and-blackmail` names no hotline: the project owner must add verified local contacts |
| `ethical-hacking-intro` | `backend/curriculum/age-teens-13-17.js` | uz + ru; `pressure-and-blackmail` names no hotline: the project owner must add verified local contacts |

## In-depth lesson parts (draft)

Every adult and teen lesson has an in-depth part, in uz and ru. Besides the
language check, these points need a person who can confirm them:

- **Real incidents** (dates, figures) were mostly written from memory, not
  checked against a source. Check them before relying on a number.
- **Local facts**: the E-IMZO advice and the Telegram menu names in
  `awareness.js`, and article 278-2 of the Criminal Code in `ethical-testing.js`.
- `pressure-and-blackmail` (`teens.js`) names no hotline because none was
  verified. A child-safety specialist should read it and add a checked contact.
- `tls-certificates` gives certificate lifetimes that change in 2029.

| File | Lessons | Slugs |
|---|---|---|
| `backend/curriculum/deep/awareness.js` | 6 | `read-the-message`, `social-engineering-tactics`, `links-and-attachments`, `personal-data-basics`, `sharing-and-privacy-settings`, `data-breach-what-to-do` |
| `backend/curriculum/deep/cloud-security.js` | 6 | `cloud-basics`, `shared-responsibility`, `cloud-identity-and-access`, `cloud-network-security`, `cloud-storage-security`, `cloud-monitoring-and-hardening` |
| `backend/curriculum/deep/crypto.js` | 4 | `hashing-vs-encryption`, `password-hashing`, `symmetric-vs-asymmetric`, `digital-signatures-and-pki` |
| `backend/curriculum/deep/defensive-security.js` | 7 | `defense-in-depth`, `logging-and-monitoring`, `siem-and-alerts`, `network-and-endpoint-defense`, `hardening-and-patching`, `incident-response`, `vulnerability-management` |
| `backend/curriculum/deep/ethical-testing.js` | 6 | `ethics-and-authorization`, `reconnaissance`, `scanning-and-enumeration`, `exploitation-basics`, `privilege-escalation-and-lateral-movement`, `reporting-and-remediation` |
| `backend/curriculum/deep/fundamentals.js` | 7 | `what-is-cybersecurity`, `cia-triad`, `threats-and-risks`, `malware-basics`, `passwords-and-mfa`, `backups-and-data-protection`, `common-attacks` |
| `backend/curriculum/deep/it-basics.js` | 2 | `hardware-basics`, `os-basics` |
| `backend/curriculum/deep/it-data.js` | 4 | `what-is-a-database`, `sql-basics`, `git-basics`, `git-branching` |
| `backend/curriculum/deep/linux.js` | 8 | `linux-basics`, `linux-command-line`, `linux-filesystem`, `linux-permissions`, `linux-users-groups`, `linux-processes-services`, `linux-packages-logs`, `linux-security-basics` |
| `backend/curriculum/deep/networking.js` | 12 | `intro-to-networking`, `ip-addresses`, `subnetting-basics`, `mac-arp-switching`, `dns-basics`, `tcp-and-udp`, `osi-and-tcp-ip-models`, `http-and-https`, `tls-certificates`, `routing-and-nat`, `what-is-a-firewall`, `vpn-and-proxy` |
| `backend/curriculum/deep/programming.js` | 7 | `why-programming-for-security`, `python-basics`, `python-control-flow`, `python-data-structures`, `python-functions`, `python-files-and-errors`, `python-security-scripting` |
| `backend/curriculum/deep/teens.js` | 5 | `digital-footprint`, `protect-your-accounts`, `scams-aimed-at-teens`, `pressure-and-blackmail`, `ethical-hacking-intro` |
| `backend/curriculum/deep/web-security.js` | 8 | `what-is-sql-injection`, `xss-basics`, `phishing-basics`, `input-validation`, `csrf`, `authentication-and-sessions`, `broken-access-control`, `security-headers` |

The lab texts (`frontend/src/components/labs/`) are drafts as well.

## Code tasks and write-ups (draft)

| What | File | Amount |
|---|---|---|
| Python tasks, second set | `backend/curriculum/challenges-more.js` | 27, uz + ru |
| SQL tasks | `backend/curriculum/challenges-sql.js` | 12, uz + ru |
| Write-ups for all code tasks | `backend/curriculum/editorials.js` | 52, uz + ru |
| Names of skills and subtopics | `backend/curriculum/challengeGroups.js` | uz + ru |

The tests check the code and the expected results. They do not check the wording: please read the
task texts and the write-ups as a beginner would. All people and addresses in the database are invented.

## Track copy (draft)

Titles, descriptions and learning objectives for all eight tracks in
`backend/curriculum/tracks.js` (`needs_review: true`), and the new interface
strings for Dashboard, Assessments, tracks and mastery in
`frontend/src/lib/i18n.ts`.
