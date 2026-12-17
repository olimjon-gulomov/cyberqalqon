/** In-depth lesson text for the cloud-security domain. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'cloud-basics': {
    uz: `## Bulutda hamma narsa API soʻrovi

Siz paneldagi "Server yaratish" tugmasini bosdingiz. Aslida brauzer bulutning **API**siga soʻrov yubordi. Terminal va avtomatik skriptlar ham xuddi shunday ishlaydi.

\`\`\`flow
title: Virtual server qanday paydo boʻladi
actors: Siz, Bulut API, IAM, Fizik host
1=>2: Menga bitta server kerak | Soʻrov HTTPS orqali ketadi va sizning kalitingiz bilan imzolanadi.
2->3: Bu odamga ruxsat bormi? | Har bir soʻrov tekshiriladi, hatto siz panelga kirgan boʻlsangiz ham.
3->2: Ha, shu regionda mumkin | Ruxsat boʻlmasa, soʻrov shu yerda rad etiladi.
2->4: Virtual mashinani ishga tushir | Gipervizor fizik serverdan sizga bir ulush ajratadi.
4->2: Tayyor, manzil 10.0.1.15 | Bu ulush boshqa mijozlardan ajratilgan.
2->1: Server ishlayapti | Hammasi bir daqiqa atrofida, odam ishtirokisiz.
\`\`\`

Xulosa muhim: **kalitingiz kimda boʻlsa, server xonangiz ham unda**. U serverlarni yaratadi, nusxalaydi va oʻchiradi. Buning uchun binoga kirish shart emas.

## Region, zona va obraz

| Atama | Nima | Nega muhim |
|---|---|---|
| Region | Bitta hududdagi maʼlumot markazlari guruhi | Maʼlumot qaysi davlatda turishini belgilaydi |
| Zona (*availability zone*) | Region ichidagi alohida markaz | Bittasi ishdan chiqsa, ikkinchisi ishlaydi |
| Obraz (*image*) | Serverning tayyor nusxasi | Eski obraz eski zaifliklarni ham olib keladi |
| Snapshot | Diskning bir lahzadagi nusxasi | Ochiq qolsa, butun disk sizib chiqadi |

Region tanlashdan oldin qonunni tekshiring: ayrim davlatlar fuqarolarning shaxsiy maʼlumotini mamlakat ichida saqlashni talab qiladi.

## Bulutga xos uch xavf

1. **Tezlik ikki tomonga ishlaydi.** Siz bir daqiqada server yaratasiz, hujumchi sizning kalitingiz bilan bir daqiqada yuztasini yaratadi. Hisob-faktura sizga keladi.
2. **Unutilgan resurs.** Loyiha tugadi, sinov serveri esa ochiq va yamoqsiz qoldi.
3. **Hammasi bitta hisobda.** Asosiy tizim va zaxira bitta kalit bilan oʻchiriladi.

> **Haqiqiy voqea.** 2014-yil iyun oyida hujumchi Code Spaces xizmatining bulut boshqaruv paneliga kirdi va pul talab qildi. Kompaniya hisobni qaytarib olishga uringanda, u disklar va zaxira nusxalarning katta qismini oʻchirib yubordi. Zaxira ham oʻsha hisobda edi. Kompaniya faoliyatini toʻxtatdi.

Himoya oddiy: zaxira **boshqa hisobda** tursin, egasi hisobida MFA boʻlsin, xarajat uchun chegara signali qoʻyilsin.

## Eslab qoling va oʻzingizni tekshiring

- Panel, terminal va skript bitta API bilan gaplashadi.
- Region maʼlumot joyini, zona esa ishonchlilikni belgilaydi.
- Har bir resursning egasi va tugash sanasi boʻlsin.

\`\`\`check
Q: Ertalab hisobingizda hech qachon ishlatmagan regionda 40 ta server turibdi. Bu nimaga oʻxshaydi?
A: Kalit oʻgʻirlangan va undan, masalan, kriptovalyuta qazish uchun foydalanishyapti. Kalitni darhol faolsizlantiring, keyin serverlarni va audit logni tekshiring.
Q: Maʼlumot ikkita zonada saqlanadi. Bu zaxira nusxa oʻrnini bosadimi?
A: Yoʻq. Zona bino yoki elektr nosozligidan himoya qiladi. Faylni xato yoki hujum oʻchirsa, oʻchirish ikkala zonaga ham yetadi.
\`\`\``,
    ru: `## В облаке всё - это запрос к API

Вы нажали в панели «Создать сервер». На самом деле браузер отправил запрос к **API** облака. Терминал и автоматические скрипты работают точно так же.

\`\`\`flow
title: Как появляется виртуальный сервер
actors: Вы, API облака, IAM, Физический хост
1=>2: Мне нужен один сервер | Запрос идёт по HTTPS и подписан вашим ключом.
2->3: Этому человеку можно? | Проверяется каждый запрос, даже если вы уже вошли в панель.
3->2: Да, в этом регионе можно | Если разрешения нет, запрос отклонят прямо здесь.
2->4: Запусти виртуальную машину | Гипервизор выделяет вам долю физического сервера.
4->2: Готово, адрес 10.0.1.15 | Эта доля изолирована от других клиентов.
2->1: Сервер работает | Всё заняло около минуты, без участия людей.
\`\`\`

Отсюда важный вывод: **у кого ваш ключ, у того и ваша серверная**. Он может создавать, копировать и удалять серверы. Входить в здание для этого не нужно.

## Регион, зона и образ

| Термин | Что это | Почему важно |
|---|---|---|
| Регион | Группа дата-центров в одной местности | Определяет, в какой стране лежат данные |
| Зона (*availability zone*) | Отдельный дата-центр внутри региона | Если одна зона откажет, работает другая |
| Образ (*image*) | Готовая копия сервера | Старый образ приносит старые уязвимости |
| Снапшот | Копия диска на один момент | Если он открыт всем, утекает весь диск |

Прежде чем выбрать регион, проверьте закон: некоторые страны требуют хранить персональные данные граждан внутри страны.

## Три риска, характерных для облака

1. **Скорость работает в обе стороны.** Вы создаёте сервер за минуту, а атакующий с вашим ключом за ту же минуту создаст сотню. Счёт придёт вам.
2. **Забытый ресурс.** Проект закончился, а тестовый сервер остался открытым и без патчей.
3. **Всё в одном аккаунте.** Основную систему и копии можно удалить одним ключом.

> **Реальный случай.** В июне 2014 года атакующий вошёл в панель управления облаком сервиса Code Spaces и потребовал деньги. Когда компания попыталась вернуть доступ, он удалил большую часть дисков и резервных копий. Копии лежали в том же аккаунте. Компания прекратила работу.

Защита простая: храните копии **в другом аккаунте**, включите MFA для владельца и поставьте сигнал на превышение расходов.

## Запомните и проверьте себя

- Панель, терминал и скрипт общаются с одним и тем же API.
- Регион определяет место хранения данных, зона - надёжность.
- У каждого ресурса должны быть владелец и срок жизни.

\`\`\`check
Q: Утром в вашем аккаунте работают 40 серверов в регионе, которым вы никогда не пользовались. На что это похоже?
A: Ключ украден, и им пользуются, например, для майнинга. Сразу отключите ключ, затем проверьте серверы и audit log.
Q: Данные хранятся в двух зонах. Заменяет ли это резервную копию?
A: Нет. Зоны спасают от аварии в здании или сбоя питания. Если файл удалит ошибка или атака, удаление дойдёт до обеих зон.
\`\`\``,
  },
  'shared-responsibility': {
    uz: `## Chegara qayerdan oʻtadi

Provayder va mijoz orasidagi chegara doim bir joyda turmaydi. Model qancha tayyor boʻlsa, sizdagi ish shuncha kam. Qatlamlarni birma-bir oching: binodan maʼlumotgacha.

\`\`\`stack
title: Kim nimani himoya qiladi
Bino va uskuna | Doim provayder | Qoʻriqlash, elektr, eski disklarni yoʻq qilish. Siz bu yerga kira olmaysiz va kirishingiz shart emas.
Gipervizor | Doim provayder | Mijozlarni bir-biridan ajratadi. Undagi zaiflikni provayder yopadi.
Operatsion tizim | IaaS: siz. PaaS va SaaS: provayder | Virtual server oldingizmi, uni yamash ham sizning ishingiz. Provayder buni eslatmasligi mumkin.
Ilova kodi | IaaS va PaaS: siz. SaaS: provayder | Oʻz kodingizdagi SQL injectionni hech qaysi provayder tuzatib bermaydi.
Hisob va huquqlar | Doim siz | MFA, ishdan ketgan xodim, ortiqcha admin. SaaSda ham shu qoladi.
Maʼlumot | Doim siz | Nimani yuklash, kimga ochish va qancha saqlashni faqat siz hal qilasiz.
\`\`\`

## Uch xizmat, uch xil vazifa

| Xizmat | Provayder qiladi | Siz qilasiz |
|---|---|---|
| Virtual server | Fizik host, disk, tarmoq | OT yamoqlari, firewall, SSH kalitlari |
| Tayyor maʼlumotlar bazasi | OT va baza dasturi yamogʻi, nusxa olish vositasi | Kimga ochiqligi, parollar, nusxani tiklab koʻrish |
| Onlayn pochta | Ilova va serverlar | MFA, fayl ulashish qoidalari, eski hisoblarni yopish |

Ikkinchi satrga eʼtibor bering. Provayder nusxa olish **vositasini** beradi, lekin uni yoqish va tiklanishini sinash sizda qoladi.

Provayderning ISO 27001 sertifikati yoki SOC 2 hisoboti faqat uning qismini tasdiqlaydi. Sizning ochiq bazangiz haqida u yerda hech narsa yozilmagan.

## Devor butun, eshik ochiq

> **Haqiqiy voqea.** 2024-yilda hujumchilar Snowflake maʼlumot platformasidagi koʻplab mijoz hisoblariga kirdi. Tekshiruvda qatnashgan Mandiant 165 ga yaqin tashkilot xabardor qilinganini yozdi. Platformaning oʻzi buzilmagan: hujumchilar kompyuterlardan oldin oʻgʻirlangan parollardan foydalangan. Zarar koʻrgan hisoblarda MFA yoqilmagan edi.

Bu yerda ikki tomon ham saboq oldi:

- **Mijoz** MFAni yoqishi, parollarni almashtirishi va kirishni oʻz tarmogʻi bilan cheklashi mumkin edi.
- **Provayder** xavfsiz sozlamani sukut boʻyicha yoqishi kerak. Voqeadan keyin Snowflake MFAni majburiy qilishga oʻtdi.

Yangi xizmat ulashdan oldin uch savol bering: kim yamaydi, kim nusxa oladi, hodisa boʻlsa kim kimga xabar beradi? Javob shartnomada yozilgan boʻlsin.

## Eslab qoling va oʻzingizni tekshiring

- Hisoblar va maʼlumot har qanday modelda sizda qoladi.
- "Boshqariladigan" xizmat ham sozlamasiz xavfsiz boʻlmaydi.
- Provayder sertifikati sizning sozlamangizni tekshirmaydi.

\`\`\`check
Q: Virtual serveringizdagi Linux ikki yildan beri yamalmagan va buzildi. Provayder aybdormi?
A: Yoʻq. IaaSda operatsion tizim mijoz tomonida. Provayder faqat fizik host va gipervizor uchun javob beradi.
Q: Jamoa serverni tashlab, PaaSga oʻtdi. Qaysi ish kamaydi, qaysisi qoldi?
A: OT yamoqlari provayderga oʻtdi. Ilova kodi, kutubxonalari, hisoblar, sirlar va maʼlumot himoyasi jamoada qoldi.
\`\`\``,
    ru: `## Где проходит граница

Граница между провайдером и клиентом не стоит на месте. Чем более готовый сервис вы берёте, тем меньше работы у вас. Откройте слои по очереди: от здания до данных.

\`\`\`stack
title: Кто что защищает
Здание и оборудование | Всегда провайдер | Охрана, питание, уничтожение старых дисков. Вы сюда не попадёте, да вам и не нужно.
Гипервизор | Всегда провайдер | Отделяет клиентов друг от друга. Уязвимости в нём закрывает провайдер.
Операционная система | IaaS: вы. PaaS и SaaS: провайдер | Взяли виртуальный сервер - патчи тоже на вас. Провайдер может и не напомнить.
Код приложения | IaaS и PaaS: вы. SaaS: провайдер | SQL-инъекцию в вашем коде не исправит ни один провайдер.
Учётки и права | Всегда вы | MFA, уволенный сотрудник, лишний администратор. Даже в SaaS это остаётся вам.
Данные | Всегда вы | Что загрузить, кому открыть и сколько хранить, решаете только вы.
\`\`\`

## Три сервиса, три набора задач

| Сервис | Делает провайдер | Делаете вы |
|---|---|---|
| Виртуальный сервер | Физический хост, диск, сеть | Патчи ОС, firewall, SSH-ключи |
| Управляемая база данных | Патчи ОС и самой базы, инструмент копирования | Кому открыта, пароли, пробное восстановление копии |
| Онлайн-почта | Приложение и серверы | MFA, правила общего доступа, закрытие старых учёток |

Обратите внимание на вторую строку. Провайдер даёт **инструмент** для копий, но включить его и проверить восстановление должны вы.

Сертификат ISO 27001 или отчёт SOC 2 подтверждает только часть провайдера. О вашей открытой базе там нет ни слова.

## Стена цела, дверь открыта

> **Реальный случай.** В 2024 году атакующие вошли во множество клиентских аккаунтов на платформе данных Snowflake. Компания Mandiant, которая участвовала в расследовании, сообщила, что предупредили около 165 организаций. Саму платформу не взломали: использовались пароли, украденные ранее с компьютеров. В пострадавших аккаунтах не была включена MFA.

Урок получили обе стороны:

- **Клиент** мог включить MFA, сменить пароли и разрешить вход только из своей сети.
- **Провайдер** должен включать безопасные настройки по умолчанию. После этих событий Snowflake начала переход к обязательной MFA.

Прежде чем подключить новый сервис, задайте три вопроса: кто ставит патчи, кто делает копии, кто и кого предупреждает при инциденте? Ответы должны быть в договоре.

## Запомните и проверьте себя

- Учётные записи и данные остаются за вами в любой модели.
- «Управляемый» сервис без настройки не становится безопасным.
- Сертификат провайдера не проверяет ваши настройки.

\`\`\`check
Q: Linux на вашем виртуальном сервере не обновляли два года, и его взломали. Виноват провайдер?
A: Нет. В IaaS операционная система на стороне клиента. Провайдер отвечает только за физический хост и гипервизор.
Q: Команда отказалась от сервера и перешла на PaaS. Какой работы стало меньше, а какая осталась?
A: Патчи ОС перешли к провайдеру. Код приложения и его библиотеки, учётные записи, секреты и защита данных остались за командой.
\`\`\``,
  },
  'cloud-identity-and-access': {
    uz: `## Huquq matnini oʻqish: oldin va keyin

Bulutda huquq **siyosat** (*policy*) koʻrinishida yoziladi. Misol AWS formatida. Hisobot oʻqiydigan skriptga mana bunday siyosat berilgan (asosiy qismi):

\`\`\`json
{
  "Effect": "Allow",
  "Action": "s3:*",
  "Resource": "*"
}
\`\`\`

\`s3:*\` - saqlash joyidagi hamma amal, oʻchirish ham. \`Resource: "*"\` - hisobdagi hamma bucket. Skript esa faqat bitta papkani oʻqiydi. Tuzatilgan siyosat:

\`\`\`json
{
  "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::maktab-hisobot/2026/*"
}
\`\`\`

Endi faqat oʻqish mumkin va faqat bitta bucketning bitta papkasidan. Skript kaliti oʻgʻirlansa ham, hujumchi boshqa narsani koʻrmaydi va hech narsani oʻchira olmaydi.

Ikki qoida: ruxsat yozilmagan boʻlsa, javob **yoʻq**. \`Deny\` esa har qanday \`Allow\`dan kuchli.

## Rolni vaqtincha olish

Doimiy kalit oʻgʻirlansa, u oylab ishlaydi. Rol esa kalitni **vaqtincha** beradi.

\`\`\`flow
title: Dasturchi rolni bir soatga oladi
actors: Dasturchi, SSO va MFA, STS, Bucket
1=>2: Login, parol va MFA | Bitta korporativ hisob. Xodim ketsa, uni bir joyda yopish yetarli.
2=>1: Shaxsni tasdiqlovchi token | Bu hali bulutdagi huquq emas, faqat kimligini isbotlaydi.
1=>3: hisobot-oqish rolini bering | STS - vaqtinchalik kalit beradigan xizmat. U rolni kim olishi mumkinligini tekshiradi.
3=>1: Kalit, muddati 1 soat | Muddat oʻtgach kalit oʻzi yaroqsiz boʻladi.
1=>4: 2026/mart.csv faylini oʻqish | Soʻrov vaqtinchalik kalit bilan imzolanadi.
4->1: Fayl | Oʻchirishga urinsa, AccessDenied javobi keladi.
\`\`\`

Serverdagi ilovaga ham shunday rol biriktiriladi. Shunda konfiguratsiya faylida kalit umuman boʻlmaydi.

## Ortiqcha huquqning narxi

> **Haqiqiy voqea.** 2019-yilda Capital One bankidan AQShda 100 million, Kanadada 6 millionga yaqin kishining maʼlumoti oʻgʻirlandi. Hujumchi notoʻgʻri sozlangan WAF orqali serverni oʻz nomidan ichki soʻrov yuborishga majbur qildi (*SSRF*) va server rolining vaqtinchalik kalitini oldi. Bu rol koʻplab bucketlarni koʻrish va oʻqish huquqiga ega edi.

Vaqtinchalik kalit ham yordam bermadi, chunki rolning huquqi keng edi. Saboq: rol bor, lekin uning siyosati ham tor boʻlsin.

Har chorakda tekshiring: 90 kundan beri ishlatilmagan kalitlar, egasi ketgan hisoblar, ichida \`*\` bor siyosatlar.

## Eslab qoling va oʻzingizni tekshiring

- Siyosatda \`*\` koʻrsangiz, nega kerakligini soʻrang.
- Odamga SSO va MFA, ilovaga rol. Doimiy kalit oxirgi chora.
- Root hisobi qulflangan holda turadi: MFA bor, kaliti yoʻq.

\`\`\`check
Q: Bitta siyosat faylni oʻchirishga ruxsat beradi, boshqasi Deny bilan taqiqlaydi. Natija qanday?
A: Taqiq. Aniq yozilgan Deny har doim ustun turadi, Allow soni muhim emas.
Q: Dasturchi ishni tezlashtirish uchun skriptga admin huquqini vaqtincha soʻrayapti. Nima taklif qilasiz?
A: Avval skript qaysi amallarni bajarishini audit logdan koʻraman va faqat oʻshalar uchun rol yozaman. Vaqtincha berilgan admin huquqi koʻpincha doimiy boʻlib qoladi.
\`\`\``,
    ru: `## Читаем права: до и после

Права в облаке записывают в виде **политики** (*policy*). Пример в формате AWS. Скрипту, который читает отчёты, выдали такую (основная часть):

\`\`\`json
{
  "Effect": "Allow",
  "Action": "s3:*",
  "Resource": "*"
}
\`\`\`

\`s3:*\` - любые действия с хранилищем, включая удаление. \`Resource: "*"\` - все bucket в аккаунте. А скрипт читает всего одну папку. Исправленная политика:

\`\`\`json
{
  "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::maktab-hisobot/2026/*"
}
\`\`\`

Теперь можно только читать и только из одной папки одного bucket. Даже если ключ скрипта украдут, атакующий не увидит остального и ничего не удалит.

Два правила: если разрешение не записано, ответ **нет**. А \`Deny\` сильнее любого \`Allow\`.

## Роль на время

Украденный постоянный ключ работает месяцами. Роль выдаёт ключ **на время**.

\`\`\`flow
title: Разработчик берёт роль на один час
actors: Разработчик, SSO и MFA, STS, Bucket
1=>2: Логин, пароль и MFA | Одна корпоративная учётка. Уходит сотрудник - её закрывают в одном месте.
2=>1: Токен, подтверждающий личность | Это ещё не права в облаке, а только доказательство, кто вы.
1=>3: Дайте роль hisobot-oqish | STS - служба временных ключей. Она проверяет, кому можно взять эту роль.
3=>1: Ключ на 1 час | Когда срок выйдет, ключ перестанет работать сам.
1=>4: Прочитать файл 2026/mart.csv | Запрос подписан временным ключом.
4->1: Файл | При попытке удалить придёт ответ AccessDenied.
\`\`\`

Приложению на сервере тоже назначают роль. Тогда в файле конфигурации ключа нет вообще.

## Цена лишних прав

> **Реальный случай.** В 2019 году у банка Capital One украли данные около 100 миллионов человек в США и 6 миллионов в Канаде. Через неверно настроенный WAF атакующий заставил сервер отправить внутренний запрос от своего имени (*SSRF*) и получил временный ключ роли этого сервера. Роль могла просматривать и читать множество bucket.

Временный ключ не спас, потому что права роли были широкими. Урок: мало завести роль, её политика тоже должна быть узкой.

Раз в квартал проверяйте: ключи, которыми не пользовались 90 дней, учётки ушедших сотрудников, политики со знаком \`*\`.

## Запомните и проверьте себя

- Увидели \`*\` в политике - спросите, зачем он там.
- Человеку - SSO и MFA, приложению - роль. Постоянный ключ - крайняя мера.
- Учётка root заперта: MFA есть, ключей нет.

\`\`\`check
Q: Одна политика разрешает удалять файл, другая запрещает через Deny. Что получится?
A: Запрет. Явный Deny всегда важнее, сколько бы Allow ни было.
Q: Разработчик просит временно дать скрипту права администратора, чтобы ускорить работу. Что предложить?
A: Сначала посмотреть в audit log, какие действия выполняет скрипт, и создать роль только для них. Временные права администратора часто остаются навсегда.
\`\`\``,
  },
  'cloud-network-security': {
    uz: `## Soʻrov VPC ichida qanday yuradi

Oddiy veb-ilova uch qismdan iborat. Internetga faqat bittasi qaraydi, qolgan ikkitasi **private subnet**da turadi.

\`\`\`flow
title: Uch qatlamli ilova va bitta hujum
actors: Internet, Load balancer, Ilova, Baza
1=>2: HTTPS, 443-port | Load balancer public subnetda. Tashqariga ochiq yagona nuqta shu.
2->3: 8080-port | Ilova faqat load balancerdan kelgan ulanishni qabul qiladi.
3->4: 5432-port, SQL soʻrov | Baza faqat ilova guruhidan kelgan ulanishni qabul qiladi.
4->3: Natija | Security group holatni eslaydi: javob uchun alohida qoida kerak emas.
1x>4: 5432-portga toʻgʻridan-toʻgʻri | Bazaning ochiq IP manzili ham, internetdan yoʻli ham yoʻq. Ulanish boshlanmaydi.
\`\`\`

Yangilanish yuklash uchun private subnetdagi server internetga **NAT gateway** orqali chiqadi. U orqali ichkariga ulanish boshlab boʻlmaydi.

## Security group: oldin va keyin

Bazaning kirish qoidalari. Tezda sinab koʻrish uchun yozilgan va unutilgan:

| Port | Manba | Izoh |
|---|---|---|
| 5432 | \`0.0.0.0/0\` | butun internet bazaga ulana oladi |
| 22 | \`0.0.0.0/0\` | butun internet SSH parolini terib koʻra oladi |

Tuzatilgandan keyin:

| Port | Manba | Izoh |
|---|---|---|
| 5432 | \`sg-ilova\` | faqat ilova guruhidagi serverlar |
| 22 | qoida yoʻq | admin VPN yoki provayderning sessiya xizmati orqali kiradi |

Manba sifatida IP emas, **guruh nomi** yozilgan. Ilova serveri beshta boʻlib koʻpaysa ham, qoidani oʻzgartirish shart emas.

AWSda ikki xil filtr bor. Security group serverga qoʻyiladi, holatni eslaydi va faqat ruxsat yozadi. Network ACL butun subnetga qoʻyiladi, holatni eslamaydi va taqiq ham yoza oladi.

## Ochiq portni qancha vaqtda topishadi

Hujumchi sizni tanlamaydi. Avtomatik skanerlar butun internetni toʻxtovsiz koʻrib chiqadi.

> **Haqiqiy voqea.** 2017-yil yanvarda hujumchilar internetga parolsiz ochiq turgan minglab MongoDB bazasini topdi. Ular maʼlumotni oʻchirib, oʻrniga pul talab qilgan xabar qoldirdi. Hech qanday murakkab zaiflik kerak boʻlmadi: port ochiq, parol yoʻq edi.

**Chiquvchi** trafikni ham cheklang. Baza serveriga internetga chiqish kerak emas. Buzilsa ham, maʼlumotni tashqariga joʻnatish qiyinlashadi. **Flow logs** esa kim kimga ulanganini yozib boradi.

## Eslab qoling va oʻzingizni tekshiring

- Internetga faqat load balancer qaraydi.
- \`0.0.0.0/0\` ochiq saytning 80 va 443-portlari uchun, boshqaruv va baza portlari uchun emas.
- Qoidada IP oʻrniga guruh nomini ishlating.

\`\`\`check
Q: Baza private subnetda, lekin security groupda 5432 uchun 0.0.0.0/0 yozilgan. Hozir xavf yoʻqmi?
A: Internetdan yoʻl yoʻq, lekin VPC ichidagi har qanday buzilgan server bazaga ulana oladi. Marshrut oʻzgarsa, baza ochilib ham qoladi. Qoidani toraytirish kerak.
Q: Dasturchi uydan ishlayapti va 22-portni oʻz IPsi uchun ochishni soʻrayapti. Yaxshiroq yoʻl bormi?
A: Ha: VPN yoki provayderning sessiya xizmati, MFA bilan. Uydagi IP oʻzgarib turadi, eski qoidalar esa yigʻilib, begona odamga ochiq qoladi.
\`\`\``,
    ru: `## Как запрос идёт внутри VPC

Обычное веб-приложение состоит из трёх частей. В интернет смотрит только одна, остальные две стоят в **private subnet**.

\`\`\`flow
title: Трёхуровневое приложение и одна атака
actors: Интернет, Load balancer, Приложение, База
1=>2: HTTPS, порт 443 | Load balancer стоит в public subnet. Это единственная точка, открытая наружу.
2->3: Порт 8080 | Приложение принимает подключения только от load balancer.
3->4: Порт 5432, SQL-запрос | База принимает подключения только от группы приложения.
4->3: Результат | Security group помнит состояние: отдельное правило для ответа не нужно.
1x>4: Напрямую на порт 5432 | У базы нет ни публичного IP, ни маршрута из интернета. Соединение не начнётся.
\`\`\`

За обновлениями сервер из private subnet выходит в интернет через **NAT gateway**. Начать подключение внутрь через него нельзя.

## Security group: до и после

Входящие правила базы. Их написали для быстрой проверки и забыли:

| Порт | Источник | Что это значит |
|---|---|---|
| 5432 | \`0.0.0.0/0\` | к базе может подключиться весь интернет |
| 22 | \`0.0.0.0/0\` | весь интернет может подбирать пароль к SSH |

После исправления:

| Порт | Источник | Что это значит |
|---|---|---|
| 5432 | \`sg-ilova\` | только серверы из группы приложения |
| 22 | правила нет | админ входит через VPN или службу сеансов провайдера |

Источником указан не IP, а **имя группы**. Даже если серверов приложения станет пять, менять правило не придётся.

В AWS есть два вида фильтров. Security group ставят на сервер, она помнит состояние и содержит только разрешения. Network ACL ставят на всю подсеть, он состояния не помнит, зато умеет запрещать.

## Как быстро находят открытый порт

Атакующий не выбирает именно вас. Автоматические сканеры непрерывно обходят весь интернет.

> **Реальный случай.** В январе 2017 года атакующие нашли тысячи баз MongoDB, открытых в интернет без пароля. Они удаляли данные и оставляли вместо них записку с требованием денег. Сложная уязвимость не понадобилась: порт был открыт, а пароля не было.

Ограничьте и **исходящий** трафик. Серверу базы незачем выходить в интернет. Даже если его взломают, вынести данные наружу будет труднее. А **flow logs** записывают, кто к кому подключался.

## Запомните и проверьте себя

- В интернет смотрит только load balancer.
- \`0.0.0.0/0\` годится для портов 80 и 443 открытого сайта, но не для портов управления и базы.
- В правилах указывайте имя группы вместо IP.

\`\`\`check
Q: База стоит в private subnet, но в security group для 5432 записано 0.0.0.0/0. Риска сейчас нет?
A: Из интернета пути нет, но к базе может подключиться любой взломанный сервер внутри VPC. А если изменится маршрут, база окажется открытой. Правило нужно сузить.
Q: Разработчик работает из дома и просит открыть порт 22 для своего IP. Есть ли вариант лучше?
A: Да: VPN или служба сеансов провайдера, вместе с MFA. Домашний IP меняется, а старые правила копятся и остаются открытыми для чужих людей.
\`\`\``,
  },
  'cloud-storage-security': {
    uz: `## Bucket kimga koʻrinadi?

Javob bucket siyosatida yoziladi. Misol AWS formatida. Dasturchi faylni saytda koʻrsatmoqchi boʻlib shunday yozgan:

\`\`\`json
{
  "Effect": "Allow",
  "Principal": "*",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::maktab-hujjatlar/*"
}
\`\`\`

\`Principal: "*"\` - dunyodagi istalgan odam, loginsiz ham. \`/*\` esa faqat kerakli rasm emas, bucketdagi **hamma** fayl. Tuzatilgan qismi:

\`\`\`json
  "Principal": { "AWS": "arn:aws:iam::111122223333:role/hisobot-ilova" },
\`\`\`

Endi fayllarni faqat bitta ilovaning roli oʻqiydi. Yana bitta umumiy saqlagich bor, u xato siyosatni ham toʻsib qoladi (natija qisqartirilgan):

\`\`\`bash
$ aws s3api get-public-access-block --bucket maktab-hujjatlar
"BlockPublicAcls": true,
"IgnorePublicAcls": true,
"BlockPublicPolicy": true,
"RestrictPublicBuckets": true
\`\`\`

Toʻrttasi ham \`true\` boʻlsin. AWS 2023-yil apreldan buni yangi bucketlarda oʻzi yoqadi, eskilarini esa tekshirish kerak.

## Faylni ochmasdan ulashish

Foydalanuvchiga bitta shartnoma kerak boʻlsa, bucketni ochish shart emas. Ilova **imzolangan vaqtinchalik havola** beradi.

\`\`\`flow
title: Bitta fayl uchun 15 daqiqalik havola
actors: Mijoz, Ilova, Bucket, Begona
1=>2: Shartnomamni koʻrsating | Ilova avval bu hujjat aynan shu mijozniki ekanini tekshiradi.
2=>1: Havola, 15 daqiqa amal qiladi | Havolada fayl nomi, muddat va imzo bor. Uni oʻzgartirsangiz, imzo mos kelmaydi.
1=>3: GET soʻrovi imzo bilan | Bucket yopiq, lekin imzo va muddat toʻgʻri.
3->1: shartnoma.pdf | Mijoz faqat shu bitta faylni oldi.
4x>3: Ertasiga oʻsha havola | Muddat tugagan, javob 403. Lekin 15 daqiqa ichida havolani olgan har kim faylni ochadi.
\`\`\`

## Shifrlash nimadan himoya qilmaydi

| Himoya | Nimadan saqlaydi | Nimadan saqlamaydi |
|---|---|---|
| Saqlashda shifrlash | Oʻgʻirlangan diskdan | Ochiq bucketdan: tizim faylni oʻqishga haqli odamga oʻzi ochib beradi |
| TLS | Yoʻlda oʻqishdan | Notoʻgʻri siyosatdan |
| Versiyalash | Tasodifiy oʻchirish va ustidan yozishdan | Versiyalarni ham oʻchira oladigan admindan |
| Object lock | Muddat tugaguncha oʻchirishdan | Maʼlumot oʻqilishidan |

> **Haqiqiy voqea.** 2017-yil iyunda tadqiqotchi Deep Root Analytics kompaniyasining ochiq S3 bucketini topdi. Unda AQShdagi 198 millionga yaqin saylovchi haqidagi maʼlumot parolsiz turgan edi. Hech kim hech narsani buzmagan, manzilni bilish yetarli boʻlgan.

## Eslab qoling va oʻzingizni tekshiring

- \`Principal: "*"\` koʻrsangiz, bu bucket hammaga ochiq.
- Bitta fayl kerakmi? Qisqa muddatli imzolangan havola bering.
- Zaxira bucketi alohida hisobda, object lock bilan tursin.

\`\`\`check
Q: Bucket nomi uzun va tasodifiy, uni topib boʻlmaydi. Ochiq qoldirsa boʻladimi?
A: Yoʻq. Nom havolalarda, loglarda va kodda koʻrinib qoladi. Nomni yashirish himoya emas, huquqni yopish himoya.
Q: Hamma fayl shifrlangan, lekin bucket ochiq edi. Maʼlumot sizib chiqdimi?
A: Ha, agar ochiq siyosat shifr kalitidan foydalanishga ham yoʻl bergan boʻlsa. Oddiy sukut boʻyicha shifrlashda bucket faylni ochib, soʻragan odamga oʻqiladigan holda beradi.
\`\`\``,
    ru: `## Кто видит этот bucket?

Ответ записан в политике bucket. Пример в формате AWS. Разработчик хотел показать файл на сайте и написал так:

\`\`\`json
{
  "Effect": "Allow",
  "Principal": "*",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::maktab-hujjatlar/*"
}
\`\`\`

\`Principal: "*"\` - любой человек в мире, даже без входа. А \`/*\` - не одна нужная картинка, а **все** файлы в bucket. Исправленная часть:

\`\`\`json
  "Principal": { "AWS": "arn:aws:iam::111122223333:role/hisobot-ilova" },
\`\`\`

Теперь файлы читает только роль одного приложения. Есть и общий предохранитель, который перекрывает даже ошибочную политику (вывод сокращён):

\`\`\`bash
$ aws s3api get-public-access-block --bucket maktab-hujjatlar
"BlockPublicAcls": true,
"IgnorePublicAcls": true,
"BlockPublicPolicy": true,
"RestrictPublicBuckets": true
\`\`\`

Все четыре значения должны быть \`true\`. С апреля 2023 года AWS сам включает это для новых bucket, а старые нужно проверить.

## Поделиться файлом, не открывая bucket

Если пользователю нужен один договор, открывать bucket незачем. Приложение выдаёт **подписанную временную ссылку**.

\`\`\`flow
title: Ссылка на один файл на 15 минут
actors: Клиент, Приложение, Bucket, Посторонний
1=>2: Покажите мой договор | Сначала приложение проверяет, что документ принадлежит именно этому клиенту.
2=>1: Ссылка, действует 15 минут | В ссылке есть имя файла, срок и подпись. Измените что-то - подпись не сойдётся.
1=>3: GET-запрос с подписью | Bucket закрыт, но подпись и срок верны.
3->1: shartnoma.pdf | Клиент получил только этот файл.
4x>3: Та же ссылка на следующий день | Срок вышел, ответ 403. Но в течение 15 минут файл откроет любой, у кого есть ссылка.
\`\`\`

## От чего шифрование не спасает

| Защита | От чего спасает | От чего не спасает |
|---|---|---|
| Шифрование при хранении | От кражи диска | От открытого bucket: система сама расшифрует файл тому, кто вправе его читать |
| TLS | От чтения по дороге | От неверной политики |
| Версионирование | От случайного удаления и перезаписи | От админа, который может удалить и версии |
| Object lock | От удаления до конца срока | От чтения данных |

> **Реальный случай.** В июне 2017 года исследователь нашёл открытый S3 bucket компании Deep Root Analytics. В нём без пароля лежали данные примерно 198 миллионов избирателей США. Никто ничего не взламывал: достаточно было знать адрес.

## Запомните и проверьте себя

- Видите \`Principal: "*"\` - bucket открыт всем.
- Нужен один файл? Дайте подписанную ссылку на короткий срок.
- Bucket с резервными копиями держите в отдельном аккаунте, с object lock.

\`\`\`check
Q: У bucket длинное случайное имя, угадать его нельзя. Можно оставить его открытым?
A: Нет. Имя попадает в ссылки, логи и код. Скрытое имя - не защита, защита - закрытый доступ.
Q: Все файлы были зашифрованы, но bucket был открыт. Утекли ли данные?
A: Да, если открытая политика позволяла пользоваться и ключом шифрования. При обычном шифровании по умолчанию bucket сам расшифрует файл и отдаст его в читаемом виде.
\`\`\``,
  },
  'cloud-monitoring-and-hardening': {
    uz: `## Audit log yozuvini oʻqish

Bulutdagi har bir boshqaruv amali yozib boriladi. AWSda bu xizmat CloudTrail deb ataladi. Qisqartirilgan yozuv:

\`\`\`json
{
  "eventTime": "2026-03-04T02:41:10Z",
  "eventName": "RunInstances",
  "awsRegion": "ap-southeast-1",
  "sourceIPAddress": "203.0.113.45",
  "userIdentity": { "userName": "deploy-bot", "accessKeyId": "AKIA...EXAMPLE" }
}
\`\`\`

- \`eventName\` - nima qilindi: yangi serverlar ishga tushirildi.
- \`awsRegion\` - qayerda: kompaniya bu regionda hech qachon ishlamagan.
- \`sourceIPAddress\` - qayerdan: bu bizning ofis yoki CI serveri emas.
- \`userIdentity\` - kimning kaliti bilan: kod joylaydigan bot, u server yaratmasligi kerak.

Har bir maydon alohida oddiy koʻrinadi, birga esa oʻgʻirlangan kalitni koʻrsatadi. CloudTrail tarixi sukut boʻyicha 90 kun turadi. Uzoqroq saqlash uchun yozuvlarni alohida hisobdagi bucketga yuboring. Bucketdagi faylni oʻqish kabi amallar (*data events*) sukut boʻyicha yozilmaydi, ularni alohida yoqish kerak.

## Sizgan kalit: tungi ssenariy

\`\`\`flow
title: Kalit GitHubga tushdi, keyin nima boʻldi
actors: Dasturchi, Ochiq repo, Bot, Bulut, Navbatchi
1->2: Kod ichida AKIA...EXAMPLE | Kalit sozlama faylida qolib ketgan va commitga tushgan.
3x>2: Yangi commitlarni qidirish | Botlar ochiq kodni toʻxtovsiz tekshiradi, kalit daqiqalar ichida topilishi mumkin.
3x>4: 40 ta server ishga tushirildi | Maqsad kriptovalyuta qazish, pulini esa siz toʻlaysiz.
4->5: Signal: notanish region | Qoida audit logdagi RunInstances hodisasini ushladi.
5=>4: Kalit faolsizlantirildi | Birinchi qadam shu. Commitni oʻchirish yordam bermaydi, nusxa allaqachon olingan.
5->4: Bu kalit yana nima qildi? | Audit logdan yangi hisoblar, kalitlar va serverlar qidiriladi va olib tashlanadi.
5=>1: Kalit oʻrniga vaqtinchalik rol | CI tizimi kalitsiz, qisqa muddatli token bilan ishlaydi.
\`\`\`

## Nimaga signal qoʻyish kerak

| Hodisa | Nega shubhali |
|---|---|
| Root hisobi bilan kirish | Kundalik ishda u umuman ishlatilmaydi |
| \`StopLogging\` | Kimdir audit logni toʻxtatyapti |
| \`CreateAccessKey\` | Hujumchi oʻziga zaxira eshik ochayotgan boʻlishi mumkin |
| Security groupga \`0.0.0.0/0\` qoʻshildi | Port butun internetga ochildi |
| Kunlik xarajat keskin oshdi | Birinchi koʻrinadigan belgi ham shu boʻlishi mumkin |

Mustahkamlash shu signallarni kamaytiradi: ishlatilmaydigan regionlarni butunlay taqiqlang, sozlamalarni kod shaklida (**IaC**) saqlang va qoʻlda qilingan oʻzgarishni avtomatik toping.

> **Haqiqiy voqea.** 2018-yil fevralda RedLock tadqiqotchilari Teslaning parolsiz ochiq Kubernetes panelini topdi. Uning ichida bulut kalitlari turgan edi, hujumchilar esa serverda kriptovalyuta qazigan. Ular sezilmaslik uchun protsessorni ataylab kam yuklagan.

## Eslab qoling va oʻzingizni tekshiring

- Yozuvda toʻrt savolga javob qidiring: nima, qayerda, qayerdan, kim.
- Kalit sizdimi: avval faolsizlantiring, keyin tekshiring.
- Log bor, signal yoʻq boʻlsa, hujumni hisob-fakturadan bilib qolasiz.

\`\`\`check
Q: Dasturchi kalitni ochiq repoga yubordi, besh daqiqadan keyin commitni oʻchirdi. Yetarlimi?
A: Yoʻq. Kalitni nusxalab olishgan boʻlishi mumkin, commit tarixda ham qoladi. Kalitni faolsizlantirib, audit logda u bilan nima qilinganini tekshirish kerak.
Q: Nega audit log asosiy hisobda emas, alohida hisobda saqlanadi?
A: Asosiy hisobni egallagan hujumchi logni ham oʻchira oladi. Alohida hisobga u faqat yozuv yuboradi, oʻchirish huquqi yoʻq.
\`\`\``,
    ru: `## Читаем запись audit log

Каждое управляющее действие в облаке записывается. В AWS эта служба называется CloudTrail. Сокращённая запись:

\`\`\`json
{
  "eventTime": "2026-03-04T02:41:10Z",
  "eventName": "RunInstances",
  "awsRegion": "ap-southeast-1",
  "sourceIPAddress": "203.0.113.45",
  "userIdentity": { "userName": "deploy-bot", "accessKeyId": "AKIA...EXAMPLE" }
}
\`\`\`

- \`eventName\` - что сделали: запустили новые серверы.
- \`awsRegion\` - где: компания никогда не работала в этом регионе.
- \`sourceIPAddress\` - откуда: это не наш офис и не сервер CI.
- \`userIdentity\` - чьим ключом: это бот для выкладки кода, создавать серверы он не должен.

По отдельности каждое поле выглядит обычным, а вместе они указывают на украденный ключ. История CloudTrail по умолчанию хранится 90 дней. Чтобы хранить дольше, отправляйте записи в bucket в отдельном аккаунте. Чтение файлов из bucket и похожие действия (*data events*) по умолчанию не записываются, их включают отдельно.

## Утёкший ключ: ночной сценарий

\`\`\`flow
title: Ключ попал на GitHub, что было дальше
actors: Разработчик, Репозиторий, Бот, Облако, Дежурный
1->2: В коде остался AKIA...EXAMPLE | Ключ забыли в файле настроек, и он попал в коммит открытого репозитория.
3x>2: Поиск по новым коммитам | Боты непрерывно проверяют открытый код, ключ могут найти за минуты.
3x>4: Запущено 40 серверов | Цель - майнинг криптовалюты, а платите за него вы.
4->5: Сигнал: незнакомый регион | Правило поймало событие RunInstances в audit log.
5=>4: Ключ отключён | Это первый шаг. Удалять коммит бесполезно, копию уже сняли.
5->4: Что ещё делал этот ключ? | В audit log ищут новые учётки, ключи и серверы и удаляют их.
5=>1: Вместо ключа временная роль | CI работает без постоянного ключа, с коротким токеном.
\`\`\`

## На что ставить сигналы

| Событие | Почему подозрительно |
|---|---|
| Вход под root | В повседневной работе им не пользуются вообще |
| \`StopLogging\` | Кто-то останавливает audit log |
| \`CreateAccessKey\` | Атакующий мог сделать себе запасной вход |
| В security group добавили \`0.0.0.0/0\` | Порт открыли всему интернету |
| Резко выросли расходы за день | Иногда это первый заметный признак |

Укрепление уменьшает число таких сигналов: полностью запретите регионы, которыми не пользуетесь, храните настройки в виде кода (**IaC**) и автоматически находите изменения, сделанные вручную.

> **Реальный случай.** В феврале 2018 года исследователи RedLock нашли панель Kubernetes компании Tesla, открытую без пароля. Внутри лежали ключи от облака, а атакующие майнили на сервере криптовалюту. Чтобы их не заметили, они намеренно слабо загружали процессор.

## Запомните и проверьте себя

- Ищите в записи ответы на четыре вопроса: что, где, откуда, кто.
- Ключ утёк: сначала отключите, потом разбирайтесь.
- Если логи есть, а сигналов нет, об атаке вы узнаете из счёта.

\`\`\`check
Q: Разработчик отправил ключ в открытый репозиторий и через пять минут удалил коммит. Этого достаточно?
A: Нет. Ключ уже могли скопировать, да и в истории коммит остаётся. Нужно отключить ключ и проверить в audit log, что с ним делали.
Q: Почему audit log хранят не в основном аккаунте, а в отдельном?
A: Захватив основной аккаунт, атакующий сможет удалить и логи. В отдельный аккаунт он может только отправлять записи, прав на удаление там нет.
\`\`\``,
  },
};
