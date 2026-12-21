import type { AdaptiveSession, InterviewItem } from '@/lib/api';

/**
 * What Dilnoza, the interviewer, says. Copy lives here (not in i18n.ts) so the
 * room can vary its lines without touching the shared dictionary.
 *
 * Every reaction is about the learner's answer only: right or wrong, the level
 * moving, a follow-up coming. None of them hints at which option was right.
 */
export type Lang = 'uz' | 'ru';
export const pick = (lang: string) => (uz: string, ru: string) => (lang === 'ru' ? ru : uz);

export type Situation =
  | 'up' // right, the level went up
  | 'top' // right, already at the top level
  | 'why' // right, and a "why?" follow-up comes next
  | 'probeRight'
  | 'probeWrong'
  | 'down' // wrong, the level went down
  | 'floor' // wrong, already at the first level
  | 'skip'
  | 'evidence' // a right step, new evidence arrives
  | 'stepRight'
  | 'stepWrong'
  | 'consequence' // a wrong step, and its cost arrives
  | 'toScenario'
  | 'toCoding'
  | 'stale'
  | 'timeUp'
  | 'resume';

type Pair = [uz: string, ru: string];

const LINES: Record<Situation, Pair[]> = {
  up: [
    ['Yaxshi. Endi bir daraja chuqurroq tushamiz.', 'Хорошо. Давайте копнём на уровень глубже.'],
    ['Toʻgʻri. Keyingi savol qiyinroq boʻladi.', 'Верно. Следующий вопрос будет сложнее.'],
    ['Aniq javob. Darajani oshiraman.', 'Точный ответ. Поднимаю уровень.'],
    ['Zoʻr. Qani, murakkabroq holatni koʻraylik.', 'Отлично. Посмотрим на случай посложнее.'],
    ['Toʻgʻri topdingiz. Endi qiyinroq savol.', 'В точку. Теперь вопрос потруднее.'],
    ['Ishonchli. Bir pogʻona yuqoriga chiqamiz.', 'Уверенно. Поднимаемся на ступень выше.'],
  ],
  top: [
    ['Toʻgʻri. Eng yuqori darajada qolamiz.', 'Верно. Остаёмся на самом высоком уровне.'],
    ['Kuchli javob. Shu surʼatni saqlaymiz.', 'Сильный ответ. Держим темп.'],
    ['Aniq. Chuqur savollar davom etadi.', 'Точно. Продолжаем глубокие вопросы.'],
    ['Yaxshi. Qiyin savollar sizga mos ekan.', 'Хорошо. Сложные вопросы вам по силам.'],
    ['Toʻgʻri. Darajani pasaytirmaymiz.', 'Верно. Уровень не снижаем.'],
    ['Zoʻr. Yana bitta murakkab savol.', 'Отлично. Ещё один непростой вопрос.'],
  ],
  why: [
    ['Toʻgʻri. Lekin nega aynan shunday?', 'Верно. Но почему именно так?'],
    ['Yaxshi. Endi sababini tushuntiring.', 'Хорошо. А теперь объясните причину.'],
    ['Toʻgʻri javob. Bir savol bilan tekshiraman: nima uchun?', 'Правильно. Проверю одним вопросом: почему?'],
    ['Mayli. Bu tasodif emasligini koʻrsating: nega shunday?', 'Допустим. Покажите, что это не случайность: почему так?'],
    ['Javob toʻgʻri. Uning ortidagi mantiq-chi?', 'Ответ верный. А какая за ним логика?'],
    ['Yaxshi. Bir qadam chuqurroq: buning sababi nima?', 'Хорошо. На шаг глубже: в чём причина?'],
  ],
  probeRight: [
    ['Ana shu - haqiqiy tushunish.', 'Вот это и есть настоящее понимание.'],
    ['Mantiqni ham bilasiz. Ajoyib.', 'Логику вы тоже знаете. Отлично.'],
    ['Ha, sababini toʻgʻri koʻrdingiz.', 'Да, причину вы видите верно.'],
    ['Yaxshi asoslandi. Davom etamiz.', 'Хорошо обосновано. Продолжаем.'],
    ['Demak, tasodif emas. Zoʻr.', 'Значит, не случайность. Отлично.'],
    ['Aniq tushuntirdingiz. Keyingisiga oʻtamiz.', 'Чётко объяснили. Идём дальше.'],
  ],
  probeWrong: [
    ['Hmm, javob toʻgʻri edi, lekin sababi chalkashdi.', 'Хм, ответ был верным, но с причиной вышла путаница.'],
    ['Asoslashda biroz noaniqlik bor. Hisobotda koʻrib chiqamiz.', 'В обосновании есть неточность. Разберём в отчёте.'],
    ['Natijani bilasiz, mantiqini yana bir bor oʻqib chiqing.', 'Результат вы знаете, а логику стоит перечитать.'],
    ['Mayli, buni yozib qoʻydim. Davom etamiz.', 'Ладно, отметила. Продолжаем.'],
    ['Sababi boshqacha edi. Keyin birga tahlil qilamiz.', 'Причина была в другом. Потом разберём вместе.'],
    ['Yarim yoʻl bosib oʻtildi. Keyingi savol.', 'Половина пути пройдена. Следующий вопрос.'],
  ],
  down: [
    ['Keling, bunga boshqa tomondan qaraymiz.', 'Давайте посмотрим на это с другой стороны.'],
    ['Unchalik emas. Bir daraja pastroqdan davom etamiz.', 'Не совсем. Продолжим уровнем ниже.'],
    ['Hechqisi yoʻq. Asoslarni mustahkamlab olamiz.', 'Ничего страшного. Укрепим основу.'],
    ['Bu safar emas. Biroz soddaroq savol beraman.', 'В этот раз нет. Задам вопрос попроще.'],
    ['Mayli, boshqa burchakdan yondashamiz.', 'Ладно, зайдём с другого угла.'],
    ['Xato ham maʼlumot. Darajani biroz tushiraman.', 'Ошибка - тоже информация. Немного снижу уровень.'],
  ],
  floor: [
    ['Unchalik emas. Boshqa mavzuga oʻtamiz.', 'Не совсем. Перейдём к другой теме.'],
    ['Bu mavzuni hisobotda albatta koʻrib chiqing.', 'Эту тему обязательно разберите в отчёте.'],
    ['Hechqisi yoʻq, hamma shu yerdan boshlagan.', 'Ничего, все когда-то с этого начинали.'],
    ['Mayli. Boshqa savol bilan urinib koʻramiz.', 'Ладно. Попробуем другой вопрос.'],
    ['Bu safar chiqmadi. Davom etamiz.', 'В этот раз не вышло. Продолжаем.'],
    ['Yozib oldim. Yangi savol - yangi imkoniyat.', 'Записала. Новый вопрос - новый шанс.'],
  ],
  skip: [
    ['Mayli, buni oʻtkazib yuboramiz.', 'Хорошо, пропустим этот.'],
    ['Tushunarli. Bilmasangiz, taxmin qilmagan maʼqul.', 'Понимаю. Если не знаете, лучше не гадать.'],
    ['Oʻtkazdik. Keyingisi.', 'Пропустили. Следующий.'],
    ['Halol javob ham yaxshi. Davom etamiz.', 'Честный ответ - тоже хорошо. Продолжаем.'],
    ['Yaxshi, bu savolga qaytmaymiz.', 'Ладно, к этому вопросу не вернёмся.'],
    ['Mayli. Vaqtni keyingi savolga sarflaymiz.', 'Хорошо. Потратим время на следующий.'],
  ],
  evidence: [
    ['Toʻgʻri qaror. Hozirgina yangi dalil keldi...', 'Верное решение. Только что пришла новая улика...'],
    ['Yaxshi. Qarang, loglarda nimadir paydo boʻldi.', 'Хорошо. Смотрите, в логах кое-что появилось.'],
    ['Toʻgʻri yoʻnalish. Mana yangi maʼlumot.', 'Верное направление. Вот новые данные.'],
    ['Mantiqli. Monitoring yangi signal berdi...', 'Логично. Мониторинг выдал новый сигнал...'],
    ['Yaxshi qadam. Endi buni koʻring.', 'Хороший шаг. Теперь взгляните на это.'],
    ['Toʻgʻri. Vaziyat oʻzgaryapti, yangi dalilga qarang.', 'Верно. Ситуация меняется, посмотрите на новую улику.'],
  ],
  stepRight: [
    ['Toʻgʻri qaror. Keyingi qadam.', 'Верное решение. Следующий шаг.'],
    ['Yaxshi. Hodisa nazoratda, davom etamiz.', 'Хорошо. Инцидент под контролем, продолжаем.'],
    ['Aniq harakat. Endi nima qilamiz?', 'Чёткое действие. Что дальше?'],
    ['Toʻgʻri. Jamoa qaroringizni bajaryapti.', 'Верно. Команда выполняет ваше решение.'],
    ['Zoʻr. Keyingi qarorni sizdan kutyapmiz.', 'Отлично. Ждём от вас следующего решения.'],
    ['Mantiqli qadam. Davom etamiz.', 'Логичный шаг. Продолжаем.'],
  ],
  stepWrong: [
    ['Bu qaror xavfli edi. Keyingi qadamda ehtiyot boʻling.', 'Это было рискованное решение. На следующем шаге осторожнее.'],
    ['Unchalik emas. Dalillarni yana bir bor koʻzdan kechiring.', 'Не совсем. Ещё раз пройдитесь по уликам.'],
    ['Hmm, bu yoʻl uzoqqa olib bormaydi. Davom etamiz.', 'Хм, этот путь далеко не ведёт. Продолжаем.'],
    ['Bu safar emas. Hodisa hali davom etyapti.', 'В этот раз нет. Инцидент ещё идёт.'],
    ['Mayli, buni yozib qoʻydim. Keyingi qaror.', 'Ладно, отметила. Следующее решение.'],
    ['Bu vaqtni yoʻqotdi. Endi tezroq harakat qilamiz.', 'Это стоило нам времени. Теперь действуем быстрее.'],
  ],
  consequence: [
    ['Afsus, bu qarorning narxi bor. Nima boʻlganini qarang.', 'Увы, у этого решения есть цена. Посмотрите, что случилось.'],
    ['Hujumchi bu imkoniyatdan foydalandi...', 'Атакующий воспользовался этим шансом...'],
    ['Vaziyat yomonlashdi. Mana oqibati.', 'Ситуация ухудшилась. Вот последствия.'],
    ['Bu qadam qimmatga tushdi. Endi tuzatishimiz kerak.', 'Этот шаг обошёлся дорого. Теперь придётся исправлять.'],
    ['Qarang, nima sodir boʻldi. Endi qanday harakat qilamiz?', 'Смотрите, что произошло. Как будем действовать?'],
    ['Oqibat keldi. Xotirjam, keyingi qadamda vaziyatni tuzatamiz.', 'Последствия налицо. Спокойно, на следующем шаге всё исправим.'],
  ],
  toScenario: [
    ['Nazariya tugadi. Endi real hodisa: «{title}». {m} daqiqa.', 'Теория закончена. Теперь реальный инцидент: «{title}». {m} минут.'],
    ['Bilimni koʻrdik, endi amalda sinaymiz: «{title}». Vaqt: {m} daqiqa.', 'Знания мы увидели, теперь проверим их в деле: «{title}». Время: {m} минут.'],
    ['Keyingi bosqich - hodisa: «{title}». Har qadamda qaror sizdan. {m} daqiqa.', 'Следующий этап - инцидент: «{title}». Решения за вами. {m} минут.'],
    ['Navbatchilik boshlandi: «{title}». Dalillarni oʻqing va qaror qiling. {m} daqiqa.', 'Начинается дежурство: «{title}». Читайте улики и решайте. {m} минут.'],
  ],
  toCoding: [
    ['Hodisa yopildi. Oxirgi bosqich - kod: «{title}». {m} daqiqa.', 'Инцидент закрыт. Последний этап - код: «{title}». {m} минут.'],
    ['Yaxshi ishladingiz. Endi kichik dastur yozamiz: «{title}». {m} daqiqa.', 'Хорошая работа. Теперь напишем небольшую программу: «{title}». {m} минут.'],
    ['Oxirgi qism: «{title}». Namunalarni istagancha ishga tushiring. {m} daqiqa.', 'Последняя часть: «{title}». Запускайте примеры сколько угодно. {m} минут.'],
    ['Nazariya va hodisa ortda. Endi kod: «{title}». {m} daqiqa.', 'Теория и инцидент позади. Теперь код: «{title}». {m} минут.'],
  ],
  stale: [
    ['Bu savolga boshqa oynada javob berilgan ekan. Davom etamiz.', 'Похоже, на этот вопрос уже ответили в другой вкладке. Продолжаем.'],
  ],
  timeUp: [
    ['Bu bosqich vaqti tugadi. Qolgan savollar oʻtkazib yuboriladi.', 'Время этапа вышло. Оставшиеся вопросы пропускаем.'],
  ],
  resume: [
    ['Qaytganingiz yaxshi. Toʻxtagan joyimizdan davom etamiz.', 'С возвращением. Продолжим с того места, где остановились.'],
    ['Yana salom! Suhbatni davom ettiramiz.', 'Снова здравствуйте! Продолжаем разговор.'],
  ],
};

