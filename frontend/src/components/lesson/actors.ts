import {
  AttackerIcon,
  CloudIcon,
  DatabaseIcon,
  GlobeIcon,
  KeyIcon,
  LaptopIcon,
  NetworkIcon,
  PersonIcon,
  ServerIcon,
  ShieldIcon,
  TerminalIcon,
} from '@/components/icons';

/**
 * A flow diagram's actors are free text in two languages ("Hujumchi",
 * "Браузер", "Load balancer"). Reading the name gives each one a picture:
 * the first matching rule wins, servers are the fallback. Order matters:
 * "Soxta Wi-Fi" is the attacker before it is a network, "Server egasi" a
 * person before it is a server.
 */
const RULES: [RegExp, typeof ServerIcon][] = [
  [/hujum|злоумыш|атакующ|мошен|firibgar|шантаж|shantaj|yovuz|вредн|soxta|фальшив|поддель|notanish|незнаком|посторон|begona|чужой/, AttackerIcon],
  [/brauzer|браузер|noutbuk|ноутбук|telefon|телефон|kompyuter|компьютер|пк |ekran|экран|printer|принтер|ilova|приложени/, LaptopIcon],
  [/bulut|облак|cloud/, CloudIcon],
  [/router|роутер|firewall|файрвол|switch|коммутатор|vpn|provayder|провайдер|internet|интернет|wi-fi|balancer|shlyuz|шлюз/, NetworkIcon],
  [/baza|база|bucket|ombor|хранилищ|disk|диск|fayl|файл|log|лог|repo|репозитор|siem|nusxa|копия|tarix|истори|papka|папка/, DatabaseIcon],
  [/iam|sts|sso|mfa|kod ilova|приложение кодов|sertifikat|сертифик/, KeyIcon],
  [/xavfsiz|безопасн|edr|soc|ci |проверка ci|tekshiruv/, ShieldIcon],
  [/skript|скрипт|shell|bot|бот|skaner|сканер|^ls|^cat$|^apt$|yadro|ядро|программа|dastur$|ls dasturi|mask_card/, TerminalIcon],
  [/^(siz|sen|вы|ты)$|ali|али|lola|лола|xodim|сотрудник|analitik|аналитик|foydalanuvchi|пользоват|hamkasb|коллег|doʻst|друг|взросл|ishonchli|dasturchi|разработчик|программист|pentester|пентестер|mutaxassis|специалист|tadqiqotchi|исследоват|buyurtmachi|заказчик|mijoz|клиент|egasi|владел|navbatchi|дежурн|kuzatuvchi|наблюдат|qurbon|жертв|aldangan|обманут|jamoa|команда|автор/, PersonIcon],
  [/sayt|сайт|veb|веб|bank|банк|doʻkon|магазин|forum|форум|github/, GlobeIcon],
];

export function actorIcon(name: string): typeof ServerIcon {
  const n = name.toLowerCase().trim();
  return RULES.find(([re]) => re.test(n))?.[1] ?? ServerIcon;
}
