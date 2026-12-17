/* How to solve each code challenge, in words. The API adds the reference code and
 * serves it only to learners who solved the task or tried it several times.
 * DRAFT text, see CONTENT_REVIEW.md. */
module.exports = {
  "sum-of-evens": {
    uz: "Son juft boʻlsa, `n % 2 == 0`. `sum` ichidagi generator faqat juftlarni oladi, boʻsh roʻyxatda esa `sum` 0 beradi - alohida tekshiruv kerak emas. Manfiy sonlarda ham ishlaydi: `-2 % 2` Python da 0.",
    ru: "Число чётное, если `n % 2 == 0`. Генератор внутри `sum` берёт только чётные, а на пустом списке `sum` сам даёт 0, отдельная проверка не нужна. С отрицательными тоже работает: `-2 % 2` в Python равно 0.",
  },
  "reverse-string": {
    uz: "Kesma `s[::-1]` satrni oxiridan boshiga oʻqiydi: uchinchi son - qadam. Tsikl bilan yozsangiz, har bir belgini natija **boshiga** qoʻshing.",
    ru: "Срез `s[::-1]` читает строку с конца: третье число - шаг. Если писать циклом, добавляйте каждый символ в **начало** результата.",
  },
  "is-palindrome": {
    uz: "Avval satrni tozalang: shartdagi keraksiz belgilarni oling va bir xil registrga keltiring. Keyin uni teskarisi bilan solishtiring. Koʻpchilik tozalash bosqichini unutadi va test yiqiladi.",
    ru: "Сначала приведите строку к чистому виду: уберите лишнее по условию и сделайте один регистр. Потом сравните с её же обратной записью. Чаще всего забывают про очистку, и тест падает.",
  },
  "count-vowels": {
    uz: "Unlilarni `\"aeiou\"` kabi satrda saqlab, `in` bilan tekshiring. Registr haqida unutmang: solishtirishdan oldin `lower()`.",
    ru: "Храните гласные строкой вида `\"aeiou\"` и проверяйте через `in`. Не забудьте про регистр: перед сравнением `lower()`.",
  },
  "mask-card-number": {
    uz: "Oxirgi 4 ta belgi `s[-4:]`, qolgani yulduzchalar: `\"*\" * (len(s) - 4)`. Cheklarda va loglarda karta shunday koʻrsatiladi: toʻliq raqam logga tushsa, bu allaqachon maʼlumot sizishi.",
    ru: "Последние 4 символа - это `s[-4:]`, остальное звёздочки: `\"*\" * (len(s) - 4)`. Так карту показывают в чеках и логах: полный номер в логе - уже утечка.",
  },
  "strong-password": {
    uz: "Har bir talabni alohida tekshiring va `any(...)` ishlating: `any(c.isdigit() for c in s)`. Hamma shartlar `and` bilan bogʻlanadi. Amalda uzunlik belgilar xilma-xilligidan muhimroq.",
    ru: "Проверяйте каждое требование отдельно через `any(...)`: `any(c.isdigit() for c in s)`. Все условия связываются через `and`. На практике длина важнее, чем разнообразие символов.",
  },
  "caesar-cipher": {
    uz: "Harfni 0-25 songa aylantiring, siljitib `% 26` oling va qaytaring: `(ord(ch) - base + shift) % 26 + base`. `base` katta va kichik harflar uchun har xil. Atigi 26 xil kalit bor, shuning uchun shifrni qoʻlda ham ochish mumkin.",
    ru: "Переведите букву в число 0-25, сдвиньте, возьмите `% 26` и верните обратно: `(ord(ch) - base + shift) % 26 + base`. `base` для больших и маленьких букв разная. Ключей всего 26, поэтому шифр вскрывается перебором вручную.",
  },
  "count-failed-logins": {
    uz: "Qatorni `split()` bilan boʻlsangiz, holat ikkinchi, `user=...` uchinchi oʻrinda. `counts.get(user, 0) + 1` birinchi uchrashni ham qamrab oladi. Faqat `FAIL` da yozing - shunda xatosiz foydalanuvchilar lugʻatga tushmaydi.",
    ru: "После `split()` статус стоит вторым, а `user=...` третьим. `counts.get(user, 0) + 1` сам обрабатывает первую встречу. Пишите в словарь только на `FAIL`, тогда пользователи без ошибок в него не попадут.",
  },
  "valid-ipv4": {
    uz: "Nuqta boʻyicha roppa-rosa 4 qism boʻlishi kerak. Har biri faqat raqamlardan iborat, 0-255 oraligʻida. Bosh nolga eʼtibor bering: `\"01\"` shartga koʻra xato, uni `str(int(p)) == p` bilan ushlash oson. `int()` dan oldin `isdigit()` ni tekshiring, aks holda harfda xato chiqadi.",
    ru: "По точкам должно получиться ровно 4 части. Каждая состоит только из цифр и лежит в 0-255. Следите за ведущим нулём: `\"01\"` по условию неверно, его удобно ловить через `str(int(p)) == p`. Перед `int()` проверьте `isdigit()`, иначе на буквах будет ошибка.",
  },
  "most-frequent-word": {
    uz: "Avval lugʻatda sanang, keyin eng kattasini tanlang. Teng boʻlib qolgan holat shartda aytilgan: `min(counts, key=lambda w: (-counts[w], w))` ikkala qoidani birdan beradi.",
    ru: "Сначала посчитайте в словаре, потом выберите максимум. Что делать при равенстве, сказано в условии: `min(counts, key=lambda w: (-counts[w], w))` учитывает оба правила сразу.",
  },
  "balanced-brackets": {
    uz: "Stek ishlating: ochilgan qavsni qoʻying, yopilganida oxirgisini oling va juftligini tekshiring. Ikki tuzoq: yopuvchi kelganda stek boʻsh boʻlishi mumkin va oxirida stek boʻsh qolishi shart. Qavslarni shunchaki sanash `([)]` da xato beradi.",
    ru: "Нужен стек: открывающую скобку кладём, на закрывающей снимаем последнюю и сверяем пару. Две ловушки: стек может быть пуст, когда пришла закрывающая, и он обязан быть пуст в конце. Простой подсчёт скобок ошибётся на `([)]`.",
  },
  "suspicious-ips": {
    uz: "Har bir IP uchun kerakli maʼlumotni lugʻatga yigʻing, keyin shart boʻyicha saralang va tartiblang. Bitta oʻtishda sanash har bir IP uchun logni qayta oʻqishdan ancha tez.",
    ru: "Соберите по каждому IP нужные данные в словарь, потом отберите по условию и отсортируйте. Подсчёт за один проход намного быстрее, чем перечитывать лог для каждого адреса.",
  },
  "run-length-encode": {
    uz: "Oldingi belgini va hisoblagichni eslab boring. Belgi oʻzgarganda yozib qoʻying. Eng koʻp uchraydigan xato - tsikl tugagach oxirgi guruhni yozishni unutish. `itertools.groupby` buni oʻzi qiladi.",
    ru: "Помните предыдущий символ и счётчик, при смене символа записывайте группу. Главная ошибка - забыть записать последнюю группу после цикла. `itertools.groupby` делает это сам.",
  },
  "say-hello": {
    uz: "f-satr oʻzgaruvchini matn ichiga qoʻyadi: `f\"Salom, {name}!\"`. `\"Salom, \" + name + \"!\"` ham toʻgʻri. Eng koʻp uchraydigan xato - `return` oʻrniga `print`: unda funksiya `None` qaytaradi.",
    ru: "f-строка подставляет переменную прямо в текст: `f\"Salom, {name}!\"`. Вариант `\"Salom, \" + name + \"!\"` тоже верный. Частая ошибка - `print` вместо `return`: тогда функция возвращает `None`.",
  },
  "bigger-number": {
    uz: "Agar `a > b` boʻlsa, `a` ni qaytaramiz. `return` funksiyani darhol tugatadi, shuning uchun `else` kerak emas: keyingi qatorga faqat `b` katta yoki teng boʻlganda yetib kelamiz.",
    ru: "Если `a > b`, возвращаем `a`. `return` сразу завершает функцию, поэтому `else` не нужен: до следующей строки доходим только тогда, когда `b` больше или равно.",
  },
  "port-class": {
    uz: "Avval notoʻgʻri qiymatlarni ajratib oling - keyin har bir shart faqat yuqori chegarani tekshiradi. Xatolar odatda chegaralarda boʻladi: 1023, 1024, 49151, 49152. Shularni qoʻlda sinab koʻring.",
    ru: "Сначала отсеките неверные значения, тогда каждому следующему условию достаточно верхней границы. Ошибки обычно прячутся на границах: 1023, 1024, 49151, 49152. Проверьте именно их.",
  },
  "unique-in-order": {
    uz: "`set(ips)` takrorlarni oʻchiradi, lekin tartibni yoʻqotadi. Shuning uchun koʻrilganlarni `set` da saqlaymiz, natijani esa roʻyxatga qoʻshamiz. `set` da qidirish roʻyxat uzun boʻlsa ham tez ishlaydi. Qisqa usul: `list(dict.fromkeys(ips))`.",
    ru: "`set(ips)` уберёт повторы, но потеряет порядок. Поэтому увиденные адреса храним в `set`, а ответ собираем в список. Поиск в `set` быстрый даже на длинном логе. Короткий вариант: `list(dict.fromkeys(ips))`.",
  },
  "luhn-check": {
    uz: "`reversed` bilan oʻngdan yuramiz, `enumerate` esa oʻrinni beradi: toq oʻrinlar (1, 3, 5...) ikkilanadi. 9 ni ayirish ikki xonali sonning raqamlarini qoʻshish bilan bir xil: 14 → 1+4 = 5 = 14-9. Bu tekshiruv faqat xatoni topadi, karta borligini isbotlamaydi.",
    ru: "Идём справа налево через `reversed`, а `enumerate` даёт позицию: нечётные (1, 3, 5...) удваиваем. Вычесть 9 - то же самое, что сложить цифры двузначного числа: 14 → 1+4 = 5 = 14-9. Проверка ловит опечатку, но не доказывает, что карта существует.",
  },
  "parse-log-line": {
    uz: "`split(\" \", 3)` faqat birinchi uchta probelda boʻladi, shuning uchun xabar butunligicha qoladi. Oddiy `split()` xabarni ham soʻzlarga boʻlib yuborardi.",
    ru: "`split(\" \", 3)` режет только по первым трём пробелам, поэтому сообщение остаётся целым. Обычный `split()` разрезал бы на слова и его.",
  },
  "count-levels": {
    uz: "`counts.get(key, 0)` kalit hali yoʻq boʻlsa 0 beradi, shu sabab alohida `if` kerak emas. Avval `upper()` bilan bir xil koʻrinishga keltiring, keyin sanang.",
    ru: "`counts.get(key, 0)` вернёт 0, если ключа ещё нет, поэтому отдельный `if` не нужен. Сначала приведите к одному виду через `upper()`, потом считайте.",
  },
  "top-talkers": {
    uz: "Ikki bosqich: sanash va tartiblash. Kalit `(-son, ip)` ikkala qoidani birdan beradi: minus belgisi sonlarni kamayish boʻyicha, ip esa oʻsish boʻyicha joylashtiradi.",
    ru: "Два шага: посчитать и отсортировать. Ключ `(-число, ip)` даёт оба правила сразу: минус ставит числа по убыванию, а ip идёт по возрастанию.",
  },
  "brute-force-window": {
    uz: "Bu \"sirpanuvchi oyna\" usuli. Har bir IP uchun soʻnggi vaqtlarni saqlaymiz va oynadan chiqib ketganlarini boshidan oʻchiramiz. Qolganlari soni `k` ga yetsa - signal. Haqiqiy SIEM qoidalari ham shunday ishlaydi: \"5 daqiqada 10 ta xato\". Uzun loglar uchun `collections.deque` tezroq.",
    ru: "Это приём «скользящее окно». Для каждого IP храним последние времена и выкидываем из начала те, что вышли за окно. Если осталось не меньше `k`, срабатывает сигнал. Так же устроены правила в настоящих SIEM: «10 ошибок за 5 минут». На длинных логах быстрее `collections.deque`.",
  },
  "merge-incidents": {
    uz: "Boshlanish vaqti boʻyicha tartiblang - shunda har bir yangi oraliqni faqat oxirgi birlashtirilgan oraliq bilan solishtirish yetarli. `max` muhim: ichkaridagi qisqa oraliq hodisaning tugashini qisqartirib yubormasligi kerak.",
    ru: "Отсортируйте по началу, тогда новый интервал достаточно сравнить с последним объединённым. `max` здесь важен: короткий интервал внутри длинного не должен укоротить инцидент.",
  },
  "usable-hosts": {
    uz: "IPv4 manzili 32 bit. Prefiks tarmoqqa tegishli bitlar soni, qolgan `32 - prefix` bit xostlarga qoladi, yaʼni `2 ** (32 - prefix)` ta manzil. Ikkitasi band: birinchisi (tarmoq) va oxirgisi (broadcast).",
    ru: "В адресе IPv4 32 бита. Префикс - это биты сети, на хосты остаётся `32 - prefix` бит, то есть `2 ** (32 - prefix)` адресов. Два из них заняты: первый (адрес сети) и последний (broadcast).",
  },
  "ip-to-number": {
    uz: "Har bir qism - 256 lik sanoq sistemasidagi raqam. Oldingi natijani 256 ga koʻpaytirib, yangi qismni qoʻshamiz. Bitlar bilan ham xuddi shu: `(number << 8) | int(part)`.",
    ru: "Каждая часть - это цифра в системе счисления с основанием 256. Умножаем накопленное на 256 и прибавляем следующую часть. То же самое на битах: `(number << 8) | int(part)`.",
  },
  "same-subnet": {
    uz: "Manzillarni songa aylantirib, xost bitlarini `>> (32 - prefix)` bilan \"surib tashlaymiz\" - faqat tarmoq qismi qoladi. Ular teng boʻlsa, tarmoq bitta. Router paketni toʻgʻridan-toʻgʻri yuborish yoki shlyuzga berishni aynan shunday hal qiladi.",
    ru: "Переводим адреса в числа и сдвигаем биты хоста: `>> (32 - prefix)`, остаётся только часть сети. Если они равны, сеть одна. Именно так компьютер решает, слать пакет напрямую или через шлюз.",
  },
  "first-match-rule": {
    uz: "`break` - butun masala shunda: birinchi mos qoidadan keyin qolganlari oʻqilmaydi. Boshlangʻich qiymat `\"deny\"` esa \"ruxsat berilmagan narsa taqiqlangan\" tamoyilini beradi. Qoidalar tartibini almashtirsangiz, natija ham oʻzgaradi - amaliyotdagi koʻp xatolar shundan.",
    ru: "Вся суть в `break`: после первого подходящего правила остальные не читаются. Начальное значение `\"deny\"` даёт принцип «запрещено всё, что не разрешено». Поменяйте правила местами, и результат изменится: отсюда много ошибок на практике.",
  },
  "defang-url": {
    uz: "Boshidagi 4 ta belgini kesib tashlab, `hxxp` qoʻyamiz - shunda `https` avtomatik `hxxps` boʻladi. `replace(\"http\", \"hxxp\")` butun satrdagi hamma `http` ni almashtirardi, yoʻl ichidagisini ham.",
    ru: "Отрезаем первые 4 символа и ставим `hxxp`: так `https` сам становится `hxxps`. А `replace(\"http\", \"hxxp\")` заменил бы все `http` в строке, включая те, что в пути.",
  },
  "domain-from-url": {
    uz: "Tartib muhim. Avval yoʻl, `?` va `#` ni kesamiz: ulardan keyingi `@` hostga aloqador emas. Keyin oxirgi `@` dan keyingi qismni, keyin portgacha boʻlganini olamiz. Haqiqiy loyihada tayyor `urllib.parse.urlsplit(url).hostname` ni ishlating.",
    ru: "Порядок важен. Сначала отрезаем путь, `?` и `#`: собака после них к хосту не относится. Потом берём часть после последней `@` и отрезаем порт. В реальном проекте берите готовый `urllib.parse.urlsplit(url).hostname`.",
  },
  "lookalike-domain": {
    uz: "Ikkala nomni bir xil \"oddiy\" koʻrinishga keltirib solishtiramiz. Ishonchli domenda ham raqam boʻlishi mumkin (`bank1`), shuning uchun almashtirishni ikkala tomonga qoʻllash kerak. Aniq moslikni birinchi tekshirish haqiqiy domenni soxta deb belgilashdan saqlaydi.",
    ru: "Приводим оба имени к одному «простому» виду и сравниваем. В доверенном домене тоже могут быть цифры (`bank1`), поэтому замену делаем с обеих сторон. Точное совпадение проверяем первым, чтобы не объявить подделкой настоящий домен.",
  },
  "parse-query": {
    uz: "`partition(\"=\")` faqat birinchi `=` da boʻladi va har doim uchta qism qaytaradi, hatto `=` boʻlmasa ham. Shuning uchun `token=a=b=c` ham, `debug` ham xatosiz ishlaydi. `split(\"=\")` bu yerda xato berardi.",
    ru: "`partition(\"=\")` режет только по первому `=` и всегда возвращает три части, даже если `=` нет. Поэтому и `token=a=b=c`, и `debug` обрабатываются без ошибок. Обычный `split(\"=\")` здесь бы сломался.",
  },
  "escape-html": {
    uz: "`&` birinchi almashtirilishi shart. Aks holda `<` dan hosil boʻlgan `&lt;` ichidagi `&` ikkinchi marta almashib, `&amp;lt;` boʻlib qoladi. Haqiqiy loyihada tayyor vositani ishlating: `html.escape` yoki shablonlarning avtomatik ekranlashi.",
    ru: "`&` обязательно меняем первым. Иначе в уже готовом `&lt;` знак `&` заменится ещё раз и получится `&amp;lt;`. В реальном проекте берите готовое: `html.escape` или автоэкранирование шаблонизатора.",
  },
  "safe-path": {
    uz: "Chuqurlikni sanaymiz: papka +1, `..` -1. Noldan pastga tushgan zahoti - chiqib ketish. Faqat oxirgi natijani tekshirish yetarli emas: `a/../../a/b.txt` oxirida musbat, lekin yoʻlda tashqariga chiqqan. `\"..\" in path` tekshiruvi esa `..hidden` nomli oddiy faylni ham rad etardi. Haqiqiy kodda yoʻlni `os.path.realpath` bilan ochib, asosiy papka bilan solishtiring.",
    ru: "Считаем глубину: папка +1, `..` -1. Ушли ниже нуля - значит, вышли наружу. Проверить только итог мало: у `a/../../a/b.txt` он положительный, но по дороге путь вышел за папку. А проверка `\"..\" in path` запретила бы и обычный файл `..hidden`. В рабочем коде раскройте путь через `os.path.realpath` и сравните с базовой папкой.",
  },
  "can-access": {
    uz: "`roles.get(role, [])` nomaʼlum rolda xato bermaydi va hech narsaga ruxsat bermaydi - xavfsiz standart holat shu. Funksiya oxiridagi `return False` ham shuning uchun: aniq ruxsat topilmasa, javob \"yoʻq\".",
    ru: "`roles.get(role, [])` не падает на неизвестной роли и ничего ей не разрешает: это и есть безопасное поведение по умолчанию. Поэтому же в конце стоит `return False`: нет явного разрешения - ответ «нет».",
  },
  "hex-to-text": {
    uz: "`range(0, len(code), 2)` ikkitadan qadam tashlaydi, `int(juftlik, 16)` sonni, `chr` harfni beradi. Tayyor yoʻl: `bytes.fromhex(code).decode()`. Eslab qoling: hex - bu kodlash, shifrlash emas, uni kalitsiz hamma ocha oladi.",
    ru: "`range(0, len(code), 2)` шагает по два символа, `int(пара, 16)` даёт число, `chr` - букву. Готовый путь: `bytes.fromhex(code).decode()`. Запомните: hex - это кодирование, а не шифрование, его прочитает любой без ключа.",
  },
  "xor-bytes": {
    uz: "`i % len(key)` kalitni aylana boʻylab takrorlaydi. XOR ikki marta qoʻllansa yoʻqoladi: `(a ^ k) ^ k == a`. Qisqa takrorlanuvchi kalit zaif: matnni bilgan odam kalitni topa oladi. Haqiqiy himoya uchun AES-GCM kabi tayyor algoritmlarni ishlating.",
    ru: "`i % len(key)` гоняет ключ по кругу. Двойной XOR сам себя отменяет: `(a ^ k) ^ k == a`. Короткий повторяющийся ключ слабый: зная кусок текста, легко вычислить ключ. Для настоящей защиты берите готовое, например AES-GCM.",
  },
  "weak-hashes": {
    uz: "Roʻyxatdagi parollarni **bir marta** hashlab, `set` ga solamiz, keyin har bir foydalanuvchini tez tekshiramiz. Bu yoʻl ishlashining sababi - tuz yoʻqligi: bir xil parol hammada bir xil hash beradi. Tuz va sekin algoritm (bcrypt, Argon2) bilan bunday ommaviy tekshiruv ishlamaydi, shuning uchun ular kerak.",
    ru: "Хешируем пароли из списка **один раз**, складываем в `set` и быстро сверяем каждого пользователя. Это работает только потому, что нет соли: одинаковый пароль даёт всем одинаковый хеш. С солью и медленным алгоритмом (bcrypt, Argon2) такая массовая проверка не пройдёт, для этого они и нужны.",
  },
  "vigenere": {
    uz: "Kalit uchun alohida hisoblagich (`used`) yuritamiz va uni faqat harf shifrlanganda oshiramiz - eng koʻp uchraydigan xato shu yerda. `% 26` alifbo oxiridan boshiga qaytaradi. Shifr qariyb uch asr \"ochilmas\" hisoblangan, bugun esa uni harflar chastotasi orqali soniyalarda ochishadi.",
    ru: "Для ключа заводим отдельный счётчик (`used`) и увеличиваем его только на буквах: чаще всего ошибаются именно тут. `% 26` возвращает с конца алфавита в начало. Шифр около трёх веков считали невзламываемым, а сегодня его вскрывают по частоте букв за секунды.",
  },
  "chmod-string": {
    uz: "Har bir raqam uchta bitdan yigʻilgan: 4 - oʻqish, 2 - yozish, 1 - ishga tushirish. `n & 4` oʻqish biti yoqilganini tekshiradi. Uchta raqam - egasi, guruh va qolganlar.",
    ru: "Каждая цифра собрана из трёх битов: 4 - чтение, 2 - запись, 1 - запуск. `n & 4` проверяет, включён ли бит чтения. Три цифры - это владелец, группа и остальные.",
  },
  "login-users": {
    uz: "Qatorni `:` boʻyicha boʻlib, kerakli ikki maydonni olamiz. `uid` ni songa aylantirish shart: satrlarda `\"999\" > \"1000\"`. `endswith` bir nechta variantni kortejda qabul qiladi. Audit paytida bu roʻyxatdagi notanish nom - birinchi savol.",
    ru: "Режем строку по `:` и берём два нужных поля. `uid` обязательно переводим в число: у строк `\"999\" > \"1000\"`. `endswith` принимает сразу несколько вариантов кортежем. На аудите незнакомое имя в этом списке - первый повод для вопросов.",
  },
  "sql-admins": {
    uz: "`WHERE` qatorlarni saralaydi, `ORDER BY` tartiblaydi. SQL da matn **bitta** qoʻshtirnoqda yoziladi: `'admin'`. Audit odatda shu savoldan boshlanadi: kimda ortiqcha huquq bor?",
    ru: "`WHERE` отбирает строки, `ORDER BY` сортирует. Текст в SQL пишется в **одинарных** кавычках: `'admin'`. С этого вопроса обычно начинают аудит: у кого лишние права?",
  },
  "sql-no-mfa": {
    uz: "`ORDER BY role, name` avval rol boʻyicha, rollar teng boʻlsa ism boʻyicha tartiblaydi. `SELECT` dagi ustunlar tartibi bilan `ORDER BY` tartibi bir-biriga bogʻliq emas.",
    ru: "`ORDER BY role, name` сортирует по роли, а при одинаковой роли по имени. Порядок столбцов в `SELECT` и порядок в `ORDER BY` друг от друга не зависят.",
  },
  "sql-foreign-failures": {
    uz: "Ikkala shart `AND` bilan bogʻlanadi. \"Teng emas\" - `<>`. Vaqt `YYYY-MM-DD HH:MM` koʻrinishida saqlangani uchun uni matn sifatida tartiblash ham toʻgʻri ishlaydi.",
    ru: "Оба условия связываем через `AND`. «Не равно» - это `<>`. Время записано как `ГГГГ-ММ-ДД ЧЧ:ММ`, поэтому даже сортировка по тексту даёт верный порядок.",
  },
  "sql-latest-logins": {
    uz: "`DESC` - kamayish tartibi, `LIMIT 3` - faqat uchta qator. `LIMIT` har doim tartiblashdan keyin ishlaydi; `ORDER BY` boʻlmasa, qaysi uchtasi chiqishini hech kim kafolatlamaydi.",
    ru: "`DESC` - по убыванию, `LIMIT 3` - только три строки. `LIMIT` срабатывает после сортировки; без `ORDER BY` никто не обещает, какие именно три строки вы получите.",
  },
  "sql-failures-per-ip": {
    uz: "`GROUP BY ip` bir xil IP li qatorlarni bitta guruhga yigʻadi, `COUNT(*)` guruhdagi qatorlarni sanaydi. `WHERE` guruhlashdan **oldin** ishlaydi, shuning uchun muvaffaqiyatli kirishlar hisobga kirmaydi.",
    ru: "`GROUP BY ip` собирает строки с одинаковым IP в группу, `COUNT(*)` считает строки в ней. `WHERE` срабатывает **до** группировки, поэтому успешные входы в счёт не попадают.",
  },
  "sql-noisy-ips": {
    uz: "Guruh boʻyicha shart `HAVING` da yoziladi: `WHERE` paytida guruhlar hali yoʻq. Qisqasi: `WHERE` qatorlarni, `HAVING` guruhlarni saralaydi. SIEM dagi \"N tadan koʻp xato\" qoidasi shu soʻrovning oʻzi.",
    ru: "Условие на группу пишется в `HAVING`: в момент `WHERE` групп ещё нет. Коротко: `WHERE` отбирает строки, `HAVING` - группы. Правило «больше N ошибок» в SIEM - это ровно такой запрос.",
  },
  "sql-open-alerts": {
    uz: "Alifbo boʻyicha tartib `high, low, medium` berardi. `CASE` har bir darajaga raqam beradi va shu raqam boʻyicha tartiblaymiz. Ochiq signali yoʻq daraja natijada umuman chiqmaydi.",
    ru: "По алфавиту вышло бы `high, low, medium`. `CASE` присваивает каждому уровню номер, по нему и сортируем. Уровень без открытых сигналов в результат просто не попадёт.",
  },
  "sql-who-logged-in": {
    uz: "`JOIN ... ON` ikki jadvalni kalit orqali bogʻlaydi: `users.id = logins.user_id`. Qisqa nomlar (`l`, `u`) qaysi ustun qaysi jadvaldan ekanini koʻrsatadi - `id` ikkalasida ham bor.",
    ru: "`JOIN ... ON` связывает таблицы по ключу: `users.id = logins.user_id`. Короткие имена (`l`, `u`) показывают, чей это столбец: `id` есть в обеих таблицах.",
  },
  "sql-never-logged-in": {
    uz: "`LEFT JOIN` hamma foydalanuvchini qoldiradi, juftligi topilmaganida `logins` ustunlari `NULL` boʻladi. `ok = 1` shartini aynan `ON` ga yozing: `WHERE` da u `NULL` li qatorlarni oʻchirib yuborardi. Boshqa yoʻl - `NOT EXISTS`.",
    ru: "`LEFT JOIN` оставляет всех пользователей, а где пары не нашлось, столбцы `logins` равны `NULL`. Условие `ok = 1` пишите именно в `ON`: в `WHERE` оно выкинуло бы строки с `NULL`. Другой путь - `NOT EXISTS`.",
  },
  "sql-risky-accounts": {
    uz: "`JOIN` har bir signal uchun bitta qator beradi, `GROUP BY` ularni foydalanuvchi boʻyicha yigʻadi. `u.id` boʻyicha guruhlash muhim: bir xil ismli ikki kishi aralashib ketmasligi kerak.",
    ru: "`JOIN` даёт строку на каждый сигнал, `GROUP BY` собирает их по пользователю. Группировать важно по `u.id`: иначе два человека с одинаковым именем сольются в одного.",
  },
  "sql-breached": {
    uz: "Har bir muvaffaqiyatli kirish uchun ichki soʻrov undan **oldingi** xatolarni sanaydi: oʻsha foydalanuvchi, oʻsha IP. Bu bogʻlangan ichki soʻrov: u tashqi qatorning (`ok`) qiymatlaridan foydalanadi. Bunday natija chiqsa, akkaunt buzilgan deb hisoblanadi: sessiyani yoping va parolni almashtiring.",
    ru: "Для каждого успешного входа подзапрос считает ошибки **до** него: тот же пользователь, тот же IP. Это связанный подзапрос: он берёт значения из внешней строки (`ok`). Если такой запрос что-то вернул, аккаунт считают взломанным: закрывают сессии и меняют пароль.",
  },
  "sql-two-countries": {
    uz: "Kunni `substr(at, 1, 10)` yoki `date(at)` beradi. `COUNT(DISTINCT country)` takrorlarni emas, har xil davlatlarni sanaydi. Buni \"imkonsiz sayohat\" deyishadi. VPN ham shunday koʻrinadi, shuning uchun bu hukm emas, tekshirish uchun sabab.",
    ru: "День даёт `substr(at, 1, 10)` или `date(at)`. `COUNT(DISTINCT country)` считает разные страны, а не строки. Такой признак называют «невозможным перемещением». VPN выглядит так же, поэтому это повод проверить, а не приговор.",
  },
};