const used: Partial<Record<Situation, number>> = {};

/** A line for the situation, never the same one twice in a row. */
export function line(s: Situation, lang: string, vars: Record<string, string | number> = {}): string {
  const list = LINES[s];
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === used[s]) i = (i + 1) % list.length;
  used[s] = i;
  const text = list[i][lang === 'ru' ? 1 : 0];
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** Which situations an answer leads to, in the order Dilnoza says them. */
export function reactionTo(item: InterviewItem, verdict: 'right' | 'wrong', choice: number | null, before: AdaptiveSession, after: AdaptiveSession): Situation[] {
  const out: Situation[] = [];
  const next = after.current;
  if (choice === null) out.push('skip');
  else if (item.kind === 'concept') {
    if (next?.kind === 'probe') out.push('why');
    else if (verdict === 'right') out.push(after.progress.level > before.progress.level ? 'up' : 'top');
    else out.push(after.progress.level < before.progress.level ? 'down' : 'floor');
  } else if (item.kind === 'probe') out.push(verdict === 'right' ? 'probeRight' : 'probeWrong');
  else if (verdict === 'right') out.push(next?.kind === 'step' && next.evidence ? 'evidence' : 'stepRight');
  else out.push(next?.kind === 'step' && next.consequence ? 'consequence' : 'stepWrong');
  // A skipped step can still bring a consequence card: say so.
  if (choice === null && next?.kind === 'step' && next.consequence) out.push('consequence');
  if (before.stage === 'concepts' && after.stage === 'scenario') out.push('toScenario');
  if (before.stage !== 'coding' && after.stage === 'coding') out.push('toCoding');
  return out;
}

