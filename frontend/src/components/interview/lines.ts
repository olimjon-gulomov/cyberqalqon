import type { AdaptiveSession, InterviewItem } from '@/lib/api';

/**
 * What Dilnoza, the interviewer, says. Copy lives here (not in i18n.ts) so the
 * room can vary its lines without touching the shared dictionary.
 *
 * Every reaction is about the learner's answer only: right or wrong, the level
 * moving, a follow-up coming. None of them hints at which option was right.
 */
export type { Lang } from '@/lib/i18n';
export const pick = (lang: string) => (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);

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

type Pair = [uz: string, ru: string, en: string];

const LINES: Record<Situation, Pair[]> = {
  up: [
    ['Yaxshi. Endi bir daraja chuqurroq tushamiz.', 'Хорошо. Давайте копнём на уровень глубже.', 'Good. Let\'s go one level deeper.'],
    ['Toʻgʻri. Keyingi savol qiyinroq boʻladi.', 'Верно. Следующий вопрос будет сложнее.', 'Correct. The next question will be harder.'],
    ['Aniq javob. Darajani oshiraman.', 'Точный ответ. Поднимаю уровень.', 'Exact answer. I\'m raising the level.'],
    ['Zoʻr. Qani, murakkabroq holatni koʻraylik.', 'Отлично. Посмотрим на случай посложнее.', 'Great. Let\'s look at a harder case.'],
    ['Toʻgʻri topdingiz. Endi qiyinroq savol.', 'В точку. Теперь вопрос потруднее.', 'Spot on. Now a tougher question.'],
    ['Ishonchli. Bir pogʻona yuqoriga chiqamiz.', 'Уверенно. Поднимаемся на ступень выше.', 'Confident. Let\'s step up a level.'],
  ],
  top: [
    ['Toʻgʻri. Eng yuqori darajada qolamiz.', 'Верно. Остаёмся на самом высоком уровне.', 'Correct. We stay at the top level.'],
    ['Kuchli javob. Shu surʼatni saqlaymiz.', 'Сильный ответ. Держим темп.', 'Strong answer. Keeping the pace.'],
    ['Aniq. Chuqur savollar davom etadi.', 'Точно. Продолжаем глубокие вопросы.', 'Exactly. The deep questions continue.'],
    ['Yaxshi. Qiyin savollar sizga mos ekan.', 'Хорошо. Сложные вопросы вам по силам.', 'Good. Hard questions suit you.'],
    ['Toʻgʻri. Darajani pasaytirmaymiz.', 'Верно. Уровень не снижаем.', 'Correct. We won\'t lower the level.'],
    ['Zoʻr. Yana bitta murakkab savol.', 'Отлично. Ещё один непростой вопрос.', 'Great. One more tough question.'],
  ],
  why: [
    ['Toʻgʻri. Lekin nega aynan shunday?', 'Верно. Но почему именно так?', 'Correct. But why exactly that?'],
    ['Yaxshi. Endi sababini tushuntiring.', 'Хорошо. А теперь объясните причину.', 'Good. Now explain the reason.'],
    ['Toʻgʻri javob. Bir savol bilan tekshiraman: nima uchun?', 'Правильно. Проверю одним вопросом: почему?', 'Right. One check question: why?'],
    ['Mayli. Bu tasodif emasligini koʻrsating: nega shunday?', 'Допустим. Покажите, что это не случайность: почему так?', 'Fair enough. Show me it wasn\'t luck: why is that?'],
    ['Javob toʻgʻri. Uning ortidagi mantiq-chi?', 'Ответ верный. А какая за ним логика?', 'The answer is right. What is the logic behind it?'],
    ['Yaxshi. Bir qadam chuqurroq: buning sababi nima?', 'Хорошо. На шаг глубже: в чём причина?', 'Good. One step deeper: what is the reason?'],
  ],
  probeRight: [
    ['Ana shu - haqiqiy tushunish.', 'Вот это и есть настоящее понимание.', 'That is real understanding.'],
    ['Mantiqni ham bilasiz. Ajoyib.', 'Логику вы тоже знаете. Отлично.', 'You know the logic too. Great.'],
    ['Ha, sababini toʻgʻri koʻrdingiz.', 'Да, причину вы видите верно.', 'Yes, you see the reason correctly.'],
    ['Yaxshi asoslandi. Davom etamiz.', 'Хорошо обосновано. Продолжаем.', 'Well reasoned. Let\'s continue.'],
    ['Demak, tasodif emas. Zoʻr.', 'Значит, не случайность. Отлично.', 'So it wasn\'t luck. Great.'],
    ['Aniq tushuntirdingiz. Keyingisiga oʻtamiz.', 'Чётко объяснили. Идём дальше.', 'Clearly explained. Moving on.'],
  ],
  probeWrong: [
    ['Hmm, javob toʻgʻri edi, lekin sababi chalkashdi.', 'Хм, ответ был верным, но с причиной вышла путаница.', 'Hmm, the answer was right, but the reason got muddled.'],
    ['Asoslashda biroz noaniqlik bor. Hisobotda koʻrib chiqamiz.', 'В обосновании есть неточность. Разберём в отчёте.', 'There is an inaccuracy in the reasoning. We\'ll go over it in the report.'],
    ['Natijani bilasiz, mantiqini yana bir bor oʻqib chiqing.', 'Результат вы знаете, а логику стоит перечитать.', 'You know the result, but the logic is worth rereading.'],
    ['Mayli, buni yozib qoʻydim. Davom etamiz.', 'Ладно, отметила. Продолжаем.', 'Okay, noted. Let\'s continue.'],
    ['Sababi boshqacha edi. Keyin birga tahlil qilamiz.', 'Причина была в другом. Потом разберём вместе.', 'The reason was different. We\'ll go over it together later.'],
    ['Yarim yoʻl bosib oʻtildi. Keyingi savol.', 'Половина пути пройдена. Следующий вопрос.', 'Halfway there. Next question.'],
  ],
  down: [
    ['Keling, bunga boshqa tomondan qaraymiz.', 'Давайте посмотрим на это с другой стороны.', 'Let\'s look at this from another side.'],
    ['Unchalik emas. Bir daraja pastroqdan davom etamiz.', 'Не совсем. Продолжим уровнем ниже.', 'Not quite. We\'ll continue one level down.'],
    ['Hechqisi yoʻq. Asoslarni mustahkamlab olamiz.', 'Ничего страшного. Укрепим основу.', 'No problem. Let\'s strengthen the basics.'],
    ['Bu safar emas. Biroz soddaroq savol beraman.', 'В этот раз нет. Задам вопрос попроще.', 'Not this time. I\'ll ask an easier question.'],
    ['Mayli, boshqa burchakdan yondashamiz.', 'Ладно, зайдём с другого угла.', 'Okay, let\'s come at it from another angle.'],
    ['Xato ham maʼlumot. Darajani biroz tushiraman.', 'Ошибка - тоже информация. Немного снижу уровень.', 'A mistake is information too. I\'ll lower the level a little.'],
  ],
  floor: [
    ['Unchalik emas. Boshqa mavzuga oʻtamiz.', 'Не совсем. Перейдём к другой теме.', 'Not quite. Let\'s move to another topic.'],
    ['Bu mavzuni hisobotda albatta koʻrib chiqing.', 'Эту тему обязательно разберите в отчёте.', 'Be sure to review this topic in the report.'],
    ['Hechqisi yoʻq, hamma shu yerdan boshlagan.', 'Ничего, все когда-то с этого начинали.', 'It\'s fine, everyone starts here.'],
    ['Mayli. Boshqa savol bilan urinib koʻramiz.', 'Ладно. Попробуем другой вопрос.', 'Okay. Let\'s try another question.'],
    ['Bu safar chiqmadi. Davom etamiz.', 'В этот раз не вышло. Продолжаем.', 'It didn\'t work this time. Let\'s continue.'],
    ['Yozib oldim. Yangi savol - yangi imkoniyat.', 'Записала. Новый вопрос - новый шанс.', 'Noted. A new question is a new chance.'],
  ],
  skip: [
    ['Mayli, buni oʻtkazib yuboramiz.', 'Хорошо, пропустим этот.', 'Okay, we\'ll skip this one.'],
    ['Tushunarli. Bilmasangiz, taxmin qilmagan maʼqul.', 'Понимаю. Если не знаете, лучше не гадать.', 'I understand. If you don\'t know, it\'s better not to guess.'],
    ['Oʻtkazdik. Keyingisi.', 'Пропустили. Следующий.', 'Skipped. Next one.'],
    ['Halol javob ham yaxshi. Davom etamiz.', 'Честный ответ - тоже хорошо. Продолжаем.', 'An honest answer is good too. Let\'s continue.'],
    ['Yaxshi, bu savolga qaytmaymiz.', 'Ладно, к этому вопросу не вернёмся.', 'Okay, we won\'t come back to this question.'],
    ['Mayli. Vaqtni keyingi savolga sarflaymiz.', 'Хорошо. Потратим время на следующий.', 'Okay. Let\'s spend the time on the next one.'],
  ],
  evidence: [
    ['Toʻgʻri qaror. Hozirgina yangi dalil keldi...', 'Верное решение. Только что пришла новая улика...', 'Right decision. New evidence just arrived...'],
    ['Yaxshi. Qarang, loglarda nimadir paydo boʻldi.', 'Хорошо. Смотрите, в логах кое-что появилось.', 'Good. Look, something appeared in the logs.'],
    ['Toʻgʻri yoʻnalish. Mana yangi maʼlumot.', 'Верное направление. Вот новые данные.', 'Right direction. Here is new data.'],
    ['Mantiqli. Monitoring yangi signal berdi...', 'Логично. Мониторинг выдал новый сигнал...', 'Logical. Monitoring raised a new signal...'],
    ['Yaxshi qadam. Endi buni koʻring.', 'Хороший шаг. Теперь взгляните на это.', 'Good step. Now take a look at this.'],
    ['Toʻgʻri. Vaziyat oʻzgaryapti, yangi dalilga qarang.', 'Верно. Ситуация меняется, посмотрите на новую улику.', 'Correct. The situation is changing, look at the new evidence.'],
  ],
  stepRight: [
    ['Toʻgʻri qaror. Keyingi qadam.', 'Верное решение. Следующий шаг.', 'Right decision. Next step.'],
    ['Yaxshi. Hodisa nazoratda, davom etamiz.', 'Хорошо. Инцидент под контролем, продолжаем.', 'Good. The incident is under control, let\'s continue.'],
    ['Aniq harakat. Endi nima qilamiz?', 'Чёткое действие. Что дальше?', 'Clear action. What next?'],
    ['Toʻgʻri. Jamoa qaroringizni bajaryapti.', 'Верно. Команда выполняет ваше решение.', 'Correct. The team is carrying out your decision.'],
    ['Zoʻr. Keyingi qarorni sizdan kutyapmiz.', 'Отлично. Ждём от вас следующего решения.', 'Great. We\'re waiting for your next decision.'],
    ['Mantiqli qadam. Davom etamiz.', 'Логичный шаг. Продолжаем.', 'Logical step. Let\'s continue.'],
  ],
  stepWrong: [
    ['Bu qaror xavfli edi. Keyingi qadamda ehtiyot boʻling.', 'Это было рискованное решение. На следующем шаге осторожнее.', 'That was a risky decision. Be more careful at the next step.'],
    ['Unchalik emas. Dalillarni yana bir bor koʻzdan kechiring.', 'Не совсем. Ещё раз пройдитесь по уликам.', 'Not quite. Go through the evidence once more.'],
    ['Hmm, bu yoʻl uzoqqa olib bormaydi. Davom etamiz.', 'Хм, этот путь далеко не ведёт. Продолжаем.', 'Hmm, this path won\'t get far. Let\'s continue.'],
    ['Bu safar emas. Hodisa hali davom etyapti.', 'В этот раз нет. Инцидент ещё идёт.', 'Not this time. The incident is still going.'],
    ['Mayli, buni yozib qoʻydim. Keyingi qaror.', 'Ладно, отметила. Следующее решение.', 'Okay, noted. Next decision.'],
    ['Bu vaqtni yoʻqotdi. Endi tezroq harakat qilamiz.', 'Это стоило нам времени. Теперь действуем быстрее.', 'That cost us time. Now we act faster.'],
  ],
  consequence: [
    ['Afsus, bu qarorning narxi bor. Nima boʻlganini qarang.', 'Увы, у этого решения есть цена. Посмотрите, что случилось.', 'Sadly, this decision has a price. See what happened.'],
    ['Hujumchi bu imkoniyatdan foydalandi...', 'Атакующий воспользовался этим шансом...', 'The attacker took that chance...'],
    ['Vaziyat yomonlashdi. Mana oqibati.', 'Ситуация ухудшилась. Вот последствия.', 'The situation got worse. Here are the consequences.'],
    ['Bu qadam qimmatga tushdi. Endi tuzatishimiz kerak.', 'Этот шаг обошёлся дорого. Теперь придётся исправлять.', 'That step was costly. Now we have to fix it.'],
    ['Qarang, nima sodir boʻldi. Endi qanday harakat qilamiz?', 'Смотрите, что произошло. Как будем действовать?', 'See what happened. How do we act?'],
    ['Oqibat keldi. Xotirjam, keyingi qadamda vaziyatni tuzatamiz.', 'Последствия налицо. Спокойно, на следующем шаге всё исправим.', 'The consequences are here. Stay calm, we\'ll fix it at the next step.'],
  ],
  toScenario: [
    ['Nazariya tugadi. Endi real hodisa: «{title}». {m} daqiqa.', 'Теория закончена. Теперь реальный инцидент: «{title}». {m} минут.', 'Theory is done. Now a real incident: “{title}”. {m} minutes.'],
    ['Bilimni koʻrdik, endi amalda sinaymiz: «{title}». Vaqt: {m} daqiqa.', 'Знания мы увидели, теперь проверим их в деле: «{title}». Время: {m} минут.', 'We\'ve seen the knowledge, now let\'s test it in action: “{title}”. Time: {m} minutes.'],
    ['Keyingi bosqich - hodisa: «{title}». Har qadamda qaror sizdan. {m} daqiqa.', 'Следующий этап - инцидент: «{title}». Решения за вами. {m} минут.', 'Next stage: incident “{title}”. The decisions are yours. {m} minutes.'],
    ['Navbatchilik boshlandi: «{title}». Dalillarni oʻqing va qaror qiling. {m} daqiqa.', 'Начинается дежурство: «{title}». Читайте улики и решайте. {m} минут.', 'Your shift begins: “{title}”. Read the evidence and decide. {m} minutes.'],
  ],
  toCoding: [
    ['Hodisa yopildi. Oxirgi bosqich - kod: «{title}». {m} daqiqa.', 'Инцидент закрыт. Последний этап - код: «{title}». {m} минут.', 'Incident closed. Final stage: code, “{title}”. {m} minutes.'],
    ['Yaxshi ishladingiz. Endi kichik dastur yozamiz: «{title}». {m} daqiqa.', 'Хорошая работа. Теперь напишем небольшую программу: «{title}». {m} минут.', 'Good work. Now let\'s write a small program: “{title}”. {m} minutes.'],
    ['Oxirgi qism: «{title}». Namunalarni istagancha ishga tushiring. {m} daqiqa.', 'Последняя часть: «{title}». Запускайте примеры сколько угодно. {m} минут.', 'Last part: “{title}”. Run the examples as often as you like. {m} minutes.'],
    ['Nazariya va hodisa ortda. Endi kod: «{title}». {m} daqiqa.', 'Теория и инцидент позади. Теперь код: «{title}». {m} минут.', 'Theory and incident are behind you. Now code: “{title}”. {m} minutes.'],
  ],
  stale: [
    ['Bu savolga boshqa oynada javob berilgan ekan. Davom etamiz.', 'Похоже, на этот вопрос уже ответили в другой вкладке. Продолжаем.', 'Looks like this question was already answered in another tab. Let\'s continue.'],
  ],
  timeUp: [
    ['Bu bosqich vaqti tugadi. Qolgan savollar oʻtkazib yuboriladi.', 'Время этапа вышло. Оставшиеся вопросы пропускаем.', 'The time for this stage is up. We skip the remaining questions.'],
  ],
  resume: [
    ['Qaytganingiz yaxshi. Toʻxtagan joyimizdan davom etamiz.', 'С возвращением. Продолжим с того места, где остановились.', 'Welcome back. Let\'s continue where we left off.'],
    ['Yana salom! Suhbatni davom ettiramiz.', 'Снова здравствуйте! Продолжаем разговор.', 'Hello again! Let\'s continue the conversation.'],
  ],
};

