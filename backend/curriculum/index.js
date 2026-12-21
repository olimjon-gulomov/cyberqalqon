/**
 * Curriculum registry - single source of truth for paths, domains, modules.
 *
 *   PATH (learning path) → DOMAIN (e.g. Networking) → MODULE (a lesson node)
 *   A module's `exercises` array holds the interactive steps.
 *
 * Adding a course = drop a new file into ./ , register it in FILES below,
 * add its domain to DOMAINS and (optionally) a new path to PATHS. No page
 * code changes required - the UI renders whatever this registry returns.
 */

const fs = require('fs');
const path = require('path');

const FILES = [
  { file: 'fundamentals', domain: 'fundamentals' },
  { file: 'networking', domain: 'networking' },
  { file: 'linux', domain: 'linux' },
  { file: 'web-security', domain: 'web-security' },
  { file: 'programming', domain: 'programming' },
  { file: 'defensive-security', domain: 'defensive-security' },
  { file: 'cloud-security', domain: 'cloud-security' },
  { file: 'ethical-testing', domain: 'ethical-testing' },
  // Draft awareness content (needs native-speaker review - see CONTENT_REVIEW.md)
  { file: 'phishing', domain: 'phishing-awareness' },
  { file: 'privacy', domain: 'privacy-data' },
  // it-and-crypto.js carries modules for several domains (see `domain` field)
  { file: 'it-and-crypto', domain: null },
  // Age-group paths (draft, needs review - see ageGroups.js)
  { file: 'age-parents-1-4', domain: 'parents-early' },
  { file: 'age-kids-5-7', domain: 'kids-first-steps' },
  { file: 'age-kids-8-12', domain: 'kids-online' },
  { file: 'age-teens-13-17', domain: 'teens-digital' },
];

const PATHS = [
  {
    slug: 'cybersecurity',
    age_group: '18+',
    icon: 'shield-check',
    order_index: 1,
    title: { uz: 'Kiber xavfsizlik', ru: 'Кибербезопасность' },
    description: {
      uz: 'Himoyalanish, aniqlash va xavfsiz ishlash san\'ati - noldan boshlang.',
      ru: 'Защита, обнаружение и безопасная работа - с нуля.',
    },
  },
  {
    slug: 'it-fundamentals',
    age_group: '18+',
    icon: 'laptop',
    order_index: 2,
    title: { uz: 'IT asoslari', ru: 'IT основы' },
    description: {
      uz: 'Kompyuter, ma\'lumotlar bazasi va versiya nazorati - IT fundamenti.',
      ru: 'Компьютеры, базы данных и контроль версий - фундамент IT.',
    },
  },
  {
    slug: 'parents-1-4',
    age_group: '1-4',
    icon: 'baby',
    order_index: 10,
    title: { uz: 'Ota-onalar uchun: 1-4 yosh', ru: 'Для родителей: 1-4 года' },
    description: {
      uz: 'Kichkintoyingiz uchun xavfsiz raqamli odatlar - siz uchun qisqa darslar.',
      ru: 'Безопасные цифровые привычки для малыша - короткие уроки для вас.',
    },
  },
  {
    slug: 'kids-5-7',
    age_group: '5-7',
    icon: 'smiley',
    order_index: 11,
    title: { uz: 'Kichkintoylar: 5-7 yosh', ru: 'Малыши: 5-7 лет' },
    description: {
      uz: 'Kattalar bilan birga o‘qiladigan oddiy xavfsizlik qoidalari.',
      ru: 'Простые правила безопасности, которые читают вместе со взрослым.',
    },
  },
  {
    slug: 'kids-8-12',
    age_group: '8-12',
    icon: 'backpack',
    order_index: 12,
    title: { uz: 'Maktab o‘quvchilari: 8-12 yosh', ru: 'Школьники: 8-12 лет' },
    description: {
      uz: 'Internetda xavfsiz bo‘lish: parollar, o‘yinlar, yolg‘on xabarlar.',
      ru: 'Как быть в безопасности в сети: пароли, игры, обманные сообщения.',
    },
  },
  {
    slug: 'teens-13-17',
    age_group: '13-17',
    icon: 'student',
    order_index: 13,
    title: { uz: 'O‘smirlar: 13-17 yosh', ru: 'Подростки: 13-17 лет' },
    description: {
      uz: 'Raqamli iz, hisob himoyasi, firibgarlik va bosimga qarshi harakat.',
      ru: 'Цифровой след, защита аккаунтов, мошенничество и что делать при давлении.',
    },
  },
];

