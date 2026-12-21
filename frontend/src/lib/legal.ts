import type { Lang } from './i18n';

/**
 * Long-form legal copy, kept out of the UI dictionary because it is prose, not
 * chrome. Structured so both locales share one renderer and stay in lockstep.
 * Uzbek is the source text; Russian is a direct translation.
 */
export type LegalKind = 'privacy' | 'terms';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDoc {
  title: string;
  updated: string;
  intro: string[];
  sections: LegalSection[];
  note: string;
}

const NOTE_UZ =
  'Ushbu matn texnik topshiriq asosida tayyorlangan va huquqiy tekshiruvdan oʻtmagan. Ishga tushirishdan oldin huquqchi tomonidan koʻrib chiqilishi lozim.';
const NOTE_RU =
  'Этот текст подготовлен на основе технического задания и не проходил юридическую проверку. Перед запуском его должен проверить юрист.';

const NOTE_EN =
  'This text was prepared from a technical brief and has not been through legal review. A lawyer should review it before launch.';

export const LEGAL: Record<LegalKind, Record<Lang, LegalDoc>> = {
  privacy: {
    uz: {
      title: 'Maxfiylik siyosati',
      updated: 'Oxirgi tahrir: 2026',
      intro: [
        'CyberQalqon oʻquvchilarni kiber xavfsizlik boʻyicha dars va topshiriqlar orqali oʻqitish uchun moʻljallangan taʼlim platformasi. Quyida platforma qanday maʼlumot toʻplashi va u qayerga yuborilishi bayon qilingan.',
      ],
      sections: [
        {
          heading: 'Qanday maʼlumot saqlanadi',
          paragraphs: [],
          bullets: [
            'Roʻyxatdan oʻtishda: username, elektron pochta manzili, ism va parolning xesh koʻrinishi (bcrypt)',
            'Parol hech qachon ochiq koʻrinishda saqlanmaydi',
            'Oʻquv faoliyati: javoblar, bajarilgan darslar, nazorat natijalari, XP, seriya va yutuqlar',
            'Kod masalalarini topshirganingizda: kodingiz va natija hisobingiz bilan birga saqlanadi',
            'Brauzeringizda: kirish tokeni, til va mavzu sozlamalari, tugallanmagan kod qoralamasi',
            'Yosh guruhi (masalan, 8-12), agar tanlasangiz. Tugʻilgan sana soʻralmaydi va saqlanmaydi',
            'Telefon raqami talab qilinmaydi va yigʻilmaydi',
          ],
        },
        {
          heading: 'Nima uchun ishlatiladi',
          paragraphs: [
            'Maʼlumotlar faqat platformaning ishlashi uchun ishlatiladi: hisobga kirish, darslar koʻrsatish, javoblar baholanishi, taraqqiyotni saqlash va reytingni shakllantirish. Elektron pochta faqat parolni tiklash xatini yuborish uchun ishlatiladi.',
          ],
        },
        {
          heading: 'Reyting',
          paragraphs: [
            'Reyting ochiq. Ismingiz va XP miqdoringiz boshqa foydalanuvchilarga koʻrinadi. Profil sozlamalarida reytingda koʻrinmaslikni tanlashingiz mumkin.',
          ],
        },
        {
          heading: 'Bolalar va oʻsmirlar',
          paragraphs: [
            'Yosh guruhini tanlash ixtiyoriy va faqat mos oʻquv yoʻlini koʻrsatish uchun xizmat qiladi. 13 yoshgacha boʻlgan bolalar uchun hisobni ota-onasi yoki vasiysi ochishi tavsiya etiladi; 1-4 yosh boʻlimi ota-onalar uchun yozilgan.',
            'Bolalar va oʻsmirlar (18 yoshgacha) hisobi hech qachon ommaviy reytingda koʻrsatilmaydi va 13 yoshgacha kod topshiriqlari berilmaydi. Bu qoidalar serverda ham tekshiriladi.',
          ],
        },
        {
          heading: 'Uchinchi tomon xizmatlari',
          paragraphs: [
            'Quyidagi xizmatlar bilan aloqa qilinadi. Hech qanday reklama yoki kuzatuv skriptlari yuklanmaydi va maʼlumotlar sotilmaydi.',
          ],
          bullets: [
            'Parol tekshiruvi: roʻyxatdan oʻtishda Have I Been Pwned xizmati parol oshkor boʻlgan-boʻlmaganini aytadi. Parolning oʻzi yuborilmaydi: faqat SHA-1 xeshining dastlabki 5 belgisi yuboriladi',
            'Kod masalalari: Python ishga tushirish fayllari (Pyodide) jsDelivr tarmogʻidan yuklanadi. Kodingiz qurilmangizda bajariladi',
            'Joylashtirish: sayt GitHub Pages da, server va maʼlumotlar bazasi Render da joylashgan',
            'Parolni tiklash xati Resend xizmati orqali yuboriladi (sozlangan boʻlsa)',
          ],
        },
        {
          heading: 'Oʻchirish',
          paragraphs: [
            'Hisobingizni profil sozlamalaridan istalgan vaqtda butunlay oʻchirishingiz mumkin. Barcha oʻquv maʼlumotlari, topshirilgan kodlar va reytingdagi yozuvlar oʻchiriladi.',
          ],
        },
      ],
      note: NOTE_UZ,
    },
    ru: {
      title: 'Политика конфиденциальности',
      updated: 'Последнее изменение: 2026',
      intro: [
        'CyberQalqon - образовательная платформа для обучения кибербезопасности с помощью уроков и заданий. Ниже описано, какие данные собирает платформа и куда они передаются.',
      ],
      sections: [
        {
          heading: 'Какие данные хранятся',
          paragraphs: [],
          bullets: [
            'При регистрации: username, адрес электронной почты, имя и хеш пароля (bcrypt)',
            'Пароль никогда не хранится в открытом виде',
            'Учебная активность: ответы, пройденные уроки, результаты проверок, XP, серия и достижения',
            'При отправке решений задач на код: ваш код и результат сохраняются в аккаунте',
            'В вашем браузере: токен входа, настройки языка и темы, черновик незавершённого кода',
            'Возрастная группа (например, 8-12), если вы её выберете. Дата рождения не запрашивается и не хранится',
            'Номер телефона не требуется и не собирается',
          ],
        },
        {
          heading: 'Для чего используется',
          paragraphs: [
            'Данные используются только для работы платформы: вход в аккаунт, показ уроков, проверка ответов, сохранение прогресса и формирование рейтинга. Электронная почта используется только для отправки письма со ссылкой на сброс пароля.',
          ],
        },
        {
          heading: 'Рейтинг',
          paragraphs: [
            'Рейтинг открыт. Ваше имя и количество XP видят другие пользователи. В настройках профиля можно отключить показ в рейтинге.',
          ],
        },
        {
          heading: 'Дети и подростки',
          paragraphs: [
            'Выбор возрастной группы необязателен и нужен только для показа подходящего пути обучения. Для детей до 13 лет аккаунт рекомендуется создавать родителю или опекуну; раздел для возраста 1-4 написан для родителей.',
            'Аккаунты детей и подростков (до 18 лет) никогда не показываются в публичном рейтинге, а детям до 13 лет не предлагаются задачи с кодом. Эти правила проверяются и на сервере.',
          ],
        },
        {
          heading: 'Сторонние сервисы',
          paragraphs: [
            'Платформа обращается к перечисленным ниже сервисам. Реклама и скрипты отслеживания не загружаются, данные не продаются.',
          ],
          bullets: [
            'Проверка пароля: при регистрации сервис Have I Been Pwned сообщает, встречался ли пароль в утечках. Сам пароль не отправляется: передаются только первые 5 символов SHA-1 хеша',
            'Задачи на код: файлы для запуска Python (Pyodide) загружаются из сети jsDelivr. Ваш код выполняется на вашем устройстве',
            'Размещение: сайт находится на GitHub Pages, сервер и база данных на Render',
            'Письмо для сброса пароля отправляется через сервис Resend (если он настроен)',
          ],
        },
        {
          heading: 'Удаление',
          paragraphs: [
            'Вы можете в любой момент полностью удалить аккаунт в настройках профиля. Все учебные данные, отправленный код и записи в рейтинге будут удалены.',
          ],
        },
      ],
      note: NOTE_RU,
    },
    en: {
      title: 'Privacy Policy',
      updated: 'Last updated: 2026',
      intro: [
        'CyberQalqon is an educational platform that teaches cybersecurity through lessons and tasks. This page describes what data the platform collects and where it is sent.',
      ],
      sections: [
        {
          heading: 'What data is stored',
          paragraphs: [],
          bullets: [
            'At registration: username, email address, name and a password hash (bcrypt)',
            'The password is never stored in plain text',
            'Learning activity: answers, completed lessons, check results, XP, streak and achievements',
            'When you submit solutions to code tasks: your code and the result are saved in your account',
            'In your browser: the sign-in token, language and theme settings, and drafts of unfinished code',
            'Your age group (for example, 8-12), if you choose one. Date of birth is not requested and not stored',
            'A phone number is not required and not collected',
          ],
        },
        {
          heading: 'What it is used for',
          paragraphs: [
            'Data is used only to run the platform: signing in, showing lessons, checking answers, saving progress and building the leaderboard. Your email is used only to send the password reset link.',
          ],
        },
        {
          heading: 'Leaderboard',
          paragraphs: [
            'The leaderboard is public. Other users can see your name and your XP. You can turn off your appearance on the leaderboard in your profile settings.',
          ],
        },
        {
          heading: 'Children and teenagers',
          paragraphs: [
            'Choosing an age group is optional and is used only to show a suitable learning path. For children under 13, we recommend that a parent or guardian creates the account. The section for ages 1-4 is written for parents.',
            'Accounts of children and teenagers (under 18) are never shown on the public leaderboard, and children under 13 are not offered code tasks. These rules are also enforced on the server.',
          ],
        },
        {
          heading: 'Third-party services',
          paragraphs: [
            'The platform uses the services listed below. No advertising or tracking scripts are loaded, and data is not sold.',
          ],
          bullets: [
            'Password check: at registration, the Have I Been Pwned service tells us whether a password has appeared in data leaks. The password itself is not sent: only the first 5 characters of its SHA-1 hash are',
            'Code tasks: the files needed to run Python (Pyodide) are loaded from the jsDelivr network. Your code runs on your own device',
            'Hosting: the website is on GitHub Pages, and the server and database are on Render',
            'The password reset email is sent through the Resend service (if it is configured)',
          ],
        },
        {
          heading: 'Deletion',
          paragraphs: [
            'You can delete your account completely at any time in your profile settings. All learning data, submitted code and leaderboard entries will be deleted.',
          ],
        },
      ],
      note: NOTE_EN,
    },
  },
  terms: {
    uz: {
      title: 'Foydalanish shartlari',
      updated: 'Oxirgi tahrir: 2026',
      intro: [],
      sections: [
        {
          heading: 'Platforma nima uchun',
          paragraphs: [
            'CyberQalqon - oʻquv quroli. U maʼlumotnoma, ilmiy maʼlumotnoma yoki professional sertifikat emas. Platforma professional kiberxavfsizlik malakasi bermaydi.',
          ],
        },
        {
          heading: 'Oʻquv materiallari',
          paragraphs: [
            'Darslar va savollar oʻquv maqsadida yozilgan. Materiallarni koʻpaytirish, tahrirlash yoki boshqa manbalarda ishlatishda ularning manbasini koʻrsating.',
          ],
        },
        {
          heading: 'Etik hatti',
          paragraphs: [],
          bullets: [
            'Platformani oʻquv maqsadida ishlatish',
            'Boshqa foydalanuvchilarning hisoblari yoki natijalariga aralashmaslik',
            'Botlar yoki avtomatik soʻrovlar orqali reytingni sunʼiy oshirishga urinish',
          ],
        },
        {
          heading: 'Reyting',
          paragraphs: [
            'Reyting natijalar avtomatik hisoblanadi. Texnik nosozlik yoki xato natija aniqlansa, platforma reytingni tuzatish huquqini saqlaydi.',
          ],
        },
        {
          heading: 'Mavjudlik',
          paragraphs: [
            'Platforma begona va oʻzgarish mumkin. Modullar, XP qiymatlari va reyting qoidalari oʻzgartirilishi mumkin.',
          ],
        },
      ],
      note: NOTE_UZ,
    },
    ru: {
      title: 'Условия использования',
      updated: 'Последнее изменение: 2026',
      intro: [],
      sections: [
        {
          heading: 'Назначение платформы',
          paragraphs: [
            'CyberQalqon - учебный инструмент. Это не справочник, не академическое пособие и не профессиональный сертификат. Платформа не даёт профессиональной квалификации в области кибербезопасности.',
          ],
        },
        {
          heading: 'Учебные материалы',
          paragraphs: [
            'Уроки и вопросы написаны в учебных целях. При копировании, редактировании или использовании материалов в других источниках указывайте их источник.',
          ],
        },
        {
          heading: 'Кодекс этики',
          paragraphs: [],
          bullets: [
            'Использовать платформу в учебных целях',
            'Не вмешиваться в аккаунты или результаты других пользователей',
            'Не пытаться искусственно поднять рейтинг с помощью ботов или автоматических запросов',
          ],
        },
        {
          heading: 'Рейтинг',
          paragraphs: [
            'Рейтинг рассчитывается автоматически. При обнаружении технической неисправности или ошибочного результата платформа сохраняет право скорректировать рейтинг.',
          ],
        },
        {
          heading: 'Доступность',
          paragraphs: [
            'Платформа доступна и может меняться. Модули, значения XP и правила рейтинга могут изменяться.',
          ],
        },
      ],
      note: NOTE_RU,
    },
    en: {
      title: 'Terms of Use',
      updated: 'Last updated: 2026',
      intro: [],
      sections: [
        {
          heading: 'Purpose of the platform',
          paragraphs: [
            'CyberQalqon is a learning tool. It is not a reference work, an academic textbook or a professional certificate. The platform does not provide a professional qualification in cybersecurity.',
          ],
        },
        {
          heading: 'Learning materials',
          paragraphs: [
            'Lessons and questions are written for educational purposes. If you copy, edit or use the materials in other sources, credit their source.',
          ],
        },
        {
          heading: 'Code of ethics',
          paragraphs: [],
          bullets: [
            'Use the platform for learning',
            'Do not interfere with other users\' accounts or results',
            'Do not try to raise your leaderboard rank artificially with bots or automated requests',
          ],
        },
        {
          heading: 'Leaderboard',
          paragraphs: [
            'The leaderboard is calculated automatically. If a technical fault or an incorrect result is found, the platform reserves the right to correct the leaderboard.',
          ],
        },
        {
          heading: 'Availability',
          paragraphs: [
            'The platform is available as is and may change. Modules, XP values and leaderboard rules may be changed.',
          ],
        },
      ],
      note: NOTE_EN,
    },
  },
};