const used: Partial<Record<Situation, number>> = {};

/** A line for the situation, never the same one twice in a row. */
export function line(s: Situation, lang: string, vars: Record<string, string | number> = {}): string {
  const list = LINES[s];
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === used[s]) i = (i + 1) % list.length;
  used[s] = i;
  const text = list[i][lang === 'en' ? 2 : lang === 'ru' ? 1 : 0];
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
  1: ['Asos', 'Основы', 'Basics'],
  2: ['Amaliyot', 'Практика', 'Practice'],
  3: ['Chuqur', 'Глубина', 'Deep'],
};

export const CONFIDENCE: Record<1 | 2 | 3, Pair> = {
  1: ['Ikkilanaman', 'Сомневаюсь', 'I\'m unsure'],
  2: ['Ancha ishonaman', 'Почти уверенно', 'Fairly sure'],
  3: ['Aniq bilaman', 'Точно знаю', 'I know for sure'],
};

/** Dilnoza's own words outside reactions. */
export const SAY = {
  hello: [
    'Salom! Men Dilnoza, SOC jamoasi rahbariman. Bugun «{role}» roli boʻyicha suhbatlashamiz. Savollar sizga moslashadi: toʻgʻri javobdan keyin qiyinroq, xatodan keyin soddaroq. Baʼzan «nega?» deb soʻrayman.',
    'Здравствуйте! Я Дилноза, руковожу SOC-командой. Сегодня собеседование на роль «{role}». Вопросы подстраиваются под вас: после верного ответа сложнее, после ошибки проще. Иногда я спрошу «почему?».',
    'Hello! I\'m Dilnoza, I lead the SOC team. Today is an interview for the role “{role}”. The questions adapt to you: harder after a right answer, easier after a mistake. Sometimes I will ask “why?”.',
  ] as Pair,
  concepts: [
    'Birinchi bosqich - nazariya: {n} ta savol, {m} daqiqa. Har javobdan oldin qanchalik ishonchingiz borligini belgilang.',
    'Первый этап - теория: {n} вопросов, {m} минут. Перед каждым ответом отметьте, насколько вы уверены.',
    'Stage one is theory: {n} questions, {m} minutes. Before each answer, mark how sure you are.',
  ] as Pair,
  complete: ['Intervyu tugadi. Rahmat, yaxshi suhbat boʻldi!', 'Интервью окончено. Спасибо, хороший был разговор!', 'The interview is over. Thank you, it was a good talk!'] as Pair,
};
