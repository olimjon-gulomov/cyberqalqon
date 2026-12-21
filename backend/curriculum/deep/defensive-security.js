/** In-depth lesson text for the defensive-security domain. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'defense-in-depth': {
    uz: `## Bitta fishing xati va besh qatlam

Tasavvur qiling: buxgalter soxta hisob-faktura xatini oldi. Har bir qatlamni oching va ikki savolga javob toping: u hujumni qanday toʻxtatadi va oʻtkazib yuborsa, nima qoladi?

\`\`\`stack
title: Fishing hujumi yoʻlidagi qatlamlar
Pochta filtri | Soxta joʻnatuvchini ushlaydi | SPF, DKIM va DMARC xat haqiqatan shu domendan kelganini tekshiradi. Hujumchi oʻziga yangi oʻxshash domen olsa, xat oʻtib ketishi mumkin.
Xodim va MFA | Oʻgʻirlangan parol yetarli boʻlmaydi | Parol soxta sahifaga yozilsa ham, hujumchiga ikkinchi omil kerak. FIDO2 kalit va passkey soxta domenda umuman ishlamaydi.
Kompyuter | Yamoq, EDR, oddiy foydalanuvchi huquqi | Zararli fayl ochilsa, EDR gʻalati jarayonni sezadi. Admin huquqi yoʻqligi dasturning tizimga oʻrnashib olishini qiyinlashtiradi.
Tarmoq | Segmentatsiya | Buxgalteriya kompyuteri bazaga toʻgʻridan-toʻgʻri ulana olmaydi. Hujum bitta boʻlakda qoladi.
Kuzatuv va zaxira | Log, SIEM, oflayn nusxa | Hamma toʻsiq yiqilsa ham, hujum seziladi va maʼlumot tiklanadi.
\`\`\`

## Toʻsish, sezish, javob berish

Qatlam degani faqat devor emas. Har bir muhim joyda uch xil chora boʻlishi kerak.

| Joy | Toʻsadi | Sezadi | Javob beradi |
|---|---|---|---|
| Hisob | MFA | Notanish mamlakatdan kirish signali | Sessiyani uzish, parolni almashtirish |
| Server | Yamoq, yopiq port | Fayllar oʻzgarishini kuzatish | Tarmoqdan ajratish |
| Maʼlumot | Shifrlash, tor huquq | Gʻayrioddiy katta yuklab olish signali | Zaxiradan tiklash |

Oʻz tizimingiz uchun shunday jadval tuzing. Boʻsh qolgan katak keyingi ishingizni koʻrsatadi.

## Qatlamlar birga yiqilganda

Qatlamlar **mustaqil** boʻlishi shart. Firewall, server va zaxira nusxa bitta admin paroli bilan ochilsa, sizda uchta emas, bitta qatlam bor.

> **Haqiqiy voqea.** 2017-yilda Equifax kredit byurosidan taxminan 147 million kishining maʼlumoti oʻgʻirlandi. Apache Struts uchun yamoq chiqqan edi, lekin zaif portalga oʻrnatilmagan. Ichki tarmoq yaxshi boʻlinmagan, parollar esa ochiq matnli faylda turgan edi, shuning uchun hujumchilar oʻnlab boshqa bazalarga oʻtdi. Trafikni tekshiradigan qurilmaning sertifikati eskirgan edi va chiqib ketayotgan maʼlumotni uzoq vaqt hech kim koʻrmadi.

Bu yerda toʻrtta qatlam ishlamadi: yamoq, segmentatsiya, parol saqlash va kuzatuv. Bittasi ishlaganida ham zarar kichikroq boʻlardi.

## Eslab qoling va oʻzingizni tekshiring

- Har bir qatlam haqida soʻrang: u yiqilsa, hujumni keyin nima toʻxtatadi?
- Toʻsish yetarli emas: sezish va tiklash ham kerak.
- Umumiy parol yoki umumiy admin hisobi qatlamlarni bittaga aylantiradi.

## Hujumni bosqichma-bosqich toʻxtating

Toʻqima kompaniyaga hujum xaritada harakatlanadi. Har bosqichda uni aniqlaydigan yoki toʻxtatadigan qatlamni tanlang.

\`\`\`lab
attack
\`\`\`

\`\`\`check
Q: Pochta filtri fishing xatlarining 99 foizini ushlaydi. Nega yana MFA kerak?
A: 1000 ta shunday xatdan 10 tasi baribir yetib keladi. Parolni oʻgʻirlash uchun bittasi ham yetadi, MFA esa oʻsha parolni yolgʻiz oʻzi yaroqsiz qiladi.
Q: Zaxira nusxalar asosiy server bilan bitta tarmoqda va bitta admin hisobi ostida turibdi. Bu nega xavfli?
A: Server adminini egallagan hujumchi nusxalarni ham shifrlaydi yoki oʻchiradi. Nusxaga alohida hisob va oflayn yoki oʻzgartirib boʻlmaydigan saqlash joyi kerak.
\`\`\`
`,
    ru: `## Одно фишинговое письмо и пять слоёв

Представьте: бухгалтер получил письмо с поддельным счётом. Откройте каждый слой и ответьте на два вопроса: как он останавливает атаку и что останется, если он её пропустит?

\`\`\`stack
title: Слои на пути фишинговой атаки
Почтовый фильтр | Ловит поддельного отправителя | SPF, DKIM и DMARC проверяют, что письмо действительно пришло с этого домена. Если атакующий купит новый похожий домен, письмо может пройти.
Сотрудник и MFA | Украденного пароля недостаточно | Даже если пароль ввели на поддельной странице, атакующему нужен второй фактор. Ключи FIDO2 и passkey на чужом домене вообще не сработают.
Компьютер | Патчи, EDR, обычные права | Если вредоносный файл открыли, EDR заметит странный процесс. Без прав администратора программе труднее закрепиться в системе.
Сеть | Сегментация | Компьютер бухгалтерии не может напрямую подключиться к базе данных. Атака остаётся в одном сегменте.
Контроль и копии | Логи, SIEM, офлайн-копия | Даже если все барьеры пали, атаку заметят, а данные восстановят.
\`\`\`

## Не пустить, заметить, ответить

Слой - это не только стена. В каждом важном месте нужны меры трёх видов.

| Где | Не пускает | Замечает | Отвечает |
|---|---|---|---|
| Учётная запись | MFA | Сигнал о входе из необычной страны | Завершить сеансы, сменить пароль |
| Сервер | Патч, закрытый порт | Контроль изменений файлов | Изолировать от сети |
| Данные | Шифрование, узкие права | Сигнал о необычно большой выгрузке | Восстановить из копии |

Составьте такую таблицу для своей системы. Пустая клетка подскажет, чем заняться дальше.

## Когда слои падают вместе

Слои должны быть **независимыми**. Если firewall, сервер и резервные копии открываются одним паролем администратора, у вас не три слоя, а один.

> **Реальный случай.** В 2017 году из кредитного бюро Equifax украли данные примерно 147 миллионов человек. Патч для Apache Struts уже вышел, но на уязвимый портал его не поставили. Внутренняя сеть была плохо разделена, а пароли лежали в файле открытым текстом, поэтому атакующие добрались до десятков других баз. На устройстве, которое проверяло трафик, истёк сертификат, и утечку долго никто не видел.

Здесь не сработали четыре слоя: патчи, сегментация, хранение паролей и мониторинг. Устоял бы хоть один, ущерб был бы меньше.

## Запомните и проверьте себя

- Про каждый слой спрашивайте: если он упадёт, что остановит атаку дальше?
- Не пустить мало: нужно ещё заметить и восстановиться.
- Общий пароль или общая админская учётка превращает все слои в один.

## Остановите атаку по шагам

Вымышленная атака на компанию движется по карте. На каждом шаге выберите слой, который её заметит или остановит.

\`\`\`lab
attack
\`\`\`

\`\`\`check
Q: Почтовый фильтр ловит 99 процентов фишинга. Зачем ещё MFA?
A: Из 1000 таких писем 10 всё равно дойдут. Чтобы украсть пароль, хватит одного, а с MFA один только пароль бесполезен.
Q: Резервные копии лежат в той же сети и под той же админской учёткой, что и основной сервер. Чем это опасно?
A: Захватив администратора сервера, атакующий зашифрует или удалит и копии. Им нужна отдельная учётная запись и офлайн-хранилище или хранилище без возможности изменения.
\`\`\`
`,
  },
  'logging-and-monitoring': {
    uz: `## Bitta log satrini oʻqish

Quyida Linux serveridagi SSH logidan uch satr. Bir qarashda ular bir xil, lekin uchinchisi butunlay boshqa voqea haqida.

\`\`\`text
Mar  4 02:14:07 web01 sshd[4121]: Failed password for invalid user admin from 198.51.100.77 port 51022 ssh2
Mar  4 02:14:09 web01 sshd[4123]: Failed password for root from 198.51.100.77 port 51030 ssh2
Mar  4 02:16:31 web01 sshd[4188]: Accepted password for postgres from 198.51.100.77 port 51190 ssh2
\`\`\`

| Qism | Nimani bildiradi |
|---|---|
| \`Mar  4 02:14:07\` | Vaqt. Hamma serverda soat bir xil boʻlishi uchun NTP va UTC ishlating |
| \`web01 sshd[4121]\` | Qaysi server, qaysi dastur va jarayon raqami |
| \`invalid user admin\` | Bunday foydalanuvchi yoʻq, kimdir nomni taxmin qilyapti |
| \`198.51.100.77\` | Ulanish qaysi manzildan keldi |
| \`Accepted password\` | Parol toʻgʻri chiqdi, kirish ochildi |

Ikki daqiqa davomida xato qilgan manzil \`postgres\` hisobiga kirdi. Bu endi urinish emas, **hodisa**.

## Hujumchini toping

Minglab satrni koʻz bilan oʻqimaymiz. Buyruq xatolarni manzil boʻyicha sanaydi:

\`\`\`bash
$ grep "Failed password" /var/log/auth.log | grep -oE "from [0-9.]+" | sort | uniq -c | sort -nr
    214 from 198.51.100.77
      3 from 10.0.0.8
\`\`\`

\`uniq -c\` takrorlarni sanaydi, \`sort -nr\` kattasini tepaga chiqaradi. Uchta xato parolini unutgan odamga oʻxshaydi, 214 tasi esa dastur ishi. Red Hat oilasida fayl \`/var/log/secure\`, Windowsda esa muvaffaqiyatsiz kirish 4625, muvaffaqiyatlisi 4624 raqamli hodisadir.

Endi oʻzingiz qiling: logni filtrlang, hujum qilayotgan IPni va u kirgan hisobni toping, keyin birinchi qadamni tanlang.

\`\`\`lab
logs
\`\`\`

IPni bloklash parol terishni sekinlashtiradi. \`Accepted\` satri boʻlsa, bu kam: hujumchi allaqachon ichkarida va boshqa manzildan qaytishi mumkin.

## Nega nusxa boshqa serverga ketadi

\`\`\`flow
title: Hujumchi logni oʻchirdi, lekin iz qoldi
actors: Hujumchi, web01, Log serveri, Analitik
1x>2: 214 ta parol urinishi | Har bir urinish web01 dagi log fayliga yoziladi.
2=>3: Har satr nusxasi, TLS orqali | Satr yozilishi bilan markaziy serverga ham ketadi.
1x>2: Log fayl oʻchirildi | Hujumchi kirib, oʻz izini web01 dan oʻchiradi.
4->3: 198.51.100.77 nima qildi? | Analitik buzilgan serverga emas, markaziy nusxaga murojaat qiladi.
3->4: 214 xato va 1 kirish | web01 hisobi bu yerga faqat yozadi, oʻchira olmaydi.
\`\`\`

Logga **parol, token va karta raqami** yozilmasin.

> **Haqiqiy voqea.** 2018-yil may oyida Twitter 330 milliondan ortiq foydalanuvchidan parolni almashtirishni soʻradi. Dasturdagi xato sababli parollar hashlanishidan oldin ichki logga ochiq yozilgan edi.

## Eslab qoling va oʻzingizni tekshiring

- Satrdan toʻrt narsani oling: qachon, qayerda, kim, qayerdan.
- Koʻp xatodan keyingi bitta \`Accepted\` eng muhim satr.
- Log ichida sir boʻlmasin, nusxasi esa boshqa serverda tursin.

\`\`\`check
Q: Ikki server soati bir-biridan 7 daqiqa farq qiladi. Bu tekshiruvga qanday xalaqit beradi?
A: Voqealar ketma-ketligi chalkashadi: kirish hujumdan oldin boʻlgandek koʻrinadi. Shuning uchun hamma server vaqtni NTP orqali bir manbadan oladi.
Q: Server loglari birdan toʻxtab qoldi, xato ham yoʻq. Bu yaxshi belgimi?
A: Yoʻq. Yo agent ishdan chiqqan, yo kimdir logni oʻchirgan. Jimlik uchun ham signal qoʻyish kerak.
\`\`\``,
    ru: `## Читаем одну строку лога

Ниже три строки из SSH-лога сервера Linux. На первый взгляд они одинаковые, но третья рассказывает совсем о другом.

\`\`\`text
Mar  4 02:14:07 web01 sshd[4121]: Failed password for invalid user admin from 198.51.100.77 port 51022 ssh2
Mar  4 02:14:09 web01 sshd[4123]: Failed password for root from 198.51.100.77 port 51030 ssh2
Mar  4 02:16:31 web01 sshd[4188]: Accepted password for postgres from 198.51.100.77 port 51190 ssh2
\`\`\`

| Часть | Что означает |
|---|---|
| \`Mar  4 02:14:07\` | Время. Чтобы часы на всех серверах совпадали, используйте NTP и UTC |
| \`web01 sshd[4121]\` | Какой сервер, какая программа и номер процесса |
| \`invalid user admin\` | Такого пользователя нет, кто-то угадывает имена |
| \`198.51.100.77\` | С какого адреса пришло подключение |
| \`Accepted password\` | Пароль подошёл, вход открыт |

Адрес, который две минуты ошибался, вошёл под учётной записью \`postgres\`. Это уже не попытка, а **инцидент**.

## Найдите атакующего

Тысячи строк глазами не читают. Команда считает ошибки по адресам:

\`\`\`bash
$ grep "Failed password" /var/log/auth.log | grep -oE "from [0-9.]+" | sort | uniq -c | sort -nr
    214 from 198.51.100.77
      3 from 10.0.0.8
\`\`\`

\`uniq -c\` считает повторы, \`sort -nr\` поднимает большие числа наверх. Три ошибки похожи на человека, забывшего пароль, а 214 - это работа программы. В системах семейства Red Hat файл называется \`/var/log/secure\`, а в Windows неудачный вход - событие 4625, успешный - 4624.

Теперь сделайте это сами: отфильтруйте лог, найдите атакующий IP и учётную запись, в которую он вошёл, затем выберите первый шаг.

\`\`\`lab
logs
\`\`\`

Блокировка IP замедлит подбор. Но если есть строка \`Accepted\`, её мало: атакующий уже внутри и может вернуться с другого адреса.

## Зачем копия уходит на другой сервер

\`\`\`flow
title: Атакующий стёр лог, но след остался
actors: Атакующий, web01, Сервер логов, Аналитик
1x>2: 214 попыток подобрать пароль | Каждая попытка записывается в файл лога на web01.
2=>3: Копия каждой строки по TLS | Строка сразу же уходит и на центральный сервер.
1x>2: Файл лога удалён | Атакующий вошёл и стирает свои следы на web01.
4->3: Что делал 198.51.100.77? | Аналитик обращается не к взломанному серверу, а к центральной копии.
3->4: 214 ошибок и 1 вход | Учётная запись web01 может сюда только писать, но не удалять.
\`\`\`

Не записывайте в логи **пароли, токены и номера карт**.

> **Реальный случай.** В мае 2018 года Twitter попросил более 330 миллионов пользователей сменить пароль. Из-за ошибки в программе пароли попадали во внутренний лог открытым текстом, ещё до хеширования.

## Запомните и проверьте себя

- Из строки берите четыре вещи: когда, где, кто и откуда.
- Один \`Accepted\` после множества ошибок - самая важная строка.
- В логе не должно быть секретов, а его копия должна лежать на другом сервере.

\`\`\`check
Q: Часы двух серверов расходятся на 7 минут. Чем это мешает расследованию?
A: Путается порядок событий: кажется, что вход был раньше атаки. Поэтому все серверы берут время по NTP из одного источника.
Q: Логи с сервера вдруг перестали приходить, ошибок тоже нет. Это хороший знак?
A: Нет. Либо сломался агент, либо кто-то отключил логирование. На тишину тоже нужен сигнал.
\`\`\``,
  },
  'siem-and-alerts': {
    uz: `## Signalning yoʻli: serverdan analitikkacha

Tungi navbatda bitta signal keldi. U ekranga chiqquncha nima boʻlganini qadamma-qadam koʻring.

\`\`\`flow
title: SSH hujumi qanday signalga aylanadi
actors: Hujumchi, web01, SIEM, Analitik
1x>2: 5 daqiqada 60 ta xato parol | Har bir xato web01 logida alohida, oddiy satr boʻlib turadi.
2=>3: Loglar TLS orqali ketadi | SIEM satrni maydonlarga ajratadi: vaqt, IP, foydalanuvchi, natija.
1x>2: 61-urinishda parol toʻgʻri keldi | Serverning oʻzi uchun bu odatdagi muvaffaqiyatli kirish.
2=>3: Accepted password for postgres | Qoida bir IPdan kelgan xatolar va kirishni bogʻlaydi.
3->4: HIGH: terishdan keyin kirish | Signalda IP, hisob, server va tegishli log satrlari bor.
4->3: Bu IP yana qayerda koʻrindi? | Analitik bitta qidiruv bilan hamma serverni tekshiradi.
4=>2: Hisob yopildi, sessiya uzildi | Tekshiruv tugadi, endi hodisaga javob boshlanadi.
\`\`\`

## Qoidani satrma-satr oʻqish

Bu soddalashtirilgan qoida. Splunk, Microsoft Sentinel yoki Sigma formatida yozilishi boshqacha, gʻoyasi bir xil.

\`\`\`yaml
name: ssh_bruteforce_then_login
source: linux_auth
group_by: src_ip
window: 10m
condition: failed >= 20 then accepted >= 1
severity: high
exclude_ip: [10.0.5.10]
\`\`\`

- \`group_by\` - har bir IP alohida sanaladi. Usiz butun kompaniyaning xatolari qoʻshilib ketadi.
- \`window\` - 20 ta xato 10 daqiqa ichida boʻlishi kerak, bir oyda emas.
- \`condition\` - xatolarning oʻzi emas, ulardan **keyingi kirish** signal beradi.
- \`exclude_ip\` - oʻzimizning skaner. Istisno bitta manzil uchun, butun tarmoq uchun emas.

Bunday qoida sekin hujumni koʻrmaydi: soatiga ikkita urinish chegaraga yetmaydi. Unga kunlik oynali ikkinchi qoida kerak.

## Triage: signal keldi, endi nima?

Misol: kuniga 200 ta signal, har biriga 5 daqiqa. Bu deyarli 17 soat ish, demak, bitta odam ulgurmaydi.

| Xulosa | Misol | Harakat |
|---|---|---|
| Haqiqiy hujum | Notanish IP, tunda kirish | Hodisa ochish |
| Toʻgʻri signal, zararsiz sabab | Admin reja boʻyicha sinov oʻtkazdi | Izoh yozib yopish |
| Yolgʻon signal | Skript eski parol bilan ulanyapti | Skriptni yoki qoidani tuzatish |

Endi navbatchi sizsiz. Signal ortidagi logni tekshiring: kim hujum qildi, qaysi hisobga kirdi va avval nima qilish kerak?

\`\`\`lab
logs
\`\`\`

> **Haqiqiy voqea.** 2013-yil oxirida Target doʻkonlaridan 40 millionga yaqin toʻlov kartasi maʼlumoti oʻgʻirlandi. Himoya tizimi zararli dastur haqida signal bergan edi, lekin unga oʻz vaqtida javob qaytarilmadi.

## Eslab qoling va oʻzingizni tekshiring

- Yaxshi signal javob beradi: kim, qayerda, qachon va nega shubhali.
- Istisno tor boʻlsin: bitta IP, bitta qoida, sababi yozilgan.
- Haqiqiy hujum sezilmay qolsa (*false negative*), u hisobotda koʻrinmaydi. Shuning uchun qoidalarni sinov hujumi bilan tekshiring.

\`\`\`check
Q: Qoida har kecha 02:00 da zaxira skripti sababli ishlayapti. Uni oʻchirish kerakmi?
A: Yoʻq. Skriptning aynan shu IPsi va hisobi uchun istisno qoʻshing, sababini yozing. Qoida qolgan hamma uchun ishlayveradi.
Q: 60 ta turli IP bitta hisobga bittadan xato parol yubordi. Yuqoridagi qoida buni koʻradimi?
A: Yoʻq, chunki u IP boʻyicha guruhlaydi va har biridan bitta xato keldi. Foydalanuvchi nomi boʻyicha guruhlaydigan yana bir qoida kerak.
\`\`\``,
    ru: `## Путь сигнала: от сервера до аналитика

В ночную смену пришло одно оповещение. Посмотрите по шагам, что случилось до того, как оно появилось на экране.

\`\`\`flow
title: Как атака на SSH превращается в оповещение
actors: Атакующий, web01, SIEM, Аналитик
1x>2: 60 неверных паролей за 5 минут | В логе web01 каждая ошибка - отдельная, обычная на вид строка.
2=>3: Логи уходят по TLS | SIEM разбирает строку на поля: время, IP, пользователь, результат.
1x>2: 61-я попытка: пароль подошёл | Для самого сервера это обычный успешный вход.
2=>3: Accepted password for postgres | Правило связывает ошибки и вход с одного IP.
3->4: HIGH: вход после подбора | В оповещении есть IP, учётка, сервер и нужные строки лога.
4->3: Где ещё встречался этот IP? | Аналитик одним запросом проверяет все серверы.
4=>2: Учётка закрыта, сеанс завершён | Проверка окончена, начинается реагирование на инцидент.
\`\`\`

## Читаем правило по строкам

Это упрощённое правило. В Splunk, Microsoft Sentinel или в формате Sigma запись другая, но идея та же.

\`\`\`yaml
name: ssh_bruteforce_then_login
source: linux_auth
group_by: src_ip
window: 10m
condition: failed >= 20 then accepted >= 1
severity: high
exclude_ip: [10.0.5.10]
\`\`\`

- \`group_by\` - каждый IP считается отдельно. Иначе сложатся ошибки всей компании.
- \`window\` - 20 ошибок должны уложиться в 10 минут, а не в месяц.
- \`condition\` - сигнал дают не сами ошибки, а **вход после них**.
- \`exclude_ip\` - наш собственный сканер. Исключение сделано для одного адреса, а не для всей сети.

Медленную атаку такое правило не увидит: две попытки в час не дойдут до порога. Для неё нужно второе правило с окном в сутки.

## Triage: сигнал пришёл, что дальше?

Пример: 200 оповещений в день по 5 минут на каждое. Это почти 17 часов работы, один человек не справится.

| Вывод | Пример | Действие |
|---|---|---|
| Настоящая атака | Незнакомый IP, вход ночью | Открыть инцидент |
| Сигнал верный, причина безобидная | Администратор проводил плановый тест | Закрыть с комментарием |
| Ложный сигнал | Скрипт подключается со старым паролем | Исправить скрипт или правило |

Теперь дежурите вы. Проверьте лог, который стоит за сигналом: кто атаковал, в какую учётку вошёл и что делать первым?

\`\`\`lab
logs
\`\`\`

> **Реальный случай.** В конце 2013 года у сети магазинов Target украли данные около 40 миллионов платёжных карт. Система защиты подала сигнал о вредоносной программе, но вовремя на него не отреагировали.

## Запомните и проверьте себя

- Хорошее оповещение отвечает: кто, где, когда и почему это подозрительно.
- Исключение должно быть узким: один IP, одно правило, записанная причина.
- Пропущенная атака (*false negative*) в отчётах не видна. Поэтому проверяйте правила учебной атакой.

\`\`\`check
Q: Правило каждую ночь в 02:00 срабатывает из-за скрипта резервного копирования. Отключить его?
A: Нет. Добавьте исключение именно для IP и учётной записи этого скрипта и запишите причину. Для всех остальных правило продолжит работать.
Q: 60 разных IP отправили по одному неверному паролю к одной учётной записи. Увидит ли это правило выше?
A: Нет, оно группирует по IP, а с каждого пришла всего одна ошибка. Нужно ещё одно правило с группировкой по имени пользователя.
\`\`\``,
  },
  'network-and-endpoint-defense': {
    uz: `## Firewall qoidasini oʻqish

Koʻp firewall qoidalarni **yuqoridan pastga** oʻqiydi va birinchi mos kelganida toʻxtaydi. Veb-server uchun roʻyxat:

| № | Manba | Port | Amal |
|---|---|---|---|
| 1 | hamma | 443 | ruxsat |
| 2 | \`10.0.5.0/24\` (adminlar) | 22 | ruxsat |
| 3 | hamma | hamma | taqiq |

1-qoida saytni hammaga ochadi. 2-qoida SSHni faqat adminlar tarmogʻiga beradi. 3-qoida qolgan hamma narsani yopadi. Agar 3-qoida tepaga chiqib qolsa, sayt hech kimga ochilmaydi: paket pastdagi qoidalargacha yetib bormaydi.

Laboratoriyadagi qoidalar notoʻgʻri tartibda turibdi. Ularni suring yoki oʻchiring va paketlarni yuboring: sayt hammaga, SSH faqat adminlarga ochilsin.

\`\`\`lab
firewall
\`\`\`

## Hujum ichkarida: kim uni ushlaydi?

\`\`\`flow
title: Yuqtirilgan noutbukdan bazagacha
actors: Hujumchi, Noutbuk, EDR, Ichki firewall, Baza
1x>2: Makrosli Word hujjati | Xat filtrdan oʻtdi va xodim faylni ochdi. Tashqi firewall buni toʻxtatmadi.
2->3: Word PowerShellni ochdi | EDR agenti jarayonlar zanjirini kuzatib, signal beradi.
2x>4: 10.0.20.5:5432 ga ulanish | Zararli dastur noutbukdan bazani qidiryapti.
4->2: Taqiqlangan | Bu segmentdan bazaga yoʻl yoʻq. Bazaga faqat ilova serveri ulanadi.
3=>2: Noutbuk tarmoqdan ajratildi | Faqat EDR serveri bilan aloqa qoladi, tekshiruv davom etadi.
\`\`\`

Bu yerda uch narsa birga ishladi: EDR sezdi, segmentatsiya toʻsdi, ajratish hujumni tugatdi.

## EDR nimani koʻradi

Antivirus koʻproq faylga qaraydi. EDR esa **kim kimni ishga tushirganini** ham koʻradi:

\`\`\`text
WINWORD.EXE         hisob-faktura.docm
  powershell.exe    -WindowStyle Hidden -EncodedCommand <kodlangan matn>
    svc_upd.exe     C:\\Users\\Public\\svc_upd.exe, ulanish: 198.51.100.23:443
\`\`\`

Birinchi satr oddiy ish. Ikkinchisi shubhali: matn muharriri yashirin PowerShell oynasini ochmaydi. Uchinchisida umumiy papkadagi notanish dastur tashqariga ulanyapti.

| Vosita | Koʻradi | Koʻrmaydi |
|---|---|---|
| Firewall | Manzil, port, protokol | Ruxsat berilgan ulanish ichidagi hujum |
| IDS/IPS | Trafikdagi maʼlum naqshlar | Ochilmagan TLS trafik mazmuni |
| EDR | Jarayon, fayl, ulanish | Agent oʻrnatilmagan kamera yoki printer |

> **Haqiqiy voqea.** 2021-yil may oyida Colonial Pipeline AQShdagi yirik yonilgʻi quvurini bir necha kunga toʻxtatdi. DarkSide guruhi tarmoqqa eski VPN hisobi orqali kirgan: uning paroli sizib chiqqan, MFA esa yoqilmagan edi.

## Eslab qoling va oʻzingizni tekshiring

- Qoidalar tartibi maʼnoni oʻzgartiradi, oxirgi qoida hammasini yopadi.
- Segment ichidagi qurilma ham faqat kerakli portga chiqsin.
- Har bir vositaning koʻrmaydigan joyi bor, shuning uchun ular birga ishlatiladi.

\`\`\`check
Q: 443-port hammaga ochiq, qolgani yopiq. Firewall saytdagi SQL injectiondan himoya qiladimi?
A: Yoʻq. Hujum ruxsat berilgan 443-port ichida keladi. Uni xavfsiz kod va qoʻshimcha ravishda WAF toʻxtatadi.
Q: Ofisdagi kameralarga EDR oʻrnatib boʻlmaydi. Nima qilasiz?
A: Ularni alohida segmentga joylayman, faqat video serverga ulanishga ruxsat beraman va shu segment trafigini IDS bilan kuzataman.
\`\`\``,
    ru: `## Как читать правила firewall

Многие firewall читают правила **сверху вниз** и останавливаются на первом подходящем. Список для веб-сервера:

| № | Источник | Порт | Действие |
|---|---|---|---|
| 1 | все | 443 | разрешить |
| 2 | \`10.0.5.0/24\` (админы) | 22 | разрешить |
| 3 | все | все | запретить |

Правило 1 открывает сайт всем. Правило 2 даёт SSH только сети администраторов. Правило 3 закрывает всё остальное. Если правило 3 окажется наверху, сайт не откроется ни у кого: до нижних правил пакет просто не дойдёт.

В лаборатории правила стоят в неверном порядке. Переставьте или отключите их и отправьте пакеты: сайт должен открываться всем, а SSH - только администраторам.

\`\`\`lab
firewall
\`\`\`

## Атака внутри: кто её поймает?

\`\`\`flow
title: От заражённого ноутбука до базы
actors: Атакующий, Ноутбук, EDR, Firewall сети, База
1x>2: Документ Word с макросом | Письмо прошло фильтр, сотрудник открыл файл. Внешний firewall это не остановил.
2->3: Word запустил PowerShell | Агент EDR следит за цепочкой процессов и подаёт сигнал.
2x>4: Подключение к 10.0.20.5:5432 | Вредоносная программа ищет базу данных с ноутбука.
4->2: Запрещено | Из этого сегмента пути к базе нет. К ней подключается только сервер приложения.
3=>2: Ноутбук изолирован от сети | Остаётся связь только с сервером EDR, расследование продолжается.
\`\`\`

Здесь вместе сработали три вещи: EDR заметил, сегментация не пустила, изоляция закончила атаку.

## Что видит EDR

Антивирус в основном смотрит на файл. EDR видит ещё и то, **кто кого запустил**:

\`\`\`text
WINWORD.EXE         schet-faktura.docm
  powershell.exe    -WindowStyle Hidden -EncodedCommand <закодированный текст>
    svc_upd.exe     C:\\Users\\Public\\svc_upd.exe, подключение: 198.51.100.23:443
\`\`\`

Первая строка - обычная работа. Вторая подозрительна: текстовому редактору незачем открывать скрытое окно PowerShell. В третьей неизвестная программа из общей папки подключается наружу.

| Средство | Видит | Не видит |
|---|---|---|
| Firewall | Адрес, порт, протокол | Атаку внутри разрешённого соединения |
| IDS/IPS | Известные шаблоны в трафике | Содержимое нерасшифрованного TLS |
| EDR | Процессы, файлы, подключения | Камеру или принтер без агента |

> **Реальный случай.** В мае 2021 года Colonial Pipeline на несколько дней остановила крупный топливный трубопровод в США. Группа DarkSide вошла в сеть через старую учётную запись VPN: пароль от неё утёк, а MFA включена не была.

## Запомните и проверьте себя

- Порядок правил меняет смысл, последнее правило закрывает всё.
- Устройство внутри сегмента тоже должно выходить только на нужные порты.
- У каждого средства есть слепая зона, поэтому их используют вместе.

\`\`\`check
Q: Порт 443 открыт всем, остальное закрыто. Защитит ли firewall от SQL-инъекции на сайте?
A: Нет. Атака идёт внутри разрешённого порта 443. Её останавливает безопасный код, а дополнительно WAF.
Q: На офисные камеры нельзя поставить EDR. Что делать?
A: Вынести их в отдельный сегмент, разрешить подключение только к видеосерверу и следить за трафиком этого сегмента с помощью IDS.
\`\`\``,
  },
  'hardening-and-patching': {
    uz: `## Serverda nima ochiq turibdi?

Mustahkamlash taxmindan emas, roʻyxatdan boshlanadi. \`ss\` buyrugʻi ulanishni kutayotgan dasturlarni koʻrsatadi (natija qisqartirilgan):

\`\`\`bash
$ sudo ss -tlnp
State   Local Address:Port   Process
LISTEN  0.0.0.0:22           sshd
LISTEN  0.0.0.0:443          nginx
LISTEN  0.0.0.0:3306         mysqld
LISTEN  127.0.0.1:6379       redis-server
\`\`\`

- \`0.0.0.0\` - dastur hamma tarmoqdan ulanish qabul qiladi, \`127.0.0.1\` esa faqat shu serverning oʻzidan.
- 443 ochiq boʻlishi kerak, bu sayt.
- 3306 xato: baza faqat shu serverdagi ilovaga kerak. MySQL sozlamasida \`bind-address = 127.0.0.1\` yoziladi.
- 6379 joyida: Redis tashqaridan koʻrinmaydi.

Kerak boʻlmagan xizmatni butunlay toʻxtating: \`sudo systemctl disable --now cups\`. Bu yerda \`cups\` - chop etish xizmati, veb-serverga u kerak emas.

## SSH: oldin va keyin

\`/etc/ssh/sshd_config\` faylidagi uch satr parol terish hujumining maʼnosini yoʻqotadi:

| Sozlama | Oldin | Keyin | Natija |
|---|---|---|---|
| \`PermitRootLogin\` | \`yes\` | \`no\` | Har kim oʻz nomi bilan kiradi, logda koʻrinadi |
| \`PasswordAuthentication\` | \`yes\` | \`no\` | Faqat SSH kalit, parolni taxmin qilib boʻlmaydi |
| \`AllowGroups\` | yoʻq | \`ssh-users\` | Guruhga kirmagan hisob ulana olmaydi |

Avval \`sudo sshd -t\` bilan faylni tekshiring, keyin xizmatni qayta yuklang. Eski sessiyani yopmang: kalit bilan yangi oynadan kirib koʻring. Xato boʻlsa, oʻzingizni serverdan tashqarida qoldirmaysiz. Tayyor sozlamalar roʻyxati uchun **CIS Benchmarks** hujjatlari bor.

## Yamoqni bosqichma-bosqich tarqatish

\`\`\`stack
title: Yamoq hamma kompyuterga qanday yetadi
Sinov serveri | Avval nusxada | Login, hisobot va toʻlov ishlayaptimi? Qaytish rejasi ham shu yerda sinaladi.
Kichik guruh | Keyin 5-10 foiz kompyuter | Turli boʻlimdagi haqiqiy foydalanuvchilar sinovda koʻrinmagan muammoni topadi.
Hamma | Avtomatik, belgilangan vaqtda | Oʻrnatish va qayta yuklash oldindan eʼlon qilinadi. Faol ishlatilayotgan zaiflikda bosqichlar soatlarga qisqaradi.
Nazorat | Versiyani tekshirish | Yangi yadro faqat qayta yuklashdan keyin ishlaydi. Oʻrnatildi degani himoyalandi degani emas.
\`\`\`

> **Haqiqiy voqea.** Microsoft SMB zaifligi uchun MS17-010 yamogʻini 2017-yil 14-martda chiqardi. WannaCry 12-mayda, 59 kun oʻtib tarqaldi va yamoq oʻrnatilmagan kompyuterlarni shifrladi. Britaniyada shifoxonalar qabul va operatsiyalarni bekor qilishga majbur boʻldi.

## Eslab qoling va oʻzingizni tekshiring

- Har bir ochiq port uchun egasi va sababi maʼlum boʻlsin.
- SSH: kalit bor, parol va root yoʻq.
- Yamoq chiqqan kun hujumchi uchun ham maʼlum boʻladi: u yamoqni oʻrganib, zaiflikni topadi.

\`\`\`check
Q: Yadro yamogʻi bir hafta oldin oʻrnatilgan, server esa 200 kundan beri oʻchmagan. U himoyalanganmi?
A: Yoʻq, agar jonli yamoqlash ishlatilmasa, xotirada hali eski yadro ishlayapti. Qayta yuklash va uname -r bilan tekshirish kerak.
Q: Eski tibbiy uskunaga yamoq chiqmaydi, lekin uni almashtirib boʻlmaydi. Nima qilasiz?
A: Alohida segmentga joylayman, faqat zarur manzil va portni ochaman va uning trafigini kuzataman. Bu xavfni yoʻqotmaydi, lekin kamaytiradi.
\`\`\``,
    ru: `## Что открыто на сервере?

Укрепление начинается не с догадок, а со списка. Команда \`ss\` показывает программы, которые ждут подключений (вывод сокращён):

\`\`\`bash
$ sudo ss -tlnp
State   Local Address:Port   Process
LISTEN  0.0.0.0:22           sshd
LISTEN  0.0.0.0:443          nginx
LISTEN  0.0.0.0:3306         mysqld
LISTEN  127.0.0.1:6379       redis-server
\`\`\`

- \`0.0.0.0\` - программа принимает подключения из любой сети, \`127.0.0.1\` - только с самого сервера.
- 443 должен быть открыт, это сайт.
- 3306 - ошибка: база нужна только приложению на этом же сервере. В настройках MySQL пишут \`bind-address = 127.0.0.1\`.
- 6379 в порядке: снаружи Redis не виден.

Ненужную службу остановите совсем: \`sudo systemctl disable --now cups\`. Здесь \`cups\` - служба печати, веб-серверу она ни к чему.

## SSH: до и после

Три строки в файле \`/etc/ssh/sshd_config\` лишают подбор паролей смысла:

| Настройка | До | После | Что меняется |
|---|---|---|---|
| \`PermitRootLogin\` | \`yes\` | \`no\` | Каждый входит под своим именем, это видно в логе |
| \`PasswordAuthentication\` | \`yes\` | \`no\` | Только SSH-ключ, пароль подобрать нельзя |
| \`AllowGroups\` | нет | \`ssh-users\` | Учётка вне группы не подключится |

Сначала проверьте файл командой \`sudo sshd -t\`, затем перезагрузите службу. Старый сеанс не закрывайте: войдите по ключу из нового окна. Если где-то ошибка, вы не останетесь за дверью. Готовые списки настроек есть в документах **CIS Benchmarks**.

## Патч раскатывают по этапам

\`\`\`stack
title: Как патч доходит до всех компьютеров
Тестовый сервер | Сначала на копии | Работают ли вход, отчёты и оплата? Здесь же проверяют план отката.
Небольшая группа | Затем 5-10 процентов компьютеров | Реальные пользователи из разных отделов найдут то, чего не показал тест.
Все | Автоматически, в назначенное время | Об установке и перезагрузке предупреждают заранее. Если уязвимость уже используют, этапы сжимают до часов.
Контроль | Проверка версии | Новое ядро начинает работать только после перезагрузки. Установлено ещё не значит защищено.
\`\`\`

> **Реальный случай.** Microsoft выпустила патч MS17-010 для уязвимости в SMB 14 марта 2017 года. WannaCry начал распространяться 12 мая, через 59 дней, и зашифровал компьютеры, где патча не было. В Великобритании больницам пришлось отменять приёмы и операции.

## Запомните и проверьте себя

- У каждого открытого порта должны быть владелец и причина.
- SSH: ключ есть, пароля и root нет.
- В день выхода патча о проблеме узнаёт и атакующий: он изучает патч и находит уязвимость.

\`\`\`check
Q: Патч ядра поставили неделю назад, а сервер не перезагружали 200 дней. Он защищён?
A: Нет, если не используется live patching: в памяти всё ещё работает старое ядро. Нужно перезагрузить сервер и проверить версию через uname -r.
Q: Для старого медицинского аппарата патчей нет, а заменить его нельзя. Что делать?
A: Вынести в отдельный сегмент, открыть только нужные адреса и порты и следить за его трафиком. Риск не исчезнет, но станет меньше.
\`\`\``,
  },
  'incident-response': {
    uz: `## Har bosqichdan qoʻlda nima qoladi

Bosqichlar nomini yodlash oson. Muhimi, har biri aniq natija beradi. Natija yoʻq boʻlsa, keyingisiga oʻtishga erta.

\`\`\`stack
title: Bosqich va uning natijasi
Tayyorgarlik | Telefonlar roʻyxati va reja | Kim qaror qiladi, kim server bilan ishlaydi, kim mijozlarga yozadi. Reja qogʻozda ham turadi, chunki tarmoq ishlamasligi mumkin.
Aniqlash | Tasdiqlangan fakt va koʻlam | Qaysi server, qaysi hisob, qachondan beri. Taxmin va fakt alohida yoziladi.
Cheklash | Hujum boshqa tarqalmaydi | Server ajratiladi, hisob yopiladi. Xizmat vaqtincha toʻxtashi mumkin.
Yoʻq qilish | Kirish yoʻli yopilgan | Faqat virus emas, u kirgan zaiflik, qoʻshilgan hisob va yashirin vazifalar ham olib tashlanadi.
Tiklash | Toza nusxadan ishlayotgan tizim | Nusxa hujumdan oldingi sanadan olinadi. Birinchi haftalar kuchaytirilgan kuzatuv boʻladi.
Saboq | Egasi va muddati bor vazifalar | Maqsad aybdorni topish emas, xuddi shu xatoni takrorlanmaydigan qilish.
\`\`\`

## Birinchi soat: namunaviy jurnal

Misol: SIEM \`web01\` serveriga shubhali kirish haqida xabar berdi. Jamoa har bir harakatni vaqti bilan yozadi.

| Vaqt | Harakat | Nega |
|---|---|---|
| 02:20 | Signal tasdiqlandi, rahbar tayinlandi | Qarorni bitta odam qabul qiladi |
| 02:30 | \`web01\` tarmoqdan ajratildi, lekin **oʻchirilmadi** | Xotiradagi jarayon va kalitlar saqlanadi |
| 02:45 | Avval RAM, keyin disk nusxasi olindi | Tez yoʻqoladigan dalil birinchi olinadi |
| 03:05 | \`postgres\` hisobi yopildi, kalitlar almashtirildi | Hujumchi boshqa serverga kira olmaydi |
| 03:20 | Hujumchi IPsi hamma logdan qidirildi | Bitta server buzilganmi yoki beshtami |

Disk nusxasi olingan zahoti uning hashi hisoblanadi:

\`\`\`bash
$ sha256sum web01-disk.img
9f2c...e41a  web01-disk.img
\`\`\`

Bu qiymat jurnalga yoziladi. Hash keyin ham bir xil chiqsa, dalil oʻzgarmagan.

## Sarosimada qilinadigan xatolar

- Serverni qayta yuklash: RAMdagi dalil butunlay yoʻqoladi.
- Buzilgan pochta yoki chatda reja muhokama qilish: hujumchi oʻqib turgan boʻlishi mumkin. Oldindan boshqa aloqa kanali tanlang.
- Koʻlamni bilmay bitta hisobni yopish: hujumchi sezadi va boshqa yoʻlga oʻtadi.

> **Haqiqiy voqea.** 2017-yil 27-iyunda NotPetya Maersk kompaniyasini falaj qildi. Domen kontrollerlarining deyarli hammasi yoʻq boʻldi. Bittasi Ganada svet oʻchgani uchun tarmoqdan uzilgan edi va omon qoldi. Tiklash oʻsha nusxadan boshlandi: oʻn kunda 4000 server va 45 000 kompyuter qayta oʻrnatildi. Xulosa: oflayn nusxa omadga emas, rejaga bogʻliq boʻlsin.

## Eslab qoling va oʻzingizni tekshiring

- Ajrating, lekin oʻchirmang. Avval RAM, keyin disk.
- Har bir harakat jurnalga vaqti bilan yoziladi.
- Tiklashdan oldin kirish yoʻli yopilgan boʻlsin.

\`\`\`check
Q: Server zaxiradan tiklandi, ertasiga u yana buzildi. Nima oʻtkazib yuborilgan?
A: Yoʻq qilish bosqichi. Kirish yoʻli (zaiflik yoki oʻgʻirlangan parol) ochiq qolgan yoki zararli dastur zaxiraning oʻzida bor edi.
Q: Noutbukda fayllar hozir shifrlanyapti. RAM nusxasini kutish kerakmi?
A: Yoʻq, avval tarmoqdan uzing. Shifrlash davom etsa, oʻchirish ham toʻgʻri qaror boʻlishi mumkin: qolgan fayllar RAMdagi dalildan qimmatroq. Sababini jurnalga yozing.
\`\`\``,
    ru: `## Что остаётся после каждого этапа

Запомнить названия этапов легко. Важнее, что каждый даёт конкретный результат. Если его нет, переходить дальше рано.

\`\`\`stack
title: Этап и его результат
Подготовка | Список телефонов и план | Кто принимает решения, кто работает с серверами, кто пишет клиентам. План есть и на бумаге: сеть может не работать.
Обнаружение | Подтверждённый факт и масштаб | Какой сервер, какая учётная запись, с какого времени. Факты и догадки записывают отдельно.
Сдерживание | Атака больше не расползается | Сервер изолируют, учётку закрывают. Сервис может временно остановиться.
Устранение | Путь входа закрыт | Убирают не только вирус, но и уязвимость, через которую он вошёл, чужие учётки и скрытые задания.
Восстановление | Система работает из чистой копии | Копию берут с даты до атаки. Первые недели за системой следят внимательнее обычного.
Выводы | Задачи с владельцем и сроком | Цель - не найти виноватого, а сделать так, чтобы ошибка не повторилась.
\`\`\`

## Первый час: пример журнала

Пример: SIEM сообщила о подозрительном входе на сервер \`web01\`. Команда записывает каждое действие со временем.

| Время | Действие | Зачем |
|---|---|---|
| 02:20 | Сигнал подтверждён, назначен руководитель | Решения принимает один человек |
| 02:30 | \`web01\` изолирован от сети, но **не выключен** | Сохраняются процессы и ключи в памяти |
| 02:45 | Снята копия RAM, затем диска | Первым берут то, что исчезает быстрее |
| 03:05 | Учётка \`postgres\` закрыта, ключи заменены | Атакующий не войдёт на другие серверы |
| 03:20 | IP атакующего ищут во всех логах | Взломан один сервер или пять |

Как только копия диска готова, считают её хеш:

\`\`\`bash
$ sha256sum web01-disk.img
9f2c...e41a  web01-disk.img
\`\`\`

Это значение заносят в журнал. Если хеш и позже совпадёт, доказательство не менялось.

## Ошибки, которые делают в панике

- Перезагрузить сервер: доказательства в RAM исчезнут навсегда.
- Обсуждать план во взломанной почте или чате: атакующий может читать. Запасной канал связи выберите заранее.
- Закрыть одну учётку, не зная масштаба: атакующий заметит и перейдёт на другой путь.

> **Реальный случай.** 27 июня 2017 года NotPetya парализовал компанию Maersk. Погибли почти все контроллеры домена. Один уцелел в Гане: там отключили электричество, и он был вне сети. С этой копии началось восстановление: за десять дней заново установили 4000 серверов и 45 000 компьютеров. Вывод: офлайн-копия должна быть частью плана, а не удачей.

## Запомните и проверьте себя

- Изолируйте, но не выключайте. Сначала RAM, потом диск.
- Каждое действие записывается в журнал со временем.
- До восстановления путь входа должен быть закрыт.

\`\`\`check
Q: Сервер восстановили из копии, а на следующий день его снова взломали. Что пропустили?
A: Этап устранения. Путь входа (уязвимость или украденный пароль) остался открытым, либо вредоносная программа была уже в самой копии.
Q: На ноутбуке прямо сейчас шифруются файлы. Ждать ли копию RAM?
A: Нет, сначала отключите его от сети. Если шифрование продолжается, выключение тоже может быть верным решением: уцелевшие файлы дороже данных в RAM. Причину запишите в журнал.
\`\`\``,
  },
  'vulnerability-management': {
    uz: `## Skaner hisobotini oʻqish

Har bir ommaga maʼlum zaiflik **CVE** raqamini oladi, masalan CVE-2021-44228. Uning jiddiyligi esa 0 dan 10 gacha boʻlgan **CVSS** bali bilan oʻlchanadi. Bal ortida qisqa yozuv turadi:

\`\`\`text
CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H   9.8 Critical
\`\`\`

| Qism | Maʼnosi |
|---|---|
| \`AV:N\` | Tarmoq orqali hujum qilsa boʻladi |
| \`AC:L\` | Maxsus sharoit kerak emas |
| \`PR:N\` | Hisob ham, parol ham kerak emas |
| \`UI:N\` | Foydalanuvchi hech narsani bosmaydi |
| \`S:U\` | Taʼsir shu dastur doirasida qoladi |
| \`C:H/I:H/A:H\` | Maxfiylik, yaxlitlik va mavjudlik toʻliq buziladi |

CVSS zaiflik **qanchalik yomon** ekanini aytadi, lekin undan hozir kimdir foydalanayotganini aytmaydi. Buning uchun ikkita ochiq manba bor: **CISA KEV** (haqiqiy hujumlarda ishlatilgan zaifliklar roʻyxati) va **EPSS** (yaqin 30 kunda ishlatilish ehtimoli).

## Navbat: 7.5 nega 9.8 dan oldin?

Misol: skaner toʻrtta muammo topdi. Muddatlar shartli, har bir tashkilot oʻzinikini belgilaydi.

| Navbat | Tizim | CVSS | Internetga ochiq | KEVda bor | Muddat |
|---|---|---|---|---|---|
| 1 | VPN shlyuz | 7.5 | ha | ha | 48 soat |
| 2 | Onlayn doʻkon | 8.8 | ha | yoʻq | 7 kun |
| 3 | Yopiq sinov serveri | 9.8 | yoʻq | yoʻq | 30 kun |
| 4 | Ichki wiki | 5.4 | yoʻq | yoʻq | keyingi reja |

VPN shlyuz birinchi: u hammaga koʻrinadi va bu zaiflikdan hozir foydalanishyapti. Sinov serverining bali balandroq, lekin unga tashqaridan yoʻl yoʻq va ichida muhim maʼlumot saqlanmaydi.

## Topilmadan yopilgan vazifagacha

\`\`\`flow
title: Bitta zaiflikning hayoti
actors: Skaner, Xavfsizlik, Tizim egasi, VPN shlyuz
1->4: Versiyangiz qaysi? | Skaner versiyani maʼlum zaifliklar roʻyxati bilan solishtiradi.
1->2: CVE topildi, CVSS 7.5 | Bu hali vazifa emas, faqat topilma.
2->3: Vazifa: 48 soat, sababi KEV | Egasi va muddati boʻlmagan topilma yopilmaydi.
3->4: Yamoq oʻrnatildi | Yamoq hali chiqmagan boʻlsa, zaif funksiya oʻchiriladi yoki kirish cheklanadi.
3->2: Tayyor | Bu soʻz hali isbot emas.
1=>4: Qayta skan | Skaner yangi versiyani koʻradi.
1=>2: Topilma yopildi | Endi vazifani yopish mumkin.
\`\`\`

> **Haqiqiy voqea.** 2021-yil dekabrda Log4Shell (CVE-2021-44228, CVSS 10.0) eʼlon qilindi. Zaif Log4j kutubxonasi minglab Java dasturlari ichida yashiringan edi. Koʻp jamoalar avval yamashga emas, u bizda qayerda bor degan savolga vaqt sarfladi.

Shuning uchun serverlar, dasturlar va ularning ichidagi kutubxonalar roʻyxati (**SBOM**) oldindan tayyor boʻlsin.

## Eslab qoling va oʻzingizni tekshiring

- CVSS - jiddiylik, KEV - haqiqiy hujum, EPSS - ehtimol.
- Nimangiz borligini bilmasangiz, uni yamay olmaysiz.
- Xavf vaqtincha qabul qilinsa, kim va qachongacha qabul qilgani yoziladi.

\`\`\`check
Q: Skaner zaiflikni topdi, lekin yamoq hali chiqmagan. Kutish kerakmi?
A: Yoʻq. Zaif funksiyani oʻchiring, kirishni kerakli manzillar bilan cheklang, WAF yoki IPS qoidasini qoʻshing va loglarni kuzating. Yamoq chiqqach, uni oʻrnating.
Q: Rahbar hisobotda 9 dan past hamma narsani oʻchirib tashlashni soʻradi. Nima xavf bor?
A: Koʻp hujumlar bali pastroq, lekin internetga ochiq zaiflikdan foydalanadi. Yuqoridagi VPN shlyuz (7.5) bunday hisobotdan tushib qolardi.
\`\`\``,
    ru: `## Читаем отчёт сканера

Каждая публично известная уязвимость получает номер **CVE**, например CVE-2021-44228. Её серьёзность измеряют баллом **CVSS** от 0 до 10. За баллом стоит короткая запись:

\`\`\`text
CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H   9.8 Critical
\`\`\`

| Часть | Значение |
|---|---|
| \`AV:N\` | Атаковать можно по сети |
| \`AC:L\` | Особых условий не нужно |
| \`PR:N\` | Не нужны ни учётная запись, ни пароль |
| \`UI:N\` | Пользователю не надо ничего нажимать |
| \`S:U\` | Последствия остаются в пределах этой программы |
| \`C:H/I:H/A:H\` | Полностью страдают конфиденциальность, целостность и доступность |

CVSS говорит, **насколько уязвимость плоха**, но не говорит, пользуется ли ею кто-то сейчас. Для этого есть два открытых источника: **CISA KEV** (список уязвимостей, которые применяли в реальных атаках) и **EPSS** (вероятность использования в ближайшие 30 дней).

## Очередь: почему 7.5 раньше, чем 9.8?

Пример: сканер нашёл четыре проблемы. Сроки условные, каждая организация задаёт свои.

| Очередь | Система | CVSS | Видна из интернета | Есть в KEV | Срок |
|---|---|---|---|---|---|
| 1 | VPN-шлюз | 7.5 | да | да | 48 часов |
| 2 | Интернет-магазин | 8.8 | да | нет | 7 дней |
| 3 | Закрытый тестовый сервер | 9.8 | нет | нет | 30 дней |
| 4 | Внутренняя wiki | 5.4 | нет | нет | плановое обновление |

VPN-шлюз первый: он виден всем, и этой уязвимостью пользуются прямо сейчас. У тестового сервера балл выше, но снаружи к нему не попасть и важных данных на нём нет.

## От находки до закрытой задачи

\`\`\`flow
title: Жизнь одной уязвимости
actors: Сканер, Безопасность, Владелец системы, VPN-шлюз
1->4: Какая у вас версия? | Сканер сравнивает версию со списком известных уязвимостей.
1->2: Найдена CVE, CVSS 7.5 | Это ещё не задача, а только находка.
2->3: Задача: 48 часов, причина KEV | Находку без владельца и срока никто не закроет.
3->4: Патч установлен | Если патча ещё нет, отключают уязвимую функцию или ограничивают доступ.
3->2: Готово | Это слово ещё не доказательство.
1=>4: Повторный скан | Сканер видит новую версию.
1=>2: Находка закрыта | Теперь задачу можно закрыть.
\`\`\`

> **Реальный случай.** В декабре 2021 года объявили о Log4Shell (CVE-2021-44228, CVSS 10.0). Уязвимая библиотека Log4j пряталась внутри тысяч программ на Java. Многие команды сначала тратили время не на патчи, а на вопрос, где она у них вообще есть.

Поэтому список серверов, программ и библиотек внутри них (**SBOM**) должен быть готов заранее.

## Запомните и проверьте себя

- CVSS - серьёзность, KEV - реальные атаки, EPSS - вероятность.
- Нельзя закрыть уязвимость в том, о чём вы не знаете.
- Если риск временно приняли, записывают, кто это сделал и до какого срока.

\`\`\`check
Q: Сканер нашёл уязвимость, но патча ещё нет. Ждать?
A: Нет. Отключите уязвимую функцию, ограничьте доступ нужными адресами, добавьте правило WAF или IPS и следите за логами. Когда патч выйдет, установите его.
Q: Руководитель просит убрать из отчёта всё, что ниже 9 баллов. В чём риск?
A: Многие атаки используют уязвимости с баллом ниже, но открытые в интернет. VPN-шлюз из примера (7.5) просто выпал бы из отчёта.
\`\`\``,
  },
};
