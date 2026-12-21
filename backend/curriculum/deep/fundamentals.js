/** In-depth lesson text for the fundamentals domain. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'what-is-cybersecurity': {
    uz: `## Bitta kompyuter, besh qatlam

Himoya bitta baland devor emas. Har bir vosita qachondir xato qiladi, shuning uchun himoya ustma-ust quriladi. Bu yondashuv **qatlamli himoya** (*defense in depth*) deyiladi. Kichik firmadagi buxgalter kompyuterini olaylik va qatlamlarni birma-bir ochamiz.

\`\`\`stack
title: Buxgalter kompyuterini nima himoya qiladi
Odam | Shubhali xatni taniydigan xodim | Firibgarning xati birinchi navbatda odamga yetib keladi. Xodim uni tanisa va kimga aytishni bilsa, hujum shu yerda tugaydi.
Kirish | Parol va ikkinchi tasdiq | Parol oʻgʻirlangan boʻlsa ham, ikkinchi tasdiqsiz hisobga kirib boʻlmaydi.
Qurilma | Yangilangan tizim va antivirus | Maʼlum zaifliklar yopilgan, maʼlum zararli fayllar ishga tushmaydi.
Tarmoq | Firewall va ajratilgan boʻlimlar | Bitta kompyuter zararlansa ham, u yerdan server va kassaga yoʻl ochiq emas.
Maʼlumot | Shifrlash va zaxira nusxa | Oxirgi qatlam: oʻgʻirlangan disk oʻqilmaydi, yoʻqolgan fayl esa nusxadan qaytariladi.
\`\`\`

## Hujum jurnalda qanday koʻrinadi

Hujumni aniqlash uchun kimdir yoki biror dastur jurnalni (log) oʻqib turishi kerak. Mana Linux serveriga kirish jurnalidan uch satr (misol):

\`\`\`
Mar 14 02:11:07 web1 sshd[2114]: Failed password for root from 203.0.113.45 port 51122 ssh2
Mar 14 02:11:09 web1 sshd[2114]: Failed password for root from 203.0.113.45 port 51122 ssh2
Mar 14 02:16:40 web1 sshd[2390]: Accepted password for ali from 203.0.113.45 port 51544 ssh2
\`\`\`

- \`02:11\` - tun yarmi, ish vaqti emas.
- \`Failed password for root\` - kimdir administrator parolini taxmin qilyapti.
- \`Accepted password for ali\` - besh daqiqadan keyin **oʻsha manzildan** Ali nomi bilan kirishdi.

Dastlabki ikki satr kundalik hol: internetdagi har qanday serverni botlar tinmay sinaydi. Uchinchisi esa jiddiy hodisa. Alining hisobini darhol bloklash va u kirgandan keyin nima qilinganini tekshirish kerak.

## Signal bor edi, javob boʻlmadi

> **Haqiqiy voqea.** 2013-yil oxirida AQShdagi Target savdo tarmogʻidan 40 millionga yaqin bank kartasi maʼlumoti oʻgʻirlandi. Hujumchilar tarmoqqa sovitish tizimlariga xizmat koʻrsatadigan pudratchining login va paroli bilan kirgan. Himoya tizimi zararli dastur haqida ogohlantirgan, lekin unga oʻz vaqtida javob berilmagan.

Bundan ikki xulosa chiqadi. Birinchisi: hamkorning zaif paroli sizning ham muammoingiz. Ikkinchisi: ogohlantirishni oʻqiydigan odam boʻlmasa, eng qimmat tizim ham yordam bermaydi.

## Bugun oʻzingiz uchun qiling va tekshiring

| Vazifa | 10 daqiqalik qadam |
|---|---|
| Himoya | Pochta va Telegramda ikki bosqichli tasdiqni yoqing |
| Aniqlash | Telegramda Sozlamalar → Qurilmalar boʻlimini oching, notanish seansni yoping |
| Tiklash | Muhim rasm va hujjatlarni tashqi diskka koʻchiring |

\`\`\`check
Q: Jurnalda bitta manzildan 500 ta muvaffaqiyatsiz va bitta muvaffaqiyatli kirish bor. Qaysi satr muhimroq?
A: Muvaffaqiyatli kirish. 500 ta xato urinish hali zarar emas, lekin ulardan keyingi bitta muvaffaqiyat parol topilganini bildiradi.
Q: Firmada antivirus bor, ammo uning ogohlantirishlarini hech kim oʻqimaydi. Nima yetishmayapti?
A: Aniqlash va javob berish. Ogohlantirish uchun masʼul odam va aniq tartib kerak: kim koʻradi, kimga aytadi, nimani oʻchiradi.
\`\`\``,
    ru: `## Один компьютер, пять слоёв

Защита - это не одна высокая стена. Любое средство когда-нибудь ошибается, поэтому защиту строят слоями. Такой подход называют **эшелонированной защитой** (*defense in depth*). Возьмём компьютер бухгалтера в небольшой фирме и откроем слои по одному.

\`\`\`stack
title: Что защищает компьютер бухгалтера
Человек | Сотрудник, который узнаёт подозрительное письмо | Письмо мошенника первым делом попадает к человеку. Если он его узнал и знает, кому сообщить, атака закончилась здесь.
Вход | Пароль и второе подтверждение | Даже с украденным паролем без второго подтверждения в аккаунт не войти.
Устройство | Обновлённая система и антивирус | Известные уязвимости закрыты, известные вредоносные файлы не запускаются.
Сеть | Файрвол и разделение на сегменты | Даже если один компьютер заражён, с него нет прямой дороги к серверу и кассе.
Данные | Шифрование и резервная копия | Последний слой: украденный диск не прочитать, а пропавший файл возвращают из копии.
\`\`\`

## Как атака выглядит в журнале

Чтобы обнаружить атаку, кто-то (или какая-то программа) должен читать журнал. Вот три строки из журнала входов на Linux-сервер (пример):

\`\`\`
Mar 14 02:11:07 web1 sshd[2114]: Failed password for root from 203.0.113.45 port 51122 ssh2
Mar 14 02:11:09 web1 sshd[2114]: Failed password for root from 203.0.113.45 port 51122 ssh2
Mar 14 02:16:40 web1 sshd[2390]: Accepted password for ali from 203.0.113.45 port 51544 ssh2
\`\`\`

- \`02:11\` - глубокая ночь, нерабочее время.
- \`Failed password for root\` - кто-то угадывает пароль администратора.
- \`Accepted password for ali\` - через пять минут **с того же адреса** вошли под именем Али.

Первые две строки - обычный фон: боты круглосуточно проверяют любой сервер в интернете. А третья - уже инцидент. Аккаунт Али нужно сразу заблокировать и выяснить, что делали после входа.

## Сигнал был, реакции не было

> **Реальный случай.** В конце 2013 года у американской торговой сети Target украли данные около 40 миллионов банковских карт. В сеть вошли с логином и паролем подрядчика, который обслуживал холодильные системы. Система защиты предупредила о вредоносной программе, но вовремя на это не отреагировали.

Отсюда два вывода. Первый: слабый пароль партнёра - это и ваша проблема. Второй: если предупреждения никто не читает, не поможет даже самая дорогая система.

## Сделайте сегодня и проверьте себя

| Задача | Шаг на 10 минут |
|---|---|
| Защита | Включите двухэтапное подтверждение в почте и Telegram |
| Обнаружение | Откройте в Telegram Настройки → Устройства и завершите незнакомые сеансы |
| Восстановление | Скопируйте важные фото и документы на внешний диск |

\`\`\`check
Q: В журнале 500 неудачных входов и один удачный, все с одного адреса. Какая строка важнее?
A: Удачный вход. Сами по себе 500 ошибок ещё не ущерб, но успех после них означает, что пароль подобрали.
Q: В фирме есть антивирус, но его предупреждения никто не читает. Чего не хватает?
A: Обнаружения и реагирования. Нужен ответственный человек и понятный порядок: кто смотрит, кому сообщает, что отключает.
\`\`\``,
  },
  'cia-triad': {
    uz: `## Bitta poliklinika, uch xil falokat

Bemorlar bazasini tasavvur qiling. Unga uch xil zarar yetishi mumkin, va har biriga qarshi vosita ham boshqa.

\`\`\`stack
title: Poliklinika bazasi uchta savol ostida
Maxfiylik (C) | Tahlil natijasini faqat bemor va shifokor koʻradi | Buzilsa: baza begona qoʻlga tushadi. Himoya: kirish huquqlari, shifrlash, MFA.
Butunlik (I) | Qon guruhi yozuvi bilinmasdan oʻzgarib qolmaydi | Buzilsa: shifokor notoʻgʻri maʼlumotga qarab davolaydi. Himoya: hash, raqamli imzo, oʻzgarishlar jurnali.
Mavjudlik (A) | Navbatchi shifokor kartani hozir ocha oladi | Buzilsa: server oʻchiq, qabul toʻxtaydi. Himoya: zaxira server, backup, DDoS filtri.
\`\`\`

Bitta hodisa bir nechta ustunni birdan buzishi mumkin. Masalan, ransomware fayllarni shifrlab qoʻyadi (A) va koʻpincha oldin ularni oʻgʻirlaydi ham (C).

## Butunlikni qoʻlda tekshiring

**Hash** - faylning qisqa izi. Faylda bitta belgi oʻzgarsa, iz butunlay boshqa chiqadi. Bu yerda birinchi va ikkinchi tekshiruv orasida kimdir \`1\` ni \`9\` ga almashtirgan:

\`\`\`bash
$ cat tolov.txt
summa=100000
$ shasum -a 256 tolov.txt
041e23b0420ccc4f6c694c9ff9086f8184af9cfdc1b19abbeae0fe987186ede2  tolov.txt

$ cat tolov.txt
summa=900000
$ shasum -a 256 tolov.txt
7b6032639bce8234ad2489257d68cf3329a1ad8851d31d7b05e7457da91c5a24  tolov.txt
\`\`\`

Fayl hajmi oʻzgarmagan (13 bayt), nomi ham oʻsha. Lekin hash oʻzgarishni darhol fosh qiladi. Linuxda shu buyruq \`sha256sum\` deb ataladi. Eʼtibor bering: hash faylni yashirmaydi, u faqat oʻzgarishni koʻrsatadi.

## Uch ustun, uch haqiqiy voqea

| Ustun | Voqea | Nima boʻldi |
|---|---|---|
| C | Equifax, 2017 | 147 millionga yaqin odamning shaxsiy maʼlumoti oʻgʻirlandi |
| I | Stuxnet, 2010-yilda topilgan | Zavod sentrifugalari tezligini oʻzgartirdi, operatorga esa normal koʻrsatkichlarni koʻrsatib turdi |
| A | WannaCry, 2017 | Britaniya shifoxonalarida kompyuterlar ishlamay, qabullar bekor qilindi |

Ustunlar bir-biriga xalaqit ham beradi. Har bir faylga alohida parol qoʻysangiz, maxfiylik oshadi, lekin shoshilinch paytda shifokor kartani ocholmaydi. Shuning uchun avval tizim uchun qaysi ustun muhimroq ekani aniqlanadi: bank oʻtkazmasida butunlik, tez yordam raqamida mavjudlik birinchi oʻrinda.

## Oʻzingizni tekshiring

- Hodisani eshitganda uch savol bering: kim koʻrdi, nima oʻzgardi, nima ishlamay qoldi?
- Shifrlash maxfiylikka xizmat qiladi. U oʻchirilgan faylni qaytarmaydi.
- Backup mavjudlikni tiklaydi, lekin oʻgʻirlangan maʼlumotni yana maxfiy qilmaydi.

\`\`\`check
Q: Oʻquvchi elektron jurnalda bahosini 3 dan 5 ga oʻzgartirdi. Qaysi ustun buzildi va buni nima fosh qiladi?
A: Butunlik. Kim va qachon oʻzgartirganini yozib boradigan jurnal yoki eski nusxa bilan solishtirish fosh qiladi.
Q: Sayt 3 ta xato paroldan keyin hisobni bir kunga bloklaydi. Bu qoidaning yomon tomoni nima?
A: Begona odam ataylab xato parol kiritib, egasini hisobsiz qoldirishi mumkin. Maxfiylik himoyasi mavjudlikka zarar yetkazadi, shuning uchun odatda qisqa kechikish qoʻyiladi.
\`\`\``,
    ru: `## Одна поликлиника, три разные беды

Представьте базу пациентов. Навредить ей можно тремя способами, и средство от каждого своё.

\`\`\`stack
title: База поликлиники под тремя вопросами
Конфиденциальность (C) | Результат анализа видят только пациент и врач | Если нарушить: база попадёт к чужим. Защита: права доступа, шифрование, MFA.
Целостность (I) | Запись о группе крови не изменится незаметно | Если нарушить: врач лечит по неверным данным. Защита: хеш, цифровая подпись, журнал изменений.
Доступность (A) | Дежурный врач может открыть карту прямо сейчас | Если нарушить: сервер лежит, приём остановлен. Защита: резервный сервер, бэкап, фильтр от DDoS.
\`\`\`

Один инцидент может задеть сразу несколько столпов. Например, программа-вымогатель шифрует файлы (A), а перед этим часто ещё и крадёт их (C).

## Проверьте целостность руками

**Хеш** - короткий отпечаток файла. Если в файле изменится один символ, отпечаток станет совсем другим. Здесь между первой и второй проверкой кто-то заменил \`1\` на \`9\`:

\`\`\`bash
$ cat tolov.txt
summa=100000
$ shasum -a 256 tolov.txt
041e23b0420ccc4f6c694c9ff9086f8184af9cfdc1b19abbeae0fe987186ede2  tolov.txt

$ cat tolov.txt
summa=900000
$ shasum -a 256 tolov.txt
7b6032639bce8234ad2489257d68cf3329a1ad8851d31d7b05e7457da91c5a24  tolov.txt
\`\`\`

Размер файла прежний (13 байт), имя то же. Но хеш сразу выдаёт подмену. В Linux эта команда называется \`sha256sum\`. Обратите внимание: хеш ничего не скрывает, он только показывает, что файл изменился.

## Три столпа, три реальных случая

| Столп | Случай | Что произошло |
|---|---|---|
| C | Equifax, 2017 | Украдены персональные данные около 147 миллионов человек |
| I | Stuxnet, обнаружен в 2010 | Менял скорость центрифуг на заводе, а оператору показывал нормальные значения |
| A | WannaCry, 2017 | В больницах Великобритании не работали компьютеры, приёмы отменяли |

Столпы могут и мешать друг другу. Поставьте отдельный пароль на каждый файл - конфиденциальность вырастет, но в экстренной ситуации врач не откроет карту. Поэтому сначала решают, что для системы важнее: в банковском переводе - целостность, в номере скорой помощи - доступность.

## Проверьте себя

- Услышали об инциденте - задайте три вопроса: кто увидел, что изменилось, что перестало работать?
- Шифрование отвечает за конфиденциальность. Удалённый файл оно не вернёт.
- Бэкап возвращает доступность, но украденные данные снова секретными не сделает.

\`\`\`check
Q: Ученик исправил в электронном журнале свою тройку на пятёрку. Что нарушено и что его выдаст?
A: Целостность. Выдаст журнал изменений, где записано, кто и когда правил оценку, или сравнение со старой копией.
Q: После 3 неверных паролей сайт блокирует аккаунт на сутки. Чем плохо это правило?
A: Посторонний может нарочно вводить неверный пароль и оставить владельца без аккаунта. Защита конфиденциальности бьёт по доступности, поэтому обычно ставят короткую задержку.
\`\`\``,
  },
  'threats-and-risks': {
    uz: `## Riskni qanday baholashadi

Hamma kamchilikni birdan tuzatib boʻlmaydi, shuning uchun navbat kerak. Eng oddiy usul: **ehtimollik × zarar**, har biri 1 dan 5 gacha. Kichik onlayn-doʻkon misoli:

| Holat | Ehtimollik | Zarar | Risk |
|---|---|---|---|
| Admin paroli \`admin123\` | 5 | 5 | **25** |
| Sayt moduli bir yildan beri yangilanmagan | 4 | 4 | **16** |
| Diski shifrlangan noutbuk yoʻqolishi | 2 | 2 | **4** |

Avval 25 ballik satr tuzatiladi. Bu aniq oʻlchov emas, navbat belgilash usuli. Har bir risk uchun toʻrtta javob bor: **kamaytirish** (yangilash), **voz kechish** (keraksiz serverni oʻchirish), **oʻtkazish** (sugʻurta) yoki ongli ravishda **qabul qilish**. Choradan keyin qoladigan qismi **qoldiq risk** deyiladi.

## Zaiflik topilgandan keyingi poyga

\`\`\`flow
title: Yangilanish chiqqan kuni nima boshlanadi
actors: Tadqiqotchi, Dastur egasi, Hujumchi, Sizning server
1=>2: Zaiflik haqida yopiq xabar | Halol tadqiqotchi avval dastur egasiga yozadi va tuzatish uchun vaqt beradi.
2->4: Yangilanish chiqdi | Zaiflik CVE raqami bilan eʼlon qilinadi. Endi u haqda hamma biladi.
2->3: Yamoqni hujumchi ham koʻradi | Eski va yangi versiyani solishtirib, aynan nima tuzatilganini topish mumkin.
3x>4: Eski versiyalarni qidirish | Botlar internetni skanerlab, yangilanmagan serverlarni yigʻadi. Baʼzan bunga bir necha soat yetadi.
4=>4: Yangilanish oʻrnatildi | Hujum endi ishlamaydi. Kim oldin ulgursa, oʻsha yutadi.
\`\`\`

## CVE yozuvini oʻqish

**CVE** - ommaga maʼlum zaiflikning raqami, **CVSS** - uning ogʻirlik bahosi (0 dan 10 gacha). Mana mashhur Log4Shell zaifligi:

\`\`\`
CVE-2021-44228 (Log4Shell)
Product: Apache Log4j 2, versions 2.0-beta9 to 2.14.1
CVSS:    10.0 Critical
Vector:  CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H
\`\`\`

- \`AV:N\` - hujum masofadan, tarmoq orqali qilinadi.
- \`AC:L\` - maxsus sharoit kerak emas.
- \`PR:N\` va \`UI:N\` - na hisob, na kimningdir biror narsani bosishi kerak.
- \`S:C\` - zarar bitta dasturdan tashqariga ham chiqadi.
- \`C:H/I:H/A:H\` - CIA ning uchala ustuniga taʼsir yuqori.

Muhim farq: CVSS zaiflikning ogʻirligini bildiradi, **sizning riskingizni emas**. Firmada Log4j umuman ishlatilmasa, 10 ball ham u yer uchun xavf tugʻdirmaydi.

## Kechikkan yangilanishning narxi

> **Haqiqiy voqea.** 2017-yil martda Apache Struts dasturi uchun yangilanish chiqdi (CVE-2017-5638). Kredit byurosi Equifax uni bitta saytida oʻrnatmay qoldirdi. May oyida hujumchilar aynan shu joydan kirdi va 147 millionga yaqin odamning maʼlumotini olib chiqdi. Tuzatish ikki oydan beri tayyor turgan edi.

Amaliy xulosa: nima ishlatayotganingiz roʻyxatini tuzing. Roʻyxatda yoʻq narsani hech kim yangilamaydi.

\`\`\`check
Q: Skaner ikkita zaiflik topdi: 9.8 ball internetga chiqmagan sinov serverida, 7.5 ball mijozlar saytida. Qaysi birini avval yopasiz?
A: Odatda mijozlar saytini. Unga hamma yeta oladi va zarar kattaroq, demak risk yuqori. CVSS balli faqat bitta omil.
Q: Yangilanish chiqqaniga bir oy boʻldi, siz uni oʻrnatmadingiz. Nega xavf kamaymay, ortdi?
A: Bu vaqt ichida yamoq oʻrganilgan, tayyor hujum vositalari tarqalgan va botlar eski versiyalarni qidiryapti.
\`\`\``,
    ru: `## Как оценивают риск

Исправить всё сразу невозможно, значит, нужна очередь. Самый простой способ: **вероятность × ущерб**, каждый показатель от 1 до 5. Пример для небольшого интернет-магазина:

| Ситуация | Вероятность | Ущерб | Риск |
|---|---|---|---|
| Пароль администратора \`admin123\` | 5 | 5 | **25** |
| Модуль сайта не обновляли год | 4 | 4 | **16** |
| Потеря ноутбука с зашифрованным диском | 2 | 2 | **4** |

Начинают со строки на 25 баллов. Это не точное измерение, а способ расставить приоритеты. На каждый риск есть четыре ответа: **снизить** (обновить), **избежать** (выключить ненужный сервер), **передать** (страховка) или осознанно **принять**. То, что осталось после принятых мер, называют **остаточным риском**.

## Гонка после находки

\`\`\`flow
title: Что начинается в день выхода обновления
actors: Исследователь, Автор программы, Злоумышленник, Ваш сервер
1=>2: Закрытое сообщение об уязвимости | Честный исследователь сначала пишет автору программы и даёт время на исправление.
2->4: Вышло обновление | Уязвимость публикуют под номером CVE. Теперь о ней знают все.
2->3: Патч видит и злоумышленник | Сравнив старую и новую версии, можно понять, что именно исправили.
3x>4: Поиск старых версий | Боты сканируют интернет и собирают необновлённые серверы. Иногда на это хватает нескольких часов.
4=>4: Обновление установлено | Атака больше не работает. Выигрывает тот, кто успел первым.
\`\`\`

## Как читать запись CVE

**CVE** - это номер публично известной уязвимости, а **CVSS** - оценка её тяжести (от 0 до 10). Вот знаменитая Log4Shell:

\`\`\`
CVE-2021-44228 (Log4Shell)
Product: Apache Log4j 2, versions 2.0-beta9 to 2.14.1
CVSS:    10.0 Critical
Vector:  CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H
\`\`\`

- \`AV:N\` - атакуют удалённо, по сети.
- \`AC:L\` - особые условия не нужны.
- \`PR:N\` и \`UI:N\` - не нужны ни учётная запись, ни чьё-то нажатие.
- \`S:C\` - ущерб выходит за пределы одной программы.
- \`C:H/I:H/A:H\` - сильно страдают все три столпа CIA.

Важное различие: CVSS говорит о тяжести уязвимости, а **не о вашем риске**. Если в фирме Log4j вообще не используют, то и 10 баллов ей не угрожают.

## Цена опоздавшего обновления

> **Реальный случай.** В марте 2017 года вышло обновление для Apache Struts (CVE-2017-5638). Кредитное бюро Equifax не установило его на одном из своих сайтов. В мае злоумышленники вошли именно через него и вынесли данные около 147 миллионов человек. Исправление к тому времени было готово уже два месяца.

Практический вывод: составьте список всего, чем пользуетесь. То, чего нет в списке, никто не обновит.

\`\`\`check
Q: Сканер нашёл две уязвимости: 9.8 балла на тестовом сервере без выхода в интернет и 7.5 на сайте для клиентов. С какой начнёте?
A: Обычно с сайта для клиентов. До него может дотянуться кто угодно, и ущерб больше, значит, риск выше. Балл CVSS - только один из факторов.
Q: Обновление вышло месяц назад, но вы его не поставили. Почему опасность не уменьшилась, а выросла?
A: За это время патч изучили, появились готовые инструменты для атаки, и боты уже ищут старые версии.
\`\`\``,
  },
  'malware-basics': {
    uz: `## Ransomware hujumining vaqt chizigʻi

Fayllarning shifrlanishi hujumning boshi emas, oxiri. Shu paytgacha hujumchi tarmoqda kunlab yurgan boʻlishi mumkin. Quyidagi misolda kunlar shartli, lekin tartib odatda shunday.

\`\`\`flow
title: Bitta xatdan shifrlangan servergacha
actors: Hujumchi, Xodim, Kompyuter, Fayl serveri, Oflayn nusxa
1x>2: 1-kun: hisob-faktura arxivi | Xat hamkor nomidan keladi. Arxiv ichida hujjat emas, dastur bor.
2->3: Faylni ochdi | Ekranda hech narsa boʻlmagandek koʻrinadi, aslida zararli dastur ishga tushdi.
3x>1: Tashqi serverga ulanish | Dastur buyruq kutadi. Notanish manzilga muntazam ulanish hujumni aniqlash uchun birinchi imkoniyat.
1x>4: 2-6-kun: hujjatlarni koʻchirish | Hujumchi parollarni yigʻadi, serverga oʻtadi va fayllarni oʻziga nusxalaydi.
1x>4: 7-kun: shifrlash | Avval tarmoqdagi zaxira nusxalar oʻchiriladi, keyin hamma fayl shifrlanadi. Koʻpincha bu tunda yoki dam olish kuni boʻladi.
5=>4: Oflayn nusxadan tiklash | Tarmoqqa ulanmagan nusxaga hujumchi yeta olmadi. Firma pul toʻlamasdan ishini davom ettiradi.
\`\`\`

## Belgilar va birinchi daqiqalar

\`\`\`
$ ls hujjatlar/
byudjet.xlsx.locked
shartnoma.docx.locked
README_TO_RESTORE.txt
\`\`\`

Fayl nomlariga notanish kengaytma qoʻshilgan, yonida esa toʻlov talabi yozilgan matn fayli bor. Ekranda shuni koʻrsangiz, tartib bilan harakat qiling:

1. Tarmoqdan uzing: kabelni chiqaring, Wi-Fi ni oʻchiring.
2. Imkon boʻlsa, kompyuterning oʻzini oʻchirmang. Xotirada tergov uchun kerakli izlar qoladi.
3. Ekranni telefonda suratga oling va IT boʻlimga qoʻngʻiroq qiling.
4. Zaxira diskni bu kompyuterga **ulamang**, aks holda u ham shifrlanadi.

## Bir yilda ikki epidemiya

| | WannaCry | NotPetya |
|---|---|---|
| Sana | 2017-yil 12-may | 2017-yil 27-iyun |
| Qanday kirdi | Windowsdagi SMB zaifligi orqali | Ukrainadagi M.E.Doc buxgalteriya dasturining yangilanishi orqali |
| Kim zarar koʻrdi | 150 ga yaqin mamlakat, jumladan Britaniya shifoxonalari | Maersk va boshqa yirik kompaniyalar |
| Saboq | Yangilanish martda chiqqan edi, koʻpchilik oʻrnatmagan | Toʻlash befoyda edi: fayllarni qaytarib boʻlmasdi |

Ikkalasi ham oʻzi tarqaladigan qurt **va** fayl shifrlovchi edi. Hayotda turlar aralashib ketadi, jadvaldagi kabi toza ajralmaydi.

## Telefon ham nishonda

Telegramda «toʻy taklifnomasi» yoki «bu rasmda sizmisiz?» degan xabar bilan \`.apk\` fayl keladi. Rasm hech qachon APK boʻlmaydi: bu Android dasturi. U SMS oʻqishga ruxsat soʻraydi va bank kodlarini firibgarga uzatadi. Dasturlarni faqat Google Play yoki App Store orqali oʻrnating va kutilmagan faylni yuborgan tanishingizga qoʻngʻiroq qilib soʻrang: uning hisobi oʻgʻirlangan boʻlishi mumkin.

## Zararli dasturni ichidan koʻring

Kirish, ishga tushish, oʻrnashib qolish va zarar: har bosqich sxemada jonlanadi. Keyin turlarini xatti-harakatidan tanib oling.

\`\`\`lab
malware
\`\`\`

\`\`\`check
Q: Fayllar shifrlandi, zaxira nusxa esa doim serverga ulangan diskda edi. Nega u yordam bermasligi mumkin?
A: Hujumchi ulangan diskni ham koʻradi va uni birinchi boʻlib oʻchiradi yoki shifrlaydi. Kamida bitta nusxa uzib qoʻyilgan boʻlishi kerak.
Q: Tizimni backupdan tikladingiz, lekin hujumchi qanday kirganini aniqlamadingiz. Nima boʻlishi mumkin?
A: U oʻsha yoʻl yoki oʻgʻirlangan parol bilan yana kiradi. Avval kirish yoʻli yopiladi va parollar almashtiriladi.
\`\`\`
`,
    ru: `## Хронология атаки вымогателя

Шифрование файлов - не начало атаки, а её финал. К этому моменту злоумышленник может ходить по сети уже несколько дней. В примере ниже дни условные, но порядок обычно именно такой.

\`\`\`flow
title: От одного письма до зашифрованного сервера
actors: Злоумышленник, Сотрудник, Компьютер, Файловый сервер, Офлайн-копия
1x>2: День 1: архив «счёт-фактура» | Письмо приходит от имени партнёра. В архиве не документ, а программа.
2->3: Открыл файл | На экране как будто ничего не произошло, но вредоносная программа уже запущена.
3x>1: Связь с внешним сервером | Программа ждёт команд. Регулярные подключения к незнакомому адресу - первый шанс заметить атаку.
1x>4: Дни 2-6: копирование документов | Злоумышленник собирает пароли, переходит на сервер и копирует файлы себе.
1x>4: День 7: шифрование | Сначала удаляют резервные копии в сети, потом шифруют все файлы. Часто это делают ночью или в выходной.
5=>4: Восстановление из офлайн-копии | До отключённой от сети копии злоумышленник не дотянулся. Фирма продолжает работу без выкупа.
\`\`\`

## Признаки и первые минуты

\`\`\`
$ ls hujjatlar/
byudjet.xlsx.locked
shartnoma.docx.locked
README_TO_RESTORE.txt
\`\`\`

К именам файлов добавилось незнакомое расширение, а рядом лежит текст с требованием денег. Увидели такое - действуйте по порядку:

1. Отключите сеть: выньте кабель, выключите Wi-Fi.
2. Сам компьютер по возможности не выключайте. В памяти остаются следы, нужные для расследования.
3. Сфотографируйте экран на телефон и позвоните в IT-отдел.
4. **Не подключайте** к этому компьютеру диск с бэкапом, иначе зашифруют и его.

## Две эпидемии за один год

| | WannaCry | NotPetya |
|---|---|---|
| Дата | 12 мая 2017 | 27 июня 2017 |
| Как попал | Через уязвимость SMB в Windows | Через обновление украинской бухгалтерской программы M.E.Doc |
| Кто пострадал | Около 150 стран, в том числе больницы Великобритании | Maersk и другие крупные компании |
| Урок | Обновление вышло ещё в марте, но многие его не поставили | Платить было бесполезно: файлы не восстанавливались |

Обе программы были и червём, **и** шифровальщиком. В жизни типы смешиваются и не делятся так чисто, как в таблице.

## Телефон тоже под прицелом

В Telegram приходит сообщение «приглашение на свадьбу» или «это ты на фото?» и файл \`.apk\`. Фото никогда не бывает APK: это программа для Android. Она просит доступ к SMS и пересылает мошеннику коды банка. Ставьте приложения только из Google Play или App Store, а если неожиданный файл прислал знакомый, позвоните ему: возможно, его аккаунт украли.

## Вредонос изнутри

Проникновение, запуск, закрепление и вред: каждый этап оживает на схеме. Потом узнайте виды по их поведению.

\`\`\`lab
malware
\`\`\`

\`\`\`check
Q: Файлы зашифрованы, а бэкап лежал на диске, который всегда подключён к серверу. Почему он может не помочь?
A: Подключённый диск злоумышленник тоже видит и удалит или зашифрует его первым. Хотя бы одна копия должна быть отключена.
Q: Вы восстановили систему из бэкапа, но не выяснили, как вошёл злоумышленник. Что может случиться?
A: Он войдёт снова тем же путём или с украденным паролем. Сначала закрывают путь входа и меняют пароли.
\`\`\`
`,
  },
  'passwords-and-mfa': {
    uz: `## Parol qancha chidaydi

Tasavvur qiling: sayt bazasi oʻgʻirlangan, parollar tez hash bilan saqlangan, hujumchi esa sekundiga 10 milliard variantni sinay oladi. Bu bitta kuchli videokarta uchun ham real raqam.

| Parol | Variantlar soni | Hammasini sinash |
|---|---|---|
| 8 ta tasodifiy kichik harf | 209 milliard | 21 soniya |
| 8 ta tasodifiy belgi (harf, raqam, maxsus belgi) | 6,6 × 10¹⁵ | 8 kunga yaqin |
| Roʻyxatdan 6 ta tasodifiy soʻz (7776 soʻzdan) | 2,2 × 10²³ | 700 000 yil |

Jadval faqat **tasodifiy** parollar uchun toʻgʻri. \`P@ssw0rd\`, \`Toshkent2026\` yoki bolaning ismi va tugʻilgan yili lugʻatlarda tayyor turadi, ular birinchi soniyalarda sinaladi.

Parolni uzaytirib, baho qanday oʻzgarishini kuzating. Haqiqiy parolingizni emas, oʻylab topilganini kiriting.

\`\`\`lab
password
\`\`\`

## Ikkinchi qadam hujumni qayerda toʻxtatadi

\`\`\`flow
title: Kirish kodi bilan himoyalangan hisob
actors: Siz, Sayt, Kod ilovasi, Hujumchi
1=>2: Login va parol | Birinchi omil: siz bilgan narsa. Sayt parolni hash bilan solishtiradi.
2->1: Kodni kiriting | Parol toʻgʻri, lekin eshik hali yopiq.
3->1: 482 913 | Ikkinchi omil: sizda bor narsa. Ilova kodni maxfiy kalit va joriy vaqtdan hisoblaydi, kod 30 soniyada yangilanadi.
1=>2: 482 913 | Sayt ham oʻsha kalit bilan kodni hisoblaydi va solishtiradi. Kirish ochildi.
4x>2: Oʻgʻirlangan toʻgʻri parol | Hujumchi parolni boshqa saytdan sizgan bazadan topgan.
2->4: Kodni kiriting | Ilova uning qoʻlida yoʻq. Hujum shu yerda toʻxtaydi.
\`\`\`

## Ikkinchi qadamlar teng emas

| Usul | Yaxshi tomoni | Zaif joyi |
|---|---|---|
| SMS kod | Har qanday telefonda ishlaydi | Kodni aldab soʻrab olishadi, SIM-kartani boshqa odamga qayta chiqarishlari mumkin |
| Ilova kodi | Internetsiz ham ishlaydi | Kodni soxta saytga oʻzingiz yozib qoʻyishingiz mumkin |
| Push-tasdiq | Bir marta bosish yetadi | Ketma-ket soʻrovlardan charchab «Ha» bosiladi |
| Passkey yoki apparat kalit | Sayt domeniga bogʻlangan, soxta saytda ishlamaydi | Yoʻqolsa, zaxira kalit kerak |

> **Haqiqiy voqea.** 2022-yil sentyabrda Uber tarmogʻiga pudratchining oʻgʻirlangan paroli bilan kirishdi. Uning telefoniga tasdiqlash soʻrovi qayta-qayta kelgan va u oxiri bittasini qabul qilgan. Siz soʻramagan tasdiqqa doim «Yoʻq» deb javob bering va parolni almashtiring.

Bugun qiling: Telegramda Sozlamalar → Maxfiylik va xavfsizlik → Ikki bosqichli tekshiruv boʻlimida bulut parolini oʻrnating. Usiz hisobingizga kirish uchun SMS yoki ilovaga keladigan bitta kod yetarli. Tiklash kodlarini esa qogʻozga yozib saqlang.

## Oʻzingizni tekshiring

- Eng muhim parol pochtaniki: boshqa hisoblarning paroli u orqali tiklanadi.
- Menejer parolni faqat toʻgʻri domenda taklif qiladi. Taklif chiqmasa, sayt manziliga qarang.

## Ikkinchi bosqich amalda

Parol oʻgʻirlangan boʻlsa ham, hisob nega omon qoladi? Hujumchining yoʻlini kuzating va uni qayerda toʻxtatish mumkinligini koʻring.

\`\`\`lab
twofa
\`\`\`

\`\`\`check
Q: Telefoningizga siz soʻramagan kirish kodi keldi. Bu nimani bildiradi?
A: Kimdir raqamingiz yoki parolingiz bilan kirishga urinyapti. Kodni hech kimga aytmang, saytni oʻzingiz ochib parolni almashtiring.
Q: Nega passkey soxta saytda ishlamaydi, ilovadagi kod esa hujumchiga yordam berishi mumkin?
A: Passkeyni brauzer faqat roʻyxatdan oʻtgan domenga beradi. Kodni esa odam yozadi va soxta sahifa uni darhol haqiqiy saytga uzatishi mumkin.
\`\`\`
`,
    ru: `## Сколько продержится пароль

Представьте: базу сайта украли, пароли хранились в виде быстрого хеша, а злоумышленник проверяет 10 миллиардов вариантов в секунду. Такая скорость реальна даже для одной мощной видеокарты.

| Пароль | Число вариантов | Полный перебор |
|---|---|---|
| 8 случайных строчных букв | 209 миллиардов | 21 секунда |
| 8 случайных символов (буквы, цифры, знаки) | 6,6 × 10¹⁵ | Около 8 дней |
| 6 случайных слов из списка в 7776 слов | 2,2 × 10²³ | 700 000 лет |

Таблица верна только для **случайных** паролей. \`P@ssw0rd\`, \`Toshkent2026\` или имя ребёнка с годом рождения уже лежат в готовых словарях, их проверят в первые же секунды.

Удлиняйте пароль и смотрите, как меняется оценка. Вводите не свой настоящий пароль, а придуманный.

\`\`\`lab
password
\`\`\`

## Где второй шаг останавливает атаку

\`\`\`flow
title: Аккаунт, защищённый кодом входа
actors: Вы, Сайт, Приложение кодов, Злоумышленник
1=>2: Логин и пароль | Первый фактор: то, что вы знаете. Сайт сравнивает пароль с хешем.
2->1: Введите код | Пароль верный, но дверь ещё закрыта.
3->1: 482 913 | Второй фактор: то, что у вас есть. Приложение вычисляет код из секретного ключа и текущего времени, он меняется каждые 30 секунд.
1=>2: 482 913 | Сайт вычисляет код тем же ключом и сравнивает. Вход открыт.
4x>2: Украденный верный пароль | Злоумышленник нашёл пароль в базе, утёкшей с другого сайта.
2->4: Введите код | Приложения у него нет. Здесь атака останавливается.
\`\`\`

## Вторые шаги не равны между собой

| Способ | Плюс | Слабое место |
|---|---|---|
| Код в SMS | Работает на любом телефоне | Код выманивают, а SIM-карту могут перевыпустить на другого человека |
| Код в приложении | Работает и без интернета | Его можно самому ввести на поддельном сайте |
| Push-подтверждение | Достаточно одного нажатия | Устав от потока запросов, нажимают «Да» |
| Passkey или аппаратный ключ | Привязан к домену, на поддельном сайте не сработает | Нужен запасной на случай потери |

> **Реальный случай.** В сентябре 2022 года в сеть Uber вошли с украденным паролем подрядчика. На его телефон раз за разом приходил запрос на подтверждение, и в конце концов он один принял. На запрос, которого вы не делали, всегда отвечайте «Нет» и меняйте пароль.

Сделайте сегодня: в Telegram откройте Настройки → Конфиденциальность и задайте облачный пароль (двухэтапная аутентификация). Без него для входа в ваш аккаунт достаточно одного кода. А коды восстановления запишите на бумаге.

## Проверьте себя

- Главный пароль - от почты: через неё сбрасывают пароли остальных аккаунтов.
- Менеджер предлагает пароль только на правильном домене. Если подсказки нет, посмотрите на адрес сайта.

## Второй фактор в деле

Почему аккаунт уцелеет, даже если пароль украден? Проследите путь атакующего и посмотрите, где его можно остановить.

\`\`\`lab
twofa
\`\`\`

\`\`\`check
Q: На телефон пришёл код входа, который вы не запрашивали. Что это значит?
A: Кто-то пытается войти с вашим номером или паролем. Никому не называйте код, сами откройте сайт и смените пароль.
Q: Почему passkey не сработает на поддельном сайте, а код из приложения может помочь злоумышленнику?
A: Браузер отдаёт passkey только тому домену, где он был создан. Код же вводит человек, и поддельная страница может сразу передать его настоящему сайту.
\`\`\`
`,
  },
  'backups-and-data-protection': {
    uz: `## 3-2-1 bitta papka misolida

Foto-studiyada mijozlar suratlari turgan 200 GB papka bor. Qoida amalda shunday koʻrinadi:

\`\`\`stack
title: Bitta papkaning uchta nusxasi
Asl nusxa | Studiya kompyuteridagi ish papkasi | Har kuni oʻzgaradi. Xato bilan oʻchirish, buzilgan disk va virus eng avval shu yerga tegadi.
Ikkinchi nusxa | Tashqi disk, haftada bir marta ulanadi | Boshqa turdagi tashuvchi. Nusxa olingach disk uziladi, shuning uchun ransomware unga yeta olmaydi.
Uchinchi nusxa | Bulutda, yuklashdan oldin shifrlangan | Boshqa joyda. Studiyada yongʻin yoki oʻgʻirlik boʻlsa ham, suratlar qoladi. Shifrlash tufayli bulut xizmati ularni koʻra olmaydi.
\`\`\`

Shifrlash kalitini ham alohida saqlang. Kalit faqat yonib ketgan kompyuterda boʻlsa, bulutdagi nusxa ochilmaydi.

## Sinxronlash backup emas

Google Drive yoki Yandex Disk papkasi fayllarni bir xil holatda ushlab turadi. Siz faylni oʻchirsangiz, u bulutdan ham oʻchadi.

| Nima boʻldi | Sinxron papka | Uzilgan disk | Versiyali bulut nusxasi |
|---|---|---|---|
| Disk buzildi | Qutqaradi | Qutqaradi | Qutqaradi |
| Fayl bir oy oldin oʻchirilgan | Odatda yoʻq | Nusxa undan oldin olingan boʻlsa | Versiya saqlangan boʻlsa |
| Ransomware shifrladi | Shifrlangan nusxa ham tarqaladi | Qutqaradi | Eski versiya qutqaradi |
| Ofisda yongʻin | Qutqaradi | Boshqa joyda boʻlsa | Qutqaradi |

Ikki savol rejani aniqlaydi. Qancha ish yoʻqolsa chidaysiz (**RPO**)? Bir kunlik boʻlsa, nusxa har kuni kerak. Qancha vaqtda tiklanish kerak (**RTO**)? 200 GB ni sekin internetdan yuklash bir kunga choʻzilishi mumkin.

## Nusxa oling va tiklab koʻring

\`\`\`bash
$ tar -czf hujjatlar.tar.gz hujjatlar/
$ shasum -a 256 hujjatlar.tar.gz > hujjatlar.sha256
$ shasum -a 256 -c hujjatlar.sha256
hujjatlar.tar.gz: OK
$ mkdir sinov && tar -xzf hujjatlar.tar.gz -C sinov
$ diff -r hujjatlar sinov/hujjatlar
$
\`\`\`

- \`tar -czf\` - papkani bitta siqilgan arxivga yigʻadi.
- \`shasum ... > hujjatlar.sha256\` - arxiv hashini yozib qoʻyadi.
- \`shasum -c\` - hashni qayta hisoblaydi. \`OK\` arxiv buzilmaganini bildiradi.
- \`diff -r\` - tiklangan papkani asli bilan solishtiradi. **Hech narsa chiqmasa, farq yoʻq.**

Bu tekshiruvni har uch oyda bir marta takrorlang.

## Besh usuldan birortasi ishlamagan kun

> **Haqiqiy voqea.** 2017-yil 31-yanvarda GitLab muhandisi adashib, zaxira server oʻrniga asosiy serverdagi baza papkasini oʻchirib yubordi. Beshta zaxira usulidan birortasi ham ishonchli ishlamayotgan ekan. Tasodifan olti soat oldin qoʻlda olingan nusxa qutqardi, shu olti soatdagi oʻzgarishlar esa yoʻqoldi. Kompaniya bu haqda ochiq hisobot eʼlon qilgan.

\`\`\`check
Q: Firma har kecha bitta tashqi diskka nusxa oladi va disk doim ulangan turadi. Ikki kamchilikni toping.
A: Ransomware ulangan diskni ham shifrlaydi. Yongʻin yoki oʻgʻirlikda asl nusxa bilan birga yoʻqoladi. Uzib qoʻyiladigan va boshqa joydagi nusxa kerak.
Q: Nusxa yarim kechada olinadi, server kunduzi soat 16:00 da buzildi. Nima yoʻqoladi?
A: Yarim kechadan beri qilingan 16 soatlik ish. Bu koʻp boʻlsa, nusxani tez-tez olish kerak, yaʼni RPO ni kamaytirish.
\`\`\``,
    ru: `## Правило 3-2-1 на примере одной папки

У фотостудии есть папка на 200 ГБ со снимками клиентов. На практике правило выглядит так:

\`\`\`stack
title: Три копии одной папки
Оригинал | Рабочая папка на компьютере студии | Меняется каждый день. Случайное удаление, поломка диска и вирус бьют в первую очередь сюда.
Вторая копия | Внешний диск, который подключают раз в неделю | Другой носитель. После копирования диск отключают, поэтому вымогатель до него не дотянется.
Третья копия | В облаке, зашифрована до загрузки | Другое место. Снимки уцелеют даже при пожаре или краже в студии. А из-за шифрования их не увидит и сам облачный сервис.
\`\`\`

Ключ шифрования тоже храните отдельно. Если он был только на сгоревшем компьютере, копию в облаке уже не открыть.

## Синхронизация - это не бэкап

Папка Google Drive или Яндекс Диска держит файлы в одинаковом состоянии. Удалили файл у себя - он исчезнет и в облаке.

| Что случилось | Папка с синхронизацией | Отключённый диск | Облачная копия с версиями |
|---|---|---|---|
| Сломался диск | Спасёт | Спасёт | Спасёт |
| Файл удалили месяц назад | Обычно нет | Если копия сделана раньше | Если версия ещё хранится |
| Вымогатель зашифровал файлы | Разойдутся и зашифрованные копии | Спасёт | Спасёт старая версия |
| Пожар в офисе | Спасёт | Если он лежит в другом месте | Спасёт |

План определяют два вопроса. Сколько работы вы готовы потерять (**RPO**)? Если один день, копия нужна ежедневно. За какое время надо восстановиться (**RTO**)? 200 ГБ по медленному интернету могут качаться целые сутки.

## Сделайте копию и восстановите её

\`\`\`bash
$ tar -czf hujjatlar.tar.gz hujjatlar/
$ shasum -a 256 hujjatlar.tar.gz > hujjatlar.sha256
$ shasum -a 256 -c hujjatlar.sha256
hujjatlar.tar.gz: OK
$ mkdir sinov && tar -xzf hujjatlar.tar.gz -C sinov
$ diff -r hujjatlar sinov/hujjatlar
$
\`\`\`

- \`tar -czf\` - собирает папку в один сжатый архив.
- \`shasum ... > hujjatlar.sha256\` - записывает хеш архива.
- \`shasum -c\` - вычисляет хеш заново. \`OK\` значит, что архив не повреждён.
- \`diff -r\` - сравнивает восстановленную папку с оригиналом. **Если вывода нет, различий нет.**

Повторяйте такую проверку раз в три месяца.

## День, когда не сработал ни один из пяти способов

> **Реальный случай.** 31 января 2017 года инженер GitLab по ошибке удалил папку с базой на рабочем сервере вместо резервного. Оказалось, что ни один из пяти способов резервирования надёжно не работал. Спасла копия, которую случайно сделали вручную за шесть часов до этого, а изменения за эти шесть часов пропали. Компания опубликовала открытый отчёт.

\`\`\`check
Q: Фирма каждую ночь копирует данные на один внешний диск, и он всегда подключён. Найдите два недостатка.
A: Вымогатель зашифрует и подключённый диск. При пожаре или краже он пропадёт вместе с оригиналом. Нужны отключаемая копия и копия в другом месте.
Q: Копию делают в полночь, а сервер сломался в 16:00. Что потеряно?
A: Работа за 16 часов с полуночи. Если это много, копии нужно делать чаще, то есть уменьшить RPO.
\`\`\``,
  },
  'common-attacks': {
    uz: `## Oʻrtadagi odam va brauzer ogohlantirishi

Kafeda «Free WiFi» nomli tarmoqqa ulandingiz. Uni kafe emas, qoʻshni stoldagi odam tarqatayotgan boʻlishi mumkin. HTTP va HTTPS farqini qadamma-qadam koʻring.

\`\`\`flow
title: Soxta Wi-Fi orqali oʻtgan ikki soʻrov
actors: Siz, Soxta Wi-Fi, Sayt
1->2: HTTP: login va parol | Maʼlumot shifrlanmagan. Yoʻldagi har kim uni oddiy matn kabi oʻqiydi.
2x>3: Nusxalab, uzatib yuborish | Sayt odatdagidek ishlaydi, siz hech narsani sezmaysiz.
1->2: HTTPS: ulanish soʻrovi | Endi sayt HTTPS ishlatadi.
2x>1: Soxta sertifikat | Oʻrtadagi odam oʻzini sayt deb koʻrsatmoqchi, lekin uning sertifikati haqiqiy emas.
1=>1: Brauzer ogohlantiradi | «Ulanish himoyalanmagan». Davom etsangiz, himoyani oʻzingiz oʻchirgan boʻlasiz.
1=>3: Boshqa tarmoq orqali HTTPS | Mobil internetga oʻtdingiz. Endi yoʻldagilar faqat shifrlangan oqimni koʻradi.
\`\`\`

## Hujumni izidan tanish

Veb-server jurnalidan uch satr (misol):

\`\`\`
198.51.100.7 - - [14/Mar/2026:10:02:11 +0500] "POST /login HTTP/1.1" 401 512
198.51.100.7 - - [14/Mar/2026:10:02:11 +0500] "POST /login HTTP/1.1" 401 512
198.51.100.7 - - [14/Mar/2026:10:02:12 +0500] "POST /login HTTP/1.1" 302 0
\`\`\`

- \`198.51.100.7\` - soʻrov yuborgan manzil.
- \`POST /login\` - login formasi yuborildi.
- \`401\` - parol xato. Bir soniyada ikki marta: odam bunday tez yozmaydi.
- \`302\` - boshqa sahifaga yoʻnaltirish. Login formasi uchun bu odatda **muvaffaqiyatli kirish** degani.

| Jurnaldagi iz | Ehtimoliy hujum |
|---|---|
| Bitta hisobga minglab xato parol | Brute force |
| Minglab hisobga bitta-ikkita parol | Password spraying |
| Boshqa saytdan sizgan login-parol juftliklari | Credential stuffing |
| Minglab manzildan bir xil soʻrovlar, sayt sekin | DDoS |

## Qaysi hujumni nima toʻxtatadi

| Hujum | Birinchi chora | Nima yordam bermaydi |
|---|---|---|
| Phishing | Manzilni tekshirish, passkey | Qulf belgisiga ishonish |
| Brute force | Urinishlarni cheklash, MFA | Parolni har oy majburan almashtirish |
| DDoS | Provayder yoki CDN filtri | Parolni kuchaytirish |
| Zero-day | Ortiqcha xizmatlarni yopish, kuzatuv, yamoq chiqishi bilan oʻrnatish | Faqat antivirusga tayanish |

> **Haqiqiy voqea.** 2018-yil 28-fevralda GitHub sekundiga 1,35 terabit hajmdagi DDoS hujumiga uchradi. Hujumchilar soxta soʻrovlarni notoʻgʻri sozlangan memcached serverlariga yuborgan, ular esa GitHub manziliga baʼzan oʻn minglab marta katta javob qaytargan. Trafik maxsus filtrlash xizmatiga oʻtkazilgach, sayt taxminan 10 daqiqada tiklandi.

## Oʻzingizni tekshiring

- Avval izga qarang, keyin nom bering: kim, nimaga, qancha tez urinyapti?
- Bitta vosita hamma hujumni toʻxtatmaydi.

## Bilimingizni sinang: qochish xonasi

Toʻrtta qulfli eshik, har biri bitta hujum turi haqida. Oʻrganganlaringiz bilan ularni oching.

\`\`\`lab
escape
\`\`\`

\`\`\`check
Q: 3000 ta turli hisobga bir kechada faqat bitta parol sinaldi, hech bir hisob bloklanmadi. Bu nima?
A: Password spraying. Hujumchi har bir hisobga bitta urinish qiladi, shuning uchun hisob boʻyicha bloklash ishga tushmaydi. MFA va umumiy urinishlar sonini kuzatish yordam beradi.
Q: Wi-Fi ga ulangach, bank sayti sertifikat haqida ogohlantirish berdi. Nima qilasiz?
A: Davom etmayman. Wi-Fi ni uzib, mobil internetda saytni qayta ochaman. Ogohlantirish yoʻqolsa, muammo oʻsha tarmoqda.
\`\`\`
`,
    ru: `## Человек посередине и предупреждение браузера

В кафе вы подключились к сети «Free WiFi». Возможно, её раздаёт не кафе, а человек за соседним столом. Пройдите по шагам и сравните HTTP и HTTPS.

\`\`\`flow
title: Два запроса через поддельный Wi-Fi
actors: Вы, Поддельный Wi-Fi, Сайт
1->2: HTTP: логин и пароль | Данные не зашифрованы. Любой по пути читает их как обычный текст.
2x>3: Скопировать и передать дальше | Сайт работает как обычно, вы ничего не замечаете.
1->2: HTTPS: запрос на подключение | Теперь сайт использует HTTPS.
2x>1: Поддельный сертификат | Человек посередине выдаёт себя за сайт, но настоящего сертификата у него нет.
1=>1: Браузер предупреждает | «Подключение не защищено». Если продолжить, вы сами отключите защиту.
1=>3: HTTPS через другую сеть | Вы перешли на мобильный интернет. Теперь по пути виден только зашифрованный поток.
\`\`\`

## Узнать атаку по следам

Три строки из журнала веб-сервера (пример):

\`\`\`
198.51.100.7 - - [14/Mar/2026:10:02:11 +0500] "POST /login HTTP/1.1" 401 512
198.51.100.7 - - [14/Mar/2026:10:02:11 +0500] "POST /login HTTP/1.1" 401 512
198.51.100.7 - - [14/Mar/2026:10:02:12 +0500] "POST /login HTTP/1.1" 302 0
\`\`\`

- \`198.51.100.7\` - адрес, с которого пришёл запрос.
- \`POST /login\` - отправлена форма входа.
- \`401\` - неверный пароль. Дважды за секунду: человек так быстро не печатает.
- \`302\` - перенаправление на другую страницу. Для формы входа это обычно означает **успешный вход**.

| След в журнале | Вероятная атака |
|---|---|
| Тысячи неверных паролей к одному аккаунту | Brute force |
| Один-два пароля к тысячам аккаунтов | Password spraying |
| Пары логин-пароль, утёкшие с другого сайта | Credential stuffing |
| Одинаковые запросы с тысяч адресов, сайт тормозит | DDoS |

## Что какую атаку останавливает

| Атака | Первая мера | Что не поможет |
|---|---|---|
| Фишинг | Проверка адреса, passkey | Вера в значок замка |
| Brute force | Ограничение попыток, MFA | Принудительная смена пароля каждый месяц |
| DDoS | Фильтр провайдера или CDN | Усиление паролей |
| Zero-day | Отключить лишние сервисы, следить за системой, сразу ставить патч | Надежда на один антивирус |

> **Реальный случай.** 28 февраля 2018 года GitHub попал под DDoS мощностью 1,35 терабита в секунду. Атакующие слали поддельные запросы на плохо настроенные серверы memcached, а те возвращали на адрес GitHub ответы, порой в десятки тысяч раз большие. Трафик переключили на сервис фильтрации, и примерно через 10 минут сайт восстановился.

## Проверьте себя

- Сначала смотрите на след, потом называйте атаку: кто, куда и с какой скоростью стучится?
- Одно средство не останавливает все атаки.

## Проверьте себя: квест-комната

Четыре запертые двери, каждая про один вид атаки. Откройте их тем, что уже знаете.

\`\`\`lab
escape
\`\`\`

\`\`\`check
Q: За ночь к 3000 разных аккаунтов попробовали всего один пароль, и ни один аккаунт не заблокирован. Что это?
A: Password spraying. На каждый аккаунт приходится одна попытка, поэтому блокировка по аккаунту не срабатывает. Помогают MFA и контроль общего числа попыток.
Q: После подключения к Wi-Fi сайт банка показал предупреждение о сертификате. Ваши действия?
A: Не продолжать. Отключить Wi-Fi и открыть сайт через мобильный интернет. Если предупреждение исчезло, проблема в той сети.
\`\`\`
`,
  },
};
