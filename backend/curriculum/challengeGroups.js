/**
 * The code skills and their subtopics, in the order they are meant to be solved.
 * Each subtopic points to the lesson that teaches it. Every challenge belongs to
 * exactly one subtopic (checked by test/challenges.test.js).
 */
module.exports = [
  {
    slug: 'python',
    title: { uz: 'Python', ru: 'Python' },
    description: {
      uz: 'Loglar, tarmoq va xavfsizlik uchun dasturlash: birinchi funksiyadan hujumni aniqlashgacha.',
      ru: 'Программирование для логов, сетей и безопасности: от первой функции до поиска атаки.',
    },
    groups: [
      { slug: 'basics', lesson: 'python-basics', title: { uz: 'Birinchi qadamlar', ru: 'Первые шаги' }, challenges: ['say-hello', 'bigger-number', 'port-class', 'sum-of-evens'] },
      { slug: 'text', lesson: 'python-control-flow', title: { uz: 'Matn bilan ishlash', ru: 'Работа с текстом' }, challenges: ['reverse-string', 'count-vowels', 'is-palindrome', 'mask-card-number', 'run-length-encode'] },
      { slug: 'data', lesson: 'python-data-structures', title: { uz: 'Roʻyxat va lugʻatlar', ru: 'Списки и словари' }, challenges: ['unique-in-order', 'most-frequent-word', 'luhn-check', 'balanced-brackets'] },
      { slug: 'logs', lesson: 'logging-and-monitoring', title: { uz: 'Loglar va hodisalar', ru: 'Логи и инциденты' }, challenges: ['count-levels', 'parse-log-line', 'top-talkers', 'count-failed-logins', 'suspicious-ips', 'brute-force-window', 'merge-incidents'] },
      { slug: 'network', lesson: 'ip-addresses', title: { uz: 'Tarmoq', ru: 'Сети' }, challenges: ['usable-hosts', 'valid-ipv4', 'ip-to-number', 'same-subnet', 'first-match-rule'] },
      { slug: 'web', lesson: 'input-validation', title: { uz: 'Veb va kirish huquqlari', ru: 'Веб и доступ' }, challenges: ['defang-url', 'domain-from-url', 'parse-query', 'escape-html', 'can-access', 'strong-password', 'lookalike-domain', 'safe-path'] },
      { slug: 'crypto', lesson: 'hashing-vs-encryption', title: { uz: 'Kriptografiya', ru: 'Криптография' }, challenges: ['hex-to-text', 'caesar-cipher', 'xor-bytes', 'weak-hashes', 'vigenere'] },
      { slug: 'linux', lesson: 'linux-permissions', title: { uz: 'Linux', ru: 'Linux' }, challenges: ['chmod-string', 'login-users'] },
    ],
  },
  {
    slug: 'sql',
    title: { uz: 'SQL', ru: 'SQL' },
    description: {
      uz: 'Bitta kompaniyaning kirishlar va signallar bazasi: oddiy soʻrovdan tergovgacha.',
      ru: 'База входов и сигналов одной компании: от простого запроса до расследования.',
    },
    groups: [
      { slug: 'select', lesson: 'sql-basics', title: { uz: 'Tanlash va saralash', ru: 'Выборка и сортировка' }, challenges: ['sql-admins', 'sql-no-mfa', 'sql-latest-logins', 'sql-foreign-failures'] },
      { slug: 'group', lesson: 'siem-and-alerts', title: { uz: 'Guruhlash va hisob', ru: 'Группировка и подсчёт' }, challenges: ['sql-failures-per-ip', 'sql-noisy-ips', 'sql-open-alerts'] },
      { slug: 'join', lesson: 'what-is-a-database', title: { uz: 'Jadvallarni bogʻlash', ru: 'Связь таблиц' }, challenges: ['sql-who-logged-in', 'sql-never-logged-in', 'sql-risky-accounts'] },
      { slug: 'investigate', lesson: 'incident-response', title: { uz: 'Tergov', ru: 'Расследование' }, challenges: ['sql-two-countries', 'sql-breached'] },
    ],
  },
];
