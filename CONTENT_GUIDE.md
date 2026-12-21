# Adding content

Everything learners see is **data in `backend/curriculum/`**, not component code.

## A lesson (module)

1. Add an object to a curriculum file (e.g. `backend/curriculum/linux.js`), or a new
   file registered in `FILES` in `curriculum/index.js` with its domain in `DOMAINS`.
2. Fields: `slug`, `kind` (`lesson` | `checkpoint`), `xp_reward`, `title{uz,ru}`,
   `content{uz,ru}` (markdown), `exercises[]`.
3. Exercise types: `mc`, `tf`, `multi`, `match`, `order`, `input` (see `lib/grade.js`
   for the exact shape). Every exercise needs `q{uz,ru}` and `explain{uz,ru}`.
   Mark unreviewed translations `needs_review: true` and list them in `CONTENT_REVIEW.md`.
4. Optionally list the slug in a track in `curriculum/tracks.js` (a module can be in one track).
5. `cd backend && node scripts/validate-curriculum.js && npm test`, then regenerate
   `frontend/src/lib/module-slugs.json` (a test tells you when it is stale).

Lessons unlock in order inside a domain; the server enforces it.

**How a lesson plays.** The concept (`content`) sits on the left and the `exercises` are
tasks on the right, like a practice problem set. A wrong answer returns a verdict only;
the explanation and answer appear once the task is solved, or on request ("Show
solution") after two failed attempts, which never counts as solving. A lesson is complete
when every task is solved (enforced by the server from its own attempt records).

## In-depth part of a lesson

The module's `content` is a short intro. The in-depth part lives in
`backend/curriculum/deep/<file>.js` as `{ '<module slug>': { uz, ru } }` and becomes the
lesson's steps: **one `##` heading = one step**. Use 3-5 sections and 250-400 words per
language. `dns-basics` in `deep/networking.js` is the model lesson.

A good set of sections: how it works (with a diagram), hands-on (real commands and real
output, read line by line), how it is attacked and defended (with a real case), remember
and check yourself. Name each section after its content, not "Section 2".

Four fenced blocks turn into live components (`frontend/src/lib/blocks.ts`):

| Fence | What it draws | Format, one item per line |
|---|---|---|
| `flow` | Step-through diagram of messages | `title: ...`, `actors: A, B, C` (2-5, up to 18 characters each, no commas inside), then `1->2: label \| explanation`. `->` plain, `=>` encrypted or verified, `x>` hostile. Labels up to 42 characters. |
| `stack` | Layers that open one by one | `title: ...`, then `name \| what it is \| detail` |
| `check` | Questions with hidden answers | `Q: ...` then `A: ...` |
| `lab` | An interactive lab | one id: `terminal`, `permissions`, `phishing`, `logs`, `firewall`, `sqli`, `hash`, `password`, `subnet` |

Rules:

- Both languages carry the same sections and the same blocks in the same order.
- Facts must be ones you are sure of. A real case needs a name and a year that are widely
  documented; otherwise write it openly as an example ("Imagine a company...").
- Examples use reserved addresses only: `203.0.113.0/24`, `198.51.100.0/24`, `192.0.2.0/24`,
  `10.0.0.0/8`, `192.168.0.0/16`, `2001:db8::/32`, and domains like `example.com`.
- Defensive framing: show how an attack works well enough to recognise and stop it, not a
  ready-to-run tool against real targets.
- Uzbek uses `ʻ` in oʻ/gʻ and `ʼ` for the tutuq sign. Short sentences, no long dashes.
- Do not repeat the intro or give away the answers to the lesson's own exercises word for word.

Check with `cd frontend && npm test` (blocks, sections, tables) and `cd backend && npm test`.

## English

Content is written in Uzbek and Russian. English is kept beside it, in
`backend/curriculum/en/*.txt`: each entry is a header line `=== <id>` followed by the English
text, where the id is a hash of the Uzbek it translates (`backend/curriculum/english.js`).
At boot every `{ uz, ru }` pair and `foo_uz` / `foo_ru` field gets its `en`. A pair without
English falls back to Russian, and `cd backend && npm test` fails until it is translated.

After adding or editing content:

1. `cd backend && node scripts/i18n-extract.js --out /tmp/en-todo` lists what lacks English
   and writes it as `[{ id, uz, ru }]` chunks.
2. Translate each chunk into `curriculum/en/<name>.txt` (same blocks, headings, code line
   counts, flow labels up to 42 characters and actor names up to 18).
3. `node scripts/i18n-verify.js /tmp/en-todo/<name>.json curriculum/en/<name>.txt` must
   report 0 errors.

Editing the Uzbek of a pair changes its id, so its old English stops matching and the pair
shows up in step 1 again. Inline copy in frontend components takes all three languages:
`t('uz', 'ru', 'en')`.

## A coding challenge

Add an object to `backend/curriculum/challenges.js` or `challenges-more.js` (Python), or to
`challenges-sql.js` (SQL):

```js
{
  slug: 'reverse-string', difficulty: 'easy' | 'medium' | 'hard', points: 10,
  tags: ['strings'], language: 'python', entry: 'solve', module: '<lesson slug>',
  needs_review: true,
  title: { uz, ru }, statement: { uz, ru } /* markdown */, constraints: { uz, ru },
  starter: 'def solve(s):\n    pass',
  reference: '...a correct solution...',        // never sent to clients
  examples: [{ args: ['abc'], expected: 'cba' }],
  tests: [{ args: ['abc'], expected: 'cba', hidden: false }, /* >= 2 visible, >= 3 hidden */],
}
```

`npm test` runs every `reference` through `python3` against its tests and checks the
`starter` does not already pass. Tests are function calls: `args` are passed to
`solve(*args)` and the JSON-serialised result must equal `expected`.

Then, for every new challenge:

- put its `slug` into a group in `backend/curriculum/challengeGroups.js`. The groups are the
  subtopics on the skill page and set the order of the tasks; each group names the lesson that teaches it;
- write a short explanation in `backend/curriculum/editorials.js` (uz + ru). Learners can open it,
  together with the `reference`, after solving the task or after three submissions.

SQL tasks use `language: 'sql'` and `entry: 'query'`. Their tests name a data set instead of arguments
(`args: ['main']`): the learner sees `main`, the hidden tests run the same query on `alt` and `small`.
Make sure the expected rows are not empty on the hidden sets. Queries run on SQLite.

Points and stars: easy, medium and hard lesson questions give 5, 10 and 20 points; a code task gives its
own `points`. A skill's five stars open at 10, 25, 50, 75 and 100 % of its points (`backend/lib/skills.js`).

**Trust model:** challenges run in the learner's browser (Pyodide). The server cannot
verify a "solved" claim and hidden tests are delivered to the client, so challenge
points are self-reported and are kept out of XP and the leaderboard. A server-side
judge (e.g. Judge0) would be needed to change that.

## Icons

Icons are never emoji and never hand-drawn. Paths, domains, tracks and achievements
carry an **icon key** (for example `'shield-check'`, `'terminal-window'`). Keys are the
names in `CONTENT_ICONS` in `frontend/src/components/icons.tsx` (Phosphor, one weight).
To use a new glyph, import it from `@phosphor-icons/react/dist/ssr` and add one line to
that registry; a backend test fails if curriculum data uses a key that is not registered.

## Switches

- `NEXT_PUBLIC_HEARTS_ENABLED=true` (frontend build env) turns hearts on; they are off by default.
- Theme: light / dark / system toggle in the header; tokens live in `frontend/src/app/globals.css`. The look is a security console: near-black surfaces, one signal-green accent (the token keeps its old name `cyan-*`, the values are green), monospace labels, tight corners. Change the accent by editing the `--cyan-*` variables.
