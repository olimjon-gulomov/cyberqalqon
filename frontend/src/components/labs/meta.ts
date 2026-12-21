import type { LabId } from '@/lib/blocks';

type T = { uz: string; ru: string; en: string };
/** The hub's sections: the four the mentor named first, then the rest. */
export type LabGroup = 'scam' | 'password' | 'network' | 'crypto' | 'defense' | 'system';
export interface LabMeta { icon: string; title: T; goal: T; minutes: number; domain: string; lesson: string; group: LabGroup }

/** Catalogue facts for each lab: what it teaches and the lesson it belongs to. */
export const LABS: Record<LabId, LabMeta> = {
  terminal: {
    group: 'system', icon: 'terminal-window', minutes: 5, domain: 'linux', lesson: 'linux-command-line',
    title: { uz: 'Linux terminali', ru: 'Терминал Linux', en: 'Linux terminal' },
    goal: { uz: 'Yashirin faylni toping, logda hujumni koʻring va maxfiy kalitni yoping.', ru: 'Найдите скрытый файл, заметьте атаку в логе и закройте приватный ключ.', en: 'Find the hidden file, spot the attack in the log and lock down the private key.' },
  },
  phishing: {
    group: 'scam', icon: 'envelope-simple', minutes: 5, domain: 'phishing-awareness', lesson: 'read-the-message',
    title: { uz: 'Fishing pochta qutisi', ru: 'Почта с фишингом', en: 'Phishing inbox' },
    goal: { uz: 'Toʻrtta xatni tekshiring: shubhali joylarni belgilang va hukm chiqaring.', ru: 'Проверьте четыре письма: отметьте подозрительные места и вынесите вердикт.', en: 'Check four emails: mark the suspicious parts and give your verdict.' },
  },
  sqli: {
    group: 'defense', icon: 'database', minutes: 4, domain: 'web-security', lesson: 'what-is-sql-injection',
    title: { uz: 'SQL-inyeksiya va himoya', ru: 'SQL-инъекция и защита', en: 'SQL injection and defense' },
    goal: { uz: 'Zaif kirish shaklini parolsiz oching, soʻng uni bitta oʻzgarish bilan tuzating.', ru: 'Обойдите уязвимую форму входа без пароля, а потом исправьте её одним изменением.', en: 'Get past a vulnerable login form without a password, then fix it with one change.' },
  },
  logs: {
    group: 'defense', icon: 'magnifying-glass', minutes: 5, domain: 'defensive-security', lesson: 'logging-and-monitoring',
    title: { uz: 'Logdagi hujumchini topish', ru: 'Найти атакующего в логах', en: 'Find the attacker in the logs' },
    goal: { uz: 'SSH logini filtrlang, hujum manbasini toping va toʻgʻri birinchi chorani tanlang.', ru: 'Отфильтруйте лог SSH, найдите источник атаки и выберите верный первый шаг.', en: 'Filter the SSH log, find the source of the attack and pick the right first step.' },
  },
  firewall: {
    group: 'network', icon: 'shield-check', minutes: 4, domain: 'networking', lesson: 'what-is-a-firewall',
    title: { uz: 'Fayrvol qoidalari', ru: 'Правила файрвола', en: 'Firewall rules' },
    goal: { uz: 'Qoidalarni shunday joylashtiringki, kerakli paketlar oʻtsin, qolganlari toʻxtasin.', ru: 'Расставьте правила так, чтобы нужные пакеты прошли, а остальные остановились.', en: 'Order the rules so the right packets get through and the rest are stopped.' },
  },
  hash: {
    group: 'crypto', icon: 'key', minutes: 3, domain: 'crypto', lesson: 'hashing-vs-encryption',
    title: { uz: 'Hash va tuz', ru: 'Хеш и соль', en: 'Hash and salt' },
    goal: { uz: 'Bitta harfni oʻzgartiring va hash qanday butunlay almashishini koʻring.', ru: 'Измените одну букву и посмотрите, как полностью меняется хеш.', en: 'Change one letter and see how the hash changes completely.' },
  },
  permissions: {
    group: 'system', icon: 'lock-key', minutes: 3, domain: 'linux', lesson: 'linux-permissions',
    title: { uz: 'Fayl huquqlari: rwx', ru: 'Права на файлы: rwx', en: 'File permissions: rwx' },
    goal: { uz: 'Uchta vaziyat uchun toʻgʻri chmod raqamini yigʻing.', ru: 'Соберите правильное число chmod для трёх ситуаций.', en: 'Build the right chmod number for three situations.' },
  },
  subnet: {
    group: 'network', icon: 'tree-structure', minutes: 4, domain: 'networking', lesson: 'subnetting-basics',
    title: { uz: 'Tarmoqni boʻlish', ru: 'Деление на подсети', en: 'Splitting into subnets' },
    goal: { uz: 'Niqobni suring va tarmoq, xostlar soni qanday oʻzgarishini koʻring.', ru: 'Двигайте маску и смотрите, как меняются сеть и число хостов.', en: 'Move the mask and watch the network and host count change.' },
  },
  password: {
    group: 'password', icon: 'lock-key', minutes: 3, domain: 'fundamentals', lesson: 'passwords-and-mfa',
    title: { uz: 'Parol mustahkamligi', ru: 'Стойкость пароля', en: 'Password strength' },
    goal: { uz: 'Sinash uchun parol yozing va uni topish qancha vaqt olishini bilib oling.', ru: 'Придумайте пароль для пробы и узнайте, за сколько его подберут.', en: 'Type a test password and find out how long it would take to crack.' },
  },
  twofa: {
    group: 'password', icon: 'device-mobile', minutes: 4, domain: 'fundamentals', lesson: 'passwords-and-mfa',
    title: { uz: 'Ikki bosqichli himoya', ru: 'Двухфакторная защита', en: 'Two-factor protection' },
    goal: { uz: 'Parol oʻgʻirlandi. Ikkinchi bosqichni yoqing va hujumchi qayerda toʻxtashini koʻring.', ru: 'Пароль украден. Включите второй фактор и посмотрите, где остановится атакующий.', en: 'The password was stolen. Turn on the second factor and see where the attacker stops.' },
  },
  social: {
    group: 'scam', icon: 'chats-circle', minutes: 5, domain: 'phishing-awareness', lesson: 'social-engineering-tactics',
    title: { uz: 'Ijtimoiy muhandislik', ru: 'Социальная инженерия', en: 'Social engineering' },
    goal: { uz: 'Qoʻngʻiroq va xabarlarda qaror qabul qiling: bosim usullarini tanib, ishonchni saqlang.', ru: 'Принимайте решения в звонках и переписке: распознайте приёмы давления.', en: 'Make decisions in calls and chats: learn to recognize pressure tactics.' },
  },
  attack: {
    group: 'defense', icon: 'crosshair', minutes: 6, domain: 'defensive-security', lesson: 'defense-in-depth',
    title: { uz: 'Hujum simulyatori', ru: 'Симулятор атаки', en: 'Attack simulator' },
    goal: { uz: 'Toʻqima kompaniyaga hujumni bosqichma-bosqich kuzating va har bosqichda uni toʻxtatadigan himoyani tanlang.', ru: 'Проследите вымышленную атаку шаг за шагом и на каждом шаге выберите защиту, которая её остановит.', en: 'Follow a fictional attack step by step and pick the defense that stops it at each step.' },
  },
  malware: {
    group: 'defense', icon: 'bug', minutes: 5, domain: 'fundamentals', lesson: 'malware-basics',
    title: { uz: 'Zararli dastur anatomiyasi', ru: 'Анатомия вредоноса', en: 'Anatomy of malware' },
    goal: { uz: 'Zararli dastur kompyuterga qanday kirib, nima qilishini koʻring va har birini nomi bilan tanib oling.', ru: 'Посмотрите, как вредонос попадает в компьютер и что делает, и узнайте каждый вид по поведению.', en: 'See how malware gets onto a computer and what it does, and recognize each type by its behavior.' },
  },
  cipher: {
    group: 'crypto', icon: 'lock-key', minutes: 4, domain: 'crypto', lesson: 'symmetric-vs-asymmetric',
    title: { uz: 'Shifrlash vizualizatori', ru: 'Визуализатор шифрования', en: 'Encryption visualizer' },
    goal: { uz: 'Oʻqiladigan xat shifrlangan matnga aylanishini koʻring va kalit bilan uni qaytaring.', ru: 'Посмотрите, как читаемое сообщение становится шифром, и верните его ключом.', en: 'See how a readable message turns into ciphertext, and restore it with the key.' },
  },
  network: {
    group: 'network', icon: 'tree-structure', minutes: 5, domain: 'networking', lesson: 'intro-to-networking',
    title: { uz: 'Tarmoq xaritasi', ru: 'Карта сети', en: 'Network map' },
    goal: { uz: 'Uy tarmogʻidagi qurilmalar va trafikni kuzating, begona manzilga yashirin ulanayotganini topib, ajrating.', ru: 'Следите за устройствами и трафиком домашней сети, найдите то, что тайно связывается с чужим адресом, и изолируйте его.', en: 'Watch the devices and traffic on a home network, find the one secretly talking to a stranger\'s address, and isolate it.' },
  },
  escape: {
    group: 'defense', icon: 'door-open', minutes: 8, domain: 'fundamentals', lesson: 'common-attacks',
    title: { uz: 'Qochish xonasi', ru: 'Квест-комната', en: 'Escape room' },
    goal: { uz: 'Toʻrtta qulfli eshik: har birini xavfsizlik topshirigʻini yechib oching.', ru: 'Четыре запертые двери: откройте каждую, решив задачу по безопасности.', en: 'Four locked doors: open each one by solving a security task.' },
  },
};

