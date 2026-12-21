/** In-depth lesson text for the phishing-awareness and privacy-data domains. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'read-the-message': {
    uz: `## Bitta SMS ortidagi zanjir

«Kartangiz bloklandi» degan xabar hujumning birinchi qadami, xolos. Firibgar parol bilan cheklanmaydi: u haqiqiy saytga siz bilan **bir vaqtda** kiradi.

\`\`\`flow
title: Soxta sahifa SMS kodni qanday oladi
actors: Firibgar, Siz, Soxta sahifa, Haqiqiy bank
1x>2: SMS: kartangiz bloklandi | Xabar minglab raqamga ketadi. Kimdir albatta shoshib bosadi.
2->3: Login va parol | Sahifa bank saytiga juda oʻxshaydi, faqat manzili boshqa.
3x>1: Login va parol | Maʼlumot bir soniyada firibgarga yetadi.
1x>4: Oʻsha login bilan kirish | Firibgar haqiqiy bank saytida parolingizni kiritadi.
4->2: SMS kod: 48 21 07 | Bank odatdagidek ishlaydi va kodni sizga yuboradi.
2->3: Kodni ham kiritdingiz | Soxta sahifa «tasdiqlash uchun kodni yozing» deydi.
1x>4: Kod bilan pul oʻtkazmasi | Kod bir necha daqiqa amal qiladi, firibgarga shu yetadi.
\`\`\`

Zanjirni uch joyda uzish mumkin: havolani bosmaslik, manzilni oʻqish, kodni yozmaslik. SMS matnida koʻpincha kod **nima uchun** kelgani ham yoziladi, uni oxirigacha oʻqing.

## Xat sarlavhasini oʻqish

Gmailda xatni oching, ⋮ → «Show original» ni tanlang. Shubhali xatning asosiy satrlari (misol):

\`\`\`
From: "Xavfsizlik xizmati" <support@bank-tekshiruv.example.net>
Reply-To: yordam.bank@example.org
Return-Path: <bounce@mailer.example.org>
Authentication-Results: mx.example.com;
  spf=pass smtp.mailfrom=mailer.example.org;
  dkim=none;
  dmarc=fail header.from=bank-tekshiruv.example.net
\`\`\`

- \`From\` - qoʻshtirnoqdagi ismni yuboruvchi oʻzi yozadi. Manzilga qarang.
- \`Reply-To\` - javobingiz umuman boshqa domenga ketadi.
- \`spf=pass\` - server **oʻz** domeni (\`mailer.example.org\`) nomidan yuborishga haqli. Bu xat halol degani emas.
- \`dmarc=fail\` - \`From\` dagi domen tekshiruvdan oʻtgan domenga mos emas.

Firibgar oʻz domenini toʻgʻri sozlasa, uchalasi ham \`pass\` boʻladi. Shuning uchun \`fail\` yomon belgi, \`pass\` esa kafolat emas.

## Telegram va SMS dagi tanish ssenariylar

| Xabar | Asl maqsad | Nima qilasiz |
|---|---|---|
| «Posilkangiz keldi, manzilni tasdiqlang» | Karta raqami va kod | Buyurtma raqamini pochta yoki doʻkon ilovasida tekshiring |
| «Jiyanim tanlovda, ovoz bering» | Telegram kirish kodingiz | Tanishingizga qoʻngʻiroq qiling, kod kiritmang |
| «Sizga toʻlov tushdi, kartani kiriting» | Karta maʼlumoti va muddati | Pul olish uchun SMS kod kerak emas |

Endi oʻzingiz tekshirib koʻring: xatlardagi shubhali joylarni belgilang.

\`\`\`lab
phishing
\`\`\`

## Tajribali odam ham adashadi

> **Haqiqiy voqea.** 2016-yil martda AQShdagi saylov shtabi rahbari Jon Podesta «parolingiz boshqa odamda» degan soxta Google xatini oldi. Tugma ortida qisqartirilgan havola yashiringan edi. Pochtaga begonalar kirdi va minglab xat keyinchalik internetda eʼlon qilindi.

Qoida oddiy: xabar haq boʻlishi mumkin, lekin **uning ichidagi tugma** orqali harakat qilmang. Ilovani oʻzingiz oching.

\`\`\`check
Q: Xat sarlavhasida spf, dkim va dmarc uchalasi ham pass. Xatga ishonsa boʻladimi?
A: Hali yoʻq. Bu faqat xat oʻsha domendan kelganini bildiradi. Domenning oʻzi firibgarniki boʻlishi mumkin, shuning uchun nomini harfma-harf oʻqing.
Q: Parolni soxta sahifaga yozib qoʻydingiz, lekin SMS kodni kiritmadingiz. Endi nima qilasiz?
A: Darhol haqiqiy sayt yoki ilovani oʻzingiz ochib parolni almashtiring, faol seanslarni yoping. Shu parol boshqa joyda ham boʻlsa, u yerda ham almashtiring.
\`\`\``,
    ru: `## Цепочка за одной SMS

Сообщение «Ваша карта заблокирована» - только первый шаг. Мошеннику мало пароля: он входит на настоящий сайт **одновременно** с вами.

\`\`\`flow
title: Как поддельная страница получает SMS-код
actors: Мошенник, Вы, Фальшивая страница, Настоящий банк
1x>2: SMS: ваша карта заблокирована | Сообщение уходит на тысячи номеров. Кто-нибудь обязательно нажмёт второпях.
2->3: Логин и пароль | Страница очень похожа на сайт банка, отличается только адрес.
3x>1: Логин и пароль | Через секунду данные уже у мошенника.
1x>4: Вход с этим логином | Мошенник вводит ваш пароль на настоящем сайте банка.
4->2: SMS-код: 48 21 07 | Банк работает как обычно и присылает код вам.
2->3: Вы ввели и код | Фальшивая страница просит «ввести код для подтверждения».
1x>4: Перевод денег с этим кодом | Код действует несколько минут, мошеннику этого хватает.
\`\`\`

Цепочку можно разорвать в трёх местах: не нажать на ссылку, прочитать адрес, не вводить код. В SMS часто написано, **для чего** пришёл код, поэтому дочитывайте её до конца.

## Читаем заголовки письма

В Gmail откройте письмо и выберите ⋮ → «Показать оригинал». Главные строки подозрительного письма (пример):

\`\`\`
From: "Служба безопасности" <support@bank-tekshiruv.example.net>
Reply-To: yordam.bank@example.org
Return-Path: <bounce@mailer.example.org>
Authentication-Results: mx.example.com;
  spf=pass smtp.mailfrom=mailer.example.org;
  dkim=none;
  dmarc=fail header.from=bank-tekshiruv.example.net
\`\`\`

- \`From\` - имя в кавычках отправитель пишет сам. Смотрите на адрес.
- \`Reply-To\` - ваш ответ уйдёт на совсем другой домен.
- \`spf=pass\` - сервер имеет право отправлять от имени **своего** домена (\`mailer.example.org\`). Это не значит, что письмо честное.
- \`dmarc=fail\` - домен из \`From\` не совпадает с тем, который прошёл проверку.

Если мошенник правильно настроит собственный домен, везде будет \`pass\`. Поэтому \`fail\` - плохой знак, а \`pass\` - не гарантия.

## Знакомые сценарии в Telegram и SMS

| Сообщение | Настоящая цель | Что делать |
|---|---|---|
| «Посылка прибыла, подтвердите адрес» | Номер карты и код | Проверить номер заказа в приложении почты или магазина |
| «Племянница участвует в конкурсе, проголосуйте» | Код входа в ваш Telegram | Позвонить знакомому, код не вводить |
| «Вам поступила выплата, введите карту» | Данные карты и срок действия | Помнить: чтобы получить деньги, SMS-код не нужен |

Теперь попробуйте сами: отметьте подозрительные места в письмах.

\`\`\`lab
phishing
\`\`\`

## Ошибаются и опытные люди

> **Реальный случай.** В марте 2016 года глава предвыборного штаба в США Джон Подеста получил поддельное письмо от Google: «ваш пароль у постороннего». За кнопкой пряталась сокращённая ссылка. В почту вошли чужие, и позже тысячи писем опубликовали в интернете.

Правило простое: сообщение может оказаться правдой, но не действуйте через **кнопку внутри него**. Откройте приложение сами.

\`\`\`check
Q: В заголовках письма spf, dkim и dmarc - все три pass. Можно ли доверять письму?
A: Пока нет. Это значит лишь, что письмо действительно пришло с этого домена. Сам домен может принадлежать мошеннику, поэтому прочитайте его имя по буквам.
Q: Вы ввели пароль на фальшивой странице, но SMS-код не ввели. Что теперь?
A: Сразу самостоятельно откройте настоящий сайт или приложение, смените пароль и завершите активные сеансы. Если такой пароль есть где-то ещё, смените и там.
\`\`\``,
  },
  'social-engineering-tactics': {
    uz: `## Bitta qoʻngʻiroq qanday boradi

\`\`\`flow
title: «Bank xizmati» qoʻngʻirogʻi va uni toʻxtatish
actors: Firibgar, Siz, Haqiqiy bank
1x>2: Ismingizni aytib salomlashadi | Ism va raqam sizib chiqqan bazadan olingan. Bu ishonch uygʻotish uchun.
1x>2: Hozir pulingizni yechishyapti! | Qoʻrquv paydo boʻladi. Maqsad sizni oʻylashga qoʻymaslik.
1x>2: Bekor qilish uchun kodni ayting | Aslida kod pul oʻtkazmasini tasdiqlaydi.
2=>2: Suhbatni tugatish | Xushmuomala boʻlish shart emas. Goʻshakni qoʻyish sizning huquqingiz.
2=>3: Karta orqasidagi raqamga qoʻngʻiroq | Raqamni oʻzingiz tanlaysiz, qoʻngʻiroq qilgan odam aytgan raqamni emas.
3=>2: Kartada hech qanday muammo yoʻq | Hujum tugadi, pul joyida.
\`\`\`

Ekranda chiqqan raqam dalil emas: qoʻngʻiroq qiluvchi uni **soxtalashtirishi** mumkin. Pasport raqamingizni yoki oxirgi xaridingizni bilishi ham dalil emas, bunday maʼlumotlar sizib chiqqan bazalarda uchraydi.

## Firibgar bosadigan tugmalar

Ssenariylar har xil, bosiladigan his-tuygʻular esa bir xil:

| Tugma | Qanday eshitiladi | Toʻxtatadigan javob |
|---|---|---|
| Obroʻ | «Tergovchiman, bu maxfiy ish» | «Ismingiz va boʻlimingizni ayting, oʻzim qoʻngʻiroq qilaman» |
| Shoshilinch | «5 daqiqangiz bor» | «Shoshilinch boʻlsa, filialga boraman» |
| Achinish | «Men Dilnozaman, telefonim buzildi, qarz berib tur» | Eski raqamiga qoʻngʻiroq, ovozini eshitish |
| Ochkoʻzlik | «Siz yutdingiz, faqat komissiya toʻlang» | Yutuq uchun oldindan pul toʻlanmaydi |
| Yordam berish istagi | «Eshikni ushlab turing, qoʻlim band» | «Qabulxonaga birga boramiz» |

Bitta umumiy belgi bor: sizdan buni **sir saqlashni** yoki «goʻshakni qoʻymaslikni» soʻrashadi. Halol xodim buni soʻramaydi.

## Ovoz va profil ham soxta boʻlishi mumkin

Doʻstingizning Telegram hisobi oʻgʻirlansa, xabar haqiqiy profildan va eski yozishmalar davomida keladi. Ovozni sunʼiy intellekt yordamida taqlid qilish ham mumkin. Himoya texnik emas, kelishuv:

- Oilada **maxfiy soʻz** tanlang. Pul soʻralganda uni soʻrang.
- Pul haqidagi iltimosni doim boshqa kanal orqali tekshiring: Telegramda yozsa, telefon qiling.
- Ishda qoida qiling: hisob raqami oʻzgarsa, hamkorga shartnomadagi raqam orqali qoʻngʻiroq qilinadi, katta toʻlovni ikki kishi tasdiqlaydi.

> **Haqiqiy voqea.** 2020-yil 15-iyulda hujumchilar Twitter xodimlariga telefon qilib, ularni aldash yoʻli bilan ichki boshqaruv vositalariga kirdi. 130 ta hisob nishonga olindi, mashhur odamlar nomidan kriptovalyuta firibgarligi eʼlon qilindi. Tizim buzilmagan, odamlar ishontirilgan edi.

## Oʻzingizni tekshiring

- Kim qoʻngʻiroq qilganini emas, **nima soʻrayotganini** baholang.
- Aldangan odamni ayblamang. Uyalgan xodim xatosini yashiradi, vaqt esa firibgar foydasiga ishlaydi.

## Oʻzingiz qaror qiling

Qoʻngʻiroq va xabarlarda bosim qanday seziladi? Har vaziyatda xavfsiz yoʻlni tanlang va qoʻllanilgan usulni nomlang.

\`\`\`lab
social
\`\`\`

\`\`\`check
Q: «IT boʻlim» qoʻngʻiroq qilib, kompyuteringizga masofaviy kirish dasturini oʻrnatishni soʻradi. Ichki raqamdan chiqyapti. Nima qilasiz?
A: Raqam soxta boʻlishi mumkin. Suhbatni tugatib, IT boʻlimga oʻzingiz bilgan raqam orqali qoʻngʻiroq qilasiz va bunday soʻrov boʻlgan-boʻlmaganini soʻraysiz.
Q: Firibgarga kodni aytib qoʻydingiz va buni darhol angladingiz. Birinchi uch ish nima?
A: Bankka rasmiy raqam orqali qoʻngʻiroq qilib kartani bloklash, ilovadagi parolni almashtirish, qoʻngʻiroq vaqti va raqamini yozib qoʻyib rasmiy murojaat qilish.
\`\`\`
`,
    ru: `## Как проходит один звонок

\`\`\`flow
title: Звонок из «службы банка» и как его остановить
actors: Мошенник, Вы, Настоящий банк
1x>2: Здоровается по имени | Имя и номер взяты из утёкшей базы. Это нужно, чтобы вызвать доверие.
1x>2: У вас прямо сейчас снимают деньги! | Появляется страх. Цель - не дать вам подумать.
1x>2: Назовите код для отмены | На самом деле этот код подтверждает перевод.
2=>2: Завершить разговор | Быть вежливым не обязательно. Положить трубку - ваше право.
2=>3: Звонок по номеру на обороте карты | Номер выбираете вы, а не тот, кто вам позвонил.
3=>2: С картой всё в порядке | Атака закончилась, деньги на месте.
\`\`\`

Номер на экране ничего не доказывает: звонящий может его **подделать**. То, что он знает номер вашего паспорта или последнюю покупку, тоже не доказательство: такие данные встречаются в утёкших базах.

## Кнопки, на которые жмёт мошенник

Сценарии разные, а чувства, на которые давят, одни и те же:

| Кнопка | Как это звучит | Ответ, который останавливает |
|---|---|---|
| Авторитет | «Я следователь, дело секретное» | «Назовите имя и отдел, я перезвоню сам» |
| Срочность | «У вас 5 минут» | «Раз срочно, я приду в отделение» |
| Жалость | «Это Дильноза, телефон сломался, одолжи денег» | Позвонить на старый номер и услышать голос |
| Жадность | «Вы выиграли, оплатите только комиссию» | За выигрыш не платят вперёд |
| Желание помочь | «Придержите дверь, руки заняты» | «Давайте вместе дойдём до ресепшена» |

Есть один общий признак: вас просят **никому не говорить** или «не класть трубку». Честный сотрудник о таком не попросит.

## Голос и профиль тоже подделывают

Если у друга украли Telegram, сообщение придёт с настоящего профиля, прямо в вашу старую переписку. Голос можно сымитировать с помощью ИИ. Защита здесь не техническая, а договорённость:

- Выберите в семье **секретное слово**. Когда просят денег, спросите его.
- Просьбу о деньгах всегда проверяйте по другому каналу: написали в Telegram - позвоните.
- На работе введите правило: если у партнёра сменился счёт, звоните по номеру из договора, а крупный платёж подтверждают двое.

> **Реальный случай.** 15 июля 2020 года злоумышленники звонили сотрудникам Twitter, обманули их и получили доступ к внутренним инструментам. Целью стали 130 аккаунтов, от имени известных людей опубликовали криптовалютную аферу. Систему не взламывали, людей уговорили.

## Проверьте себя

- Оценивайте не то, кто звонит, а **что он просит**.
- Не ругайте того, кого обманули. Если сотруднику стыдно, он скроет ошибку, а время работает на мошенника.

## Решите сами

Как давление ощущается в звонке и переписке? В каждой ситуации выберите безопасный ход и назовите приём.

\`\`\`lab
social
\`\`\`

\`\`\`check
Q: Звонят из «IT-отдела» и просят установить программу удалённого доступа. На экране внутренний номер. Что делать?
A: Номер могли подделать. Завершите разговор, сами позвоните в IT по известному вам номеру и спросите, был ли такой запрос.
Q: Вы назвали мошеннику код и сразу это поняли. Какие три действия первые?
A: Позвонить в банк по официальному номеру и заблокировать карту, сменить пароль в приложении, записать время и номер звонка и подать официальное обращение.
\`\`\`
`,
  },
  'links-and-attachments': {
    uz: `## Manzilni boʻlaklarga ajratamiz

Mana bitta aldamchi havola va uning qismlari:

\`\`\`
https://bank.example.com@kirish.example.net:8443/login?next=bank.example.com
\`\`\`

| Boʻlak | Nomi | Nimani bildiradi |
|---|---|---|
| \`https://\` | Protokol | Aloqa shifrlangan. Sayt halol degani emas |
| \`bank.example.com@\` | Foydalanuvchi nomi | \`@\` gacha boʻlgan hamma narsa sayt manzili **emas** |
| \`kirish.example.net\` | Host | Haqiqiy manzil. Egasi \`example.net\` |
| \`:8443\` | Port | Oddiy saytlarda kam uchraydi |
| \`/login\` | Yoʻl | Istalgan soʻzni yozish mumkin |
| \`?next=…\` | Parametr | Bank nomi bu yerda shunchaki matn |

Tez usul: \`https://\` dan keyingi birinchi \`/\` ni toping, undan chapga qarab oʻqing. \`@\` boʻlsa, undan oʻngdagisi muhim. Istisno: \`com.uz\` yoki \`co.uk\` kabi zonalarda egasini bilish uchun **uch** boʻlak oʻqiladi (\`dokon.com.uz\`).

## Koʻz ilgʻamaydigan harflar

\`bаnk.example.com\` va \`bank.example.com\` bir xil koʻrinadi, lekin birinchisida \`а\` kirillcha. Kompyuter uchun bu butunlay boshqa nom:

\`\`\`
bаnk.example.com  →  xn--bnk-6cd.example.com
\`\`\`

Manzilda \`xn--\` ni koʻrsangiz, toʻxtang: ichida lotin boʻlmagan harflar bor. \`rn\` bilan \`m\`, \`l\` bilan \`1\` ham osongina adashtiriladi. Parol menejeri bunday tuzoqqa tushmaydi, chunki u domenni harfma-harf solishtiradi.

Laboratoriyada xatlardagi shubhali havola va fayllarni toping.

\`\`\`lab
phishing
\`\`\`

## Fayl oʻzini kim deb koʻrsatyapti

Windows odatda maʼlum kengaytmalarni yashiradi, \`taklifnoma.pdf.exe\` esa \`taklifnoma.pdf\` boʻlib koʻrinadi. Explorer sozlamasida «File name extensions» ni yoqing. Faylning haqiqiy turini esa birinchi baytlari aytadi:

\`\`\`bash
$ xxd -l 16 hisob.pdf
00000000: 4d5a 9000 0300 0000 0400 0000 ffff 0000  MZ..............
$ xxd -l 8 ariza.pdf
00000000: 2550 4446 2d31 2e37                      %PDF-1.7
\`\`\`

\`MZ\` - Windows dasturi, nomi nima boʻlishidan qatʼi nazar. Haqiqiy PDF \`%PDF\` bilan boshlanadi. Shubhali faylni ochmang, IT boʻlimga yuboring.

## APK zanjiri va kech qolganda nima qilish

\`\`\`flow
title: «Toʻy taklifnomasi.apk» ochilgandan keyin
actors: Firibgar, Siz, Telefon, Bank
1x>2: Telegramda APK fayl | Xabar koʻpincha oʻgʻirlangan tanish hisobidan keladi.
2->3: Oʻrnatish, SMS ga ruxsat | Taklifnomaga SMS oʻqish nega kerak? Shu savol hujumni toʻxtatadi.
1x>4: Sizning raqamingiz bilan kirish | Firibgar bank ilovasini oʻz telefonida ochadi.
4->3: Tasdiqlash kodi | Kod sizning telefoningizga keladi.
3x>1: Kod yashirincha uzatildi | Zararli dastur SMS ni oʻqib, firibgarga joʻnatadi.
\`\`\`

Oʻrnatib qoʻygan boʻlsangiz: telefonda internetni oʻchiring, **boshqa** telefondan bankka qoʻngʻiroq qilib kartani bloklang, ilovani oʻchiring, parollarni toza qurilmadan almashtiring.

> **Haqiqiy voqea.** 2000-yil may oyida \`LOVE-LETTER-FOR-YOU.TXT.vbs\` fayli millionlab kompyuterni zararladi. Windows \`.vbs\` ni yashirgani uchun odamlar uni oddiy matn deb oʻylagan. Hiyla shu kungacha ishlaydi.

\`\`\`check
Q: Havola https://example.com.tolov.example.org/kirish koʻrinishida. Sayt egasi kim?
A: example.org. Birinchi / belgisidan chapga oʻqiladi. Boshidagi example.com faqat subdomen nomi.
Q: Hamkordan kutilmagan Word fayl keldi va u «makroslarni yoqing» deyapti. Nima qilasiz?
A: Yoqmayman. Makros - hujjat ichidagi dastur. Hamkorga oʻzim bilgan raqam orqali qoʻngʻiroq qilib, faylni yuborgan-yubormaganini soʻrayman.
\`\`\``,
    ru: `## Разбираем адрес на части

Вот одна обманная ссылка и то, из чего она состоит:

\`\`\`
https://bank.example.com@kirish.example.net:8443/login?next=bank.example.com
\`\`\`

| Часть | Название | Что означает |
|---|---|---|
| \`https://\` | Протокол | Соединение зашифровано. Честность сайта это не доказывает |
| \`bank.example.com@\` | Имя пользователя | Всё до знака \`@\` - **не** адрес сайта |
| \`kirish.example.net\` | Хост | Настоящий адрес. Владелец - \`example.net\` |
| \`:8443\` | Порт | На обычных сайтах встречается редко |
| \`/login\` | Путь | Сюда можно вписать любое слово |
| \`?next=…\` | Параметр | Имя банка здесь - просто текст |

Быстрый способ: найдите первый \`/\` после \`https://\` и читайте от него влево. Если есть \`@\`, важно то, что справа от него. Исключение: в зонах вроде \`com.uz\` или \`co.uk\` владельца показывают **три** части (\`dokon.com.uz\`).

## Буквы, которых не замечает глаз

\`bаnk.example.com\` и \`bank.example.com\` выглядят одинаково, но в первом \`а\` - кириллическая. Для компьютера это совсем другое имя:

\`\`\`
bаnk.example.com  →  xn--bnk-6cd.example.com
\`\`\`

Увидели в адресе \`xn--\` - остановитесь: внутри есть нелатинские буквы. Легко спутать и \`rn\` с \`m\`, и \`l\` с \`1\`. Менеджер паролей в такую ловушку не попадёт: он сравнивает домен буква в букву.

Найдите в лаборатории подозрительные ссылки и файлы в письмах.

\`\`\`lab
phishing
\`\`\`

## За кого выдаёт себя файл

Windows по умолчанию скрывает известные расширения, и \`taklifnoma.pdf.exe\` выглядит как \`taklifnoma.pdf\`. Включите в Проводнике показ «Расширения имён файлов». А настоящий тип файла выдают его первые байты:

\`\`\`bash
$ xxd -l 16 hisob.pdf
00000000: 4d5a 9000 0300 0000 0400 0000 ffff 0000  MZ..............
$ xxd -l 8 ariza.pdf
00000000: 2550 4446 2d31 2e37                      %PDF-1.7
\`\`\`

\`MZ\` - это программа для Windows, как бы она ни называлась. Настоящий PDF начинается с \`%PDF\`. Подозрительный файл не открывайте, отправьте в IT-отдел.

## Цепочка с APK и что делать, если поздно

\`\`\`flow
title: Что происходит после «Приглашение.apk»
actors: Мошенник, Вы, Телефон, Банк
1x>2: Файл APK в Telegram | Часто он приходит с украденного аккаунта знакомого.
2->3: Установка и доступ к SMS | Зачем приглашению читать SMS? Этот вопрос останавливает атаку.
1x>4: Вход с вашим номером | Мошенник открывает приложение банка на своём телефоне.
4->3: Код подтверждения | Код приходит на ваш телефон.
3x>1: Код незаметно переслан | Вредоносная программа читает SMS и отправляет мошеннику.
\`\`\`

Если уже установили: отключите на телефоне интернет, с **другого** телефона позвоните в банк и заблокируйте карту, удалите приложение, смените пароли с чистого устройства.

> **Реальный случай.** В мае 2000 года файл \`LOVE-LETTER-FOR-YOU.TXT.vbs\` заразил миллионы компьютеров. Windows скрывала \`.vbs\`, и люди принимали его за обычный текст. Этот приём работает до сих пор.

\`\`\`check
Q: Ссылка выглядит так: https://example.com.tolov.example.org/kirish. Чей это сайт?
A: Домена example.org. Читаем влево от первого знака /. А example.com в начале - просто имя поддомена.
Q: От партнёра пришёл неожиданный файл Word и просит «включить макросы». Что вы сделаете?
A: Не включу. Макрос - это программа внутри документа. Позвоню партнёру по известному мне номеру и спрошу, отправлял ли он файл.
\`\`\``,
  },
  'personal-data-basics': {
    uz: `## Mayda boʻlaklardan toʻliq profil

Har bir maʼlumot alohida zararsiz koʻrinadi. Xavf ular **birlashganda** paydo boʻladi. Oʻylab topilgan Nodira misolida koʻring:

\`\`\`stack
title: Nodira haqida begona odam nimani yigʻa oladi
Telegram profili | Ism, surat, telefon raqami | Raqam hammaga ochiq qoldirilgan. Endi uni boshqa xizmatlarda ham qidirish mumkin.
Ijtimoiy tarmoq | Ish joyi, tugʻilgan kun, bolasining maktabi | Tabrik postidan sana, forma kiygan surat orqali maktab maʼlum boʻladi.
Eʼlonlar sayti | Uy manzili va oilaviy holat | «Koʻchib ketyapmiz, mebel sotiladi» eʼlonida manzil va muddat yozilgan.
Sizib chiqqan baza | Pasport raqami va eski parol | Bir doʻkon bazasi ochilib qolgan. Raqam bir xil boʻlgani uchun hammasi bitta odamga bogʻlanadi.
\`\`\`

Natijada firibgar qoʻngʻiroq qilib, ismini, maktabni va manzilni aytadi. Shunday gapga ishonmaslik qiyin. Har bir boʻlakni kamaytirish zanjirni zaiflashtiradi.

## Nimani almashtirsa boʻladi, nimani yoʻq

Maʼlumotning qimmatini bir savol bilan oʻlchang: sizib chiqsa, uni **oʻzgartira olamanmi**?

| Maʼlumot | Almashtirish | Demak |
|---|---|---|
| Parol | Bir daqiqa | Darhol almashtiring |
| Bank kartasi | Bir necha kun | Bloklab, yangisini oling |
| Telefon raqami | Mumkin, lekin hamma hisob unga bogʻlangan | Ochiq joyda yozmang |
| Tugʻilgan sana | Mumkin emas | Tiklash savoliga javob qilmang |
| Barmoq izi, yuz | Mumkin emas | Faqat ishonchli qurilmaga bering |

> **Haqiqiy voqea.** 2015-yilda AQSh davlat xizmati boshqarmasi (OPM) bazasidan 21,5 million odamning maʼlumoti, jumladan 5,6 million odamning barmoq izlari oʻgʻirlangani maʼlum boʻldi. Parolni almashtirish mumkin, barmoqni esa yoʻq.

Telefoningizdagi barmoq izi boshqacha ishlaydi: u qurilmaning himoyalangan qismida saqlanadi va saytlarga yuborilmaydi.

## Formani toʻldirishdan oldin

Yetkazib berish xizmatining roʻyxatdan oʻtish formasini koʻrib chiqaylik:

\`\`\`
Ism:              [majburiy]
Telefon:          [majburiy]
Manzil:           [majburiy]
Tugʻilgan sana:   [majburiy]
Pasport rasmi:    [majburiy]
\`\`\`

Birinchi uchtasi kuryer uchun kerak. Tugʻilgan sana va pasport esa yuk yetkazishga xizmat qilmaydi. Uch savol bering: nima uchun kerak, qancha vaqt saqlanadi, bermasam nima boʻladi? Aniq javob boʻlmasa, boshqa xizmatni tanlang.

Hujjat nusxasini yuborishga toʻgʻri kelsa:

1. Nusxa ustiga katta qilib yozing: «Faqat … uchun, 2026-yil 14-mart».
2. Kerak boʻlmagan qatorlarni **toʻliq boʻyalgan** toʻrtburchak bilan yoping. Xiralashtirish (blur) ishonchli emas.
3. Bajarilgach, yozishmadan faylni oʻchiring.

## Oʻzingizni tekshiring

- Yangi xizmatlar uchun alohida pochta manzili oching: sizib chiqsa, qaysi sayt aybdorligini bilasiz.
- Eski, ishlatilmaydigan hisoblarni yoping. Yoʻq maʼlumot sizib chiqmaydi.

\`\`\`check
Q: Pochtangizda parolni tiklash savoli «Tugʻilgan shahringiz?». Nega rostini yozmaslik yaxshiroq?
A: Javobni ijtimoiy tarmoqdan topish oson. Tasodifiy javob oʻylab toping va uni parol menejerida saqlang.
Q: Kafe Wi-Fi uchun ism, telefon va tugʻilgan sana soʻrayapti. Nima qilasiz?
A: Internet uchun bularning hammasi kerak emas. Majburiy boʻlmaganini toʻldirmang yoki mobil internetdan foydalaning.
\`\`\``,
    ru: `## Полный профиль из мелочей

Каждая деталь по отдельности кажется безобидной. Опасность появляется, когда их **складывают вместе**. Посмотрите на примере вымышленной Нодиры:

\`\`\`stack
title: Что посторонний может собрать о Нодире
Профиль в Telegram | Имя, фото, номер телефона | Номер открыт для всех. Теперь его можно поискать и в других сервисах.
Соцсеть | Место работы, день рождения, школа ребёнка | Дату выдаёт пост с поздравлением, а школу - фото в форме.
Сайт объявлений | Домашний адрес и семейные планы | В объявлении «переезжаем, продаём мебель» указаны адрес и сроки.
Утёкшая база | Номер паспорта и старый пароль | База одного магазина оказалась открыта. Номер телефона совпал, и всё связалось с одним человеком.
\`\`\`

В итоге мошенник звонит и называет имя, школу и адрес. Не поверить такому трудно. Уберите любой из кусочков - и цепочка станет слабее.

## Что можно заменить, а что нельзя

Ценность данных измеряйте одним вопросом: если они утекут, **смогу ли я их сменить**?

| Данные | Замена | Вывод |
|---|---|---|
| Пароль | Минута | Сразу поменять |
| Банковская карта | Несколько дней | Заблокировать и выпустить новую |
| Номер телефона | Можно, но к нему привязаны все аккаунты | Не публиковать открыто |
| Дата рождения | Невозможно | Не делать ответом на контрольный вопрос |
| Отпечаток пальца, лицо | Невозможно | Доверять только надёжному устройству |

> **Реальный случай.** В 2015 году стало известно, что из базы кадровой службы правительства США (OPM) украли данные 21,5 миллиона человек, в том числе отпечатки пальцев 5,6 миллиона. Пароль сменить можно, палец - нет.

Отпечаток в вашем телефоне устроен иначе: он хранится в защищённой части устройства и на сайты не отправляется.

## Прежде чем заполнить форму

Разберём форму регистрации в службе доставки:

\`\`\`
Имя:              [обязательно]
Телефон:          [обязательно]
Адрес:            [обязательно]
Дата рождения:    [обязательно]
Фото паспорта:    [обязательно]
\`\`\`

Первые три поля нужны курьеру. А дата рождения и паспорт для доставки ни к чему. Задайте три вопроса: зачем это нужно, сколько будет храниться, что будет, если не дам? Нет ясного ответа - выберите другой сервис.

Если копию документа всё-таки нужно отправить:

1. Крупно напишите поверх копии: «Только для …, 14 марта 2026».
2. Лишние строки закройте **полностью закрашенным** прямоугольником. Размытие (blur) ненадёжно.
3. Когда дело сделано, удалите файл из переписки.

## Проверьте себя

- Заведите отдельный почтовый адрес для новых сервисов: при утечке будет понятнее, откуда она.
- Закрывайте старые аккаунты, которыми не пользуетесь. Чего нет, то не утечёт.

\`\`\`check
Q: Контрольный вопрос в почте: «В каком городе вы родились?». Почему лучше не отвечать правду?
A: Ответ легко найти в соцсетях. Придумайте случайный ответ и сохраните его в менеджере паролей.
Q: Кафе просит для Wi-Fi имя, телефон и дату рождения. Что делать?
A: Для доступа в интернет всё это не нужно. Не заполняйте необязательное или пользуйтесь мобильным интернетом.
\`\`\``,
  },
  'sharing-and-privacy-settings': {
    uz: `## Bitta surat nimalarni aytadi

Telefon har bir rasmga koʻrinmas maʼlumot (**EXIF**) yozadi. Uni \`exiftool\` dasturi koʻrsatadi (misol):

\`\`\`
$ exiftool rasm.jpg
Make                            : Samsung
Create Date                     : 2026:03:14 08:12:40
GPS Position                    : 41 deg 18' 40.00" N, 69 deg 16' 47.00" E
\`\`\`

- \`Create Date\` - ertalab 8:12. Har kuni shu vaqtda qayerda boʻlishingiz bilinadi.
- \`GPS Position\` - xaritada bir necha metr aniqlikdagi nuqta. Rasm uyda olingan boʻlsa, bu uy manzili.

Telegram rasmni **surat** sifatida yuborganda uni siqadi va bu maʼlumot yoʻqoladi. **Fayl** sifatida yuborsangiz, hammasi saqlanadi. EXIF boʻlmasa ham, derazadagi manzara, moshina raqami yoki chiptadagi shtrix-kod gapirib turadi.

Sozlama: kamera ilovasida «Joylashuv teglari» ni oʻchiring.

## Post sizning nazoratingizdan qanday chiqadi

\`\`\`flow
title: «Faqat doʻstlar» uchun qoʻyilgan post
actors: Siz, Doʻstingiz, Notanish odam
1->2: 10 kun dengizdamiz! | Post faqat doʻstlarga koʻrinadi. Hammasi joyidadek.
2->3: Skrinshot boshqa guruhda | Doʻstingiz yomon niyatsiz ulashdi. Sozlamalar skrinshotga taʼsir qilmaydi.
1=>1: Post oʻchirildi | Sizda yoʻq, nusxa esa boshqalarda qoldi.
3x>1: Uy boʻshligini bildi | Yoki ota-onangizga qoʻngʻiroq qilib: «Farzandingiz taʼtilda muammoga uchradi, pul kerak».
\`\`\`

Shuning uchun taʼtil rasmini **qaytganingizdan keyin** qoʻying. Post yozishdan oldin savol bering: buni notanish odam oʻqisa, nima qiladi?

## Telegram uchun besh daqiqa

Sozlamalar → Maxfiylik va xavfsizlik boʻlimini oching:

| Sozlama | Tavsiya | Nima beradi |
|---|---|---|
| Telefon raqami | Hech kim | Guruhdagi begonalar raqamingizni koʻrmaydi |
| Guruh va kanallar | Kontaktlarim | Sizni firibgar guruhlarga qoʻsha olmaydi |
| Qoʻngʻiroqlar | Kontaktlarim | Notanish odam Telegram orqali qoʻngʻiroq qilmaydi |
| Oxirgi faollik | Kontaktlarim | Kun tartibingiz bilinmaydi |
| Qurilmalar (alohida boʻlim) | Notanishini yoping | Eski telefon yoki begona kompyuterdagi kirish tugaydi |

Keyin telefon sozlamalaridagi ilova ruxsatlarini koʻring. Joylashuv uchun «Doim» oʻrniga **«Faqat foydalanilganda»** ni tanlang, mikrofon va kontaktlarga esa faqat vazifasi shuni talab qiladigan ilovalar kirsin.

## Koʻpchilikning izi ham gapiradi

> **Haqiqiy voqea.** 2017-yil noyabrda Strava ilovasi foydalanuvchilarning yugurish yoʻllaridan ismsiz xarita chiqardi. 2018-yil yanvarda tadqiqotchilar choʻl oʻrtasidagi yorqin chiziqlarda harbiy bazalar shaklini koʻrdi. Ism yoʻq edi, lekin **joyning oʻzi** sirni ochib berdi.

Yugurish ilovasidan foydalansangiz, uy atrofini yashiradigan «maxfiylik zonasi» ni yoqing.

\`\`\`check
Q: Kvartira sotish uchun rasmlarni fayl koʻrinishida yubordingiz. Nimani oshkor qilgan boʻlishingiz mumkin?
A: Fayldagi EXIF ichida aniq koordinata va vaqt qolgan boʻlishi mumkin. Surat sifatida yuboring yoki oldin metamaʼlumotni oʻchiring.
Q: Doʻstingiz parvoz chiptasini toʻliq suratga olib qoʻydi. Nimasi xavfli?
A: Chiptadagi bron kodi va familiya bilan baʼzi aviakompaniyalar saytida bronni ochish mumkin. Kodlarni yoping yoki chipta rasmini umuman qoʻymang.
\`\`\``,
    ru: `## О чём рассказывает одно фото

Телефон записывает в каждое фото невидимые данные (**EXIF**). Их показывает программа \`exiftool\` (пример):

\`\`\`
$ exiftool rasm.jpg
Make                            : Samsung
Create Date                     : 2026:03:14 08:12:40
GPS Position                    : 41 deg 18' 40.00" N, 69 deg 16' 47.00" E
\`\`\`

- \`Create Date\` - 8:12 утра. Становится понятно, где вы бываете в это время.
- \`GPS Position\` - точка на карте с точностью до нескольких метров. Если снимок сделан дома, это ваш домашний адрес.

Когда Telegram отправляет снимок **как фото**, он сжимает его, и эти данные пропадают. Отправите **как файл** - всё сохранится. Но и без EXIF многое скажут вид из окна, номер машины или штрихкод на билете.

Настройка: отключите «Геотеги» в приложении камеры.

## Как пост уходит из-под контроля

\`\`\`flow
title: Пост «только для друзей»
actors: Вы, Ваш друг, Незнакомец
1->2: 10 дней на море! | Пост видят только друзья. Кажется, всё в порядке.
2->3: Скриншот в другой группе | Друг поделился без злого умысла. Настройки на скриншот не действуют.
1=>1: Пост удалён | У вас его нет, а копия у других осталась.
3x>1: Узнал, что дома никого нет | Или звонит вашим родителям: «Ваш ребёнок в отпуске попал в беду, нужны деньги».
\`\`\`

Поэтому фото из отпуска выкладывайте **после возвращения**. А перед публикацией спросите себя: что сделает с этим незнакомец?

## Пять минут на Telegram

Откройте Настройки → Конфиденциальность:

| Настройка | Рекомендация | Что это даёт |
|---|---|---|
| Номер телефона | Никто | Посторонние в группах не увидят ваш номер |
| Группы и каналы | Мои контакты | Вас не добавят в группу мошенников |
| Звонки | Мои контакты | Незнакомец не позвонит через Telegram |
| Время захода | Мои контакты | Ваш распорядок дня не виден |
| Устройства (отдельный раздел) | Завершить незнакомые | Закроется вход на старом телефоне или чужом компьютере |

Потом посмотрите разрешения приложений в настройках телефона. Для геолокации вместо «Всегда» выберите **«Только при использовании»**, а микрофон и контакты оставьте лишь тем приложениям, которым они нужны для работы.

## Следы многих людей тоже говорят

> **Реальный случай.** В ноябре 2017 года приложение Strava выпустило обезличенную карту пробежек своих пользователей. В январе 2018 года исследователи разглядели в ярких линиях посреди пустыни очертания военных баз. Имён на карте не было, тайну выдало **само место**.

Если пользуетесь приложением для бега, включите «зону приватности», которая скрывает окрестности дома.

\`\`\`check
Q: Вы отправили фото квартиры для продажи в виде файлов. Что вы могли раскрыть?
A: В EXIF могли остаться точные координаты и время. Отправляйте снимки как фото или заранее удалите метаданные.
Q: Друг выложил фото билета на самолёт целиком. Чем это опасно?
A: По коду бронирования и фамилии на сайтах некоторых авиакомпаний можно открыть бронь. Закройте коды или вовсе не публикуйте билет.
\`\`\``,
  },
  'data-breach-what-to-do': {
    uz: `## Bitta sizish qanday tarqaladi

Kichik forum bazasi oʻgʻirlandi. Sizda u yerda muhim narsa yoʻq edi, lekin parol pochtangizniki bilan bir xil:

\`\`\`flow
title: Forumdan pochtaga, pochtadan hamma joyga
actors: Hujumchi, Eski forum, Pochtangiz, Onlayn-doʻkon
1x>2: Login-parollar bazasi oʻgʻirlandi | Forum buni oylar oʻtib bilishi yoki umuman bilmasligi mumkin.
1x>3: Oʻsha login va parol | Dastur bitta juftlikni yuzlab saytda avtomatik sinaydi.
3->1: Kirish ochildi | Parol bir xil, ikkinchi qadam yoqilmagan.
1x>4: «Parolni unutdim» | Doʻkonning parolini bilish shart emas.
4->3: Tiklash havolasi | Xat pochtaga keladi, pochta esa endi hujumchi qoʻlida.
1x>4: Yangi parol oʻrnatildi | Siz doʻkon hisobingizga kira olmaysiz.
\`\`\`

Shuning uchun birinchi navbatda **pochta** himoyalanadi: uning paroli hech qayerda takrorlanmasin va ikkinchi qadam yoqilgan boʻlsin.

## Nima sizganiga qarab harakat qiling

| Nima chiqdi | Birinchi soatda | Keyingi haftalarda |
|---|---|---|
| Parol | Hamma joyda almashtirish, seanslarni yopish | Parol menejeriga oʻtish |
| Telefon raqami | Telegramda ikki bosqichli tekshiruvni yoqish | «Bank» qoʻngʻiroqlariga ishonmaslik, aloqa birdan yoʻqolsa operatorga borish |
| Karta raqami | Kartani bloklash, yangisini buyurtma qilish | Koʻchirmani har hafta koʻrish |
| Pasport nusxasi | Xabarni va sanani saqlab qoʻyish | Nomingizga kredit olinmaganini tekshirish |

Parol almashtirishning oʻzi yetmaydi. Pochta sozlamalarida yana uch joyni tekshiring: **xat yoʻnaltirish** qoidalari, tiklash uchun berilgan telefon va pochta, ulangan ilovalar. Hujumchi yoʻnaltirish qoidasini qoldirsa, yangi parol bilan ham xatlaringizni oʻqiyveradi.

## Sizganini oʻzingiz tekshiring

\`haveibeenpwned.com\` saytiga pochta manzilingizni yozsangiz, u qaysi maʼlum sizishlarda uchraganini koʻrsatadi. Parolni tekshirish xizmati esa parolning oʻzini olmaydi. \`123456\` misolida:

\`\`\`
SHA-1:     7C4A8D09CA3762AF61E59520943DC26494F8941B
Yuboriladi: 7C4A8
Javob:      shu 5 belgi bilan boshlanadigan hashlar roʻyxati
\`\`\`

Roʻyxatdan qolgan 35 belgini qidirish **sizning qurilmangizda** bajariladi, shuning uchun sayt qaysi parolni tekshirganingizni bilmaydi. Koʻp parol menejerlari shu tekshiruvni avtomatik qiladi.

## Xabar kech keladi

> **Haqiqiy voqea.** 2012-yilda Dropbox xodimining boshqa saytdan oʻgʻirlangan paroli uning ish hisobiga ham toʻgʻri keldi. Oradan toʻrt yil oʻtib, 2016-yilda oʻsha davrga oid 68 million foydalanuvchining pochtasi va parol hashi internetda paydo boʻldi.

Demak, parolni xabar kelganda emas, **oldindan** har xil qilish kerak. «Maʼlumotingiz sizdi, bu yerni bosing» degan xatning oʻzi ham fishing boʻlishi mumkin: saytni oʻzingiz oching.

\`\`\`check
Q: Doʻkon parolingiz sizdi, siz uni almashtirdingiz. Oʻsha parol pochtada ham bor edi. Qaysi ish qoldi?
A: Pochta parolini almashtirish, ikkinchi qadamni yoqish, yoʻnaltirish qoidalari va faol seanslarni tekshirish. Pochta doʻkondan muhimroq edi.
Q: Firibgar qoʻngʻiroq qilib, oxirgi buyurtmangizni aniq aytdi va «pulni qaytarish uchun» kod soʻradi. Buyurtmani qayerdan biladi?
A: Katta ehtimol bilan sizib chiqqan bazadan. Toʻgʻri maʼlumot aytish uning doʻkondan ekanini isbotlamaydi. Kodni aytmay, doʻkonga oʻzingiz murojaat qiling.
\`\`\``,
    ru: `## Как расходится одна утечка

Украли базу небольшого форума. Ничего важного у вас там не было, но пароль совпадал с паролем от почты:

\`\`\`flow
title: С форума в почту, а из почты - всюду
actors: Злоумышленник, Старый форум, Ваша почта, Интернет-магазин
1x>2: Украдена база логинов и паролей | Форум может узнать об этом через месяцы или не узнать вообще.
1x>3: Тот же логин и пароль | Программа автоматически пробует одну пару на сотнях сайтов.
3->1: Вход открыт | Пароль совпал, второй шаг не включён.
1x>4: «Забыли пароль?» | Знать пароль от магазина не нужно.
4->3: Ссылка для сброса | Письмо приходит в почту, а она уже у злоумышленника.
1x>4: Установлен новый пароль | В свой аккаунт магазина вы больше войти не можете.
\`\`\`

Поэтому в первую очередь защищают **почту**: её пароль не должен повторяться нигде, а второй шаг должен быть включён.

## Действуйте по тому, что утекло

| Что утекло | В первый час | В следующие недели |
|---|---|---|
| Пароль | Сменить везде, завершить сеансы | Перейти на менеджер паролей |
| Номер телефона | Включить двухэтапную аутентификацию в Telegram | Не верить звонкам «из банка», при внезапной потере связи идти к оператору |
| Номер карты | Заблокировать карту, заказать новую | Каждую неделю смотреть выписку |
| Копия паспорта | Сохранить уведомление и дату | Проверять, не оформлен ли на вас кредит |

Одной смены пароля мало. Проверьте в настройках почты ещё три места: правила **пересылки писем**, телефон и адрес для восстановления, подключённые приложения. Если злоумышленник оставил правило пересылки, он будет читать ваши письма и после смены пароля.

## Проверьте утечку сами

Введите адрес почты на \`haveibeenpwned.com\`, и сайт покажет, в каких известных утечках он встречался. А проверка паролей не получает сам пароль. На примере \`123456\`:

\`\`\`
SHA-1:        7C4A8D09CA3762AF61E59520943DC26494F8941B
Отправляется: 7C4A8
Ответ:        список хешей, которые начинаются с этих 5 символов
\`\`\`

Остальные 35 символов ищут в списке уже **на вашем устройстве**, поэтому сайт не знает, какой пароль вы проверяли. Многие менеджеры паролей делают такую проверку автоматически.

## Уведомление приходит поздно

> **Реальный случай.** В 2012 году пароль сотрудника Dropbox, украденный на другом сайте, подошёл и к его рабочему аккаунту. Через четыре года, в 2016-м, в интернете появились почта и хеши паролей 68 миллионов пользователей, относящиеся к тому времени.

Значит, делать пароли разными нужно **заранее**, а не после уведомления. Кстати, письмо «ваши данные утекли, нажмите сюда» само может оказаться фишингом: откройте сайт сами.

\`\`\`check
Q: Утёк пароль от магазина, вы его сменили. Такой же пароль стоял и на почте. Что осталось сделать?
A: Сменить пароль почты, включить второй шаг, проверить правила пересылки и активные сеансы. Почта была важнее магазина.
Q: Мошенник точно назвал ваш последний заказ и просит код «для возврата денег». Откуда он знает о заказе?
A: Скорее всего, из утёкшей базы. Верные сведения не доказывают, что он из магазина. Код не называйте, обратитесь в магазин сами.
\`\`\``,
  },
};