const DOMAINS = [
  { slug: 'fundamentals', path: 'cybersecurity', icon: 'brain', order_index: 1,
    title: { uz: 'Kiber xavfsizlik asoslari', ru: 'Основы кибербезопасности' },
    description: { uz: 'Xavfsizlikning uch ustuni, tahdidlar va zararli dasturlar.', ru: 'Три столпа безопасности, угрозы и вредоносное ПО.' } },
  { slug: 'networking', path: 'cybersecurity', icon: 'tree-structure', order_index: 2,
    title: { uz: 'Tarmoqlar', ru: 'Сети' },
    description: { uz: 'IP, DNS, TCP/UDP, HTTP va tarmoq himoyasi.', ru: 'IP, DNS, TCP/UDP, HTTP и защита сети.' } },
  { slug: 'linux', path: 'cybersecurity', icon: 'terminal-window', order_index: 3,
    title: { uz: 'Linux', ru: 'Linux' },
    description: { uz: 'Terminal, ruxsatlar va xavfsiz sozlamalar.', ru: 'Терминал, права и безопасные настройки.' } },
  { slug: 'web-security', path: 'cybersecurity', icon: 'globe', order_index: 4,
    title: { uz: 'Veb xavfsizlik', ru: 'Веб-безопасность' },
    description: { uz: 'SQL injection, XSS va phishing\'dan himoya.', ru: 'Защита от SQL-инъекций, XSS и фишинга.' } },
  { slug: 'crypto', path: 'cybersecurity', icon: 'key', order_index: 5,
    title: { uz: 'Kriptografiya', ru: 'Криптография' },
    description: { uz: 'Hash, shifr va kalitlar qanday ishlaydi.', ru: 'Как работают хеши, шифры и ключи.' } },
  { slug: 'defensive-security', path: 'cybersecurity', icon: 'magnifying-glass', order_index: 6,
    title: { uz: 'Himoya va monitoring', ru: 'Защита и мониторинг' },
    description: { uz: 'Loglar, SIEM, hodisalarga javob va zaifliklarni boshqarish.', ru: 'Логи, SIEM, реагирование на инциденты и управление уязвимостями.' } },
  { slug: 'cloud-security', path: 'cybersecurity', icon: 'cloud', order_index: 7,
    title: { uz: 'Bulut xavfsizligi', ru: 'Облачная безопасность' },
    description: { uz: "Bulut modellari, mas'uliyat taqsimoti, IAM va saqlash xavfsizligi.", ru: 'Облачные модели, разделение ответственности, IAM и безопасность хранилищ.' } },
  { slug: 'ethical-testing', path: 'cybersecurity', icon: 'target', order_index: 8,
    title: { uz: 'Etik test', ru: 'Этичное тестирование' },
    description: { uz: "Ruxsat, razvedka, skanerlash, ekspluatatsiya va hisobot.", ru: 'Разрешение, разведка, сканирование, эксплуатация и отчёт.' } },
  { slug: 'phishing-awareness', path: 'cybersecurity', icon: 'envelope-simple', order_index: 9,
    title: { uz: 'Phishing va ijtimoiy muhandislik', ru: 'Фишинг и социальная инженерия' },
    description: { uz: 'Shubhali xabarlar, aldov usullari va xavfsiz havolalar.', ru: 'Подозрительные сообщения, приёмы обмана и безопасные ссылки.' } },
  { slug: 'privacy-data', path: 'cybersecurity', icon: 'lock-key', order_index: 10,
    title: { uz: 'Maxfiylik va ma\'lumot himoyasi', ru: 'Приватность и защита данных' },
    description: { uz: 'Shaxsiy ma\'lumot, ulashish va sizib chiqishdan keyingi harakatlar.', ru: 'Персональные данные, публикации и действия после утечки.' } },
  { slug: 'parents-early', path: 'parents-1-4', icon: 'baby', order_index: 1,
    title: { uz: 'Kichkintoy va raqamli dunyo', ru: 'Малыш и цифровой мир' },
    description: { uz: 'Ekran vaqti, xavfsiz qurilma, bola rasmlari va birinchi qoidalar.', ru: 'Экранное время, безопасное устройство, фото ребёнка и первые правила.' } },
  { slug: 'kids-first-steps', path: 'kids-5-7', icon: 'smiley', order_index: 1,
    title: { uz: 'Birinchi qadamlar', ru: 'Первые шаги' },
    description: { uz: 'Maxfiy so‘z, kattalardan so‘rash va mehribon bo‘lish.', ru: 'Секретное слово, спросить взрослого и быть добрым.' } },
  { slug: 'kids-online', path: 'kids-8-12', icon: 'backpack', order_index: 1,
    title: { uz: 'Internetda xavfsizlik', ru: 'Безопасность в интернете' },
    description: { uz: 'Parollar, yolg‘on xabarlar, o‘yin chatlari va zo‘ravonlikka qarshi.', ru: 'Пароли, обманные сообщения, игровые чаты и травля.' } },
  { slug: 'teens-digital', path: 'teens-13-17', icon: 'student', order_index: 1,
    title: { uz: 'O‘smirning raqamli hayoti', ru: 'Цифровая жизнь подростка' },
    description: { uz: 'Raqamli iz, hisoblar, firibgarlik, bosim va kiber kasblar.', ru: 'Цифровой след, аккаунты, мошенничество, давление и кибер-профессии.' } },
  { slug: 'it-basics', path: 'it-fundamentals', icon: 'gear', order_index: 1,
    title: { uz: 'Kompyuter va tizimlar', ru: 'Компьютер и системы' },
    description: { uz: 'Uskuna, operatsion tizim va ularning vazifasi.', ru: 'Железо, операционные системы и их роль.' } },
  { slug: 'databases', path: 'it-fundamentals', icon: 'database', order_index: 2,
    title: { uz: 'Ma\'lumotlar bazasi', ru: 'Базы данных' },
    description: { uz: 'Jadvallar, SQL va ma\'lumot xavfsizligi.', ru: 'Таблицы, SQL и безопасность данных.' } },
  { slug: 'git', path: 'it-fundamentals', icon: 'git-branch', order_index: 3,
    title: { uz: 'Git va versiyalar', ru: 'Git и версии' },
    description: { uz: 'Commit, branch va jamoada ishlash.', ru: 'Коммиты, ветки и работа в команде.' } },
  { slug: 'programming', path: 'it-fundamentals', icon: 'code', order_index: 4,
    title: { uz: 'Dasturlash', ru: 'Программирование' },
    description: { uz: "Python asoslari va xavfsizlikni avtomatlashtirish.", ru: 'Основы Python и автоматизация безопасности.' } },
];