export const LAB_ORDER: LabId[] = [
  'phishing', 'social', 'password', 'twofa', 'firewall', 'network', 'subnet', 'cipher', 'hash',
  'attack', 'malware', 'logs', 'sqli', 'escape', 'terminal', 'permissions',
];

export interface GroupMeta { title: T; tagline: T; icon: string }
/** Hub sections, in order. The first four are the zones shown as big cards. */
export const GROUPS: Record<LabGroup, GroupMeta> = {
  scam: { icon: 'envelope-simple', title: { uz: 'Fishing laboratoriyasi', ru: 'Фишинг-лаборатория', en: 'Phishing lab' }, tagline: { uz: 'Firibni fosh qil', ru: 'Распознай обман', en: 'Spot the scam' } },
  password: { icon: 'lock-key', title: { uz: 'Parol laboratoriyasi', ru: 'Лаборатория паролей', en: 'Password lab' }, tagline: { uz: 'Parol xavfsizligini sina', ru: 'Проверь стойкость паролей', en: 'Test password strength' } },
  network: { icon: 'tree-structure', title: { uz: 'Tarmoq laboratoriyasi', ru: 'Сетевая лаборатория', en: 'Network lab' }, tagline: { uz: 'Fayrvol qanday ishlashini tushun', ru: 'Пойми, как работает файрвол', en: 'Understand how a firewall works' } },
  crypto: { icon: 'key', title: { uz: 'Shifrlash laboratoriyasi', ru: 'Лаборатория шифрования', en: 'Encryption lab' }, tagline: { uz: 'Maʼlumot himoyasini oʻrgan', ru: 'Изучи защиту данных', en: 'Learn how data is protected' } },
  defense: { icon: 'crosshair', title: { uz: 'Hujum va himoya', ru: 'Атака и защита', en: 'Attack and defense' }, tagline: { uz: 'Hujumni koʻr va uni toʻxtat', ru: 'Увидь атаку и останови её', en: 'See the attack and stop it' } },
  system: { icon: 'terminal-window', title: { uz: 'Linux tizimi', ru: 'Система Linux', en: 'Linux system' }, tagline: { uz: 'Terminal va fayl huquqlari', ru: 'Терминал и права на файлы', en: 'Terminal and file permissions' } },
};
export const GROUP_ORDER: LabGroup[] = ['scam', 'password', 'network', 'crypto', 'defense', 'system'];
export const labsIn = (g: LabGroup) => LAB_ORDER.filter(id => LABS[id].group === g);
