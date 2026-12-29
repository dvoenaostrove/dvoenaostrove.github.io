/* Двое на острове: английский. Переводит поля туров (папка tours) и тексты «Попутчиков». Загружается только на страницах en/.
   Если в файле тура есть поле с окончанием _en, берём его. */
(function () {
  var W = [
    /* даты */
    ["января", "January"], ["февраля", "February"], ["марта", "March"], ["апреля", "April"], ["мая", "May"], ["июня", "June"], ["июля", "July"], ["августа", "August"], ["сентября", "September"], ["октября", "October"], ["ноября", "November"], ["декабря", "December"],
    ["январь", "January"], ["февраль", "February"], ["март", "March"], ["апрель", "April"], ["май", "May"], ["июнь", "June"], ["июль", "July"], ["август", "August"], ["сентябрь", "September"], ["октябрь", "October"], ["ноябрь", "November"], ["декабрь", "December"],
    ["День влюблённых", "Valentine’s Day"], ["Новый год", "New Year"], ["Рождество", "Christmas"], ["Пасха", "Easter"], ["даты — на сайте", "dates on the website"], ["на выходные", "weekend"], ["ночей", "nights"], ["ночи", "nights"], ["ночь", "night"], ["дней", "days"], ["дня", "days"],
    /* питание и цена */
    ["Ультра всё включено", "Ultra all inclusive"], ["Всё включено", "All inclusive"], ["Все включено", "All inclusive"], ["Завтраки и ужины", "Breakfast and dinner"], ["Завтраки", "Breakfast"], ["Завтрак", "Breakfast"], ["Без питания", "Room only"], ["Полупансион", "Half board"], ["Полный пансион", "Full board"], ["Зависит от отеля", "Depends on the hotel"],
    ["с человека", "per person"], ["за человека", "per person"], ["за двоих", "for two"], ["за двух", "for two"], ["было", "was"], ["цена «от»", "“from” price"], ["бронь через турагентство", "booked through a travel agency"], ["Отель на выбор", "Choice of hotels"],
    /* страны и курорты */
    ["Мадейра", "Madeira"], ["Гаражау", "Garajau"], ["Канису", "Caniço"], ["Канисал", "Caniçal"], ["Машику", "Machico"], ["Рибейра-Брава", "Ribeira Brava"], ["Серра-де-Агуа", "Serra de Água"], ["Сан-Висенте", "São Vicente"], ["Санта-Круш", "Santa Cruz"], ["Сантана", "Santana"], ["Калета", "Calheta"], ["Понта-ду-Сол", "Ponta do Sol"], ["Порту-Мониш", "Porto Moniz"], ["Камара-де-Лобуш", "Câmara de Lobos"], ["Порту-Санту", "Porto Santo"], ["Фуншал", "Funchal"],
    ["Канары", "Canaries"], ["Гран-Канария", "Gran Canaria"], ["Лансароте", "Lanzarote"], ["Тенерифе", "Tenerife"], ["Фуэртевентура", "Fuerteventura"], ["Ла-Пальма", "La Palma"], ["Ла-Гомера", "La Gomera"], ["Лас-Пальмас", "Las Palmas"],
    ["Майорка", "Mallorca"], ["Менорка", "Menorca"], ["Ибица", "Ibiza"], ["Кан-Пастилья", "Can Pastilla"], ["Пальманова", "Palmanova"], ["Плайя-де-Пальма", "Playa de Palma"], ["Коста-Брава", "Costa Brava"], ["Коста-дель-Соль", "Costa del Sol"], ["Коста-Бланка", "Costa Blanca"], ["Испания", "Spain"], ["Андалусия", "Andalusia"],
    ["Мальта", "Malta"], ["Буджибба", "Buġibba"], ["Марсаскала", "Marsaskala"], ["Меллиха", "Mellieħa"], ["Слима", "Sliema"], ["Сент-Джулианс", "St Julian’s"], ["Гозо", "Gozo"],
    ["Тунис", "Tunisia"], ["Джерба", "Djerba"], ["Зарзис", "Zarzis"], ["Хаммамет", "Hammamet"], ["Монастир", "Monastir"], ["Махдия", "Mahdia"], ["Сусс", "Sousse"],
    ["Турция", "Turkey"], ["Аланья", "Alanya"], ["Алания", "Alanya"], ["Анталья", "Antalya"], ["Анталия", "Antalya"], ["Кушадасы", "Kuşadası"], ["Сиде", "Side"], ["Кемер", "Kemer"], ["Белек", "Belek"], ["Бодрум", "Bodrum"], ["Мармарис", "Marmaris"], ["Лара", "Lara"], ["Стамбул", "Istanbul"],
    ["Египет", "Egypt"], ["Марса-Алам", "Marsa Alam"], ["Сахль-Хашиш", "Sahl Hasheesh"], ["Хамата", "Hamata"], ["Хургада", "Hurghada"], ["Шарм-эль-Шейх", "Sharm el-Sheikh"], ["Эль-Кусейр", "El Quseir"], ["Макади-Бей", "Makadi Bay"], ["Макади", "Makadi Bay"], ["Сафага", "Safaga"], ["Сома-Бей", "Soma Bay"], ["Дахаб", "Dahab"], ["Таба", "Taba"], ["Эль-Гуна", "El Gouna"],
    ["Марокко", "Morocco"], ["Агадир", "Agadir"], ["Марракеш", "Marrakesh"], ["Кабо-Верде", "Cape Verde"], ["Боа-Вишта", "Boa Vista"], ["остров Сал", "Sal"], ["Сал", "Sal"], ["Занзибар-Сити", "Zanzibar City"], ["Занзибар", "Zanzibar"], ["Танзания", "Tanzania"], ["Кения", "Kenya"], ["Ватаму", "Watamu"], ["Момбаса", "Mombasa"], ["Диани", "Diani"], ["Маврикий", "Mauritius"], ["Сейшелы", "Seychelles"], ["Гамбия", "Gambia"], ["Сенегал", "Senegal"], ["ЮАР", "South Africa"],
    ["Кипр", "Cyprus"], ["Айя-Напа", "Ayia Napa"], ["Ларнака", "Larnaca"], ["Пафос", "Paphos"], ["Лимассол", "Limassol"], ["Протарас", "Protaras"], ["Греция", "Greece"], ["Крит", "Crete"], ["Родос", "Rhodes"], ["Корфу", "Corfu"], ["Кос", "Kos"], ["Закинф", "Zakynthos"], ["Санторини", "Santorini"], ["Афины", "Athens"],
    ["Болгария", "Bulgaria"], ["Солнечный берег", "Sunny Beach"], ["Албания", "Albania"], ["Черногория", "Montenegro"], ["Хорватия", "Croatia"], ["Италия", "Italy"], ["Сицилия", "Sicily"], ["Сардиния", "Sardinia"], ["Португалия", "Portugal"], ["Алгарве", "Algarve"], ["Азоры", "Azores"], ["Иордания", "Jordan"], ["ОАЭ", "UAE"], ["Дубай", "Dubai"], ["Абу-Даби", "Abu Dhabi"], ["Рас-эль-Хайма", "Ras al-Khaimah"], ["Оман", "Oman"],
    ["Таиланд", "Thailand"], ["Паттайя", "Pattaya"], ["Пхукет", "Phuket"], ["Удонтхани", "Udon Thani"], ["Краби", "Krabi"], ["Самуи", "Koh Samui"], ["Бангкок", "Bangkok"], ["Као-Лак", "Khao Lak"], ["Вьетнам", "Vietnam"], ["Индонезия", "Indonesia"], ["Бали", "Bali"], ["Индия", "India"], ["Северный Гоа", "North Goa"], ["Южный Гоа", "South Goa"], ["Гоа", "Goa"], ["Керала", "Kerala"], ["Шри-Ланка", "Sri Lanka"], ["Мальдивы", "Maldives"], ["Филиппины", "Philippines"], ["Боракай", "Boracay"], ["Себу", "Cebu"], ["Палаван", "Palawan"],
    ["Доминикана", "Dominican Republic"], ["Пунта-Кана", "Punta Cana"], ["Пуэрто-Плата", "Puerto Plata"], ["Баваро", "Bávaro"], ["Мексика", "Mexico"], ["Канкун", "Cancún"], ["Ривьера-Майя", "Riviera Maya"], ["Плая-дель-Кармен", "Playa del Carmen"], ["Куба", "Cuba"], ["Варадеро", "Varadero"], ["Ямайка", "Jamaica"], ["Бразилия", "Brazil"], ["Форталеза", "Fortaleza"], ["Рио-де-Жанейро", "Rio de Janeiro"], ["Аргентина", "Argentina"], ["Перу", "Peru"], ["Колумбия", "Colombia"], ["Коста-Рика", "Costa Rica"], ["Панама", "Panama"], ["Эквадор", "Ecuador"],
    /* города вылета */
    ["Карлсруэ / Баден-Баден", "Karlsruhe/Baden-Baden"], ["Кёльн-Бонн", "Cologne/Bonn"], ["Кёльн", "Cologne"], ["Бонн", "Bonn"], ["Берлин", "Berlin"], ["Гамбург", "Hamburg"], ["Ганновер", "Hanover"], ["Дюссельдорф", "Düsseldorf"], ["Лейпциг", "Leipzig"], ["Дрезден", "Dresden"], ["Мюнхен", "Munich"], ["Нюрнберг", "Nuremberg"], ["Франкфурт", "Frankfurt"], ["Штутгарт", "Stuttgart"], ["Карлсруэ", "Karlsruhe"], ["Баден-Баден", "Baden-Baden"], ["Мюнстер", "Münster"], ["Дортмунд", "Dortmund"], ["Бремен", "Bremen"], ["Веце", "Weeze"], ["Мемминген", "Memmingen"], ["Падерборн", "Paderborn"], ["Эрфурт", "Erfurt"], ["Саарбрюккен", "Saarbrücken"], ["Фридрихсхафен", "Friedrichshafen"], ["Росток", "Rostock"],
    ["Варшава", "Warsaw"], ["Модлин", "Modlin"], ["Радом", "Radom"], ["Вроцлав", "Wrocław"], ["Гданьск", "Gdańsk"], ["Катовице", "Katowice"], ["Краков", "Kraków"], ["Познань", "Poznań"], ["Лодзь", "Łódź"], ["Люблин", "Lublin"], ["Жешув", "Rzeszów"], ["Быдгощ", "Bydgoszcz"], ["Щецин", "Szczecin"],
    ["Лондон-Лутон", "London Luton"], ["Лондон-Гатвик", "London Gatwick"], ["Лондон-Станстед", "London Stansted"], ["Лондон-Хитроу", "London Heathrow"], ["Лондон", "London"], ["Лутон", "Luton"], ["Гатвик", "Gatwick"], ["Станстед", "Stansted"], ["Хитроу", "Heathrow"], ["Бирмингем", "Birmingham"], ["Бристоль", "Bristol"], ["Манчестер", "Manchester"], ["Ливерпуль", "Liverpool"], ["Лидс", "Leeds"], ["Ньюкасл", "Newcastle"], ["Эдинбург", "Edinburgh"], ["Глазго", "Glasgow"], ["Кардифф", "Cardiff"], ["Ист-Мидлендс", "East Midlands"], ["Дублин", "Dublin"], ["Белфаст", "Belfast"],
    ["Лиссабон", "Lisbon"], ["Порту", "Porto"], ["Фару", "Faro"], ["Амстердам", "Amsterdam"], ["Вена", "Vienna"], ["Зальцбург", "Salzburg"], ["Женева", "Geneva"], ["Цюрих", "Zurich"], ["Базель", "Basel"], ["Люксембург", "Luxembourg"], ["Брюссель", "Brussels"], ["Милан", "Milan"], ["Мальпенса", "Malpensa"], ["Бергамо", "Bergamo"], ["Рим", "Rome"], ["Париж", "Paris"], ["Прага", "Prague"], ["Будапешт", "Budapest"], ["Бухарест", "Bucharest"], ["Вильнюс", "Vilnius"], ["Каунас", "Kaunas"], ["Рига", "Riga"], ["Таллин", "Tallinn"], ["Хельсинки", "Helsinki"], ["Стокгольм", "Stockholm"], ["Осло", "Oslo"], ["Копенгаген", "Copenhagen"], ["Мадрид", "Madrid"], ["Барселона", "Barcelona"], ["Кишинёв", "Chișinău"], ["Кишинев", "Chișinău"],
    ["Нью-Йорк", "New York"], ["Бостон", "Boston"], ["Майами", "Miami"], ["Чикаго", "Chicago"], ["Хьюстон", "Houston"], ["Лос-Анджелес", "Los Angeles"], ["Атланта", "Atlanta"], ["Вашингтон", "Washington"], ["Орландо", "Orlando"], ["Торонто", "Toronto"], ["Монреаль", "Montréal"], ["Калгари", "Calgary"], ["Ванкувер", "Vancouver"], ["Оттава", "Ottawa"], ["Галифакс", "Halifax"],
    ["остров", "island"], ["любой город", "any city"], ["или", "or"]
  ].sort(function (a, b) { return b[0].length - a[0].length; });
  var LET = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya", і: "i", ї: "yi", є: "ye", ґ: "g" };
  var IDX = {}; W.forEach(function (p) { IDX[p[0].toLowerCase()] = p[1]; });
  var RE = new RegExp("(^|[^а-яё])(" + W.map(function (p) { return p[0].replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&"); }).join("|") + ")(?![а-яё])", "gi");
  function tr(s) {
    s = String(s == null ? "" : s); if (!/[а-яёіїєґ]/i.test(s)) return s;
    s = s.replace(/(^|, )с (?=\d|янв|фев|мар|апр|ма[яй]|июн|июл|авг|сен|окт|ноя|дек)/i, "$1from ").replace(/ по (?=[а-я]+)/i, " to ").replace(/(^|\s)от (?=\d)/i, "$1from ").replace(/(\d) м\b/g, "$1 m");
    s = s.replace(/(^from |\bto )(январ|феврал|март|апрел|ма|июн|июл|август|сентябр|октябр|ноябр|декабр)[ая]/i, "$1$2я");
    /* два прохода: соседние слова делят один пробел */
    for (var i = 0; i < 2; i++) s = s.replace(RE, function (m, a, w) { return a + IDX[w.toLowerCase()]; });
    /* незнакомое слово пишем латиницей */
    return s.replace(/[а-яёіїєґ]/gi, function (c) { var l = c.toLowerCase(), x = LET[l]; return x == null ? c : c === l ? x : x.charAt(0).toUpperCase() + x.slice(1); });
  }
  window.EN = { tr: tr, fld: function (t, k) { return t[k + "_en"] || tr(t[k]); } };
  /* цена: €477 вместо 477 € на английском не меняем: на карточке та же запись, что у туроператора */

  window.EN_MATE = {
    "Январь": "January", "Февраль": "February", "Март": "March", "Апрель": "April", "Май": "May", "Июнь": "June", "Июль": "July", "Август": "August", "Сентябрь": "September", "Октябрь": "October", "Ноябрь": "November", "Декабрь": "December",
    "Отправляем…": "Sending…", "Любое время": "Any time", "Найти попутчиков": "Find travel buddies", "Сохранить и найти": "Save and search",
    "Не получилось связаться с сервером. Проверьте интернет и попробуйте ещё раз.": "Couldn’t reach the server. Check your internet connection and try again.",
    "Слишком много попыток. Попробуйте через несколько часов.": "Too many attempts. Try again in a few hours.",
    "Сегодня анкет больше, чем мы можем принять. Попробуйте, пожалуйста, завтра.": "We have more profiles today than we can accept. Please try again tomorrow.",
    "Код не подошёл. Проверьте цифры.": "That code didn’t work. Check the digits.",
    "Слишком много сообщений подряд. Подождите немного.": "Too many messages in a row. Wait a moment.",
    "Чат закрыт.": "This chat is closed.", "Этого человека на сайте больше нет.": "This person is no longer on the site.",
    "Анкета удалена или срок её хранения вышел. Можно заполнить новую.": "This profile was deleted or has expired. You can fill in a new one.",
    "Анкета скрыта из-за жалоб. Подробности в письме.": "This profile is hidden because of reports. Details are in the email.",
    "Сервер не принял анкету. Проверьте поля.": "The server didn’t accept the profile. Check the fields.",
    "Сначала подтвердите почту кодом из письма.": "First confirm your email with the code we sent.",
    "больше": "over", "до ": "up to ", " лет": "", " год": "", " года": "",
    "женщину": "a woman", "мужчину": "a man", "любого попутчика": "anyone",
    "вылет: ": "departure: ", " с человека": " per person",
    "Цены меняются каждый день. Точную увидите у туроператора.": "Prices change every day. You’ll see the exact one at the tour operator.",
    " меньше": " less", "Отель и рейс те же, а каждый платит ": "The hotel and flights are the same, but each of you pays ",
    "Одному этот тур на эти даты не продают: нужен второй человек.": "This holiday isn’t sold to one person on these dates: you need a second one.",
    "Одному обычно выходит дороже: номер придётся оплатить целиком.": "It usually costs more for one: you pay for the whole room.",
    "Тур": "Holiday", "Куда": "Where", "Когда": "When", "Вылет": "From", "Бюджет": "Budget", "Ищет": "Looking for", "Пол": "Gender", "женщина": "woman", "мужчина": "man", "Ваше имя": "Your name",
    "Выберите вариант.": "Choose an option.", "Выберите хотя бы одно направление.": "Choose at least one destination.", "Выберите месяц или «Любое время».": "Choose a month or “Any time”.", "Напишите город вылета.": "Enter your departure city.", "Выберите бюджет.": "Choose a budget.", "Здесь только город.": "Just the city here.",
    "Напишите имя.": "Enter your name.", "Здесь только имя или ник, без телефона и ссылок.": "Just a name or nickname here, no phone number or links.", "Укажите возраст.": "Enter your age.", "Анкеты принимаем с 18 лет.": "You need to be 18 or over.",
    "Уберите телефон, почту или ссылку. Обменяться контактами можно в чате.": "Remove the phone number, email or link. You can share contact details in the chat.",
    "Укажите почту, иначе вы не узнаете об ответе.": "Enter your email, otherwise you won’t know about replies.", "Проверьте адрес почты.": "Check your email address.", "Нужно ваше согласие, иначе мы не сможем показать анкету.": "We need your consent, otherwise we can’t show your profile.",
    "Заполните отмеченные поля.": "Fill in the marked fields.",
    "Выбрал тот же тур": "Chose the same holiday", "направление": "destination", "даты": "dates", "город вылета": "departure city", "страна вылета": "departure country", " и ": " and ", "Совпали ": "Matches: ", ", города рядом": ", cities nearby",
    "Открыть этот тур": "Open this holiday", "Тот же тур": "Same holiday", "Написать": "Write",
    "Мы отправили код на ": "We’ve sent a code to ", "вашу почту": "your email", ". Введите его: после этого вас увидят попутчики, и вы сможете им писать.": ". Enter it here: after that other travellers will see you and you can write to them. The email is in Russian for now: your code is the six digits in the subject line.",
    "Анкета скрыта": "Your profile is hidden", "На вас пожаловались два разных человека, поэтому сайт скрыл анкету. Если это ошибка, напишите нам через форму на странице «Политика конфиденциальности».": "Two different people reported you, so the site hid your profile. If this is a mistake, write to us using the form on the Privacy policy page.",
    "Осталось подтвердить почту": "Just confirm your email", "Вы в списке попутчиков": "You’re on the list of travel buddies",
    "Напишите тому, кто понравился. Можно сразу нескольким.": "Write to anyone you like. You can write to several people.", "Пока никто не совпал полностью. Как только появится подходящий человек, мы пришлём письмо.": "No full match yet. As soon as someone suitable appears, we’ll email you.",
    "Вы: ": "You: ", "новых: ": "new: ", "Подходят вам": "Your matches", "В коде шесть цифр.": "The code has six digits.", "Отправили ещё раз.": "Sent again.",
    "Точно удалить анкету и чаты?": "Really delete the profile and chats?", "Удаляем…": "Deleting…", "Анкета и чаты удалены.": "Your profile and chats are deleted.",
    "Открываем чат…": "Opening the chat…", "Здравствуйте! Вы ещё ищете попутчика?": "Hi! Are you still looking for a travel buddy?", "Созвонимся по видео?": "Shall we have a video call?", "Как разделим оплату?": "How shall we split the payment?",
    "Жалоба принята, чат закрыт. Этот человек вам больше не напишет.": "Your report is in and the chat is closed. This person can’t write to you any more.", "Чат закрыт. Этот человек вам больше не напишет.": "The chat is closed. This person can’t write to you any more.",
    "Открываем вашу анкету…": "Opening your profile…", "Анкета не открылась": "Your profile didn’t open"
  };
})();
