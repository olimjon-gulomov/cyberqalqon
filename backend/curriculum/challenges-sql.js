/* SQL challenges over one small security database. The learner sees the "main"
 * data; hidden tests run the same query on the other sets, so an answer typed in
 * by hand fails. `expected` is recomputed by backend/test/challenges.test.js.
 * People and addresses are fictional (RFC 5737 ranges). DRAFT text (needs_review). */
const COLUMNS = {
  users: ["id","name","role","city","mfa"],
  logins: ["id","user_id","ip","country","ok","at"],
  alerts: ["id","user_id","severity","kind","status"],
};

const DATA = {
  main: {
    users: [
      [1,"Aziz","admin","Tashkent",1],
      [2,"Malika","admin","Samarkand",0],
      [3,"Bobur","analyst","Tashkent",1],
      [4,"Nilufar","accountant","Bukhara",0],
      [5,"Sardor","developer","Tashkent",0],
      [6,"Kamola","intern","Nukus",0],
    ],
    logins: [
      [1,1,"10.0.0.5","UZ",1,"2026-03-01 08:55"],
      [2,2,"10.0.0.8","UZ",1,"2026-03-01 09:02"],
      [3,5,"203.0.113.7","NL",0,"2026-03-01 09:10"],
      [4,5,"203.0.113.7","NL",0,"2026-03-01 09:11"],
      [5,5,"203.0.113.7","NL",0,"2026-03-01 09:12"],
      [6,5,"203.0.113.7","NL",1,"2026-03-01 09:13"],
      [7,3,"10.0.0.6","UZ",0,"2026-03-01 09:20"],
      [8,3,"10.0.0.6","UZ",1,"2026-03-01 09:21"],
      [9,4,"198.51.100.4","DE",0,"2026-03-02 02:14"],
      [10,5,"10.0.0.9","UZ",1,"2026-03-01 17:40"],
      [11,4,"10.0.0.7","UZ",1,"2026-03-02 09:05"],
      [12,2,"198.51.100.4","DE",0,"2026-03-02 02:16"],
    ],
    alerts: [
      [1,5,"high","brute force","open"],
      [2,5,"high","new country","open"],
      [3,4,"medium","new country","open"],
      [4,3,"low","failed login","closed"],
      [5,2,"medium","new country","closed"],
      [6,2,"high","admin without MFA","open"],
    ],
  },
  alt: {
    users: [
      [1,"Zafar","admin","Andijan",0],
      [2,"Dilnoza","admin","Tashkent",0],
      [3,"Jasur","developer","Fergana",1],
      [4,"Aziza","analyst","Tashkent",1],
    ],
    logins: [
      [1,3,"192.0.2.10","US",0,"2026-04-10 01:00"],
      [2,3,"192.0.2.10","US",0,"2026-04-10 01:01"],
      [3,3,"192.0.2.10","US",0,"2026-04-10 01:02"],
      [4,3,"192.0.2.10","US",0,"2026-04-10 01:03"],
      [5,1,"10.1.0.2","UZ",1,"2026-04-10 08:30"],
      [6,1,"192.0.2.44","TR",1,"2026-04-10 12:00"],
      [7,2,"10.1.0.3","UZ",1,"2026-04-10 08:31"],
      [8,2,"10.1.0.3","UZ",1,"2026-04-11 08:29"],
      [9,1,"192.0.2.44","TR",0,"2026-04-12 12:00"],
      [10,3,"192.0.2.10","US",1,"2026-04-09 23:00"],
    ],
    alerts: [
      [1,3,"high","brute force","open"],
      [2,1,"low","new country","open"],
      [3,1,"low","new device","open"],
      [4,2,"medium","admin without MFA","closed"],
    ],
  },
  small: {
    users: [
      [7,"Otabek","intern","Termez",1],
      [8,"Lola","accountant","Khiva",0],
    ],
    logins: [
      [1,8,"198.51.100.9","KZ",0,"2026-05-01 10:00"],
      [2,8,"198.51.100.9","KZ",0,"2026-05-01 10:01"],
      [3,8,"198.51.100.9","KZ",0,"2026-05-01 10:02"],
      [4,8,"10.2.0.1","UZ",1,"2026-05-01 10:03"],
      [5,8,"198.51.100.9","KZ",1,"2026-05-01 10:05"],
    ],
    alerts: [],
  },
};

