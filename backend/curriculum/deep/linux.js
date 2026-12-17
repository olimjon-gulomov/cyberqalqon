/** In-depth lesson text for the Linux domain. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'linux-basics': {
    uz: `## Dasturdan diskkacha: tizim qatlamlari

Linux tizimi bir-birining ustiga qoʻyilgan qatlamlardan iborat. Ularni birma-bir oching.

\`\`\`stack
title: Linux tizimi qatlamlari
Dasturlar | nginx, Python, brauzer | Dastur diskka yoki tarmoqqa oʻzi tegmaydi. U buni yadrodan soʻraydi.
Shell | bash yoki zsh | Siz yozgan qatorni oʻqiydi, kerakli dasturni topib ishga tushiradi. Shell ham oddiy dastur.
Tizim chaqiruvlari | Dastur va yadro orasidagi eshik | Faylni ochish, jarayon yaratish, tarmoqqa ulanish shu eshikdan oʻtadi. Yadro ruxsatni shu yerda tekshiradi.
Yadro (kernel) | Linuxning oʻzi | Xotira, protsessor vaqti, fayllar va tarmoqni boshqaradi. Yadro buzilsa, yuqoridagi himoyalarga ishonib boʻlmaydi.
Qurilma | Protsessor, xotira, disk | Yadro unga drayver orqali murojaat qiladi.
\`\`\`

Distribyutivlar faqat koʻrinishi bilan emas, **yangilanish muddati** bilan ham farq qiladi. Ubuntu LTS versiyasi standart holatda 5 yil xavfsizlik yangilanishi oladi, Fedora versiyasi esa taxminan 13 oy. Server uchun bu farq hal qiluvchi.

## Notanish server bilan tanishish

Yangi serverga kirganda avval uchta narsani aniqlang: qaysi tizim, qaysi yadro, qachondan beri ishlayapti.

\`\`\`bash
$ head -3 /etc/os-release
PRETTY_NAME="Ubuntu 24.04.1 LTS"
NAME="Ubuntu"
VERSION_ID="24.04"
$ uname -r
6.8.0-45-generic
$ uptime
 14:02:11 up 412 days,  5:17,  2 users,  load average: 0.15, 0.10, 0.09
\`\`\`

- \`24.04\` - 2024-yil aprelida chiqqan versiya. LTS uzoq muddatli qoʻllab-quvvatlashni bildiradi.
- \`6.8.0-45\` - yadro versiyasi. Yangi zaiflik haqida xabar chiqqanda aynan shu raqam solishtiriladi.
- \`up 412 days\` - server 412 kundan beri qayta yuklanmagan. Bu maqtanadigan raqam emas: yangi yadro faqat qayta yuklashdan keyin ishlay boshlaydi. Demak, *livepatch* yoqilmagan boʻlsa, 412 kunlik yadro tuzatishlari hali kuchga kirmagan.

## Ochiq kod kafolat emas

Ochiq kodni har kim tekshirishi mumkin. Lekin bu kimdir uni albatta tekshirgan degani emas.

> **Haqiqiy voqea.** 2024-yil mart oyida \`xz\` siqish dasturining 5.6.0 va 5.6.1 versiyalarida yashirin kirish yoʻli (*backdoor*) topildi (CVE-2024-3094). Uni loyihada uzoq vaqt ishonch qozongan ishtirokchi joylagan. Dasturchi Andres Freund SSH orqali kirish yarim soniyacha sekinlashganini sezib, sababini topdi. Zararli kod Debian va Fedoraning sinov versiyalariga tushgan edi, barqaror Debian versiyasiga yetib bormadi.

Bundan amaliy xulosalar:

- Serverga sinov versiyasini emas, barqaror yoki LTS versiyani oʻrnating.
- Dasturni distribyutivning rasmiy omboridan oling.
- Keraksiz dasturni oʻrnatmang: har bir paket qoʻshimcha xavf.

## Eslab qoling va oʻzingizni tekshiring

- Dastur hamma narsani yadrodan soʻraydi, ruxsatni yadro tekshiradi.
- Server tanlashda avval qoʻllab-quvvatlash muddatiga qarang.
- Yadro yangilandi degani ishga tushdi degani emas: qayta yuklash kerak.

\`\`\`check
Q: Hamkasbingiz serveri 3 yildan beri oʻchmaganini aytib maqtandi. Siz nimani soʻraysiz?
A: Yadro yangilanishlari qanday qoʻllanganini. Qayta yuklanmagan va livepatch ishlatmaydigan server zaifliklari hammaga maʼlum boʻlgan eski yadroda ishlayapti.
Q: Veb-server uchun nega koʻpincha Fedora emas, Ubuntu LTS yoki Debian tanlanadi?
A: Ularga bir necha yil davomida xavfsizlik yangilanishi chiqadi. Fedora versiyasi bir yildan sal koʻproq vaqtda eskiradi va serverni tez-tez yangi versiyaga oʻtkazishga toʻgʻri keladi.
\`\`\``,
    ru: `## От программы до диска: слои системы

Система Linux состоит из слоёв, которые лежат один на другом. Откройте их по очереди.

\`\`\`stack
title: Слои системы Linux
Программы | nginx, Python, браузер | Программа не трогает диск и сеть сама. Она просит об этом ядро.
Shell (оболочка) | bash или zsh | Читает вашу строку, находит нужную программу и запускает её. Сама оболочка - тоже обычная программа.
Системные вызовы | Дверь между программой и ядром | Открыть файл, создать процесс, подключиться к сети - всё проходит здесь. Именно тут ядро проверяет права.
Ядро (kernel) | Собственно Linux | Управляет памятью, временем процессора, файлами и сетью. Если взломано ядро, защите выше верить уже нельзя.
Железо | Процессор, память, диск | Ядро обращается к нему через драйверы.
\`\`\`

Дистрибутивы отличаются не только внешним видом, но и **сроком поддержки**. Ubuntu LTS по умолчанию получает обновления безопасности 5 лет, а версия Fedora - примерно 13 месяцев. Для сервера эта разница решающая.

## Знакомство с чужим сервером

На новом сервере первым делом выясните три вещи: какая система, какое ядро и как давно всё это работает.

\`\`\`bash
$ head -3 /etc/os-release
PRETTY_NAME="Ubuntu 24.04.1 LTS"
NAME="Ubuntu"
VERSION_ID="24.04"
$ uname -r
6.8.0-45-generic
$ uptime
 14:02:11 up 412 days,  5:17,  2 users,  load average: 0.15, 0.10, 0.09
\`\`\`

- \`24.04\` - версия вышла в апреле 2024 года. LTS означает долгую поддержку.
- \`6.8.0-45\` - версия ядра. Когда выходит новость об уязвимости, сверяют именно это число.
- \`up 412 days\` - сервер не перезагружали 412 дней. Гордиться тут нечем: новое ядро начинает работать только после перезагрузки. Если *livepatch* не включён, исправления ядра за все эти 412 дней ещё не действуют.

## Открытый код - не гарантия

Открытый код может проверить любой. Но это не значит, что кто-то его действительно проверил.

> **Реальный случай.** В марте 2024 года в версиях 5.6.0 и 5.6.1 программы сжатия \`xz\` нашли скрытый вход (*backdoor*, CVE-2024-3094). Его добавил участник, который долго зарабатывал доверие в проекте. Разработчик Андрес Фройнд заметил, что вход по SSH стал медленнее примерно на полсекунды, и докопался до причины. Вредоносный код успел попасть в тестовые версии Debian и Fedora, но не дошёл до стабильной версии Debian.

Что из этого следует на практике:

- Ставьте на сервер стабильную версию или LTS, а не тестовую.
- Берите программы из официального репозитория дистрибутива.
- Не устанавливайте лишнего: каждый пакет добавляет риск.

## Запомните и проверьте себя

- Программа обо всём просит ядро, и права проверяет тоже ядро.
- Выбирая систему для сервера, сначала смотрите на срок поддержки.
- Обновить ядро мало: оно заработает только после перезагрузки.

\`\`\`check
Q: Коллега хвастается, что его сервер не выключался 3 года. О чём вы его спросите?
A: О том, как ставились обновления ядра. Без перезагрузок и без livepatch сервер работает на старом ядре, уязвимости которого давно всем известны.
Q: Почему для веб-сервера чаще берут Ubuntu LTS или Debian, а не Fedora?
A: Для них обновления безопасности выходят несколько лет. Версия Fedora устаревает чуть больше чем за год, и сервер придётся часто переводить на новую.
\`\`\``,
  },
  'linux-command-line': {
    uz: `## Enter bosilgandan keyin nima boʻladi

Buyruq qatori uch qismdan iborat: **buyruq** (\`ls\`), **kalit** (\`-l\`) va **argument** (\`/etc\`). Ularni boʻsh joy ajratib turadi.

\`\`\`flow
title: ls -l /etc buyrugʻining yoʻli
actors: Siz, Shell, Yadro, ls dasturi
1->2: ls -l /etc | Shell qatorni boʻsh joylar boʻyicha qismlarga ajratadi.
2->3: /usr/bin/ls ni ishga tushir | Shell dasturni PATH oʻzgaruvchisida yozilgan papkalardan topadi.
3->4: Yangi jarayon | Dastur sizning huquqlaringiz bilan ishlaydi, undan ortigʻi bilan emas.
4->3: /etc ichida nima bor? | Yadro avval ruxsatni tekshiradi. Ruxsat boʻlmasa, Permission denied javobi keladi.
3->4: Fayllar roʻyxati | ls roʻyxatni saralab, ustunlarga joylaydi.
4->1: Natija ekranda | Dastur 0 kodi bilan tugasa, hammasi joyida. Boshqa raqam xatoni bildiradi.
\`\`\`

Joriy papka odatda PATH ichida boʻlmaydi, shuning uchun oʻz skriptingizni \`./skript.sh\` deb ishga tushirasiz. Bu himoya: aks holda kimdir papkaga \`ls\` nomli zararli fayl qoʻysa, uni oʻzingiz bilmasdan ishga tushirib yuborardingiz.

## Natijani oʻqish va buyruqlarni ulash

\`\`\`bash
ali@web1:~$ ls -l
total 8
-rw-r--r-- 1 ali ali 2310 Nov 12 09:40 auth.log
drwxr-xr-x 2 ali ali 4096 Nov 10 18:02 backup
ali@web1:~$ grep "Failed" auth.log | wc -l
14
\`\`\`

- \`ali@web1:~$\` - foydalanuvchi, server nomi va joriy papka. \`~\` uy papkangizni bildiradi. Oxirida \`$\` boʻlsa, siz oddiy foydalanuvchisiz, \`#\` boʻlsa, root.
- Qator \`d\` bilan boshlansa, bu papka, \`-\` bilan boshlansa, oddiy fayl. \`2310\` - hajmi, baytda.
- \`|\` (*pipe*) chapdagi buyruq natijasini oʻngdagisiga uzatadi. \`grep\` kerakli qatorlarni ajratadi, \`wc -l\` ularni sanaydi: 14 ta muvaffaqiyatsiz urinish.

Endi oʻzingiz sinab koʻring. Bu mashq terminali, unda hech narsani buzib qoʻymaysiz.

\`\`\`lab
terminal
\`\`\`

## Bitta qator qimmatga tushganda

Terminalda savat yoʻq: \`rm\` oʻchirgan faylni odatda qaytarib boʻlmaydi.

> **Haqiqiy voqea.** 2017-yil 31-yanvarda GitLab muhandisi zaxira serverdagi baza papkasini tozalamoqchi boʻldi, lekin buyruqni adashib asosiy serverda ishga tushirdi. 300 GB ga yaqin maʼlumot oʻchdi, zaxira nusxalar esa kutilganidek ishlamadi. Xizmat taxminan olti soatlik maʼlumotni yoʻqotdi.

Shu odatlar yordam beradi:

- \`rm\` dan oldin \`hostname\` va \`pwd\` yozing: toʻgʻri server va toʻgʻri papkadamisiz?
- Nomida boʻsh joy bor faylni qoʻshtirnoqqa oling: \`rm "eski hisobot.txt"\`. Aks holda \`rm\` ikkita alohida nom koʻradi.
- Parolni buyruq ichiga yozmang. U \`~/.bash_history\` faylida qoladi.
- Saytdan olingan skriptni avval yuklab olib oʻqing, keyin ishga tushiring. \`sudo\` bilan ishlagan begona skript butun tizimga egalik qiladi.

## Eslab qoling va oʻzingizni tekshiring

- Buyruq sizning huquqlaringiz bilan ishlaydi, ruxsatni yadro tekshiradi.
- \`|\` kichik buyruqlardan katta vosita yasaydi.
- Satr boshidagi belgi kimligingizni aytadi: \`$\` yoki \`#\`.

\`\`\`check
Q: Siz backup/old papkasini oʻchirmoqchi edingiz, lekin adashib rm -rf backup/ old deb yozdingiz. Nima oʻchadi?
A: Boʻsh joy tufayli rm ikkita argument oldi. Butun backup papkasi va joriy papkadagi old oʻchadi. Shuning uchun Enter bosishdan oldin qatorni yana bir marta oʻqing.
Q: Satr boshida root@web1:/# turibdi. Nimaga eʼtibor berasiz?
A: Siz root nomidan ildiz papkada turibsiz va har bir xato butun tizimga taʼsir qiladi. exit bilan chiqib, kerakli buyruqni sudo orqali bajargan maʼqul.
\`\`\``,
    ru: `## Что происходит после Enter

Командная строка состоит из трёх частей: **команда** (\`ls\`), **ключ** (\`-l\`) и **аргумент** (\`/etc\`). Их разделяют пробелы.

\`\`\`flow
title: Путь команды ls -l /etc
actors: Вы, Shell, Ядро, Программа ls
1->2: ls -l /etc | Оболочка делит строку на части по пробелам.
2->3: Запусти /usr/bin/ls | Программу оболочка ищет в папках, перечисленных в переменной PATH.
3->4: Новый процесс | Программа работает с вашими правами и не больше.
4->3: Что лежит в /etc? | Ядро сначала проверяет права. Если их нет, придёт ответ Permission denied.
3->4: Список файлов | ls сортирует список и раскладывает его по столбцам.
4->1: Результат на экране | Код завершения 0 значит, что всё в порядке. Любое другое число - ошибка.
\`\`\`

Текущей папки в PATH обычно нет, поэтому свой скрипт запускают как \`./script.sh\`. Это защита: иначе кто-нибудь положил бы в папку вредоносный файл с именем \`ls\`, и вы бы сами его запустили.

## Как читать вывод и соединять команды

\`\`\`bash
ali@web1:~$ ls -l
total 8
-rw-r--r-- 1 ali ali 2310 Nov 12 09:40 auth.log
drwxr-xr-x 2 ali ali 4096 Nov 10 18:02 backup
ali@web1:~$ grep "Failed" auth.log | wc -l
14
\`\`\`

- \`ali@web1:~$\` - пользователь, имя сервера и текущая папка. \`~\` - ваша домашняя папка. Знак \`$\` в конце значит, что вы обычный пользователь, \`#\` - что вы root.
- Строка с \`d\` в начале - папка, с \`-\` - обычный файл. \`2310\` - размер в байтах.
- \`|\` (*pipe*, конвейер) передаёт вывод левой команды правой. \`grep\` отбирает нужные строки, \`wc -l\` их считает: 14 неудачных попыток.

Теперь попробуйте сами. Это учебный терминал, сломать в нём ничего нельзя.

\`\`\`lab
terminal
\`\`\`

## Когда одна строка обходится дорого

Корзины в терминале нет: файл, удалённый через \`rm\`, обычно уже не вернуть.

> **Реальный случай.** 31 января 2017 года инженер GitLab хотел очистить папку базы на резервном сервере, но по ошибке запустил команду на основном. Исчезло около 300 ГБ данных, а резервные копии сработали не так, как ожидалось. Сервис потерял данные примерно за шесть часов.

Выручают такие привычки:

- Перед \`rm\` наберите \`hostname\` и \`pwd\`: тот ли это сервер и та ли папка?
- Имя с пробелом берите в кавычки: \`rm "старый отчёт.txt"\`. Иначе \`rm\` увидит два разных имени.
- Не пишите пароль прямо в команде. Он останется в файле \`~/.bash_history\`.
- Скрипт с сайта сначала скачайте и прочитайте, а потом запускайте. Чужой скрипт под \`sudo\` получает всю систему.

## Запомните и проверьте себя

- Команда работает с вашими правами, а проверяет их ядро.
- \`|\` собирает из маленьких команд большой инструмент.
- Знак в начале строки говорит, кто вы: \`$\` или \`#\`.

\`\`\`check
Q: Вы хотели удалить папку backup/old, но случайно набрали rm -rf backup/ old. Что удалится?
A: Из-за пробела rm получил два аргумента. Удалится вся папка backup и ещё old в текущей папке. Поэтому перечитывайте строку до нажатия Enter.
Q: В начале строки стоит root@web1:/#. На что вы обратите внимание?
A: Вы работаете от root и стоите в корне, поэтому любая ошибка заденет всю систему. Лучше выйти через exit и выполнить нужную команду с sudo.
\`\`\``,
  },
  'linux-filesystem': {
    uz: `## Himoyachi biladigan joylar

Hujumchi ham, himoyachi ham serverda birinchi boʻlib deyarli bir xil joylarga qaraydi. Har birini oching.

\`\`\`stack
title: Daraxtdagi muhim joylar
/etc/passwd | Foydalanuvchilar roʻyxati | Uni hamma oʻqiy oladi. Nomiga qaramay, ichida parol yoʻq: login, UID va uy papkasi yozilgan.
/etc/shadow | Parol hashlari | Oddiy foydalanuvchiga yopiq. Sizib chiqsa, hujumchi parollarni oʻz kompyuterida tanlab topishga urinadi.
/home/ali/.ssh | SSH kalitlari | authorized_keys fayliga qoʻshilgan notanish kalit - begona odam uchun doimiy eshik.
/tmp | Vaqtinchalik fayllar | Bu yerga hamma yoza oladi, shuning uchun zararli dastur koʻpincha shu yerga tushadi.
/proc | Yadro maʼlumotlari fayl koʻrinishida | Diskda turmaydi. /proc/1234 papkasi 1234-raqamli jarayon haqida hamma narsani aytadi.
\`\`\`

## Yoʻllar boʻylab yurish

Nomi nuqta bilan boshlangan fayl yashirin hisoblanadi: uni \`ls\` emas, \`ls -a\` koʻrsatadi.

\`\`\`bash
$ pwd
/home/ali
$ ls -a
.  ..  .bash_history  .ssh  hisobot.txt
$ cd ../../var/log
$ pwd
/var/log
$ sudo find /etc -name "*.conf" -mtime -1
/etc/nginx/nginx.conf
\`\`\`

- \`.\` - joriy papka, \`..\` - bir pogʻona yuqori, \`~\` - uy papkangiz.
- \`../../var/log\` yoʻli: \`/home/ali\` → \`/home\` → \`/\` → \`/var/log\`.
- \`-mtime -1\` oxirgi 24 soatda oʻzgargan fayllarni topadi. Roʻyxatda siz tegmagan sozlama chiqsa, uni kim va nega oʻzgartirganini aniqlang.

Mashq terminalida yashirin faylni toping, keyin \`cd ../../var/log\` bilan loglarga oʻtib koʻring.

\`\`\`lab
terminal
\`\`\`

## Ikki nuqta hujumga aylanganda

Sayt fayl nomini foydalanuvchidan olib, tekshirmasdan yoʻlga qoʻshsa, \`..\` yordamida ruxsat berilgan papkadan chiqib ketish mumkin. Bu hujum **path traversal** deyiladi.

\`\`\`flow
title: Path traversal hujumi
actors: Hujumchi, Veb-ilova, Fayl tizimi
1x>2: file=../../../etc/passwd | Ilova hisobot.pdf kabi oddiy nom kutgan edi.
2->3: /var/www/files/../../../etc/passwd | Uchta .. yoʻlni ildizgacha koʻtaradi. Natijada /etc/passwd ochiladi.
3->2: Fayl matni | Faylni hamma oʻqiy oladi, shuning uchun tizim rad etmaydi.
2->1: Login nomlari roʻyxati | Keyingi qadamda hujumchi shu nomlarga parol tanlaydi yoki boshqa fayllarni soʻraydi.
\`\`\`

> **Haqiqiy voqea.** 2021-yil oktabrda Apache HTTP Server 2.4.49 versiyasida shunday zaiflik topildi (CVE-2021-41773). Baʼzi sozlamalarda soʻrov orqali sayt papkasidan tashqaridagi fayllarni oʻqish mumkin edi.

Himoya: yoʻlni avval toʻliq koʻrinishga keltiring (\`realpath\`), keyin u ruxsat berilgan papka ichida qolganini tekshiring. Ilovani cheklangan foydalanuvchi nomidan ishga tushirsangiz, zaiflik boʻlsa ham \`/etc/shadow\` ochilmaydi.

## Eslab qoling va oʻzingizni tekshiring

- \`/etc/passwd\` hammaga ochiq, parol hashlari \`/etc/shadow\` da.
- Nuqta bilan boshlangan fayllarni ham tekshiring: \`ls -a\`.
- Foydalanuvchi bergan fayl nomiga hech qachon ishonmang.

\`\`\`check
Q: Hujumchi sayt orqali /etc/passwd faylini oʻqib oldi. Parollar oshkor boʻldimi?
A: Yoʻq, hashlar /etc/shadow da. Lekin login nomlari maʼlum boʻldi. Bundan ham yomoni, ilovada boshqa fayllarni, masalan bazaga ulanish sozlamalarini oʻqish imkonini beradigan zaiflik bor.
Q: Siz /home/ali/loyiha papkasidasiz va cd ../../vali deb yozdingiz. Qayerga tushasiz?
A: /home/vali papkasiga. Birinchi .. sizni /home/ali ga, ikkinchisi /home ga olib chiqadi, u yerdan vali papkasiga oʻtiladi. Ruxsat boʻlmasa, Permission denied chiqadi.
\`\`\``,
    ru: `## Места, которые знает защитник

И взломщик, и защитник на сервере первым делом смотрят почти в одни и те же места. Откройте каждое.

\`\`\`stack
title: Важные места в дереве
/etc/passwd | Список пользователей | Читать его могут все. Паролей там нет, несмотря на имя: только логин, UID и домашняя папка.
/etc/shadow | Хеши паролей | Обычному пользователю закрыт. Если файл утечёт, злоумышленник будет подбирать пароли на своём компьютере.
/home/ali/.ssh | SSH-ключи | Незнакомый ключ в файле authorized_keys - это постоянная дверь для чужого человека.
/tmp | Временные файлы | Сюда могут писать все, поэтому вредоносные программы часто оказываются именно здесь.
/proc | Данные ядра в виде файлов | На диске их нет. Папка /proc/1234 расскажет всё о процессе с номером 1234.
\`\`\`

## Как ходить по путям

Файл, имя которого начинается с точки, считается скрытым: его показывает не \`ls\`, а \`ls -a\`.

\`\`\`bash
$ pwd
/home/ali
$ ls -a
.  ..  .bash_history  .ssh  otchet.txt
$ cd ../../var/log
$ pwd
/var/log
$ sudo find /etc -name "*.conf" -mtime -1
/etc/nginx/nginx.conf
\`\`\`

- \`.\` - текущая папка, \`..\` - на уровень выше, \`~\` - ваша домашняя папка.
- Путь \`../../var/log\`: \`/home/ali\` → \`/home\` → \`/\` → \`/var/log\`.
- \`-mtime -1\` находит файлы, изменённые за последние 24 часа. Если в списке есть настройка, которую вы не трогали, выясните, кто и зачем её менял.

Найдите в учебном терминале скрытый файл, а затем перейдите к логам командой \`cd ../../var/log\`.

\`\`\`lab
terminal
\`\`\`

## Когда две точки становятся атакой

Если сайт берёт имя файла у пользователя и без проверки вставляет его в путь, с помощью \`..\` можно выйти за пределы разрешённой папки. Такая атака называется **path traversal** (обход каталога).

\`\`\`flow
title: Атака path traversal
actors: Злоумышленник, Веб-приложение, Файловая система
1x>2: file=../../../etc/passwd | Приложение ждало обычное имя вроде otchet.pdf.
2->3: /var/www/files/../../../etc/passwd | Три .. поднимают путь до корня. В итоге открывается /etc/passwd.
3->2: Текст файла | Этот файл могут читать все, поэтому система не отказывает.
2->1: Список логинов | Дальше к этим логинам подбирают пароли или запрашивают другие файлы.
\`\`\`

> **Реальный случай.** В октябре 2021 года такую уязвимость нашли в Apache HTTP Server 2.4.49 (CVE-2021-41773). При некоторых настройках запрос позволял читать файлы за пределами папки сайта.

Защита: сначала приведите путь к полному виду (\`realpath\`), а затем проверьте, что он остался внутри разрешённой папки. Если приложение работает от ограниченного пользователя, то даже при такой ошибке \`/etc/shadow\` не откроется.

## Запомните и проверьте себя

- \`/etc/passwd\` открыт всем, а хеши паролей лежат в \`/etc/shadow\`.
- Проверяйте и файлы с точкой в начале имени: \`ls -a\`.
- Никогда не доверяйте имени файла, которое прислал пользователь.

\`\`\`check
Q: Злоумышленник прочитал через сайт файл /etc/passwd. Пароли раскрыты?
A: Нет, хеши лежат в /etc/shadow. Но логины теперь известны. Хуже другое: через эту же уязвимость можно читать и другие файлы, например настройки подключения к базе.
Q: Вы в папке /home/ali/project и набрали cd ../../vali. Где вы окажетесь?
A: В /home/vali. Первые .. выводят в /home/ali, вторые - в /home, а оттуда путь идёт в папку vali. Если прав нет, появится Permission denied.
\`\`\``,
  },
  'linux-permissions': {
    uz: `## Bitta qatorni oʻqish

\`\`\`bash
$ ls -l app.conf deploy.sh
-rw-r--r-- 1 ali dev 1843 Nov 12 10:21 app.conf
-rwxrwx--- 1 ali dev  512 Nov 12 10:25 deploy.sh
\`\`\`

Birinchi ustundagi oʻnta belgi toʻrt qismga boʻlinadi. \`app.conf\` misolida:

\`\`\`stack
title: -rw-r--r-- nimani anglatadi
- | Fayl turi | Chiziqcha - oddiy fayl, d - papka, l - havola (symlink).
rw- egasi | ali | Oʻqiydi va yozadi: 4+2 = 6.
r-- guruh | dev | Faqat oʻqiydi: 4.
r-- boshqalar | Qolgan hamma | Faqat oʻqiydi: 4. Hammasi birga 644.
\`\`\`

\`deploy.sh\` ning ruxsati esa 770: egasi va \`dev\` guruhi uni oʻzgartiradi va ishga tushiradi, boshqalar uchun butunlay yopiq.

Yadro qismlarni shu tartibda tekshiradi va **birinchi mos kelganida toʻxtaydi**. Siz faylning egasi boʻlsangiz, faqat egasining huquqlari hisobga olinadi, guruhda huquq koʻproq boʻlsa ham. Root esa oʻqish va yozishda bu tekshiruvga boʻysunmaydi.

Ruxsatlarni yoqib-oʻchiring va raqam qanday oʻzgarishini kuzating.

\`\`\`lab
permissions
\`\`\`

## Papkalar va maxsus bitlar

Papkada harflarning maʼnosi boshqacha: \`r\` - nomlar roʻyxatini koʻrish, \`x\` - ichiga kirish, \`w\` (\`x\` bilan birga) - fayl yaratish va oʻchirish. Demak, papkaga yoza oladigan odam ichidagi **begona faylni ham oʻchira oladi**, garchi uni oʻqiy olmasa ham.

| Raqam | Koʻrinishi | Qayerda uchraydi |
|---|---|---|
| 644 | \`rw-r--r--\` | Oddiy fayllar va sozlamalar |
| 700 | \`rwx------\` | \`~/.ssh\` papkasi |
| 1777 | \`rwxrwxrwt\` | \`/tmp\`. *Sticky bit*: hamma yozadi, lekin begona faylni oʻchira olmaydi |
| 4755 | \`rwsr-xr-x\` | \`/usr/bin/passwd\`. *Setuid*: kim ishga tushirsa ham, egasi (root) huquqi bilan ishlaydi |

## Nega 777 yechim emas

"Ishlamayaptimi? 777 qoʻying" degan maslahat internetda koʻp uchraydi. Shundan keyin serverdagi istalgan jarayon, jumladan buzib kirilgan xizmat ham, faylingizni almashtira oladi. Hamma yoza oladigan fayllarni shunday topasiz:

\`\`\`bash
$ find /var/www -type f -perm -002
/var/www/html/config.php
$ sudo chmod o-w /var/www/html/config.php
\`\`\`

\`-002\` "boshqalar uchun \`w\` yoqilgan" degani, \`o-w\` esa aynan shu huquqni olib tashlaydi.

> **Haqiqiy voqea.** 2022-yil yanvarda setuid bilan ishlaydigan \`pkexec\` dasturida PwnKit zaifligi eʼlon qilindi (CVE-2021-4034). Oddiy foydalanuvchi u orqali root boʻla olardi, xato esa kodda 2009-yildan beri turgan edi. Yangilanish oʻrnatilguncha vaqtinchalik chora setuid bitini olib tashlash edi: \`chmod 0755 /usr/bin/pkexec\`.

## Eslab qoling va oʻzingizni tekshiring

- Yadro egasi, guruh, boshqalar tartibida tekshiradi va birinchi moslikda toʻxtaydi.
- Faylni oʻchirish huquqini faylning oʻzi emas, uning papkasi belgilaydi.
- Setuid dasturlar kam va yangilangan boʻlishi kerak.

\`\`\`check
Q: chmod -R 644 loyiha buyrugʻidan keyin papkaga kirib boʻlmay qoldi. Nega?
A: -R papkalarga ham taʼsir qildi va ulardan x olib tashlandi. x boʻlmasa, papkaga kirib boʻlmaydi. Fayllarga 644, papkalarga 755 berish kerak.
Q: SSH kalitingizni 0644 are too open deb rad etdi. U nimadan norozi?
A: Maxfiy kalitni guruh va boshqalar oʻqiy oladi. Bunday kalit oʻgʻirlangan boʻlishi mumkin, shuning uchun SSH undan foydalanmaydi. Kalit faqat egasiga ochiq boʻlishi kerak.
\`\`\``,
    ru: `## Как прочитать одну строку

\`\`\`bash
$ ls -l app.conf deploy.sh
-rw-r--r-- 1 ali dev 1843 Nov 12 10:21 app.conf
-rwxrwx--- 1 ali dev  512 Nov 12 10:25 deploy.sh
\`\`\`

Десять знаков в первом столбце делятся на четыре части. Разберём \`app.conf\`:

\`\`\`stack
title: Что значит -rw-r--r--
- | Тип файла | Дефис - обычный файл, d - папка, l - ссылка (symlink).
rw- владелец | ali | Читает и пишет: 4+2 = 6.
r-- группа | dev | Только читает: 4.
r-- остальные | Все прочие | Только читают: 4. Всё вместе - 644.
\`\`\`

У \`deploy.sh\` права 770: владелец и группа \`dev\` могут менять и запускать файл, для остальных он полностью закрыт.

Ядро проверяет части именно в этом порядке и **останавливается на первой подходящей**. Если вы владелец файла, учитываются только права владельца, даже когда у группы их больше. На root эта проверка при чтении и записи не действует.

Включайте и выключайте права и следите, как меняется число.

\`\`\`lab
permissions
\`\`\`

## Папки и особые биты

Для папки буквы значат другое: \`r\` - видеть список имён, \`x\` - войти внутрь, \`w\` (вместе с \`x\`) - создавать и удалять файлы. Значит, тот, кто может писать в папку, **удалит в ней и чужой файл**, даже если не может его прочитать.

| Число | Вид | Где встречается |
|---|---|---|
| 644 | \`rw-r--r--\` | Обычные файлы и настройки |
| 700 | \`rwx------\` | Папка \`~/.ssh\` |
| 1777 | \`rwxrwxrwt\` | \`/tmp\`. *Sticky bit*: писать могут все, но чужой файл не удалить |
| 4755 | \`rwsr-xr-x\` | \`/usr/bin/passwd\`. *Setuid*: кто бы ни запустил, программа работает с правами владельца (root) |

## Почему 777 - не решение

«Не работает? Поставь 777» - частый совет в интернете. После этого любой процесс на сервере, в том числе взломанная служба, может подменить ваш файл. Файлы, в которые могут писать все, ищут так:

\`\`\`bash
$ find /var/www -type f -perm -002
/var/www/html/config.php
$ sudo chmod o-w /var/www/html/config.php
\`\`\`

\`-002\` значит «у остальных включено \`w\`», а \`o-w\` убирает именно это право.

> **Реальный случай.** В январе 2022 года в программе \`pkexec\`, которая работает с setuid, раскрыли уязвимость PwnKit (CVE-2021-4034). Через неё обычный пользователь мог стать root, а сама ошибка жила в коде с 2009 года. Пока обновление не установлено, временной мерой было снять бит setuid: \`chmod 0755 /usr/bin/pkexec\`.

## Запомните и проверьте себя

- Ядро проверяет владельца, группу, остальных и останавливается на первом совпадении.
- Можно ли удалить файл, решают права его папки, а не самого файла.
- Программ с setuid должно быть мало, и все они должны быть обновлены.

\`\`\`check
Q: После chmod -R 644 project в папку больше нельзя зайти. Почему?
A: Ключ -R затронул и папки, и они лишились x. Без x в папку не войти. Файлам нужно дать 644, а папкам 755.
Q: SSH отверг ваш ключ с сообщением 0644 are too open. Что ему не нравится?
A: Закрытый ключ могут прочитать группа и остальные. Такой ключ могли украсть, поэтому SSH не станет его использовать. Доступ должен быть только у владельца.
\`\`\``,
  },
  'linux-users-groups': {
    uz: `## /etc/passwd dagi bitta qator

Har bir hisob \`/etc/passwd\` faylida bitta qator boʻlib yoziladi, maydonlar ikki nuqta bilan ajratiladi: \`ali:x:1000:1000:Ali Valiyev:/home/ali:/bin/bash\`.

\`\`\`stack
title: ali:x:1000:1000:Ali Valiyev:/home/ali:/bin/bash
ali | Login | Nom odamlar uchun. Yadro esa raqam (UID) bilan ishlaydi.
x | Parol bu yerda emas | Hash /etc/shadow faylida, oddiy foydalanuvchi uni oʻqiy olmaydi.
1000 (UID) | Foydalanuvchi raqami | Debian va Ubuntuda odamlar 1000 dan boshlanadi, kichikroq raqamlar xizmatlarga beriladi. 0 esa doim root, nomi qanday boʻlishidan qatʼi nazar.
1000 (GID) | Asosiy guruh | Siz yaratgan yangi fayllar odatda shu guruhga tegishli boʻladi.
Ali Valiyev | Izoh | Odatda toʻliq ism. Huquqlarga taʼsir qilmaydi.
/home/ali | Uy papkasi | Kirganda shu papkada boʻlasiz.
/bin/bash | Kirish shelli | Xizmat hisoblarida odatda /usr/sbin/nologin turadi: ular terminalga kira olmaydi.
\`\`\`

## Guruhga toʻgʻri qoʻshish

Ali \`dev\` jamoasiga qoʻshildi. Har bir faylning huquqini oʻzgartirish oʻrniga uni guruhga qoʻshamiz:

\`\`\`bash
$ sudo groupadd dev
$ sudo usermod -aG dev ali
$ id ali
uid=1000(ali) gid=1000(ali) groups=1000(ali),27(sudo),1001(dev)
\`\`\`

\`-a\` (*append*) harfi juda muhim. Usiz \`usermod -G dev ali\` eski qoʻshimcha guruhlar roʻyxatini **almashtiradi** va Ali \`sudo\` guruhidan chiqib ketadi. Yangi guruh Ali qayta kirgandan keyin kuchga kiradi.

Baʼzi guruhlar deyarli root huquqini beradi. \`sudo\` guruhi bilan bu tushunarli, lekin \`docker\` ham shunday: uning aʼzosi konteyner orqali serverning butun diskiga yetib bora oladi.

## Xizmat buzilganda zarar chegarasi

\`\`\`flow
title: Veb-server www-data nomidan ishlaganda
actors: Hujumchi, Veb-server, Yadro
1x>2: Zaiflik orqali buyruq | Buyruq veb-server jarayoni ichida, yaʼni www-data huquqi bilan bajariladi.
2x>3: /etc/shadow ni och | Hujumchi parol hashlarini olmoqchi.
3->2: Permission denied | www-data bu faylni oʻqiy olmaydi. Server root nomidan ishlaganda fayl ochilar edi.
2x>3: Sayt kodini oʻzgartir | Hujumchi sahifaga zararli kod qoʻshmoqchi.
3->2: Permission denied | Kodning egasi boshqa foydalanuvchi boʻlgani uchun. Egasi www-data boʻlganda bu urinish oʻtib ketardi.
\`\`\`

Ikkinchi xavf - unutilgan hisoblar.

> **Haqiqiy voqea.** 2021-yil may oyida Colonial Pipeline tarmogʻiga hujumchilar ishlatilmay qoʻygan VPN hisobi orqali kirdi. Hisob faol qolgan, paroli sizib chiqqan, ikki bosqichli tekshiruv esa yoʻq edi. Kompaniya AQShdagi yirik yoqilgʻi quvurini bir necha kunga toʻxtatdi.

Xodim ketganda hisobni shu kuniyoq yoping: \`sudo usermod -L -e 1 ali\`. \`-L\` faqat parolni qulflaydi, SSH kalit ishlab qolishi mumkin. \`-e 1\` esa hisobning muddatini tugatadi.

## Eslab qoling va oʻzingizni tekshiring

- Huquqni nom emas, UID belgilaydi: UID 0 boʻlgan har qanday hisob root.
- Guruhga qoʻshishda doim \`-aG\` yozing.
- Xizmat oʻz kodini oʻzgartira olmasligi kerak.

\`\`\`check
Q: usermod -G dev ali buyrugʻidan keyin Ali qayta kirdi va sudo ishlamay qoldi. Nega?
A: -a yozilmagan, shuning uchun eski guruhlar oʻrniga faqat dev qoldi. Boshqa administrator usermod -aG sudo ali bilan tuzatadi.
Q: /etc/passwd da notanish qator bor: backup2:x:0:0::/root:/bin/bash. Bu nimani anglatadi?
A: UID 0, demak bu boshqa nom ostidagi root. Bunday hisob koʻpincha hujumchi qoldirgan eshik boʻladi. Uni kim va qachon yaratganini loglardan tekshiring.
\`\`\``,
    ru: `## Одна строка из /etc/passwd

Каждая учётная запись - это строка в файле \`/etc/passwd\`, поля разделены двоеточием: \`ali:x:1000:1000:Ali Valiyev:/home/ali:/bin/bash\`.

\`\`\`stack
title: ali:x:1000:1000:Ali Valiyev:/home/ali:/bin/bash
ali | Логин | Имя нужно людям. Ядро работает с числом (UID).
x | Пароля здесь нет | Хеш хранится в /etc/shadow, и обычный пользователь его не прочитает.
1000 (UID) | Номер пользователя | В Debian и Ubuntu люди начинаются с 1000, числа поменьше достаются службам. А 0 - это всегда root, как бы он ни назывался.
1000 (GID) | Основная группа | Новые файлы, которые вы создаёте, обычно принадлежат этой группе.
Ali Valiyev | Комментарий | Обычно полное имя. На права не влияет.
/home/ali | Домашняя папка | В ней вы оказываетесь после входа.
/bin/bash | Оболочка для входа | У служебных записей здесь обычно /usr/sbin/nologin: войти в терминал они не могут.
\`\`\`

## Как правильно добавить в группу

Али пришёл в команду \`dev\`. Вместо того чтобы менять права каждого файла, добавим его в группу:

\`\`\`bash
$ sudo groupadd dev
$ sudo usermod -aG dev ali
$ id ali
uid=1000(ali) gid=1000(ali) groups=1000(ali),27(sudo),1001(dev)
\`\`\`

Ключ \`-a\` (*append*) здесь очень важен. Без него \`usermod -G dev ali\` **заменит** весь список дополнительных групп, и Али вылетит из группы \`sudo\`. Новая группа заработает после повторного входа.

Некоторые группы почти равны root. С \`sudo\` это понятно, но и \`docker\` такая же: её участник через контейнер доберётся до всего диска сервера.

## Где остановится взлом службы

\`\`\`flow
title: Веб-сервер работает от имени www-data
actors: Злоумышленник, Веб-сервер, Ядро
1x>2: Команда через уязвимость | Она выполняется внутри процесса веб-сервера, то есть с правами www-data.
2x>3: Открой /etc/shadow | Злоумышленник хочет забрать хеши паролей.
3->2: Permission denied | www-data не может читать этот файл. Если бы сервер работал от root, файл бы открылся.
2x>3: Измени код сайта | Злоумышленник хочет добавить на страницу вредоносный код.
3->2: Permission denied | Потому что кодом владеет другой пользователь. Будь владельцем www-data, попытка бы удалась.
\`\`\`

Вторая опасность - забытые учётные записи.

> **Реальный случай.** В мае 2021 года в сеть Colonial Pipeline вошли через учётную запись VPN, которой уже не пользовались. Её не отключили, пароль утёк, а двухфакторной проверки не было. Компания на несколько дней остановила крупный топливный трубопровод в США.

Когда сотрудник уходит, закройте его запись в тот же день: \`sudo usermod -L -e 1 ali\`. \`-L\` блокирует только пароль, и вход по SSH-ключу может остаться. \`-e 1\` делает запись просроченной.

## Запомните и проверьте себя

- Права определяет не имя, а UID: любая запись с UID 0 - это root.
- Добавляя в группу, всегда пишите \`-aG\`.
- Служба не должна иметь возможности менять собственный код.

\`\`\`check
Q: После usermod -G dev ali Али вошёл заново, и sudo перестал работать. Почему?
A: Не указали -a, поэтому вместо прежних групп осталась только dev. Другой администратор исправит это командой usermod -aG sudo ali.
Q: В /etc/passwd есть незнакомая строка backup2:x:0:0::/root:/bin/bash. Что это значит?
A: UID равен 0, значит, это root под другим именем. Такую запись часто оставляет взломщик как запасной вход. Проверьте по логам, кто и когда её создал.
\`\`\``,
  },
  'linux-processes-services': {
    uz: `## Jarayonlar daraxti

Har bir jarayonni boshqa jarayon ishga tushiradi. SSH orqali kirib, \`ps\` yozganingizda zanjir shunday boʻladi:

\`\`\`stack
title: Kim kimni ishga tushiradi
systemd (PID 1) | Birinchi jarayon | Yadro uni tizim yuklanayotganda ishga tushiradi. Oddiy dasturlarning hammasi undan tarqaladi.
sshd | SSH xizmati | 22-portda kutadi va har bir ulanish uchun alohida jarayon ochadi.
bash | Sizning shell | Sizning huquqlaringiz bilan ishlaydi.
ps | Siz yozgan buyruq | Ishini bajarib tugaydi. Uni ishga tushirgan ota jarayonning raqami PPID deb ataladi.
\`\`\`

\`kill 1234\` aslida jarayonga **signal** yuboradi. Odatda bu \`SIGTERM\`: dastur fayllarini yopib, tartibli tugaydi. \`kill -9\` (\`SIGKILL\`) esa unga hech narsani saqlashga imkon bermaydi, shuning uchun uni oxirgi chora sifatida ishlating.

## Nima ishlayapti va kim tinglayapti

\`\`\`bash
$ ps -C nginx -o user,pid,ppid,cmd
USER         PID    PPID CMD
root         812       1 nginx: master process /usr/sbin/nginx
www-data     813     812 nginx: worker process
$ sudo ss -tlnp        # ustunlar qisqartirilgan
State   Local Address:Port  Process
LISTEN  0.0.0.0:22          users:(("sshd",pid=701,fd=3))
LISTEN  127.0.0.1:3306      users:(("mysqld",pid=954,fd=21))
\`\`\`

- nginx ning bosh jarayoni root nomidan 80-portni ochadi, soʻrovlarga esa cheklangan \`www-data\` javob beradi. Uning PPID qiymati 812, yaʼni bosh jarayon.
- \`0.0.0.0:22\` - SSH barcha tarmoq interfeyslarida tinglayapti.
- \`127.0.0.1:3306\` - MySQL ga faqat shu serverning oʻzidan ulanish mumkin. Baza uchun bu toʻgʻri holat.

Roʻyxatda keraksiz xizmat, masalan \`vsftpd\` chiqsa: \`sudo systemctl disable --now vsftpd\`. Bu uni hozir toʻxtatadi va avtoyuklashdan ham olib tashlaydi. Faqat \`stop\` yozsangiz, u qayta yuklashdan keyin yana ishga tushishi mumkin.

## Shubhali jarayonni tekshirish

Misol: server sekinlashdi, \`top\` da \`kworkerds\` nomli jarayon protsessorning 396 foizini, yaʼni deyarli toʻrtta yadrosini band qilgan.

\`\`\`bash
$ sudo ls -l /proc/4127/exe
lrwxrwxrwx 1 www-data www-data 0 Nov 12 03:20 /proc/4127/exe -> /tmp/.x/kworkerds
\`\`\`

Uchta belgi bor: nomi yadroning \`[kworker]\` oqimlariga oʻxshatilgan, dastur \`/tmp\` ichidagi yashirin papkada, egasi esa \`www-data\`, demak hujumchi sayt orqali kirgan boʻlishi mumkin. Avval serverni tarmoqdan ajrating, dalillarni saqlang (\`ps\`, \`ss\` natijasi, fayl nusxasi), keyin jarayonni toʻxtating.

> **Haqiqiy voqea.** 2018-yil fevralda RedLock kompaniyasi Tesla bulutida kriptovalyuta mayneri ishlayotganini xabar qildi. Kubernetes boshqaruv paneli parolsiz ochiq qolgan edi. Mayner sezilmaslik uchun protsessorni ataylab kam yuklagan.

## Eslab qoling va oʻzingizni tekshiring

- Avval oddiy \`kill\`, \`-9\` faqat oxirida.
- \`ss -tlnp\` qaysi dastur qaysi portda kutayotganini koʻrsatadi.
- Protsessor yuklamasi past boʻlsa ham, server toza degani emas.

\`\`\`check
Q: Shubhali jarayonni kill bilan toʻxtatdingiz, bir daqiqadan keyin u yangi PID bilan qaytdi. Nega?
A: Uni boshqa narsa qayta ishga tushiryapti: cron vazifasi, systemd xizmati yoki ikkinchi jarayon. Manbani topib oʻchirmaguningizcha u qaytaveradi.
Q: ss natijasida 0.0.0.0:3306 chiqdi, bazadan esa faqat shu serverdagi sayt foydalanadi. Nima qilasiz?
A: MySQL barcha interfeyslarda tinglayapti. Sozlamada bind-address ni 127.0.0.1 qilib, xizmatni qayta ishga tushirish va portni firewall bilan ham yopish kerak.
\`\`\``,
    ru: `## Дерево процессов

Каждый процесс запускает какой-то другой процесс. Когда вы входите по SSH и набираете \`ps\`, цепочка выглядит так:

\`\`\`stack
title: Кто кого запускает
systemd (PID 1) | Первый процесс | Ядро запускает его при загрузке. От него происходят все обычные программы.
sshd | Служба SSH | Ждёт на порту 22 и для каждого подключения создаёт отдельный процесс.
bash | Ваша оболочка | Работает с вашими правами.
ps | Команда, которую вы набрали | Делает своё дело и завершается. Номер запустившего её родителя называется PPID.
\`\`\`

\`kill 1234\` на самом деле отправляет процессу **сигнал**. Обычно это \`SIGTERM\`: программа закрывает файлы и аккуратно завершается. \`kill -9\` (\`SIGKILL\`) не даёт ей ничего сохранить, поэтому это крайняя мера.

## Что запущено и кто слушает порты

\`\`\`bash
$ ps -C nginx -o user,pid,ppid,cmd
USER         PID    PPID CMD
root         812       1 nginx: master process /usr/sbin/nginx
www-data     813     812 nginx: worker process
$ sudo ss -tlnp        # часть столбцов убрана
State   Local Address:Port  Process
LISTEN  0.0.0.0:22          users:(("sshd",pid=701,fd=3))
LISTEN  127.0.0.1:3306      users:(("mysqld",pid=954,fd=21))
\`\`\`

- Главный процесс nginx открывает порт 80 от root, а на запросы отвечает ограниченный \`www-data\`. Его PPID равен 812, то есть это потомок главного процесса.
- \`0.0.0.0:22\` - SSH слушает на всех сетевых интерфейсах.
- \`127.0.0.1:3306\` - к MySQL можно подключиться только с самого сервера. Для базы это правильно.

Если в списке нашлась лишняя служба, например \`vsftpd\`, выполните \`sudo systemctl disable --now vsftpd\`. Команда остановит её сейчас и уберёт из автозапуска. Если написать только \`stop\`, после перезагрузки служба может подняться снова.

## Проверяем подозрительный процесс

Пример: сервер тормозит, а в \`top\` процесс \`kworkerds\` занимает 396% процессора, то есть почти четыре ядра.

\`\`\`bash
$ sudo ls -l /proc/4127/exe
lrwxrwxrwx 1 www-data www-data 0 Nov 12 03:20 /proc/4127/exe -> /tmp/.x/kworkerds
\`\`\`

Здесь три признака: имя подделано под потоки ядра \`[kworker]\`, программа лежит в скрытой папке внутри \`/tmp\`, а владелец - \`www-data\`, значит, взломщик мог войти через сайт. Сначала отключите сервер от сети и сохраните улики (вывод \`ps\` и \`ss\`, копию файла), и только потом останавливайте процесс.

> **Реальный случай.** В феврале 2018 года компания RedLock сообщила, что в облаке Tesla работал майнер криптовалюты. Панель управления Kubernetes осталась открытой без пароля. Чтобы его не заметили, майнер намеренно слабо нагружал процессор.

## Запомните и проверьте себя

- Сначала обычный \`kill\`, а \`-9\` только в крайнем случае.
- \`ss -tlnp\` показывает, какая программа ждёт на каком порту.
- Низкая нагрузка на процессор ещё не значит, что сервер чист.

\`\`\`check
Q: Вы остановили подозрительный процесс через kill, а через минуту он вернулся с новым PID. Почему?
A: Его запускает что-то ещё: задача cron, служба systemd или второй процесс. Пока не найдёте и не уберёте источник, он будет возвращаться.
Q: ss показал 0.0.0.0:3306, а базой пользуется только сайт на этом же сервере. Что сделаете?
A: MySQL слушает на всех интерфейсах. Нужно задать в настройках bind-address 127.0.0.1, перезапустить службу и дополнительно закрыть порт фаерволом.
\`\`\``,
  },
  'linux-packages-logs': {
    uz: `## Paket haqiqiyligini apt qanday biladi

Repozitoriy internetda turadi, yoʻlda faylni almashtirishga urinishlari mumkin. Shuning uchun \`apt\` imzo va hashlarni tekshiradi.

\`\`\`flow
title: apt paketni qanday tekshiradi
actors: Siz, apt, Repozitoriy
1->2: sudo apt update | Hech narsa oʻrnatilmaydi, faqat roʻyxat yangilanadi.
3=>2: Imzolangan roʻyxat (InRelease) | apt imzoni diskdagi ishonchli kalit bilan tekshiradi. Imzo mos kelmasa, roʻyxat qabul qilinmaydi.
1->2: sudo apt install nginx | apt nginx ga kerakli qoʻshimcha paketlarni ham hisoblaydi.
3=>2: nginx .deb fayli | Faylning SHA256 hashi imzolangan roʻyxatdagi hash bilan solishtiriladi.
2->1: Oʻrnatildi | Debian va Ubuntuda xizmat koʻpincha darhol ishga tushadi, yaʼni port ham ochiladi.
\`\`\`

Bu himoya faqat siz ishongan repozitoriy uchun ishlaydi. Begona repozitoriy kalitini qoʻshsangiz, uning egasi serveringizga root huquqi bilan dastur oʻrnata oladi.

## Loglardan hujumni topish

\`\`\`bash
$ sudo journalctl -u ssh --since today | grep "Failed password" | wc -l
1482
$ sudo journalctl -u ssh --since today | grep "Accepted"
Nov 12 03:41:55 web1 sshd[2391]: Accepted password for backup from 203.0.113.50 port 51877 ssh2
\`\`\`

- \`-u ssh\` faqat bitta xizmatning yozuvlarini oladi, \`--since today\` bugungisini.
- 1482 ta notoʻgʻri parol. Internetga ochiq serverda bu odatiy hol: botlar toʻxtovsiz parol tanlaydi.
- Ikkinchi natija ancha jiddiy: soat 03:41 da \`backup\` hisobiga **parol bilan** kirilgan. \`2391\` - jarayon raqami, \`203.0.113.50\` - qayerdan ulanilgani.

Keyingi qadam shu IP manzilni \`Failed password\` qatorlaridan qidirish. Topilsa, hujumchi parolni tanlab topgan: hisobni yoping, sessiyani uzing va u nima qilganini tekshiring.

| Fayl | Nimani aytadi |
|---|---|
| \`/var/log/auth.log\` | Kirishlar va \`sudo\` ishlatilishi |
| \`/var/log/apt/history.log\` | Qaysi paket qachon oʻrnatilgan |
| \`/var/log/nginx/access.log\` | Saytga kelgan soʻrovlar |

## Kechikkan yangilanish narxi

> **Haqiqiy voqea.** 2017-yil mart oyida Apache Struts dagi CVE-2017-5638 zaifligi uchun tuzatish chiqdi. Equifax uni bitta tizimida oʻrnatmadi va may oyida hujumchilar shu zaiflik orqali kirdi. Taxminan 147 million odamning maʼlumoti sizib chiqdi.

Yangilanishni eslab yurmang, avtomatlashtiring: \`unattended-upgrades\` paketi xavfsizlik yangilanishlarini oʻzi oʻrnatadi. Loglarni esa boshqa serverga ham yuboring. Root huquqini olgan hujumchi mahalliy logni oʻchira oladi, uzoqdagi nusxaga esa yetib bora olmaydi.

## Eslab qoling va oʻzingizni tekshiring

- \`apt\` imzo va hashni tekshiradi, lekin qaysi repozitoriyga ishonishni siz hal qilasiz.
- Koʻp \`Failed\` odatiy hol, notanish IP dan bitta \`Accepted\` esa signal.
- Log nusxasi boshqa serverda turishi kerak.

\`\`\`check
Q: Sayt yangi dastur uchun oʻz repozitoriysi va kalitini qoʻshishni soʻrayapti. Nimani oʻylab koʻrasiz?
A: Kalit qoʻshilgach, uning egasi serverga root huquqi bilan istalgan paketni bera oladi. Avval dastur rasmiy repozitoriyda bor-yoʻqligini tekshiring, boʻlmasa faqat ishonchli ishlab chiqaruvchiga ruxsat bering.
Q: auth.log fayli butunlay boʻsh, server esa bir yildan beri ishlayapti. Bu yaxshi belgimi?
A: Yoʻq, shubhali. Fayl yaqinda almashtirilgan (logrotate) boʻlishi mumkin, unda yonida auth.log.1 turadi. U ham boʻlmasa, kimdir izini oʻchirgan boʻlishi mumkin: journalctl va uzoqdagi nusxani solishtiring.
\`\`\``,
    ru: `## Откуда apt знает, что пакет настоящий

Репозиторий находится в интернете, и файл могут попытаться подменить по дороге. Поэтому \`apt\` проверяет подпись и хеши.

\`\`\`flow
title: Как apt проверяет пакет
actors: Вы, apt, Репозиторий
1->2: sudo apt update | Ничего не устанавливается, обновляется только список.
3=>2: Подписанный список (InRelease) | apt проверяет подпись доверенным ключом с вашего диска. Если она не сходится, список не принимается.
1->2: sudo apt install nginx | apt заодно вычисляет, какие ещё пакеты нужны для nginx.
3=>2: Файл nginx .deb | Хеш SHA256 файла сравнивается с хешем из подписанного списка.
2->1: Установлено | В Debian и Ubuntu служба часто сразу запускается, то есть открывается и порт.
\`\`\`

Эта защита работает только для репозитория, которому вы доверяете. Если добавить ключ чужого репозитория, его владелец сможет ставить на ваш сервер программы с правами root.

## Как найти атаку в логах

\`\`\`bash
$ sudo journalctl -u ssh --since today | grep "Failed password" | wc -l
1482
$ sudo journalctl -u ssh --since today | grep "Accepted"
Nov 12 03:41:55 web1 sshd[2391]: Accepted password for backup from 203.0.113.50 port 51877 ssh2
\`\`\`

- \`-u ssh\` берёт записи только одной службы, \`--since today\` - только за сегодня.
- 1482 неверных пароля. Для сервера, открытого в интернет, это обычное дело: боты подбирают пароли без остановки.
- Второй результат куда серьёзнее: в 03:41 в запись \`backup\` вошли **по паролю**. \`2391\` - номер процесса, \`203.0.113.50\` - откуда подключились.

Следующий шаг - поискать этот IP среди строк \`Failed password\`. Если он там есть, пароль подобрали: закройте запись, оборвите сессию и проверьте, что успел сделать взломщик.

| Файл | О чём расскажет |
|---|---|
| \`/var/log/auth.log\` | Входы и использование \`sudo\` |
| \`/var/log/apt/history.log\` | Какой пакет и когда установлен |
| \`/var/log/nginx/access.log\` | Запросы к сайту |

## Цена опоздавшего обновления

> **Реальный случай.** В марте 2017 года вышло исправление уязвимости CVE-2017-5638 в Apache Struts. В Equifax его не поставили на одну из систем, и в мае злоумышленники вошли именно через эту уязвимость. Утекли данные примерно 147 миллионов человек.

Не держите обновления в голове, автоматизируйте их: пакет \`unattended-upgrades\` сам ставит обновления безопасности. А логи отправляйте ещё и на другой сервер. Взломщик с правами root сотрёт локальный лог, но до удалённой копии не доберётся.

## Запомните и проверьте себя

- \`apt\` проверяет подпись и хеш, но какому репозиторию доверять, решаете вы.
- Много \`Failed\` - это обычный фон, а один \`Accepted\` с незнакомого IP - сигнал тревоги.
- Копия логов должна лежать на другом сервере.

\`\`\`check
Q: Сайт просит добавить свой репозиторий и ключ, чтобы поставить программу. О чём вы подумаете?
A: После добавления ключа его владелец сможет доставить на сервер любой пакет с правами root. Сначала проверьте, нет ли программы в официальном репозитории, а если нет, доверяйте только надёжному разработчику.
Q: Файл auth.log совершенно пуст, хотя сервер работает уже год. Это хороший знак?
A: Нет, это подозрительно. Возможно, файл недавно сменил logrotate, тогда рядом лежит auth.log.1. Если нет и его, кто-то мог замести следы: сравните с journalctl и удалённой копией.
\`\`\``,
  },
  'linux-security-basics': {
    uz: `## SSH kalit bilan kirish qanday ishlaydi

\`\`\`flow
title: Parolsiz, lekin xavfsiz kirish
actors: Kompyuteringiz, Server
1->2: 22-portga ulanish | Tomonlar shifrlash usulini kelishib oladi.
2=>1: Server kaliti va imzosi | Kompyuter uni ~/.ssh/known_hosts bilan solishtiradi. Kalit oʻzgargan boʻlsa, ogohlantirish chiqadi: sababini bilmaguningizcha davom etmang.
1=>2: Ochiq kalit va imzo | Imzo maxfiy kalit bilan sizning kompyuteringizda yaratiladi. Kalitga qoʻyilgan parol ham serverga ketmaydi.
2=>1: Kirishga ruxsat | Server imzoni ~/.ssh/authorized_keys dagi ochiq kalit bilan tekshirdi.
\`\`\`

Parolni botlar tanlab koʻrishi mumkin, imzoni esa maxfiy kalitsiz yasab boʻlmaydi. Server buzilsa ham, hujumchi u yerdan faqat ochiq kalitni topadi.

## Serverni qulflash, oʻzingiz tashqarida qolmasdan

Tartib juda muhim: avval yangi yoʻl ishlashini tekshiring, keyin eskisini yoping.

\`\`\`bash
$ ssh-keygen -t ed25519                 # oʻz kompyuteringizda
$ ssh-copy-id ali@203.0.113.10          # ochiq kalitni serverga qoʻshish
$ ssh ali@203.0.113.10                  # kalit bilan kirishni tekshirish
\`\`\`

Serverda \`/etc/ssh/sshd_config.d/00-himoya.conf\` faylini yarating:

\`\`\`
PermitRootLogin no
PasswordAuthentication no
\`\`\`

\`\`\`bash
$ sudo sshd -t                          # hech narsa chiqmasa, xato yoʻq
$ sudo systemctl reload ssh
$ sudo sshd -T | grep -E "^(permitroot|passwordauth)"
permitrootlogin no
passwordauthentication no
$ sudo ufw allow OpenSSH
$ sudo ufw enable
\`\`\`

- \`sshd -T\` amaldagi yakuniy sozlamani koʻrsatadi. Bu kerak, chunki bir xil sozlama bir nechta faylda boʻlsa, **birinchi oʻqilgani** ishlaydi.
- \`ufw allow\` doim \`enable\` dan oldin. Teskarisini qilsangiz, serverga qayta kira olmay qolishingiz mumkin.
- Eski SSH oynasini yopmang, yangi oynada kirib koʻring. Xato boʻlsa, eskisidan tuzatasiz.

## sudo notoʻgʻri berilganda

\`sudo -l\` foydalanuvchiga nima ruxsat etilganini koʻrsatadi:

\`\`\`bash
$ sudo -l
User deploy may run the following commands on web1:
    (root) NOPASSWD: /usr/bin/systemctl restart nginx
    (root) NOPASSWD: /usr/bin/vim
\`\`\`

Birinchi qator yaxshi: bitta aniq ish. Ikkinchisi esa toʻliq root berish bilan teng, chunki \`vim\` istalgan faylni oʻzgartira oladi va ichidan boshqa buyruqlarni ishga tushiradi. Sozlamani faqat \`sudo visudo\` orqali tahrirlang: u xatoni saqlashdan oldin topadi.

> **Haqiqiy voqea.** 2021-yil yanvarda \`sudo\` ning oʻzida Baron Samedit zaifligi eʼlon qilindi (CVE-2021-3156). Xato 2011-yildan beri turgan va oddiy foydalanuvchiga root boʻlish imkonini bergan. Demak, himoya vositasining oʻzini ham yangilab turish kerak.

## Eslab qoling va oʻzingizni tekshiring

- Kalit → tekshirish → parolni yopish → firewall. Shu tartibda.
- Sozlamani faylga qarab emas, \`sshd -T\` natijasiga qarab baholang.
- \`sudo\` da bitta vazifaga bitta aniq buyruq bering.

\`\`\`check
Q: Konfiguratsiyada PasswordAuthentication no yozdingiz, lekin server hali ham parol soʻrayapti. Nimani tekshirasiz?
A: sshd -T natijasini. Ehtimol, oldinroq oʻqiladigan boshqa faylda yes turibdi yoki sozlamadan keyin xizmat qayta yuklanmagan.
Q: SSH ulanishda REMOTE HOST IDENTIFICATION HAS CHANGED chiqdi. Nima qilasiz?
A: Toʻxtayman. Server qayta oʻrnatilgan boʻlishi mumkin, lekin kimdir oʻrtada turgan boʻlishi ham mumkin. Yangi kalit izini administratordan boshqa kanal orqali soʻrab, solishtiraman.
\`\`\``,
    ru: `## Как работает вход по SSH-ключу

\`\`\`flow
title: Вход без пароля, но безопасный
actors: Ваш компьютер, Сервер
1->2: Подключение к порту 22 | Стороны договариваются о способе шифрования.
2=>1: Ключ сервера и его подпись | Компьютер сверяет его с ~/.ssh/known_hosts. Если ключ изменился, появится предупреждение: не продолжайте, пока не узнаете причину.
1=>2: Открытый ключ и подпись | Подпись создаётся закрытым ключом на вашем компьютере. Пароль от ключа на сервер тоже не уходит.
2=>1: Вход разрешён | Сервер проверил подпись открытым ключом из ~/.ssh/authorized_keys.
\`\`\`

Пароль боты могут подобрать, а подпись без закрытого ключа не подделать. Даже если сервер взломают, там найдут только открытый ключ.

## Закрыть сервер и не остаться снаружи

Порядок очень важен: сначала убедитесь, что новый способ работает, и только потом закрывайте старый.

\`\`\`bash
$ ssh-keygen -t ed25519                 # на своём компьютере
$ ssh-copy-id ali@203.0.113.10          # добавить открытый ключ на сервер
$ ssh ali@203.0.113.10                  # проверить вход по ключу
\`\`\`

На сервере создайте файл \`/etc/ssh/sshd_config.d/00-zashita.conf\`:

\`\`\`
PermitRootLogin no
PasswordAuthentication no
\`\`\`

\`\`\`bash
$ sudo sshd -t                          # пустой вывод - ошибок нет
$ sudo systemctl reload ssh
$ sudo sshd -T | grep -E "^(permitroot|passwordauth)"
permitrootlogin no
passwordauthentication no
$ sudo ufw allow OpenSSH
$ sudo ufw enable
\`\`\`

- \`sshd -T\` показывает итоговые настройки, которые реально действуют. Это важно: если один параметр задан в нескольких файлах, работает **прочитанный первым**.
- \`ufw allow\` всегда идёт раньше \`enable\`. Если сделать наоборот, можно больше не попасть на сервер.
- Не закрывайте старое окно SSH, проверьте вход в новом. Если что-то не так, исправите из старого.

## Когда sudo выдан неправильно

\`sudo -l\` показывает, что разрешено пользователю:

\`\`\`bash
$ sudo -l
User deploy may run the following commands on web1:
    (root) NOPASSWD: /usr/bin/systemctl restart nginx
    (root) NOPASSWD: /usr/bin/vim
\`\`\`

Первая строка хорошая: одна конкретная задача. Вторая равна полному root, потому что \`vim\` может изменить любой файл и запускать другие команды прямо изнутри. Правьте настройки только через \`sudo visudo\`: он найдёт ошибку до сохранения.

> **Реальный случай.** В январе 2021 года уязвимость Baron Samedit нашли в самом \`sudo\` (CVE-2021-3156). Ошибка существовала с 2011 года и позволяла обычному пользователю стать root. Значит, и сами средства защиты нужно обновлять.

## Запомните и проверьте себя

- Ключ → проверка → отключение пароля → фаервол. Именно в таком порядке.
- Судите о настройках не по файлу, а по выводу \`sshd -T\`.
- В \`sudo\` выдавайте одну точную команду под одну задачу.

\`\`\`check
Q: Вы написали PasswordAuthentication no, но сервер по-прежнему спрашивает пароль. Что проверите?
A: Вывод sshd -T. Скорее всего, в другом файле, который читается раньше, стоит yes, или службу не перезагрузили после правки.
Q: При подключении появилось REMOTE HOST IDENTIFICATION HAS CHANGED. Что вы сделаете?
A: Остановлюсь. Возможно, сервер переустановили, но возможно и то, что кто-то встал посередине. Запрошу у администратора отпечаток нового ключа по другому каналу и сравню.
\`\`\``,
  },
};
