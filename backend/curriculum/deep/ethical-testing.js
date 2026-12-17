/** In-depth lesson text for the ethical testing domain. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'ethics-and-authorization': {
    uz: `## Ruxsat hujjatini oʻqiymiz

Pentest kompaniyasi ish boshlashdan oldin shunga oʻxshash hujjatga imzo qoʻydiradi (nomlar oʻylab topilgan):

\`\`\`text
Buyurtmachi:       Example Shop MChJ, tizim egasi
Scope ichida:      app.example.com, 203.0.113.0/28
Scope tashqarisi:  pay.example.com (toʻlov provayderiniki)
Taqiqlangan:       DoS, xodimlarga phishing, mijoz maʼlumotini koʻchirish
Muddat:            2-13-mart, 20:00-06:00
Favqulodda aloqa:  ikkala tomonning navbatchisi, 24/7
Imzo:              buyurtmachi direktori va pentest kompaniyasi
\`\`\`

- **Tizim egasi** - eng muhim satr. Ruxsatni faqat tizimga egalik qiladigan tomon bera oladi. Sayt ijaradagi serverda yoki bulutda tursa, provayder qoidalari ham tekshiriladi.
- **203.0.113.0/28** - aniq 16 ta manzil. "Butun tarmogʻimiz" degan ibora hujjatga yaramaydi.
- **Favqulodda aloqa** - test paytida sayt toʻxtab qolsa, kimga qoʻngʻiroq qilish oldindan maʼlum boʻladi.

## Yoʻlda chegara chiqib qolsa

Testda doim kutilmagan narsa topiladi. Toʻgʻri harakat bitta: toʻxtash, yozib qoʻyish, soʻrash.

\`\`\`flow
title: Topilma scope tashqarisiga olib chiqdi
actors: Pentester, Buyurtmachi, Server egasi
1->2: files.example.net scope da yoʻq | Ilova fayllarni boshqa kompaniyaning serverida saqlar ekan. Pentester unga tegmaydi, faqat xabar beradi.
2->3: Testga rozimisiz? | Server begona, shuning uchun ruxsatni buyurtmachi emas, server egasi beradi.
3=>2: Yozma rozilik | Ogʻzaki "ha" yetmaydi: keyin uni hech kim isbotlay olmaydi.
2=>1: Yangilangan scope, imzo bilan | Hujjatga yangi manzil va muddat qoʻshiladi.
1=>3: Test boshlandi | Endi bu ish qonuniy.
\`\`\`

| Holat | Toʻgʻri harakat |
|---|---|
| Mijozlarning shaxsiy maʼlumoti ochilib qoldi | Toʻxtash, koʻchirmaslik, bitta qatorni yashirilgan holda dalil qilish |
| Tizimda begona hujumchining izi bor | Testni toʻxtatib, buyurtmachiga darhol qoʻngʻiroq qilish |
| Ruxsatsiz, tasodifan zaiflik koʻrdingiz | Sinamaslik, sayt egasiga xabar berish |

## Qonun va haqiqiy hayot

> **Haqiqiy voqea.** 2019-yil sentabrda AQSHning Ayova shtatida Coalfire kompaniyasining ikki pentesteri sud binosini sinab turganda hibsga olindi. Shartnomani shtat sud boshqarmasi imzolagan edi, bino esa okrugniki boʻlib, okrug sherifi test haqida bilmagan. Ayblovlar faqat 2020-yil yanvar oyida olib tashlandi.

Xulosa: imzo borligining oʻzi yetmaydi. Imzo qoʻygan tomon aynan shu tizim uchun ruxsat berishga haqli ekanini tekshiring.

Oʻzbekistonda kompyuter axborotiga ruxsatsiz kirish Jinoyat kodeksining 278²-moddasida koʻrsatilgan. Mashq uchun qonuniy joylar koʻp: oʻz virtual mashinangiz, OWASP Juice Shop, Hack The Box, TryHackMe. **Bug bounty** dasturlarida ham avval qoidalarni oʻqing: ruxsat faqat sanab oʻtilgan saytlar va usullarga beriladi.

## Eslab qoling va oʻzingizni tekshiring

- Ruxsat yozma, aniq va tizimning haqiqiy egasidan boʻlsin.
- Shubha tugʻilsa, avval toʻxtang, keyin soʻrang.
- Har bir harakatni vaqti bilan yozib boring: bu jurnal sizni ham himoya qiladi.

\`\`\`check
Q: Doʻstingiz oʻz ish joyidagi saytni sinab berishingizni soʻradi va "men ruxsat beraman" dedi. Boshlasangiz boʻladimi?
A: Yoʻq. Xodim tizim egasi emas. Ruxsatni kompaniyaning vakolatli rahbari yozma ravishda, aniq scope va muddat bilan berishi kerak.
Q: Test muddati kecha tugadi, siz esa bitta topilmani qayta tekshirmoqchisiz. Nima qilasiz?
A: Avval muddatni yozma ravishda uzaytirasiz. Muddatdan keyingi soʻrov ham ruxsatsiz hisoblanadi, sayt scope ichida boʻlsa ham.
\`\`\``,
    ru: `## Читаем документ с разрешением

Перед началом работы компания-пентестер подписывает примерно такой документ (названия вымышлены):

\`\`\`text
Заказчик:          ООО Example Shop, владелец системы
В scope:           app.example.com, 203.0.113.0/28
Вне scope:         pay.example.com (принадлежит платёжному провайдеру)
Запрещено:         DoS, фишинг сотрудников, копирование данных клиентов
Срок:              2-13 марта, 20:00-06:00
Экстренная связь:  дежурные обеих сторон, 24/7
Подписи:           директор заказчика и компания-пентестер
\`\`\`

- **Владелец системы** - самая важная строка. Разрешение может дать только тот, кому система принадлежит. Если сайт стоит на арендованном сервере или в облаке, проверяют и правила провайдера.
- **203.0.113.0/28** - ровно 16 адресов. Формулировка «вся наша сеть» для документа не годится.
- **Экстренная связь** - если сайт упадёт во время теста, заранее известно, кому звонить.

## Если по дороге попалась граница

В тесте всегда находится что-то неожиданное. Правильное действие одно: остановиться, записать, спросить.

\`\`\`flow
title: Находка вывела за пределы scope
actors: Пентестер, Заказчик, Владелец сервера
1->2: files.example.net нет в scope | Оказалось, приложение хранит файлы на сервере другой компании. Пентестер его не трогает, а только сообщает.
2->3: Вы согласны на тест? | Сервер чужой, поэтому разрешение даёт не заказчик, а владелец сервера.
3=>2: Письменное согласие | Устного «да» мало: потом его никто не докажет.
2=>1: Обновлённый scope с подписью | В документ вносят новый адрес и срок.
1=>3: Тест начался | Теперь эта работа законна.
\`\`\`

| Ситуация | Правильное действие |
|---|---|
| Открылись персональные данные клиентов | Остановиться, не копировать, для доказательства взять одну строку и скрыть в ней данные |
| В системе видны следы чужого взлома | Прервать тест и сразу позвонить заказчику |
| Без всякого разрешения случайно заметили уязвимость | Не проверять, сообщить владельцу сайта |

## Закон и реальная жизнь

> **Реальный случай.** В сентябре 2019 года в штате Айова (США) двух пентестеров компании Coalfire арестовали, когда они проверяли здание суда. Договор подписала судебная администрация штата, а здание принадлежало округу, и шериф округа о тесте не знал. Обвинения сняли только в январе 2020 года.

Вывод: одной подписи мало. Проверьте, что подписавший имеет право разрешать тест именно этой системы.

В Узбекистане несанкционированному доступу к компьютерной информации посвящена статья 278² Уголовного кодекса. Законных мест для практики много: своя виртуальная машина, OWASP Juice Shop, Hack The Box, TryHackMe. В программах **bug bounty** тоже сначала читайте правила: разрешены только перечисленные сайты и методы.

## Запомните и проверьте себя

- Разрешение должно быть письменным, точным и от настоящего владельца системы.
- Появилось сомнение - сначала остановитесь, потом спросите.
- Записывайте каждое действие со временем: этот журнал защищает и вас.

\`\`\`check
Q: Друг просит проверить сайт компании, где он работает, и говорит: «Я разрешаю». Можно начинать?
A: Нет. Сотрудник не владелец системы. Разрешение должен дать уполномоченный руководитель компании, письменно, с точным scope и сроком.
Q: Срок теста закончился вчера, а вы хотите перепроверить одну находку. Что делать?
A: Сначала письменно продлить срок. Запрос после его окончания уже не разрешён, даже если сайт входит в scope.
\`\`\``,
  },

  'reconnaissance': {
    uz: `## Ochiq manbalardan xaritagacha

Razvedka bitta yirik sirni emas, koʻplab mayda izlarni qidiradi. Har bir manba oʻz boʻlagini beradi:

\`\`\`stack
title: Manbalar: eng sokinidan eng shovqinligacha
Qidiruv tizimlari | Saytda unutilgan fayllar | Ochiq qolgan PDF hisobot yoki eski narxlar jadvali. Nishon serveriga hech qanday soʻrov bormaydi.
Ish eʼlonlari va ijtimoiy tarmoq | Texnologiya va odamlar | "Oracle 12c administratori kerak" degan eʼlon ichki bazaning versiyasini aytib qoʻyadi.
Sertifikat jurnallari | Subdomenlar roʻyxati | Certificate Transparency ochiq jurnali: unda berilgan sertifikatlar va domen nomlari koʻrinadi.
DNS va WHOIS | Serverlar va domen egasi | Soʻrov DNS tizimiga boradi, saytning oʻziga emas.
Aktiv tekshiruv | Portlar va sahifalar | Nishonning logida iz qoladi. Faqat yozma ruxsat bilan.
\`\`\`

## DNS javobidan nimani bilib olamiz

Quyidagi domen va javoblar oʻylab topilgan. Oʻz domeningizda xuddi shunday tekshiring:

\`\`\`bash
$ dig shop.example MX +short
10 mail.shop.example.
$ dig shop.example TXT +short
"v=spf1 mx include:_spf.crm-vendor.example -all"
$ dig old-vpn.shop.example A +short
203.0.113.77
\`\`\`

- **MX**: pochta kompaniyaning oʻz serverida. Demak, uni kimdir yangilab turishi kerak.
- **TXT**: SPF yozuvi kompaniya qaysi CRM xizmatidan foydalanishini koʻrsatib qoʻydi. Phishing xati aynan shu xizmat nomidan kelishi mumkin.
- **old-vpn**: nomiga qaraganda bu eski VPN, lekin manzili hali ishlab turibdi. Pentester birinchi navbatda shunday unutilgan serverlarni hisobotga yozadi.

Hech qaysi satr zaiflik emas. Birga olinganda esa ular kompaniyaning xaritasini chizadi.

## Himoyachi ham oʻzini izlaydi

> **Haqiqiy voqea.** 2018-yil yanvarda Strava fitnes ilovasining ochiq issiqlik xaritasida harbiy bazalarning shakli koʻrinib qoldi: askarlar yugurganda yoʻnalishni yozib borgan. Hech kim hech narsani buzmagan, maʼlumot shunchaki ochiq edi.

Kompaniya oʻzini vaqti-vaqti bilan begona koʻz bilan tekshirishi kerak:

| Nima oshkor boʻladi | Qanday kamaytiriladi |
|---|---|
| Unutilgan subdomen va serverlar | Aktivlar roʻyxati, keraksizini oʻchirish |
| GitHub dagi parol yoki API kalit | Kalitni darhol almashtirish. Faylni oʻchirish yetmaydi: u Git tarixida qoladi |
| Fayl ichidagi muallif va dastur nomi | Eʼlon qilishdan oldin metamaʼlumotni tozalash |
| Eʼlondagi aniq versiyalar | "Oracle tajribasi" deb yozish kifoya |

Aktiv razvedkani logdan bilsa boʻladi: bitta IP manzil qisqa vaqtda yuzlab mavjud boʻlmagan sahifani soʻraydi va ketma-ket \`404\` oladi.

## Eslab qoling va oʻzingizni tekshiring

- Maʼlumot ochiq boʻlsa ham, uni saqlash va ishlatish scope hamda shaxsiy maʼlumot qoidalariga boʻysunadi.
- Sertifikat olgan har qanday subdomenni ochiq deb hisoblang, nomini yashirish himoya emas.
- Oshkor boʻlgan kalit oʻchirilmaydi, **almashtiriladi**.

\`\`\`check
Q: Kompaniya test.shop.example manzilini hech kimga aytmagan, lekin u bir kunda begonalarga maʼlum boʻldi. Qanday qilib?
A: Katta ehtimol bilan unga HTTPS sertifikat olingan. Sertifikat markazlari berilgan sertifikatlarni ochiq Certificate Transparency jurnaliga yozadi, u yerda domen nomi koʻrinadi.
Q: Pentester ochiq jurnaldan 40 ta subdomen topdi. Hammasini skanerlasa boʻladimi?
A: Yoʻq. Nomni topish ruxsat bermaydi. Avval har biri scope ichidami va kimga tegishli ekani tekshiriladi, baʼzilari boshqa kompaniyaning serverida boʻlishi mumkin.
\`\`\``,
    ru: `## От открытых источников к карте

Разведка ищет не одну большую тайну, а множество мелких следов. Каждый источник даёт свой кусочек:

\`\`\`stack
title: Источники: от самого тихого до самого шумного
Поисковики | Забытые на сайте файлы | Открытый PDF-отчёт или старая таблица цен. К серверу цели не уходит ни одного запроса.
Вакансии и соцсети | Технологии и люди | Вакансия «нужен администратор Oracle 12c» выдаёт версию внутренней базы.
Журналы сертификатов | Список поддоменов | Открытый журнал Certificate Transparency: в нём видны выданные сертификаты и имена доменов.
DNS и WHOIS | Серверы и владелец домена | Запрос идёт в систему DNS, а не на сам сайт.
Активная проверка | Порты и страницы | Остаётся след в логах цели. Только с письменного разрешения.
\`\`\`

## Что можно узнать из ответа DNS

Домен и ответы ниже вымышлены. Свой домен проверьте точно так же:

\`\`\`bash
$ dig shop.example MX +short
10 mail.shop.example.
$ dig shop.example TXT +short
"v=spf1 mx include:_spf.crm-vendor.example -all"
$ dig old-vpn.shop.example A +short
203.0.113.77
\`\`\`

- **MX**: почта стоит на собственном сервере компании. Значит, кто-то должен его обновлять.
- **TXT**: запись SPF выдала, каким CRM-сервисом пользуется компания. Фишинговое письмо может прийти именно от его имени.
- **old-vpn**: судя по имени, это старый VPN, но адрес всё ещё работает. Такие забытые серверы пентестер вносит в отчёт в первую очередь.

Ни одна из этих строк сама по себе не уязвимость. Но вместе они рисуют карту компании.

## Защитник тоже ищет самого себя

> **Реальный случай.** В январе 2018 года на открытой тепловой карте фитнес-приложения Strava проступили очертания военных баз: солдаты записывали маршруты своих пробежек. Никто ничего не взламывал, данные просто были открыты.

Компании стоит время от времени смотреть на себя чужими глазами:

| Что раскрывается | Как это уменьшить |
|---|---|
| Забытые поддомены и серверы | Вести список активов, отключать ненужное |
| Пароль или API-ключ на GitHub | Сразу заменить ключ. Удалить файл мало: он останется в истории Git |
| Имя автора и программы внутри файла | Очищать метаданные перед публикацией |
| Точные версии в вакансии | Достаточно написать «опыт с Oracle» |

Активную разведку видно в логах: один IP-адрес за короткое время запрашивает сотни несуществующих страниц и получает \`404\` один за другим.

## Запомните и проверьте себя

- Даже если данные открыты, хранить и использовать их можно только по правилам scope и закона о персональных данных.
- Считайте открытым любой поддомен, для которого выпущен сертификат. Скрытое имя - не защита.
- Раскрытый ключ не удаляют, а **заменяют**.

\`\`\`check
Q: Компания никому не сообщала адрес test.shop.example, но через день о нём уже знали посторонние. Как?
A: Скорее всего, для него выпустили HTTPS-сертификат. Центры сертификации записывают выданные сертификаты в открытый журнал Certificate Transparency, и имя домена там видно.
Q: Пентестер нашёл в открытом журнале 40 поддоменов. Можно сканировать все?
A: Нет. Найденное имя не даёт разрешения. Сначала проверяют, входит ли каждый в scope и кому он принадлежит: часть может стоять на серверах другой компании.
\`\`\``,
  },

  'scanning-and-enumeration': {
    uz: `## Port qanday javob beradi

Skaner portga TCP ulanishning birinchi paketini (SYN) yuboradi va javobga qaraydi. Uch xil holat boʻladi:

\`\`\`flow
title: Uchta port, uch xil javob
actors: Skaner, Firewall, Server
1->2: SYN, port 443 | Firewall bu portga ruxsat bergan va paketni serverga oʻtkazadi.
3->1: SYN-ACK | Dastur portni tinglayapti. Holat: open.
1->2: SYN, port 23 | Firewall oʻtkazadi, lekin serverda bu portda hech narsa ishlamayapti.
3->1: RST | Server "bu yerda hech kim yoʻq" deb javob berdi. Holat: closed.
1->2: SYN, port 3306 | Baza porti tashqaridan yopilgan.
2=>1: Javob yoʻq | Firewall paketni jimgina tashlab yubordi. Holat: filtered. Skaner kutadi va shuning uchun sekinlashadi.
\`\`\`

## Skaner natijasini oʻqish

Laboratoriyadagi virtual mashina hisobotidan parcha. Haqiqiy tizimni skanerlash uchun yozma ruxsat kerak:

\`\`\`text
PORT     STATE    SERVICE VERSION
22/tcp   open     ssh     OpenSSH 8.9p1 Ubuntu 3ubuntu0.10
80/tcp   open     http    Apache httpd 2.4.49
443/tcp  closed   https
3306/tcp filtered mysql
\`\`\`

Skaner har bir port holatini va xizmat versiyasini koʻrsatadi. Satrlarni oʻqiymiz:

- **OpenSSH 8.9p1** eski koʻrinadi. Lekin \`Ubuntu 3ubuntu0.10\` qismi Ubuntu yamoqlarni shu versiyaning oʻziga qoʻshib borishini bildiradi. Faqat \`8.9\` raqamiga qarab "zaif" deyish xato boʻlishi mumkin.
- **Apache 2.4.49** esa jiddiy belgi: aynan shu versiyada CVE-2021-41773 zaifligi bor. U ishlashi sozlamaga ham bogʻliq, shuning uchun konfiguratsiya tekshiriladi va server yangilanadi.
- **3306 filtered** yaxshi xabar: baza tashqaridan koʻrinmaydi.

## Skaner adashganda

| Xato | Nima boʻladi | Qanday kamaytiriladi |
|---|---|---|
| **False positive** | Yoʻq muammo haqida xabar | Paket versiyasi va sozlamani serverda tekshirish |
| **False negative** | Bor muammo koʻrinmay qoladi | Login bilan skanerlash, aktivlar roʻyxati bilan solishtirish |

Ikkinchisi xavfliroq, chunki u yolgʻon xotirjamlik beradi.

> **Haqiqiy voqea.** 2017-yil mart oyida Apache Struts uchun muhim yamoq chiqdi. Equifax 15-martda oʻz tizimlarini skanerladi, lekin skaner zaif serverni topmadi. Hujumchilar may oyidan iyul oxirigacha maʼlumot olib chiqdi, taxminan 147 million odam zarar koʻrdi.

Himoyachi tomonda skanerlash oson koʻrinadi: bitta manzil qisqa vaqtda koʻp portga murojaat qiladi. Kelishilgan testda jamoa skaner IP manzilini oldindan biladi va uni haqiqiy hujumdan ajrata oladi.

## Eslab qoling va oʻzingizni tekshiring

- \`open\` - dastur bor, \`closed\` - dastur yoʻq, \`filtered\` - firewall javobni toʻsgan.
- Versiya raqami dalil emas, tekshirish uchun sabab.
- Skaner topmagani "zaiflik yoʻq" degani emas.

\`\`\`check
Q: Skaner serverda kritik zaiflik bor dedi, administrator esa yamoq oʻtgan oy qoʻyilganini aytdi. Kim haq?
A: Ikkalasi ham samimiy boʻlishi mumkin. Distributivlar yamoqni eski versiya raqamiga qoʻshadi, skaner esa faqat raqamni koʻradi. Paketning toʻliq versiyasi va distributiv eʼloni tekshiriladi.
Q: Tashqi skanerlashda 3306-port filtered chiqdi. Baza xavfsizmi?
A: Faqat internetdan kelgan ulanishdan. Ichki tarmoqdagi zararlangan kompyuterga port ochiq boʻlishi mumkin, shuning uchun ichkaridan ham tekshiriladi.
\`\`\``,
    ru: `## Как отвечает порт

Сканер отправляет на порт первый пакет TCP-соединения (SYN) и смотрит на ответ. Вариантов три:

\`\`\`flow
title: Три порта, три разных ответа
actors: Сканер, Firewall, Сервер
1->2: SYN, порт 443 | Firewall разрешает этот порт и пропускает пакет к серверу.
3->1: SYN-ACK | Программа слушает порт. Состояние: open.
1->2: SYN, порт 23 | Firewall пропускает, но на сервере на этом порту ничего не работает.
3->1: RST | Сервер ответил: «здесь никого нет». Состояние: closed.
1->2: SYN, порт 3306 | Порт базы закрыт снаружи.
2=>1: Нет ответа | Firewall молча отбросил пакет. Состояние: filtered. Сканер ждёт, поэтому работает медленнее.
\`\`\`

## Как читать результат сканера

Фрагмент отчёта по учебной виртуальной машине. Чтобы сканировать реальную систему, нужно письменное разрешение:

\`\`\`text
PORT     STATE    SERVICE VERSION
22/tcp   open     ssh     OpenSSH 8.9p1 Ubuntu 3ubuntu0.10
80/tcp   open     http    Apache httpd 2.4.49
443/tcp  closed   https
3306/tcp filtered mysql
\`\`\`

Сканер показывает состояние каждого порта и версию сервиса. Читаем строки:

- **OpenSSH 8.9p1** выглядит старым. Но часть \`Ubuntu 3ubuntu0.10\` говорит о том, что Ubuntu добавляет исправления прямо в эту версию. Назвать сервис уязвимым только по числу \`8.9\` может быть ошибкой.
- **Apache 2.4.49** - серьёзный признак: именно в этой версии есть уязвимость CVE-2021-41773. Сработает ли она, зависит и от настроек, поэтому проверяют конфигурацию и обновляют сервер.
- **3306 filtered** - хорошая новость: базу снаружи не видно.

## Когда сканер ошибается

| Ошибка | Что происходит | Как её уменьшить |
|---|---|---|
| **False positive** | Сообщение о проблеме, которой нет | Проверить версию пакета и настройки на сервере |
| **False negative** | Проблема есть, но её не видно | Сканировать с учётной записью, сверять со списком активов |

Вторая опаснее, потому что даёт ложное спокойствие.

> **Реальный случай.** В марте 2017 года вышло важное исправление для Apache Struts. 15 марта Equifax просканировала свои системы, но сканер не нашёл уязвимый сервер. С мая до конца июля злоумышленники выносили данные, пострадали около 147 миллионов человек.

Со стороны защиты сканирование легко заметить: один адрес за короткое время обращается ко многим портам. В согласованном тесте команда заранее знает IP сканера и отличит его от настоящей атаки.

## Запомните и проверьте себя

- \`open\` - программа есть, \`closed\` - программы нет, \`filtered\` - ответ перекрыл firewall.
- Номер версии - не доказательство, а повод проверить.
- Если сканер ничего не нашёл, это не значит, что уязвимостей нет.

\`\`\`check
Q: Сканер сообщает о критической уязвимости, а администратор говорит, что исправление поставили месяц назад. Кто прав?
A: Оба могут говорить честно. Дистрибутивы добавляют исправление, не меняя старый номер версии, а сканер видит только номер. Сверяют полную версию пакета с бюллетенем дистрибутива.
Q: При внешнем сканировании порт 3306 показан как filtered. База в безопасности?
A: Только от подключений из интернета. Для заражённого компьютера во внутренней сети порт может быть открыт, поэтому проверяют и изнутри.
\`\`\``,
  },

  'exploitation-basics': {
    uz: `## Isbot qanday bosqichlardan oʻtadi

Pentester topilmani koʻrgan zahoti ishga tushirmaydi. Har bir qadam oldidan "bu nimani buzishi mumkin?" degan savol turadi:

\`\`\`stack
title: Nazorat ostidagi isbot
Tekshirish | Topilma haqiqiymi? | Versiya va sozlama solishtiriladi. Koʻpincha shu bosqichning oʻzi hisobot uchun yetadi.
Xavfni baholash | Tizim toʻxtab qolishi mumkinmi? | Beqaror usul ishlaydigan serverda emas, uning nusxasida sinaladi.
Kelishish | Kim va qachon biladi? | Muhim tizim uchun vaqt buyurtmachi bilan alohida tasdiqlanadi.
Eng kichik isbot | Zararsiz bitta amal | Masalan, test hisobining oʻz qatorini oʻqish. Mijozlar jadvaliga tegilmaydi.
Dalil | Vaqt, soʻrov, javob | Skrinshot olinadi, shaxsiy maʼlumot yashiriladi.
Tozalash | Iz qolmasin | Test fayllari va hisoblari oʻchiriladi, roʻyxati hisobotga yoziladi.
\`\`\`

## Zaif kod, isbot va tuzatish

Administrator panelida "serverni ping qilish" maydoni bor deylik:

\`\`\`python
# Xavfli: matn shell buyrugʻiga qoʻshiladi
subprocess.run("ping -c 1 " + host, shell=True)

# Toʻgʻri: faqat IP manzil, shell umuman yoʻq
ip = ipaddress.ip_address(host)                # boshqa matnda xato beradi
subprocess.run(["ping", "-c", "1", str(ip)])
\`\`\`

Birinchi holatda shell \`;\` kabi belgini yangi buyruq boshlanishi deb tushunadi. Bu **command injection**. Ikkinchisida roʻyxatning har bir elementi alohida argument, \`ip_address\` esa faqat haqiqiy manzilni oʻtkazadi.

| Isbot uchun yetarli | Ortiqcha va taqiqlangan |
|---|---|
| Server vaqtini chiqaradigan buyruq | Parol fayllarini koʻchirish |
| Jadvaldagi qatorlar soni | Jadvalning oʻzini yuklab olish |
| Test hisobi bilan kirish | Haqiqiy mijoz hisobiga kirish |

## Himoyachi nimani koʻradi

Muvaffaqiyatli hujum jarayonlar daraxtida iz qoldiradi. Veb-server odatda shell ochmaydi, shuning uchun bunday zanjir ogohlantirishga sabab boʻladi:

\`\`\`text
gunicorn (www-data)
 └─ sh -c "ping -c 1 ..."
     └─ id
\`\`\`

\`ping\` kutilgan edi, \`id\` esa yoʻq: kimdir serverdan "men kimman?" deb soʻrayapti. EDR vositalari aynan shunday gʻayrioddiy ota-bola juftligini qidiradi.

> **Haqiqiy voqea.** 2017-yil may oyida WannaCry shifrlovchi dasturi Windows ning SMB xizmatidagi zaiflik orqali oʻz-oʻzidan butun dunyoga tarqaldi va Britaniya shifoxonalari ishini toʻxtatib qoʻydi. Microsoft yamoqni (MS17-010) mart oyida chiqargan edi. Koʻp tashkilotlar uni ikki oy ichida oʻrnatmagan.

Ekspluatatsiya haqidagi asosiy saboq shu: ommaviy hujumlar koʻpincha yangi emas, allaqachon yamogʻi bor zaiflikdan foydalanadi. Yamoqdan tashqari xizmatni eng kam huquqda ishlatish va tarmoqni boʻlish ham zararni cheklaydi.

## Eslab qoling va oʻzingizni tekshiring

- Yaxshi isbot zararsiz, qisqa va takrorlanadigan boʻladi.
- Foydalanuvchi matnini shell ga bermang: argumentlar roʻyxati va qatʼiy tekshiruv ishlating.
- Ishlaydigan serverda ikkilansangiz, avval buyurtmachidan soʻrang.

\`\`\`check
Q: SQL injection topildi. Buyurtmachi taʼsirini koʻrmoqchi. Mijozlar jadvalini yuklab olish kerakmi?
A: Yoʻq. Baza versiyasi, jadval nomi va qatorlar soni taʼsirni toʻliq koʻrsatadi. Haqiqiy maʼlumotni koʻchirish esa uning oʻzi sizib chiqish hisoblanadi.
Q: Zaiflikning isboti serverni qulatib qoʻyishi mumkin. Nima qilasiz?
A: Uni ishlab turgan tizimda ishga tushirmaysiz. Versiya va sozlamani dalil qilasiz yoki nusxa serverda, kelishilgan vaqtda sinaysiz.
\`\`\``,
    ru: `## Через какие этапы проходит доказательство

Пентестер не запускает проверку сразу, как только увидел находку. Перед каждым шагом стоит вопрос «что это может сломать?»:

\`\`\`stack
title: Доказательство под контролем
Проверка | Находка настоящая? | Сверяют версию и настройки. Часто для отчёта хватает уже этого этапа.
Оценка риска | Может ли система упасть? | Нестабильный способ пробуют на копии, а не на рабочем сервере.
Согласование | Кто знает и когда начинаем? | Для важной системы время отдельно подтверждают с заказчиком.
Минимальное доказательство | Одно безвредное действие | Например, прочитать строку своего тестового аккаунта. Таблицу клиентов не трогают.
Фиксация | Время, запрос, ответ | Делают скриншот, персональные данные скрывают.
Очистка | Ничего не оставить | Тестовые файлы и аккаунты удаляют, а их список вносят в отчёт.
\`\`\`

## Уязвимый код, доказательство и исправление

Допустим, в панели администратора есть поле «пинговать сервер»:

\`\`\`python
# Опасно: текст добавляется в команду shell
subprocess.run("ping -c 1 " + host, shell=True)

# Правильно: только IP-адрес и совсем без shell
ip = ipaddress.ip_address(host)                # на другом тексте будет ошибка
subprocess.run(["ping", "-c", "1", str(ip)])
\`\`\`

В первом случае shell считает символ вроде \`;\` началом новой команды. Это **command injection**. Во втором каждый элемент списка - отдельный аргумент, а \`ip_address\` пропускает только настоящий адрес.

| Достаточно для доказательства | Лишнее и запрещено |
|---|---|
| Команда, которая выводит время сервера | Копирование файлов с паролями |
| Количество строк в таблице | Выгрузка самой таблицы |
| Вход под тестовым аккаунтом | Вход в аккаунт настоящего клиента |

## Что видит защитник

Успешная атака оставляет след в дереве процессов. Веб-сервер обычно не открывает shell, поэтому такая цепочка - повод для тревоги:

\`\`\`text
gunicorn (www-data)
 └─ sh -c "ping -c 1 ..."
     └─ id
\`\`\`

\`ping\` ожидаем, а \`id\` - нет: кто-то спрашивает у сервера «кто я?». Средства EDR ищут как раз такие необычные пары «родитель - потомок».

> **Реальный случай.** В мае 2017 года шифровальщик WannaCry сам разошёлся по всему миру через уязвимость в службе SMB в Windows и нарушил работу британских больниц. Microsoft выпустила исправление (MS17-010) ещё в марте. Многие организации не установили его за два месяца.

Главный урок об эксплуатации такой: массовые атаки чаще используют не новые уязвимости, а те, для которых исправление уже есть. Кроме обновлений, ущерб ограничивают минимальные права сервиса и разделение сети.

## Запомните и проверьте себя

- Хорошее доказательство безвредное, короткое и повторяемое.
- Не передавайте текст пользователя в shell: используйте список аргументов и строгую проверку.
- Сомневаетесь на рабочем сервере - сначала спросите заказчика.

\`\`\`check
Q: Найдена SQL injection. Заказчик хочет увидеть её влияние. Нужно ли выгрузить таблицу клиентов?
A: Нет. Версия базы, имя таблицы и число строк полностью показывают влияние. А копирование настоящих данных само по себе уже утечка.
Q: Доказательство уязвимости может уронить сервер. Что делать?
A: Не запускать его на рабочей системе. Доказательством послужат версия и настройки, либо проверку проводят на копии сервера в согласованное время.
\`\`\``,
  },

  'privilege-escalation-and-lateral-movement': {
    uz: `## Zanjir va uni uzadigan joylar

Bitta zararlangan kompyuter hali falokat emas. Falokat hujumchi undan qoʻshni tizimlarga oʻta olganda boshlanadi. Har bir oʻtishda himoyachining imkoniyati ham bor:

\`\`\`flow
title: Bir kompyuterdan butun tarmoqqa
actors: Hujumchi, Xodim kompyuteri, Fayl serveri, SOC jamoasi
1x>2: Phishing orqali oddiy huquq | Hozircha faqat bitta xodimning fayllari xavf ostida.
1x>2: Administrator huquqini olish | Sabab koʻpincha eskirgan dastur yoki ortiqcha ruxsat. Yangilash shu yerda zanjirni uzadi.
2x>3: Oʻsha administrator paroli bilan kirish | Hamma kompyuterda bitta lokal parol boʻlsa, keyingi eshik ham ochiq.
3->4: Log: xodim PK dan administrator kirdi | Ish stansiyasi fayl serveriga administrator boʻlib kirmasligi kerak. Bu kuchli signal.
4=>2: Kompyuter tarmoqdan uzildi | EDR qurilmani ajratadi, hujumchi boshqaruvni yoʻqotadi.
4=>3: Parollar almashtirildi | Oʻgʻirlangan maʼlumot endi ishlamaydi.
\`\`\`

## Huquq qayerdan oshib ketadi

Linuxda eng koʻp uchraydigan xatolardan biri: \`root\` har kecha ishga tushiradigan skriptni hamma oʻzgartira oladi.

\`\`\`bash
$ ls -l /opt/backup.sh
-rwxrwxrwx 1 root root 412 Mar  3 02:00 /opt/backup.sh
$ sudo chmod 750 /opt/backup.sh
$ ls -l /opt/backup.sh
-rwxr-x--- 1 root root 412 Mar  3 02:00 /opt/backup.sh
\`\`\`

Birinchi satrdagi oxirgi \`rwx\` "qolgan hamma" uchun: oddiy foydalanuvchi faylga yozgan narsani kechasi \`root\` bajaradi. \`chmod 750\` dan keyin faylni faqat \`root\` oʻzgartiradi.

| Sabab | Tuzatish |
|---|---|
| \`sudo\` qoidasi juda keng (\`ALL\`) | Faqat kerakli buyruqqa ruxsat berish |
| Eski yadro yoki xizmat | Muntazam yangilash |
| Skript ichida yozilgan parol | Maxfiy maʼlumot ombori (vault) va parolni almashtirish |
| Hamma kompyuterda bitta lokal administrator paroli | Windows LAPS: har qurilmaga alohida parol |

## Loglarda qanday koʻrinadi

\`\`\`text
Mar  3 02:14:07 web01 sudo: www-data : user NOT in sudoers ; TTY=pts/0 ; PWD=/tmp ; USER=root ; COMMAND=/bin/bash
\`\`\`

\`www-data\` - veb-server hisobi. U hech qachon terminal ochmaydi va \`root\` boʻlishga urinmaydi. Vaqt 02:14, papka \`/tmp\`: bitta satrda toʻrtta shubhali belgi.

> **Haqiqiy voqea.** 2013-yil oxirida hujumchilar AQSHning Target doʻkonlar tarmogʻiga sovutish tizimlariga xizmat koʻrsatadigan pudratchining logini bilan kirdi. Ichkarida ular kassa terminallarigacha yetib bordi va taxminan 40 million bank kartasi maʼlumotini oʻgʻirladi. Pudratchi hisobi va kassalar bir-biridan qatʼiy ajratilganda, zanjir uzilgan boʻlardi.

Ruxsat berilgan testda ham bu bosqich alohida kelishiladi: qaysi serverga oʻtish mumkin va qayerda toʻxtash kerak.

## Eslab qoling va oʻzingizni tekshiring

- Savol "bizga kirishadimi?" emas, "kirishsa, qayergacha borishadi?" boʻlsin.
- Administrator hisobini kundalik ishda, pochta va brauzerda ishlatmang.
- Gʻayrioddiy yoʻnalishdagi kirish (PK dan PK ga, kechasi) parolni notoʻgʻri kiritishdan ham muhimroq signal.

\`\`\`check
Q: Xodim kompyuterida virus topildi va oʻchirildi. Nega ish shu bilan tugamaydi?
A: Hujumchi u yerda saqlangan parol va seanslarni olib ulgurgan boʻlishi mumkin. Shu kompyuterda ishlatilgan hisoblarning parolini almashtirish va ular qayerga kirganini loglardan tekshirish kerak.
Q: Nega administratorga ikkita hisob beriladi: oddiy va administrator?
A: Phishing va zararli sahifa odatda pochta va brauzer orqali keladi. Ular oddiy hisobda ochilsa, hujumchi administrator huquqini darhol qoʻlga kiritmaydi.
\`\`\``,
    ru: `## Цепочка и места, где её можно разорвать

Один заражённый компьютер - ещё не катастрофа. Она начинается, когда злоумышленник может перейти с него на соседние системы. Но на каждом переходе шанс есть и у защитника:

\`\`\`flow
title: С одного компьютера на всю сеть
actors: Злоумышленник, ПК сотрудника, Файловый сервер, Команда SOC
1x>2: Обычные права через фишинг | Пока под угрозой только файлы одного сотрудника.
1x>2: Получение прав администратора | Причина чаще всего в старой программе или лишнем разрешении. Обновление разрывает цепочку здесь.
2x>3: Вход с тем же паролем администратора | Если локальный пароль на всех компьютерах один, следующая дверь тоже открыта.
3->4: Лог: вход администратора с ПК | Рабочая станция не должна входить на файловый сервер как администратор. Это сильный сигнал.
4=>2: Компьютер отключён от сети | EDR изолирует устройство, и злоумышленник теряет управление.
4=>3: Пароли заменены | Украденные данные больше не работают.
\`\`\`

## Откуда берутся лишние права

Одна из самых частых ошибок в Linux: скрипт, который \`root\` запускает каждую ночь, может изменить кто угодно.

\`\`\`bash
$ ls -l /opt/backup.sh
-rwxrwxrwx 1 root root 412 Mar  3 02:00 /opt/backup.sh
$ sudo chmod 750 /opt/backup.sh
$ ls -l /opt/backup.sh
-rwxr-x--- 1 root root 412 Mar  3 02:00 /opt/backup.sh
\`\`\`

Последние \`rwx\` в первой строке относятся ко «всем остальным»: что обычный пользователь впишет в файл, то ночью выполнит \`root\`. После \`chmod 750\` менять файл может только \`root\`.

| Причина | Исправление |
|---|---|
| Слишком широкое правило \`sudo\` (\`ALL\`) | Разрешить только нужную команду |
| Старое ядро или сервис | Регулярно обновлять |
| Пароль, записанный внутри скрипта | Хранилище секретов (vault) и замена пароля |
| Один пароль локального администратора на всех компьютерах | Windows LAPS: свой пароль для каждого устройства |

## Как это выглядит в логах

\`\`\`text
Mar  3 02:14:07 web01 sudo: www-data : user NOT in sudoers ; TTY=pts/0 ; PWD=/tmp ; USER=root ; COMMAND=/bin/bash
\`\`\`

\`www-data\` - учётная запись веб-сервера. Она никогда не открывает терминал и не пытается стать \`root\`. Время 02:14, папка \`/tmp\`: четыре подозрительных признака в одной строке.

> **Реальный случай.** В конце 2013 года злоумышленники вошли в сеть американских магазинов Target с логином подрядчика, который обслуживал холодильные системы. Внутри они добрались до кассовых терминалов и украли данные примерно 40 миллионов банковских карт. Если бы доступ подрядчика был строго отделён от касс, цепочка бы разорвалась.

Даже в разрешённом тесте этот этап согласуют отдельно: на какие серверы можно переходить и где остановиться.

## Запомните и проверьте себя

- Спрашивайте не «взломают ли нас?», а «если войдут, как далеко доберутся?».
- Не используйте учётную запись администратора для повседневной работы, почты и браузера.
- Вход в необычном направлении (с ПК на ПК, ночью) - более важный сигнал, чем ошибка в пароле.

\`\`\`check
Q: На компьютере сотрудника нашли и удалили вирус. Почему на этом работа не закончена?
A: Злоумышленник мог успеть забрать сохранённые там пароли и сессии. Нужно сменить пароли учётных записей, которыми пользовались на этом компьютере, и проверить по логам, куда они входили.
Q: Зачем администратору две учётные записи: обычная и административная?
A: Фишинг и вредные страницы обычно приходят через почту и браузер. Если открыть их под обычной записью, злоумышленник не получит права администратора сразу.
\`\`\``,
  },

  'reporting-and-remediation': {
    uz: `## Bitta topilma qanday yoziladi

"Saytda IDOR bor, tuzating" degan yozuv dasturchiga ham, rahbarga ham yordam bermaydi. Toʻliq topilma shunday koʻrinadi:

\`\`\`text
T-03. Mijoz boshqa mijozning fakturasini koʻra oladi
Jiddiylik:  Oʻrta, CVSS 3.1: 6.5 (AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N)
Joyi:       GET app.example.com/invoices/{id}
Qadamlar:   1) test1 hisobi bilan kiring  2) /invoices/1042 ni oching
Natija:     test2 ning fakturasi ochiladi. Kutilgan javob: 404
Biznes:     istalgan mijoz 12 000 ta fakturani oʻqiy oladi
Tuzatish:   soʻrovga owner_id shartini qoʻshish, avtotest yozish
Dalil:      3-ilova, ismlar yashirilgan
\`\`\`

Sarlavha texnik atama emas, **oqibat** bilan boshlanadi: uni rahbar ham tushunadi. Qadamlar shunchalik aniqki, dasturchi ularni bir daqiqada takrorlaydi. "Biznes" satri esa nega bugun tuzatish kerakligini aytadi.

## Jiddiylik raqami va uning chegarasi

CVSS zaiflikni 0 dan 10 gacha baholaydi: \`AV:N\` tarmoq orqali, \`PR:L\` oddiy hisob kerak, \`C:H\` maxfiylikka taʼsiri yuqori.

| Ball | Daraja | Tuzatish muddati (misol) |
|---|---|---|
| 9.0-10.0 | Kritik | 48 soat |
| 7.0-8.9 | Yuqori | 2 hafta |
| 4.0-6.9 | Oʻrta | 1-2 oy |
| 0.1-3.9 | Past | Keyingi reja |

Muddatlarni har bir tashkilot oʻzi belgilaydi. Raqam vaziyatni ham bilmaydi: yuqoridagi T-03 "oʻrta", lekin fakturalarda shaxsiy maʼlumot bor. Shuning uchun uni birinchi haftaning oʻzida tuzatish toʻgʻri. Bunday qarorni hisobotda alohida izohlang.

## Yopilgan deb qachon hisoblanadi

\`\`\`flow
title: Topilmadan yopilishgacha
actors: Pentester, Buyurtmachi, Dasturchi
1=>2: Hisobot, shifrlangan holda | Hisobotda zaifliklar roʻyxati bor. Uni oddiy pochta yoki umumiy chatga tashlab boʻlmaydi.
2->3: Vazifa, masʼul va muddat | Egasi yoʻq vazifa bajarilmaydi.
3->2: Tuzatildi | Bu hali dasturchining fikri, dalil emas.
2->1: Qayta tekshiring | Retest shartnomaga oldindan yoziladi.
1x>2: DELETE metodi hali ochiq | Faqat koʻrsatilgan manzil tuzatilgan, xuddi shu xato qoʻshni metodda qolgan.
3=>1: Sabab umumiy kodda tuzatildi | Tekshiruv endi barcha metodlar uchun bitta joyda.
1=>2: T-03 yopildi | Sana va retest natijasi hisobotga qoʻshiladi.
\`\`\`

> **Haqiqiy voqea.** 2017-yil avgustda tadqiqotchi Dylan Houlihan Panera Bread kompaniyasiga saytida mijozlar maʼlumoti ochiq turganini xabar qildi. Maʼlumot 2018-yil aprelgacha, yaʼni sakkiz oy ochiq qoldi va jurnalist Brian Krebs bu haqda yozgandan keyingina sayt yopildi.

Xabarni olish yetarli emas: unga masʼul odam, muddat va qayta tekshiruv kerak.

## Eslab qoling va oʻzingizni tekshiring

- Bitta topilma bitta muammo: oqibat, joyi, qadamlar, tuzatish.
- Hisobot boshida rahbar uchun bir sahifalik, atamalarsiz xulosa boʻlsin.
- Yaxshi ishlagan himoyani ham yozing, aks holda uni bexosdan olib tashlashlari mumkin.

\`\`\`check
Q: Tuzatish hozir imkonsiz: tizim eski va ishlab chiqaruvchi yoʻq. Hisobotga nima yozasiz?
A: Vaqtinchalik choralarni: tarmoqda ajratish, kirishni cheklash, kuzatuvni kuchaytirish. Qolgan riskni rahbar yozma ravishda qabul qiladi va qayta koʻrish sanasi belgilanadi.
Q: Skaner 300 ta natija berdi. Hammasini hisobotga koʻchirish kerakmi?
A: Yoʻq. Avval har biri tekshiriladi, yolgʻon natijalar olib tashlanadi, bir xil sababli topilmalar birlashtiriladi. Toʻliq roʻyxat ilovaga qoʻyiladi.
\`\`\``,
    ru: `## Как описать одну находку

Запись «на сайте IDOR, исправьте» не поможет ни программисту, ни руководителю. Полная находка выглядит так:

\`\`\`text
Н-03. Клиент может увидеть счёт другого клиента
Серьёзность:  Средняя, CVSS 3.1: 6.5 (AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N)
Где:          GET app.example.com/invoices/{id}
Шаги:         1) войти как test1  2) открыть /invoices/1042
Результат:    открывается счёт test2. Ожидаемый ответ: 404
Для бизнеса:  любой клиент может прочитать 12 000 счетов
Исправление:  добавить в запрос условие owner_id, написать автотест
Доказательство: приложение 3, имена скрыты
\`\`\`

Заголовок начинается не с термина, а с **последствия**: его поймёт и руководитель. Шаги такие точные, что программист повторит их за минуту. А строка «Для бизнеса» объясняет, почему исправлять нужно сегодня.

## Оценка серьёзности и её пределы

CVSS оценивает уязвимость от 0 до 10: \`AV:N\` - по сети, \`PR:L\` - нужен обычный аккаунт, \`C:H\` - сильно страдает конфиденциальность.

| Балл | Уровень | Срок исправления (пример) |
|---|---|---|
| 9.0-10.0 | Критический | 48 часов |
| 7.0-8.9 | Высокий | 2 недели |
| 4.0-6.9 | Средний | 1-2 месяца |
| 0.1-3.9 | Низкий | По плану |

Сроки каждая организация назначает сама. К тому же балл не знает вашей ситуации: Н-03 выше - «средняя», но в счетах есть персональные данные. Поэтому её правильно исправить уже в первую неделю. Такое решение отдельно поясните в отчёте.

## Когда находка считается закрытой

\`\`\`flow
title: От находки до закрытия
actors: Пентестер, Заказчик, Программист
1=>2: Отчёт в зашифрованном виде | В отчёте список уязвимостей. Его нельзя отправлять обычной почтой или в общий чат.
2->3: Задача, ответственный и срок | Задачу без владельца никто не сделает.
3->2: Исправлено | Пока это мнение программиста, а не доказательство.
2->1: Проверьте ещё раз | Повторную проверку (ретест) заранее вписывают в договор.
1x>2: Метод DELETE всё ещё открыт | Исправили только указанный адрес, а та же ошибка осталась в соседнем методе.
3=>1: Причина исправлена в общем коде | Теперь проверка стоит в одном месте для всех методов.
1=>2: Н-03 закрыта | Дату и результат ретеста добавляют в отчёт.
\`\`\`

> **Реальный случай.** В августе 2017 года исследователь Дилан Хулихан сообщил компании Panera Bread, что на её сайте открыты данные клиентов. Они оставались открытыми до апреля 2018 года, то есть восемь месяцев, и сайт отключили только после статьи журналиста Брайана Кребса.

Получить сообщение мало: нужны ответственный, срок и повторная проверка.

## Запомните и проверьте себя

- Одна находка - одна проблема: последствие, место, шаги, исправление.
- В начале отчёта нужна страница для руководителя: выводы без терминов.
- Отмечайте и защиту, которая сработала хорошо, иначе её могут случайно убрать.

\`\`\`check
Q: Исправить сейчас нельзя: система старая, производителя уже нет. Что написать в отчёте?
A: Временные меры: изолировать в сети, ограничить доступ, усилить мониторинг. Оставшийся риск руководитель принимает письменно, и назначается дата пересмотра.
Q: Сканер выдал 300 результатов. Нужно ли перенести в отчёт все?
A: Нет. Сначала каждый проверяют, ложные убирают, а находки с одной причиной объединяют. Полный список кладут в приложение.
\`\`\``,
  },
};
