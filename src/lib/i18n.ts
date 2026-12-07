export type Lang = 'ru' | 'kk' | 'en';
export type Tri = { ru: string; kk: string; en: string };
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'kk', label: 'ҚАЗ' },
  { code: 'ru', label: 'РУС' },
  { code: 'en', label: 'ENG' },
];

export const tr = (t: Tri | undefined, lang: Lang) => (t ? t[lang] || t.ru : '');

const D = {
  // Навигация
  'nav.home': { ru: 'Главная', kk: 'Басты бет', en: 'Home' },
  'nav.planner': { ru: 'AI-планировщик', kk: 'AI-жоспарлаушы', en: 'AI planner' },
  'nav.map': { ru: 'Карта', kk: 'Карта', en: 'Map' },
  'nav.risk': { ru: 'Риск', kk: 'Тәуекел', en: 'Risk' },
  'nav.weather': { ru: 'Погода', kk: 'Ауа райы', en: 'Weather' },
  'nav.assistant': { ru: 'AI-помощник', kk: 'AI-көмекші', en: 'AI assistant' },
  'nav.sos': { ru: 'SOS', kk: 'SOS', en: 'SOS' },
  'nav.simulator': { ru: 'Симулятор', kk: 'Симулятор', en: 'Simulator' },
  'nav.dashboard': { ru: 'Кабинет', kk: 'Кабинет', en: 'Dashboard' },
  'nav.admin': { ru: 'Админ', kk: 'Әкімші', en: 'Admin' },
  'nav.offline': { ru: 'Офлайн-инструкции', kk: 'Офлайн нұсқаулар', en: 'Offline guide' },
  'nav.return': { ru: 'Таймер возвращения', kk: 'Оралу таймері', en: 'Return timer' },
  'nav.test': { ru: 'Тест знаний', kk: 'Білім тесті', en: 'Knowledge test' },
  'nav.survey': { ru: 'Анкета', kk: 'Сауалнама', en: 'Survey' },
  'nav.results': { ru: 'Результаты исследования', kk: 'Зерттеу нәтижелері', en: 'Study results' },
  'nav.login': { ru: 'Войти', kk: 'Кіру', en: 'Sign in' },
  'nav.logout': { ru: 'Выйти', kk: 'Шығу', en: 'Sign out' },

  // Общие
  'common.demo': { ru: 'Демо-данные', kk: 'Демо деректер', en: 'Demo data' },
  'common.real': { ru: 'Реальные данные', kk: 'Нақты деректер', en: 'Real data' },
  'common.loading': { ru: 'Загрузка…', kk: 'Жүктелуде…', en: 'Loading…' },
  'common.error': { ru: 'Ошибка', kk: 'Қате', en: 'Error' },
  'common.save': { ru: 'Сохранить', kk: 'Сақтау', en: 'Save' },
  'common.delete': { ru: 'Удалить', kk: 'Жою', en: 'Delete' },
  'common.cancel': { ru: 'Отмена', kk: 'Болдырмау', en: 'Cancel' },
  'common.route': { ru: 'Маршрут', kk: 'Маршрут', en: 'Route' },
  'common.offline': { ru: 'Нет соединения с интернетом. Доступны сохранённые инструкции и SOS.', kk: 'Интернет байланысы жоқ. Сақталған нұсқаулар мен SOS қолжетімді.', en: 'No internet connection. Saved guides and SOS are still available.' },
  'common.disclaimer': {
    ru: 'Mountain Rescue AI — учебный инструмент. Он не гарантирует безопасность и не заменяет спасательные службы, гидов и официальные предупреждения. В экстренной ситуации звоните 112.',
    kk: 'Mountain Rescue AI — оқу құралы. Ол қауіпсіздікке кепілдік бермейді және құтқару қызметтерін, гидтерді, ресми ескертулерді алмастырмайды. Төтенше жағдайда 112-ге қоңырау шалыңыз.',
    en: 'Mountain Rescue AI is a learning tool. It does not guarantee safety and does not replace rescue services, guides or official warnings. In an emergency call 112.',
  },
  'common.difficulty': { ru: 'Сложность', kk: 'Күрделілігі', en: 'Difficulty' },
  'common.maxElev': { ru: 'Макс. высота', kk: 'Ең биік нүкте', en: 'Max elevation' },
  'common.length': { ru: 'Длина', kk: 'Ұзындығы', en: 'Length' },
  'common.duration': { ru: 'Время', kk: 'Уақыты', en: 'Duration' },
  'common.gain': { ru: 'Набор высоты', kk: 'Биіктік жинау', en: 'Elevation gain' },
  'common.approx': { ru: 'ориентировочно', kk: 'шамамен', en: 'approx.' },
  'common.loginRequired': { ru: 'Войдите, чтобы сохранять результаты.', kk: 'Нәтижелерді сақтау үшін кіріңіз.', en: 'Sign in to save results.' },

  // Главная
  'home.kicker': { ru: 'Безопасность в горах Алматы', kk: 'Алматы тауларындағы қауіпсіздік', en: 'Safety in the Almaty mountains' },
  'home.title': { ru: 'Горы — в часе от города. Погода в них — своя.', kk: 'Тау — қаладан бір сағаттық жерде. Ондағы ауа райы — басқаша.', en: 'The mountains are an hour from the city. Their weather is their own.' },
  'home.subtitle': {
    ru: 'Реальная погода, прозрачная оценка риска, AI-помощник, SOS с координатами и 3D-тренажёр решений — в одном приложении.',
    kk: 'Нақты ауа райы, ашық тәуекел бағасы, AI-көмекші, координаталы SOS және 3D шешім тренажері — бір қосымшада.',
    en: 'Real weather, transparent risk scoring, an AI assistant, SOS with coordinates and a 3D decision trainer — in one app.',
  },
  'home.ctaPlan': { ru: 'Подобрать маршрут', kk: 'Маршрут таңдау', en: 'Find a route' },
  'home.ctaSim': { ru: 'Пройти симулятор', kk: 'Симуляторды өту', en: 'Try the simulator' },
  'home.why': { ru: 'Почему это важно', kk: 'Бұл неге маңызды', en: 'Why it matters' },
  'home.whyText': {
    ru: 'Горы Заилийского Алатау начинаются прямо у города: на популярные тропы выходят тысячи людей, часто без подготовки, в лёгкой одежде и без учёта быстрой смены погоды. Цель проекта — помочь туристу заранее оценить условия и отработать правильные решения.',
    kk: 'Іле Алатауы қаланың дәл іргесінен басталады: танымал соқпақтарға мыңдаған адам жиі дайындықсыз, жеңіл киіммен және ауа райының тез өзгеруін ескермей шығады. Жобаның мақсаты — туристке жағдайды алдын ала бағалауға және дұрыс шешімдерді жаттықтыруға көмектесу.',
    en: 'The Trans-Ili Alatau starts right at the city edge: thousands of people go up popular trails, often unprepared, lightly dressed and not expecting fast weather changes. The project helps hikers assess conditions in advance and practise good decisions.',
  },

  // Авторизация
  'auth.title': { ru: 'Вход в личный кабинет', kk: 'Жеке кабинетке кіру', en: 'Sign in to your account' },
  'auth.email': { ru: 'Email', kk: 'Email', en: 'Email' },
  'auth.password': { ru: 'Пароль (мин. 8 символов)', kk: 'Құпиясөз (кемі 8 таңба)', en: 'Password (min. 8 chars)' },
  'auth.name': { ru: 'Имя', kk: 'Аты', en: 'Name' },
  'auth.signin': { ru: 'Войти', kk: 'Кіру', en: 'Sign in' },
  'auth.signup': { ru: 'Зарегистрироваться', kk: 'Тіркелу', en: 'Create account' },
  'auth.switchToSignup': { ru: 'Нет аккаунта? Регистрация', kk: 'Аккаунт жоқ па? Тіркелу', en: 'No account? Sign up' },
  'auth.switchToSignin': { ru: 'Уже есть аккаунт? Войти', kk: 'Аккаунт бар ма? Кіру', en: 'Have an account? Sign in' },
  'auth.demo': { ru: 'Продолжить в демо-режиме', kk: 'Демо режимде жалғастыру', en: 'Continue in demo mode' },
  'auth.demoNote': {
    ru: 'Supabase не настроен: данные будут храниться только в этом браузере.',
    kk: 'Supabase бапталмаған: деректер тек осы браузерде сақталады.',
    en: 'Supabase is not configured: data will be stored only in this browser.',
  },
  'auth.checkEmail': { ru: 'Проверьте почту для подтверждения регистрации.', kk: 'Тіркелуді растау үшін поштаңызды тексеріңіз.', en: 'Check your email to confirm sign-up.' },

  // Риск
  'risk.title': { ru: 'AI Risk Analysis — оценка риска', kk: 'AI Risk Analysis — тәуекелді бағалау', en: 'AI Risk Analysis' },
  'risk.method': {
    ru: 'Метод: прозрачная система правил (баллы по факторам). Это не обученная ML-модель и не прогноз несчастного случая — это подсказка, на что обратить внимание.',
    kk: 'Әдіс: ашық ережелер жүйесі (факторлар бойынша ұпайлар). Бұл оқытылған ML-модель емес және жазатайым оқиғаның болжамы емес — назар аударатын нәрселерге көмекші.',
    en: 'Method: a transparent rule system (points per factor). It is not a trained ML model and not an accident prediction — it is a prompt for what to pay attention to.',
  },
  'risk.calc': { ru: 'Рассчитать риск', kk: 'Тәуекелді есептеу', en: 'Calculate risk' },
  'risk.level.low': { ru: 'Низкий', kk: 'Төмен', en: 'Low' },
  'risk.level.moderate': { ru: 'Умеренный', kk: 'Орташа', en: 'Moderate' },
  'risk.level.high': { ru: 'Высокий', kk: 'Жоғары', en: 'High' },
  'risk.level.extreme': { ru: 'Очень высокий', kk: 'Өте жоғары', en: 'Very high' },
  'risk.experience': { ru: 'Опыт в горах', kk: 'Таудағы тәжірибе', en: 'Mountain experience' },
  'risk.fitness': { ru: 'Физическая подготовка (1–5)', kk: 'Дене дайындығы (1–5)', en: 'Fitness (1–5)' },
  'risk.equipment': { ru: 'Снаряжение', kk: 'Жабдық', en: 'Equipment' },
  'risk.group': { ru: 'Человек в группе', kk: 'Топтағы адам саны', en: 'People in group' },
  'risk.start': { ru: 'Время выхода', kk: 'Шығу уақыты', en: 'Start time' },
  'risk.date': { ru: 'Дата', kk: 'Күні', en: 'Date' },
  'risk.told': { ru: 'Сообщил(а) маршрут близким', kk: 'Маршрутты жақындарыма айттым', en: 'Told someone my route' },

  // Погода
  'weather.title': { ru: 'Погода в горах', kk: 'Таудағы ауа райы', en: 'Mountain weather' },
  'weather.source': { ru: 'Источник: Open-Meteo (модельный прогноз, реальные данные API)', kk: 'Дереккөз: Open-Meteo (модельдік болжам, нақты API деректері)', en: 'Source: Open-Meteo (model forecast, live API data)' },
  'weather.cached': { ru: 'Показаны сохранённые данные — могут быть устаревшими', kk: 'Сақталған деректер көрсетілген — ескірген болуы мүмкін', en: 'Showing saved data — may be outdated' },
  'weather.updated': { ru: 'Обновлено', kk: 'Жаңартылды', en: 'Updated' },
  'weather.temp': { ru: 'Температура', kk: 'Температура', en: 'Temperature' },
  'weather.feels': { ru: 'Ощущается', kk: 'Сезіледі', en: 'Feels like' },
  'weather.wind': { ru: 'Ветер', kk: 'Жел', en: 'Wind' },
  'weather.gusts': { ru: 'Порывы', kk: 'Екпін', en: 'Gusts' },
  'weather.precip': { ru: 'Вероятность осадков', kk: 'Жауын-шашын ықтималдығы', en: 'Precip. probability' },
  'weather.humidity': { ru: 'Влажность', kk: 'Ылғалдылық', en: 'Humidity' },
  'weather.uv': { ru: 'UV-индекс', kk: 'УК индексі', en: 'UV index' },
  'weather.next24': { ru: 'Ближайшие 24 часа', kk: 'Алдағы 24 сағат', en: 'Next 24 hours' },
  'weather.days': { ru: 'Прогноз на 7 дней', kk: '7 күндік болжам', en: '7-day forecast' },
  'weather.place': { ru: 'Точка', kk: 'Нүкте', en: 'Location' },
  'weather.note': {
    ru: 'Прогноз модели для координаты точки; в горах фактические условия меняются быстро и могут отличаться. Сверяйтесь с Казгидрометом и предупреждениями МЧС.',
    kk: 'Нүкте координатасы үшін модельдік болжам; тауда нақты жағдай тез өзгереді және өзгеше болуы мүмкін. Қазгидромет пен ТЖМ ескертулерін тексеріңіз.',
    en: 'Model forecast for the point coordinate; real mountain conditions change fast and may differ. Check Kazhydromet and Emergency Ministry warnings.',
  },

  // Помощник
  'ai.title': { ru: 'Rescue AI Assistant', kk: 'Rescue AI Assistant', en: 'Rescue AI Assistant' },
  'ai.placeholder': { ru: 'Спросите о подготовке, погоде, первой помощи…', kk: 'Дайындық, ауа райы, алғашқы көмек туралы сұраңыз…', en: 'Ask about preparation, weather, first aid…' },
  'ai.send': { ru: 'Отправить', kk: 'Жіберу', en: 'Send' },
  'ai.limits': {
    ru: 'AI может ошибаться. Ответы основаны на встроенной базе общих рекомендаций и не заменяют врача, спасателя или гида. При угрозе жизни — сразу 112.',
    kk: 'AI қателесуі мүмкін. Жауаптар жалпы ұсыныстардың кіріктірілген базасына негізделген және дәрігерді, құтқарушыны немесе гидті алмастырмайды. Өмірге қауіп төнсе — бірден 112.',
    en: 'AI can be wrong. Answers are based on a built-in base of general guidance and do not replace a doctor, rescuer or guide. If life is at risk — call 112 immediately.',
  },
  'ai.fallback': { ru: 'AI недоступен — показаны встроенные инструкции', kk: 'AI қолжетімсіз — кіріктірілген нұсқаулар көрсетілген', en: 'AI unavailable — showing built-in guidance' },

  // SOS
  'sos.title': { ru: 'SOS — экстренная помощь', kk: 'SOS — шұғыл көмек', en: 'SOS — emergency' },
  'sos.call': { ru: 'Позвонить 112', kk: '112-ге қоңырау шалу', en: 'Call 112' },
  'sos.locate': { ru: 'Определить мои координаты', kk: 'Координаталарымды анықтау', en: 'Get my coordinates' },
  'sos.consent': {
    ru: 'Координаты запрашиваются только по нажатию кнопки, остаются на вашем устройстве и никуда не отправляются автоматически.',
    kk: 'Координаталар тек батырманы басқанда сұралады, құрылғыңызда қалады және автоматты түрде ешқайда жіберілмейді.',
    en: 'Coordinates are requested only when you press the button, stay on your device and are never sent automatically.',
  },
  'sos.notSent': {
    ru: 'Приложение НЕ отправляет сообщения спасателям само. Вы сами звоните 112 или отправляете текст выбранным контактам.',
    kk: 'Қосымша құтқарушыларға хабарды өзі ЖІБЕРМЕЙДІ. 112-ге өзіңіз қоңырау шаласыз немесе мәтінді таңдаған контактілерге жібересіз.',
    en: 'The app does NOT send messages to rescuers by itself. You call 112 or send the text to contacts you choose.',
  },
  'sos.copy': { ru: 'Копировать текст', kk: 'Мәтінді көшіру', en: 'Copy text' },
  'sos.share': { ru: 'Поделиться', kk: 'Бөлісу', en: 'Share' },
  'sos.sms': { ru: 'Открыть SMS', kk: 'SMS ашу', en: 'Open SMS' },
  'sos.copied': { ru: 'Скопировано', kk: 'Көшірілді', en: 'Copied' },

  // Симулятор
  'sim.title': { ru: 'Mountain Rescue Simulator', kk: 'Mountain Rescue Simulator', en: 'Mountain Rescue Simulator' },
  'sim.start': { ru: 'Начать восхождение', kk: 'Өрлеуді бастау', en: 'Start the hike' },
  'sim.controls': { ru: 'Управление: WASD / стрелки или кнопки на экране. Дойдите до светящейся отметки.', kk: 'Басқару: WASD / көрсеткілер немесе экрандағы батырмалар. Жарқыраған белгіге жетіңіз.', en: 'Controls: WASD / arrows or on-screen buttons. Walk to the glowing marker.' },
  'sim.checkpoint': { ru: 'Контрольная точка', kk: 'Бақылау нүктесі', en: 'Checkpoint' },
  'sim.finish': { ru: 'Маршрут завершён', kk: 'Маршрут аяқталды', en: 'Route complete' },
  'sim.again': { ru: 'Пройти ещё раз', kk: 'Қайта өту', en: 'Play again' },
  'sim.next': { ru: 'Продолжить', kk: 'Жалғастыру', en: 'Continue' },
  'sim.aiReview': { ru: 'Разбор от AI', kk: 'AI талдауы', en: 'AI review' },
  'sim.adaptive': {
    ru: 'Адаптация: следующие задания чаще выбираются из тем, где были ошибки, а погода усложняется после верных ответов (правила, а не ML).',
    kk: 'Бейімделу: келесі тапсырмалар қате болған тақырыптардан жиірек таңдалады, ал дұрыс жауаптардан кейін ауа райы қиындайды (ережелер, ML емес).',
    en: 'Adaptation: next tasks are drawn more often from topics you got wrong, and weather gets harsher after correct answers (rules, not ML).',
  },

  // Кабинет
  'dash.title': { ru: 'Личный кабинет', kk: 'Жеке кабинет', en: 'Dashboard' },
  'dash.points': { ru: 'Баллы', kk: 'Ұпайлар', en: 'Points' },
  'dash.level': { ru: 'Уровень', kk: 'Деңгей', en: 'Level' },
  'dash.achievements': { ru: 'Достижения', kk: 'Жетістіктер', en: 'Achievements' },
  'dash.trips': { ru: 'История походов', kk: 'Жорықтар тарихы', en: 'Trip history' },
  'dash.sims': { ru: 'Результаты симулятора', kk: 'Симулятор нәтижелері', en: 'Simulator results' },
  'dash.cert': { ru: 'Учебный сертификат', kk: 'Оқу сертификаты', en: 'Training certificate' },
  'dash.certNote': { ru: 'Учебный сертификат платформы. Не является официальным документом или допуском.', kk: 'Платформаның оқу сертификаты. Ресми құжат немесе рұқсат емес.', en: 'Platform training certificate. Not an official document or qualification.' },
  'dash.print': { ru: 'Печать / PDF', kk: 'Басып шығару / PDF', en: 'Print / PDF' },
  'dash.empty': { ru: 'Пока пусто', kk: 'Әзірге бос', en: 'Nothing yet' },

  // Планировщик
  'plan.title': { ru: 'AI Route Planner', kk: 'AI Route Planner', en: 'AI Route Planner' },
  'plan.find': { ru: 'Подобрать маршруты', kk: 'Маршруттарды таңдау', en: 'Find routes' },
  'plan.explain': { ru: 'Объяснить выбор (Gemini)', kk: 'Таңдауды түсіндіру (Gemini)', en: 'Explain choice (Gemini)' },
  'plan.add': { ru: 'Добавить в мои походы', kk: 'Жорықтарыма қосу', en: 'Add to my trips' },
  'plan.added': { ru: 'Добавлено', kk: 'Қосылды', en: 'Added' },
} satisfies Record<string, Tri>;

export type DictKey = keyof typeof D;
export const dict: Record<DictKey, Tri> = D;
