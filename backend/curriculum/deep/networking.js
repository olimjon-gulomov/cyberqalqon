/** In-depth lesson text for the networking domain. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'intro-to-networking': {
    uz: `## Paketning uydan serverga yoʻli

Tarmoq maʼlumotni yaxlit uzatmaydi, uni **paket**larga boʻladi. Bitta paket odatda 1500 baytdan oshmaydi, shuning uchun 100 KB rasm taxminan 70 ta paketga aylanadi. Har bir paketga yuboruvchi va qabul qiluvchi manzili yoziladi.

\`\`\`flow
title: Telefon example.com sahifasini ochadi
actors: Telefon, Uy routeri, Provayder, Server
1->2: Paket: example.com serveriga | Telefon bu manzil oʻz tarmogʻida emasligini koʻradi va paketni routerga beradi.
2->3: Paket uy tarmogʻidan chiqadi | Router LAN va tashqi tarmoq chegarasida turadi.
3->4: Paket serverga yetadi | Yoʻlda oʻnlab router boʻlishi mumkin. Har biri faqat keyingi qadamni tanlaydi.
4->3: Javob: sahifa paketlari | Server sahifani boʻlaklarga boʻladi va har biriga tartib raqamini qoʻyadi.
3->2: Javob uy manziliga qaytadi | Paketlar turli yoʻldan kelishi mumkin, bu normal holat.
2->1: Paketlar telefonga yetdi | Telefon ularni raqami boʻyicha yigʻadi va sahifani koʻrsatadi.
\`\`\`

Hech bir qurilma butun yoʻlni bilmaydi. Shu sababli bitta kabel uzilsa, routerlar paketlarni aylanma yoʻldan yuborishi mumkin.

## Tezlik va kechikishni oʻlchash

Bu ikki koʻrsatkich bir xil emas:

- **Oʻtkazish qobiliyati** (*bandwidth*): bir soniyada qancha maʼlumot oʻtadi. Provayder uni mega**bit**da yozadi, fayl hajmi esa mega**bayt**da oʻlchanadi. 1 bayt = 8 bit, demak 100 Mbit/s = 12,5 MB/s va 1 GB fayl kamida 80 soniyada yuklanadi.
- **Kechikish** (*latency*): paket borib qaytishiga ketgan vaqt. Qoʻngʻiroq va oʻyin uchun aynan shu muhim.

\`\`\`bash
$ ping -c 3 example.com
PING example.com (203.0.113.20) 56(84) bytes of data.
64 bytes from 203.0.113.20: icmp_seq=1 ttl=52 time=84.1 ms
64 bytes from 203.0.113.20: icmp_seq=2 ttl=52 time=83.7 ms
64 bytes from 203.0.113.20: icmp_seq=3 ttl=52 time=85.0 ms

3 packets transmitted, 3 received, 0% packet loss, time 2003ms
\`\`\`

- \`ttl=52\`: har bir router bu sondan 1 ayiradi. Server 64 dan boshlagan boʻlsa, yoʻlda 12 ta router bor.
- \`time=84.1 ms\`: kechikish. Uy tarmogʻi ichida u odatda bir necha millisekund boʻladi.
- \`0% packet loss\`: hamma paket qaytdi. Yoʻqotish bir necha foizga chiqsa, qoʻngʻiroqda ovoz uzila boshlaydi.

Windowsda buyruq \`ping -n 3 example.com\` koʻrinishida yoziladi.

## Bitta zaif nuqta butun tarmoqni ochadi

Hujumchi eng himoyalangan serverdan boshlamaydi. U eng zaif qurilma yoki hisobni topadi va ichkarida undan keyingisiga oʻtadi.

| Zaif nuqta | Nima boʻladi | Himoya |
|---|---|---|
| Zavod paroli qolgan router | Begona odam tarmoq sozlamasini oʻzgartiradi | Yangi parol va yangilangan proshivka |
| Yangilanmagan kamera yoki televizor | U orqali boshqa qurilmalarga yoʻl ochiladi | Aqlli qurilmalar uchun alohida Wi-Fi |
| Mehmonning zararlangan telefoni | Virus LAN ichiga kiradi | Mehmon tarmogʻi |

> **Haqiqiy voqea.** 2013-yil oxirida hujumchilar AQSHdagi Target doʻkonlari tarmogʻiga sovitish tizimlariga xizmat koʻrsatadigan pudratchining oʻgʻirlangan hisobi orqali kirdi. Ular kassalargacha yetib bordi va taxminan 40 million bank kartasi maʼlumotini oʻgʻirladi. Xulosa: pudratchi kiradigan qism va kassalar bir-biridan ajratilgan boʻlishi kerak.

## Eslab qoling va oʻzingizni tekshiring

- Maʼlumot paketlarga boʻlinadi, har bir router faqat keyingi qadamni tanlaydi.
- Megabitni megabaytga aylantirish uchun 8 ga boʻling.
- Yuqori tezlik past kechikish degani emas.
- Tarmoq himoyasi uning eng zaif qurilmasicha boʻladi.

## Uy tarmogʻi xaritasi

Qurilmalar orasida paketlar qanday yurishini kuzating va begona manzilga yashirincha ulanayotgan qurilmani toping.

\`\`\`lab
network
\`\`\`

\`\`\`check
Q: Internet tezligi 200 Mbit/s. 3 GB filmni yuklash kamida qancha vaqt oladi?
A: 200 / 8 = 25 MB/s. 3000 MB / 25 = 120 soniya, yaʼni 2 daqiqa. Amalda biroz koʻproq vaqt ketadi.
Q: Server pingga javob bermayapti, lekin sayt brauzerda ochilyapti. Bu nosozlikmi?
A: Yoʻq. Ping ICMP protokolidan foydalanadi va uni firewall toʻsgan boʻlishi mumkin. Sayt esa boshqa protokol orqali ishlaydi.
\`\`\`
`,
    ru: `## Путь пакета из дома до сервера

Сеть не передаёт данные одним куском, она делит их на **пакеты**. Один пакет обычно не больше 1500 байт, поэтому картинка на 100 КБ превращается примерно в 70 пакетов. На каждом пакете указаны адреса отправителя и получателя.

\`\`\`flow
title: Телефон открывает страницу example.com
actors: Телефон, Домашний роутер, Провайдер, Сервер
1->2: Пакет для сервера example.com | Телефон видит, что адрес не из его сети, и отдаёт пакет роутеру.
2->3: Пакет выходит из домашней сети | Роутер стоит на границе LAN и внешней сети.
3->4: Пакет доходит до сервера | По пути могут быть десятки роутеров. Каждый выбирает только следующий шаг.
4->3: Ответ: пакеты страницы | Сервер режет страницу на части и нумерует каждую.
3->2: Ответ идёт на домашний адрес | Пакеты могут прийти разными путями, это нормально.
2->1: Пакеты дошли до телефона | Телефон собирает их по номерам и показывает страницу.
\`\`\`

Ни одно устройство не знает весь маршрут целиком. Поэтому, если один кабель оборвётся, роутеры могут отправить пакеты в обход.

## Измеряем скорость и задержку

Это два разных показателя:

- **Пропускная способность** (*bandwidth*): сколько данных проходит за секунду. Провайдер указывает её в мега**битах**, а размер файла измеряют в мега**байтах**. 1 байт = 8 бит, значит 100 Мбит/с = 12,5 МБ/с, и файл в 1 ГБ будет качаться не меньше 80 секунд.
- **Задержка** (*latency*): время, за которое пакет доходит туда и обратно. Для звонков и игр важна именно она.

\`\`\`bash
$ ping -c 3 example.com
PING example.com (203.0.113.20) 56(84) bytes of data.
64 bytes from 203.0.113.20: icmp_seq=1 ttl=52 time=84.1 ms
64 bytes from 203.0.113.20: icmp_seq=2 ttl=52 time=83.7 ms
64 bytes from 203.0.113.20: icmp_seq=3 ttl=52 time=85.0 ms

3 packets transmitted, 3 received, 0% packet loss, time 2003ms
\`\`\`

- \`ttl=52\`: каждый роутер вычитает из этого числа 1. Если сервер начал с 64, на пути 12 роутеров.
- \`time=84.1 ms\`: задержка. Внутри домашней сети она обычно составляет несколько миллисекунд.
- \`0% packet loss\`: все пакеты вернулись. При потерях в несколько процентов голос в звонке начинает прерываться.

В Windows команда выглядит так: \`ping -n 3 example.com\`.

## Одно слабое место открывает всю сеть

Злоумышленник не начинает с самого защищённого сервера. Он находит самое слабое устройство или аккаунт и уже изнутри идёт дальше.

| Слабое место | Что происходит | Защита |
|---|---|---|
| Роутер с заводским паролем | Чужой человек меняет настройки сети | Новый пароль и свежая прошивка |
| Камера или телевизор без обновлений | Через них открывается путь к другим устройствам | Отдельный Wi-Fi для умных устройств |
| Заражённый телефон гостя | Вирус попадает внутрь LAN | Гостевая сеть |

> **Реальный случай.** В конце 2013 года злоумышленники вошли в сеть американских магазинов Target через украденный аккаунт подрядчика, который обслуживал системы охлаждения. Они добрались до касс и украли данные примерно 40 миллионов банковских карт. Вывод: зона, куда заходит подрядчик, и кассы должны быть отделены друг от друга.

## Запомните и проверьте себя

- Данные делятся на пакеты, а каждый роутер выбирает только следующий шаг.
- Чтобы перевести мегабиты в мегабайты, разделите на 8.
- Высокая скорость не означает низкую задержку.
- Сеть защищена настолько, насколько защищено её самое слабое устройство.

## Карта домашней сети

Проследите, как пакеты ходят между устройствами, и найдите то, что тайно связывается с чужим адресом.

\`\`\`lab
network
\`\`\`

\`\`\`check
Q: Скорость интернета 200 Мбит/с. Сколько минимум займёт загрузка фильма на 3 ГБ?
A: 200 / 8 = 25 МБ/с. 3000 МБ / 25 = 120 секунд, то есть 2 минуты. На практике чуть дольше.
Q: Сервер не отвечает на ping, но сайт в браузере открывается. Это поломка?
A: Нет. Ping использует протокол ICMP, и его мог закрыть файрвол. Сайт работает по другому протоколу.
\`\`\`
`,
  },

  'ip-addresses': {
    uz: `## Qurilma manzilni qayerdan oladi

IPv4 manzil aslida 32 bitli bitta son. Biz uni oʻqish oson boʻlishi uchun 8 bitdan toʻrt qismga boʻlib yozamiz. 32 bit bilan taxminan 4,3 milliard manzil yozish mumkin, bu dunyodagi qurilmalarga yetmaydi. Shu sababli 128 bitli **IPv6** paydo boʻldi, masalan \`2001:db8::34\`.

Telefonga manzilni odatda hech kim qoʻlda yozmaydi. Uni **DHCP** xizmati ijaraga beradi:

\`\`\`flow
title: Telefon Wi-Fi tarmogʻida manzil oladi
actors: Telefon, Router (DHCP)
1->2: Discover: DHCP server bormi? | Telefonda hali manzil yoʻq, shuning uchun soʻrov butun tarmoqqa yuboriladi.
2->1: Offer: 192.168.1.34 boʻsh | Router boʻsh manzilni taklif qiladi.
1->2: Request: shu manzilni olaman | Telefon taklifni qabul qilganini aytadi.
2->1: Ack: 24 soatga seniki | Manzil bilan birga maska, gateway va DNS server ham beriladi.
\`\`\`

## Oʻz manzilingizni oʻqing

\`\`\`bash
$ ip -4 addr show wlan0
3: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP
    inet 192.168.1.34/24 brd 192.168.1.255 scope global dynamic wlan0
       valid_lft 85921sec preferred_lft 85921sec
$ ip route show default
default via 192.168.1.1 dev wlan0 proto dhcp
\`\`\`

- \`192.168.1.34/24\`: sizning manzilingiz. \`/24\` birinchi uch son tarmoqni bildirishini aytadi.
- \`brd 192.168.1.255\`: tarmoqdagi hammaga birdan yuborish manzili.
- \`valid_lft 85921sec\`: ijara muddatidan deyarli 24 soat qoldi.
- \`default via 192.168.1.1\`: boshqa tarmoqlarga ketadigan paketlar shu routerga beriladi.

Windowsda \`ipconfig\`, macOSda \`ifconfig en0\` ishlatiladi. Baʼzi manzillar alohida maʼnoga ega:

| Manzil | Maʼnosi |
|---|---|
| \`127.0.0.1\` | Kompyuterning oʻzi (*localhost*) |
| \`169.254.x.x\` | DHCP javob bermadi, qurilma manzilni oʻzi tanladi |
| \`100.64.0.0/10\` | Provayder bir ochiq IPni koʻp mijozga boʻlib beryapti (CGNAT) |

Laboratoriyaga \`192.168.1.34\` ni yozing va prefiksni \`/24\` dan \`/28\` ga suring. Xostlar oraligʻiga qarang: router \`192.168.1.1\` endi sizning tarmogʻingizda emas, yaʼni notoʻgʻri prefiks internetni uzib qoʻyadi.

\`\`\`lab
subnet
\`\`\`

## IP manzil hujumchiga nima beradi

Ochiq IP manzildan provayder va taxminiy shaharni bilish mumkin, lekin uy manzilini emas. Asosiy xavf boshqa joyda: ochiq manzillarni robotlar kechayu kunduz skanerlaydi.

| Xavf | Himoya |
|---|---|
| Kamera yoki router paneli internetga ochiq | Port ochishni (*port forwarding*, UPnP) oʻchirish |
| Umumiy Wi-Fida qoʻshni qurilma sizni koʻradi | Windowsda «Public network» profili, firewall yoqilgan |
| Paketda soxta yuboruvchi IP (*spoofing*) | IP manzilga parol oʻrnida ishonmaslik |

> **Haqiqiy voqea.** 2016-yilda Mirai botneti tasodifiy ochiq IPv4 manzillarni skanerladi va zavod paroli oʻzgartirilmagan kamera hamda routerlarga Telnet orqali kirdi. Egalari hech narsani bosmagan edi: qurilmaning internetga ochiq turishi yetarli boʻldi.

## Eslab qoling va oʻzingizni tekshiring

- DHCP tartibi: Discover → Offer → Request → Ack.
- Manzil ijaraga beriladi, shuning uchun u oʻzgarishi mumkin.
- Logdagi ochiq IP bitta odamni emas, koʻpincha butun uy yoki ofisni koʻrsatadi.

\`\`\`check
Q: Noutbukda 169.254.17.8 manzili chiqdi va internet ishlamayapti. Nimadan boshlaysiz?
A: DHCP javob bermagan. Wi-Fi yoki kabel ulanishini tekshiring, keyin routerni koʻring: DHCP oʻchgan yoki boʻsh manzil qolmagan boʻlishi mumkin.
Q: Logda bitta IP manzildan 40 xil xodim nomi bilan kirish koʻrinyapti. Bu albatta hujummi?
A: Shart emas. Butun ofis bitta ochiq IP orqali chiqqan boʻlishi mumkin. Avval manzil kimniki ekanini, vaqtni va xato parollar sonini tekshiring.
\`\`\``,
    ru: `## Откуда у устройства адрес

IPv4-адрес на самом деле одно число длиной 32 бита. Для удобства его записывают четырьмя частями по 8 бит. 32 бита дают примерно 4,3 миллиарда адресов, и на все устройства в мире этого не хватает. Поэтому появился **IPv6** длиной 128 бит, например \`2001:db8::34\`.

Вручную адрес телефону обычно никто не вводит. Его выдаёт в аренду служба **DHCP**:

\`\`\`flow
title: Телефон получает адрес в сети Wi-Fi
actors: Телефон, Роутер (DHCP)
1->2: Discover: есть ли DHCP-сервер? | Адреса у телефона ещё нет, поэтому запрос уходит всей сети.
2->1: Offer: 192.168.1.34 свободен | Роутер предлагает свободный адрес.
1->2: Request: беру этот адрес | Телефон сообщает, что принял предложение.
2->1: Ack: он твой на 24 часа | Вместе с адресом приходят маска, шлюз и DNS-сервер.
\`\`\`

## Читаем свой адрес

\`\`\`bash
$ ip -4 addr show wlan0
3: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP
    inet 192.168.1.34/24 brd 192.168.1.255 scope global dynamic wlan0
       valid_lft 85921sec preferred_lft 85921sec
$ ip route show default
default via 192.168.1.1 dev wlan0 proto dhcp
\`\`\`

- \`192.168.1.34/24\`: ваш адрес. \`/24\` говорит, что первые три числа обозначают сеть.
- \`brd 192.168.1.255\`: адрес для отправки сразу всем в сети.
- \`valid_lft 85921sec\`: до конца аренды осталось почти 24 часа.
- \`default via 192.168.1.1\`: пакеты в другие сети отдаются этому роутеру.

В Windows для этого есть \`ipconfig\`, в macOS \`ifconfig en0\`. У некоторых адресов особый смысл:

| Адрес | Что означает |
|---|---|
| \`127.0.0.1\` | Сам компьютер (*localhost*) |
| \`169.254.x.x\` | DHCP не ответил, устройство выбрало адрес само |
| \`100.64.0.0/10\` | Провайдер делит один открытый IP между многими клиентами (CGNAT) |

Введите в лаборатории \`192.168.1.34\` и передвиньте префикс с \`/24\` на \`/28\`. Посмотрите на диапазон хостов: роутер \`192.168.1.1\` больше не в вашей сети, то есть неверный префикс оставит вас без интернета.

\`\`\`lab
subnet
\`\`\`

## Что IP-адрес даёт злоумышленнику

По открытому IP можно узнать провайдера и примерный город, но не домашний адрес. Главный риск в другом: открытые адреса круглосуточно сканируют боты.

| Риск | Защита |
|---|---|
| Камера или панель роутера открыты в интернет | Отключить проброс портов (*port forwarding*, UPnP) |
| В общем Wi-Fi вас видит соседнее устройство | Профиль «Общедоступная сеть» в Windows, включённый файрвол |
| В пакете поддельный IP отправителя (*spoofing*) | Не считать IP-адрес заменой паролю |

> **Реальный случай.** В 2016 году ботнет Mirai сканировал случайные открытые IPv4-адреса и заходил по Telnet на камеры и роутеры, где не сменили заводской пароль. Владельцы ничего не нажимали: хватило того, что устройство было открыто в интернет.

## Запомните и проверьте себя

- Порядок DHCP: Discover → Offer → Request → Ack.
- Адрес выдаётся в аренду, поэтому он может измениться.
- Открытый IP в логе указывает не на одного человека, а часто на целый дом или офис.

\`\`\`check
Q: Ноутбук получил адрес 169.254.17.8, и интернета нет. С чего начнёте?
A: DHCP не ответил. Проверьте подключение Wi-Fi или кабель, затем роутер: DHCP может быть выключен или свободные адреса закончились.
Q: В логе с одного IP-адреса входят 40 разных сотрудников. Это точно атака?
A: Не обязательно. Весь офис может выходить через один открытый IP. Сначала выясните, чей это адрес, посмотрите на время и число неверных паролей.
\`\`\``,
  },

  'subnetting-basics': {
    uz: `## Manzil qaysi subnetda ekanini hisoblash

Qurilma har bir paketdan oldin bitta savol beradi: manzil mening subnetimdami? Ha boʻlsa, paket toʻgʻridan-toʻgʻri boradi, yoʻq boʻlsa routerga beriladi. Javobni **maska** beradi.

Misol: \`192.168.1.77/27\`. Uch qadamda hisoblaymiz.

1. \`/27\` oxirgi sonda 3 bitni tarmoqqa beradi: \`11100000\` = 224. Maska \`255.255.255.224\`.
2. Blok hajmi: 256 - 224 = **32**. Subnetlar 0, 32, 64, 96 ... dan boshlanadi.
3. 77 soni 64 va 95 orasida. Demak tarmoq \`192.168.1.64\`, broadcast \`192.168.1.95\`, qurilmalar \`.65\` dan \`.94\` gacha, jami 30 ta.

| Prefiks | Maska | Blok | Qurilma uchun |
|---|---|---|---|
| \`/25\` | \`255.255.255.128\` | 128 | 126 |
| \`/27\` | \`255.255.255.224\` | 32 | 30 |
| \`/28\` | \`255.255.255.240\` | 16 | 14 |
| \`/30\` | \`255.255.255.252\` | 4 | 2 |

Hisobingizni Python bilan tekshiring:

\`\`\`python
>>> import ipaddress
>>> n = ipaddress.ip_interface('192.168.1.77/27').network
>>> n
IPv4Network('192.168.1.64/27')
>>> n.broadcast_address
IPv4Address('192.168.1.95')
>>> n.num_addresses - 2
30
\`\`\`

## Ofis tarmogʻini rejalash

Kichik ofisga \`192.168.10.0/24\` berildi. Qoida oddiy: **avval eng katta guruhga joy ajrating**, keyin kichiklariga. Aks holda katta blok uchun butun joy qolmaydi.

\`\`\`stack
title: 192.168.10.0/24 qanday boʻlindi
Xodimlar: 100 ta | 192.168.10.0/25 | Manzillar .1 dan .126 gacha, 126 ta joy. /26 yetmas edi, chunki unda atigi 62 ta joy bor.
Serverlar: 40 ta | 192.168.10.128/26 | Manzillar .129 dan .190 gacha. Bu yerga faqat kerakli portlar ochiladi.
Mehmon Wi-Fi: 25 ta | 192.168.10.192/27 | Manzillar .193 dan .222 gacha. Mehmonlar faqat internetga chiqadi.
Kameralar: 10 ta | 192.168.10.224/28 | Manzillar .225 dan .238 gacha. Kameralarga internet kerak emas.
Zaxira | 192.168.10.240/28 | Manzillar .241 dan .254 gacha. Kelajak uchun boʻsh qoldirildi.
\`\`\`

Laboratoriyada avval \`192.168.1.77\` va \`/27\` ni qoʻyib, yuqoridagi hisobni tekshiring, keyin topshiriqlarni bajaring:

\`\`\`lab
subnet
\`\`\`

## Nega boʻlishning oʻzi yetmaydi

Subnetlar orasida router turadi va odatda u **hamma narsani oʻtkazadi**. Himoya shu routerga yoki firewallga qoida yozilganda boshlanadi:

| Qayerdan | Qayerga | Qaror |
|---|---|---|
| Xodimlar | Serverlar, 443-port | Ruxsat |
| Mehmon Wi-Fi | Ichki subnetlarning barchasi | Taqiq |
| Kameralar | Internet | Taqiq |
| Xodimlar | Kameralar | Faqat qoʻriqchi kompyuteridan |

> **Haqiqiy voqea.** 2017-yil may oyida WannaCry shifrlovchi virusi Windowsdagi SMB xizmati (445-port) orqali kompyuterdan kompyuterga oʻzi tarqaldi. Hamma qurilma bir-biriga 445-port orqali ochiq tarmoqda bitta zararlangan kompyuter yetarli edi. Subnetlar orasida bu port yopilsa, virus bitta boʻlakda qoladi.

## Eslab qoling va oʻzingizni tekshiring

- Blok hajmi = 256 minus maskaning oxirgi (255 boʻlmagan) soni.
- Har bir subnetda birinchi manzil tarmoqniki, oxirgisi broadcast uchun.
- Subnet chegara chizadi, firewall esa uni qoʻriqlaydi.

\`\`\`check
Q: 10.0.5.100/25 va 10.0.5.200/25 routersiz gaplasha oladimi?
A: Yoʻq. /25 da blok 128 ga teng: birinchi manzil 10.0.5.0/25 da, ikkinchisi 10.0.5.128/25 da. Paket router orqali oʻtishi kerak.
Q: Filialda 20 ta qurilma bor. Eng kichik mos subnet qaysi?
A: /27, unda 30 ta joy bor. /28 da faqat 14 ta joy bor, bu yetmaydi.
\`\`\``,
    ru: `## Как вычислить, в какой подсети адрес

Перед отправкой каждого пакета устройство задаёт один вопрос: адрес в моей подсети? Если да, пакет идёт напрямую, если нет, он отдаётся роутеру. Ответ даёт **маска**.

Пример: \`192.168.1.77/27\`. Считаем в три шага.

1. \`/27\` отдаёт сети 3 бита последнего числа: \`11100000\` = 224. Маска \`255.255.255.224\`.
2. Размер блока: 256 - 224 = **32**. Подсети начинаются с 0, 32, 64, 96 и так далее.
3. Число 77 лежит между 64 и 95. Значит, сеть \`192.168.1.64\`, broadcast \`192.168.1.95\`, устройства от \`.65\` до \`.94\`, всего 30.

| Префикс | Маска | Блок | Для устройств |
|---|---|---|---|
| \`/25\` | \`255.255.255.128\` | 128 | 126 |
| \`/27\` | \`255.255.255.224\` | 32 | 30 |
| \`/28\` | \`255.255.255.240\` | 16 | 14 |
| \`/30\` | \`255.255.255.252\` | 4 | 2 |

Проверьте расчёт в Python:

\`\`\`python
>>> import ipaddress
>>> n = ipaddress.ip_interface('192.168.1.77/27').network
>>> n
IPv4Network('192.168.1.64/27')
>>> n.broadcast_address
IPv4Address('192.168.1.95')
>>> n.num_addresses - 2
30
\`\`\`

## Планируем сеть офиса

Небольшому офису выдали \`192.168.10.0/24\`. Правило простое: **сначала выделяйте место самой большой группе**, потом маленьким. Иначе для большого блока не останется цельного куска.

\`\`\`stack
title: Как поделили 192.168.10.0/24
Сотрудники: 100 | 192.168.10.0/25 | Адреса от .1 до .126, всего 126 мест. /26 не хватило бы: там только 62 места.
Серверы: 40 | 192.168.10.128/26 | Адреса от .129 до .190. Сюда открывают только нужные порты.
Гостевой Wi-Fi: 25 | 192.168.10.192/27 | Адреса от .193 до .222. Гости выходят только в интернет.
Камеры: 10 | 192.168.10.224/28 | Адреса от .225 до .238. Камерам интернет не нужен.
Резерв | 192.168.10.240/28 | Адреса от .241 до .254. Оставлены свободными на будущее.
\`\`\`

Сначала поставьте в лаборатории \`192.168.1.77\` и \`/27\` и сверьте расчёт выше, затем выполните задания:

\`\`\`lab
subnet
\`\`\`

## Почему одного деления мало

Между подсетями стоит роутер, и обычно он **пропускает всё**. Защита начинается, когда на нём или на файрволе появляются правила:

| Откуда | Куда | Решение |
|---|---|---|
| Сотрудники | Серверы, порт 443 | Разрешить |
| Гостевой Wi-Fi | Все внутренние подсети | Запретить |
| Камеры | Интернет | Запретить |
| Сотрудники | Камеры | Только с компьютера охраны |

> **Реальный случай.** В мае 2017 года вирус-шифровальщик WannaCry сам распространялся с компьютера на компьютер через службу SMB в Windows (порт 445). В сети, где все устройства открыты друг другу по этому порту, хватало одного заражённого компьютера. Если закрыть порт между подсетями, вирус останется в одной части.

## Запомните и проверьте себя

- Размер блока = 256 минус последнее число маски, которое не равно 255.
- В каждой подсети первый адрес занят самой сетью, последний - broadcast.
- Подсеть проводит границу, а охраняет её файрвол.

\`\`\`check
Q: Могут ли 10.0.5.100/25 и 10.0.5.200/25 общаться без роутера?
A: Нет. При /25 блок равен 128: первый адрес в 10.0.5.0/25, второй в 10.0.5.128/25. Пакет должен пройти через роутер.
Q: В филиале 20 устройств. Какая самая маленькая подсеть подойдёт?
A: /27, в ней 30 мест. В /28 только 14 мест, этого мало.
\`\`\``,
  },

  'mac-arp-switching': {
    uz: `## ARP savoli tarmoqda qanday yuradi

Noutbuk router IPsini biladi, lekin LAN ichida kadr (*frame*) faqat MAC manzil boʻyicha yetkaziladi. Shuning uchun u avval MACni soʻraydi.

\`\`\`flow
title: Noutbuk 192.168.1.1 ning MAC manzilini topadi
actors: Noutbuk, Switch, Printer, Router
1->2: Kimda 192.168.1.1? | Savol FF:FF:FF:FF:FF:FF manziliga, yaʼni hammaga yuboriladi. Switch noutbuk MACi qaysi portda ekanini yozib oladi.
2->3: Kimda 192.168.1.1? | Printer savolni koʻradi, lekin IP uniki emas va u jim turadi.
2->4: Kimda 192.168.1.1? | Router oʻz IPsini taniydi.
4->2: Menda. MAC: 00:00:5e:00:53:01 | Javob hammaga emas, faqat noutbukka yuboriladi.
2->1: Menda. MAC: 00:00:5e:00:53:01 | Switch javobni faqat noutbuk portiga beradi. Noutbuk uni ARP keshiga yozadi.
\`\`\`

MAC manzil 6 bayt (48 bit). Birinchi 3 bayt koʻpincha ishlab chiqaruvchini bildiradi. Lekin zamonaviy telefonlar kuzatuvdan himoyalanish uchun har bir Wi-Fi tarmogʻida **tasodifiy MAC** koʻrsatadi, shuning uchun MAC qurilmaning ishonchli pasporti emas.

## ARP keshini oʻqish

\`\`\`bash
$ ip neigh
192.168.1.1 dev wlan0 lladdr 00:00:5e:00:53:01 REACHABLE
192.168.1.20 dev wlan0 lladdr 00:00:5e:00:53:14 STALE
192.168.1.55 dev wlan0 FAILED
\`\`\`

- \`lladdr\`: shu IPga mos MAC manzil.
- \`REACHABLE\`: manzil yaqinda tasdiqlangan.
- \`STALE\`: yozuv eskirgan, keyingi ulanishda qayta tekshiriladi. Bu xato emas.
- \`FAILED\`: hech kim javob bermadi. Qurilma oʻchiq yoki bunday IP yoʻq.

Windows va macOSda \`arp -a\` buyrugʻi shu jadvalni koʻrsatadi.

## ARP spoofingni tanish va toʻxtatish

ARPda parol ham, imzo ham yoʻq: qurilma kelgan javobga ishonadi. Misol uchun, kafedagi Wi-Fida kimdir noutbukingizga «192.168.1.1 menda» degan soxta javob yubordi. Endi trafikingiz avval uning kompyuteriga boradi. Belgisi ARP keshida koʻrinadi:

\`\`\`bash
$ ip neigh
192.168.1.1 dev wlan0 lladdr 00:00:5e:00:53:66 REACHABLE
192.168.1.66 dev wlan0 lladdr 00:00:5e:00:53:66 REACHABLE
\`\`\`

Router va 192.168.1.66 **bitta MACga** ega. Kecha router MACi \`...53:01\` edi, bugun \`...53:66\`.

| Hujum | Nima boʻladi | Himoya |
|---|---|---|
| ARP spoofing | Trafik hujumchi orqali oʻtadi | Switchda *Dynamic ARP Inspection*, saytlarda HTTPS |
| MAC flooding | Switch jadvali toʻladi va u kadrlarni hamma portga yubora boshlaydi | *Port security*: portga MAC soni cheklanadi |
| MAC nusxalash | Begona qurilma ruxsat etilgan MACni koʻrsatadi | MAC filtr oʻrniga WPA3 yoki 802.1X |

Bu hujumlar faqat bitta lokal tarmoq ichida ishlaydi: ARP routerdan nariga oʻtmaydi. HTTPS esa trafik tutib olinganda ham uning mazmunini yashiradi.

## Eslab qoling va oʻzingizni tekshiring

- Savol hammaga, javob bittaga.
- Switch portlarni kelgan kadrlarning yuboruvchi MACidan oʻrganadi.
- Ikki IPda bitta MAC chiqsa, sababini tekshiring.

\`\`\`check
Q: Kompyuteringiz boshqa shahardagi serverga ulanmoqda. Kadrda kimning MAC manzili turadi?
A: Routeringizniki. MAC faqat lokal tarmoqda ishlaydi. Serverning IP manzili esa paket ichida oʻzgarmay turadi.
Q: Administrator Wi-Fini faqat MAC filtr bilan himoyaladi. Nega bu yetarli emas?
A: MAC manzillar efirda shifrlanmagan holda uzatiladi va ularni oson nusxalash mumkin. Kuchli parolli WPA3 yoki 802.1X kerak.
\`\`\``,
    ru: `## Как ARP-вопрос проходит по сети

Ноутбук знает IP роутера, но внутри LAN кадр (*frame*) доставляют только по MAC-адресу. Поэтому сначала он спрашивает MAC.

\`\`\`flow
title: Ноутбук узнаёт MAC-адрес 192.168.1.1
actors: Ноутбук, Коммутатор, Принтер, Роутер
1->2: У кого 192.168.1.1? | Вопрос уходит на FF:FF:FF:FF:FF:FF, то есть всем. Коммутатор запоминает, на каком порту MAC ноутбука.
2->3: У кого 192.168.1.1? | Принтер видит вопрос, но это не его IP, и он молчит.
2->4: У кого 192.168.1.1? | Роутер узнаёт свой IP.
4->2: У меня. MAC: 00:00:5e:00:53:01 | Ответ идёт не всем, а только ноутбуку.
2->1: У меня. MAC: 00:00:5e:00:53:01 | Коммутатор отдаёт ответ только в порт ноутбука. Ноутбук записывает его в ARP-кэш.
\`\`\`

MAC-адрес занимает 6 байт (48 бит). Первые 3 байта часто указывают на производителя. Но современные телефоны ради защиты от слежки показывают в каждой сети Wi-Fi **случайный MAC**, поэтому надёжным паспортом устройства он не служит.

## Читаем ARP-кэш

\`\`\`bash
$ ip neigh
192.168.1.1 dev wlan0 lladdr 00:00:5e:00:53:01 REACHABLE
192.168.1.20 dev wlan0 lladdr 00:00:5e:00:53:14 STALE
192.168.1.55 dev wlan0 FAILED
\`\`\`

- \`lladdr\`: MAC-адрес, который соответствует этому IP.
- \`REACHABLE\`: адрес недавно подтверждён.
- \`STALE\`: запись устарела, при следующем обращении её перепроверят. Это не ошибка.
- \`FAILED\`: никто не ответил. Устройство выключено или такого IP нет.

В Windows и macOS ту же таблицу показывает \`arp -a\`.

## Как распознать и остановить ARP-спуфинг

В ARP нет ни пароля, ни подписи: устройство верит пришедшему ответу. Например, в кафе кто-то из той же сети Wi-Fi отправил вашему ноутбуку поддельный ответ «192.168.1.1 у меня». Теперь ваш трафик сначала идёт на чужой компьютер. Признак виден в ARP-кэше:

\`\`\`bash
$ ip neigh
192.168.1.1 dev wlan0 lladdr 00:00:5e:00:53:66 REACHABLE
192.168.1.66 dev wlan0 lladdr 00:00:5e:00:53:66 REACHABLE
\`\`\`

У роутера и у 192.168.1.66 **один и тот же MAC**. Вчера у роутера был \`...53:01\`, сегодня \`...53:66\`.

| Атака | Что происходит | Защита |
|---|---|---|
| ARP-спуфинг | Трафик идёт через злоумышленника | *Dynamic ARP Inspection* на коммутаторе, HTTPS на сайтах |
| MAC flooding | Таблица коммутатора переполняется, и он рассылает кадры во все порты | *Port security*: ограничить число MAC на порту |
| Подделка MAC | Чужое устройство показывает разрешённый MAC | WPA3 или 802.1X вместо MAC-фильтра |

Эти атаки работают только внутри одной локальной сети: дальше роутера ARP не проходит. А HTTPS скрывает содержимое, даже если трафик перехватили.

## Запомните и проверьте себя

- Вопрос всем, ответ одному.
- Коммутатор изучает порты по MAC отправителя в пришедших кадрах.
- Если у двух IP один MAC, выясните причину.

\`\`\`check
Q: Компьютер подключается к серверу в другом городе. Чей MAC-адрес стоит в кадре?
A: Вашего роутера. MAC работает только в локальной сети. А IP-адрес сервера внутри пакета остаётся прежним.
Q: Администратор защитил Wi-Fi только фильтром по MAC. Почему этого мало?
A: MAC-адреса передаются в эфире без шифрования, и их легко скопировать. Нужен WPA3 с сильным паролем или 802.1X.
\`\`\``,
  },

  'dns-basics': {
    uz: `## Bitta soʻrovning yoʻli

Brauzer manzilni bilmasa, u **rezolver**dan soʻraydi (odatda provayder yoki \`1.1.1.1\` kabi ochiq xizmat). Rezolver javobni yoddan bilmasa, uni zinama-zina qidiradi. Qadamlarni bosib koʻring.

\`\`\`flow
title: Brauzer maktab.uz manzilini qanday topadi
actors: Brauzer, Rezolver, Ildiz server, .uz serveri, maktab.uz NS
1->2: maktab.uz qayerda? | Avval brauzer va tizim keshi tekshiriladi. U yerda javob boʻlmasa, soʻrov rezolverga ketadi.
2->3: .uz uchun kim javob beradi? | Ildiz server saytning IP manzilini bilmaydi, lekin .uz zonasi kimda ekanini biladi.
3->2: .uz serverlari roʻyxati | Rezolver bu javobni keshga yozadi va keyingi safar ildizga bormaydi.
2->4: maktab.uz kimda? | Endi savol .uz zonasi serveriga beriladi.
4->2: maktab.uz NS serverlari | NS yozuvi domen uchun masʼul serverni koʻrsatadi.
2->5: maktab.uz uchun A yozuvi? | Faqat shu server yakuniy javobni biladi.
5->2: 203.0.113.10, TTL 3600 | TTL 3600 degani: javobni bir soat keshda saqlash mumkin.
2->1: 203.0.113.10 | Brauzer endi shu IP manzilga ulanadi.
\`\`\`

Bu yoʻl odatda 20-100 millisekund oladi. Keshdan kelgan javob esa deyarli bir zumda qaytadi. Shuning uchun DNS yozuvi oʻzgartirilganda hamma darhol yangi manzilni koʻrmaydi: eski javob **TTL** tugaguncha keshda turadi.

## DNS yozuvlarini oʻqish

DNS faqat IP manzilni saqlamaydi. Har bir yozuv turi alohida savolga javob beradi:

| Yozuv | Savol | Misol |
|---|---|---|
| \`A\` | IPv4 manzil qanday? | \`203.0.113.10\` |
| \`AAAA\` | IPv6 manzil qanday? | \`2001:db8::10\` |
| \`CNAME\` | Bu nom aslida qaysi nom? | \`www\` → \`maktab.uz\` |
| \`MX\` | Pochta qayerga keladi? | \`mail.maktab.uz\` |
| \`TXT\` | Qoʻshimcha maʼlumot (masalan, SPF) | \`v=spf1 mx -all\` |
| \`NS\` | Domen uchun qaysi server masʼul? | \`ns1.hosting.uz\` |

Linux yoki macOS terminalida oʻzingiz tekshiring:

\`\`\`bash
$ dig maktab.uz A +short
203.0.113.10
$ dig maktab.uz MX +short
10 mail.maktab.uz.
\`\`\`

\`MX\` oldidagi \`10\` - ustuvorlik: raqam qancha kichik boʻlsa, server shuncha oldin sinab koʻriladi. Windowsda shu ish uchun \`nslookup maktab.uz\` buyrugʻi bor.

## Qanday hujum qilishadi va qanday himoyalanishadi

Oddiy DNS soʻrovi **shifrlanmagan** va javob **imzolanmagan**. Hujumlar shu ikki kamchilikdan foydalanadi.

| Hujum | Nima boʻladi | Himoya |
|---|---|---|
| Kesh zaharlash (*cache poisoning*) | Rezolver keshiga soxta IP tushadi | DNSSEC, yangilangan rezolver |
| Domen egallash (*hijacking*) | Registratordagi hisob oʻgʻirlanadi, NS oʻzgaradi | MFA va *registrar lock* |
| Kuzatish | Provayder yoki Wi-Fi egasi soʻrovlarni koʻradi | DoH yoki DoT |
| DNS tunnel | Zararli dastur maʼlumotni soʻrov ichida chiqaradi | Uzun va gʻalati nomlarni loglarda qidirish |

**DNSSEC** javobni imzolaydi: uni yoʻlda oʻzgartirib boʻlmaydi, lekin u hech narsani yashirmaydi. **DoH** va **DoT** soʻrovni shifrlaydi: uni yoʻlda oʻqib boʻlmaydi. Ular bir-birining oʻrnini bosmaydi.

> **Haqiqiy voqea.** 2016-yil 21-oktabrda Mirai botneti DNS-provayder Dyn kompaniyasiga DDoS hujum qildi. Twitter, Netflix va Reddit serverlari ishlab turgan boʻlsa ham, ularning nomini IP manzilga aylantiradigan xizmat javob bermadi, shuning uchun koʻp foydalanuvchi saytlarni ocha olmadi. Xulosa: muhim domen uchun ikkita mustaqil DNS-provayder kerak.

## Eslab qoling va oʻzingizni tekshiring

- Soʻrov zanjiri: kesh → rezolver → ildiz → zona (.uz) → domenning NS serveri.
- TTL javob keshda qancha turishini belgilaydi.
- DNSSEC oʻzgartirishdan, DoH/DoT oʻqishdan himoya qiladi.
- Sayt nomi toʻgʻri boʻlsa ham, brauzerdagi **sertifikat ogohlantirishi** soxta serverning belgisi boʻlishi mumkin. Uni oʻtkazib yubormang.

\`\`\`check
Q: Siz saytni yangi serverga koʻchirdingiz, lekin baʼzi foydalanuvchilar hali eski serverga tushyapti. Nega?
A: Ularning rezolveri eski javobni TTL tugaguncha keshda saqlayapti. Koʻchirishdan bir kun oldin TTL ni 300 soniyaga tushirish kerak edi.
Q: Hujumchi DNS javobini almashtirdi, sayt esa HTTPS ishlatadi. Foydalanuvchini nima qutqaradi?
A: Sertifikat tekshiruvi. Soxta serverda maktab.uz uchun haqiqiy sertifikat yoʻq, shuning uchun brauzer ogohlantirish koʻrsatadi.
\`\`\``,
    ru: `## Путь одного запроса

Если браузер не знает адрес, он спрашивает **резолвер** (обычно это сервер провайдера или открытый сервис вроде \`1.1.1.1\`). Если резолвер не помнит ответ, он ищет его по ступенькам. Пройдите шаги по кнопке.

\`\`\`flow
title: Как браузер находит адрес maktab.uz
actors: Браузер, Резолвер, Корневой сервер, Сервер .uz, NS maktab.uz
1->2: Где maktab.uz? | Сначала проверяется кэш браузера и системы. Если ответа там нет, запрос уходит резолверу.
2->3: Кто отвечает за .uz? | Корневой сервер не знает IP сайта, но знает, у кого зона .uz.
3->2: Список серверов .uz | Резолвер запишет этот ответ в кэш и в следующий раз к корню не пойдёт.
2->4: У кого maktab.uz? | Теперь вопрос задают серверу зоны .uz.
4->2: NS-серверы maktab.uz | NS-запись указывает, какой сервер отвечает за домен.
2->5: A-запись для maktab.uz? | Только этот сервер знает окончательный ответ.
5->2: 203.0.113.10, TTL 3600 | TTL 3600 значит: ответ можно хранить в кэше один час.
2->1: 203.0.113.10 | Теперь браузер подключается к этому IP-адресу.
\`\`\`

Обычно весь путь занимает 20-100 миллисекунд. Ответ из кэша приходит почти мгновенно. Поэтому после изменения DNS-записи новый адрес видят не все сразу: старый ответ живёт в кэше, пока не истечёт **TTL**.

## Как читать DNS-записи

DNS хранит не только IP-адреса. Каждый тип записи отвечает на свой вопрос:

| Запись | Вопрос | Пример |
|---|---|---|
| \`A\` | Какой IPv4-адрес? | \`203.0.113.10\` |
| \`AAAA\` | Какой IPv6-адрес? | \`2001:db8::10\` |
| \`CNAME\` | Какое имя на самом деле? | \`www\` → \`maktab.uz\` |
| \`MX\` | Куда приходит почта? | \`mail.maktab.uz\` |
| \`TXT\` | Дополнительные данные (например, SPF) | \`v=spf1 mx -all\` |
| \`NS\` | Какой сервер отвечает за домен? | \`ns1.hosting.uz\` |

Проверьте сами в терминале Linux или macOS:

\`\`\`bash
$ dig maktab.uz A +short
203.0.113.10
$ dig maktab.uz MX +short
10 mail.maktab.uz.
\`\`\`

Число \`10\` перед \`MX\` - приоритет: чем оно меньше, тем раньше пробуют этот сервер. В Windows для того же есть команда \`nslookup maktab.uz\`.

## Как атакуют и как защищаются

Обычный DNS-запрос **не зашифрован**, а ответ **не подписан**. Атаки пользуются этими двумя слабостями.

| Атака | Что происходит | Защита |
|---|---|---|
| Отравление кэша (*cache poisoning*) | В кэш резолвера попадает поддельный IP | DNSSEC, обновлённый резолвер |
| Захват домена (*hijacking*) | Крадут аккаунт у регистратора и меняют NS | MFA и *registrar lock* |
| Слежка | Провайдер или владелец Wi-Fi видит запросы | DoH или DoT |
| DNS-туннель | Вредоносная программа выносит данные внутри запросов | Искать в логах длинные и странные имена |

**DNSSEC** подписывает ответ: его нельзя незаметно изменить по дороге, но он ничего не скрывает. **DoH** и **DoT** шифруют запрос: его нельзя прочитать по дороге. Одно не заменяет другое.

> **Реальный случай.** 21 октября 2016 года ботнет Mirai провёл DDoS-атаку на DNS-провайдера Dyn. Серверы Twitter, Netflix и Reddit работали, но сервис, который превращал их имена в IP-адреса, не отвечал, и многие пользователи не могли открыть сайты. Вывод: важному домену нужны два независимых DNS-провайдера.

## Запомните и проверьте себя

- Цепочка запроса: кэш → резолвер → корень → зона (.uz) → NS-сервер домена.
- TTL определяет, сколько ответ живёт в кэше.
- DNSSEC защищает от подмены, DoH/DoT - от чтения.
- Даже если имя сайта верное, **предупреждение о сертификате** в браузере может означать поддельный сервер. Не пропускайте его.

\`\`\`check
Q: Вы перенесли сайт на новый сервер, но часть пользователей всё ещё попадает на старый. Почему?
A: Их резолвер хранит старый ответ в кэше, пока не истечёт TTL. За день до переноса стоило снизить TTL до 300 секунд.
Q: Злоумышленник подменил DNS-ответ, но сайт работает по HTTPS. Что спасёт пользователя?
A: Проверка сертификата. У поддельного сервера нет настоящего сертификата для maktab.uz, поэтому браузер покажет предупреждение.
\`\`\``,
  },

  'tcp-and-udp': {
    uz: `## Uch qadamli salomlashuv

TCP maʼlumot yuborishdan oldin ikki tomon tayyorligini tekshiradi. Har bir bayt raqamlanadi, shuning uchun yoʻqolgan boʻlak aniqlanadi va qayta yuboriladi.

\`\`\`flow
title: TCP ulanishi ochiladi, ishlaydi va yopiladi
actors: Brauzer, Server
1->2: SYN, seq=1000 | Brauzer ulanish soʻraydi va boshlangʻich raqamini aytadi. Haqiqatda bu raqam tasodifiy boʻladi.
2->1: SYN-ACK, seq=5000, ack=1001 | Server rozi boʻladi, oʻz raqamini aytadi va 1001 ni kutayotganini bildiradi.
1->2: ACK, ack=5001 | Ulanish ochildi. Shu uch qadam three-way handshake deyiladi.
1->2: Maʼlumot: seq=1001, 500 bayt | Brauzer soʻrov yuboradi.
2->1: ACK, ack=1501 | 1001 + 500 = 1501. Server 1500-baytgacha hammasini olganini tasdiqladi.
1->2: FIN | Brauzer boshqa maʼlumoti yoʻqligini aytadi. Server ham shunday qilgach, ulanish yopiladi.
\`\`\`

UDPda bularning birortasi yoʻq: birinchi paketning oʻzidayoq maʼlumot boradi. Sarlavhasi ham kichik: UDPda 8 bayt, TCPda kamida 20 bayt. Kafolat kerak boʻlsa, uni dasturning oʻzi qoʻshadi. Masalan, HTTP/3 ishlatadigan **QUIC** UDP ustida ishlaydi va yoʻqolgan paketlarni oʻzi qayta yuboradi.

## Qaysi portlar ochiqligini koʻrish

\`\`\`bash
$ sudo ss -tulnp
Netid State  Local Address:Port  Process
udp   UNCONN 0.0.0.0:68          users:(("dhclient",pid=512,fd=7))
tcp   LISTEN 0.0.0.0:22          users:(("sshd",pid=840,fd=3))
tcp   LISTEN 127.0.0.1:5432      users:(("postgres",pid=901,fd=5))
\`\`\`

(Baʼzi ustunlar qisqartirildi.)

- \`LISTEN\`: dastur shu portda ulanish kutyapti. UDPda ulanish yoʻq, shuning uchun u yerda \`UNCONN\` yoziladi.
- \`0.0.0.0:22\`: SSH kompyuterning barcha IPv4 manzillarida ochiq.
- \`127.0.0.1:5432\`: maʼlumotlar bazasiga faqat shu kompyuterning oʻzidan ulanish mumkin. Bu toʻgʻri sozlama.

Serverda \`0.0.0.0:5432\` ni koʻrsangiz, tekshiring: baza butun tarmoqqa, balki internetga ham ochiq turgan boʻlishi mumkin. Windowsda shunga oʻxshash buyruq: \`netstat -ano\`.

| Portlar | Kim ishlatadi |
|---|---|
| 0-1023 | Mashhur xizmatlar: 22, 53, 80, 443 |
| 1024-49151 | Roʻyxatga olingan dasturlar: 3306 (MySQL), 5432 (PostgreSQL) |
| 49152-65535 | Vaqtinchalik portlar, odatda mijoz tomonida |

## SYN flood va UDP kuchaytirish

**SYN flood.** Hujumchi minglab SYN yuboradi, lekin uchinchi qadamni bajarmaydi. Server har bir chala ulanish uchun joy ajratadi va haqiqiy mijozlarga joy qolmaydi. Himoya: **SYN cookies**. Server ACK kelmaguncha xotira sarflamaydi.

**UDP kuchaytirish.** UDPda salomlashuv yoʻq, shuning uchun yuboruvchi manzilini soxtalashtirish oson. Hujumchi ochiq xizmatga jabrlanuvchi nomidan kichik soʻrov yuboradi, katta javob esa jabrlanuvchiga boradi. Himoya: ichki UDP xizmatlarni internetga ochmaslik, provayderda soxta manzillarni filtrlash va DDoS himoyasi.

> **Haqiqiy voqea.** 2018-yil 28-fevralda GitHubga 1,35 Tbit/s hajmda DDoS hujum boʻldi. Hujumchilar internetga ochiq qolgan memcached serverlaridan (UDP 11211-port) foydalandi. Sayt DDoS himoyasi xizmatiga oʻtkazilgach, bir necha daqiqada tiklandi.

## Eslab qoling va oʻzingizni tekshiring

- Tartib: SYN → SYN-ACK → ACK, keyin maʼlumot.
- ACK raqami keyingi kutilayotgan baytni bildiradi.
- \`127.0.0.1\` faqat oʻzingiz uchun, \`0.0.0.0\` barcha interfeyslar uchun ochiq.

\`\`\`check
Q: Brauzer seq=2001 bilan 300 bayt yubordi. Server qaysi ack raqamini qaytaradi?
A: ack=2301. 2001 + 300 = 2301, yaʼni server navbatda 2301-baytni kutyapti.
Q: Serverda minglab ulanish SYN-RECV holatida turibdi va sayt sekin. Bu nimaga oʻxshaydi?
A: SYN floodga. Salomlashuvning uchinchi qadami kelmayapti. SYN cookies yoqilganini tekshiring va trafikni DDoS himoyasidan oʻtkazing.
\`\`\``,
    ru: `## Рукопожатие в три шага

Прежде чем отправлять данные, TCP проверяет, что обе стороны готовы. Каждый байт пронумерован, поэтому потерянный кусок видно и его отправят заново.

\`\`\`flow
title: TCP-соединение открывается, работает и закрывается
actors: Браузер, Сервер
1->2: SYN, seq=1000 | Браузер просит соединение и называет начальный номер. В реальности этот номер случайный.
2->1: SYN-ACK, seq=5000, ack=1001 | Сервер согласен, называет свой номер и сообщает, что ждёт 1001.
1->2: ACK, ack=5001 | Соединение открыто. Эти три шага называются three-way handshake.
1->2: Данные: seq=1001, 500 байт | Браузер отправляет запрос.
2->1: ACK, ack=1501 | 1001 + 500 = 1501. Сервер подтвердил, что получил всё по байт 1500 включительно.
1->2: FIN | Браузер сообщает, что данных больше нет. Когда то же сделает сервер, соединение закроется.
\`\`\`

В UDP ничего этого нет: данные едут уже в первом пакете. И заголовок меньше: 8 байт против минимум 20 в TCP. Если гарантия нужна, её добавляет сама программа. Например, **QUIC**, на котором работает HTTP/3, идёт поверх UDP и сам повторяет потерянные пакеты.

## Смотрим, какие порты открыты

\`\`\`bash
$ sudo ss -tulnp
Netid State  Local Address:Port  Process
udp   UNCONN 0.0.0.0:68          users:(("dhclient",pid=512,fd=7))
tcp   LISTEN 0.0.0.0:22          users:(("sshd",pid=840,fd=3))
tcp   LISTEN 127.0.0.1:5432      users:(("postgres",pid=901,fd=5))
\`\`\`

(Часть столбцов убрана.)

- \`LISTEN\`: программа ждёт подключений на этом порту. В UDP соединений нет, поэтому там стоит \`UNCONN\`.
- \`0.0.0.0:22\`: SSH открыт на всех IPv4-адресах компьютера.
- \`127.0.0.1:5432\`: к базе данных можно подключиться только с этого же компьютера. Это правильная настройка.

Если на сервере вы видите \`0.0.0.0:5432\`, проверьте: база может быть открыта всей сети, а то и интернету. Похожая команда в Windows: \`netstat -ano\`.

| Порты | Кто использует |
|---|---|
| 0-1023 | Известные службы: 22, 53, 80, 443 |
| 1024-49151 | Зарегистрированные программы: 3306 (MySQL), 5432 (PostgreSQL) |
| 49152-65535 | Временные порты, обычно на стороне клиента |

## SYN-флуд и усиление через UDP

**SYN-флуд.** Злоумышленник шлёт тысячи SYN, но третий шаг не делает. Сервер держит место под каждое незавершённое соединение, и настоящим клиентам места не остаётся. Защита: **SYN cookies**. Сервер не тратит память, пока не придёт ACK.

**Усиление через UDP.** В UDP нет рукопожатия, поэтому адрес отправителя легко подделать. Злоумышленник шлёт открытой службе маленький запрос от имени жертвы, а большой ответ уходит жертве. Защита: не открывать внутренние UDP-службы в интернет, фильтровать поддельные адреса у провайдера и подключить защиту от DDoS.

> **Реальный случай.** 28 февраля 2018 года GitHub пережил DDoS-атаку мощностью 1,35 Тбит/с. Злоумышленники использовали серверы memcached, оставленные открытыми в интернет (UDP-порт 11211). Сайт восстановился за несколько минут, когда трафик перевели на сервис защиты от DDoS.

## Запомните и проверьте себя

- Порядок: SYN → SYN-ACK → ACK, потом данные.
- Номер ACK указывает на следующий ожидаемый байт.
- \`127.0.0.1\` открыт только для себя, \`0.0.0.0\` открыт на всех интерфейсах.

\`\`\`check
Q: Браузер отправил 300 байт с seq=2001. Какой ack вернёт сервер?
A: ack=2301. 2001 + 300 = 2301, то есть дальше сервер ждёт байт 2301.
Q: На сервере тысячи соединений в состоянии SYN-RECV, сайт тормозит. На что это похоже?
A: На SYN-флуд: третий шаг рукопожатия не приходит. Проверьте, включены ли SYN cookies, и пустите трафик через защиту от DDoS.
\`\`\``,
  },

  'osi-and-tcp-ip-models': {
    uz: `## Xabar qatlamlarda qanday oʻraladi

Yuboruvchida maʼlumot yuqoridan pastga tushadi va har bir qatlam unga oʻz **sarlavhasi**ni qoʻshadi. Bu *encapsulation* deyiladi: xat konvertga, konvert qutiga solinadi. Qabul qiluvchi qutini teskari tartibda ochadi. Qatlamlarni bittadan ochib koʻring:

\`\`\`stack
title: Login soʻrovi 7-qatlamdan 1-qatlamga tushadi
7. Application | HTTP soʻrovi | POST /login matni shu yerda yaratiladi. Hujum misoli: SQL injection. Himoya: kodni toʻgʻri yozish, WAF.
6. Presentation | Format va shifrlash | JSON, UTF-8, siqish. TLS shifrlashini koʻpincha shu qatlamga qoʻyishadi.
5. Session | Suhbatni ushlab turish | Ulanishni ochish va tiklash. TCP/IP modelida bu ishni dasturning oʻzi bajaradi.
4. Transport | Segment: portlar | TCP 51514 → 443 portlarini qoʻshadi. Hujum misoli: SYN flood.
3. Network | Paket: IP manzillar | 192.168.1.34 → 203.0.113.20. Router shu sarlavhani oʻqiydi. Hujum misoli: IP spoofing.
2. Data Link | Kadr: MAC manzillar | Noutbuk MACi → router MACi. Har bir yangi tarmoqda almashadi. Hujum misoli: ARP spoofing.
1. Physical | Bitlar: signal | Elektr, yorugʻlik yoki radio toʻlqin. Hujum misoli: ochiq rozetkaga begona qurilma ulash.
\`\`\`

Hisoblab koʻramiz: 100 baytlik maʼlumotga TCP 20, IPv4 20, Ethernet 14 + 4 bayt qoʻshadi. Kabeldan 158 bayt oʻtadi.

TCP/IP modeli xuddi shu ishni 4 qatlamda koʻrsatadi: OSI 1-2 = Link, 3 = Internet, 4 = Transport, 5-7 = Application.

## Bitta paketda uch qatlamni koʻrish

\`\`\`bash
$ sudo tcpdump -e -n -c 1 'tcp port 443'
00:00:5e:00:53:10 > 00:00:5e:00:53:01, ethertype IPv4 (0x0800), length 74:
192.168.1.34.51514 > 203.0.113.20.443: Flags [S], seq 2882400001, length 0
\`\`\`

(Vaqt va baʼzi maydonlar qisqartirildi.)

- \`...53:10 > ...53:01\`: 2-qatlam. Kadr noutbukdan routerga ketyapti.
- \`192.168.1.34 > 203.0.113.20\`: 3-qatlam. Paket uzoqdagi serverga moʻljallangan.
- \`.51514\` va \`.443\`: 4-qatlam portlari. \`Flags [S]\` yangi TCP ulanishi boshlanganini bildiradi.
- Oxiridagi \`length 0\`: 7-qatlam maʼlumoti hali yoʻq. Avval salomlashuv tugashi kerak.

MAC routerniki, IP esa serverniki ekaniga eʼtibor bering: bitta paketda ikki qatlam ikki xil manzilga qaraydi.

## Nosozlikni pastdan yuqoriga qidirish

Misol: xodim «internet ishlamayapti» dedi. Taxmin qilmang, qatlam boʻylab yuqoriga chiqing:

| Qatlam | Savol | Tekshiruv |
|---|---|---|
| 1-2 | Kabel yoki Wi-Fi ulanganmi? | \`ip link\` da \`state UP\` |
| 3 | Router koʻrinyaptimi? | \`ping 192.168.1.1\` |
| 4 | Port ochiqmi? | \`nc -vz example.com 443\` |
| 7 | DNS va sayt javob beryaptimi? | \`dig example.com\`, \`curl -I https://example.com\` |

Birinchi «yoʻq» chiqqan qatlam muammo joyini koʻrsatadi.

Himoya vositasi ham oʻz qatlamini koʻradi. Oddiy paket filtri 3-4-qatlamda ishlaydi: u 443-portni ochadi yoki yopadi, lekin soʻrov ichidagi SQL injectionni koʻrmaydi. Buning uchun 7-qatlam vositasi, masalan WAF kerak. Shu sababli bitta vosita hamma hujumni toʻxtata olmaydi.

## Eslab qoling va oʻzingizni tekshiring

- Nomlar: segment (4), paket (3), kadr (2), bitlar (1).
- MAC har bir tarmoqda almashadi, qabul qiluvchi IP esa yoʻl oxirigacha saqlanadi.
- OSI nosozlik va hujum qayerda ekanini aytish uchun umumiy til.

\`\`\`check
Q: ping 203.0.113.20 ishlaydi, lekin sayt nomi bilan ochilmaydi. Qaysi qatlamdan shubhalanasiz?
A: 7-qatlamdan, aniqrogʻi DNSdan. IP orqali aloqa bor, demak 1-3-qatlamlar ishlayapti. dig bilan nomni tekshiring.
Q: Hisobotda «L7 DDoS» deb yozilgan. Bu SYN flooddan nimasi bilan farq qiladi?
A: SYN flood 4-qatlamda ulanish joylarini toʻldiradi. L7 hujumda ulanish toʻliq va soʻrovlar oddiy HTTPga oʻxshaydi, lekin ular juda koʻp va serverni charchatadi.
\`\`\``,
    ru: `## Как сообщение упаковывается по уровням

У отправителя данные спускаются сверху вниз, и каждый уровень добавляет свой **заголовок**. Это называется *инкапсуляция*: письмо кладут в конверт, конверт в коробку. Получатель распаковывает всё в обратном порядке. Откройте уровни по одному:

\`\`\`stack
title: Запрос на вход спускается с 7 уровня на 1
7. Прикладной | Запрос HTTP | Здесь создаётся текст POST /login. Пример атаки: SQL-инъекция. Защита: правильный код и WAF.
6. Представления | Формат и шифрование | JSON, UTF-8, сжатие. Шифрование TLS часто относят к этому уровню.
5. Сеансовый | Поддержка разговора | Открыть и восстановить сеанс. В модели TCP/IP этим занимается само приложение.
4. Транспортный | Сегмент: порты | TCP добавляет порты 51514 → 443. Пример атаки: SYN-флуд.
3. Сетевой | Пакет: IP-адреса | 192.168.1.34 → 203.0.113.20. Этот заголовок читает роутер. Пример атаки: подмена IP.
2. Канальный | Кадр: MAC-адреса | MAC ноутбука → MAC роутера. Меняется в каждой новой сети. Пример атаки: ARP-спуфинг.
1. Физический | Биты: сигнал | Электричество, свет или радиоволны. Пример атаки: чужое устройство в открытой розетке.
\`\`\`

Посчитаем: к 100 байтам данных TCP добавляет 20, IPv4 ещё 20, Ethernet 14 + 4 байта. По кабелю пройдёт 158 байт.

Модель TCP/IP описывает то же самое четырьмя уровнями: OSI 1-2 = канальный, 3 = интернет, 4 = транспортный, 5-7 = прикладной.

## Три уровня в одном пакете

\`\`\`bash
$ sudo tcpdump -e -n -c 1 'tcp port 443'
00:00:5e:00:53:10 > 00:00:5e:00:53:01, ethertype IPv4 (0x0800), length 74:
192.168.1.34.51514 > 203.0.113.20.443: Flags [S], seq 2882400001, length 0
\`\`\`

(Время и часть полей убраны.)

- \`...53:10 > ...53:01\`: уровень 2. Кадр идёт от ноутбука к роутеру.
- \`192.168.1.34 > 203.0.113.20\`: уровень 3. Пакет предназначен далёкому серверу.
- \`.51514\` и \`.443\`: порты уровня 4. \`Flags [S]\` означает, что начинается новое TCP-соединение.
- \`length 0\` в конце: данных уровня 7 ещё нет. Сначала должно закончиться рукопожатие.

Обратите внимание: MAC принадлежит роутеру, а IP серверу. В одном пакете два уровня смотрят на два разных адреса.

## Ищем неисправность снизу вверх

Пример: сотрудник говорит «интернет не работает». Не гадайте, поднимайтесь по уровням:

| Уровень | Вопрос | Проверка |
|---|---|---|
| 1-2 | Кабель или Wi-Fi подключён? | \`state UP\` в выводе \`ip link\` |
| 3 | Роутер виден? | \`ping 192.168.1.1\` |
| 4 | Порт открыт? | \`nc -vz example.com 443\` |
| 7 | DNS и сайт отвечают? | \`dig example.com\`, \`curl -I https://example.com\` |

Первый уровень с ответом «нет» и показывает место проблемы.

Средство защиты тоже видит свой уровень. Простой пакетный фильтр работает на уровнях 3-4: он откроет или закроет порт 443, но SQL-инъекцию внутри запроса не заметит. Для этого нужно средство уровня 7, например WAF. Поэтому один инструмент не остановит все атаки.

## Запомните и проверьте себя

- Названия: сегмент (4), пакет (3), кадр (2), биты (1).
- MAC меняется в каждой сети, а IP получателя сохраняется до конца пути.
- OSI - это общий язык, на котором говорят, где именно сбой или атака.

\`\`\`check
Q: ping 203.0.113.20 работает, но по имени сайт не открывается. Какой уровень под подозрением?
A: Седьмой, а точнее DNS. Связь по IP есть, значит, уровни 1-3 работают. Проверьте имя через dig.
Q: В отчёте написано «L7 DDoS». Чем это отличается от SYN-флуда?
A: SYN-флуд забивает места под соединения на уровне 4. При атаке L7 соединение полноценное, а запросы похожи на обычный HTTP, но их очень много, и они изматывают сервер.
\`\`\``,
  },

  'http-and-https': {
    uz: `## Saytga kirishda nima almashiladi

HTTP **xotirasiz** (*stateless*) protokol: server oldingi soʻrovingizni eslamaydi. Uni sizga **cookie** eslatadi. Quyidagi barcha xabarlar TLS ichida shifrlangan holda yuradi.

\`\`\`flow
title: Foydalanuvchi HTTPS saytga kiradi
actors: Brauzer, Server
1=>2: GET /login | Brauzer kirish sahifasini soʻraydi.
2=>1: 200 OK va HTML forma | Server javob kodi, sarlavhalar va sahifani yuboradi.
1=>2: POST /login: login va parol | Parol soʻrov tanasida ketadi. U URLga yozilsa, server logi va brauzer tarixida qolib ketardi.
2=>1: 302 va Set-Cookie: session=... | Parol toʻgʻri. Server sessiya raqamini beradi va boshqa sahifaga yoʻnaltiradi.
1=>2: GET /kabinet va Cookie: session=... | Brauzer cookieni har bir soʻrovga oʻzi qoʻshadi.
2=>1: 200 OK: shaxsiy sahifa | Server sizni paroldan emas, session qiymatidan tanidi.
\`\`\`

Xulosa muhim: kimda session cookie boʻlsa, sayt uni **siz** deb biladi. Shuning uchun cookie ham paroldek himoya qilinadi.

## Sarlavhalarni curl bilan oʻqish

\`\`\`bash
$ curl -I http://example.com
HTTP/1.1 301 Moved Permanently
Location: https://example.com/

$ curl -I https://example.com/kabinet
HTTP/2 200
content-type: text/html; charset=utf-8
strict-transport-security: max-age=31536000
set-cookie: session=8f2c41; Secure; HttpOnly; SameSite=Lax
\`\`\`

- \`301\` va \`Location\`: sayt HTTPdan HTTPSga oʻtkazyapti. Shunday boʻlishi kerak.
- \`strict-transport-security\` (**HSTS**): brauzer 31536000 soniya, yaʼni 1 yil davomida bu saytga faqat HTTPS orqali kiradi.
- \`Secure\`: cookie shifrlanmagan HTTP orqali yuborilmaydi.
- \`HttpOnly\`: sahifadagi JavaScript cookieni oʻqiy olmaydi.
- \`SameSite=Lax\`: boshqa saytdan kelgan koʻp soʻrovlarga cookie qoʻshilmaydi.

Loglarda uchraydigan yana bir nechta kod:

| Kod | Maʼnosi | Nimaga eʼtibor berish kerak |
|---|---|---|
| \`401\` | Kirish talab qilinadi | Ketma-ket koʻp boʻlsa, parol tanlash hujumi |
| \`403\` | Kim ekaningiz maʼlum, ruxsat yoʻq | Begona boʻlimga kirishga urinish |
| \`429\` | Juda koʻp soʻrov | Cheklov ishlayapti |
| \`503\` | Xizmat vaqtincha ishlamayapti | Yuklama yoki DDoS |

## HTTPS nimani yashiradi, nimani yashirmaydi

Yoʻldagi kuzatuvchi sahifa manzilining davomini, parolni, cookieni va matnni koʻrmaydi. Lekin u server IPsini, odatda **sayt nomini** (DNS va TLS boshidagi SNI orqali) va maʼlumot hajmini koʻradi.

Yana bir chegara: HTTPS sayt egasining halolligini bildirmaydi. Phishing sayt ham sertifikat olishi va shifrlangan ishlashi mumkin. Domen nomini oʻqing.

> **Haqiqiy voqea.** 2010-yil oktabrda Firesheep nomli brauzer kengaytmasi chiqdi. U ochiq Wi-Fida qoʻshnilarning Facebook va Twitter cookielarini tutib, bir bosishda ularning hisobiga kirardi. Sababi: saytlar faqat parol sahifasini shifrlardi, qolgan sahifalar HTTPda edi. Shundan keyin yirik saytlar toʻliq HTTPSga oʻta boshladi.

## Eslab qoling va oʻzingizni tekshiring

- Parol bir marta tekshiriladi, keyin sizni session cookie tanitadi.
- Yaxshi sayt: HTTPdan HTTPSga yoʻnaltirish, HSTS, \`Secure\` va \`HttpOnly\` cookie.
- Shifrlangan aloqa soxta sayt bilan ham boʻlishi mumkin.

\`\`\`check
Q: Logda bitta IPdan 5 daqiqada /login uchun 900 ta 401 va oxirida bitta 302 koʻrinyapti. Nima boʻlgan boʻlishi mumkin?
A: Parol tanlash hujumi muvaffaqiyatli tugagan: 302 kirish amalga oshganini bildirishi mumkin. Sessiyani bekor qiling, parolni almashtiring, MFA va urinishlar chegarasini yoqing.
Q: Sayt parol sahifasini HTTPSda, qolganini HTTPda ishlatadi. Nega bu xavfli?
A: Session cookie HTTP sahifalarda ochiq yuradi. Uni tutib olgan odam parolsiz ham hisobga kiradi.
\`\`\``,
    ru: `## Чем обмениваются браузер и сервер при входе

HTTP - протокол **без памяти** (*stateless*): сервер не помнит ваш прошлый запрос. Напоминает ему **cookie**. Все сообщения ниже идут внутри TLS, то есть зашифрованы.

\`\`\`flow
title: Пользователь входит на сайт по HTTPS
actors: Браузер, Сервер
1=>2: GET /login | Браузер запрашивает страницу входа.
2=>1: 200 OK и HTML-форма | Сервер отдаёт код ответа, заголовки и саму страницу.
1=>2: POST /login: логин и пароль | Пароль едет в теле запроса. В URL он остался бы в логах сервера и истории браузера.
2=>1: 302 и Set-Cookie: session=... | Пароль верный. Сервер выдаёт номер сессии и перенаправляет на другую страницу.
1=>2: GET /kabinet и Cookie: session=... | Браузер сам добавляет cookie к каждому запросу.
2=>1: 200 OK: личная страница | Сервер узнал вас не по паролю, а по значению session.
\`\`\`

Отсюда важный вывод: у кого есть session cookie, того сайт считает **вами**. Поэтому cookie берегут так же, как пароль.

## Читаем заголовки через curl

\`\`\`bash
$ curl -I http://example.com
HTTP/1.1 301 Moved Permanently
Location: https://example.com/

$ curl -I https://example.com/kabinet
HTTP/2 200
content-type: text/html; charset=utf-8
strict-transport-security: max-age=31536000
set-cookie: session=8f2c41; Secure; HttpOnly; SameSite=Lax
\`\`\`

- \`301\` и \`Location\`: сайт переводит с HTTP на HTTPS. Так и должно быть.
- \`strict-transport-security\` (**HSTS**): 31536000 секунд, то есть 1 год, браузер будет открывать этот сайт только по HTTPS.
- \`Secure\`: cookie не отправится по незашифрованному HTTP.
- \`HttpOnly\`: JavaScript на странице не сможет прочитать cookie.
- \`SameSite=Lax\`: к большинству запросов с чужих сайтов cookie не добавится.

Ещё несколько кодов, которые встречаются в логах:

| Код | Значение | На что обратить внимание |
|---|---|---|
| \`401\` | Нужно войти | Много подряд: похоже на подбор пароля |
| \`403\` | Вас узнали, но доступа нет | Попытка зайти в чужой раздел |
| \`429\` | Слишком много запросов | Ограничение сработало |
| \`503\` | Сервис временно недоступен | Нагрузка или DDoS |

## Что HTTPS скрывает, а что нет

Наблюдатель на пути не видит продолжение адреса страницы, пароль, cookie и текст. Но он видит IP сервера, обычно и **имя сайта** (через DNS и SNI в начале TLS), и объём данных.

Есть и другой предел: HTTPS не говорит о честности владельца. Фишинговый сайт тоже может получить сертификат и работать с шифрованием. Читайте имя домена.

> **Реальный случай.** В октябре 2010 года вышло расширение для браузера Firesheep. В открытом Wi-Fi оно перехватывало cookie соседей от Facebook и Twitter и одним щелчком входило в их аккаунты. Причина: сайты шифровали только страницу с паролем, а остальное отдавали по HTTP. После этого крупные сайты начали полностью переходить на HTTPS.

## Запомните и проверьте себя

- Пароль проверяют один раз, дальше вас представляет session cookie.
- Хороший сайт: перенаправление с HTTP на HTTPS, HSTS, cookie с \`Secure\` и \`HttpOnly\`.
- Зашифрованное соединение бывает и с поддельным сайтом.

\`\`\`check
Q: В логе с одного IP за 5 минут 900 ответов 401 на /login, а в конце один 302. Что могло произойти?
A: Подбор пароля удался: 302 может означать успешный вход. Завершите сессию, смените пароль, включите MFA и ограничение попыток.
Q: Сайт отдаёт страницу с паролем по HTTPS, а остальное по HTTP. Чем это опасно?
A: На HTTP-страницах session cookie идёт открыто. Тот, кто её перехватит, войдёт в аккаунт без пароля.
\`\`\``,
  },

  'tls-certificates': {
    uz: `## TLS 1.3 salomlashuvi

Brauzer va server bir-birini oldindan bilmaydi, yoʻlni esa begonalar kuzatishi mumkin. Shunga qaramay ular bir necha oʻn millisekundda umumiy maxfiy kalitga kelishadi.

\`\`\`flow
title: TLS 1.3: kalit kelishuvi va sertifikat
actors: Brauzer, Server
1->2: ClientHello: shifrlar, kalit ulushi | Brauzer qaysi shifrlarni bilishini va oʻz ochiq kalit ulushini yuboradi. Sayt nomi (SNI) bu yerda odatda ochiq koʻrinadi.
2->1: ServerHello: tanlangan shifr va ulush | Endi ikkala tomon bir xil maxfiy kalitni hisoblab chiqadi. Kalitning oʻzi tarmoqdan hech qachon oʻtmaydi.
2=>1: Sertifikat, imzo, Finished | Shu joydan hammasi shifrlangan. Imzo serverda sertifikatga mos maxfiy kalit borligini isbotlaydi.
1=>2: Finished | Brauzer nom, muddat va CA imzosini tekshirdi. Xato boʻlsa, u shu yerda toʻxtaydi.
1=>2: GET /kabinet | Birinchi HTTP soʻrov ketdi.
\`\`\`

TLS 1.3 da shifrlangan soʻrov bitta borib-kelishdan keyin ketadi, TLS 1.2 da ikkitadan keyin. Har ulanishda yangi kalit yaratiladi. Shuning uchun serverning maxfiy kaliti ertaga oʻgʻirlansa ham, bugun yozib olingan trafikni ochib boʻlmaydi (*forward secrecy*).

## Sertifikatni oʻqish

\`\`\`bash
$ openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \\
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
subject=CN=example.com
issuer=O=Example CA, CN=Example CA R1
notBefore=Oct  1 08:00:00 2026 GMT
notAfter=Dec 30 07:59:59 2026 GMT
X509v3 Subject Alternative Name:
    DNS:example.com, DNS:www.example.com
\`\`\`

- \`issuer\`: kim imzolagan. Bu odatda **oraliq CA**. Uni brauzer yoki tizim ishonadigan **ildiz CA** imzolagan.
- \`notBefore\`, \`notAfter\`: amal qilish muddati, bu yerda 90 kun.
- \`Subject Alternative Name\`: brauzer sayt nomini aynan shu roʻyxatdan qidiradi. \`shop.example.com\` bu yerda yoʻq, demak u uchun ogohlantirish chiqadi.

Muddat yildan yilga qisqaryapti: 2026-yil 15-martdan yangi ochiq sertifikatlar koʻpi bilan 200 kunga beriladi, 2029-yil 15-martdan esa 47 kunga. Shuning uchun yangilashni qoʻlda emas, avtomatik qilish kerak (masalan, ACME orqali).

## Ogohlantirish nimani anglatadi

| Chrome xatosi | Sabab | Nima qilish kerak |
|---|---|---|
| \`ERR_CERT_DATE_INVALID\` | Muddati oʻtgan yoki kompyuter soati notoʻgʻri | Soatni tekshirish, egasiga xabar berish |
| \`ERR_CERT_COMMON_NAME_INVALID\` | Sertifikat boshqa nomga berilgan | Manzilni qayta oʻqish |
| \`ERR_CERT_AUTHORITY_INVALID\` | Imzolagan CA notanish | Parol kiritmaslik, saytdan chiqish |

Soxta server sertifikatni nusxalashi mumkin, lekin maxfiy kalit unda yoʻq, shuning uchun imzo bosqichidan oʻta olmaydi. Xavf CAning oʻzi buzilganda paydo boʻladi.

> **Haqiqiy voqea.** 2011-yilda Niderlandiyadagi DigiNotar CA buzildi va hujumchilar Google domenlari uchun soxta sertifikat chiqardi. U Erondagi foydalanuvchilar trafigini tutib olishda ishlatildi. Brauzerlar DigiNotarga ishonchni bekor qildi va kompaniya oʻsha yili bankrot boʻldi.

Bugun CAlar chiqargan sertifikatlar ochiq **Certificate Transparency** jurnallariga yoziladi. Domen egasi ularni kuzatib, begona sertifikatni sezishi mumkin. DNSdagi \`CAA\` yozuvi esa qaysi CA sertifikat berishi mumkinligini cheklaydi.

## Eslab qoling va oʻzingizni tekshiring

- Kalit tarmoqdan yuborilmaydi, ikki tomon uni alohida hisoblaydi.
- Tekshiruv uchta: nom, muddat, imzo zanjiri.
- Sertifikat saytning halolligini emas, domen nomini tasdiqlaydi.

\`\`\`check
Q: Sertifikatda example.com va www.example.com bor. mail.example.com ochilsa nima boʻladi?
A: Brauzer nom mos emasligi haqida ogohlantiradi. mail.example.com nomini SAN roʻyxatiga qoʻshish yoki *.example.com sertifikatini olish kerak.
Q: Ishxonadagi ichki saytda ERR_CERT_AUTHORITY_INVALID chiqdi. Hamkasbingiz «davom etaver» dedi. Nega bu yomon odat?
A: Haqiqiy hujumda ham xuddi shu oyna chiqadi. Toʻgʻri yechim: ichki CA sertifikatini kompyuterlarga IT boʻlimi oʻrnatadi va ogohlantirish yoʻqoladi.
\`\`\``,
    ru: `## Рукопожатие TLS 1.3

Браузер и сервер раньше не встречались, а по пути их могут слушать посторонние. И всё же за несколько десятков миллисекунд они договариваются об общем секретном ключе.

\`\`\`flow
title: TLS 1.3: согласование ключа и сертификат
actors: Браузер, Сервер
1->2: ClientHello: шифры, доля ключа | Браузер перечисляет знакомые шифры и отправляет свою открытую долю ключа. Имя сайта (SNI) здесь обычно видно открыто.
2->1: ServerHello: выбранный шифр и доля | Теперь обе стороны вычисляют одинаковый секретный ключ. Сам ключ по сети не передаётся никогда.
2=>1: Сертификат, подпись, Finished | С этого места всё зашифровано. Подпись доказывает, что у сервера есть закрытый ключ от сертификата.
1=>2: Finished | Браузер проверил имя, срок и подпись CA. При ошибке он остановится здесь.
1=>2: GET /kabinet | Ушёл первый HTTP-запрос.
\`\`\`

В TLS 1.3 зашифрованный запрос уходит после одного обмена туда и обратно, в TLS 1.2 после двух. Для каждого соединения создаётся новый ключ. Поэтому, даже если завтра украдут закрытый ключ сервера, записанный сегодня трафик расшифровать не получится (*forward secrecy*).

## Читаем сертификат

\`\`\`bash
$ openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \\
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
subject=CN=example.com
issuer=O=Example CA, CN=Example CA R1
notBefore=Oct  1 08:00:00 2026 GMT
notAfter=Dec 30 07:59:59 2026 GMT
X509v3 Subject Alternative Name:
    DNS:example.com, DNS:www.example.com
\`\`\`

- \`issuer\`: кто подписал. Обычно это **промежуточный CA**. Его самого подписал **корневой CA**, которому доверяет браузер или система.
- \`notBefore\`, \`notAfter\`: срок действия, здесь 90 дней.
- \`Subject Alternative Name\`: именно в этом списке браузер ищет имя сайта. \`shop.example.com\` здесь нет, значит, для него будет предупреждение.

Сроки становятся всё короче: с 15 марта 2026 года новые публичные сертификаты выдают максимум на 200 дней, а с 15 марта 2029 года будут выдавать на 47. Поэтому обновлять их нужно не вручную, а автоматически (например, через ACME).

## Что означает предупреждение

| Ошибка Chrome | Причина | Что делать |
|---|---|---|
| \`ERR_CERT_DATE_INVALID\` | Срок истёк или на компьютере неверные часы | Проверить часы, сообщить владельцу |
| \`ERR_CERT_COMMON_NAME_INVALID\` | Сертификат выдан на другое имя | Перечитать адрес |
| \`ERR_CERT_AUTHORITY_INVALID\` | Подписавший CA неизвестен | Не вводить пароль, уйти с сайта |

Поддельный сервер может скопировать сертификат, но закрытого ключа у него нет, поэтому шаг с подписью он не пройдёт. Опасность возникает, когда взломан сам CA.

> **Реальный случай.** В 2011 году взломали нидерландский центр сертификации DigiNotar, и злоумышленники выпустили поддельный сертификат для доменов Google. Его использовали для перехвата трафика пользователей в Иране. Браузеры отозвали доверие к DigiNotar, и в том же году компания обанкротилась.

Сегодня выпущенные сертификаты попадают в открытые журналы **Certificate Transparency**. Владелец домена может следить за ними и заметить чужой сертификат. А DNS-запись \`CAA\` ограничивает, какие CA вправе выдавать сертификат.

## Запомните и проверьте себя

- Ключ не пересылают по сети, стороны вычисляют его каждая у себя.
- Проверок три: имя, срок, цепочка подписей.
- Сертификат подтверждает имя домена, а не честность сайта.

\`\`\`check
Q: В сертификате есть example.com и www.example.com. Что будет, если открыть mail.example.com?
A: Браузер предупредит, что имя не совпадает. Нужно добавить mail.example.com в список SAN или получить сертификат на *.example.com.
Q: На внутреннем сайте компании появилась ошибка ERR_CERT_AUTHORITY_INVALID, и коллега говорит «жми продолжить». Почему это плохая привычка?
A: При настоящей атаке появится такое же окно. Правильное решение: IT-отдел устанавливает на компьютеры сертификат внутреннего CA, и предупреждение исчезает.
\`\`\``,
  },

  'routing-and-nat': {
    uz: `## NAT javobni kimga berishni qayerdan biladi

Uyda 10 ta qurilma, ochiq IP esa bitta. Router ularni **port raqami** bilan ajratadi: har bir ulanishga jadvalda alohida qator ochadi.

\`\`\`flow
title: Noutbuk saytga NAT orqali ulanadi
actors: Noutbuk, Router, Server, Notanish host
1->2: 192.168.1.34:51514 → 198.51.100.7:443 | Noutbuk paketni routerga beradi. Yuboruvchi manzili ichki.
2->3: 203.0.113.5:40001 → 198.51.100.7:443 | Router yuboruvchini oʻz ochiq IPsiga almashtiradi va yozib qoʻyadi: 40001 = 192.168.1.34:51514.
3->2: 198.51.100.7:443 → 203.0.113.5:40001 | Server faqat routerning ochiq manzilini koʻradi.
2->1: 198.51.100.7:443 → 192.168.1.34:51514 | Router jadvaldan 40001 ni topadi va javobni noutbukka uzatadi.
4x>2: 203.0.113.5:8080 ga kutilmagan paket | Jadvalda bunday qator yoʻq. Router paketni kimga berishni bilmaydi va tashlab yuboradi.
\`\`\`

Bu usul toʻliq nomi bilan **PAT** yoki *NAT overload* deyiladi. Oxirgi qadam NAT nega himoyadek tuyulishini koʻrsatadi: bu xavfsizlik qoidasi emas, shunchaki jadvalda yozuv yoʻq.

## Yoʻnaltirish jadvalini oʻqish

\`\`\`bash
$ ip route
default via 192.168.1.1 dev eth0
10.8.0.0/16 dev tun0 scope link
10.8.5.0/24 via 10.8.0.1 dev tun0
192.168.1.0/24 dev eth0 scope link src 192.168.1.34
\`\`\`

- \`192.168.1.0/24 ... scope link\`: qoʻshni qurilmalar, paket routersiz ketadi.
- \`10.8.0.0/16 dev tun0\`: ish tarmogʻiga VPN orqali boriladi.
- \`default via 192.168.1.1\`: boshqa mos yoʻl topilmasa, paket shu yerga beriladi.

\`10.8.5.9\` uchun uchta qator mos: \`default\`, \`/16\` va \`/24\`. **Eng aniq yoʻl yutadi**, yaʼni prefiksi eng uzuni: \`/24\`. Bu qoida *longest prefix match* deyiladi.

Butun yoʻlni \`traceroute\` (Windowsda \`tracert\`) koʻrsatadi:

\`\`\`bash
$ traceroute -n example.com
 1  192.168.1.1   1.2 ms
 2  100.64.0.1    8.4 ms
 3  * * *
 4  203.0.113.20  84.0 ms
\`\`\`

\`* * *\` aloqa uzilganini bildirmaydi: 3-router shunchaki javob qaytarmadi. Aloqa uzilgan boʻlsa, 4-qator ham chiqmas edi.

## NAT va marshrut qayerda himoya qilmaydi

| Holat | Nega xavfli | Himoya |
|---|---|---|
| *Port forwarding* yoki UPnP yoqilgan | Jadvalda doimiy teshik ochiladi | Keraksiz qoidalarni oʻchirish, UPnPni oʻchirish |
| Virus ichkaridan ulanadi | NAT chiquvchi ulanishga oʻzi yoʻl ochadi | Chiquvchi trafikni firewall bilan cheklash |
| IPv6 ishlatiladi | Qurilmalar odatda NATsiz, ochiq manzil oladi | Routerda IPv6 firewall |
| Soxta marshrut eʼloni | Internet trafigi begona tarmoqqa ketadi | RPKI: marshrut egasini tekshirish |

> **Haqiqiy voqea.** 2008-yil 24-fevralda Pakistan Telecom YouTubeni mamlakat ichida bloklamoqchi boʻldi va uning manzillari uchun \`/24\` marshrut eʼlon qildi. Eʼlon tashqariga chiqib ketdi. YouTubening oʻzi kengroq \`/22\` ni eʼlon qilardi, shuning uchun dunyo routerlari aniqroq \`/24\` ni tanladi va YouTube taxminan ikki soat ochilmadi.

## Eslab qoling va oʻzingizni tekshiring

- NAT jadvali: tashqi port = ichki IP va port.
- Bir nechta yoʻl mos kelsa, prefiksi eng uzuni tanlanadi.
- NAT faqat kutilmagan kirishni toʻxtatadi, ichkaridan chiqishni emas.

\`\`\`check
Q: Jadvalda 10.0.0.0/8 va 10.20.0.0/16 bor. 10.20.3.4 ga paket qaysi yoʻldan ketadi?
A: 10.20.0.0/16 orqali. Ikkalasi ham mos, lekin /16 aniqroq.
Q: Doʻstingiz uydagi kamerani tashqaridan koʻrish uchun routerda port ochmoqchi. Xavfsizroq yoʻl qanday?
A: Uy tarmogʻiga VPN orqali ulanish. Ochilgan portni esa butun internet koʻradi va robotlar uni tez topadi.
\`\`\``,
    ru: `## Откуда NAT знает, кому отдать ответ

Дома 10 устройств, а открытый IP один. Роутер различает их по **номеру порта**: для каждого соединения он заводит отдельную строку в таблице.

\`\`\`flow
title: Ноутбук подключается к сайту через NAT
actors: Ноутбук, Роутер, Сервер, Чужой хост
1->2: 192.168.1.34:51514 → 198.51.100.7:443 | Ноутбук отдаёт пакет роутеру. Адрес отправителя внутренний.
2->3: 203.0.113.5:40001 → 198.51.100.7:443 | Роутер подставляет свой открытый IP и записывает: 40001 = 192.168.1.34:51514.
3->2: 198.51.100.7:443 → 203.0.113.5:40001 | Сервер видит только открытый адрес роутера.
2->1: 198.51.100.7:443 → 192.168.1.34:51514 | Роутер находит в таблице 40001 и передаёт ответ ноутбуку.
4x>2: Нежданный пакет на 203.0.113.5:8080 | Такой строки в таблице нет. Роутер не знает, кому отдать пакет, и отбрасывает его.
\`\`\`

Полное название этого способа - **PAT**, или *NAT overload*. Последний шаг объясняет, почему NAT похож на защиту: это не правило безопасности, в таблице просто нет записи.

## Читаем таблицу маршрутизации

\`\`\`bash
$ ip route
default via 192.168.1.1 dev eth0
10.8.0.0/16 dev tun0 scope link
10.8.5.0/24 via 10.8.0.1 dev tun0
192.168.1.0/24 dev eth0 scope link src 192.168.1.34
\`\`\`

- \`192.168.1.0/24 ... scope link\`: соседние устройства, пакет идёт без роутера.
- \`10.8.0.0/16 dev tun0\`: рабочая сеть доступна через VPN.
- \`default via 192.168.1.1\`: сюда пакет уходит, если другого подходящего пути нет.

Для \`10.8.5.9\` подходят три строки: \`default\`, \`/16\` и \`/24\`. **Побеждает самый точный путь**, то есть самый длинный префикс: \`/24\`. Это правило называется *longest prefix match*.

Весь путь показывает \`traceroute\` (в Windows \`tracert\`):

\`\`\`bash
$ traceroute -n example.com
 1  192.168.1.1   1.2 ms
 2  100.64.0.1    8.4 ms
 3  * * *
 4  203.0.113.20  84.0 ms
\`\`\`

\`* * *\` не означает обрыв: третий роутер просто не ответил. При обрыве не было бы и четвёртой строки.

## Где NAT и маршруты не защищают

| Ситуация | Почему опасно | Защита |
|---|---|---|
| Включён *port forwarding* или UPnP | В таблице появляется постоянная дыра | Удалить лишние правила, выключить UPnP |
| Вирус подключается изнутри | NAT сам открывает путь исходящему соединению | Ограничить исходящий трафик файрволом |
| Используется IPv6 | Устройства обычно получают открытый адрес без NAT | Файрвол для IPv6 на роутере |
| Ложное объявление маршрута | Интернет-трафик уходит в чужую сеть | RPKI: проверка владельца маршрута |

> **Реальный случай.** 24 февраля 2008 года Pakistan Telecom хотел заблокировать YouTube внутри страны и объявил для его адресов маршрут \`/24\`. Объявление вышло наружу. Сам YouTube объявлял более широкий \`/22\`, поэтому роутеры по всему миру выбрали более точный \`/24\`, и YouTube не открывался около двух часов.

## Запомните и проверьте себя

- Таблица NAT: внешний порт = внутренний IP и порт.
- Если подходит несколько путей, выбирают самый длинный префикс.
- NAT останавливает только нежданные входящие пакеты, но не выход изнутри.

\`\`\`check
Q: В таблице есть 10.0.0.0/8 и 10.20.0.0/16. Каким путём пойдёт пакет на 10.20.3.4?
A: Через 10.20.0.0/16. Подходят оба, но /16 точнее.
Q: Друг хочет открыть порт на роутере, чтобы смотреть домашнюю камеру снаружи. Как сделать безопаснее?
A: Подключаться к домашней сети через VPN. Открытый порт виден всему интернету, и боты быстро его находят.
\`\`\``,
  },

  'what-is-a-firewall': {
    uz: `## Bitta ulanish firewalldan qanday oʻtadi

Zamonaviy firewall odatda **stateful**: u ruxsat berilgan ulanishni eslab qoladi va javobni shu yozuv boʻyicha oʻtkazadi.

\`\`\`flow
title: Chiqishga ruxsat bor, begona kirishga yoʻq
actors: Noutbuk, Firewall, Server, Notanish host
1->2: SYN: 198.51.100.7:443 ga | Qoida bor: ichkaridan 443-portga chiqish mumkin. Firewall ulanishni holat jadvaliga yozadi.
2->3: SYN oʻtkazildi | Paket serverga ketdi.
3->2: SYN-ACK: javob | Javob uchun alohida qoida kerak emas, u jadvaldagi ulanishga tegishli.
2->1: Javob oʻtkazildi | Suhbat davom etadi.
4x>2: SYN: 3389-portga | Bu yangi ulanish va uni hech kim soʻramagan. Mos qoida yoʻq, demak taqiqlanadi va logga yoziladi.
\`\`\`

Koʻp firewall qoidalarni **yuqoridan pastga** oʻqiydi va birinchi mos kelganida toʻxtaydi. Roʻyxat oxirida «qolgan hammasi taqiq» turadi, bu *default deny* deyiladi. Taqiqning ikki turi bor: \`drop\` paketni jimgina tashlaydi, \`reject\` esa rad javobini yuboradi.

## Qoidalarni yozish va logni oʻqish

Ubuntu serverida \`ufw\` bilan:

\`\`\`bash
$ sudo ufw default deny incoming
$ sudo ufw allow from 10.0.5.0/24 to any port 22 proto tcp
$ sudo ufw allow 443/tcp
$ sudo ufw enable
$ sudo ufw status numbered
Status: active

     To                         Action      From
     --                         ------      ----
[ 1] 22/tcp                     ALLOW IN    10.0.5.0/24
[ 2] 443/tcp                    ALLOW IN    Anywhere
[ 3] 443/tcp (v6)               ALLOW IN    Anywhere (v6)
\`\`\`

SSH faqat administratorlar subnetidan, sayt esa hammaga ochiq. SSH qoidasini \`enable\`dan **oldin** yozing, aks holda serverdan oʻzingiz ham ajralib qolasiz.

Bloklangan paket logda shunday koʻrinadi (qisqartirilgan):

\`\`\`
[UFW BLOCK] IN=eth0 SRC=198.51.100.23 DST=203.0.113.20 PROTO=TCP SPT=41822 DPT=3389 SYN
\`\`\`

\`SRC\` kimdan, \`DPT\` qaysi portga, \`SYN\` yangi ulanish. Demak, kimdir masofaviy ish stoli (RDP) portini tekshirdi. Bitta bunday yozuv oddiy hol. Bitta manzildan oʻnlab portga urinish esa skanerlashdir.

Laboratoriyadagi qoidalar notoʻgʻri tartibda turibdi. Ularni tuzating:

\`\`\`lab
firewall
\`\`\`

## Qoidalar qayerda xato beradi

| Xato | Oqibat | Toʻgʻrisi |
|---|---|---|
| «Any → any: allow» vaqtincha qoʻyilib, unutilgan | Firewall bor, himoya yoʻq | Har bir qoidaga egasi va muddatini yozish |
| Maʼlumotlar bazasi porti hammaga ochiq | Parol tanlash va maʼlumot oʻgʻirlash | Faqat ilova serveri IPsidan ruxsat |
| Keng ruxsat aniq taqiqdan yuqorida turibdi | Taqiq hech qachon ishlamaydi | Aniq qoidalarni yuqoriga koʻchirish |
| Chiqishga hech qanday cheklov yoʻq | Zararli dastur maʼlumotni bemalol chiqaradi | Serverlarga faqat kerakli manzillarni ochish |

> **Haqiqiy voqea.** 2019-yilda Capital One bankining bulutdagi maʼlumotlari oʻgʻirlandi. Hujumchi notoʻgʻri sozlangan WAF orqali ichki xizmatga soʻrov yubordi va vaqtinchalik kalitlarni oldi. AQSH va Kanadada taxminan 106 million kishi zarar koʻrdi. Himoya vositasining oʻzi ham kam huquq bilan ishlashi kerak.

## Eslab qoling va oʻzingizni tekshiring

- Avval hammasini taqiqlang, keyin faqat keragini oching.
- Stateful firewall javob trafigi uchun alohida qoida soʻramaydi.
- Qoidalarni muntazam koʻrib chiqing: eskirgan ruxsat ochiq eshikdir.

\`\`\`check
Q: 1-qoida: allow tcp any → any 22. 2-qoida: deny tcp 198.51.100.23 → any 22. Shu manzil SSHga ulana oladimi?
A: Ha, agar firewall birinchi mos qoidada toʻxtasa. 1-qoida uni oʻtkazib yuboradi. Taqiqni yuqoriga koʻchirish kerak.
Q: Firewall 443-portga ruxsat bergan. U SQL injectionni toʻxtatadimi?
A: Oddiy firewall yoʻq: u manzil va portni koʻradi, soʻrov ichini emas. Kodni tuzatish va qoʻshimcha qatlam sifatida WAF kerak.
\`\`\``,
    ru: `## Как одно соединение проходит через файрвол

Современный файрвол обычно **stateful**: он запоминает разрешённое соединение и пропускает ответ по этой записи.

\`\`\`flow
title: Выход разрешён, чужой вход закрыт
actors: Ноутбук, Файрвол, Сервер, Чужой хост
1->2: SYN: на 198.51.100.7:443 | Правило есть: изнутри можно выходить на порт 443. Файрвол заносит соединение в таблицу состояний.
2->3: SYN пропущен | Пакет ушёл на сервер.
3->2: SYN-ACK: ответ | Отдельное правило для ответа не нужно: он относится к соединению из таблицы.
2->1: Ответ пропущен | Разговор продолжается.
4x>2: SYN: на порт 3389 | Это новое соединение, и его никто не запрашивал. Подходящего правила нет, значит, запрет и запись в лог.
\`\`\`

Многие файрволы читают правила **сверху вниз** и останавливаются на первом подходящем. В конце списка стоит «всё остальное запретить», это называют *default deny*. Запрет бывает двух видов: \`drop\` молча выбрасывает пакет, \`reject\` отправляет отказ.

## Пишем правила и читаем лог

На сервере Ubuntu через \`ufw\`:

\`\`\`bash
$ sudo ufw default deny incoming
$ sudo ufw allow from 10.0.5.0/24 to any port 22 proto tcp
$ sudo ufw allow 443/tcp
$ sudo ufw enable
$ sudo ufw status numbered
Status: active

     To                         Action      From
     --                         ------      ----
[ 1] 22/tcp                     ALLOW IN    10.0.5.0/24
[ 2] 443/tcp                    ALLOW IN    Anywhere
[ 3] 443/tcp (v6)               ALLOW IN    Anywhere (v6)
\`\`\`

SSH открыт только для подсети администраторов, сайт открыт всем. Правило для SSH добавляйте **до** \`enable\`, иначе сами потеряете доступ к серверу.

Заблокированный пакет выглядит в логе так (строка сокращена):

\`\`\`
[UFW BLOCK] IN=eth0 SRC=198.51.100.23 DST=203.0.113.20 PROTO=TCP SPT=41822 DPT=3389 SYN
\`\`\`

\`SRC\` - от кого, \`DPT\` - на какой порт, \`SYN\` - новое соединение. Значит, кто-то проверил порт удалённого рабочего стола (RDP). Одна такая запись - обычное дело. А вот попытки с одного адреса на десятки портов - это сканирование.

В лаборатории правила стоят в неверном порядке. Исправьте их:

\`\`\`lab
firewall
\`\`\`

## Где правила дают сбой

| Ошибка | Последствие | Как правильно |
|---|---|---|
| «Any → any: allow» поставили на время и забыли | Файрвол есть, защиты нет | Указывать у каждого правила владельца и срок |
| Порт базы данных открыт всем | Подбор пароля и кража данных | Разрешить только IP сервера приложения |
| Широкое разрешение стоит выше точного запрета | Запрет никогда не срабатывает | Поднять точные правила наверх |
| Исходящий трафик никак не ограничен | Вредоносная программа спокойно выносит данные | Открывать серверам только нужные адреса |

> **Реальный случай.** В 2019 году у банка Capital One украли данные из облака. Злоумышленник через неверно настроенный WAF отправил запрос внутренней службе и получил временные ключи. Пострадали около 106 миллионов человек в США и Канаде. Средство защиты тоже должно работать с минимальными правами.

## Запомните и проверьте себя

- Сначала запретите всё, потом откройте только нужное.
- Stateful-файрволу не нужно отдельное правило для ответов.
- Регулярно пересматривайте правила: устаревшее разрешение - это открытая дверь.

\`\`\`check
Q: Правило 1: allow tcp any → any 22. Правило 2: deny tcp 198.51.100.23 → any 22. Подключится ли этот адрес по SSH?
A: Да, если файрвол останавливается на первом подходящем правиле. Правило 1 его пропустит. Запрет нужно поднять выше.
Q: Файрвол разрешает порт 443. Остановит ли он SQL-инъекцию?
A: Обычный - нет: он видит адрес и порт, но не содержимое запроса. Нужно исправить код и добавить WAF как дополнительный слой.
\`\`\``,
  },

  'vpn-and-proxy': {
    uz: `## Tunnel ichida paketga nima boʻladi

VPN dasturi har bir paketni butunligicha shifrlaydi va uni VPN serverga yoʻl olgan **yangi paket** ichiga soladi.

\`\`\`flow
title: Noutbuk saytni VPN orqali ochadi
actors: Noutbuk, Provayder, VPN server, Sayt
1=>2: Shifrlangan paket, VPN serverga | Provayder yoki Wi-Fi egasi faqat VPN server manzilini, vaqt va hajmni koʻradi.
2=>3: Oʻsha paket uzatildi | Yoʻlda uni hech kim ocha olmaydi.
3->4: Paket ochildi va saytga ketdi | Tunnel shu yerda tugaydi. Sayt HTTPS boʻlsa, ichki matnni TLS himoya qilishda davom etadi.
4->3: Javob VPN serverga keldi | Sayt sizning emas, VPN serverning IP manzilini koʻradi.
3=>2: Javob qayta shifrlandi | Server javobni yana tunnelga soladi.
2=>1: Javob noutbukka yetdi | VPN dasturi uni ochib, brauzerga beradi.
\`\`\`

Demak, VPN koʻrish imkonini yoʻqotmaydi, uni boshqa joyga **koʻchiradi**:

| Kim | VPNsiz (HTTPS sayt) | VPN bilan |
|---|---|---|
| Wi-Fi egasi, provayder | Sayt nomi va IPsi | Faqat VPN server manzili |
| VPN xizmati | Hech narsa | Sayt nomi va IPsi |
| Sayt | Sizning IP manzilingiz | VPN server IPsi |

Sayt sizni baribir hisobingiz yoki cookie orqali taniydi.

## Tunnel ishlayotganini tekshirish

WireGuard oʻrnatilgan Linux kompyuterda:

\`\`\`bash
$ sudo wg show
interface: wg0
  private key: (hidden)
  listening port: 51820

peer: (server ochiq kaliti)
  endpoint: 203.0.113.50:51820
  allowed ips: 0.0.0.0/0
  latest handshake: 41 seconds ago
  transfer: 12.40 MiB received, 3.10 MiB sent
\`\`\`

- \`endpoint\`: VPN server manzili, provayder koʻradigan yagona manzil shu.
- \`latest handshake\`: kalit yaqinda yangilangan, tunnel tirik. Bu qator umuman boʻlmasa, aloqa oʻrnatilmagan.
- \`allowed ips: 0.0.0.0/0\`: barcha **IPv4** trafik tunnelga ketadi. \`::/0\` yozilmagan, shuning uchun IPv6 trafik tunneldan tashqarida qolishi mumkin. Bu *VPN leak* deyiladi.

Agar u yerda \`10.0.0.0/8\` tursa, faqat ish tarmogʻi tunneldan oʻtadi (*split tunnel*). Proksi esa bitta dastur uchun yoziladi:

\`\`\`bash
$ curl -x http://10.0.0.5:3128 https://example.com
\`\`\`

Bu yerda proksidan faqat \`curl\` soʻrovi oʻtadi. HTTPS saytda oddiy proksi domen nomini koʻradi, matnni esa yoʻq.

## VPN ham hujum nishoni

Korxona VPN serveri internetga ochiq turadi va ichki tarmoqqa eshik boʻladi.

| Xavf | Himoya |
|---|---|
| Oʻgʻirlangan yoki takror ishlatilgan parol | MFA, ishdan ketganlar hisobini oʻchirish |
| Yangilanmagan VPN server | Yamoqlarni darhol oʻrnatish |
| VPNdan kirgan odam hamma joyni koʻradi | Faqat kerakli serverlarga ruxsat |
| VPN uzilsa, trafik ochiq ketadi | *Kill switch* funksiyasi |
| Bepul VPN tarixingizni sotadi | Egasi va siyosati aniq xizmatni tanlash |

> **Haqiqiy voqea.** 2021-yil may oyida hujumchilar AQSHdagi Colonial Pipeline tarmogʻiga eski VPN hisobi orqali kirdi. Parol sizib chiqqan, MFA esa yoqilmagan edi. Kompaniya yoqilgʻi quvurini bir necha kunga toʻxtatdi va taxminan 4,4 million dollar toʻlov qildi.

## Eslab qoling va oʻzingizni tekshiring

- VPN server sizning yangi «provayderingiz»: unga ishonasizmi?
- VPN virus va phishingdan himoya qilmaydi.
- Uzoqdan ishlashda VPN doim MFA bilan birga boʻlsin.

\`\`\`check
Q: VPN yoqilgan holda Google hisobingizga kirdingiz. Google sizni tanimaydimi?
A: Taniydi. VPN faqat IP manzilni almashtiradi, siz esa hisob nomingiz bilan oʻzingizni tanitdingiz.
Q: Xodimda split tunnel yoqilgan: allowed ips = 10.0.0.0/8. Kafeda u oddiy HTTP saytni ochdi. VPN bu trafikni himoya qiladimi?
A: Yoʻq. Faqat 10.x.x.x manzillari tunnelga ketadi. Ochiq saytga ketgan HTTP trafikni kafedagi Wi-Fi egasi oʻqiy oladi.
\`\`\``,
    ru: `## Что происходит с пакетом в туннеле

VPN-программа шифрует каждый пакет целиком и кладёт его внутрь **нового пакета**, который идёт на VPN-сервер.

\`\`\`flow
title: Ноутбук открывает сайт через VPN
actors: Ноутбук, Провайдер, VPN-сервер, Сайт
1=>2: Зашифрованный пакет для VPN-сервера | Провайдер или владелец Wi-Fi видит только адрес VPN-сервера, время и объём.
2=>3: Тот же пакет передан дальше | Открыть его по дороге никто не может.
3->4: Пакет раскрыт и ушёл на сайт | Здесь туннель заканчивается. Если сайт на HTTPS, содержимое дальше защищает TLS.
4->3: Ответ пришёл на VPN-сервер | Сайт видит IP-адрес VPN-сервера, а не ваш.
3=>2: Ответ снова зашифрован | Сервер опять кладёт ответ в туннель.
2=>1: Ответ дошёл до ноутбука | VPN-программа раскрывает его и отдаёт браузеру.
\`\`\`

То есть VPN не убирает возможность наблюдать, а **переносит** её в другое место:

| Кто | Без VPN (сайт на HTTPS) | С VPN |
|---|---|---|
| Владелец Wi-Fi, провайдер | Имя и IP сайта | Только адрес VPN-сервера |
| VPN-сервис | Ничего | Имя и IP сайта |
| Сайт | Ваш IP-адрес | IP VPN-сервера |

Сайт всё равно узнает вас по аккаунту или cookie.

## Проверяем, что туннель работает

На компьютере с Linux и WireGuard:

\`\`\`bash
$ sudo wg show
interface: wg0
  private key: (hidden)
  listening port: 51820

peer: (открытый ключ сервера)
  endpoint: 203.0.113.50:51820
  allowed ips: 0.0.0.0/0
  latest handshake: 41 seconds ago
  transfer: 12.40 MiB received, 3.10 MiB sent
\`\`\`

- \`endpoint\`: адрес VPN-сервера, единственный адрес, который видит провайдер.
- \`latest handshake\`: ключ недавно обновлён, туннель жив. Если этой строки нет совсем, связь не установлена.
- \`allowed ips: 0.0.0.0/0\`: в туннель идёт весь трафик **IPv4**. Строки \`::/0\` нет, поэтому трафик IPv6 может пойти мимо туннеля. Это называют *VPN leak*.

Если там стоит \`10.0.0.0/8\`, через туннель идёт только рабочая сеть (*split tunnel*). А прокси указывают для одной программы:

\`\`\`bash
$ curl -x http://10.0.0.5:3128 https://example.com
\`\`\`

Здесь через прокси идёт только запрос \`curl\`. Для сайта на HTTPS обычный прокси видит имя домена, но не содержимое.

## VPN тоже атакуют

Корпоративный VPN-сервер открыт в интернет и служит дверью во внутреннюю сеть.

| Риск | Защита |
|---|---|
| Украденный или повторно использованный пароль | MFA, удаление аккаунтов уволенных |
| VPN-сервер без обновлений | Ставить исправления сразу |
| После входа через VPN видно всё | Доступ только к нужным серверам |
| VPN оборвался, и трафик пошёл открыто | Функция *kill switch* |
| Бесплатный VPN продаёт вашу историю | Выбирать сервис с понятным владельцем и правилами |

> **Реальный случай.** В мае 2021 года злоумышленники вошли в сеть американской компании Colonial Pipeline через старый VPN-аккаунт. Пароль уже утёк, а MFA не была включена. Компания на несколько дней остановила топливный трубопровод и заплатила выкуп около 4,4 миллиона долларов.

## Запомните и проверьте себя

- VPN-сервер становится вашим новым «провайдером»: вы ему доверяете?
- VPN не защищает от вирусов и фишинга.
- Для удалённой работы VPN всегда должен идти вместе с MFA.

\`\`\`check
Q: Вы включили VPN и вошли в аккаунт Google. Google вас не узнает?
A: Узнает. VPN меняет только IP-адрес, а вы сами представились, когда вошли в аккаунт.
Q: У сотрудника включён split tunnel: allowed ips = 10.0.0.0/8. В кафе он открыл обычный HTTP-сайт. Защитит ли VPN этот трафик?
A: Нет. В туннель идут только адреса 10.x.x.x. HTTP-трафик к открытому сайту сможет прочитать владелец Wi-Fi в кафе.
\`\`\``,
  },
};
