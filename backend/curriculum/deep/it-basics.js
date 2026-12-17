/** In-depth lesson text for the it-basics domain. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'hardware-basics': {
    uz: `## Nega kompyuterda bir necha xil xotira bor

Tez xotira qimmat va kichik, arzon xotira esa katta va sekin. Shuning uchun kompyuter ularni zina qilib qoʻyadi: kerakli maʼlumot pastdan yuqoriga, protsessorga yaqinroq koʻtariladi. Quyidagi vaqtlar taxminiy. Farqni his qilish uchun 1 nanosekundni 1 soniya deb tasavvur qilamiz.

\`\`\`stack
title: Protsessordan diskkacha: kim qancha kutadi
CPU keshi | 1 ns, hajmi bir necha MB | Bizning oʻlchovda 1 soniya. Protsessor hozir ishlatayotgan maʼlumot shu yerda turadi.
RAM | 100 ns, hajmi 8-32 GB | Bizning oʻlchovda 100 soniya. Ochiq dastur va fayllar shu yerda, jumladan parol va shifrlash kalitlari ham.
SSD | 0,1 ms, hajmi 256 GB va undan katta | Bizning oʻlchovda 28 soatga yaqin. Harakatlanuvchi qismi yoʻq, shuning uchun HDDdan ancha tez.
HDD | 10 ms, hajmi bir necha TB | Bizning oʻlchovda 116 kunga yaqin. Oʻquvchi kallak kerakli joyga borguncha kutiladi.
\`\`\`

RAM yetmay qolsa, tizim uning bir qismini diskka koʻchiradi (*swap*). Kompyuter «qotib qolishi»ning keng tarqalgan sababi shu: u RAM oʻrniga ming marta va undan ham sekinroq diskni kutmoqda.

## Oʻz kompyuteringizni oʻqing

\`\`\`bash
$ free -h
               total        used        free      shared  buff/cache   available
Mem:            15Gi       6.0Gi       1.2Gi       412Mi       8.2Gi       8.9Gi
Swap:          2.0Gi       128Mi       1.9Gi
$ lsblk
NAME        MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS
nvme0n1     259:0    0 476.9G  0 disk
├─nvme0n1p1 259:1    0   512M  0 part /boot/efi
└─nvme0n1p2 259:2    0 476.4G  0 part /
\`\`\`

- \`available 8.9Gi\`: yangi dasturlar uchun qolgan joy. \`free\` ustuniga qarab xavotir olmang: boʻsh RAM disk keshi sifatida ishlatiladi va kerak boʻlsa darhol boʻshatiladi.
- \`Swap ... 128Mi\`: diskka ozgina koʻchgan, bu normal. Swap doim toʻla boʻlsa, RAM yetishmayapti.
- \`476.9G\`: bu 512 GB disk. Ishlab chiqaruvchi 1 GBni 1 000 000 000 bayt deb, \`lsblk\` esa 1 073 741 824 bayt deb sanaydi. Joy yoʻqolmagan.
- \`/boot/efi\`: UEFI yuklovchini shu boʻlimdan topadi.

Windowsda shu maʼlumot Task Manager → Performance boʻlimida.

## Apparat darajasidagi xavflar

| Xavf | Nima boʻladi | Himoya |
|---|---|---|
| Noutbuk oʻgʻirlandi | Disk boshqa kompyuterga ulanadi va tizim parolisiz oʻqiladi | Diskni shifrlash: BitLocker, FileVault, LUKS |
| Topib olingan USB | Oʻzini klaviatura deb tanishtirib, buyruq yozadi | Begona USBni ulamaslik |
| Yuklovchi almashtirildi | Zararli kod tizimdan oldin ishga tushadi | Secure Boot, UEFI yangilanishi |
| Eski disk sotildi | Oʻchirilgan fayllar tiklanadi | Sotishdan oldin toʻliq tozalash yoki shifrlash |

Faylni oʻchirish odatda faqat roʻyxatdagi yozuvni olib tashlaydi, baytlar esa ustiga yangisi yozilguncha diskda qoladi. SSDda TRIM bu joyni tezroq tozalashi mumkin, shuning uchun u yerda tiklash qiyinroq.

> **Haqiqiy voqea.** 2018-yil yanvarda Meltdown va Spectre zaifliklari eʼlon qilindi. Xato dasturda emas, protsessorlarning tezlashtirish usulida edi: oddiy dastur oʻziga tegishli boʻlmagan xotirani oʻqishi mumkin edi. Yechim tizim, brauzer va protsessor mikrokodi yangilanishlari orqali tarqatildi.

## Eslab qoling va oʻzingizni tekshiring

- Tezlik tartibi: CPU keshi → RAM → SSD → HDD.
- Tizim paroli diskni himoya qilmaydi, shifrlash himoya qiladi.
- BIOS/UEFI ham dastur, uni ham yangilash kerak.

\`\`\`check
Q: Noutbuk oʻgʻirlandi. Windows paroli kuchli, lekin disk shifrlanmagan. Fayllar xavfsizmi?
A: Yoʻq. Diskni chiqarib, boshqa kompyuterga ulash kifoya. BitLocker yoqilgan boʻlsa, kalitsiz fayllar oʻqilmas edi.
Q: Tergovchi ishlab turgan kompyuterni topdi. Nega uni darhol rozetkadan uzmaydi?
A: RAMda ochiq ulanishlar, jarayonlar va shifrlash kalitlari bor, tok uzilsa ular yoʻqoladi. Avval RAM nusxasi olinadi.
\`\`\``,
    ru: `## Зачем компьютеру несколько видов памяти

Быстрая память дорогая и маленькая, дешёвая - большая и медленная. Поэтому в компьютере их выстраивают лесенкой: нужные данные поднимаются снизу вверх, ближе к процессору. Времена ниже приблизительные. Чтобы почувствовать разницу, представим, что 1 наносекунда длится 1 секунду.

\`\`\`stack
title: От процессора до диска: кто сколько ждёт
Кэш CPU | 1 нс, несколько МБ | В нашем масштабе 1 секунда. Здесь лежит то, с чем процессор работает прямо сейчас.
RAM | 100 нс, 8-32 ГБ | В нашем масштабе 100 секунд. Здесь открытые программы и файлы, в том числе пароли и ключи шифрования.
SSD | 0,1 мс, от 256 ГБ | В нашем масштабе около 28 часов. Движущихся частей нет, поэтому он намного быстрее HDD.
HDD | 10 мс, несколько ТБ | В нашем масштабе около 116 дней. Приходится ждать, пока головка дойдёт до нужного места.
\`\`\`

Когда RAM не хватает, система переносит её часть на диск (*swap*). Это частая причина, по которой компьютер «зависает»: вместо RAM он ждёт диск, который медленнее в тысячу раз и больше.

## Читаем свой компьютер

\`\`\`bash
$ free -h
               total        used        free      shared  buff/cache   available
Mem:            15Gi       6.0Gi       1.2Gi       412Mi       8.2Gi       8.9Gi
Swap:          2.0Gi       128Mi       1.9Gi
$ lsblk
NAME        MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS
nvme0n1     259:0    0 476.9G  0 disk
├─nvme0n1p1 259:1    0   512M  0 part /boot/efi
└─nvme0n1p2 259:2    0 476.4G  0 part /
\`\`\`

- \`available 8.9Gi\`: сколько осталось для новых программ. Маленькое число в столбце \`free\` не страшно: незанятую RAM система отдаёт под кэш диска и при нужде сразу освобождает.
- \`Swap ... 128Mi\`: на диск ушло немного, это нормально. Если swap постоянно полон, RAM не хватает.
- \`476.9G\`: это диск на 512 ГБ. Производитель считает 1 ГБ как 1 000 000 000 байт, а \`lsblk\` как 1 073 741 824. Место никуда не пропало.
- \`/boot/efi\`: в этом разделе UEFI находит загрузчик.

В Windows то же самое показывает Диспетчер задач → Производительность.

## Угрозы на уровне железа

| Угроза | Что происходит | Защита |
|---|---|---|
| Украли ноутбук | Диск подключают к другому компьютеру и читают без пароля системы | Шифрование диска: BitLocker, FileVault, LUKS |
| Найденная флешка | Притворяется клавиатурой и набирает команды | Не подключать чужие USB |
| Подменили загрузчик | Вредоносный код стартует раньше системы | Secure Boot, обновления UEFI |
| Продали старый диск | Удалённые файлы восстанавливают | Полная очистка или шифрование перед продажей |

Удаление файла обычно убирает только запись в списке, а сами байты лежат на диске, пока поверх не запишут новые. На SSD это место быстрее очищает TRIM, поэтому восстановить данные там труднее.

> **Реальный случай.** В январе 2018 года объявили об уязвимостях Meltdown и Spectre. Ошибка была не в программе, а в способе, которым процессоры ускоряют работу: обычная программа могла прочитать чужую память. Исправления разошлись через обновления системы, браузеров и микрокода процессоров.

## Запомните и проверьте себя

- По скорости: кэш CPU → RAM → SSD → HDD.
- Пароль системы не защищает диск, его защищает шифрование.
- BIOS/UEFI тоже программа, и её тоже нужно обновлять.

\`\`\`check
Q: Украли ноутбук. Пароль Windows сильный, но диск не зашифрован. Файлы в безопасности?
A: Нет. Достаточно вынуть диск и подключить к другому компьютеру. С включённым BitLocker файлы без ключа не прочитать.
Q: Следователь нашёл работающий компьютер. Почему он не выдёргивает его из розетки сразу?
A: В RAM лежат открытые соединения, процессы и ключи шифрования, без питания они исчезнут. Сначала снимают копию RAM.
\`\`\``,
  },

  'os-basics': {
    uz: `## Dastur faylni yadrodan soʻraydi

Dastur diskka oʻzi tega olmaydi. Protsessorda ikki rejim bor: yadro toʻliq huquqli **kernel mode**da, oddiy dasturlar cheklangan **user mode**da ishlaydi. Dasturga biror narsa kerak boʻlsa, u yadroga **tizim chaqiruvi** (*system call*) yuboradi.

\`\`\`flow
title: cat dasturi ikkita faylni ochmoqchi
actors: cat, Yadro, Disk
1->2: openat: hisobot.txt | Dastur faylni ochishni soʻraydi. Yadro avval tekshiradi: bu foydalanuvchiga oʻqish mumkinmi?
2->3: Shu faylning bloklarini oʻqi | Ruxsat bor. Fayl tizimi nomni diskdagi aniq joyga aylantiradi.
3->2: Baytlar | Disk maʼlumotni qaytaradi, yadro uni keshga ham qoʻyadi.
2->1: Fayl mazmuni | Baytlar dastur xotirasiga koʻchiriladi va ekranga chiqadi.
1x>2: openat: /etc/shadow | Bu faylda parol hashlari turadi. Oddiy foydalanuvchiga uni oʻqish mumkin emas.
2->1: EACCES: Permission denied | Yadro rad etdi. Dastur diskka yetib ham bormadi.
\`\`\`

Har bir ruxsat tekshiruvi shu bitta nuqtada, yadroda boʻladi. Shuning uchun yadrodagi xato oddiy dasturdagi xatodan ancha xavfli.

## Jarayonlar daraxtini oʻqish

Har bir jarayonning raqami (**PID**), uni ishga tushirgan ota jarayoni (**PPID**) va egasi bor. Dastur odatda oʻz egasining huquqlari bilan ishlaydi.

\`\`\`bash
$ ps -eo pid,ppid,user,comm
    PID    PPID USER     COMMAND
      1       0 root     systemd
    840       1 root     sshd
    910       1 root     nginx
    911     910 www-data nginx
   4127     911 www-data sh
\`\`\`

- \`1 systemd\`: yadro ishga tushirgan birinchi jarayon, qolganlari undan tarqaladi.
- \`911 nginx\`: veb-server ishchisi. U \`root\` emas, huquqi cheklangan \`www-data\` nomidan ishlaydi. Bu toʻgʻri sozlama.
- \`4127 sh\`: bu yerda toʻxtang. Uning otasi 911, yaʼni **veb-server buyruq qobigʻini ochgan**. Oddiy sayt bunday qilmaydi, koʻpincha bu saytdagi zaiflik orqali buyruq bajarilayotganini bildiradi.

Tahlilchi jarayon nomiga emas, «uni kim ishga tushirdi?» degan savolga qaraydi. Windowsda Word \`powershell.exe\`ni ishga tushirsa, bu ham xuddi shunday belgi. U yerda roʻyxatni Task Manager yoki \`tasklist\` koʻrsatadi.

## Oddiy foydalanuvchidan administratorga

Hujumchi koʻpincha oddiy foydalanuvchi huquqi bilan kiradi va keyin root yoki administrator boʻlishga urinadi. Bu **imtiyozni oshirish** (*privilege escalation*) deyiladi.

| Himoya | Nima beradi |
|---|---|
| Kundalik ish uchun oddiy hisob | Ochilgan virus butun tizimni emas, faqat sizning fayllaringizni koʻradi |
| \`sudo\` va UAC | Muhim amal alohida tasdiq soʻraydi. Oʻzingiz boshlamagan boʻlsangiz, rad eting |
| Tez yangilash | Maʼlum yadro xatolarini yopadi |
| Keraksiz xizmatlarni oʻchirish | Hujum uchun kamroq joy qoladi |

> **Haqiqiy voqea.** 2016-yil oktabrda Linux yadrosidagi Dirty COW (CVE-2016-5195) zaifligi ochiqlandi. U yadroda 2007-yildan beri bor edi. Oddiy foydalanuvchi u orqali faqat oʻqish mumkin boʻlgan faylni oʻzgartirib, root huquqini olishi mumkin edi. Yechim bitta edi: yadroni yangilash va tizimni qayta yuklash.

## Eslab qoling va oʻzingizni tekshiring

- Dastur → tizim chaqiruvi → yadro → apparat.
- Jarayon uni ishga tushirgan foydalanuvchining huquqlarini oladi.
- Shubhali jarayonda avval PPID va USER ustunlariga qarang.

\`\`\`check
Q: Veb-server root nomidan ishlayapti. Saytda zaiflik topilsa, bu nimani oʻzgartiradi?
A: Hujumchining buyruqlari ham root huquqi bilan bajariladi va butun server uning qoʻliga oʻtadi. www-data boʻlsa, zarar ancha cheklangan boʻlardi.
Q: Server yadrosi yangilandi, lekin qayta yuklanmadi. Zaiflik yopildimi?
A: Odatda yoʻq. Xotirada hali eski yadro ishlayapti. uname -r qaysi versiya ishlayotganini koʻrsatadi. Qayta yuklash yoki live patching kerak.
\`\`\``,
    ru: `## Программа просит файл у ядра

Сама программа к диску прикоснуться не может. У процессора два режима: ядро работает в **kernel mode** с полными правами, обычные программы - в ограниченном **user mode**. Когда программе что-то нужно, она делает **системный вызов** (*system call*).

\`\`\`flow
title: Программа cat открывает два файла
actors: cat, Ядро, Диск
1->2: openat: hisobot.txt | Программа просит открыть файл. Ядро сначала проверяет: можно ли этому пользователю его читать?
2->3: Прочитай блоки этого файла | Доступ есть. Файловая система переводит имя в точное место на диске.
3->2: Байты | Диск возвращает данные, ядро заодно кладёт их в кэш.
2->1: Содержимое файла | Байты копируются в память программы и выводятся на экран.
1x>2: openat: /etc/shadow | В этом файле лежат хеши паролей. Обычному пользователю читать его нельзя.
2->1: EACCES: Permission denied | Ядро отказало. До диска программа даже не дошла.
\`\`\`

Все проверки прав проходят в одной точке, в ядре. Поэтому ошибка в ядре намного опаснее ошибки в обычной программе.

## Читаем дерево процессов

У каждого процесса есть номер (**PID**), родитель, который его запустил (**PPID**), и владелец. Обычно программа работает с правами своего владельца.

\`\`\`bash
$ ps -eo pid,ppid,user,comm
    PID    PPID USER     COMMAND
      1       0 root     systemd
    840       1 root     sshd
    910       1 root     nginx
    911     910 www-data nginx
   4127     911 www-data sh
\`\`\`

- \`1 systemd\`: первый процесс, который запустило ядро, от него идут остальные.
- \`911 nginx\`: рабочий процесс веб-сервера. Он запущен не от \`root\`, а от ограниченного \`www-data\`. Это правильная настройка.
- \`4127 sh\`: здесь остановитесь. Его родитель 911, то есть **веб-сервер открыл командную оболочку**. Обычный сайт так не делает, и чаще всего это значит, что через уязвимость сайта выполняют команды.

Аналитик смотрит не на имя процесса, а на вопрос «кто его запустил?». Если в Windows Word запускает \`powershell.exe\`, это такой же признак. Список там показывают Диспетчер задач или \`tasklist\`.

## От обычного пользователя к администратору

Злоумышленник часто входит с правами обычного пользователя, а потом пытается стать root или администратором. Это называется **повышение привилегий** (*privilege escalation*).

| Защита | Что даёт |
|---|---|
| Обычный аккаунт для повседневной работы | Запущенный вирус увидит только ваши файлы, а не всю систему |
| \`sudo\` и UAC | Важное действие требует отдельного подтверждения. Если вы его не начинали, откажите |
| Быстрые обновления | Закрывают известные ошибки ядра |
| Отключение лишних служб | Остаётся меньше мест для атаки |

> **Реальный случай.** В октябре 2016 года раскрыли уязвимость ядра Linux Dirty COW (CVE-2016-5195). Она жила в ядре с 2007 года. Через неё обычный пользователь мог изменить файл, доступный ему только для чтения, и получить права root. Решение было одно: обновить ядро и перезагрузить систему.

## Запомните и проверьте себя

- Программа → системный вызов → ядро → железо.
- Процесс получает права пользователя, который его запустил.
- У подозрительного процесса сначала смотрите столбцы PPID и USER.

\`\`\`check
Q: Веб-сервер работает от root. Что это меняет, если на сайте найдут уязвимость?
A: Команды злоумышленника тоже выполнятся с правами root, и он получит весь сервер. С www-data ущерб был бы намного меньше.
Q: Ядро сервера обновили, но не перезагрузили машину. Уязвимость закрыта?
A: Обычно нет. В памяти всё ещё работает старое ядро. Какая версия запущена, покажет uname -r. Нужна перезагрузка или live patching.
\`\`\``,
  },
};