const CHALLENGES = [
  {
    slug: "sql-admins", language: "sql", difficulty: "easy", points: 10, tags: ["select","where"],
    entry: "query", module: "sql-basics", needs_review: true,
    title: {
      uz: "Administratorlar roʻyxati",
      ru: "Список администраторов",
    },
    statement: {
      uz: "Roli `admin` boʻlgan hamma foydalanuvchining ismini chiqaring. Ustun: `name`. Ism boʻyicha alifbo tartibida.",
      ru: "Выведите имена всех пользователей с ролью `admin`. Столбец: `name`. Сортировка по имени.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT name\nFROM users\nWHERE role = 'admin'\nORDER BY name;",
    tests: [
      { args: ["main"], expected: [["Aziz"],["Malika"]], hidden: false },
      { args: ["alt"], expected: [["Dilnoza"],["Zafar"]], hidden: true },
      { args: ["small"], expected: [], hidden: true },
    ],
  },
  {
    slug: "sql-no-mfa", language: "sql", difficulty: "easy", points: 10, tags: ["select","where"],
    entry: "query", module: "sql-basics", needs_review: true,
    title: {
      uz: "MFA yoqilmagan",
      ru: "У кого не включена MFA",
    },
    statement: {
      uz: "Ikki bosqichli kirishi oʻchiq (`mfa = 0`) foydalanuvchilarni toping. Ustunlar: `name`, `role`. Avval rol, keyin ism boʻyicha tartiblang.",
      ru: "Найдите пользователей без двухфакторного входа (`mfa = 0`). Столбцы: `name`, `role`. Сортировка по роли, затем по имени.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT name, role\nFROM users\nWHERE mfa = 0\nORDER BY role, name;",
    tests: [
      { args: ["main"], expected: [["Nilufar","accountant"],["Malika","admin"],["Sardor","developer"],["Kamola","intern"]], hidden: false },
      { args: ["alt"], expected: [["Dilnoza","admin"],["Zafar","admin"]], hidden: true },
      { args: ["small"], expected: [["Lola","accountant"]], hidden: true },
    ],
  },
  {
    slug: "sql-foreign-failures", language: "sql", difficulty: "easy", points: 15, tags: ["where","and"],
    entry: "query", module: "sql-basics", needs_review: true,
    title: {
      uz: "Chet eldan xato urinishlar",
      ru: "Неудачные входы из-за границы",
    },
    statement: {
      uz: "Oʻzbekistondan tashqaridan (`country` `UZ` emas) boʻlgan muvaffaqiyatsiz (`ok = 0`) kirishlarni chiqaring. Ustunlar: `at`, `ip`, `country`. Vaqt boʻyicha.",
      ru: "Выведите неудачные входы (`ok = 0`) не из Узбекистана (`country` не `UZ`). Столбцы: `at`, `ip`, `country`. Сортировка по времени.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT at, ip, country\nFROM logins\nWHERE ok = 0 AND country <> 'UZ'\nORDER BY at;",
    tests: [
      { args: ["main"], expected: [["2026-03-01 09:10","203.0.113.7","NL"],["2026-03-01 09:11","203.0.113.7","NL"],["2026-03-01 09:12","203.0.113.7","NL"],["2026-03-02 02:14","198.51.100.4","DE"],["2026-03-02 02:16","198.51.100.4","DE"]], hidden: false },
      { args: ["alt"], expected: [["2026-04-10 01:00","192.0.2.10","US"],["2026-04-10 01:01","192.0.2.10","US"],["2026-04-10 01:02","192.0.2.10","US"],["2026-04-10 01:03","192.0.2.10","US"],["2026-04-12 12:00","192.0.2.44","TR"]], hidden: true },
      { args: ["small"], expected: [["2026-05-01 10:00","198.51.100.9","KZ"],["2026-05-01 10:01","198.51.100.9","KZ"],["2026-05-01 10:02","198.51.100.9","KZ"]], hidden: true },
    ],
  },
  {
    slug: "sql-latest-logins", language: "sql", difficulty: "easy", points: 10, tags: ["order by","limit"],
    entry: "query", module: "sql-basics", needs_review: true,
    title: {
      uz: "Oxirgi uchta kirish",
      ru: "Последние три входа",
    },
    statement: {
      uz: "Eng soʻnggi uchta **muvaffaqiyatli** kirishni chiqaring, yangisi birinchi. Ustunlar: `at`, `ip`.",
      ru: "Выведите три последних **успешных** входа, сначала самый новый. Столбцы: `at`, `ip`.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT at, ip\nFROM logins\nWHERE ok = 1\nORDER BY at DESC\nLIMIT 3;",
    tests: [
      { args: ["main"], expected: [["2026-03-02 09:05","10.0.0.7"],["2026-03-01 17:40","10.0.0.9"],["2026-03-01 09:21","10.0.0.6"]], hidden: false },
      { args: ["alt"], expected: [["2026-04-11 08:29","10.1.0.3"],["2026-04-10 12:00","192.0.2.44"],["2026-04-10 08:31","10.1.0.3"]], hidden: true },
      { args: ["small"], expected: [["2026-05-01 10:05","198.51.100.9"],["2026-05-01 10:03","10.2.0.1"]], hidden: true },
    ],
  },
  {
    slug: "sql-failures-per-ip", language: "sql", difficulty: "medium", points: 20, tags: ["group by","count"],
    entry: "query", module: "sql-basics", needs_review: true,
    title: {
      uz: "Har bir IP dan nechta xato?",
      ru: "Сколько ошибок с каждого IP?",
    },
    statement: {
      uz: "Har bir IP uchun muvaffaqiyatsiz kirishlar sonini hisoblang. Ustunlar: `ip`, son. Avval koʻpi, teng boʻlsa IP boʻyicha.",
      ru: "Посчитайте неудачные входы с каждого IP. Столбцы: `ip`, количество. Сначала большее, при равенстве по IP.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT ip, COUNT(*) AS failures\nFROM logins\nWHERE ok = 0\nGROUP BY ip\nORDER BY failures DESC, ip;",
    tests: [
      { args: ["main"], expected: [["203.0.113.7",3],["198.51.100.4",2],["10.0.0.6",1]], hidden: false },
      { args: ["alt"], expected: [["192.0.2.10",4],["192.0.2.44",1]], hidden: true },
      { args: ["small"], expected: [["198.51.100.9",3]], hidden: true },
    ],
  },
  {
    slug: "sql-noisy-ips", language: "sql", difficulty: "medium", points: 20, tags: ["group by","having"],
    entry: "query", module: "siem-and-alerts", needs_review: true,
    title: {
      uz: "Uch va undan koʻp xato",
      ru: "Три ошибки и больше",
    },
    statement: {
      uz: "Kamida 3 ta muvaffaqiyatsiz kirish boʻlgan IP larni toping. Ustun: `ip`. IP boʻyicha tartiblang.",
      ru: "Найдите IP, с которых было не меньше 3 неудачных входов. Столбец: `ip`. Сортировка по IP.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT ip\nFROM logins\nWHERE ok = 0\nGROUP BY ip\nHAVING COUNT(*) >= 3\nORDER BY ip;",
    tests: [
      { args: ["main"], expected: [["203.0.113.7"]], hidden: false },
      { args: ["alt"], expected: [["192.0.2.10"]], hidden: true },
      { args: ["small"], expected: [["198.51.100.9"]], hidden: true },
    ],
  },
  {
    slug: "sql-open-alerts", language: "sql", difficulty: "medium", points: 20, tags: ["group by","case"],
    entry: "query", module: "siem-and-alerts", needs_review: true,
    title: {
      uz: "Ochiq signallar hisobi",
      ru: "Сводка открытых сигналов",
    },
    statement: {
      uz: "Ochiq (`status = 'open'`) signallarni muhimligi boʻyicha sanang. Ustunlar: `severity`, son. Tartib: `high`, `medium`, `low`.",
      ru: "Посчитайте открытые (`status = 'open'`) сигналы по важности. Столбцы: `severity`, количество. Порядок: `high`, `medium`, `low`.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT severity, COUNT(*)\nFROM alerts\nWHERE status = 'open'\nGROUP BY severity\nORDER BY CASE severity WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END;",
    tests: [
      { args: ["main"], expected: [["high",3],["medium",1]], hidden: false },
      { args: ["alt"], expected: [["high",1],["low",2]], hidden: true },
      { args: ["small"], expected: [], hidden: true },
    ],
  },
  {
    slug: "sql-who-logged-in", language: "sql", difficulty: "medium", points: 20, tags: ["join"],
    entry: "query", module: "sql-basics", needs_review: true,
    title: {
      uz: "Kim va qayerdan kirdi?",
      ru: "Кто и откуда вошёл?",
    },
    statement: {
      uz: "Muvaffaqiyatli kirishlarni foydalanuvchi ismi bilan chiqaring. Ustunlar: `name`, `country`, `at`. Vaqt boʻyicha.",
      ru: "Выведите успешные входы вместе с именем пользователя. Столбцы: `name`, `country`, `at`. Сортировка по времени.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT u.name, l.country, l.at\nFROM logins l\nJOIN users u ON u.id = l.user_id\nWHERE l.ok = 1\nORDER BY l.at;",
    tests: [
      { args: ["main"], expected: [["Aziz","UZ","2026-03-01 08:55"],["Malika","UZ","2026-03-01 09:02"],["Sardor","NL","2026-03-01 09:13"],["Bobur","UZ","2026-03-01 09:21"],["Sardor","UZ","2026-03-01 17:40"],["Nilufar","UZ","2026-03-02 09:05"]], hidden: false },
      { args: ["alt"], expected: [["Jasur","US","2026-04-09 23:00"],["Zafar","UZ","2026-04-10 08:30"],["Dilnoza","UZ","2026-04-10 08:31"],["Zafar","TR","2026-04-10 12:00"],["Dilnoza","UZ","2026-04-11 08:29"]], hidden: true },
      { args: ["small"], expected: [["Lola","UZ","2026-05-01 10:03"],["Lola","KZ","2026-05-01 10:05"]], hidden: true },
    ],
  },
  {
    slug: "sql-never-logged-in", language: "sql", difficulty: "medium", points: 25, tags: ["left join","null"],
    entry: "query", module: "sql-basics", needs_review: true,
    title: {
      uz: "Hech qachon kirmaganlar",
      ru: "Ни разу не вошли",
    },
    statement: {
      uz: "Birorta ham **muvaffaqiyatli** kirishi boʻlmagan foydalanuvchilarni toping: ularning akkaunti ehtimol keraksiz. Ustun: `name`. Ism boʻyicha.",
      ru: "Найдите пользователей без единого **успешного** входа: возможно, их аккаунты не нужны. Столбец: `name`. Сортировка по имени.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT u.name\nFROM users u\nLEFT JOIN logins l ON l.user_id = u.id AND l.ok = 1\nWHERE l.id IS NULL\nORDER BY u.name;",
    tests: [
      { args: ["main"], expected: [["Kamola"]], hidden: false },
      { args: ["alt"], expected: [["Aziza"]], hidden: true },
      { args: ["small"], expected: [["Otabek"]], hidden: true },
    ],
  },
  {
    slug: "sql-risky-accounts", language: "sql", difficulty: "medium", points: 25, tags: ["join","distinct"],
    entry: "query", module: "broken-access-control", needs_review: true,
    title: {
      uz: "Xavf ostidagi akkauntlar",
      ru: "Аккаунты под угрозой",
    },
    statement: {
      uz: "MFA si oʻchiq **va** ochiq signali bor foydalanuvchilarni toping. Ustunlar: `name`, ochiq signallar soni. Ism boʻyicha.",
      ru: "Найдите пользователей, у которых выключена MFA **и** есть открытые сигналы. Столбцы: `name`, число открытых сигналов. Сортировка по имени.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT u.name, COUNT(*)\nFROM users u\nJOIN alerts a ON a.user_id = u.id\nWHERE u.mfa = 0 AND a.status = 'open'\nGROUP BY u.id, u.name\nORDER BY u.name;",
    tests: [
      { args: ["main"], expected: [["Malika",1],["Nilufar",1],["Sardor",2]], hidden: false },
      { args: ["alt"], expected: [["Zafar",2]], hidden: true },
      { args: ["small"], expected: [], hidden: true },
    ],
  },
  {
    slug: "sql-breached", language: "sql", difficulty: "hard", points: 40, tags: ["subquery","security"],
    entry: "query", module: "incident-response", needs_review: true,
    title: {
      uz: "Parol topildimi?",
      ru: "Пароль подобрали?",
    },
    statement: {
      uz: "Eng xavfli belgi: koʻp xatodan keyin muvaffaqiyatli kirish. **Bitta IP dan** kamida 3 marta xato qilib, **keyin** (vaqti kattaroq) shu IP dan muvaffaqiyatli kirgan foydalanuvchilarni toping.\n\nUstunlar: `name`, `ip`. Ism boʻyicha, takrorlarsiz.",
      ru: "Самый опасный признак: успешный вход после серии ошибок. Найдите пользователей, у которых **с одного IP** было не меньше 3 ошибок, а **потом** (позже по времени) с того же IP - успешный вход.\n\nСтолбцы: `name`, `ip`. Сортировка по имени, без повторов.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT DISTINCT u.name, ok.ip\nFROM logins ok\nJOIN users u ON u.id = ok.user_id\nWHERE ok.ok = 1\n  AND (\n    SELECT COUNT(*)\n    FROM logins bad\n    WHERE bad.user_id = ok.user_id AND bad.ip = ok.ip\n      AND bad.ok = 0 AND bad.at < ok.at\n  ) >= 3\nORDER BY u.name;",
    tests: [
      { args: ["main"], expected: [["Sardor","203.0.113.7"]], hidden: false },
      { args: ["alt"], expected: [], hidden: true },
      { args: ["small"], expected: [["Lola","198.51.100.9"]], hidden: true },
    ],
  },
  {
    slug: "sql-two-countries", language: "sql", difficulty: "hard", points: 35, tags: ["group by","having","distinct"],
    entry: "query", module: "incident-response", needs_review: true,
    title: {
      uz: "Bir kunda ikki davlat",
      ru: "Две страны за один день",
    },
    statement: {
      uz: "Bir kunda bir nechta davlatdan **muvaffaqiyatli** kirgan foydalanuvchilarni toping: odam bunchalik tez koʻcha olmaydi. Ustunlar: `name`, kun (`YYYY-MM-DD`). Kun, keyin ism boʻyicha.",
      ru: "Найдите пользователей, которые за один день **успешно** вошли из нескольких стран: человек не перемещается так быстро. Столбцы: `name`, день (`ГГГГ-ММ-ДД`). Сортировка по дню, затем по имени.",
    },
    constraints: {
      uz: "Ustunlar tartibi va saralash shartdagidek boʻlsin. Bitta `SELECT` soʻrovi yozing.",
      ru: "Порядок столбцов и сортировка - как в условии. Напишите один запрос `SELECT`.",
    },
    starter: "-- users, logins, alerts\nSELECT ",
    reference: "SELECT u.name, substr(l.at, 1, 10) AS day\nFROM logins l\nJOIN users u ON u.id = l.user_id\nWHERE l.ok = 1\nGROUP BY u.id, u.name, day\nHAVING COUNT(DISTINCT l.country) > 1\nORDER BY day, u.name;",
    tests: [
      { args: ["main"], expected: [["Sardor","2026-03-01"]], hidden: false },
      { args: ["alt"], expected: [["Zafar","2026-04-10"]], hidden: true },
      { args: ["small"], expected: [["Lola","2026-05-01"]], hidden: true },
    ],
  },
];

module.exports = { COLUMNS, DATA, CHALLENGES };