export const MOOD_OF: Partial<Record<Situation, 'happy' | 'concerned' | 'talking'>> = {
  up: 'happy',
  top: 'happy',
  why: 'talking',
  probeRight: 'happy',
  probeWrong: 'concerned',
  down: 'concerned',
  floor: 'concerned',
  evidence: 'talking',
  stepRight: 'happy',
  stepWrong: 'concerned',
  consequence: 'concerned',
};

export const LEVEL_NAME: Record<1 | 2 | 3, Pair> = {
  1: ['Asos', 'Основы'],
  2: ['Amaliyot', 'Практика'],
  3: ['Chuqur', 'Глубина'],
};

export const CONFIDENCE: Record<1 | 2 | 3, Pair> = {
  1: ['Ikkilanaman', 'Сомневаюсь'],
  2: ['Ancha ishonaman', 'Почти уверенно'],
  3: ['Aniq bilaman', 'Точно знаю'],
};

/** Dilnoza's own words outside reactions. */
export const SAY = {
  hello: [
    'Salom! Men Dilnoza, SOC jamoasi rahbariman. Bugun «{role}» roli boʻyicha suhbatlashamiz. Savollar sizga moslashadi: toʻgʻri javobdan keyin qiyinroq, xatodan keyin soddaroq. Baʼzan «nega?» deb soʻrayman.',
    'Здравствуйте! Я Дилноза, руковожу SOC-командой. Сегодня собеседование на роль «{role}». Вопросы подстраиваются под вас: после верного ответа сложнее, после ошибки проще. Иногда я спрошу «почему?».',
  ] as Pair,
  concepts: [
    'Birinchi bosqich - nazariya: {n} ta savol, {m} daqiqa. Har javobdan oldin qanchalik ishonchingiz borligini belgilang.',
    'Первый этап - теория: {n} вопросов, {m} минут. Перед каждым ответом отметьте, насколько вы уверены.',
  ] as Pair,
  complete: ['Intervyu tugadi. Rahmat, yaxshi suhbat boʻldi!', 'Интервью окончено. Спасибо, хороший был разговор!'] as Pair,
};
