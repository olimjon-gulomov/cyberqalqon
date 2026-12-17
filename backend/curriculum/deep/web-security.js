/** In-depth lesson text for the web security domain. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'what-is-sql-injection': {
    uz: `## Matn qaysi joyda kodga aylanadi

Baza serveriga tayyor SQL matni keladi. Uning qaysi qismini dasturchi, qaysi qismini foydalanuvchi yozganini baza bilmaydi. Bitta matn ikki xil kodda nima qilishini qadamma-qadam koʻring.

\`\`\`flow
title: Bitta matn, ikki xil natija
actors: Hujumchi, Sayt, Baza
1x>2: parol: ' OR '1'='1 | Login maydoniga ali, parol maydoniga shu matn yoziladi.
2x>3: ... AND pass = '' OR '1'='1' | Xavfli kod. Birinchi apostrof qiymatni yopadi, qolgani SQL kodiga aylanadi. AND avval hisoblanadi, shuning uchun OR butun shartni rost qiladi.
3x>2: Jadvaldagi barcha qatorlar | Sayt odatda birinchi qatorni oladi. U koʻpincha administrator hisobi boʻladi.
1x>2: Yana oʻsha matn | Endi sayt parametrlangan soʻrov ishlatadi.
2=>3: SQL shabloni va alohida qiymat | Baza avval shablonni tahlil qiladi. Keyin kelgan qiymat kodga aylana olmaydi.
3=>2: 0 ta qator | Baza aynan shu belgilardan iborat parolni qidirdi va topmadi.
\`\`\`

## Xavfli va toʻgʻri kod

\`\`\`python
# Xavfli: matn soʻrovga yopishtiriladi
sql = "SELECT id FROM users WHERE login = '" + login + "' AND pass = '" + pw + "'"
cur.execute(sql)

# Toʻgʻri: shablon va qiymatlar alohida yuboriladi
sql = "SELECT id FROM users WHERE login = ? AND pass = ?"
cur.execute(sql, (login, pw))
\`\`\`

Birinchi holatda \`+\` belgisi foydalanuvchi matnini kod ichiga tikadi. Ikkinchisida \`?\` faqat joyni belgilaydi, qiymatlar esa \`execute\` ga ikkinchi argument boʻlib boradi. Namuna soddalashtirilgan: haqiqiy saytda parolning oʻzi emas, hashi saqlanadi.

Laboratoriyada ikkala rejimni sinang: avval oddiy login, keyin apostrof (bitta tirnoq) bor matn kiriting va SQL qanday oʻzgarishini kuzating.

\`\`\`lab
sqli
\`\`\`

Jadval yoki ustun nomini parametr qilib boʻlmaydi. Masalan, saralash ustunini foydalanuvchi tanlasa, uni koddagi ruxsat roʻyxati bilan solishtiring.

## Hujum izlari va zararni kamaytirish

\`\`\`text
203.0.113.45 "GET /items?id=7 HTTP/1.1" 200 5120
203.0.113.45 "GET /items?id=7%27 HTTP/1.1" 500 162
\`\`\`

\`%27\` - URL ichidagi apostrof. Undan keyin kelgan \`500\` xatosi apostrof SQL ga yetib borganini bildirishi mumkin. Bunday juftlik logda koʻrinsa, oʻsha sahifa kodini darhol tekshiring.

Zarar sayt bazaga qanday huquq bilan ulanishiga bogʻliq. Saytga faqat oʻz jadvallarini oʻqish va yozish huquqini bering, administrator hisobini bermang.

> **Haqiqiy voqea.** 2015-yil oktabrda Britaniyaning TalkTalk kompaniyasidan SQL injection orqali 156 959 mijoz maʼlumoti olindi. Tekshiruv shuni koʻrsatdiki, iyul va sentabrda ham shunday hujumlar boʻlgan, lekin sahifalar kuzatilmagani uchun hech kim payqamagan. Kompaniya 400 ming funt jarimaga tortildi.

## Eslab qoling va oʻzingizni tekshiring

- SQLi ning sababi bitta: maʼlumot va kod bitta matnga qoʻshilgan.
- Parametr qiymat uchun, ruxsat roʻyxati jadval va ustun nomlari uchun.
- Bazadagi eng kam huquq xatoni tuzatmaydi, lekin zararini cheklaydi.

\`\`\`check
Q: Dasturchi kiritilgan matndan apostroflarni oʻchirib tashladi. Nega bu yetarli emas?
A: Raqamli maydonda apostrof umuman kerak emas, masalan id = 7 OR 1=1. Bundan tashqari, Oʻktam yoki O'Brien kabi haqiqiy ismlar buziladi. Parametrlangan soʻrov ikkala muammoni ham hal qiladi.
Q: Soʻrov f-string bilan yigʻilgan, keyin execute ga berilgan. Bu parametrlangan soʻrovmi?
A: Yoʻq. f-string matnni bazaga yetmasdan oldin qoʻshib boʻladi. Qiymatlar execute ga alohida argument boʻlib borishi kerak.
\`\`\``,
    ru: `## Где текст превращается в код

Сервер базы получает готовый текст SQL. Он не знает, какую часть написал программист, а какую - пользователь. Посмотрите по шагам, что делает один и тот же текст в двух вариантах кода.

\`\`\`flow
title: Один текст, два результата
actors: Атакующий, Сайт, База
1x>2: пароль: ' OR '1'='1 | В поле логина вводят ali, в поле пароля - этот текст.
2x>3: ... AND pass = '' OR '1'='1' | Опасный код. Первая кавычка закрывает значение, остальное становится кодом SQL. AND вычисляется раньше, поэтому OR делает истинным всё условие.
3x>2: Все строки таблицы | Обычно сайт берёт первую строку. Часто это аккаунт администратора.
1x>2: Снова тот же текст | Теперь сайт использует параметризованный запрос.
2=>3: Шаблон SQL и отдельно значение | База сначала разбирает шаблон. Значение приходит позже и стать кодом уже не может.
3=>2: 0 строк | База искала пароль ровно из этих символов и не нашла.
\`\`\`

## Опасный и правильный код

\`\`\`python
# Опасно: текст приклеивается к запросу
sql = "SELECT id FROM users WHERE login = '" + login + "' AND pass = '" + pw + "'"
cur.execute(sql)

# Правильно: шаблон и значения передаются отдельно
sql = "SELECT id FROM users WHERE login = ? AND pass = ?"
cur.execute(sql, (login, pw))
\`\`\`

В первом случае \`+\` вшивает текст пользователя прямо в код. Во втором \`?\` лишь отмечает место, а значения уходят в \`execute\` вторым аргументом. Пример упрощён: настоящий сайт хранит не пароль, а его хеш.

В лаборатории попробуйте оба режима: введите сначала обычный логин, потом текст с одинарной кавычкой и посмотрите, как меняется SQL.

\`\`\`lab
sqli
\`\`\`

Имя таблицы или столбца параметром передать нельзя. Если пользователь выбирает, например, столбец для сортировки, сверяйте его со списком разрешённых имён в коде.

## Следы атаки и как уменьшить ущерб

\`\`\`text
203.0.113.45 "GET /items?id=7 HTTP/1.1" 200 5120
203.0.113.45 "GET /items?id=7%27 HTTP/1.1" 500 162
\`\`\`

\`%27\` - это кавычка внутри URL. Ошибка \`500\` сразу после неё может означать, что кавычка дошла до SQL. Увидели в логе такую пару - сразу проверьте код этой страницы.

Ущерб зависит от того, с какими правами сайт подключается к базе. Дайте ему только чтение и запись своих таблиц, но не учётную запись администратора.

> **Реальный случай.** В октябре 2015 года у британской компании TalkTalk через SQL injection украли данные 156 959 клиентов. Проверка показала, что такие же атаки были в июле и сентябре, но их никто не заметил: за страницами не следили. Компанию оштрафовали на 400 тысяч фунтов.

## Запомните и проверьте себя

- Причина SQLi одна: данные и код склеены в один текст.
- Параметры - для значений, список разрешённых имён - для таблиц и столбцов.
- Минимальные права в базе не исправляют ошибку, но ограничивают ущерб.

\`\`\`check
Q: Программист удаляет из введённого текста все кавычки. Почему этого мало?
A: В числовом поле кавычка вообще не нужна, например id = 7 OR 1=1. К тому же портятся настоящие имена вроде O'Brien. Параметризованный запрос решает обе проблемы.
Q: Запрос собрали через f-string и передали в execute. Это параметризованный запрос?
A: Нет. f-string склеивает текст ещё до отправки в базу. Значения должны идти в execute отдельным аргументом.
\`\`\``,
  },

  'xss-basics': {
    uz: `## Bitta izoh barcha brauzerlarga qanday yetadi

Brauzer sahifadagi skriptni kim yozganini bilmaydi. Agar u sayt yuborgan HTML ichida boʻlsa, brauzer uni saytning oʻz kodi deb bajaradi.

\`\`\`flow
title: Stored XSS va uning toʻxtatilishi
actors: Hujumchi, Sayt, Qurbon brauzeri
1x>2: Izoh: <script>...</script> | Sayt izohni tekshirmasdan bazaga yozadi.
3->2: Izohlar sahifasini soʻraydi | Qurbon hech qanday shubhali havolani bosmadi, oddiy sahifani ochdi.
2x>3: HTML ichida oʻsha skript | Brauzer uchun bu saytning oʻz kodi.
3x>2: Qurbon nomidan yashirin amal | Skript sahifani oʻqiy oladi va saytga qurbonning seansi bilan soʻrov yubora oladi.
3->2: Sahifani qayta soʻraydi | Endi dasturchi chiqarish joyini tuzatgan.
2=>3: &lt;script&gt; oddiy matn boʻlib | Belgilar ekranlangan: brauzer ularni koʻrsatadi, lekin bajarmaydi.
\`\`\`

Uchinchi tur ham bor: **DOM XSS**. Unda server aybdor emas, xavfli matnni sahifadagi JavaScript ning oʻzi HTML ga qoʻyadi.

## Xavfli va toʻgʻri kod

\`\`\`js
// Xavfli: matn HTML sifatida oʻqiladi
box.innerHTML = comment;

// Toʻgʻri: matn faqat matn boʻlib qoladi
box.textContent = comment;
\`\`\`

\`innerHTML\` satrni HTML deb tahlil qiladi, undagi teg va hodisalar ishga tushishi mumkin. \`textContent\` esa har bir belgini shunchaki matn sifatida chizadi.

Himoya matn **qayerga** qoʻyilishiga bogʻliq:

| Joy | Nima qilish kerak |
|---|---|
| Teg orasidagi matn | \`<\` va \`&\` belgilarini ekranlash |
| Atribut qiymati | Qoʻshtirnoq ichiga olish va ekranlash |
| \`href\` havolasi | Faqat \`https:\` bilan boshlanadigan manzilga ruxsat |
| Formatlangan matn | DOMPurify kabi tozalovchi kutubxona |

React va Jinja kabi vositalar odatda oʻzi ekranlaydi. \`dangerouslySetInnerHTML\` yoki \`|safe\` esa bu himoyani oʻchiradi, shuning uchun kod koʻrigida birinchi navbatda shularni qidiring.

## Samy va zaxira qatlamlar

> **Haqiqiy voqea.** 2005-yil oktabrda Samy Kamkar MySpace profiliga skript joyladi. Profilni ochgan har bir odam unga doʻstlik soʻrovi yuborar va skript uning profiliga ham koʻchar edi. Bir sutkadan kam vaqtda bir milliondan ortiq profil zararlandi va MySpace saytni vaqtincha toʻxtatdi.

Eʼtibor bering: skriptga parol ham, cookie matni ham kerak boʻlmadi. U ochiq seans ichida ishladi. Demak, \`HttpOnly\` cookie oʻgʻirlanishini toʻsadi, lekin XSS ning oʻzini yoʻq qilmaydi. **CSP** sarlavhasi begona skriptni bloklashga yordam beradi. Ikkalasi ham zaxira qatlam, asosiy himoya esa toʻgʻri chiqarish.

## Eslab qoling va oʻzingizni tekshiring

- Savol "matn qayerdan keldi?" emas, "matn qayerga qoʻyilyapti?" boʻlsin.
- Ekranlash chiqarish paytida qilinadi, chunki bitta matn turli joylarda ishlatiladi.
- Frameworkning himoyasini oʻchiradigan har bir satrni alohida tekshiring.

\`\`\`check
Q: Sayt seans cookie siga HttpOnly qoʻydi. Nega XSS baribir xavfli?
A: Skript cookie ni oʻqiy olmaydi, lekin sahifadagi maʼlumotni oʻqiydi va foydalanuvchi nomidan soʻrov yuboradi. Brauzer cookie ni bunday soʻrovga oʻzi qoʻshadi.
Q: Izoh mobil ilovada ham, saytda ham koʻrinadi. Nega uni bazaga yozishdan oldin HTML uchun ekranlash yomon fikr?
A: Mobil ilovada matn &lt; kabi belgilar bilan buzilib chiqadi. Bazada asl matn saqlanadi, ekranlash esa har bir chiqarish joyida oʻsha joyga mos qilinadi.
\`\`\``,
    ru: `## Как один комментарий попадает во все браузеры

Браузер не знает, кто написал скрипт на странице. Если скрипт лежит в HTML, который прислал сайт, браузер выполняет его как собственный код сайта.

\`\`\`flow
title: Stored XSS и как его остановить
actors: Атакующий, Сайт, Браузер жертвы
1x>2: Комментарий: <script>...</script> | Сайт записывает комментарий в базу без обработки.
3->2: Запрос страницы комментариев | Жертва не нажимала подозрительных ссылок, она открыла обычную страницу.
2x>3: HTML с тем же скриптом | Для браузера это код самого сайта.
3x>2: Скрытое действие от имени жертвы | Скрипт может читать страницу и слать сайту запросы в сессии жертвы.
3->2: Повторный запрос страницы | Теперь программист исправил место вывода.
2=>3: &lt;script&gt; как обычный текст | Символы экранированы: браузер их показывает, но не выполняет.
\`\`\`

Есть и третий вид - **DOM XSS**. Сервер тут ни при чём: опасный текст вставляет в HTML сам JavaScript на странице.

## Опасный и правильный код

\`\`\`js
// Опасно: текст читается как HTML
box.innerHTML = comment;

// Правильно: текст остаётся текстом
box.textContent = comment;
\`\`\`

\`innerHTML\` разбирает строку как HTML, и теги или обработчики событий в ней могут сработать. \`textContent\` выводит каждый символ просто как текст.

Защита зависит от того, **куда** вставляют текст:

| Место | Что нужно сделать |
|---|---|
| Текст между тегами | Экранировать \`<\` и \`&\` |
| Значение атрибута | Взять в кавычки и экранировать |
| Ссылка в \`href\` | Разрешить только адреса, которые начинаются с \`https:\` |
| Форматированный текст | Очистить библиотекой вроде DOMPurify |

React и Jinja обычно экранируют сами. А \`dangerouslySetInnerHTML\` или \`|safe\` эту защиту отключают, поэтому при проверке кода ищите их в первую очередь.

## Samy и запасные слои

> **Реальный случай.** В октябре 2005 года Сэми Камкар разместил скрипт в своём профиле MySpace. Каждый, кто открывал профиль, отправлял ему заявку в друзья, а скрипт копировался и в профиль посетителя. Меньше чем за сутки пострадало больше миллиона профилей, и MySpace временно остановил сайт.

Обратите внимание: скрипту не понадобились ни пароль, ни содержимое cookie. Он работал внутри открытой сессии. Значит, \`HttpOnly\` мешает украсть cookie, но саму XSS не устраняет. Заголовок **CSP** помогает заблокировать чужой скрипт. Оба средства - запасные слои, а главная защита - правильный вывод.

## Запомните и проверьте себя

- Спрашивайте не «откуда пришёл текст?», а «куда мы его вставляем?».
- Экранируют при выводе, потому что один и тот же текст используют в разных местах.
- Каждую строку, которая отключает защиту фреймворка, проверяйте отдельно.

\`\`\`check
Q: Сайт поставил сессионной cookie флаг HttpOnly. Почему XSS всё равно опасна?
A: Скрипт не прочитает cookie, но прочитает данные на странице и отправит запросы от имени пользователя. Браузер сам приложит cookie к таким запросам.
Q: Комментарий показывают и на сайте, и в мобильном приложении. Почему плохо экранировать его для HTML ещё до записи в базу?
A: В приложении текст испортится: появятся символы вроде &lt;. В базе хранят исходный текст, а экранируют в каждом месте вывода по правилам этого места.
\`\`\``,
  },

  'phishing-basics': {
    uz: `## Soxta sahifa ortida nima boʻladi

Zamonaviy phishing sahifasi parolni shunchaki yozib olmaydi. U qurbon va haqiqiy sayt orasida turadi va hammasini oʻsha zahoti uzatadi.

\`\`\`flow
title: Nega SMS kod ham yetmasligi mumkin
actors: Xodim, Soxta sayt, Haqiqiy sayt
2x>1: Xat: hisobingiz bloklanadi | Xat shoshiltiradi va soxta saytga olib boradi.
1x>2: Login va parol | Sahifa haqiqiysiga juda oʻxshaydi, faqat domen boshqa.
2x>3: Oʻsha login va parol | Soxta sayt ularni haqiqiy saytga darhol kiritadi.
3->1: SMS orqali 6 xonali kod | Kod chindan ham haqiqiy saytdan keladi, shuning uchun xodim shubhalanmaydi.
1x>2: Kodni ham yozadi | Kod bir necha daqiqa amal qiladi, hujumchiga esa soniyalar yetadi.
1=>2: Passkey imzo bermaydi | Passkey haqiqiy domenga bogʻlangan. Boshqa domenda brauzer uni ishlatmaydi, aldanadigan narsa qolmaydi.
\`\`\`

Demak, SMS yoki ilova kodi oʻgʻirlangan parolning oʻziga qarshi yaxshi ishlaydi, lekin kodni ham soxta saytga yozib berish mumkin. **Passkey** va **FIDO2 kaliti** bunga yoʻl qoʻymaydi.

## Manzil va xat sarlavhasini oʻqish

Domenni \`https://\` dan keyingi birinchi \`/\` gacha oling va **oʻngdan chapga** oʻqing:

| Manzil | Haqiqiy domen |
|---|---|
| \`https://login.bank.example/kirish\` | \`bank.example\` |
| \`https://bank.example.tekshiruv.example/\` | \`tekshiruv.example\` |
| \`https://tekshiruv.example/bank.example\` | \`tekshiruv.example\` |

Xatning asl manbasini ochsangiz, shunday satrlarni koʻrasiz:

\`\`\`text
From: "Bank" <info@bank.example>
Return-Path: <promo@mailer.example.net>
Authentication-Results: spf=pass smtp.mailfrom=mailer.example.net;
  dkim=none; dmarc=fail header.from=bank.example
\`\`\`

\`spf=pass\` faqat \`mailer.example.net\` uchun oʻtgan. \`dmarc=fail\` esa asosiy javobni beradi: xat \`From\` dagi bankning nomidan yuborilgani tasdiqlanmagan.

## Himoya bitta odamga tayanmaydi

\`\`\`stack
title: Phishingga qarshi qatlamlar
Pochta filtri | SPF, DKIM va DMARC tekshiruvi | Soxta domenli xatlarning bir qismi odamga yetib bormaydi.
Odam | Havola oʻrniga saytni oʻzi ochadi | Kutilmagan soʻrovni boshqa kanal orqali, masalan qoʻngʻiroq bilan tasdiqlaydi.
Kirish | Passkey yoki FIDO2 kaliti | Parol oʻgʻirlansa ham, boshqa domenda kirib boʻlmaydi.
Xabar berish | Bitta tugma va tanbehsiz muhit | Birinchi xabar qolgan xodimlarga kelgan xatlarni ham toʻxtatishga yordam beradi.
\`\`\`

> **Haqiqiy voqea.** 2022-yil iyulda Cloudflare xodimlariga soxta SMS keldi. Uch xodim parolini yozib berdi, lekin hujumchi kira olmadi: har bir kirish apparat kalitni talab qilardi. Shunga juda oʻxshash hujumda Twilio kompaniyasiga esa kirib olishdi.

Parolni kiritib qoʻydingizmi? Darhol haqiqiy saytda parolni almashtiring, barcha seanslarni yoping va IT yoki bankka xabar bering.

## Eslab qoling va oʻzingizni tekshiring

- Yashil qulf belgisi faqat aloqa shifrlanganini bildiradi. Soxta saytda ham HTTPS boʻladi.
- Parol menejeri notanish domenda parolni taklif qilmasa, toʻxtang va manzilni tekshiring.
- Tez xabar bergan xodim tashkilotni qutqaradi, uni jazolamang.

\`\`\`check
Q: Xatda dmarc=fail, lekin spf=pass yozilgan. Nega SPF oʻtgani xat haqiqiyligini isbotlamaydi?
A: SPF texnik joʻnatuvchi domenni (Return-Path) tekshiradi. Hujumchi oʻz domenidan yuborsa, SPF oʻtadi. DMARC esa bu domenni siz koʻradigan From manzili bilan solishtiradi.
Q: Hamkasbingiz soxta sahifaga parol va SMS kodni yozib qoʻydi. Nega faqat parolni almashtirish yetmaydi?
A: Hujumchida allaqachon ochiq seans boʻlishi mumkin. Barcha faol seanslarni ham yopish va hisobdagi oʻzgarishlarni tekshirish kerak.
\`\`\``,
    ru: `## Что происходит за поддельной страницей

Современная фишинговая страница не просто записывает пароль. Она стоит между жертвой и настоящим сайтом и сразу всё передаёт дальше.

\`\`\`flow
title: Почему кода из SMS может не хватить
actors: Сотрудник, Поддельный сайт, Настоящий сайт
2x>1: Письмо: аккаунт заблокируют | Письмо торопит и ведёт на поддельный сайт.
1x>2: Логин и пароль | Страница очень похожа на настоящую, отличается только домен.
2x>3: Те же логин и пароль | Поддельный сайт сразу вводит их на настоящем.
3->1: Код из 6 цифр по SMS | Код действительно приходит от настоящего сайта, поэтому сотрудник не сомневается.
1x>2: Вводит и код | Код живёт несколько минут, а злоумышленнику хватает секунд.
1=>2: Passkey не даёт подпись | Passkey привязан к настоящему домену. На другом домене браузер его не использует, и обманывать некого.
\`\`\`

То есть код из SMS или приложения хорошо защищает, когда украден только пароль, но сам код тоже можно ввести на поддельном сайте. **Passkey** и **ключ FIDO2** этого не допускают.

## Как читать адрес и заголовки письма

Возьмите домен от \`https://\` до первого \`/\` и читайте его **справа налево**:

| Адрес | Настоящий домен |
|---|---|
| \`https://login.bank.example/vhod\` | \`bank.example\` |
| \`https://bank.example.proverka.example/\` | \`proverka.example\` |
| \`https://proverka.example/bank.example\` | \`proverka.example\` |

Если открыть исходный текст письма, там будут такие строки:

\`\`\`text
From: "Bank" <info@bank.example>
Return-Path: <promo@mailer.example.net>
Authentication-Results: spf=pass smtp.mailfrom=mailer.example.net;
  dkim=none; dmarc=fail header.from=bank.example
\`\`\`

\`spf=pass\` пройден только для \`mailer.example.net\`. Главный ответ даёт \`dmarc=fail\`: не подтверждено, что письмо отправлено от имени банка, указанного во \`From\`.

## Защита не держится на одном человеке

\`\`\`stack
title: Слои защиты от фишинга
Почтовый фильтр | Проверка SPF, DKIM и DMARC | Часть писем с поддельным доменом вообще не доходит до людей.
Человек | Открывает сайт сам, а не по ссылке | Неожиданную просьбу подтверждает по другому каналу, например звонком.
Вход | Passkey или ключ FIDO2 | Даже с украденным паролем войти через другой домен не получится.
Сообщение об атаке | Одна кнопка и никаких выговоров | Первый сигнал помогает остановить такие же письма у остальных сотрудников.
\`\`\`

> **Реальный случай.** В июле 2022 года сотрудникам Cloudflare пришли поддельные SMS. Трое ввели свои пароли, но войти злоумышленник не смог: каждый вход требовал аппаратный ключ. А в компанию Twilio с помощью очень похожей атаки проникнуть удалось.

Уже ввели пароль? Сразу смените его на настоящем сайте, завершите все сессии и сообщите в IT-отдел или банк.

## Запомните и проверьте себя

- Замок в браузере означает только шифрование канала. У поддельного сайта тоже бывает HTTPS.
- Если менеджер паролей не предлагает пароль на знакомой с виду странице, остановитесь и проверьте адрес.
- Сотрудник, который быстро сообщил об ошибке, спасает организацию. Не наказывайте его.

\`\`\`check
Q: В письме dmarc=fail, но spf=pass. Почему пройденный SPF не доказывает, что письмо настоящее?
A: SPF проверяет технический домен отправителя (Return-Path). Если злоумышленник шлёт со своего домена, SPF проходит. DMARC сравнивает этот домен с адресом From, который видите вы.
Q: Коллега ввёл на поддельной странице пароль и код из SMS. Почему мало просто сменить пароль?
A: У злоумышленника уже может быть открытая сессия. Нужно завершить все активные сессии и проверить, что изменилось в аккаунте.
\`\`\``,
  },

  'input-validation': {
    uz: `## Kiritma faqat formadan kelmaydi

URL parametri, cookie, HTTP sarlavha, yuklangan fayl nomi, boshqa xizmatdan kelgan JSON - bularning hammasi kiritma. Har birini hujumchi oʻzgartira oladi. Soʻrov server ichida bir necha tekshiruvdan oʻtadi:

\`\`\`stack
title: Bitta qiymatning server ichidagi yoʻli
Brauzer | Tezkor maslahat | Foydalanuvchiga xatoni darhol koʻrsatadi. Xavfsizlik uchun hisobga olinmaydi.
Shakl | Tur, uzunlik, format | Miqdor butun sonmi? Mahsulot kodi AAA-0000 koʻrinishidami?
Maʼno | Biznes qoidasi | 1 dan 20 tagacha buyurtma mumkin. Minus 5 ta telefon buyurtma qilib boʻlmaydi.
Ishlatish joyi | Parametr yoki ekranlash | SQL uchun parametr, HTML uchun ekranlash. Bu qadam tekshiruvdan oʻtgan qiymatga ham kerak.
\`\`\`

## Tekshiruv kodini yozamiz

\`\`\`python
import re

def read_order(form):
    qty = int(form["qty"])                # son boʻlmasa, xato beradi
    if not 1 <= qty <= 20:
        raise ValueError("qty")
    if not re.fullmatch(r"[A-Z]{3}-[0-9]{4}", form["sku"]):
        raise ValueError("sku")
    return qty, form["sku"]
\`\`\`

\`int()\` turni tekshiradi, keyingi shart esa chegarani. \`re.fullmatch\` butun satr qolipga mos kelishini talab qiladi. \`re.match\` faqat boshini tekshiradi, shuning uchun \`ABC-1234; nimadir\` ham oʻtib ketar edi.

| Kiritma | Natija | Sabab |
|---|---|---|
| \`qty=3\`, \`sku=ABC-1234\` | Qabul | Ikkala qoida bajarildi |
| \`qty=-5\` | Rad | Manfiy miqdor summani ham manfiy qiladi |
| \`qty=3\`, \`price=1\` | \`price\` oʻqilmaydi | Narx formadan emas, bazadan olinadi |

Oxirgi satr muhim: server bilishi mumkin boʻlgan narsani foydalanuvchidan soʻramang.

## Qora roʻyxat nega yutqazadi

Fayl yuklab berish sahifasini olaylik. Dasturchi nomdan \`../\` ni oʻchirib tashladi. Lekin \`....//\` dan \`../\` oʻchirilsa, yana \`../\` qoladi. Taqiqlash oʻrniga natijani tekshiring:

\`\`\`python
base = Path("/srv/files").resolve()
path = (base / name).resolve()       # barcha ".." hisoblab chiqiladi
if not path.is_relative_to(base):
    abort(404)
\`\`\`

Kod "qaysi belgi yomon?" deb soʻramaydi. U "yakuniy yoʻl ruxsat etilgan papka ichidami?" deb soʻraydi.

> **Haqiqiy voqea.** 2021-yil dekabrda Java dunyosida keng tarqalgan Log4j kutubxonasida Log4Shell zaifligi (CVE-2021-44228) eʼlon qilindi. Kutubxona log ichiga tushgan maxsus ifodani oddiy matn emas, buyruq sifatida oʻqirdi. Hujum uchun brauzer nomi yozilgan \`User-Agent\` sarlavhasi ham yetarli edi, chunki koʻp dasturlar uni logga yozadi.

## Eslab qoling va oʻzingizni tekshiring

- Avval nima **toʻgʻri** ekanini yozing, qolganini rad eting.
- Tekshiruvdan oʻtgan qiymat ham SQL ga parametr, HTML ga ekranlangan holda boradi.
- Xatoda umumiy javob qaytaring, tafsilotni serverning logiga yozing.

\`\`\`check
Q: Ism maydonida apostrof taqiqlandi. Bu SQL injection uchun yaxshi yechimmi?
A: Yoʻq. Oʻktam va O'Brien kabi haqiqiy ismlar rad etiladi, boshqa maydonlar esa ochiq qoladi. Ismda apostrofga ruxsat bering, SQL ga esa uni parametr qilib yuboring.
Q: Yuklangan faylning nomi photo.jpg. Bu uning rasm ekanini isbotlaydimi?
A: Yoʻq, nomni foydalanuvchi yozadi. Server fayl mazmunini tekshiradi, oʻlchamini cheklaydi, unga yangi nom beradi va uni dastur kodi bajarilmaydigan joyda saqlaydi.
\`\`\``,
    ru: `## Ввод приходит не только из формы

Параметр URL, cookie, HTTP-заголовок, имя загруженного файла, JSON от другого сервиса - всё это ввод. Любое из этих значений злоумышленник может изменить. Внутри сервера запрос проходит несколько проверок:

\`\`\`stack
title: Путь одного значения внутри сервера
Браузер | Быстрая подсказка | Сразу показывает пользователю ошибку. Как защита не считается.
Форма | Тип, длина, формат | Количество - целое число? Код товара похож на AAA-0000?
Смысл | Бизнес-правило | Можно заказать от 1 до 20 штук. Заказать минус 5 телефонов нельзя.
Место использования | Параметр или экранирование | Для SQL - параметр, для HTML - экранирование. Этот шаг нужен и проверенным значениям.
\`\`\`

## Пишем проверку

\`\`\`python
import re

def read_order(form):
    qty = int(form["qty"])                # если не число, будет ошибка
    if not 1 <= qty <= 20:
        raise ValueError("qty")
    if not re.fullmatch(r"[A-Z]{3}-[0-9]{4}", form["sku"]):
        raise ValueError("sku")
    return qty, form["sku"]
\`\`\`

\`int()\` проверяет тип, следующее условие - границы. \`re.fullmatch\` требует, чтобы шаблону соответствовала вся строка. \`re.match\` смотрит только на начало, поэтому пропустил бы и \`ABC-1234; что-то\`.

| Ввод | Результат | Причина |
|---|---|---|
| \`qty=3\`, \`sku=ABC-1234\` | Принято | Оба правила выполнены |
| \`qty=-5\` | Отказ | Отрицательное количество сделает отрицательной и сумму |
| \`qty=3\`, \`price=1\` | \`price\` не читаем | Цену берут из базы, а не из формы |

Последняя строка важна: не спрашивайте у пользователя то, что сервер знает сам.

## Почему чёрный список проигрывает

Возьмём страницу для скачивания файлов. Программист удаляет из имени \`../\`. Но если удалить \`../\` из \`....//\`, снова останется \`../\`. Вместо запретов проверяйте результат:

\`\`\`python
base = Path("/srv/files").resolve()
path = (base / name).resolve()       # все ".." уже вычислены
if not path.is_relative_to(base):
    abort(404)
\`\`\`

Код не спрашивает «какой символ плохой?». Он спрашивает «лежит ли итоговый путь внутри разрешённой папки?».

> **Реальный случай.** В декабре 2021 года в библиотеке Log4j, очень популярной в мире Java, раскрыли уязвимость Log4Shell (CVE-2021-44228). Библиотека читала особое выражение, попавшее в лог, не как текст, а как команду. Для атаки хватало даже заголовка \`User-Agent\` с названием браузера, ведь многие программы пишут его в лог.

## Запомните и проверьте себя

- Сначала опишите, что **правильно**, остальное отклоняйте.
- Даже проверенное значение идёт в SQL параметром, а в HTML - экранированным.
- При ошибке отвечайте общими словами, а подробности пишите в лог сервера.

\`\`\`check
Q: В поле имени запретили апостроф. Это хорошая защита от SQL injection?
A: Нет. Настоящие имена вроде O'Brien будут отклонены, а другие поля останутся открытыми. Разрешите апостроф в имени, а в SQL передавайте его параметром.
Q: Загруженный файл называется photo.jpg. Это доказывает, что внутри картинка?
A: Нет, имя пишет пользователь. Сервер проверяет содержимое, ограничивает размер, даёт файлу новое имя и хранит его там, где код не выполняется.
\`\`\``,
  },

  'csrf': {
    uz: `## Yashirin forma qanday ishlaydi

Hujumchi bankingizga kira olmaydi, cookie ni ham oʻqiy olmaydi. Unga bitta narsa yetarli: **sizning brauzeringiz** soʻrov yuborsin.

\`\`\`flow
title: CSRF hujumi va token himoyasi
actors: Brauzeringiz, Bank, Yovuz sayt
1=>2: Login va parol | Siz bankka odatdagidek kirdingiz.
2=>1: Set-Cookie: sid=... | Endi brauzer bu cookie ni bankka boradigan soʻrovlarga oʻzi qoʻshadi.
1->3: Boshqa oynada sahifa ochildi | Masalan, reklama yoki xatdagi havola orqali.
3x>1: Yashirin forma, oʻzi yuboriladi | Forma manzili yovuz saytniki emas, bankniki.
1x>2: POST /transfer + cookie sid | Himoyasiz bank soʻrovni qabul qiladi: cookie haqiqiy.
2=>1: 403: token yoʻq | Himoyalangan bank tokenni talab qiladi. Yovuz sayt uni bank sahifasidan oʻqiy olmaydi.
\`\`\`

Oxirgi qadamning asosi - **same-origin policy**: brauzer bir saytning skriptiga boshqa sayt sahifasini oʻqishga ruxsat bermaydi. Hujumchi soʻrov yubortira oladi, lekin javobni ham, tokenni ham koʻra olmaydi.

## Token kodda qanday koʻrinadi

\`\`\`html
<form method="post" action="/transfer">
  <input type="hidden" name="csrf" value="{{ session.csrf }}">
  <input name="to"> <input name="amount">
</form>
\`\`\`

\`\`\`python
@app.post("/transfer")
def transfer():
    sent = request.form.get("csrf", "")
    if not hmac.compare_digest(sent, session["csrf"]):
        abort(403)
    ...
\`\`\`

Server token yaratib, uni seansda saqlaydi va formaga qoʻyadi. Soʻrov kelganda ikkalasini solishtiradi. \`compare_digest\` taqqoslash vaqti orqali tokenni taxmin qilishning oldini oladi. Amalda tayyor himoyani yoqing: Django va Laravel da u bor, uni oʻchirib qoʻymaslikning oʻzi kifoya.

## SameSite qiymatini tanlash

\`\`\`http
Set-Cookie: sid=8f2c...; Path=/; Secure; HttpOnly; SameSite=Lax
\`\`\`

| Qiymat | Begona saytdan kelganda cookie yuboriladimi? | Qachon kerak |
|---|---|---|
| \`Strict\` | Hech qachon, oddiy havola bosilganda ham | Juda muhim panel |
| \`Lax\` | Faqat havola orqali sahifa ochilganda (GET) | Koʻpchilik saytlar |
| \`None\` | Har doim, \`Secure\` shart | Boshqa saytga joylanadigan vidjet |

Chrome 2020-yildan boshlab \`SameSite\` yozilmagan cookie ni \`Lax\` deb hisoblaydi. Hamma brauzer ham shunday qilmaydi, shuning uchun qiymatni oʻzingiz yozing.

> **Haqiqiy voqea.** 2008-yilda Prinston universiteti tadqiqotchilari Zeller va Felten yirik saytlardagi CSRF zaifliklarini eʼlon qildi. Ular orasida ING Direct banki ham bor edi: u yerda mijoz hisobidan pul oʻtkazish mumkin boʻlgan. Maqola chiqishidan oldin bank xabardor qilingan va xatoni tuzatgan.

## Eslab qoling va oʻzingizni tekshiring

- CSRF maʼlumotni oʻqimaydi, u foydalanuvchi nomidan **amal bajartiradi**.
- Token va \`SameSite\` birga ishlatiladi: biri ishlamasa, ikkinchisi qoladi.
- Saytda XSS boʻlsa, skript tokenni sahifadan oʻqib oladi. Avval XSS ni yoping.

\`\`\`check
Q: Saytda SameSite=Lax bor, lekin hisob GET /delete?id=5 havolasi bilan oʻchiriladi. Himoya yetarlimi?
A: Yoʻq. Lax begona saytdagi havola bosilganda GET soʻroviga cookie ni qoʻshadi. Holatni oʻzgartiradigan amal POST boʻlishi va token talab qilishi kerak.
Q: Mobil ilova API ga Authorization: Bearer sarlavhasi bilan murojaat qiladi, cookie yoʻq. CSRF xavfi bormi?
A: Odatda yoʻq. Brauzer bu sarlavhani begona soʻrovga oʻzi qoʻshmaydi. CSRF aynan avtomatik yuboriladigan cookie ga tayanadi.
\`\`\``,
    ru: `## Как работает скрытая форма

Злоумышленник не может войти в ваш банк и не может прочитать cookie. Ему хватает одного: чтобы запрос отправил **ваш браузер**.

\`\`\`flow
title: Атака CSRF и защита токеном
actors: Ваш браузер, Банк, Вредный сайт
1=>2: Логин и пароль | Вы вошли в банк как обычно.
2=>1: Set-Cookie: sid=... | Теперь браузер сам добавляет эту cookie к запросам в банк.
1->3: Страница в соседней вкладке | Например, по ссылке из рекламы или письма.
3x>1: Скрытая форма отправляется сама | Адрес у формы не вредного сайта, а банка.
1x>2: POST /transfer + cookie sid | Банк без защиты примет запрос: cookie настоящая.
2=>1: 403: нет токена | Защищённый банк требует токен. Вредный сайт не может прочитать его со страницы банка.
\`\`\`

Последний шаг держится на **same-origin policy**: браузер не даёт скрипту одного сайта читать страницы другого. Злоумышленник может заставить отправить запрос, но не увидит ни ответа, ни токена.

## Как токен выглядит в коде

\`\`\`html
<form method="post" action="/transfer">
  <input type="hidden" name="csrf" value="{{ session.csrf }}">
  <input name="to"> <input name="amount">
</form>
\`\`\`

\`\`\`python
@app.post("/transfer")
def transfer():
    sent = request.form.get("csrf", "")
    if not hmac.compare_digest(sent, session["csrf"]):
        abort(403)
    ...
\`\`\`

Сервер создаёт токен, хранит его в сессии и кладёт в форму. Когда приходит запрос, он сравнивает оба значения. \`compare_digest\` не даёт подобрать токен по времени сравнения. На практике берите готовую защиту: в Django и Laravel она есть, главное её не отключать.

## Какое значение SameSite выбрать

\`\`\`http
Set-Cookie: sid=8f2c...; Path=/; Secure; HttpOnly; SameSite=Lax
\`\`\`

| Значение | Уйдёт ли cookie при запросе с чужого сайта? | Когда нужно |
|---|---|---|
| \`Strict\` | Никогда, даже при клике по обычной ссылке | Особо важная панель |
| \`Lax\` | Только при переходе по ссылке (GET) | Большинство сайтов |
| \`None\` | Всегда, обязателен \`Secure\` | Виджет для чужих сайтов |

С 2020 года Chrome считает cookie без \`SameSite\` равной \`Lax\`. Так делают не все браузеры, поэтому указывайте значение явно.

> **Реальный случай.** В 2008 году исследователи Принстонского университета Зеллер и Фелтен описали CSRF-уязвимости на крупных сайтах. Среди них был банк ING Direct, где так можно было перевести деньги со счёта клиента. Банк предупредили до публикации, и он исправил ошибку.

## Запомните и проверьте себя

- CSRF не читает данные, она **заставляет выполнить действие** от имени пользователя.
- Токен и \`SameSite\` используют вместе: если не сработает одно, останется другое.
- Если на сайте есть XSS, скрипт прочитает токен прямо со страницы. Сначала закройте XSS.

\`\`\`check
Q: На сайте стоит SameSite=Lax, но аккаунт удаляется по ссылке GET /delete?id=5. Защиты достаточно?
A: Нет. При клике по ссылке с чужого сайта Lax добавит cookie к GET-запросу. Действие, которое меняет данные, должно идти через POST и требовать токен.
Q: Мобильное приложение обращается к API с заголовком Authorization: Bearer, без cookie. Есть ли риск CSRF?
A: Обычно нет. Браузер не добавляет этот заголовок к чужому запросу сам. CSRF опирается именно на cookie, которые отправляются автоматически.
\`\`\``,
  },

  'authentication-and-sessions': {
    uz: `## Server parolni qanday tekshiradi

Yaxshi server parolingizni bilmaydi. U faqat **hash**ni saqlaydi va kirishda qayta hisoblab solishtiradi. Hamma gap hash turida:

\`\`\`python
# Xavfli: tez hash, tuz yoʻq
h = hashlib.sha1(pw.encode()).hexdigest()

# Toʻgʻri: ataylab sekin hash, tuz avtomatik qoʻshiladi
ph = PasswordHasher()          # argon2-cffi kutubxonasi
h = ph.hash(pw)
ph.verify(h, pw)               # mos kelmasa, xato beradi
\`\`\`

SHA-1 juda tez: oʻgʻirlangan bazada videokarta soniyasiga milliardlab variantni sinaydi. **Tuz** (*salt*) har bir parolga qoʻshiladigan tasodifiy qiymat, shu sabab bir xil parollarning hashi ham har xil chiqadi. Argon2 esa har bir urinishni qimmatlashtiradi. 2012-yilda LinkedIn dan sizib chiqqan 6,5 million hash tuzsiz SHA-1 edi, ularning koʻpi tezda ochildi.

Laboratoriyada bitta parol uchun bcrypt va tez hash satrlarini solishtiring. Haqiqiy parolingizni yozmang.

\`\`\`lab
password
\`\`\`

## Seansning boshidan oxirigacha

\`\`\`flow
title: Kirish, ishlash va chiqish
actors: Brauzer, Server, Seanslar ombori
1=>2: POST /login: login va parol | Parol faqat shu bir marta, HTTPS ichida yuboriladi.
2->3: Yangi tasodifiy ID yaratish | Kirishdan oldingi ID bekor qilinadi, shunda session fixation ishlamaydi.
2=>1: Set-Cookie: sid=8f2c... | Cookie da faqat ID bor. Kimligingiz va huquqlaringiz serverda turadi.
1=>2: GET /profil + cookie sid | Brauzer cookie ni oʻzi qoʻshadi.
2->3: sid 8f2c kimniki? | Ombor foydalanuvchini va seans muddatini qaytaradi.
1=>2: POST /logout | Foydalanuvchi chiqish tugmasini bosdi.
2->3: sid 8f2c ni oʻchirish | Endi bu ID koʻchirib olingan boʻlsa ham foydasiz.
\`\`\`

## Hujumlar va qarshi choralar

Ochiq seansning ID si amalda parol va MFA ning oʻrnini bosadi: kimda boʻlsa, oʻsha sayt uchun "siz" boʻladi.

| Hujum | Himoya |
|---|---|
| Sizib chiqqan parollarni boshqa saytda sinash (*credential stuffing*) | MFA, urinishlar chegarasi, sizib chiqqan parollarni rad etish |
| Tarmoqda cookie ni tinglash | \`Secure\` va butun saytda HTTPS |
| Begona saytdan soʻrov | \`SameSite=Lax\` va CSRF token |
| Oʻgʻirlangan ID dan uzoq foydalanish | Harakatsizlik muddati, muhim amalda parolni qayta soʻrash |

Kirish xatosida "login yoki parol notoʻgʻri" deb yozing. "Bunday login yoʻq" degan javob hujumchiga mavjud loginlarni sanab berishga yordam beradi.

> **Haqiqiy voqea.** 2023-yil oktabrda Okta kompaniyasining mijozlarni qoʻllab-quvvatlash tizimiga begonalar kirdi. Mijozlar yuklagan HAR fayllar (brauzer trafigining yozuvi) ichida faol seans tokenlari bor edi. Hujumchi ular bilan 5 ta mijozning seansini egallagan. Xulosa: HAR faylni yuborishdan oldin cookie va tokenlarni oʻchiring.

## Eslab qoling va oʻzingizni tekshiring

- Parol uchun Argon2id, scrypt yoki bcrypt. SHA-256 ham bu ish uchun juda tez.
- Seans ID si kriptografik tasodifiy generatordan olinadi, login yoki vaqtdan emas.
- "Hamma qurilmalardan chiqish" tugmasi serverdagi barcha seanslarni oʻchirishi kerak.

\`\`\`check
Q: Ikki foydalanuvchining paroli bir xil, lekin bazada hashlari har xil. Bu xatomi?
A: Yoʻq, aksincha, toʻgʻri ish. Har biriga alohida tuz qoʻshilgan, shuning uchun bitta hashni ochish ikkinchisini oshkor qilmaydi.
Q: Foydalanuvchi parolini almashtirdi. Nega boshqa qurilmalardagi seanslarni ham yopish kerak?
A: Parolni odam koʻpincha buzib kirishdan shubhalanib almashtiradi. Hujumchining ochiq seansi yangi paroldan keyin ham ishlayveradi, uni faqat serverda bekor qilish toʻxtatadi.
\`\`\``,
    ru: `## Как сервер проверяет пароль

Хороший сервер не знает вашего пароля. Он хранит только **хеш**, а при входе вычисляет его заново и сравнивает. Всё дело в том, какой это хеш:

\`\`\`python
# Опасно: быстрый хеш без соли
h = hashlib.sha1(pw.encode()).hexdigest()

# Правильно: намеренно медленный хеш, соль добавится сама
ph = PasswordHasher()          # библиотека argon2-cffi
h = ph.hash(pw)
ph.verify(h, pw)               # если не совпало, будет ошибка
\`\`\`

SHA-1 очень быстрый: если базу украли, видеокарта перебирает миллиарды вариантов в секунду. **Соль** (*salt*) - случайное значение, которое добавляют к каждому паролю, поэтому даже у одинаковых паролей хеши разные. Argon2 делает дорогой каждую попытку. В 2012 году из LinkedIn утекли 6,5 миллиона хешей SHA-1 без соли, и многие из них быстро подобрали.

Сравните в лаборатории строки bcrypt и быстрого хеша для одного и того же пароля. Свой настоящий пароль не вводите.

\`\`\`lab
password
\`\`\`

## Сессия от начала до конца

\`\`\`flow
title: Вход, работа и выход
actors: Браузер, Сервер, Хранилище сессий
1=>2: POST /login: логин и пароль | Пароль отправляется только один раз и внутри HTTPS.
2->3: Создать новый случайный ID | ID, который был до входа, отменяется, и фиксация сессии не сработает.
2=>1: Set-Cookie: sid=8f2c... | В cookie только ID. Кто вы и какие у вас права, хранится на сервере.
1=>2: GET /profile + cookie sid | Браузер добавляет cookie сам.
2->3: Чей это sid 8f2c? | Хранилище возвращает пользователя и срок сессии.
1=>2: POST /logout | Пользователь нажал «Выйти».
2->3: Удалить sid 8f2c | Теперь этот ID бесполезен, даже если его успели скопировать.
\`\`\`

## Атаки и ответные меры

ID открытой сессии на деле заменяет и пароль, и MFA: у кого он есть, тот для сайта и есть «вы».

| Атака | Защита |
|---|---|
| Проверка утёкших паролей на других сайтах (*credential stuffing*) | MFA, лимит попыток, запрет утёкших паролей |
| Перехват cookie в сети | \`Secure\` и HTTPS на всём сайте |
| Запрос с чужого сайта | \`SameSite=Lax\` и CSRF-токен |
| Долгое использование украденного ID | Срок бездействия, повторный ввод пароля для важных действий |

При ошибке входа пишите «неверный логин или пароль». Ответ «такого логина нет» помогает злоумышленнику составить список существующих логинов.

> **Реальный случай.** В октябре 2023 года посторонние получили доступ к системе поддержки клиентов компании Okta. В HAR-файлах (запись трафика браузера), которые загружали клиенты, были действующие токены сессий. С их помощью злоумышленник захватил сессии пяти клиентов. Вывод: прежде чем отправить HAR-файл, удалите из него cookie и токены.

## Запомните и проверьте себя

- Для паролей подходят Argon2id, scrypt или bcrypt. SHA-256 для этого тоже слишком быстрый.
- ID сессии берут из криптографического генератора случайных чисел, а не из логина или времени.
- Кнопка «Выйти на всех устройствах» должна удалять все сессии на сервере.

\`\`\`check
Q: У двух пользователей одинаковый пароль, но хеши в базе разные. Это ошибка?
A: Нет, так и должно быть. К каждому паролю добавлена своя соль, поэтому, подобрав один хеш, второй не раскроешь.
Q: Пользователь сменил пароль. Зачем завершать сессии и на других устройствах?
A: Пароль часто меняют, когда подозревают взлом. Открытая сессия злоумышленника продолжит работать и после смены пароля, остановит её только отмена на сервере.
\`\`\``,
  },

  'broken-access-control': {
    uz: `## Bitta raqam farqi

Ali oʻz hisob-fakturasini ochdi va manzilda \`1041\` raqamini koʻrdi. U raqamni \`1042\` ga almashtirsa, nima boʻladi?

\`\`\`flow
title: Bir xil soʻrov, ikki xil server
actors: Ali, Server, Baza
1->2: GET /invoices/1041 | Ali tizimga kirgan, seansi haqiqiy.
2->1: 200: Alining fakturasi | Hammasi joyida.
1x>2: GET /invoices/1042 | Bu Valining fakturasi. Seans hali ham haqiqiy, demak autentifikatsiya hech narsani toʻxtatmaydi.
2x>1: 200: Valining fakturasi | Zaif server faqat "kirganmi?" deb soʻradi, "unikimi?" deb soʻramadi.
2->3: 1042 va egasi Ali | Tuzatilgan server egasini soʻrovning oʻziga qoʻshadi.
3->2: 0 ta qator | Bunday faktura Alida yoʻq.
2=>1: 404 Not Found | Ali 1042 mavjudligini ham bilmaydi.
\`\`\`

## Tekshiruvni soʻrovning ichiga qoʻyamiz

\`\`\`python
# Xavfli: kim soʻrayotgani hisobga olinmaydi
row = db.execute("SELECT * FROM invoices WHERE id = ?", (inv_id,)).fetchone()

# Toʻgʻri: egasi seansdan olinadi, soʻrovdan emas
row = db.execute("SELECT * FROM invoices WHERE id = ? AND owner_id = ?",
                 (inv_id, session["user_id"])).fetchone()
if row is None:
    abort(404)
\`\`\`

Ikkala soʻrov ham parametrlangan, yaʼni SQL injection yoʻq. Lekin birinchisi baribir zaif. \`session["user_id"]\` ni server oʻzi yozgan, uni URL yoki JSON orqali almashtirib boʻlmaydi.

IDOR bu oilaning faqat bitta aʼzosi:

| Xato | Misol |
|---|---|
| Boshqa odamning obyekti (gorizontal) | \`/invoices/1042\` |
| Yuqori huquqli funksiya (vertikal) | Oddiy foydalanuvchi \`POST /admin/users\` ga murojaat qiladi |
| Ortiqcha maydon (*mass assignment*) | Profilni yangilash JSON iga \`"role": "admin"\` qoʻshiladi |

Tugmani yashirish himoya emas: soʻrovni brauzersiz ham yuborish mumkin.

## Xatoni qanday topish va toʻxtatish

- **Sukut boʻyicha rad etish.** Har bir yangi sahifa yopiq boʻladi, ruxsat esa ochiq yoziladi.
- **Ikki hisobli test.** Ali nomidan Valining har bir obyektini soʻraydigan avtomatik test yozing. Kutilgan javob: 404.
- **Loglar.** Bitta hisob bir daqiqada \`1042\`, \`1043\`, \`1044\` va yana yuzlab raqamni ketma-ket soʻrasa, bu odam emas, skript.

Skanerlar bunday xatoni yomon topadi: server \`200\` qaytaradi va javob tashqaridan mutlaqo normal koʻrinadi. Kim nimani koʻrishi kerakligini faqat siz bilasiz.

> **Haqiqiy voqea.** 2019-yil may oyida AQSHning First American Financial kompaniyasi saytida 885 millionga yaqin hujjat ochiq turgani maʼlum boʻldi. Havoladagi raqamni oʻzgartirgan har kim boshqa mijozlarning bank va ipoteka hujjatlarini koʻra olardi, hatto parol ham kerak emasdi.

OWASP Top 10 ning 2021-yilgi roʻyxatida aynan shu turdagi xatolar birinchi oʻrinda turadi.

## Eslab qoling va oʻzingizni tekshiring

- Har bir soʻrovda ikki savol bor: siz kimsiz va aynan shu obyekt sizga ruxsat etilganmi?
- Egasi va roli haqidagi maʼlumot faqat serverdan olinadi.
- Oʻqish, oʻzgartirish va oʻchirish uchun tekshiruv alohida-alohida boʻlishi kerak.

\`\`\`check
Q: Dasturchi GET /invoices/1042 ni tuzatdi. Nega DELETE /invoices/1042 ni ham sinash kerak?
A: Har bir metod odatda alohida kod bilan ishlaydi. Oʻqishda qoʻshilgan tekshiruv oʻchirishda avtomatik paydo boʻlmaydi.
Q: Foydalanuvchi profil formasida role maydoni yoʻq. Nega hujumchi baribir oʻzini admin qila olishi mumkin?
A: U soʻrovni qoʻlda yozib, JSON ga role qoʻshadi. Agar server kelgan barcha maydonlarni bazaga yozsa, huquq oshadi. Yechim: oʻzgartirish mumkin boʻlgan maydonlar roʻyxati.
\`\`\``,
    ru: `## Разница в одну цифру

Али открыл свой счёт и увидел в адресе число \`1041\`. Что будет, если заменить его на \`1042\`?

\`\`\`flow
title: Один запрос, два разных сервера
actors: Али, Сервер, База
1->2: GET /invoices/1041 | Али вошёл в систему, его сессия настоящая.
2->1: 200: счёт Али | Всё в порядке.
1x>2: GET /invoices/1042 | Это счёт Вали. Сессия по-прежнему настоящая, значит аутентификация ничего не остановит.
2x>1: 200: счёт Вали | Уязвимый сервер спросил только «вошёл ли он?», но не спросил «его ли это счёт?».
2->3: 1042 и владелец Али | Исправленный сервер добавляет владельца прямо в запрос.
3->2: 0 строк | Такого счёта у Али нет.
2=>1: 404 Not Found | Али даже не узнает, что счёт 1042 существует.
\`\`\`

## Проверку ставим внутрь запроса

\`\`\`python
# Опасно: не учитывается, кто спрашивает
row = db.execute("SELECT * FROM invoices WHERE id = ?", (inv_id,)).fetchone()

# Правильно: владелец берётся из сессии, а не из запроса
row = db.execute("SELECT * FROM invoices WHERE id = ? AND owner_id = ?",
                 (inv_id, session["user_id"])).fetchone()
if row is None:
    abort(404)
\`\`\`

Оба запроса параметризованы, то есть SQL injection здесь нет. Но первый всё равно уязвим. \`session["user_id"]\` записал сам сервер, подменить его через URL или JSON нельзя.

IDOR - лишь один представитель этой семьи:

| Ошибка | Пример |
|---|---|
| Чужой объект (горизонтально) | \`/invoices/1042\` |
| Функция с более высокими правами (вертикально) | Обычный пользователь обращается к \`POST /admin/users\` |
| Лишнее поле (*mass assignment*) | В JSON обновления профиля добавили \`"role": "admin"\` |

Спрятать кнопку - не защита: запрос можно отправить и без браузера.

## Как найти и остановить ошибку

- **Запрет по умолчанию.** Каждая новая страница закрыта, а доступ прописывают явно.
- **Тест с двумя аккаунтами.** Напишите автотест, который от имени Али запрашивает каждый объект Вали. Ожидаемый ответ: 404.
- **Логи.** Если один аккаунт за минуту подряд запросил \`1042\`, \`1043\`, \`1044\` и ещё сотни номеров, это не человек, а скрипт.

Сканеры плохо находят такие ошибки: сервер отвечает \`200\`, и со стороны всё выглядит нормально. Кто что должен видеть, знаете только вы.

> **Реальный случай.** В мае 2019 года выяснилось, что на сайте американской компании First American Financial были открыты около 885 миллионов документов. Любой, кто менял число в ссылке, видел банковские и ипотечные документы других клиентов, причём даже без пароля.

В списке OWASP Top 10 2021 года именно ошибки этого типа стоят на первом месте.

## Запомните и проверьте себя

- В каждом запросе два вопроса: кто вы и разрешён ли вам именно этот объект?
- Данные о владельце и роли берут только на сервере.
- Чтение, изменение и удаление нужно проверять по отдельности.

\`\`\`check
Q: Программист исправил GET /invoices/1042. Зачем проверять ещё и DELETE /invoices/1042?
A: Обычно каждый метод обрабатывает отдельный код. Проверка, добавленная для чтения, не появится в удалении сама.
Q: В форме профиля нет поля role. Почему злоумышленник всё же может сделать себя администратором?
A: Он составит запрос вручную и добавит role в JSON. Если сервер пишет в базу все пришедшие поля, права вырастут. Решение: список полей, которые разрешено менять.
\`\`\``,
  },

  'security-headers': {
    uz: `## Saytning sarlavhalarini oʻqiymiz

Oʻz saytingizni terminalda tekshiring (\`-I\` faqat sarlavhalarni soʻraydi):

\`\`\`bash
$ curl -sI https://shop.example
HTTP/2 200
strict-transport-security: max-age=31536000; includeSubDomains
content-security-policy: default-src 'self'; frame-ancestors 'none'
x-content-type-options: nosniff
referrer-policy: strict-origin-when-cross-origin
\`\`\`

\`max-age=31536000\` bir yil degani: shu muddat ichida brauzer \`http://\` manzilni oʻzi \`https://\` ga almashtiradi. \`'self'\` faqat shu saytning fayllariga ruxsat beradi. \`'none'\` esa sahifani hech kim ramkaga sola olmasligini bildiradi. Har bir sarlavha oʻz bosqichida ishlaydi:

\`\`\`stack
title: Brauzer sahifani ochadi: qaysi qoida qachon ishlaydi
Ulanish | Strict-Transport-Security | Brauzer HTTP soʻrovni yubormaydi, darhol HTTPS dan boshlaydi.
Faylni oʻqish | X-Content-Type-Options: nosniff | Matn deb yuborilgan fayl skript sifatida ishga tushmaydi.
Sahifani yigʻish | Content-Security-Policy | Roʻyxatda yoʻq manbadagi skript yuklanmaydi.
Ramka | frame-ancestors | Boshqa sayt sahifangiz ustiga soxta tugma qoʻya olmaydi.
Chiqish | Referrer-Policy | Boshqa saytga oʻtganda toʻliq URL emas, faqat domen yuboriladi.
\`\`\`

## CSP ni saytni buzmasdan yoqish

\`\`\`text
Kuchsiz: script-src * 'unsafe-inline'
Kuchli:  script-src 'self' 'nonce-k3Jx9Qm2'
\`\`\`

\`*\` har qanday manbaga, \`'unsafe-inline'\` esa HTML ichiga yozilgan har qanday skriptga ruxsat beradi. Bunday siyosat XSS dan deyarli himoya qilmaydi. **Nonce** har bir javobda yangi tasodifiy qiymat: server uni faqat oʻz \`<script>\` teglariga qoʻyadi, hujumchi esa oldindan bilmaydi.

1. Avval \`Content-Security-Policy-Report-Only\` ni yoqing. Brauzer hech narsani bloklamaydi, faqat buzilishlar haqida xabar beradi.
2. Bir-ikki hafta hisobotlarni yigʻing, kerakli manbalarni qoʻshing.
3. Keyin haqiqiy \`Content-Security-Policy\` ga oʻting.

HSTS ni ham kichik \`max-age\` (masalan, 300) bilan boshlang. Bir yillik qiymatdan keyin HTTPS buzilsa, foydalanuvchilar saytga kira olmay qoladi.

## Sarlavha nimani toʻxtata oladi

> **Haqiqiy voqea.** 2018-yilda British Airways saytidagi JavaScript fayliga begona kod qoʻshildi. U toʻlov formasidagi karta maʼlumotlarini hujumchining domeniga yuborib turdi. 400 mingdan ortiq mijoz zarar koʻrdi, 2020-yilda kompaniya 20 million funt jarimaga tortildi.

Skript saytning oʻz faylida edi, shuning uchun \`script-src 'self'\` uni toʻxtatmasdi. Lekin CSP da \`connect-src\` ham bor: u sahifa qayerga maʼlumot yuborishi mumkinligini cheklaydi. Qatʼiy roʻyxat bunday yuborishni bloklashi mumkin edi.

HSTS ning ham chegarasi bor: brauzer qoidani birinchi HTTPS tashrifdan keyin oʻrganadi. Eng birinchi tashrifni brauzerga oldindan yozilgan **preload** roʻyxati himoya qiladi.

## Eslab qoling va oʻzingizni tekshiring

- Sarlavha brauzerga koʻrsatma, serverdagi xatoni u yopmaydi.
- CSP ni kuzatish rejimida boshlang, keyin majburiy qiling.
- \`frame-ancestors\` zamonaviy usul, \`X-Frame-Options\` eski brauzerlar uchun qoladi.

\`\`\`check
Q: Saytda CSP bor, lekin ichida 'unsafe-inline' yozilgan. Izohga yozilgan script tegi ishlaydimi?
A: Ha, ishlashi mumkin. unsafe-inline HTML ichidagi skriptlarga umumiy ruxsat beradi. Uni nonce yoki hash bilan almashtirish kerak.
Q: HTTPS ga yoʻnaltirish (redirect) allaqachon bor. HSTS nima qoʻshadi?
A: Redirect dan oldin bitta himoyasiz HTTP soʻrov ketadi, uni ochiq Wi-Fi da ushlab qolish mumkin. HSTS bilan brauzer bu soʻrovni umuman yubormaydi.
\`\`\``,
    ru: `## Читаем заголовки сайта

Проверьте свой сайт в терминале (\`-I\` запрашивает только заголовки):

\`\`\`bash
$ curl -sI https://shop.example
HTTP/2 200
strict-transport-security: max-age=31536000; includeSubDomains
content-security-policy: default-src 'self'; frame-ancestors 'none'
x-content-type-options: nosniff
referrer-policy: strict-origin-when-cross-origin
\`\`\`

\`max-age=31536000\` - это один год: всё это время браузер сам меняет \`http://\` на \`https://\`. \`'self'\` разрешает только файлы этого же сайта. \`'none'\` означает, что никто не может вставить страницу во фрейм. Каждый заголовок работает на своём этапе:

\`\`\`stack
title: Браузер открывает страницу: какое правило когда работает
Подключение | Strict-Transport-Security | Браузер не отправляет HTTP-запрос, а сразу начинает с HTTPS.
Чтение файла | X-Content-Type-Options: nosniff | Файл, отправленный как текст, не запустится как скрипт.
Сборка страницы | Content-Security-Policy | Скрипт из источника не по списку не загрузится.
Фрейм | frame-ancestors | Чужой сайт не наложит на вашу страницу поддельную кнопку.
Уход со страницы | Referrer-Policy | Другой сайт получит только домен, а не полный URL.
\`\`\`

## Как включить CSP и не сломать сайт

\`\`\`text
Слабая:  script-src * 'unsafe-inline'
Сильная: script-src 'self' 'nonce-k3Jx9Qm2'
\`\`\`

\`*\` разрешает любой источник, а \`'unsafe-inline'\` - любой скрипт, написанный прямо в HTML. От XSS такая политика почти не защищает. **Nonce** - случайное значение, новое в каждом ответе: сервер ставит его только в свои теги \`<script>\`, а злоумышленник не знает его заранее.

1. Сначала включите \`Content-Security-Policy-Report-Only\`. Браузер ничего не блокирует, только сообщает о нарушениях.
2. Одну-две недели собирайте отчёты и добавляйте нужные источники.
3. Затем переходите на настоящий \`Content-Security-Policy\`.

HSTS тоже начинайте с маленького \`max-age\` (например, 300). Если после годового значения HTTPS сломается, пользователи не смогут открыть сайт.

## Что заголовок может остановить

> **Реальный случай.** В 2018 году в JavaScript-файл на сайте British Airways добавили чужой код. Он отправлял данные карт из платёжной формы на домен злоумышленников. Пострадали более 400 тысяч клиентов, а в 2020 году компанию оштрафовали на 20 миллионов фунтов.

Скрипт лежал в файле самого сайта, поэтому \`script-src 'self'\` его бы не остановил. Но в CSP есть ещё \`connect-src\`: он ограничивает, куда страница может отправлять данные. Строгий список мог бы заблокировать такую отправку.

У HSTS тоже есть предел: браузер узнаёт правило только после первого визита по HTTPS. Самый первый визит защищает список **preload**, заранее встроенный в браузер.

## Запомните и проверьте себя

- Заголовок - это указание браузеру, ошибку на сервере он не закроет.
- CSP начинайте с режима наблюдения, потом делайте обязательной.
- \`frame-ancestors\` - современный способ, \`X-Frame-Options\` оставляют для старых браузеров.

\`\`\`check
Q: На сайте есть CSP, но в ней указано 'unsafe-inline'. Сработает ли тег script из комментария?
A: Да, может сработать. unsafe-inline разрешает все скрипты внутри HTML. Его нужно заменить на nonce или hash.
Q: На сайте уже есть перенаправление на HTTPS. Что добавляет HSTS?
A: До перенаправления уходит один незащищённый HTTP-запрос, его можно перехватить в открытом Wi-Fi. С HSTS браузер вообще не отправит этот запрос.
\`\`\``,
  },
};