/**
 * In-depth part of each lesson: deep/<any>.js exports { slug: { uz, ru } }.
 * It is appended to the short intro after DEEP_MARK, which draws nothing in
 * markdown; the site splits on it to build the lesson's steps.
 */
const DEEP_MARK = '[//]: # (deep)';
function loadDeep() {
  const dir = path.join(__dirname, 'deep');
  const out = new Map();
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    for (const [slug, text] of Object.entries(require(path.join(dir, file)))) {
      if (out.has(slug)) throw new Error(`curriculum/deep/${file}: ${slug} is written twice`);
      out.set(slug, text);
    }
  }
  return out;
}

/** All curriculum files flattened, each module tagged with its domain slug. */
function loadModules() {
  const out = [];
  const seen = new Set();
  const deep = loadDeep();
  for (const { file, domain } of FILES) {
    let mods;
    try {
      mods = require(`./${file}`);
    } catch (e) {
      if (e.code === 'MODULE_NOT_FOUND' && String(e.message).includes(file)) continue; // not authored yet
      throw e;
    }
    for (const m of mods) {
      const d = m.domain ?? domain;
      if (!d) throw new Error(`curriculum/${file}: module ${m.slug} has no domain`);
      if (seen.has(m.slug)) throw new Error(`duplicate module slug: ${m.slug}`);
      seen.add(m.slug);
      const { domain: _ignored, ...rest } = m;
      const more = deep.get(m.slug);
      deep.delete(m.slug);
      const content = more
        ? Object.fromEntries(Object.keys(m.content).map(l => [l, `${m.content[l]}\n\n${DEEP_MARK}\n\n${(more[l] ?? more.ru).trim()}`]))
        : m.content;
      out.push({ ...rest, content, domain: d });
    }
  }
  if (deep.size) throw new Error(`curriculum/deep: no such lesson: ${[...deep.keys()].join(', ')}`);
  return out;
}

/** Learning order inside a domain = array order (×10 leaves insert room). */
function seedData() {
  const modules = loadModules();
  const perDomain = new Map();
  for (const m of modules) {
    if (!perDomain.has(m.domain)) perDomain.set(m.domain, []);
    perDomain.get(m.domain).push(m);
  }
  return {
    paths: PATHS,
    domains: DOMAINS,
    modules: modules.map(m => ({
      ...m,
      order_index: (perDomain.get(m.domain).indexOf(m) + 1) * 10,
    })),
  };
}

module.exports = { PATHS, DOMAINS, seedData, loadModules };
