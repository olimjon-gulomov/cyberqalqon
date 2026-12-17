import type { LabId } from '@/lib/blocks';

type T = { uz: string; ru: string };
export interface LabMeta { icon: string; title: T; goal: T; minutes: number; domain: string; lesson: string }

/** Catalogue facts for each lab: what it teaches and the lesson it belongs to. */
export const LABS: Record<LabId, LabMeta> = {
  terminal: {
    icon: 'terminal-window', minutes: 5, domain: 'linux', lesson: 'linux-command-line',
    title: { uz: 'Linux terminali', ru: 'Терминал Linux' },
    goal: { uz: 'Yashirin faylni toping, logda hujumni koʻring va maxfiy kalitni yoping.', ru: 'Найдите скрытый файл, заметьте атаку в логе и закройте приватный ключ.' },
  },
  phishing: {
    icon: 'envelope-simple', minutes: 5, domain: 'phishing-awareness', lesson: 'read-the-message',
    title: { uz: 'Fishing pochta qutisi', ru: 'Почта с фишингом' },
    goal: { uz: 'Toʻrtta xatni tekshiring: shubhali joylarni belgilang va hukm chiqaring.', ru: 'Проверьте четыре письма: отметьте подозрительные места и вынесите вердикт.' },
  },
  sqli: {
    icon: 'database', minutes: 4, domain: 'web-security', lesson: 'what-is-sql-injection',
    title: { uz: 'SQL-inyeksiya va himoya', ru: 'SQL-инъекция и защита' },
    goal: { uz: 'Zaif kirish shaklini parolsiz oching, soʻng uni bitta oʻzgarish bilan tuzating.', ru: 'Обойдите уязвимую форму входа без пароля, а потом исправьте её одним изменением.' },
  },
  logs: {
    icon: 'magnifying-glass', minutes: 5, domain: 'defensive-security', lesson: 'logging-and-monitoring',
    title: { uz: 'Logdagi hujumchini topish', ru: 'Найти атакующего в логах' },
    goal: { uz: 'SSH logini filtrlang, hujum manbasini toping va toʻgʻri birinchi chorani tanlang.', ru: 'Отфильтруйте лог SSH, найдите источник атаки и выберите верный первый шаг.' },
  },
  firewall: {
    icon: 'shield-check', minutes: 4, domain: 'networking', lesson: 'what-is-a-firewall',
    title: { uz: 'Fayrvol qoidalari', ru: 'Правила файрвола' },
    goal: { uz: 'Qoidalarni shunday joylashtiringki, kerakli paketlar oʻtsin, qolganlari toʻxtasin.', ru: 'Расставьте правила так, чтобы нужные пакеты прошли, а остальные остановились.' },
  },
  hash: {
    icon: 'key', minutes: 3, domain: 'crypto', lesson: 'hashing-vs-encryption',
    title: { uz: 'Hash va tuz', ru: 'Хеш и соль' },
    goal: { uz: 'Bitta harfni oʻzgartiring va hash qanday butunlay almashishini koʻring.', ru: 'Измените одну букву и посмотрите, как полностью меняется хеш.' },
  },
  permissions: {
    icon: 'lock-key', minutes: 3, domain: 'linux', lesson: 'linux-permissions',
    title: { uz: 'Fayl huquqlari: rwx', ru: 'Права на файлы: rwx' },
    goal: { uz: 'Uchta vaziyat uchun toʻgʻri chmod raqamini yigʻing.', ru: 'Соберите правильное число chmod для трёх ситуаций.' },
  },
  subnet: {
    icon: 'tree-structure', minutes: 4, domain: 'networking', lesson: 'subnetting-basics',
    title: { uz: 'Tarmoqni boʻlish', ru: 'Деление на подсети' },
    goal: { uz: 'Niqobni suring va tarmoq, xostlar soni qanday oʻzgarishini koʻring.', ru: 'Двигайте маску и смотрите, как меняются сеть и число хостов.' },
  },
  password: {
    icon: 'shield-check', minutes: 3, domain: 'fundamentals', lesson: 'passwords-and-mfa',
    title: { uz: 'Parol mustahkamligi', ru: 'Стойкость пароля' },
    goal: { uz: 'Sinash uchun parol yozing va uni topish qancha vaqt olishini bilib oling.', ru: 'Придумайте пароль для пробы и узнайте, за сколько его подберут.' },
  },
};

export const LAB_ORDER: LabId[] = ['terminal', 'phishing', 'sqli', 'logs', 'firewall', 'hash', 'permissions', 'subnet', 'password'];
