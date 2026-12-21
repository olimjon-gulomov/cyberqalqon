/** In-depth lesson text for the crypto domain. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'hashing-vs-encryption': {
    uz: `## Bitta harf hammasini oʻzgartiradi

SHA-256 ga bitta soʻz bering, keyin bosh harfini kattalashtiring:

\`\`\`bash
$ printf 'salom' | shasum -a 256
038f270ca678c66f5bf393f958e8eebcf98b049e5a0d32a69cabf46b576cabbf  -
$ printf 'Salom' | shasum -a 256
441f71d48aacacdc18293201da2bfda40a421c4f93d8e509fcd2d0440b007b46  -
\`\`\`

- Natija doim 64 ta belgi (256 bit). Bir soʻz ham, 4 GB film ham shuncha joy oladi.
- Kirishda bitta harf oʻzgardi, natijaning 256 bitidan **125 tasi** oʻzgardi. Bu **koʻchki effekti** (*avalanche*).
- Oʻsha soʻz har qanday kompyuterda oʻsha hashni beradi. Bu yerda kalit yoʻq.

Endi oʻzingiz sinang: ikkinchi matnda bitta harfni oʻzgartiring va nechta bit farq qilganini kuzating. Pastdagi «oʻgʻirlangan baza» qismi keyingi darsga tayyorlaydi.

\`\`\`lab
hash
\`\`\`

## Shifrlash, hash va kodlash

Endi oʻsha soʻzni kalit bilan **shifrlaymiz** va qaytarib ochamiz:

\`\`\`bash
$ printf 'salom' | openssl enc -aes-256-cbc -pbkdf2 -base64 -pass pass:kalit
U2FsdGVkX190JDTWkuWpy2WjzvaQnA3kfXc1v8Z6vS8=
$ echo 'U2FsdGVkX190JDTWkuWpy2WjzvaQnA3kfXc1v8Z6vS8=' | openssl enc -d -aes-256-cbc -pbkdf2 -base64 -pass pass:kalit
salom
\`\`\`

Buyruqni takrorlasangiz, boshqa matn chiqadi: dastur har safar tasodifiy qiymat qoʻshadi. Kalit notoʻgʻri boʻlsa, \`bad decrypt\` xatosi chiqadi. Haqiqiy ishda parolni buyruqqa yozmang, u terminal tarixida qoladi.

| | Kodlash (Base64) | Hash (SHA-256) | Shifrlash (AES) |
|---|---|---|---|
| Orqaga qaytadimi | Ha, hamma uchun | Yoʻq | Faqat kalit bilan |
| \`salom\` natijasi | \`c2Fsb20=\` | \`038f270c…\` | har safar har xil |
| Vazifasi | Maʼlumotni matn koʻrinishida uzatish | Izni solishtirish | Maxfiylik |

**Base64 himoya emas.** Faylda \`c2Fsb20=\` kabi «shifrlangan» parolni koʻrsangiz, uni istalgan odam bir buyruq bilan ochadi.

## Yuklab olingan faylni tekshirish

\`\`\`flow
title: Koʻzgu saytdan yuklangan dastur
actors: Rasmiy sayt, Koʻzgu server, Siz
1=>3: SHA-256 qiymati | Hashni dasturning oʻz saytidan, HTTPS orqali olasiz.
2x>3: Oʻzgartirilgan fayl | Koʻzgu server buzilgan va faylga zararli kod qoʻshilgan.
3->3: shasum -a 256 fayl | Yuklangan faylning hashini oʻz kompyuteringizda hisoblaysiz.
3=>1: Qiymatlar mos kelmadi | Fayl rasmiy nusxa emas. Uni ochmasdan oʻchirasiz.
\`\`\`

Usulning chegarasi bor: hujumchi rasmiy saytning oʻzini egallasa, hashni ham almashtirib qoʻyadi. Bu holatda **raqamli imzo** kerak boʻladi.

## Xato tanlov qanchaga tushadi

> **Haqiqiy voqea.** 2013-yilda Adobe kompaniyasidan 150 millionga yaqin yozuv sizib chiqdi. Parollar hashlanmagan, bitta kalit bilan shifrlangan edi. Bir xil parol bir xil shifrmatn bergan, yonida esa ochiq holda parol eslatmalari turgan. Koʻp parollar kalitsiz ham topildi.

Eski hash ham ishonchsiz: 2017-yil fevralda Google va CWI instituti bir xil SHA-1 hashiga ega ikkita turli PDF yaratdi. MD5 undan ham oldin buzilgan. Butunlikni tekshirish uchun SHA-256 yoki yangirogʻini tanlang.

\`\`\`check
Q: Dasturchi parollarni bazada Base64 bilan «shifrladim» dedi. Unga nima deysiz?
A: Bu shifrlash emas, kodlash. Kalit yoʻq, shuning uchun bazani olgan odam hamma parolni darhol oʻqiydi.
Q: Fayl va uning hashi bitta buzilgan saytda turibdi va ular mos keldi. Fayl xavfsizmi?
A: Bunga ishonib boʻlmaydi. Faylni almashtirgan odam hashni ham almashtira oladi. Hashni boshqa ishonchli manbadan oling yoki imzoni tekshiring.
\`\`\``,
    ru: `## Одна буква меняет всё

Дайте SHA-256 одно слово, а потом сделайте первую букву заглавной:

\`\`\`bash
$ printf 'salom' | shasum -a 256
038f270ca678c66f5bf393f958e8eebcf98b049e5a0d32a69cabf46b576cabbf  -
$ printf 'Salom' | shasum -a 256
441f71d48aacacdc18293201da2bfda40a421c4f93d8e509fcd2d0440b007b46  -
\`\`\`

- Результат всегда из 64 символов (256 бит). Одно слово и фильм на 4 ГБ дают отпечаток одной длины.
- На входе поменялась одна буква, а на выходе - **125 бит из 256**. Это **лавинный эффект** (*avalanche*).
- То же слово на любом компьютере даст тот же хеш. Ключа здесь нет.

Теперь попробуйте сами: измените одну букву во втором тексте и посмотрите, сколько битов отличается. Часть про «украденную базу» внизу готовит к следующему уроку.

\`\`\`lab
hash
\`\`\`

## Шифрование, хеш и кодирование

Теперь **зашифруем** то же слово ключом и откроем его обратно:

\`\`\`bash
$ printf 'salom' | openssl enc -aes-256-cbc -pbkdf2 -base64 -pass pass:kalit
U2FsdGVkX190JDTWkuWpy2WjzvaQnA3kfXc1v8Z6vS8=
$ echo 'U2FsdGVkX190JDTWkuWpy2WjzvaQnA3kfXc1v8Z6vS8=' | openssl enc -d -aes-256-cbc -pbkdf2 -base64 -pass pass:kalit
salom
\`\`\`

Повторите команду - получите другой текст: программа каждый раз добавляет случайное значение. С неверным ключом будет ошибка \`bad decrypt\`. В реальной работе не пишите пароль прямо в команде, он останется в истории терминала.

| | Кодирование (Base64) | Хеш (SHA-256) | Шифрование (AES) |
|---|---|---|---|
| Можно вернуть обратно? | Да, любому | Нет | Только с ключом |
| Результат для \`salom\` | \`c2Fsb20=\` | \`038f270c…\` | каждый раз разный |
| Задача | Передать данные в виде текста | Сравнить отпечатки | Конфиденциальность |

**Base64 - это не защита.** Если в файле лежит «зашифрованный» пароль вида \`c2Fsb20=\`, его откроет кто угодно одной командой.

## Проверка скачанного файла

\`\`\`flow
title: Программа, скачанная с зеркала
actors: Официальный сайт, Сервер-зеркало, Вы
1=>3: Значение SHA-256 | Хеш вы берёте с сайта самой программы, по HTTPS.
2x>3: Изменённый файл | Зеркало взломали и добавили в файл вредоносный код.
3->3: shasum -a 256 файл | Хеш скачанного файла вы считаете на своём компьютере.
3=>1: Значения не совпали | Это не официальная копия. Вы удаляете файл, не открывая.
\`\`\`

У способа есть предел: если злоумышленник захватит сам официальный сайт, он подменит и хеш. Тогда нужна **цифровая подпись**.

## Во что обходится неверный выбор

> **Реальный случай.** В 2013 году у Adobe утекло около 150 миллионов записей. Пароли не хешировали, а шифровали одним ключом. Одинаковые пароли давали одинаковый шифротекст, а рядом открыто лежали подсказки к паролям. Многие пароли удалось узнать и без ключа.

Старые хеши тоже ненадёжны: в феврале 2017 года Google и институт CWI создали два разных PDF с одинаковым хешем SHA-1. MD5 сломали ещё раньше. Для проверки целостности берите SHA-256 или новее.

\`\`\`check
Q: Разработчик говорит, что «зашифровал» пароли в базе через Base64. Что вы ему ответите?
A: Это не шифрование, а кодирование. Ключа нет, поэтому тот, кто получит базу, сразу прочитает все пароли.
Q: Файл и его хеш лежат на одном взломанном сайте, и они совпали. Файл безопасен?
A: Полагаться на это нельзя. Кто подменил файл, мог подменить и хеш. Возьмите хеш из другого надёжного источника или проверьте подпись.
\`\`\``,
  },
  'password-hashing': {
    uz: `## Roʻyxatdan oʻtish va kirish

\`\`\`flow
title: Server parolni saqlamasdan qanday tekshiradi
actors: Foydalanuvchi, Server, Baza
1=>2: Yangi parol (HTTPS orqali) | Parol yoʻlda shifrlangan, lekin server uni bir lahza ochiq koʻradi. Uni jurnalga yozib qoʻymaslik kerak.
2->2: Tuz va sekin hash | Server tasodifiy tuz yaratadi va bcrypt yoki Argon2 ni ishga tushiradi.
2->3: Tuz va hash | Bazaga parolning oʻzi hech qachon yozilmaydi.
1=>2: Ertasi kuni: login va parol | Foydalanuvchi yana kirmoqchi.
3->2: Saqlangan tuz va hash | Server shu login yozuvini bazadan oladi.
2=>2: Qayta hisoblash, solishtirish | Kiritilgan parol oʻsha tuz bilan hashlanadi. Natija bir xil boʻlsa, parol toʻgʻri.
2=>1: Kirish ochildi | Server «parolingiz nima edi» degan savolga javob bera olmaydi, faqat «toʻgʻri» yoki «notoʻgʻri» deydi.
\`\`\`

## Bazadagi yozuvni oʻqish

Ali va Lola bir xil parol tanlagan: \`qwerty123\`. Tuzsiz SHA-256 da ikkalasida ham bir xil qator chiqadi:

\`\`\`
daaad6e5604e8e17bd9f108d91e26afe6281dac8fda0091040a7a6d7bd9b43b5
\`\`\`

Bu hashni oldindan tuzilgan jadvallardan bir zumda topish mumkin. Endi oʻsha parolning bcrypt yozuvlari:

\`\`\`
ali:$2y$12$iSLqDQeBXNtbY9qboa0j2erxrv3cXYIExdhxPi.eLfGZ0l7jr/72G
lola:$2y$12$k0LM5sPbJ4TiA2cgXFe6RuGrrNlZSQEFOeQbvgHAKjsLmtJqUn4f6
\`\`\`

| Qism | Maʼnosi |
|---|---|
| \`$2y$\` | bcrypt algoritmi va uning versiyasi |
| \`12\` | Qiymat: 2¹² = 4096 marta takrorlash. 13 ikki baravar sekin |
| \`iSLqDQeBXNtbY9qboa0j2e\` | Tuz, 22 ta belgi |
| \`rxrv3cXYIExdhxPi.eLfGZ0l7jr/72G\` | Hashning oʻzi, 31 ta belgi |

Laboratoriyada birinchi matnga \`qwerty123\`, ikkinchisiga tuz qoʻshilgan \`7f3aqwerty123\` ni yozing: hashlar butunlay boshqa. Keyin pastda oʻgʻirlangan bazani tayyor jadval bilan avval tuzsiz, soʻng tuz bilan qidirib koʻring.

\`\`\`lab
hash
\`\`\`

## Tezlik hamma narsani hal qiladi

8 ta tasodifiy kichik harfdan iborat parolda 209 milliard variant bor. Hisob uchun shartli tezliklarni olaylik:

| Hash | Urinish / sekund | Hammasini sinash |
|---|---|---|
| Tez (SHA-1) | 10 milliard | 21 soniya |
| Sekin (bcrypt) | 10 ming | 242 kun |

Parol oʻsha, farq faqat funksiyada: ish million baravar koʻpaydi. Lekin \`123456\` ni bcrypt ham qutqarmaydi: u roʻyxatdagi birinchi urinishlardan biri.

> **Haqiqiy voqea.** 2012-yilda LinkedIn bazasidan 6,5 million parol hashi internetga chiqdi. Ular tuzsiz SHA-1 edi va katta qismi bir necha kunda ochildi. 2016-yilda oʻsha sizishdan 117 million login va parol hashi sotuvga qoʻyilgani maʼlum boʻldi.

## Amalda qanday qilinadi

- Dasturchi boʻlsangiz: **Argon2id** yoki bcrypt (qiymati kamida 10) uchun tayyor kutubxona oling. Tuzni kutubxona oʻzi yaratadi va yozuv ichida saqlaydi.
- Bazada eski MD5 boʻlsa: foydalanuvchi keyingi safar kirganda parolini yangi usul bilan qayta hashlang.
- Foydalanuvchi boʻlsangiz: «Parolni unutdim» tugmasidan keyin sayt **eski parolingizni** xatda yuborsa, u parolni qaytariladigan koʻrinishda saqlaydi. U yerdagi parolni boshqa joyda ishlatmang.

\`\`\`check
Q: Har bir yozuvda tuz ochiq turibdi. Unda tuz hujumchiga nimasi bilan xalaqit beradi?
A: Tayyor jadvallar foydasiz boʻladi va har bir hisobni alohida sinashga toʻgʻri keladi. Bitta hisoblash bilan ming odamning parolini topib boʻlmaydi.
Q: Nega bcrypt qiymatini vaqti-vaqti bilan oshirish kerak?
A: Kompyuterlar tezlashyapti. Bugun sekin boʻlgan hisoblash bir necha yildan keyin arzonlashadi, qiymatni bittaga oshirish esa ishni ikki baravar koʻpaytiradi.
\`\`\``,
    ru: `## Регистрация и вход

\`\`\`flow
title: Как сервер проверяет пароль, не храня его
actors: Пользователь, Сервер, База
1=>2: Новый пароль (по HTTPS) | В пути пароль зашифрован, но сервер на мгновение видит его открытым. В журнал он попадать не должен.
2->2: Соль и медленный хеш | Сервер создаёт случайную соль и запускает bcrypt или Argon2.
2->3: Соль и хеш | Сам пароль в базу не записывается никогда.
1=>2: На другой день: логин и пароль | Пользователь снова хочет войти.
3->2: Сохранённые соль и хеш | Сервер берёт из базы запись для этого логина.
2=>2: Пересчитать и сравнить | Введённый пароль хешируют с той же солью. Результат совпал - пароль верный.
2=>1: Вход открыт | На вопрос «какой у меня был пароль?» сервер ответить не может. Только «верно» или «неверно».
\`\`\`

## Как читать запись в базе

Али и Лола выбрали один пароль: \`qwerty123\`. С SHA-256 без соли у обоих получится одна и та же строка:

\`\`\`
daaad6e5604e8e17bd9f108d91e26afe6281dac8fda0091040a7a6d7bd9b43b5
\`\`\`

Такой хеш мгновенно находится в заранее построенных таблицах. А вот записи bcrypt для того же пароля:

\`\`\`
ali:$2y$12$iSLqDQeBXNtbY9qboa0j2erxrv3cXYIExdhxPi.eLfGZ0l7jr/72G
lola:$2y$12$k0LM5sPbJ4TiA2cgXFe6RuGrrNlZSQEFOeQbvgHAKjsLmtJqUn4f6
\`\`\`

| Часть | Значение |
|---|---|
| \`$2y$\` | Алгоритм bcrypt и его версия |
| \`12\` | Стоимость: 2¹² = 4096 повторений. При 13 вдвое медленнее |
| \`iSLqDQeBXNtbY9qboa0j2e\` | Соль, 22 символа |
| \`rxrv3cXYIExdhxPi.eLfGZ0l7jr/72G\` | Сам хеш, 31 символ |

В лаборатории введите в первый текст \`qwerty123\`, а во второй - то же с солью: \`7f3aqwerty123\`. Хеши будут совсем разными. Затем внизу поищите пароль из украденной базы по готовой таблице: сначала без соли, потом с солью.

\`\`\`lab
hash
\`\`\`

## Всё решает скорость

У пароля из 8 случайных строчных букв 209 миллиардов вариантов. Возьмём для расчёта условные скорости:

| Хеш | Попыток в секунду | Полный перебор |
|---|---|---|
| Быстрый (SHA-1) | 10 миллиардов | 21 секунда |
| Медленный (bcrypt) | 10 тысяч | 242 дня |

Пароль один и тот же, разница только в функции: работы стало в миллион раз больше. Но \`123456\` не спасёт и bcrypt: его пробуют одним из первых.

> **Реальный случай.** В 2012 году в сеть попали 6,5 миллиона хешей паролей LinkedIn. Это был SHA-1 без соли, и большую часть вскрыли за считаные дни. В 2016 году выяснилось, что на продажу выставлены 117 миллионов логинов и хешей из той же утечки.

## Как это делают на практике

- Если вы разработчик: возьмите готовую библиотеку для **Argon2id** или bcrypt (стоимость не ниже 10). Соль она создаст сама и сохранит внутри записи.
- Если в базе остался старый MD5: при следующем входе пользователя перехешируйте его пароль новым способом.
- Если вы пользователь: сайт, который после «Забыли пароль?» присылает **ваш старый пароль**, хранит его в обратимом виде. Не используйте этот пароль больше нигде.

\`\`\`check
Q: Соль лежит в каждой записи открыто. Чем же она тогда мешает злоумышленнику?
A: Готовые таблицы становятся бесполезны, и каждый аккаунт приходится подбирать отдельно. Одним вычислением уже не проверить пароль сразу у тысячи людей.
Q: Зачем время от времени повышать стоимость bcrypt?
A: Компьютеры ускоряются. То, что медленно сегодня, через несколько лет станет дешёвым, а плюс один к стоимости удваивает объём работы.
\`\`\``,
  },
  'symmetric-vs-asymmetric': {
    uz: `## Kalit yetkazish muammosi

Simmetrik shifrda ikki odamga bitta kalit kerak. Uch kishi bir-biri bilan alohida yozishsa, 3 ta kalit yetadi. 100 kishiga esa 100 × 99 / 2 = **4950 ta** kalit kerak, har birini avval xavfsiz yetkazish ham lozim. Asimmetrik usulda har kimga bitta juftlik yetadi: 100 ta juftlik, ochiq kalitlarni esa yashirish shart emas.

Unda nega hamma narsani asimmetrik usulda shifrlamaymiz?

| | Simmetrik (AES-256) | Asimmetrik (RSA-2048) |
|---|---|---|
| Kalit | 256 bit | 2048 bit |
| Tezlik | Sekundiga gigabaytlar | Ming martalab sekin |
| Bir martada | Istalgan hajm | 190 bayt (OAEP, SHA-256 bilan) |
| Qoʻllanishi | Disk, fayl, trafik | Kalit almashish, imzo |

Kalit uzunliklarini toʻgʻridan-toʻgʻri solishtirib boʻlmaydi: AES-256 kaliti qisqaroq, lekin RSA-2048 dan ancha mustahkam.

## Gibrid shifrlash qadamma-qadam

Ali Lolaga 2 GB video yubormoqchi. Yechim ikkala usulni birlashtiradi:

\`\`\`flow
title: Katta faylni ikki kalit turi bilan yuborish
actors: Ali, Kuzatuvchi, Lola
3->1: Lolaning ochiq kaliti | Uni hamma koʻrishi mumkin. U faqat shifrlashga yaraydi.
1->1: Tasodifiy AES kaliti | Ali faqat shu fayl uchun bir martalik 256 bitli kalit yaratadi.
1=>1: Faylni AES bilan shifrlash | 2 GB tez simmetrik kalit bilan shifrlanadi.
1=>3: AES kaliti, RSA bilan shifrlangan | Atigi 32 baytli kalit Lolaning ochiq kaliti bilan oʻraladi va fayl bilan birga ketadi.
2x>2: Ushlab oldi, ocholmadi | Kuzatuvchi ikkala boʻlakni ham koʻradi, lekin unda shaxsiy kalit yoʻq.
3=>3: Shaxsiy kalit, keyin AES | Lola avval AES kalitini, keyin u bilan faylni ochadi.
\`\`\`

## HTTPS da bugun qanday

Zamonaviy **TLS 1.3** bir qadam oldinga ketgan: session kalit tarmoqdan umuman oʻtmaydi. Ikki tomon bir-biriga vaqtinchalik ochiq kalitlarni yuboradi va har biri oʻzida **bir xil** umumiy kalitni hisoblab chiqaradi (ECDHE). Sertifikatdagi kalit esa faqat serverning haqiqiyligini imzo bilan tasdiqlaydi. Ulanish maʼlumoti (misol):

\`\`\`
Protocol:     TLSv1.3
Cipher:       TLS_AES_256_GCM_SHA384
Key exchange: X25519
Certificate:  ECDSA P-256
\`\`\`

- \`X25519\` - vaqtinchalik kalitlar bilan umumiy kalitni kelishish (asimmetrik qism).
- \`ECDSA P-256\` - server oʻzini imzo bilan isbotlaydi (asimmetrik qism).
- \`AES_256_GCM\` - sahifa, parol va rasmlar shu bilan shifrlanadi (simmetrik qism).

Chrome brauzerida F12 → Security (yangi versiyalarda Privacy and security) boʻlimini ochsangiz, istalgan sayt uchun shu maʼlumotni koʻrasiz. U yerda \`X25519MLKEM768\` chiqsa, bu oʻsha usulning kvant kompyuterlariga chidamli qilib kuchaytirilgan turi.

## Kalit oʻgʻirlansa nima boʻladi

> **Haqiqiy voqea.** 2014-yil aprelda OpenSSL kutubxonasida Heartbleed zaifligi (CVE-2014-0160) eʼlon qilindi. U server xotirasidan boʻlaklarni, jumladan shaxsiy kalitni oʻqishga imkon berardi. Minglab saytlar sertifikat va kalitlarini almashtirishga majbur boʻldi.

Vaqtinchalik kalitlar shu yerda foyda beradi: shaxsiy kalit keyin oʻgʻirlansa ham, **avval** yozib olingan trafik ochilmaydi. Bu xususiyat *forward secrecy* deyiladi.

Yana bir xavf: hujumchi Lolaning ochiq kaliti oʻrniga **oʻzinikini** berib yuborishi mumkin. Kalit chindan kimniki ekanini sertifikat tasdiqlaydi, u keyingi dars mavzusi.

## Shifrlashni koʻzingiz bilan koʻring

Harflar shifrga aylanadi, kalit esa ularni qaytaradi. Oxirida ochiq va yopiq kalit qanday ishlashini kuzating.

\`\`\`lab
cipher
\`\`\`

\`\`\`check
Q: Lola shaxsiy kalitini yoʻqotdi, nusxasi ham yoʻq. Ali yuborgan faylni ochsa boʻladimi?
A: Yoʻq. AES kaliti faqat oʻsha shaxsiy kalit bilan ochiladi. Lola yangi juftlik yaratadi, Ali faylni qayta shifrlab yuboradi.
Q: Hamkasbingiz arxivni parol bilan shifrladi va parolni oʻsha xatning oʻziga yozdi. Nima notoʻgʻri?
A: Kalit va shifrlangan maʼlumot bitta yoʻldan ketdi. Xatni oʻqigan odam ikkalasini ham oladi. Parolni boshqa kanal orqali, masalan telefonda aytish kerak.
\`\`\`
`,
    ru: `## Проблема доставки ключа

Для симметричного шифра двум людям нужен один общий ключ. Если трое переписываются попарно, хватит 3 ключей. А для 100 человек нужно 100 × 99 / 2 = **4950 ключей**, и каждый надо сначала безопасно передать. При асимметричном способе каждому достаточно одной пары: всего 100 пар, причём открытые ключи скрывать незачем.

Почему тогда не шифровать асимметрично вообще всё?

| | Симметричное (AES-256) | Асимметричное (RSA-2048) |
|---|---|---|
| Ключ | 256 бит | 2048 бит |
| Скорость | Гигабайты в секунду | Медленнее в тысячи раз |
| За один раз | Любой объём | 190 байт (с OAEP и SHA-256) |
| Где применяют | Диски, файлы, трафик | Обмен ключами, подпись |

Длину ключей нельзя сравнивать напрямую: ключ AES-256 короче, но он намного прочнее RSA-2048.

## Гибридное шифрование по шагам

Али хочет отправить Лоле видео на 2 ГБ. Решение объединяет оба способа:

\`\`\`flow
title: Большой файл и два вида ключей
actors: Али, Наблюдатель, Лола
3->1: Открытый ключ Лолы | Его может видеть кто угодно. Он годится только для шифрования.
1->1: Случайный ключ AES | Али создаёт одноразовый ключ на 256 бит только для этого файла.
1=>1: Шифрование файла с AES | 2 ГБ шифруются быстрым симметричным ключом.
1=>3: Ключ AES, зашифрованный RSA | Ключ размером всего 32 байта «завёрнут» в открытый ключ Лолы и уходит вместе с файлом.
2x>2: Перехватил, но не открыл | Наблюдатель видит обе части, но закрытого ключа у него нет.
3=>3: Закрытый ключ, затем AES | Лола сначала открывает ключ AES, а потом им - файл.
\`\`\`

## Как это устроено в HTTPS сегодня

Современный **TLS 1.3** шагнул дальше: сессионный ключ вообще не передаётся по сети. Стороны обмениваются временными открытыми ключами, и каждая сама вычисляет **одинаковый** общий ключ (ECDHE). А ключ из сертификата лишь подтверждает подписью, что сервер настоящий. Параметры соединения (пример):

\`\`\`
Protocol:     TLSv1.3
Cipher:       TLS_AES_256_GCM_SHA384
Key exchange: X25519
Certificate:  ECDSA P-256
\`\`\`

- \`X25519\` - договориться об общем ключе через временные ключи (асимметричная часть).
- \`ECDSA P-256\` - сервер доказывает подлинность подписью (асимметричная часть).
- \`AES_256_GCM\` - этим шифруются страница, пароль и картинки (симметричная часть).

Откройте в Chrome F12 → Security (в новых версиях Privacy and security), и увидите те же данные для любого сайта. Если там написано \`X25519MLKEM768\`, это тот же способ, усиленный против квантовых компьютеров.

## Что будет, если ключ украдут

> **Реальный случай.** В апреле 2014 года в библиотеке OpenSSL раскрыли уязвимость Heartbleed (CVE-2014-0160). Через неё можно было читать куски памяти сервера, в том числе закрытый ключ. Тысячам сайтов пришлось менять сертификаты и ключи.

Здесь и выручают временные ключи: даже если закрытый ключ украдут потом, трафик, записанный **раньше**, не расшифровать. Это свойство называют *forward secrecy* (прямая секретность).

Есть и другая опасность: вместо открытого ключа Лолы злоумышленник может подсунуть **свой**. Чей это ключ на самом деле, подтверждает сертификат, о нём следующий урок.

## Шифрование своими глазами

Буквы превращаются в шифр, а ключ возвращает их обратно. В конце посмотрите, как работают открытый и закрытый ключи.

\`\`\`lab
cipher
\`\`\`

\`\`\`check
Q: Лола потеряла закрытый ключ, копии нет. Можно ли открыть файл от Али?
A: Нет. Ключ AES открывается только тем закрытым ключом. Лола создаст новую пару, а Али зашифрует и отправит файл заново.
Q: Коллега зашифровал архив паролем и написал пароль в том же письме. Что не так?
A: Ключ и зашифрованные данные ушли одним путём. Кто прочитал письмо, получил и то, и другое. Пароль передают по другому каналу, например по телефону.
\`\`\`
`,
  },
  'digital-signatures-and-pki': {
    uz: `## Imzo qanday qoʻyiladi va tekshiriladi

Imzo butun hujjatga emas, uning **hashiga** qoʻyiladi. Shuning uchun 1 GB fayl ham, bir satr matn ham bir xil uzunlikdagi imzo oladi.

\`\`\`flow
title: Ali shartnomani imzolaydi, Lola tekshiradi
actors: Ali, Hujumchi, Lola
1->1: Shartnomaning SHA-256 hashi | Hujjatning qisqa izi olinadi.
1=>1: Hashni shaxsiy kalit bilan imzolash | Bu ishni faqat Ali qila oladi, chunki kalit faqat unda.
1->3: Shartnoma va imzo | Hujjat ochiq matnda ketadi. Imzo uni yashirmaydi.
3=>3: Ochiq kalit bilan tekshirish | Lola hashni oʻzi hisoblaydi va imzo unga mosligini tekshiradi. Mos: hujjat Alidan va oʻzgarmagan.
2x>3: Summa oʻzgartirilgan, imzo eski | Hujumchi matnni oʻzgartirdi, lekin yangi imzo yarata olmaydi.
3=>3: Imzo mos kelmadi | Yangi hash boshqa, demak hujjat rad etiladi.
\`\`\`

## Terminalda sinab koʻring

\`\`\`bash
$ openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out private.pem
$ openssl pkey -in private.pem -pubout -out public.pem
$ openssl dgst -sha256 -sign private.pem -out shartnoma.sig shartnoma.txt
$ openssl dgst -sha256 -verify public.pem -signature shartnoma.sig shartnoma.txt
Verified OK
\`\`\`

Endi \`shartnoma.txt\` dagi 5 000 000 ni 9 000 000 ga oʻzgartirib, oxirgi buyruqni takrorlang. Javob: \`Verification failure\`. \`public.pem\` ni hammaga bering, \`private.pem\` ni hech kimga.

Elektron hujjatlarga imzo qoʻyadigan **E-IMZO** kaliti ham shu tamoyilda ishlaydi. Kalit fayli va uning paroli birga sizning imzongiz demakdir. Uni Telegram orqali yubormang va umumiy kompyuterda qoldirmang: boshqa odam sizning nomingizdan hujjat imzolay oladi.

## Sertifikat va ishonch zanjiri

Sayt sertifikatini ham oʻqish mumkin (misol):

\`\`\`
subject=CN=maktab.example.com
issuer=O=Example Trust, CN=Example Intermediate CA
notBefore=Dec 17 06:36:04 2026 GMT
notAfter=Mar 17 06:36:04 2027 GMT
X509v3 Subject Alternative Name:
    DNS:maktab.example.com, DNS:www.maktab.example.com
\`\`\`

\`Subject Alternative Name\` - sertifikat qaysi nomlar uchun yaroqli. Brauzer aynan shu roʻyxatni manzil satri bilan solishtiradi. \`issuer\` - kim imzolagan, \`notAfter\` - qachongacha amal qiladi.

\`\`\`stack
title: Brauzer kimga ishonadi
Ildiz CA | Tizim yoki brauzer ichida oldindan turadi | Oʻzini oʻzi imzolagan. Shaxsiy kaliti internetdan uzilgan qurilmada saqlanadi va kam ishlatiladi.
Oraliq CA | Ildiz CA imzolagan | Kundalik sertifikatlarni shu beradi. Muammo chiqsa, ildizga tegmasdan faqat uni bekor qilish mumkin.
Sayt sertifikati | Oraliq CA imzolagan | Domen va ochiq kalitni bogʻlaydi. Muddati qisqa, shuning uchun avtomatik yangilab turiladi.
\`\`\`

## Zanjir uzilganda

> **Haqiqiy voqea.** 2011-yilda Gollandiyaning DigiNotar markaziga kirgan hujumchilar google.com uchun soxta sertifikat chiqardi. U Erondagi foydalanuvchilarning trafigini oʻqish uchun ishlatildi. Brauzerlar DigiNotar ni ishonchli roʻyxatdan olib tashladi va kompaniya bir necha hafta ichida bankrot boʻldi.

Shundan keyin sertifikatlar ochiq jurnallarga yoziladigan boʻldi (*Certificate Transparency*), shuning uchun soxtasini tezroq topish mumkin.

Muhim: qulf belgisi **sayt egasi halol** degani emas. U faqat «siz aynan shu domen bilan shifrlangan aloqadasiz» deydi. Firibgar ham oʻz domeniga bepul sertifikat oladi.

\`\`\`check
Q: kirish-tasdiq.example.net saytida qulf bor va sertifikat haqiqiy. Bu bank sahifasi ekanini isbotlaydimi?
A: Yoʻq. Sertifikat faqat example.net domeni bilan ulanganingizni tasdiqlaydi. Sahifa kimniki ekanini domen nomining oʻzidan tekshirasiz.
Q: Buxgalter direktorning E-IMZO kaliti va parolini oʻzida saqlaydi. Xavfi nimada?
A: Imzo direktorniki boʻlib chiqadi, aslida kim imzolaganini ajratib boʻlmaydi. Har kim oʻz kaliti va oʻz vakolati bilan ishlashi kerak.
\`\`\``,
    ru: `## Как ставят и проверяют подпись

Подписывают не весь документ, а его **хеш**. Поэтому и файл на 1 ГБ, и одна строка текста получают подпись одинаковой длины.

\`\`\`flow
title: Али подписывает договор, Лола проверяет
actors: Али, Злоумышленник, Лола
1->1: Хеш SHA-256 договора | Получаем короткий отпечаток документа.
1=>1: Подпись хеша закрытым ключом | Это может сделать только Али, потому что ключ есть только у него.
1->3: Договор и подпись | Документ идёт открытым текстом. Подпись его не скрывает.
3=>3: Проверка открытым ключом | Лола сама считает хеш и проверяет, подходит ли к нему подпись. Подходит: документ от Али и не изменён.
2x>3: Сумма изменена, подпись старая | Злоумышленник поправил текст, но создать новую подпись не может.
3=>3: Подпись не сошлась | Хеш теперь другой, значит, документ отклоняют.
\`\`\`

## Попробуйте в терминале

\`\`\`bash
$ openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out private.pem
$ openssl pkey -in private.pem -pubout -out public.pem
$ openssl dgst -sha256 -sign private.pem -out shartnoma.sig shartnoma.txt
$ openssl dgst -sha256 -verify public.pem -signature shartnoma.sig shartnoma.txt
Verified OK
\`\`\`

Теперь замените в \`shartnoma.txt\` 5 000 000 на 9 000 000 и повторите последнюю команду. Ответ: \`Verification failure\`. Файл \`public.pem\` давайте всем, \`private.pem\` - никому.

Ключ **E-IMZO**, которым подписывают электронные документы, работает по тому же принципу. Файл ключа вместе с паролем - это и есть ваша подпись. Не пересылайте его в Telegram и не оставляйте на общем компьютере: другой человек сможет подписывать документы от вашего имени.

## Сертификат и цепочка доверия

Сертификат сайта тоже можно прочитать (пример):

\`\`\`
subject=CN=maktab.example.com
issuer=O=Example Trust, CN=Example Intermediate CA
notBefore=Dec 17 06:36:04 2026 GMT
notAfter=Mar 17 06:36:04 2027 GMT
X509v3 Subject Alternative Name:
    DNS:maktab.example.com, DNS:www.maktab.example.com
\`\`\`

\`Subject Alternative Name\` - для каких имён действует сертификат. Именно этот список браузер сравнивает с адресной строкой. \`issuer\` - кто подписал, \`notAfter\` - до какого срока действует.

\`\`\`stack
title: Кому доверяет браузер
Корневой CA | Заранее встроен в систему или браузер | Подписал сам себя. Его закрытый ключ хранят на устройстве без интернета и используют редко.
Промежуточный CA | Подписан корневым CA | Он и выдаёт повседневные сертификаты. При проблеме можно отозвать только его, не трогая корень.
Сертификат сайта | Подписан промежуточным CA | Связывает домен и открытый ключ. Срок короткий, поэтому обновляют его автоматически.
\`\`\`

## Когда цепочка рвётся

> **Реальный случай.** В 2011 году злоумышленники взломали голландский центр DigiNotar и выпустили поддельный сертификат для google.com. Его использовали, чтобы читать трафик пользователей в Иране. Браузеры исключили DigiNotar из списка доверенных, и через несколько недель компания обанкротилась.

После этого сертификаты стали записывать в открытые журналы (*Certificate Transparency*), и подделку теперь можно обнаружить быстрее.

Важно: замок в браузере **не означает, что владелец сайта честен**. Он говорит лишь одно: «у вас зашифрованное соединение именно с этим доменом». Мошенник тоже бесплатно получит сертификат для своего домена.

\`\`\`check
Q: На сайте kirish-tasdiq.example.net есть замок, сертификат настоящий. Доказывает ли это, что страница принадлежит банку?
A: Нет. Сертификат подтверждает только соединение с доменом example.net. Чья это страница, проверяют по самому имени домена.
Q: Бухгалтер хранит у себя ключ E-IMZO директора и пароль к нему. В чём риск?
A: Подпись будет от имени директора, и уже не отличить, кто подписал на самом деле. Каждый должен работать со своим ключом и своими полномочиями.
\`\`\``,
  },
};
