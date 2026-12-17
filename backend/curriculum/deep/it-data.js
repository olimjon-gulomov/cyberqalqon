/** In-depth lesson text for databases and Git. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'what-is-a-database': {
    uz: `## Sahifa ochilganda baza nima qiladi

Brauzer baza bilan hech qachon toʻgʻridan-toʻgʻri gaplashmaydi. Orada ilova turadi va kimga nimani koʻrsatishni u hal qiladi.

\`\`\`flow
title: "Buyurtmalarim" sahifasi ochilganda
actors: Brauzer, Ilova, Baza serveri
1=>2: Buyurtmalarimni koʻrsat | Soʻrov HTTPS orqali keladi. Ilova sessiya boʻyicha bu 7-foydalanuvchi ekanini aniqlaydi.
2->3: user_id = 7 buyurtmalari kerak | Ilova bazaga oʻz hisobi bilan ulanadi, masalan shop_app.
3->2: 2 ta qator | Baza shop_app ning huquqini tekshiradi va kerakli qatorlarni indeks orqali tez topadi.
2=>1: Tayyor sahifa | Ilova faqat kerakli ustunlarni chiqaradi. Parol hashi bu yoʻldan hech qachon oʻtmasligi kerak.
\`\`\`

**Indeks** kitob oxiridagi koʻrsatkichga oʻxshaydi: baza million qatorni birma-bir oʻqimaydi, kerakli joyni darhol topadi.

## Jadvallar bir-biriga qanday bogʻlanadi

\`users\` jadvali:

| id | name | email |
|---|---|---|
| 7 | Ali | ali@example.com |
| 8 | Laylo | laylo@example.com |

\`orders\` jadvali:

| id | user_id | total |
|---|---|---|
| 101 | 7 | 90000 |
| 102 | 7 | 45000 |

- \`id\` - **birlamchi kalit** (*primary key*): har bir qatorning takrorlanmas raqami.
- \`user_id\` - **tashqi kalit** (*foreign key*): buyurtma kimniki ekanini koʻrsatadi. Ikkala buyurtma ham Aliniki.
- Ali emailini oʻzgartirsa, faqat bitta qator yangilanadi, buyurtmalarga tegish shart emas.

Qoidalarni bazaning oʻziga topshirish mumkin. \`UNIQUE\` ikkita bir xil emailni qabul qilmaydi, tashqi kalit esa yoʻq foydalanuvchiga buyurtma yozdirmaydi. Excel faylda bunday nazorat odatda boʻlmaydi.

**Tranzaksiya** esa bir nechta oʻzgarishni bitta butun qiladi. Pul oʻtkazmasida bir hisobdan yechish va ikkinchisiga qoʻshish yo birga bajariladi, yo umuman bajarilmaydi.

## Bazalar qanday yoʻqotiladi

> **Haqiqiy voqea.** 2017-yil yanvarda internetga parolsiz ochiq qolgan oʻn minglab MongoDB bazalariga hujum qilindi. Maʼlumot oʻchirilib, oʻrniga pul talab qilingan xat qoldirildi. Pul toʻlash ham kafolat bermasdi: tadqiqotchilar koʻp hollarda maʼlumot nusxalanmasdan oʻchirilganini aniqladi.

| Xato | Toʻgʻri yechim |
|---|---|
| Baza porti (3306, 5432, 27017) internetga ochiq | Faqat ilova serveridan ulanish, firewall |
| Ilova bazaga administrator sifatida ulanadi | Alohida hisob, faqat kerakli jadvallar |
| Zaxira nusxa shu serverning oʻzida | Nusxaning biri boshqa joyda va tarmoqdan uzilgan |
| Nusxadan tiklash hech sinab koʻrilmagan | Har chorakda sinov bazasiga tiklab koʻrish |

Cheklangan hisob MySQL da shunday yaratiladi:

\`\`\`sql
CREATE USER 'shop_app'@'10.0.0.5' IDENTIFIED BY '<uzun tasodifiy parol>';
GRANT SELECT, INSERT, UPDATE ON shop.orders TO 'shop_app'@'10.0.0.5';
\`\`\`

Endi ilova buzilsa ham, bu hisob bilan jadvalni oʻchirib boʻlmaydi: \`DELETE\` va \`DROP\` huquqi berilmagan.

## Eslab qoling va oʻzingizni tekshiring

- Baza faqat ilovaga koʻrinishi kerak, internetga emas.
- Birlamchi va tashqi kalitlar jadvallarni bogʻlaydi.
- Tiklab koʻrilmagan zaxira nusxaga ishonib boʻlmaydi.

\`\`\`check
Q: Har kecha zaxira nusxa olinadi va shu serverning diskiga yoziladi. Nima yetishmayapti?
A: Server buzilsa yoki ransomware tushsa, nusxa ham baza bilan birga yoʻqoladi. Bitta nusxani alohida joyda saqlash va undan tiklashni sinab turish kerak.
Q: Hisobot tuzuvchi xodimga bazaga kirish kerak. Qanday huquq berasiz?
A: Faqat kerakli jadvallar uchun SELECT, oʻz nomidagi alohida hisob bilan. Shunda u maʼlumotni tasodifan ham oʻzgartira olmaydi, loglarda esa kim nimani oʻqigani koʻrinadi.
\`\`\``,
    ru: `## Что делает база, когда открывается страница

Браузер никогда не общается с базой напрямую. Между ними стоит приложение, и именно оно решает, кому что показать.

\`\`\`flow
title: Открывается страница «Мои заказы»
actors: Браузер, Приложение, Сервер базы
1=>2: Покажи мои заказы | Запрос приходит по HTTPS. По сессии приложение понимает, что это пользователь номер 7.
2->3: Нужны заказы user_id = 7 | Приложение подключается к базе под своей учётной записью, например shop_app.
3->2: 2 строки | База проверяет права shop_app и быстро находит строки по индексу.
2=>1: Готовая страница | Приложение отдаёт только нужные столбцы. Хеш пароля не должен попадать сюда никогда.
\`\`\`

**Индекс** похож на указатель в конце книги: база не читает миллион строк подряд, а сразу находит нужное место.

## Как таблицы связаны между собой

Таблица \`users\`:

| id | name | email |
|---|---|---|
| 7 | Ali | ali@example.com |
| 8 | Laylo | laylo@example.com |

Таблица \`orders\`:

| id | user_id | total |
|---|---|---|
| 101 | 7 | 90000 |
| 102 | 7 | 45000 |

- \`id\` - **первичный ключ** (*primary key*): неповторимый номер каждой строки.
- \`user_id\` - **внешний ключ** (*foreign key*): показывает, чей это заказ. Оба заказа сделал Али.
- Если Али сменит email, обновится одна строка, а заказы трогать не придётся.

Следить за правилами можно поручить самой базе. \`UNIQUE\` не пропустит два одинаковых email, а внешний ключ не даст записать заказ на несуществующего пользователя. В файле Excel такого контроля обычно нет.

**Транзакция** превращает несколько изменений в одно целое. При переводе денег списание с одного счёта и зачисление на другой либо выполняются вместе, либо не выполняются вовсе.

## Как теряют базы

> **Реальный случай.** В январе 2017 года атаковали десятки тысяч баз MongoDB, открытых в интернет без пароля. Данные стирали, а вместо них оставляли записку с требованием выкупа. Выкуп ничего не гарантировал: исследователи выяснили, что во многих случаях данные стёрли, даже не сделав копию.

| Ошибка | Как правильно |
|---|---|
| Порт базы (3306, 5432, 27017) открыт в интернет | Подключение только с сервера приложения, фаервол |
| Приложение входит в базу как администратор | Отдельная запись, только нужные таблицы |
| Резервная копия лежит на том же сервере | Одна из копий хранится отдельно и отключена от сети |
| Восстановление ни разу не проверяли | Раз в квартал восстанавливать в тестовую базу |

Ограниченную запись в MySQL создают так:

\`\`\`sql
CREATE USER 'shop_app'@'10.0.0.5' IDENTIFIED BY '<длинный случайный пароль>';
GRANT SELECT, INSERT, UPDATE ON shop.orders TO 'shop_app'@'10.0.0.5';
\`\`\`

Теперь даже при взломе приложения эта запись не сможет удалить таблицу: прав \`DELETE\` и \`DROP\` ей не дали.

## Запомните и проверьте себя

- База должна быть видна только приложению, а не всему интернету.
- Первичные и внешние ключи связывают таблицы.
- Копии, из которой ни разу не восстанавливались, доверять нельзя.

\`\`\`check
Q: Резервная копия делается каждую ночь и пишется на диск того же сервера. Чего не хватает?
A: Если сервер взломают или на него попадёт ransomware, копия пропадёт вместе с базой. Нужна ещё одна копия в другом месте и регулярная проверка восстановления.
Q: Сотруднику, который готовит отчёты, нужен доступ к базе. Какие права вы дадите?
A: Только SELECT на нужные таблицы и отдельную именную запись. Так он даже случайно ничего не изменит, а в логах будет видно, кто что читал.
\`\`\``,
  },
  'sql-basics': {
    uz: `## Baza soʻrovni qaysi tartibda bajaradi

Soʻrov \`SELECT\` bilan boshlanadi, lekin baza uni boshqa tartibda hisoblaydi. Buni tushunsangiz, koʻp xatolar oʻz-oʻzidan tushunarli boʻladi.

\`\`\`stack
title: Soʻrov qismlarining mantiqiy tartibi
FROM users | Qaysi jadvaldan | Avval maʼlumot manbai tanlanadi.
WHERE age >= 18 | Qaysi qatorlar | Shartga mos kelmagan qatorlar tashlab yuboriladi.
GROUP BY city | Guruhlash | Qolgan qatorlar shahar boʻyicha toʻplanadi.
SELECT city, COUNT(*) AS soni | Qaysi ustunlar | Yangi nomlar (soni) faqat shu bosqichda paydo boʻladi, shuning uchun WHERE ichida ishlamaydi.
ORDER BY soni DESC | Saralash | DESC - kattadan kichikka.
LIMIT 10 | Nechta qator | Katta jadvalni tekshirayotganda doim qoʻshing.
\`\`\`

## Natijani oʻqish

PostgreSQL terminalida (\`psql\`):

\`\`\`sql
shop=> SELECT city, COUNT(*) AS soni FROM users
shop-> WHERE age >= 18 GROUP BY city ORDER BY soni DESC;
   city    | soni
-----------+------
 Tashkent  |  412
 Samarkand |  138
           |    9
(3 rows)
\`\`\`

Oxirgi qatorda shahar yoʻq: 9 kishida \`city\` qiymati \`NULL\`, yaʼni "nomaʼlum". \`NULL\` boʻsh matn ham, nol ham emas. Shuning uchun \`WHERE city = NULL\` hech narsa topmaydi, toʻgʻrisi \`WHERE city IS NULL\`.

## WHERE unutilganda

\`DELETE FROM users;\` shartsiz yozilsa, baza soʻrab oʻtirmaydi va **barcha** qatorni oʻchiradi. Xavfsiz odat shunday:

\`\`\`sql
shop=> BEGIN;
BEGIN
shop=*> DELETE FROM users WHERE city = 'Tashkent';
DELETE 431
shop=*> ROLLBACK;
ROLLBACK
\`\`\`

1. Avval xuddi shu \`WHERE\` bilan \`SELECT COUNT(*)\` qiling va nechta qator ekanini biling.
2. \`BEGIN\` tranzaksiyani ochadi: oʻzgarish hali yakuniy emas.
3. \`DELETE 431\` - nechta qatorga tegilgani. Kutganingiz bitta boʻlsa, \`ROLLBACK\` hammasini qaytaradi, toʻgʻri boʻlsa, \`COMMIT\` saqlaydi.

\`DROP TABLE\` butun jadvalni tuzilishi bilan oʻchiradi. MySQL da uni \`ROLLBACK\` bilan qaytarib boʻlmaydi, faqat zaxira nusxa qutqaradi.

## Parametr nega himoya qiladi

\`\`\`flow
title: Parametrli soʻrov
actors: Ilova, Baza serveri
1->2: SELECT name FROM users WHERE email = ? | Avval faqat shablon ketadi. Baza uning tuzilishini aniqlab, qotirib qoʻyadi.
2->1: Shablon tayyor | Endi buyruq qismini oʻzgartirib boʻlmaydi.
1=>2: Qiymat: ' OR 1=1 -- | Foydalanuvchi yozgan matn alohida, oddiy maʼlumot sifatida boradi.
2->1: 0 ta qator | Baza emaili aynan shu matnga teng odamni qidirdi va topmadi.
\`\`\`

Matn soʻrovga yopishtirilganda esa \`OR 1=1\` shartning bir qismiga aylanib, barcha foydalanuvchini chiqarib berardi.

> **Haqiqiy voqea.** 2015-yilda Britaniyaning TalkTalk kompaniyasidan SQL injection orqali 157 mingga yaqin mijozning maʼlumoti oʻgʻirlandi. Nazorat organi uni 400 ming funt jarimaga tortdi.

## Eslab qoling va oʻzingizni tekshiring

- \`UPDATE\` va \`DELETE\` dan oldin: \`SELECT\` bilan tekshirish, \`BEGIN\`, keyin qatorlar sonini koʻrish.
- \`NULL\` uchun \`IS NULL\` yozing.
- Foydalanuvchi matni doim parametr orqali boradi.

\`\`\`check
Q: UPDATE users SET role = 'user' WHERE id = 5 oʻrniga id = 5 sharti tushib qoldi. Nima boʻladi?
A: Barcha foydalanuvchining roli user boʻladi, administratorlar ham huquqini yoʻqotadi. Tranzaksiya ichida boʻlsangiz, UPDATE dan keyin chiqqan katta raqamni koʻrib ROLLBACK qilasiz.
Q: Sayt hisobiga DROP huquqi berilmagan boʻlsa, SQL injection xavfli emasmi?
A: Xavfli. Hujumchi jadvalni oʻchira olmaydi, lekin SELECT huquqi bilan begona maʼlumotni oʻqiy oladi. Cheklangan huquq zararni kamaytiradi, injectionni esa parametrlar toʻxtatadi.
\`\`\``,
    ru: `## В каком порядке база выполняет запрос

Запрос начинается с \`SELECT\`, но база считает его в другом порядке. Когда это понимаешь, многие ошибки становятся очевидными.

\`\`\`stack
title: Логический порядок частей запроса
FROM users | Из какой таблицы | Сначала выбирается источник данных.
WHERE age >= 18 | Какие строки | Строки, не подошедшие под условие, отбрасываются.
GROUP BY city | Группировка | Оставшиеся строки собираются по городам.
SELECT city, COUNT(*) AS total | Какие столбцы | Новые имена (total) появляются только на этом шаге, поэтому в WHERE они не работают.
ORDER BY total DESC | Сортировка | DESC - от большего к меньшему.
LIMIT 10 | Сколько строк | Всегда добавляйте, когда смотрите большую таблицу.
\`\`\`

## Как читать результат

В терминале PostgreSQL (\`psql\`):

\`\`\`sql
shop=> SELECT city, COUNT(*) AS total FROM users
shop-> WHERE age >= 18 GROUP BY city ORDER BY total DESC;
   city    | total
-----------+-------
 Tashkent  |   412
 Samarkand |   138
           |     9
(3 rows)
\`\`\`

В последней строке города нет: у 9 человек в \`city\` стоит \`NULL\`, то есть «неизвестно». \`NULL\` - это не пустой текст и не ноль. Поэтому \`WHERE city = NULL\` ничего не найдёт, правильно писать \`WHERE city IS NULL\`.

## Когда забыли WHERE

Если написать \`DELETE FROM users;\` без условия, база не станет переспрашивать и удалит **все** строки. Безопасная привычка выглядит так:

\`\`\`sql
shop=> BEGIN;
BEGIN
shop=*> DELETE FROM users WHERE city = 'Tashkent';
DELETE 431
shop=*> ROLLBACK;
ROLLBACK
\`\`\`

1. Сначала выполните \`SELECT COUNT(*)\` с тем же \`WHERE\` и узнайте, сколько строк он затронет.
2. \`BEGIN\` открывает транзакцию: изменение пока не окончательное.
3. \`DELETE 431\` - число затронутых строк. Если вы ждали одну, \`ROLLBACK\` вернёт всё назад, а если всё верно, \`COMMIT\` сохранит изменение.

\`DROP TABLE\` удаляет таблицу целиком вместе со структурой. В MySQL его не отменить через \`ROLLBACK\`, спасёт только резервная копия.

## Почему параметры защищают

\`\`\`flow
title: Запрос с параметром
actors: Приложение, Сервер базы
1->2: SELECT name FROM users WHERE email = ? | Сначала уходит только шаблон. База разбирает его структуру и фиксирует её.
2->1: Шаблон готов | Теперь изменить саму команду уже нельзя.
1=>2: Значение: ' OR 1=1 -- | Текст пользователя идёт отдельно, как обычные данные.
2->1: 0 строк | База искала человека, чей email в точности равен этому тексту, и не нашла.
\`\`\`

А если бы текст просто вклеили в запрос, \`OR 1=1\` стал бы частью условия и выдал бы всех пользователей.

> **Реальный случай.** В 2015 году у британской компании TalkTalk через SQL-инъекцию украли данные почти 157 тысяч клиентов. Регулятор оштрафовал её на 400 тысяч фунтов.

## Запомните и проверьте себя

- Перед \`UPDATE\` и \`DELETE\`: проверка через \`SELECT\`, \`BEGIN\`, затем взгляд на число строк.
- Для \`NULL\` пишите \`IS NULL\`.
- Текст пользователя всегда передаётся параметром.

\`\`\`check
Q: В запросе UPDATE users SET role = 'user' WHERE id = 5 потеряли условие. Что произойдёт?
A: Роль user получат все, и администраторы тоже лишатся прав. Если вы внутри транзакции, большое число после UPDATE вас насторожит, и вы сделаете ROLLBACK.
Q: У учётной записи сайта нет права DROP. Значит, SQL-инъекция не опасна?
A: Опасна. Удалить таблицу не получится, но с правом SELECT можно прочитать чужие данные. Ограничение прав уменьшает ущерб, а саму инъекцию останавливают параметры.
\`\`\``,
  },
  'git-basics': {
    uz: `## Oʻzgarish qaysi yoʻldan oʻtadi

Git faylni darhol tarixga yozmaydi. Oʻzgarish toʻrtta joydan oʻtadi va har bir bosqichda toʻxtab tekshirish mumkin.

\`\`\`flow
title: Fayldan umumiy serverga
actors: Ish papkasi, Staging, Lokal tarix, GitHub
1->2: git add app.py | Keyingi commitga nima kirishini tanlaysiz. Qolgan oʻzgarishlar joyida qoladi.
2->3: git commit | Tanlangan holat tarixga yoziladi, lekin hali faqat sizning kompyuteringizda.
3=>4: git push | Commitlar SSH yoki HTTPS orqali umumiy serverga ketadi. Endi ularni boshqalar ham koʻradi.
4=>3: git fetch | Hamkasblaringizning yangi commitlari yuklab olinadi, fayllaringiz hali oʻzgarmaydi.
3->1: git merge | Yangilik ish papkangizga qoʻshiladi. git pull shu ikki ishni birga bajaradi.
\`\`\`

Eng muhim chegara - \`push\`. Undan oldin xatoni oʻzingizda tuzatasiz, undan keyin esa nusxa boshqalarda ham bor deb hisoblang.

## Commitdan oldin nimani tekshirish kerak

\`\`\`bash
$ git status -s
 M app.py
?? .env
$ git add app.py
$ git diff --staged
-DEBUG = True
+DEBUG = False
$ git commit -m "Serverda DEBUG rejimini oʻchirish"
$ git log --oneline
3f9a1c2 (HEAD -> main) Serverda DEBUG rejimini oʻchirish
a81c0de Login sahifasi qoʻshildi
\`\`\`

- \`M\` - fayl oʻzgargan, \`??\` - git uni hali kuzatmaydi. Bu yerda \`.env\` parollar fayli, \`git add .\` yozilsa, u ham commitga tushib ketardi.
- \`git diff --staged\` commitga aynan nima kirishini koʻrsatadi (natija qisqartirilgan). Bu bir daqiqalik odat koʻp muammoning oldini oladi.
- \`3f9a1c2\` - commit hashining boshi. U fayllar, muallif va **oldingi commit** asosida hisoblanadi, shuning uchun eski commitni sezdirmasdan oʻzgartirib boʻlmaydi: undan keyingi barcha hashlar ham oʻzgaradi.

Muallif nomi esa isbot emas. \`git config user.name\` ga istalgan ismni yozish mumkin. Kimligini faqat imzolangan commit (\`git commit -S\`) tasdiqlaydi.

## Tarixga tushgan parol

\`.env\` ni adashib yubordingiz va keyingi commitda oʻchirdingiz. Fayl koʻrinmaydi, lekin tarixda turibdi:

\`\`\`bash
$ git log --oneline --all -- .env
b7e20f4 .env oʻchirildi
5cd91aa Sozlamalar qoʻshildi
$ git show 5cd91aa:.env
DB_PASSWORD=<haqiqiy parol shu yerda koʻrinadi>
\`\`\`

> **Haqiqiy voqea.** 2016-yilda hujumchilar Uber dasturchilarining yopiq GitHub repozitoriysiga kirib, kod ichidan Amazon bulutining kalitini topdi. U orqali 57 million foydalanuvchi va haydovchining maʼlumoti olindi.

Toʻgʻri tartib:

1. Parol yoki kalitni **darhol almashtiring**. Bu eng muhim qadam.
2. Eski kalit ishlatilgan-ishlatilmaganini loglardan tekshiring.
3. Tarixni \`git filter-repo\` bilan tozalang. Faqat shuning oʻziga ishonmang: nusxa boshqa kompyuterlarda qolgan boʻlishi mumkin.

Oldini olish uchun \`.env\` ni birinchi kundayoq \`.gitignore\` ga yozing.

## Eslab qoling va oʻzingizni tekshiring

- \`commit\` sizda qoladi, \`push\` hammaga ketadi.
- Faylni oʻchirish uni tarixdan oʻchirmaydi.
- Sizib chiqqan sir avval almashtiriladi, keyin tozalanadi.

\`\`\`check
Q: .env ni .gitignore ga qoʻshdingiz, lekin git uni baribir kuzatyapti. Nega?
A: .gitignore faqat hali kuzatilmayotgan fayllarga taʼsir qiladi. git rm --cached .env bilan kuzatuvdan chiqaring va commit qiling. Ichidagi parollar tarixda qolgani uchun ularni almashtiring.
Q: Repozitoriy yopiq (private). Unda parol saqlash mumkinmi?
A: Yoʻq. Bitta xodimning hisobi yoki noutbuki buzilsa, hujumchi butun tarixni oladi. Uber bilan aynan shunday boʻlgan. Sirlar uchun alohida saqlagich (secret manager) bor.
\`\`\``,
    ru: `## Какой путь проходит изменение

Git не записывает файл в историю сразу. Изменение проходит четыре места, и на каждом этапе можно остановиться и проверить.

\`\`\`flow
title: От файла до общего сервера
actors: Рабочая папка, Staging, Локальная история, GitHub
1->2: git add app.py | Вы выбираете, что войдёт в следующий коммит. Остальные правки остаются на месте.
2->3: git commit | Выбранное состояние записано в историю, но пока только на вашем компьютере.
3=>4: git push | Коммиты уходят на общий сервер по SSH или HTTPS. Теперь их видят и другие.
4=>3: git fetch | Скачиваются новые коммиты коллег, ваши файлы пока не меняются.
3->1: git merge | Новое попадает в вашу рабочую папку. git pull делает оба этих шага сразу.
\`\`\`

Самая важная граница - \`push\`. До него ошибку можно исправить у себя, а после считайте, что копия есть и у других.

## Что проверить перед коммитом

\`\`\`bash
$ git status -s
 M app.py
?? .env
$ git add app.py
$ git diff --staged
-DEBUG = True
+DEBUG = False
$ git commit -m "Выключить режим DEBUG на сервере"
$ git log --oneline
3f9a1c2 (HEAD -> main) Выключить режим DEBUG на сервере
a81c0de Добавлена страница входа
\`\`\`

- \`M\` - файл изменён, \`??\` - Git его ещё не отслеживает. Здесь \`.env\` - файл с паролями, и команда \`git add .\` отправила бы в коммит и его.
- \`git diff --staged\` показывает, что именно войдёт в коммит (вывод сокращён). Минутная привычка, которая избавляет от многих проблем.
- \`3f9a1c2\` - начало хеша коммита. Он вычисляется из файлов, автора и **предыдущего коммита**, поэтому незаметно изменить старый коммит нельзя: изменятся и все следующие хеши.

А вот имя автора ничего не доказывает. В \`git config user.name\` можно вписать кого угодно. Личность подтверждает только подписанный коммит (\`git commit -S\`).

## Пароль попал в историю

Вы случайно отправили \`.env\`, а следующим коммитом удалили его. Файла не видно, но в истории он остался:

\`\`\`bash
$ git log --oneline --all -- .env
b7e20f4 Удалён .env
5cd91aa Добавлены настройки
$ git show 5cd91aa:.env
DB_PASSWORD=<здесь виден настоящий пароль>
\`\`\`

> **Реальный случай.** В 2016 году злоумышленники попали в закрытый репозиторий разработчиков Uber на GitHub и нашли в коде ключ от облака Amazon. С его помощью они забрали данные 57 миллионов пользователей и водителей.

Правильный порядок действий:

1. **Сразу смените** пароль или ключ. Это самый важный шаг.
2. Проверьте по логам, не воспользовался ли кто-то старым ключом.
3. Почистите историю через \`git filter-repo\`. Но не полагайтесь только на это: копии могли остаться на других компьютерах.

Чтобы такого не случилось, впишите \`.env\` в \`.gitignore\` в первый же день.

## Запомните и проверьте себя

- \`commit\` остаётся у вас, \`push\` уходит всем.
- Удалить файл - не значит удалить его из истории.
- Утёкший секрет сначала меняют, а потом вычищают.

\`\`\`check
Q: Вы добавили .env в .gitignore, а Git всё равно его отслеживает. Почему?
A: .gitignore действует только на файлы, которые ещё не отслеживаются. Уберите файл из отслеживания командой git rm --cached .env и сделайте коммит. Пароли из него остались в истории, поэтому смените их.
Q: Репозиторий закрытый (private). Можно ли хранить в нём пароли?
A: Нет. Стоит взломать аккаунт или ноутбук одного сотрудника, и злоумышленник получит всю историю. Именно так было с Uber. Для секретов есть отдельные хранилища (secret manager).
\`\`\``,
  },
  'git-branching': {
    uz: `## Kod main ga qanday yetib boradi

Branch - bu fayllarning toʻliq nusxasi emas, balki bitta commitga qoʻyilgan **koʻrsatkich**. Shuning uchun u bir zumda ochiladi va har bir vazifa uchun alohida branch ochish mumkin.

\`\`\`flow
title: Bitta pull request yoʻli
actors: Siz, GitHub, CI tekshiruvi, Hamkasb
1=>2: git push -u origin fix/login-limit | Branch serverga chiqdi. main hali oʻzgarmadi.
1->2: Pull request ochish | Nima oʻzgargani va nega kerakligini yozasiz.
2->3: Testlarni ishga tushir | CI kodni toza muhitda yigʻadi, testlar va sirlar skanerini yuritadi.
3->2: Hammasi oʻtdi | Test yiqilsa, qoida sozlangan boʻlsa, merge tugmasi yopiq turadi.
4->2: Izoh va tasdiq | Hamkasb kodni oʻqiydi. Avtomatik test koʻrmaydigan mantiqiy xatoni odam topadi.
1->2: Merge | Oʻzgarish main ga qoʻshildi. Branchni endi oʻchirish mumkin.
\`\`\`

## Konfliktni oʻqish va hal qilish

Ikki kishi bitta qatorni har xil oʻzgartirsa, git qaysi biri toʻgʻri ekanini bilmaydi va sizdan soʻraydi.

\`\`\`bash
$ git switch main
$ git merge fix/login-limit
Auto-merging config.py
CONFLICT (content): Merge conflict in config.py
Automatic merge failed; fix conflicts and then commit the result.
\`\`\`

\`config.py\` ichida:

\`\`\`
<<<<<<< HEAD
MAX_LOGIN_ATTEMPTS = 100
=======
MAX_LOGIN_ATTEMPTS = 5
>>>>>>> fix/login-limit
\`\`\`

- Tepadagi variant - siz turgan branchniki (\`main\`), pastdagisi - qoʻshilayotgan branchniki.
- Keraklisini qoldiring, uchta belgi qatorini oʻchiring, keyin \`git add config.py\` va \`git commit\`.
- Ishonchingiz komil boʻlmasa, \`git merge --abort\` hammasini oldingi holatga qaytaradi.

Bu yerda shoshilish xavfli. Tepadagi variant tanlansa, parol tanlashdan himoya qiladigan tuzatish **jimgina yoʻqoladi** va hech qanday xato chiqmaydi.

## main ni qoidalar bilan himoyalash

Kelishuvning oʻzi yetarli emas, qoidani server majburlashi kerak. GitHubda bu *branch protection* yoki *rulesets* deb ataladi.

| Qoida | Nimaning oldini oladi |
|---|---|
| Faqat pull request orqali | Tekshiruvsiz kod |
| Kamida bitta tasdiq | Bitta odamning xatosi yoki yomon niyati |
| CI oʻtishi shart | Testdan yiqilgan kod |
| Force push taqiqlangan | Tarixni qayta yozish va izlarni oʻchirish |

> **Haqiqiy voqea.** 2021-yil 28-martda PHP tilining oʻz git serveriga ikkita zararli commit joylandi. Ular taniqli dasturchilar Rasmus Lerdorf va Nikita Popov nomidan yozilgan edi va yashirin kirish yoʻlini ochardi. Dasturchilar kodni koʻrib chiqib, ularni tezda topdi va qaytardi. Shundan keyin loyiha GitHubga koʻchdi.

Ikkita xulosa: commitdagi ism isbot emas, kodni boshqa odam oʻqishi esa haqiqatan ishlaydi.

## Eslab qoling va oʻzingizni tekshiring

- Bitta branch - bitta kichik vazifa. Kichik PR diqqat bilan oʻqiladi.
- Konfliktda ikkala tomonning maqsadini tushunib, keyin tanlang.
- Branch sirni yashirmaydi: parol istalgan branchga tushsa ham, u tarixga tushgan.

\`\`\`check
Q: PR da 3000 qator oʻzgargan va hamkasbingiz uni bir daqiqada tasdiqladi. Muammo nimada?
A: Uni hech kim haqiqatan oʻqimagan, tasdiq esa rasmiyatchilikka aylangan. Vazifani bir nechta kichik PR ga boʻlish kerak.
Q: Hamkasbingiz umumiy branchga git push --force qildi va sizning commitingiz yoʻqoldi. Uni qanday qaytarasiz?
A: Commit kompyuteringizda hali bor. git reflog orqali uning hashini topib, yangi branchga chiqarasiz. Kelajakda force push ni taqiqlash yoki --force-with-lease ishlatish kerak.
\`\`\``,
    ru: `## Как код попадает в main

Ветка - это не полная копия файлов, а **указатель** на один коммит. Поэтому она создаётся мгновенно, и под каждую задачу можно завести свою.

\`\`\`flow
title: Путь одного pull request
actors: Вы, GitHub, Проверка CI, Коллега
1=>2: git push -u origin fix/login-limit | Ветка на сервере. main пока не изменился.
1->2: Открыть pull request | Вы описываете, что изменилось и зачем.
2->3: Запусти тесты | CI собирает код в чистой среде, гоняет тесты и ищет забытые секреты.
3->2: Всё прошло | Если тест упал и правило настроено, кнопка merge останется закрытой.
4->2: Замечания и одобрение | Коллега читает код. Логическую ошибку, которую не видит автотест, находит человек.
1->2: Merge | Изменение попало в main. Ветку теперь можно удалить.
\`\`\`

## Как прочитать и решить конфликт

Если двое по-разному изменили одну строку, Git не знает, кто прав, и спрашивает вас.

\`\`\`bash
$ git switch main
$ git merge fix/login-limit
Auto-merging config.py
CONFLICT (content): Merge conflict in config.py
Automatic merge failed; fix conflicts and then commit the result.
\`\`\`

Внутри \`config.py\`:

\`\`\`
<<<<<<< HEAD
MAX_LOGIN_ATTEMPTS = 100
=======
MAX_LOGIN_ATTEMPTS = 5
>>>>>>> fix/login-limit
\`\`\`

- Верхний вариант - из ветки, в которой вы стоите (\`main\`), нижний - из той, которую вливаете.
- Оставьте нужный, удалите три строки с метками, затем выполните \`git add config.py\` и \`git commit\`.
- Если не уверены, \`git merge --abort\` вернёт всё как было.

Спешить здесь опасно. Выберете верхний вариант - и исправление, которое защищает от подбора паролей, **молча исчезнет**, причём никакой ошибки вы не увидите.

## Защитить main правилами

Одной договорённости мало, правило должен соблюдать сам сервер. В GitHub это называется *branch protection* или *rulesets*.

| Правило | От чего спасает |
|---|---|
| Только через pull request | Код без проверки |
| Минимум одно одобрение | Ошибка или злой умысел одного человека |
| CI обязан пройти | Код, который не прошёл тесты |
| Force push запрещён | Переписывание истории и заметание следов |

> **Реальный случай.** 28 марта 2021 года на собственный git-сервер языка PHP попали два вредоносных коммита. Они были подписаны именами известных разработчиков Расмуса Лердорфа и Никиты Попова и открывали скрытый вход. Разработчики просмотрели код, быстро нашли их и откатили. После этого проект переехал на GitHub.

Выводов два: имя в коммите ничего не доказывает, а чтение кода другим человеком действительно работает.

## Запомните и проверьте себя

- Одна ветка - одна небольшая задача. Маленький PR читают внимательно.
- В конфликте сначала поймите, чего хотели обе стороны, и только потом выбирайте.
- Ветка не прячет секреты: если пароль попал в любую ветку, он уже в истории.

\`\`\`check
Q: В PR изменено 3000 строк, а коллега одобрил его за минуту. В чём проблема?
A: Код на самом деле никто не прочитал, и одобрение стало формальностью. Задачу нужно разбить на несколько небольших PR.
Q: Коллега сделал git push --force в общую ветку, и ваш коммит пропал. Как его вернуть?
A: На вашем компьютере он ещё есть. Найдите его хеш через git reflog и вынесите в новую ветку. На будущее запретите force push или используйте --force-with-lease.
\`\`\``,
  },
};
