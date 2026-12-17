/** In-depth lesson text for the programming (Python) domain. Format: CONTENT_GUIDE.md, "In-depth part". */
module.exports = {
  'why-programming-for-security': {
    uz: `## Bir xil ish: odam va skript

Serverda bir kunda 1 000 000 qator log yigʻildi, deylik. Har qatorga bir soniyadan sarflasangiz, hammasini oʻqish uchun 11 kundan koʻproq vaqt kerak: uyqusiz va tanaffussiz. Skript ishni boshqacha taqsimlaydi.

\`\`\`flow
title: Skript logni qanday tekshiradi
actors: Mutaxassis, Skript, Log fayl
1->2: Qoida: FAIL qatorlarini sana | Qarorni odam qabul qiladi: nimani va qayerda qidirish kerak.
2->3: Keyingi qatorni ber | Skript faylni boshidan oxirigacha oʻqiydi va birorta qatorni tashlab ketmaydi.
3->2: FAIL admin | Har qatorga bir xil qoida qoʻllanadi. Mos kelsa, hisob bittaga oshadi.
2->1: Natija: 2 ta FAIL | Odam million qatorni emas, bitta xulosani oʻqiydi va keyingi qadamni tanlaydi.
\`\`\`

Skript mutaxassisning oʻrnini bosmaydi. U zerikarli qismni oladi, fikrlash sizda qoladi.

## Birinchi skript: olti qator kod

Hozircha hammasini tushunish shart emas. Kodni yuqoridan pastga oʻqing:

\`\`\`python
log = ["OK ali", "FAIL admin", "FAIL admin", "OK zarina"]
fails = 0
for row in log:
    if row.startswith("FAIL"):
        fails += 1
print("Failed logins:", fails, "of", len(log))
\`\`\`

Natija:

\`\`\`text
Failed logins: 2 of 4
\`\`\`

- \`log\` - toʻrtta yozuvdan iborat roʻyxat. Haqiqiy ishda u fayldan oʻqiladi.
- \`fails = 0\` - hisoblagich noldan boshlanadi.
- \`for row in log\` - yozuvlarni navbat bilan oladi.
- \`row.startswith("FAIL")\` - yozuv FAIL soʻzi bilan boshlanadimi?
- \`fails += 1\` - ha boʻlsa, hisobga bitta qoʻshadi.

Biz roʻyxatni bir million yozuvgacha koʻpaytirib sinadik: sikl bizning kompyuterda 0,1 soniya atrofida tugadi. Sizda raqam boshqacharoq chiqadi, lekin farq baribir kunlar va soniyalar orasida boʻladi.

## Skript qachon adashadi

Skript siz **oʻylagan** ishni emas, siz **yozgan** ishni bajaradi. Xatolar ikki xil boʻladi.

**Ochiq xato.** Nomni notoʻgʻri yozsangiz, Python toʻxtaydi va joyini koʻrsatadi:

\`\`\`python
fails = 2
print(fail)
\`\`\`

\`\`\`text
Traceback (most recent call last):
  File "check.py", line 2, in <module>
    print(fail)
          ^^^^
NameError: name 'fail' is not defined. Did you mean: 'fails'?
\`\`\`

Oxirgi qatordan boshlab oʻqing: \`fail\` degan nom yoʻq, ehtimol siz \`fails\` demoqchi edingiz. Tuzatish: \`print(fails)\`.

**Jim xato.** U xavfliroq, chunki hech qanday xabar chiqmaydi:

\`\`\`python
print("FAIL" in "Login failed for admin")
\`\`\`

\`\`\`text
False
\`\`\`

Python uchun \`FAIL\` va \`fail\` - har xil matn. Skript «0 ta xato» deydi, hujum esa sezilmay qoladi. Shuning uchun har bir skriptni avval javobi sizga maʼlum boʻlgan kichik misolda sinang.

## Nimani skriptga berish kerak

| Vazifa | Kim bajaradi | Nega |
|---|---|---|
| Har kuni 500 ta faylning hashini solishtirish | Skript | Qoida aniq, hajm katta |
| Bitta gʻalati xatni baholash | Odam | Vaziyatni tushunish kerak |
| Shubhali hisobni bloklash | Skript taklif qiladi, odam tasdiqlaydi | Notoʻgʻri blok ishni toʻxtatib qoʻyadi |

Oddiy oʻlchov: ish takrorlansa va qoidasini bir gapda aytib bera olsangiz, uni skriptga topshirish mumkin.

\`\`\`check
Q: Skript «0 ta xato» dedi, lekin foydalanuvchilar hisobiga kira olmayapti. Avval nimani tekshirasiz?
A: Qidiruv qoidasini. Balki logda FAIL emas, failed yoki DENIED deb yozilgandir. Bitta haqiqiy qatorni oling va skript uni topadimi, koʻring.
Q: Birinchi skriptdagi roʻyxat oxiriga "fail root" yozuvi qoʻshildi. Endi ekranga nima chiqadi?
A: Failed logins: 2 of 5. Yozuvlar soni oshdi, lekin kichik harfli fail qoidaga mos kelmaydi.
\`\`\``,
    ru: `## Одна работа: человек и скрипт

Допустим, за день сервер записал в лог 1 000 000 строк. Если тратить на строку секунду, чтение займёт больше 11 суток без сна и перерывов. Скрипт делит эту работу иначе.

\`\`\`flow
title: Как скрипт проверяет лог
actors: Специалист, Скрипт, Лог-файл
1->2: Правило: считай строки FAIL | Решение принимает человек: что искать и где искать.
2->3: Дай следующую строку | Скрипт читает файл от начала до конца и не пропускает ни одной строки.
3->2: FAIL admin | К каждой строке применяется одно и то же правило. Если подошла, счётчик растёт на единицу.
2->1: Итог: 2 строки FAIL | Человек читает не миллион строк, а один вывод, и решает, что делать дальше.
\`\`\`

Скрипт не заменяет специалиста. Он забирает скучную часть, а думать всё равно вам.

## Первый скрипт: шесть строк

Пока не нужно понимать всё до конца. Просто прочитайте код сверху вниз:

\`\`\`python
log = ["OK ali", "FAIL admin", "FAIL admin", "OK zarina"]
fails = 0
for row in log:
    if row.startswith("FAIL"):
        fails += 1
print("Failed logins:", fails, "of", len(log))
\`\`\`

Результат:

\`\`\`text
Failed logins: 2 of 4
\`\`\`

- \`log\` - список из четырёх записей. В реальной работе он читается из файла.
- \`fails = 0\` - счётчик начинается с нуля.
- \`for row in log\` - берёт записи по очереди.
- \`row.startswith("FAIL")\` - запись начинается со слова FAIL?
- \`fails += 1\` - если да, прибавляет единицу.

Мы увеличили этот список до миллиона записей и измерили время: на нашем компьютере цикл закончился примерно за 0,1 секунды. У вас число будет немного другим, но разница всё равно будет между сутками и секундами.

## Когда скрипт ошибается

Скрипт делает не то, что вы **имели в виду**, а то, что вы **написали**. Ошибки бывают двух видов.

**Громкая ошибка.** Если опечататься в имени, Python остановится и покажет место:

\`\`\`python
fails = 2
print(fail)
\`\`\`

\`\`\`text
Traceback (most recent call last):
  File "check.py", line 2, in <module>
    print(fail)
          ^^^^
NameError: name 'fail' is not defined. Did you mean: 'fails'?
\`\`\`

Начинайте читать с последней строки: имени \`fail\` нет, возможно, вы хотели написать \`fails\`. Исправление: \`print(fails)\`.

**Тихая ошибка.** Она опаснее, потому что никакого сообщения нет:

\`\`\`python
print("FAIL" in "Login failed for admin")
\`\`\`

\`\`\`text
False
\`\`\`

Для Python \`FAIL\` и \`fail\` - разный текст. Скрипт отчитается «0 ошибок», а атака останется незамеченной. Поэтому сначала проверяйте любой скрипт на маленьком примере, ответ к которому вы знаете заранее.

## Что отдавать скрипту

| Задача | Кто делает | Почему |
|---|---|---|
| Каждый день сверять хеши 500 файлов | Скрипт | Правило чёткое, объём большой |
| Оценить одно странное письмо | Человек | Нужно понимать ситуацию |
| Заблокировать подозрительный аккаунт | Скрипт предлагает, человек подтверждает | Ошибочная блокировка остановит работу |

Простая мерка: если задача повторяется и её правило можно сказать одной фразой, её можно доверить скрипту.

\`\`\`check
Q: Скрипт сообщил «0 ошибок», но люди жалуются, что не могут войти. Что проверить первым?
A: Правило поиска. Возможно, в логе написано не FAIL, а failed или DENIED. Возьмите одну настоящую строку и посмотрите, находит ли её скрипт.
Q: В конец списка из первого скрипта добавили запись "fail root". Что теперь появится на экране?
A: Failed logins: 2 of 5. Записей стало больше, но fail маленькими буквами под правило не подходит.
\`\`\``,
  },

  'python-basics': {
    uz: `## Python kodni qanday bajaradi

Python faylni yuqoridan pastga, qatorma-qator bajaradi. Toʻrt qatorli misol:

\`\`\`python
user = "admin"
fails = 3
fails = fails + 1
print(f"{user}: {fails}")
\`\`\`

\`\`\`text
admin: 4
\`\`\`

\`\`\`stack
title: Toʻrt qator, toʻrt qadam
1-qator | user = "admin" | Python matnni xotiraga yozadi va unga user nomini beradi. Ekranda hali hech narsa yoʻq.
2-qator | fails = 3 | Ikkinchi nom paydo boʻladi. Qoʻshtirnoq yoʻq, demak bu son.
3-qator | fails = fails + 1 | Avval oʻng tomon hisoblanadi: 3 + 1 = 4. Keyin natija eski qiymat oʻrniga yoziladi.
4-qator | print(...) | f-string jingalak qavs ichidagi nomlarni qiymatlarga almashtiradi va ekranga admin: 4 chiqadi.
\`\`\`

Bu yerda \`=\` matematikadagi «teng» emas. U «oʻngdagi natijani chapdagi nomga yoz» degani. Shuning uchun \`fails = fails + 1\` mantiqan toʻgʻri.

## Tur natijani oʻzgartiradi

\`\`\`python
print(22 + 1)
print("22" + "1")
print(int("22") + 1)
print(5 >= 5)
\`\`\`

\`\`\`text
23
221
23
True
\`\`\`

Sonlar qoʻshiladi, matnlar esa yonma-yon ulanadi. Klaviaturadan \`input()\` orqali kelgan qiymat doim **matn** boʻladi, hatto foydalanuvchi raqam tergan boʻlsa ham. Hisoblashdan oldin uni \`int()\` bilan songa aylantiring. Oxirgi qator solishtirishdir: uning javobi har doim \`True\` yoki \`False\`.

## Karta raqamini yashiramiz

Log va cheklarda karta raqami toʻliq koʻrinmasligi kerak. Matndan boʻlak olish (*slice*) buni bir qatorda hal qiladi. Raqam oʻylab topilgan:

\`\`\`python
card = "1111222233334444"
masked = "*" * (len(card) - 4) + card[-4:]
print(len(card))
print(masked)
\`\`\`

\`\`\`text
16
************4444
\`\`\`

- \`len(card)\` - belgilar soni, yaʼni 16.
- \`"*" * 12\` - yulduzchani 12 marta takrorlaydi.
- \`card[-4:]\` - oxirgi toʻrtta belgi.

Nega raqam qoʻshtirnoq ichida? Karta yoki telefon raqami bilan hisob-kitob qilinmaydi. Songa aylantirsangiz, boshidagi nollar ham yoʻqoladi: \`int("0071")\` natijasi \`71\`.

## Birinchi traceback

Deyarli hamma yangi boshlovchi shu xatoga duch keladi:

\`\`\`python
port = 22
print("Port: " + port)
\`\`\`

\`\`\`text
Traceback (most recent call last):
  File "check.py", line 2, in <module>
    print("Port: " + port)
          ~~~~~~~~~^~~~~~
TypeError: can only concatenate str (not "int") to str
\`\`\`

Uni **pastdan yuqoriga** oʻqing:

1. Oxirgi qator sababni aytadi: matnga faqat matn ulash mumkin, siz esa \`int\` berdingiz.
2. \`^\` belgisi aynan qaysi amal xato ekanini koʻrsatadi (Python 3.11 dan eski versiyalarda bu qator yoʻq).
3. \`line 2\` - fayldagi qator raqami.

Tuzatish: \`print(f"Port: {port}")\`. f-string sonni oʻzi matnga aylantiradi.

## Eslab qoling va oʻzingizni tekshiring

- Kod yuqoridan pastga bajariladi, \`=\` esa avval oʻng tomonni hisoblaydi.
- Hisoblash uchun \`int\`, belgilar ketma-ketligi uchun \`str\`.
- Traceback - dushman emas, u sizga qator va sababni aytadi.

\`\`\`check
Q: a = "10", b = 5. print(a * 2) va print(b * 2) nima chiqaradi?
A: 1010 va 10. Matn ikki marta takrorlanadi, son esa ikkiga koʻpaytiriladi.
Q: x = 7, keyin y = x, keyin x = 9. print(y) nima chiqaradi?
A: 7. y ga oʻsha paytdagi qiymat berilgan. x ga keyin yangi qiymat yozilgani y ni oʻzgartirmaydi.
\`\`\``,
    ru: `## Как Python выполняет код

Python идёт по файлу сверху вниз, строка за строкой. Пример из четырёх строк:

\`\`\`python
user = "admin"
fails = 3
fails = fails + 1
print(f"{user}: {fails}")
\`\`\`

\`\`\`text
admin: 4
\`\`\`

\`\`\`stack
title: Четыре строки, четыре шага
Строка 1 | user = "admin" | Python кладёт текст в память и даёт ему имя user. На экране пока ничего нет.
Строка 2 | fails = 3 | Появляется второе имя. Кавычек нет, значит это число.
Строка 3 | fails = fails + 1 | Сначала считается правая часть: 3 + 1 = 4. Потом результат записывается вместо старого значения.
Строка 4 | print(...) | f-строка подставляет значения вместо имён в фигурных скобках, и на экране появляется admin: 4.
\`\`\`

Знак \`=\` здесь не математическое «равно». Он означает «запиши результат справа под именем слева». Поэтому в \`fails = fails + 1\` нет никакого противоречия.

## Тип меняет результат

\`\`\`python
print(22 + 1)
print("22" + "1")
print(int("22") + 1)
print(5 >= 5)
\`\`\`

\`\`\`text
23
221
23
True
\`\`\`

Числа складываются, а строки склеиваются. Всё, что приходит с клавиатуры через \`input()\`, - это всегда **строка**, даже если человек набрал цифры. Перед вычислениями превратите её в число с помощью \`int()\`. Последняя строка - сравнение, его ответ всегда \`True\` или \`False\`.

## Прячем номер карты

В логах и чеках номер карты не должен быть виден целиком. Срез строки (*slice*) решает это одной строкой кода. Номер вымышленный:

\`\`\`python
card = "1111222233334444"
masked = "*" * (len(card) - 4) + card[-4:]
print(len(card))
print(masked)
\`\`\`

\`\`\`text
16
************4444
\`\`\`

- \`len(card)\` - количество символов, то есть 16.
- \`"*" * 12\` - повторяет звёздочку 12 раз.
- \`card[-4:]\` - последние четыре символа.

Почему номер в кавычках? С номером карты или телефона ничего не вычисляют. К тому же при переводе в число пропадут нули в начале: \`int("0071")\` даёт \`71\`.

## Первый traceback

С этой ошибкой встречается почти каждый новичок:

\`\`\`python
port = 22
print("Port: " + port)
\`\`\`

\`\`\`text
Traceback (most recent call last):
  File "check.py", line 2, in <module>
    print("Port: " + port)
          ~~~~~~~~~^~~~~~
TypeError: can only concatenate str (not "int") to str
\`\`\`

Читайте его **снизу вверх**:

1. Последняя строка называет причину: к строке можно приклеить только строку, а вы передали \`int\`.
2. Значок \`^\` показывает, какая именно операция не удалась (в версиях старше Python 3.11 этой строки нет).
3. \`line 2\` - номер строки в файле.

Исправление: \`print(f"Port: {port}")\`. f-строка сама превратит число в текст.

## Запомните и проверьте себя

- Код выполняется сверху вниз, а \`=\` сначала вычисляет правую часть.
- Для вычислений - \`int\`, для последовательности символов - \`str\`.
- Traceback вам помогает: он называет строку и причину.

\`\`\`check
Q: a = "10", b = 5. Что выведут print(a * 2) и print(b * 2)?
A: 1010 и 10. Строка повторяется два раза, а число умножается на два.
Q: x = 7, затем y = x, затем x = 9. Что выведет print(y)?
A: 7. Имя y получило значение, которое было в тот момент. Новое значение x на y уже не влияет.
\`\`\``,
  },

  'python-control-flow': {
    uz: `## Sikl har aylanishda nima qiladi

Kirish urinishlari roʻyxatidan muvaffaqiyatsizlarini sanaymiz:

\`\`\`python
attempts = ["ok", "fail", "fail"]
fails = 0
for result in attempts:
    if result == "fail":
        fails += 1
print("Fails:", fails)
\`\`\`

\`\`\`text
Fails: 2
\`\`\`

\`\`\`stack
title: Uchta aylanish (iteratsiya) va yakun
1-aylanish | result = "ok" | Shart yolgʻon. Ichki qator oʻtkazib yuboriladi, fails 0 boʻlib qoladi.
2-aylanish | result = "fail" | Shart rost, fails 1 ga teng boʻladi.
3-aylanish | result = "fail" | Shart yana rost, fails 2 ga teng boʻladi. Roʻyxat tugadi.
Sikldan keyin | print("Fails:", fails) | Bu qator surilmagan, yaʼni siklga kirmaydi. Shuning uchun u bir marta bajariladi.
\`\`\`

## Hisobni bloklash: continue va break

Ketma-ket uchta xato boʻlsa, hisobni yopamiz. Toʻgʻri parol hisoblagichni nolga qaytaradi:

\`\`\`python
attempts = ["fail", "fail", "ok", "fail", "fail", "fail", "ok"]
fails = 0
for result in attempts:
    if result == "ok":
        fails = 0
        continue
    fails += 1
    print("Fails in a row:", fails)
    if fails == 3:
        print("Account locked")
        break
\`\`\`

\`\`\`text
Fails in a row: 1
Fails in a row: 2
Fails in a row: 1
Fails in a row: 2
Fails in a row: 3
Account locked
\`\`\`

- \`continue\` qolgan qatorlarni tashlab, darhol keyingi urinishga oʻtadi.
- \`break\` siklni butunlay toʻxtatadi. Oxirgi \`"ok"\` tekshirilmaydi ham.

> Haqiqiy tizimlarda hisob odatda **vaqtincha** yopiladi. Aks holda hujumchi ataylab xato parol terib, begona odamni oʻz hisobidan mahrum qilishi mumkin.

## Shartlar tartibi muhim

Bu kodda xabar chiqmaydigan xato bor:

\`\`\`python
fails = 120
if fails > 5:
    print("warning")
elif fails > 100:
    print("critical")
\`\`\`

\`\`\`text
warning
\`\`\`

Python birinchi rost shartda toʻxtaydi, shuning uchun 120 ta urinish ham \`critical\` boʻlmadi. Qattiqroq shartni yuqoriga qoʻying:

\`\`\`python
fails = 120
is_admin = True
if fails > 100 and is_admin:
    print("critical")
elif fails > 5:
    print("warning")
else:
    print("normal")
\`\`\`

\`\`\`text
critical
\`\`\`

| Amal | Qachon rost | Misol |
|---|---|---|
| \`and\` | Ikkala shart rost boʻlsa | \`fails > 5 and is_admin\` |
| \`or\` | Kamida bittasi rost boʻlsa | \`hour < 6 or hour > 22\` |
| \`not\` | Shart yolgʻon boʻlsa | \`not is_admin\` |

## Boʻsh joy (indentatsiya) xatosi

\`\`\`python
for port in [22, 80]:
print(port)
\`\`\`

\`\`\`text
  File "check.py", line 2
    print(port)
    ^^^^^
IndentationError: expected an indented block after 'for' statement on line 1
\`\`\`

Python aytyapti: 1-qatordagi \`for\` dan keyin oʻngga surilgan blok kutilgan edi. \`print(port)\` oldiga toʻrtta boʻsh joy qoʻying. Bunday xatoda kodning birorta qatori ham bajarilmaydi, chunki Python avval butun faylni oʻqib chiqadi.

## Eslab qoling va oʻzingizni tekshiring

- Surilgan qatorlar siklga tegishli, surilmagani sikldan keyin bajariladi.
- \`if / elif\` zanjirida eng qattiq shart birinchi turadi.

\`\`\`check
Q: Sikl 22, 80, 443 portlarini aylanadi. Ichida avval if port == 80: break, undan keyin print(port) turibdi. Ekranga nima chiqadi?
A: Faqat 22. 80 ga yetganda break siklni toʻxtatadi va print gacha navbat kelmaydi.
Q: hour = 23. hour < 6 or hour > 22 sharti rostmi? or oʻrniga and yozilsa-chi?
A: or bilan rost, chunki 23 > 22. and bilan bu shart hech qachon rost boʻlmaydi: soat bir paytda 6 dan kichik va 22 dan katta boʻla olmaydi.
\`\`\``,
    ru: `## Что делает цикл на каждом витке

Посчитаем неудачные попытки входа в списке:

\`\`\`python
attempts = ["ok", "fail", "fail"]
fails = 0
for result in attempts:
    if result == "fail":
        fails += 1
print("Fails:", fails)
\`\`\`

\`\`\`text
Fails: 2
\`\`\`

\`\`\`stack
title: Три витка (итерации) и финал
Виток 1 | result = "ok" | Условие ложно. Внутренняя строка пропускается, fails остаётся 0.
Виток 2 | result = "fail" | Условие истинно, fails становится 1.
Виток 3 | result = "fail" | Условие снова истинно, fails становится 2. Список закончился.
После цикла | print("Fails:", fails) | Эта строка без отступа, значит в цикл не входит. Поэтому она выполняется один раз.
\`\`\`

## Блокировка аккаунта: continue и break

После трёх ошибок подряд закроем аккаунт. Верный пароль обнуляет счётчик:

\`\`\`python
attempts = ["fail", "fail", "ok", "fail", "fail", "fail", "ok"]
fails = 0
for result in attempts:
    if result == "ok":
        fails = 0
        continue
    fails += 1
    print("Fails in a row:", fails)
    if fails == 3:
        print("Account locked")
        break
\`\`\`

\`\`\`text
Fails in a row: 1
Fails in a row: 2
Fails in a row: 1
Fails in a row: 2
Fails in a row: 3
Account locked
\`\`\`

- \`continue\` пропускает оставшиеся строки и сразу переходит к следующей попытке.
- \`break\` останавливает цикл совсем. До последнего \`"ok"\` дело даже не доходит.

> В реальных системах аккаунт обычно закрывают **на время**. Иначе злоумышленник мог бы нарочно вводить неверный пароль и лишать человека доступа к его же аккаунту.

## Порядок условий важен

В этом коде есть ошибка, о которой Python не сообщит:

\`\`\`python
fails = 120
if fails > 5:
    print("warning")
elif fails > 100:
    print("critical")
\`\`\`

\`\`\`text
warning
\`\`\`

Python останавливается на первом истинном условии, поэтому даже 120 попыток не стали \`critical\`. Поставьте более строгое условие выше:

\`\`\`python
fails = 120
is_admin = True
if fails > 100 and is_admin:
    print("critical")
elif fails > 5:
    print("warning")
else:
    print("normal")
\`\`\`

\`\`\`text
critical
\`\`\`

| Операция | Когда истинна | Пример |
|---|---|---|
| \`and\` | Истинны оба условия | \`fails > 5 and is_admin\` |
| \`or\` | Истинно хотя бы одно | \`hour < 6 or hour > 22\` |
| \`not\` | Условие ложно | \`not is_admin\` |

## Ошибка отступа

\`\`\`python
for port in [22, 80]:
print(port)
\`\`\`

\`\`\`text
  File "check.py", line 2
    print(port)
    ^^^^^
IndentationError: expected an indented block after 'for' statement on line 1
\`\`\`

Python говорит: после \`for\` в строке 1 ожидался блок с отступом. Поставьте перед \`print(port)\` четыре пробела. При такой ошибке не выполнится ни одна строка программы, потому что Python сначала прочитывает весь файл.

## Запомните и проверьте себя

- Строки с отступом принадлежат циклу, строка без отступа выполняется после него.
- В цепочке \`if / elif\` самое строгое условие стоит первым.

\`\`\`check
Q: Цикл перебирает порты 22, 80, 443. Внутри сначала if port == 80: break, затем print(port). Что появится на экране?
A: Только 22. На 80 сработает break, цикл остановится, и до print очередь не дойдёт.
Q: hour = 23. Истинно ли условие hour < 6 or hour > 22? А если вместо or написать and?
A: С or истинно, потому что 23 > 22. С and оно не будет истинным никогда: час не может быть одновременно меньше 6 и больше 22.
\`\`\``,
  },

  'python-data-structures': {
    uz: `## Roʻyxat: bloklangan manzillar

\`\`\`python
blocked = ["203.0.113.5", "198.51.100.7"]
blocked.append("203.0.113.9")
print(len(blocked))
print("203.0.113.5" in blocked)
print(blocked[-1])
\`\`\`

\`\`\`text
3
True
203.0.113.9
\`\`\`

- \`append\` yangi qiymatni roʻyxat **oxiriga** qoʻshadi.
- \`len\` elementlar sonini beradi.
- \`in\` savol beradi: bunday manzil roʻyxatda bormi?
- \`blocked[-1]\` oxirgi elementni oladi. Manfiy indeks oxiridan sanaydi.

## Lugʻat sanaydi: kim koʻp urindi

Log tahlilidagi eng foydali usul: lugʻatda IP kalit boʻladi, urinishlar soni esa qiymat.

\`\`\`python
ips = ["203.0.113.5", "10.0.0.8", "203.0.113.5"]
counts = {}
for ip in ips:
    counts[ip] = counts.get(ip, 0) + 1
print(counts)
print(max(counts, key=counts.get))
\`\`\`

\`\`\`text
{'203.0.113.5': 2, '10.0.0.8': 1}
203.0.113.5
\`\`\`

\`\`\`stack
title: counts lugʻati qanday toʻladi
Boshida | counts = {} | Lugʻat boʻsh, hali birorta IP uchramagan.
1-aylanish | 203.0.113.5 | Kalit yoʻq, get 0 qaytaradi. 0 + 1 = 1 yoziladi.
2-aylanish | 10.0.0.8 | Bu ham yangi kalit, unga ham 1 yoziladi.
3-aylanish | 203.0.113.5 | Kalit endi bor, get 1 qaytaradi. 1 + 1 = 2 eski qiymat oʻrnini oladi.
\`\`\`

\`max(counts, key=counts.get)\` qiymati eng katta **kalitni** topadi, yaʼni eng faol manzilni.

## Hodisalar jadvali: roʻyxat ichida lugʻatlar

Har bir hodisa alohida lugʻat, hammasi birga roʻyxat boʻladi. Qaysi hisoblarga muvaffaqiyatsiz kirishga urinilganini topamiz:

\`\`\`python
events = [
    {"user": "admin", "result": "fail"},
    {"user": "zarina", "result": "ok"},
    {"user": "admin", "result": "fail"},
    {"user": "root", "result": "fail"},
]
targets = set()
for event in events:
    if event["result"] == "fail":
        targets.add(event["user"])
print(sorted(targets))
\`\`\`

\`\`\`text
['admin', 'root']
\`\`\`

\`admin\` ikki marta uchradi, lekin natijada bitta: \`set\` takrorlarni saqlamaydi.

| Tuzilma | Qachon tanlanadi | Misol |
|---|---|---|
| \`list\` | Tartib muhim, takror boʻlishi mumkin | Urinishlar ketma-ketligi |
| \`dict\` | Kalit boʻyicha tez topish kerak | IP va urinishlar soni |
| \`set\` | Faqat noyob qiymatlar kerak | Nishonga olingan hisoblar |

## KeyError: kalit yoʻq

\`\`\`python
event = {"user": "admin", "result": "fail"}
print(event["ip"])
\`\`\`

\`\`\`text
Traceback (most recent call last):
  File "check.py", line 2, in <module>
    print(event["ip"])
          ~~~~~^^^^^^
KeyError: 'ip'
\`\`\`

Oxirgi qator yoʻq kalitning nomini aytadi. Ikki xil yechim bor:

- Maydon boʻlmasligi **normal** holat boʻlsa: \`event.get("ip", "unknown")\`.
- Maydon **majburiy** boʻlsa, xatoni yashirmang. U log formati oʻzgarganini bildirayotgan boʻlishi mumkin.

## Eslab qoling va oʻzingizni tekshiring

- Sanash qolipi: \`counts[x] = counts.get(x, 0) + 1\`.
- \`{}\` boʻsh lugʻat yaratadi. Boʻsh toʻplam uchun \`set()\` yoziladi.

\`\`\`check
Q: nums = [5, 8], keyin nums.append(3). nums[-1] va len(nums) nechaga teng?
A: Ikkalasi ham 3. Oxirgi element 3 va roʻyxatda endi uchta element bor.
Q: counts = {} boʻlsa, counts["admin"] += 1 nima qiladi?
A: KeyError beradi. += avval eski qiymatni oʻqimoqchi boʻladi, kalit esa hali yoʻq. get bilan yozing.
\`\`\``,
    ru: `## Список: заблокированные адреса

\`\`\`python
blocked = ["203.0.113.5", "198.51.100.7"]
blocked.append("203.0.113.9")
print(len(blocked))
print("203.0.113.5" in blocked)
print(blocked[-1])
\`\`\`

\`\`\`text
3
True
203.0.113.9
\`\`\`

- \`append\` добавляет значение **в конец** списка.
- \`len\` возвращает количество элементов.
- \`in\` задаёт вопрос: есть ли такой адрес в списке?
- \`blocked[-1]\` берёт последний элемент. Отрицательный индекс считает с конца.

## Словарь считает: кто пробовал чаще

Самый полезный приём в анализе логов: ключ словаря - IP-адрес, значение - число попыток.

\`\`\`python
ips = ["203.0.113.5", "10.0.0.8", "203.0.113.5"]
counts = {}
for ip in ips:
    counts[ip] = counts.get(ip, 0) + 1
print(counts)
print(max(counts, key=counts.get))
\`\`\`

\`\`\`text
{'203.0.113.5': 2, '10.0.0.8': 1}
203.0.113.5
\`\`\`

\`\`\`stack
title: Как заполняется словарь counts
В начале | counts = {} | Словарь пуст, ни один IP ещё не встретился.
Виток 1 | 203.0.113.5 | Ключа нет, get возвращает 0. Записывается 0 + 1 = 1.
Виток 2 | 10.0.0.8 | Это тоже новый ключ, для него записывается 1.
Виток 3 | 203.0.113.5 | Ключ уже есть, get возвращает 1. Старое значение заменяется на 1 + 1 = 2.
\`\`\`

\`max(counts, key=counts.get)\` находит **ключ** с самым большим значением, то есть самый активный адрес.

## Таблица событий: словари внутри списка

Каждое событие - отдельный словарь, а все вместе они лежат в списке. Найдём аккаунты, в которые пытались войти безуспешно:

\`\`\`python
events = [
    {"user": "admin", "result": "fail"},
    {"user": "zarina", "result": "ok"},
    {"user": "admin", "result": "fail"},
    {"user": "root", "result": "fail"},
]
targets = set()
for event in events:
    if event["result"] == "fail":
        targets.add(event["user"])
print(sorted(targets))
\`\`\`

\`\`\`text
['admin', 'root']
\`\`\`

\`admin\` встретился дважды, а в результате он один: множество \`set\` не хранит повторы.

| Структура | Когда выбирать | Пример |
|---|---|---|
| \`list\` | Важен порядок, повторы допустимы | Последовательность попыток |
| \`dict\` | Нужно быстро находить по ключу | IP и число попыток |
| \`set\` | Нужны только уникальные значения | Аккаунты, которые атакуют |

## KeyError: такого ключа нет

\`\`\`python
event = {"user": "admin", "result": "fail"}
print(event["ip"])
\`\`\`

\`\`\`text
Traceback (most recent call last):
  File "check.py", line 2, in <module>
    print(event["ip"])
          ~~~~~^^^^^^
KeyError: 'ip'
\`\`\`

Последняя строка называет ключ, которого не хватает. Решений два:

- Если отсутствие поля - **нормальная** ситуация: \`event.get("ip", "unknown")\`.
- Если поле **обязательное**, не прячьте ошибку. Возможно, она говорит, что формат лога изменился.

## Запомните и проверьте себя

- Приём для подсчёта: \`counts[x] = counts.get(x, 0) + 1\`.
- \`{}\` создаёт пустой словарь. Пустое множество пишется как \`set()\`.

\`\`\`check
Q: nums = [5, 8], затем nums.append(3). Чему равны nums[-1] и len(nums)?
A: Оба равны 3. Последний элемент - число 3, и в списке теперь три элемента.
Q: Если counts = {}, что сделает counts["admin"] += 1?
A: Выдаст KeyError. Оператор += сначала читает старое значение, а ключа ещё нет. Используйте get.
\`\`\``,
  },

  'python-functions': {
    uz: `## Chaqiruv paytida nima boʻladi

Karta raqamini yashiradigan kodni funksiyaga olamiz, shunda uni har joyda qayta yozish shart boʻlmaydi:

\`\`\`python
def mask_card(number):
    hidden = "*" * (len(number) - 4)
    return hidden + number[-4:]

safe = mask_card("1111222233334444")
print(safe)
\`\`\`

\`\`\`text
************4444
\`\`\`

\`\`\`flow
title: mask_card chaqirilganda
actors: Asosiy kod, mask_card, Ekran
1->2: mask_card("1111222233334444") | Asosiy kod kutib turadi, Python funksiya ichiga kiradi. Berilgan qiymat number nomini oladi.
2->1: return "************4444" | Natija chaqirilgan joyga qaytadi va safe nomiga yoziladi. hidden oʻzgaruvchisi shu bilan yoʻqoladi.
1->3: print(safe) | Asosiy kod toʻxtagan joyidan davom etadi.
\`\`\`

\`def\` qatorining oʻzi hech narsa hisoblamaydi, u faqat koʻrsatmani eslab qoladi. \`number\` va \`hidden\` faqat funksiya ichida yashaydi: tashqarida \`print(hidden)\` yozsangiz, \`NameError\` chiqadi.

## Standart qiymatli parametr

\`\`\`python
def is_suspicious(fails, limit=5):
    return fails >= limit

print(is_suspicious(4))
print(is_suspicious(4, limit=3))
\`\`\`

\`\`\`text
False
True
\`\`\`

\`limit=5\` - standart qiymat. Uni bermasangiz, 5 ishlatiladi. Administrator hisobi uchun qattiqroq chegara kerak boʻlsa, funksiyani oʻzgartirmaysiz, faqat \`limit=3\` deb chaqirasiz.

## return unutilganda

Eng koʻp uchraydigan xato: funksiya natijani qaytarish oʻrniga ekranga chiqaradi.

\`\`\`python
def count_fails(rows):
    total = rows.count("FAIL")
    print(total)

if count_fails(["FAIL", "OK", "FAIL"]) > 1:
    print("Alert")
\`\`\`

\`\`\`text
2
Traceback (most recent call last):
  File "check.py", line 5, in <module>
    if count_fails(["FAIL", "OK", "FAIL"]) > 1:
       ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: '>' not supported between instances of 'NoneType' and 'int'
\`\`\`

Ekranda 2 koʻrindi, demak hisob toʻgʻri. Lekin \`return\` yoʻq, shuning uchun funksiya \`None\` («hech narsa») qaytardi, \`None > 1\` esa maʼnosiz. Tuzatish: \`print(total)\` oʻrniga \`return total\` yozing, shunda ekranga \`Alert\` chiqadi.

## Chegara holatini sinang

Kodimiz juda qisqa qiymat bilan qanday ishlaydi?

\`\`\`python
def mask_card(number):
    hidden = "*" * (len(number) - 4)
    return hidden + number[-4:]

print(mask_card("1234"))
\`\`\`

\`\`\`text
1234
\`\`\`

Hech narsa yashirilmadi! Xato xabari ham yoʻq, lekin maʼlumot ochiq chiqdi. Qisqa qiymatni toʻliq yopamiz va natijani \`assert\` bilan tekshiramiz:

\`\`\`python
def mask_card(number):
    if len(number) < 12:
        return "*" * len(number)
    return "*" * (len(number) - 4) + number[-4:]

assert mask_card("1234") == "****"
assert mask_card("1111222233334444") == "************4444"
print("All checks passed")
\`\`\`

\`\`\`text
All checks passed
\`\`\`

\`assert\` shart yolgʻon boʻlsa, dasturni \`AssertionError\` bilan toʻxtatadi. Uni sinov uchun ishlating, foydalanuvchi huquqini tekshirish uchun emas: \`python3 -O\` rejimida \`assert\` qatorlari bajarilmaydi.

## Eslab qoling va oʻzingizni tekshiring

- \`return\` natijani kodga beradi, \`print\` faqat odamga koʻrsatadi.
- Funksiyani oddiy, boʻsh va juda qisqa qiymat bilan sinang.

\`\`\`check
Q: def add(a, b=10): return a + b. add(5) va add(5, 1) nima qaytaradi?
A: 15 va 6. Birinchi chaqiruvda b uchun standart 10 olinadi, ikkinchisida 1.
Q: Funksiya ichida avval return "ok", undan keyin print("done") yozilgan. Ekranga done chiqadimi?
A: Yoʻq. return funksiyani darhol tugatadi, undan keyingi qator bajarilmaydi.
\`\`\``,
    ru: `## Что происходит при вызове

Вынесем маскировку карты в функцию, чтобы не писать один и тот же код в каждом месте:

\`\`\`python
def mask_card(number):
    hidden = "*" * (len(number) - 4)
    return hidden + number[-4:]

safe = mask_card("1111222233334444")
print(safe)
\`\`\`

\`\`\`text
************4444
\`\`\`

\`\`\`flow
title: Вызов mask_card по шагам
actors: Основной код, mask_card, Экран
1->2: mask_card("1111222233334444") | Основной код ждёт, Python заходит внутрь функции. Переданное значение получает имя number.
2->1: return "************4444" | Результат возвращается в место вызова и записывается в safe. Переменная hidden на этом исчезает.
1->3: print(safe) | Основной код продолжает с того места, где остановился.
\`\`\`

Сама строка \`def\` ничего не вычисляет, она только запоминает инструкцию. Имена \`number\` и \`hidden\` живут внутри функции: если снаружи написать \`print(hidden)\`, будет \`NameError\`.

## Параметр со значением по умолчанию

\`\`\`python
def is_suspicious(fails, limit=5):
    return fails >= limit

print(is_suspicious(4))
print(is_suspicious(4, limit=3))
\`\`\`

\`\`\`text
False
True
\`\`\`

\`limit=5\` - значение по умолчанию. Если его не передать, возьмётся 5. Когда для администратора нужен порог строже, функцию менять не надо: просто вызовите её с \`limit=3\`.

## Если забыть return

Самая частая ошибка: функция печатает результат вместо того, чтобы вернуть его.

\`\`\`python
def count_fails(rows):
    total = rows.count("FAIL")
    print(total)

if count_fails(["FAIL", "OK", "FAIL"]) > 1:
    print("Alert")
\`\`\`

\`\`\`text
2
Traceback (most recent call last):
  File "check.py", line 5, in <module>
    if count_fails(["FAIL", "OK", "FAIL"]) > 1:
       ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: '>' not supported between instances of 'NoneType' and 'int'
\`\`\`

На экране появилось 2, значит подсчёт верный. Но \`return\` нет, поэтому функция вернула \`None\` («ничего»), а сравнение \`None > 1\` не имеет смысла. Исправление: вместо \`print(total)\` напишите \`return total\`, и на экране появится \`Alert\`.

## Проверяйте крайние случаи

Как наш код поведёт себя с очень коротким значением?

\`\`\`python
def mask_card(number):
    hidden = "*" * (len(number) - 4)
    return hidden + number[-4:]

print(mask_card("1234"))
\`\`\`

\`\`\`text
1234
\`\`\`

Ничего не спрятано! Сообщения об ошибке тоже нет, а данные вышли наружу. Короткое значение закроем целиком и проверим результат через \`assert\`:

\`\`\`python
def mask_card(number):
    if len(number) < 12:
        return "*" * len(number)
    return "*" * (len(number) - 4) + number[-4:]

assert mask_card("1234") == "****"
assert mask_card("1111222233334444") == "************4444"
print("All checks passed")
\`\`\`

\`\`\`text
All checks passed
\`\`\`

Если условие ложно, \`assert\` остановит программу с \`AssertionError\`. Используйте его для тестов, но не для проверки прав пользователя: в режиме \`python3 -O\` строки с \`assert\` не выполняются.

## Запомните и проверьте себя

- \`return\` отдаёт результат коду, \`print\` только показывает его человеку.
- Проверяйте функцию на обычном, пустом и слишком коротком значении.

\`\`\`check
Q: def add(a, b=10): return a + b. Что вернут add(5) и add(5, 1)?
A: 15 и 6. В первом вызове для b берётся значение по умолчанию 10, во втором передано 1.
Q: Внутри функции сначала стоит return "ok", а следующей строкой print("done"). Появится ли done на экране?
A: Нет. return сразу завершает функцию, и строка после него не выполняется.
\`\`\``,
  },

  'python-files-and-errors': {
    uz: `## Faylga yozish va qayta oʻqish

\`\`\`python
with open("access.log", "w") as f:
    f.write("OK ali\\n")
    f.write("FAIL admin\\n")

with open("access.log") as f:
    for number, line in enumerate(f, start=1):
        print(number, line.strip())
\`\`\`

\`\`\`text
1 OK ali
2 FAIL admin
\`\`\`

- \`\\n\` - yangi qator belgisi. \`write\` uni oʻzi qoʻymaydi.
- \`enumerate(f, start=1)\` har bir qatorga tartib raqamini beradi.
- \`strip()\` qator oxiridagi \`\\n\` ni olib tashlaydi. Usiz qatorlar orasida boʻsh joy chiqadi.

\`open\` ning ikkinchi qiymati - rejim. Uni adashtirish qimmatga tushadi:

| Rejim | Nima qiladi | Ehtiyot boʻling |
|---|---|---|
| \`"r"\` | Oʻqiydi (standart rejim) | Fayl boʻlmasa, xato beradi |
| \`"w"\` | Yangidan yozadi | Eski mazmun darhol oʻchadi |
| \`"a"\` | Oxiriga qoʻshadi | Log yuritish uchun mos |
| \`"rb"\` | Baytlarni oʻqiydi | Hash hisoblash uchun kerak |

## Fayl oʻzgarganini hash koʻrsatadi

\`\`\`python
import hashlib

def file_hash(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()

with open("config.txt", "w") as f:
    f.write("port=22")
saved = file_hash("config.txt")

with open("config.txt", "a") as f:
    f.write(" root=yes")
print(saved[:12])
print(file_hash("config.txt")[:12])
print("Changed:", saved != file_hash("config.txt"))
\`\`\`

\`\`\`text
e3dbf556f415
99454b9b3f0d
Changed: True
\`\`\`

Biz faylning SHA-256 hashini saqladik, keyin kimdir sozlamani oʻzgartirdi. Hash butunlay boshqacha chiqdi (ekranda birinchi 12 belgisi koʻrsatilgan). Saqlangan hashni fayl yonida qoldirmang: faylni oʻzgartira olgan odam uni ham almashtiradi.

Ikkinchi matnda bitta harfni oʻzgartiring va hash qanday almashishini koʻring:

\`\`\`lab
hash
\`\`\`

## FileNotFoundError

\`\`\`python
with open("acces.log") as f:
    print(f.read())
\`\`\`

\`\`\`text
Traceback (most recent call last):
  File "check.py", line 1, in <module>
    with open("acces.log") as f:
         ^^^^^^^^^^^^^^^^^
FileNotFoundError: [Errno 2] No such file or directory: 'acces.log'
\`\`\`

Nomda bitta \`s\` tushib qolgan. Nom toʻgʻri boʻlsa, skript qaysi papkadan ishga tushganini tekshiring: Python nisbiy nomni aynan oʻsha papkadan qidiradi.

## Bitta buzuq qator hammasini toʻxtatmasin

\`\`\`python
rows = ["22", "80", "abc", "443"]
ports = []
bad = 0
for row in rows:
    try:
        ports.append(int(row))
    except ValueError:
        bad += 1
print(ports, "bad rows:", bad)
\`\`\`

\`\`\`text
[22, 80, 443] bad rows: 1
\`\`\`

\`\`\`stack
title: "abc" qatorida nima boʻladi
try | int("abc") ishga tushadi | Python bu matnni songa aylantira olmaydi va ValueError chiqaradi. append bajarilmaydi.
except ValueError | Xato turi mos keldi | bad bittaga oshadi. Boshqa turdagi xatoni bu blok ushlamaydi.
Davomi | Keyingi aylanish | Skript toʻxtamaydi va "443" ga oʻtadi.
\`\`\`

Turi koʻrsatilmagan \`except:\` va ichida \`pass\` yozmang. U hamma xatoni yashiradi: skript logni oʻqiy olmasa ham, «hujum yoʻq» deb hisobot beradi.

## Eslab qoling va oʻzingizni tekshiring

- \`"w"\` oʻchirib yozadi, \`"a"\` qoʻshib yozadi.
- Aniq xato turini ushlang va oʻtkazib yuborilgan qatorlarni sanang.

\`\`\`check
Q: Fayl ikki marta "w" rejimida ochildi: avval "A", keyin "B" yozildi. Ichida nima bor?
A: Faqat B. Ikkinchi ochilishda eski mazmun oʻchib ketgan. "a" rejimida AB boʻlardi.
Q: int("80 ") va int("80a") nima beradi?
A: Birinchisi 80, chunki int chetdagi boʻsh joylarni hisobga olmaydi. Ikkinchisi ValueError beradi.
\`\`\``,
    ru: `## Записать в файл и прочитать обратно

\`\`\`python
with open("access.log", "w") as f:
    f.write("OK ali\\n")
    f.write("FAIL admin\\n")

with open("access.log") as f:
    for number, line in enumerate(f, start=1):
        print(number, line.strip())
\`\`\`

\`\`\`text
1 OK ali
2 FAIL admin
\`\`\`

- \`\\n\` - символ новой строки. Сам \`write\` его не добавляет.
- \`enumerate(f, start=1)\` даёт каждой строке порядковый номер.
- \`strip()\` убирает \`\\n\` в конце. Без него между строками появятся пустые.

Второй аргумент \`open\` - режим. Перепутать его дорого:

| Режим | Что делает | Осторожно |
|---|---|---|
| \`"r"\` | Читает (режим по умолчанию) | Если файла нет, будет ошибка |
| \`"w"\` | Пишет заново | Старое содержимое сразу стирается |
| \`"a"\` | Дописывает в конец | Подходит для ведения лога |
| \`"rb"\` | Читает байты | Нужен для подсчёта хеша |

## Хеш показывает, что файл изменился

\`\`\`python
import hashlib

def file_hash(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()

with open("config.txt", "w") as f:
    f.write("port=22")
saved = file_hash("config.txt")

with open("config.txt", "a") as f:
    f.write(" root=yes")
print(saved[:12])
print(file_hash("config.txt")[:12])
print("Changed:", saved != file_hash("config.txt"))
\`\`\`

\`\`\`text
e3dbf556f415
99454b9b3f0d
Changed: True
\`\`\`

Мы сохранили хеш SHA-256, а потом кто-то изменил настройку. Хеш получился совсем другим (на экране первые 12 символов). Не храните сохранённый хеш рядом с файлом: тот, кто смог изменить файл, подменит и его.

Измените одну букву во втором тексте и посмотрите, как поменяется хеш:

\`\`\`lab
hash
\`\`\`

## FileNotFoundError

\`\`\`python
with open("acces.log") as f:
    print(f.read())
\`\`\`

\`\`\`text
Traceback (most recent call last):
  File "check.py", line 1, in <module>
    with open("acces.log") as f:
         ^^^^^^^^^^^^^^^^^
FileNotFoundError: [Errno 2] No such file or directory: 'acces.log'
\`\`\`

В имени потерялась одна буква \`s\`. Если имя верное, проверьте, из какой папки запущен скрипт: относительное имя Python ищет именно в ней.

## Одна битая строка не должна остановить всё

\`\`\`python
rows = ["22", "80", "abc", "443"]
ports = []
bad = 0
for row in rows:
    try:
        ports.append(int(row))
    except ValueError:
        bad += 1
print(ports, "bad rows:", bad)
\`\`\`

\`\`\`text
[22, 80, 443] bad rows: 1
\`\`\`

\`\`\`stack
title: Что происходит на строке "abc"
try | Запускается int("abc") | Python не может превратить этот текст в число и выдаёт ValueError. До append дело не доходит.
except ValueError | Тип ошибки совпал | bad растёт на единицу. Ошибку другого типа этот блок не поймает.
Дальше | Следующий виток | Скрипт не останавливается и переходит к "443".
\`\`\`

Не пишите \`except:\` без типа с \`pass\` внутри. Такой блок прячет любую ошибку: скрипт даже не сможет прочитать лог, но отчитается, что атак нет.

## Запомните и проверьте себя

- \`"w"\` стирает и пишет, \`"a"\` дописывает.
- Ловите конкретный тип ошибки и считайте пропущенные строки.

\`\`\`check
Q: Файл дважды открыли в режиме "w": сначала записали "A", потом "B". Что внутри?
A: Только B. При втором открытии старое содержимое стёрлось. В режиме "a" получилось бы AB.
Q: Что дадут int("80 ") и int("80a")?
A: Первое даст 80, потому что int не обращает внимания на пробелы по краям. Второе выдаст ValueError.
\`\`\``,
  },

  'python-security-scripting': {
    uz: `## Avval logga qarang

Kod yozishdan oldin bir nechta qatorni koʻz bilan oʻqing. Bizning \`access.log\` faylimiz:

\`\`\`text
2026-03-02 09:14:03 OK ali 10.0.0.8
2026-03-02 09:15:11 FAIL admin 203.0.113.5
2026-03-02 09:15:12 FAIL admin 203.0.113.5
2026-03-02 09:15:14 FAIL root 203.0.113.5
2026-03-02 09:20:40 FAIL zarina 10.0.0.21
2026-03-02 09:20:52 OK zarina 10.0.0.21
\`\`\`

Maydonlar boʻsh joy bilan ajratilgan, demak \`line.split()\` qatorni beshta boʻlakka boʻladi:

| Boʻlak | Mazmuni | Misol |
|---|---|---|
| \`parts[0]\`, \`parts[1]\` | Sana va vaqt | \`2026-03-02\`, \`09:15:11\` |
| \`parts[2]\` | Natija | \`FAIL\` |
| \`parts[3]\` | Foydalanuvchi | \`admin\` |
| \`parts[4]\` | IP manzil | \`203.0.113.5\` |

## Qaysi IP koʻp urindi

\`\`\`python
from collections import Counter

fails = Counter()
with open("access.log") as f:
    for line in f:
        parts = line.split()
        if parts[2] == "FAIL":
            fails[parts[4]] += 1

for ip, total in fails.most_common():
    mark = "ALERT" if total >= 3 else "ok"
    print(ip, total, mark)
\`\`\`

\`\`\`text
203.0.113.5 3 ALERT
10.0.0.21 1 ok
\`\`\`

- \`Counter\` - sanash uchun tayyor lugʻat. Yangi kalit unda oʻzi 0 dan boshlanadi.
- \`parts[2] == "FAIL"\` butun qatorni emas, faqat natija maydonini tekshiradi. \`"FAIL" in line\` esa \`FAILOVER\` nomli foydalanuvchining muvaffaqiyatli kirishini ham sanab yuborardi.
- \`most_common()\` natijani kattadan kichikka tartiblaydi.

## Bitta boʻsh qator skriptni yiqitadi

\`\`\`python
lines = ["FAIL admin 203.0.113.5", "", "OK ali 10.0.0.8"]
for line in lines:
    parts = line.split()
    print(parts[2])
\`\`\`

\`\`\`text
203.0.113.5
Traceback (most recent call last):
  File "check.py", line 4, in <module>
    print(parts[2])
          ~~~~~^^^
IndexError: list index out of range
\`\`\`

Boʻsh qatordan \`split()\` boʻsh roʻyxat yasaydi, unda \`parts[2]\` yoʻq. Avval uzunlikni tekshiring:

\`\`\`python
lines = ["FAIL admin 203.0.113.5", "", "OK ali 10.0.0.8"]
skipped = 0
for line in lines:
    parts = line.split()
    if len(parts) != 3:
        skipped += 1
        continue
    print(parts[2])
print("skipped:", skipped)
\`\`\`

\`\`\`text
203.0.113.5
10.0.0.8
skipped: 1
\`\`\`

\`skipped\` ni albatta ekranga chiqaring. Bu son keskin oʻssa, log formati oʻzgargan va skript koʻp narsani koʻrmayapti.

## Raqamdan qarorgacha

\`\`\`flow
title: Signaldan keyin nima boʻladi
actors: Log fayl, Skript, Analitik, Firewall
1->2: Olti qator yozuv | Skript faqat logda bor narsani koʻradi.
2->3: 203.0.113.5: 3 ta FAIL, ALERT | Bu hukm emas, shubha. Uni odam tekshiradi.
3->1: Shu IP dan OK ham bormi? | Eng muhim savol: urinishlardan keyin kimdir ichkariga kira oldimi?
1->3: Yoʻq, faqat FAIL | Kirish boʻlganida, hisobni darhol yopib, parolni almashtirish kerak edi.
3=>4: 203.0.113.5 ni blokla | Qaror, sababi va vaqti yozib qoʻyiladi.
\`\`\`

| Logda koʻringani | Boshqa tushuntirish | Qanday ajratiladi |
|---|---|---|
| Bitta IP, koʻp FAIL | Butun ofis internetga bitta IP orqali chiqadi | Nechta har xil foydalanuvchi bor? |
| FAIL, keyin OK | Odam parolni adashib tergan | Bir-ikki urinish, odatdagi manzil |
| Koʻp IP, har biridan 1 ta FAIL | Parolni koʻp manzildan terish | \`parts[3]\` boʻyicha ham sanang |

Endi oʻzingiz tahlil qiling. Bu log boshqa formatda, lekin savollar oʻsha: qaysi IP va u kira oldimi?

\`\`\`lab
logs
\`\`\`

## Oʻzingizni tekshiring

\`\`\`check
Q: Skriptda total >= 3 oʻrniga total > 3 yozilsa, natija qanday oʻzgaradi?
A: 203.0.113.5 yonida ALERT oʻrniga ok chiqadi, chunki 3 soni 3 dan katta emas. Bitta belgi signalni yoʻqotdi.
Q: Yuzta har xil IP dan admin hisobiga bittadan FAIL keldi. Skript ogohlantiradimi?
A: Yoʻq, har bir IP da faqat 1 ta xato bor. Foydalanuvchi boʻyicha ham sanang: shunda admin 100 ta FAIL bilan ajralib turadi.
\`\`\``,
    ru: `## Сначала посмотрите на лог

Прежде чем писать код, прочитайте глазами несколько строк. Вот наш файл \`access.log\`:

\`\`\`text
2026-03-02 09:14:03 OK ali 10.0.0.8
2026-03-02 09:15:11 FAIL admin 203.0.113.5
2026-03-02 09:15:12 FAIL admin 203.0.113.5
2026-03-02 09:15:14 FAIL root 203.0.113.5
2026-03-02 09:20:40 FAIL zarina 10.0.0.21
2026-03-02 09:20:52 OK zarina 10.0.0.21
\`\`\`

Поля разделены пробелами, значит \`line.split()\` разрежет строку на пять частей:

| Часть | Что в ней | Пример |
|---|---|---|
| \`parts[0]\`, \`parts[1]\` | Дата и время | \`2026-03-02\`, \`09:15:11\` |
| \`parts[2]\` | Результат | \`FAIL\` |
| \`parts[3]\` | Пользователь | \`admin\` |
| \`parts[4]\` | IP-адрес | \`203.0.113.5\` |

## С какого IP пробовали чаще

\`\`\`python
from collections import Counter

fails = Counter()
with open("access.log") as f:
    for line in f:
        parts = line.split()
        if parts[2] == "FAIL":
            fails[parts[4]] += 1

for ip, total in fails.most_common():
    mark = "ALERT" if total >= 3 else "ok"
    print(ip, total, mark)
\`\`\`

\`\`\`text
203.0.113.5 3 ALERT
10.0.0.21 1 ok
\`\`\`

- \`Counter\` - готовый словарь для подсчёта. Новый ключ в нём сам начинается с 0.
- \`parts[2] == "FAIL"\` проверяет только поле результата, а не всю строку. Проверка \`"FAIL" in line\` посчитала бы и успешный вход пользователя с именем \`FAILOVER\`.
- \`most_common()\` сортирует результат от большего к меньшему.

## Одна пустая строка роняет скрипт

\`\`\`python
lines = ["FAIL admin 203.0.113.5", "", "OK ali 10.0.0.8"]
for line in lines:
    parts = line.split()
    print(parts[2])
\`\`\`

\`\`\`text
203.0.113.5
Traceback (most recent call last):
  File "check.py", line 4, in <module>
    print(parts[2])
          ~~~~~^^^
IndexError: list index out of range
\`\`\`

Из пустой строки \`split()\` делает пустой список, и \`parts[2]\` в нём нет. Сначала проверьте длину:

\`\`\`python
lines = ["FAIL admin 203.0.113.5", "", "OK ali 10.0.0.8"]
skipped = 0
for line in lines:
    parts = line.split()
    if len(parts) != 3:
        skipped += 1
        continue
    print(parts[2])
print("skipped:", skipped)
\`\`\`

\`\`\`text
203.0.113.5
10.0.0.8
skipped: 1
\`\`\`

Обязательно выводите \`skipped\`. Если число вдруг выросло, формат лога изменился, и скрипт многого не видит.

## От цифры к решению

\`\`\`flow
title: Что происходит после сигнала
actors: Лог-файл, Скрипт, Аналитик, Файрвол
1->2: Шесть строк записей | Скрипт видит только то, что есть в логе.
2->3: 203.0.113.5: 3 FAIL, ALERT | Это не приговор, а подозрение. Проверяет его человек.
3->1: А есть ли OK с этого IP? | Главный вопрос: удалось ли кому-то войти после этих попыток?
1->3: Нет, только FAIL | Если бы вход был, пришлось бы сразу закрыть аккаунт и сменить пароль.
3=>4: Заблокировать 203.0.113.5 | Решение, его причину и время записывают.
\`\`\`

| Что видно в логе | Другое объяснение | Как отличить |
|---|---|---|
| Один IP, много FAIL | Весь офис выходит в интернет через один IP | Сколько там разных пользователей? |
| FAIL, затем OK | Человек просто опечатался в пароле | Одна-две попытки, привычный адрес |
| Много IP, с каждого по 1 FAIL | Пароль подбирают с множества адресов | Считайте ещё и по \`parts[3]\` |

Теперь разберите лог сами. Формат здесь другой, а вопросы те же: какой IP и удалось ли ему войти?

\`\`\`lab
logs
\`\`\`

## Проверьте себя

\`\`\`check
Q: Что изменится, если вместо total >= 3 написать total > 3?
A: Рядом с 203.0.113.5 вместо ALERT будет ok, потому что 3 не больше 3. Один символ, и сигнал потерян.
Q: Со ста разных IP пришло по одному FAIL на аккаунт admin. Предупредит ли скрипт?
A: Нет, у каждого IP всего одна ошибка. Считайте и по пользователю: тогда admin выделится со 100 FAIL.
\`\`\``,
  },
};
