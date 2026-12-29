/* Двое на острове: «Попутчики». Анкета, подбор и анонимный чат.
   Сервер: Google Apps Script в аккаунте сайта (dvoenaostrove). Ключ от анкеты хранится в этом браузере (dn_mate) и в ссылке из письма. */
(function () {
  var EP = window.PT_EP || "https://script.google.com/macros/s/AKfycbyyf0ukkn_AhG1JzUyx1iNSJY0glKKoPkrxbOT10Xe7RK8uQD06UYDtjNFdh7nPTEA/exec";
  var UK = window.LANG === "uk", EN = window.LANG === "en" && window.EN, LX = EN ? 2 : UK ? 1 : 0, N = "\u00a0";
  var $ = function (id) { return document.getElementById(id); }, f = $("pf");
  function L(r, u) { if (EN) return Array.isArray(r) ? r.map(function (x) { return EN_MATE[x] || x; }) : r in EN_MATE ? EN_MATE[r] : r; return UK ? u : r; }
  var M = L(["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"], ["Січень","Лютий","Березень","Квітень","Травень","Червень","Липень","Серпень","Вересень","Жовтень","Листопад","Грудень"]);
  var TO = { madeira: ["Мадейра","Мадейра","Madeira"], canary: ["Канары","Канари","Canaries"], egypt: ["Египет","Єгипет","Egypt"], turkey: ["Турция","Туреччина","Turkey"], tunisia: ["Тунис","Туніс","Tunisia"], malta: ["Мальта","Мальта","Malta"], far: ["Дальние страны","Далекі країни","Long-haul"], any: ["Куда угодно","Куди завгодно","Anywhere"] };
  var RU2KEY = { "мадейра": "madeira", "канары": "canary", "египет": "egypt", "турция": "turkey", "тунис": "tunisia", "мальта": "malta" };
  var FAR = "таиланд|доминикана|занзибар|кения|танзания|шри-ланка|мальдивы|вьетнам|индонезия|бали|филиппины|индия|куба|мексика|маврикий|сейшелы|бразилия|ямайка|гамбия|кабо-верде|намибия|юар|япония|малайзия|камбоджа|перу|коста-рика|панама".split("|");
  var T = {
    send: L("Отправляем…", "Надсилаємо…"), any: L("Любое время", "Будь-коли"), find: L("Найти попутчиков", "Знайти попутників"), save: L("Сохранить и найти", "Зберегти й знайти"),
    net: L("Не получилось связаться с сервером. Проверьте интернет и попробуйте ещё раз.", "Не вдалося зв’язатися із сервером. Перевірте інтернет і спробуйте ще раз."),
    err: { many: L("Слишком много попыток. Попробуйте через несколько часов.", "Забагато спроб. Спробуйте за кілька годин."), mail: L("Сегодня анкет больше, чем мы можем принять. Попробуйте, пожалуйста, завтра.", "Сьогодні анкет більше, ніж ми можемо прийняти. Спробуйте, будь ласка, завтра."), code: L("Код не подошёл. Проверьте цифры.", "Код не підійшов. Перевірте цифри."), fast: L("Слишком много сообщений подряд. Подождите немного.", "Забагато повідомлень поспіль. Трохи зачекайте."), end: L("Чат закрыт.", "Чат закрито."), left: L("Этого человека на сайте больше нет.", "Цієї людини на сайті більше немає."), gone: L("Анкета удалена или срок её хранения вышел. Можно заполнить новую.", "Анкету видалено або термін її зберігання минув. Можна заповнити нову."), hid: L("Анкета скрыта из-за жалоб. Подробности в письме.", "Анкету приховано через скарги. Подробиці в листі."), bad: L("Сервер не принял анкету. Проверьте поля.", "Сервер не прийняв анкету. Перевірте поля."), "new": L("Сначала подтвердите почту кодом из письма.", "Спершу підтвердьте пошту кодом із листа.") }
  };
  function store(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem("dn_mate") || "null"); if (v) localStorage.setItem("dn_mate", JSON.stringify(v)); else localStorage.removeItem("dn_mate"); } catch (e) {} return null; }
  var ME = store(), D = null, ver = "";
  function api(a, o) {
    var b = { t: "pt", a: a }; if (ME && a !== "reg") { b.id = ME.id; b.key = ME.key; }
    for (var k in o) b[k] = o[k];
    return fetch(EP, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(b) }).then(function (r) { return r.json(); }).catch(function () { return { err: "net" }; });
  }
  function why(e) { return T.err[e] || T.net; }

  /* ---------- города: код страны, группа соседних аэропортов ---------- */
  var CITY = {};
  ("de.nrw:дюссельдорф,кельн|кёльн|köln|koeln|cologne,дортмунд|dortmund,мюнстер|münster|munster,падерборн|paderborn,веце|weeze,эссен|ессен|essen,бонн|bonn,бохум|bochum,дуйсбург|дуісбург|duisburg,вупперталь|wuppertal;" +
   "de.nord:гамбург|hamburg,бремен|bremen,ганновер|hannover|hanover,любек|lübeck,росток|rostock,киль|кіль|kiel;" +
   "de.ost:берлин|берлін|berlin,лейпциг|лейпціг|leipzig,дрезден|dresden,эрфурт|ерфурт|erfurt,магдебург|magdeburg;" +
   "de.mitte:франкфурт|frankfurt,хан|hahn,саарбрюккен|saarbrücken,кассель|kassel,мангейм|маннгейм|mannheim,майнц|mainz;" +
   "de.sued:мюнхен|münchen|munich|muenchen,нюрнберг|nürnberg|nuremberg,штутгарт|stuttgart,мемминген|меммінген|memmingen,карлсруэ|карлсруе|karlsruhe,фридрихсхафен|фрідріхсгафен|friedrichshafen,фрайбург|freiburg,аугсбург|augsburg,ульм|ulm;" +
   "de.:германия|німеччина|germany|deutschland;" +
   "pl.mid:варшава|warszawa|warsaw,модлин|модлін|modlin,радом|radom,лодзь|łódź|lodz,люблин|люблін|lublin;pl.sud:катовице|катовіце|katowice,краков|краків|kraków|krakow,вроцлав|wrocław|wroclaw,жешув|rzeszów|rzeszow;pl.nor:гданьск|гданськ|gdańsk|gdansk,познань|poznań|poznan,быдгощ|бидгощ|bydgoszcz,щецин|szczecin;pl.:польша|польща|poland|polska;" +
   "at.wien:вена|відень|wien|vienna,братислава|bratislava;at.west:зальцбург|salzburg,инсбрук|інсбрук|innsbruck,линц|лінц|linz;at.sud:грац|graz;at.:австрия|австрія|austria;" +
   "ch.:цюрих|цюріх|zürich|zurich,женева|geneva|genève,базель|basel,берн|bern,швейцария|швейцарія|switzerland;cz.:прага|praha|prague,брно|brno,острава|ostrava,чехия|чехія|czechia|czech republic;hu.:будапешт|budapest,венгрия|угорщина|hungary;sk.:кошице|кошиці|košice,словакия|словаччина|slovakia;" +
   "lt.:вильнюс|вільнюс|vilnius,каунас|kaunas,литва|lithuania;lv.:рига|riga,латвия|латвія|latvia;ee.:таллин|таллінн|tallinn,эстония|естонія|estonia;" +
   "nl.:амстердам|amsterdam,эйндховен|ейндговен|eindhoven,роттердам|rotterdam,нидерланды|нідерланди|голландия|netherlands|holland;be.:брюссель|brussels|bruxelles,шарлеруа|charleroi,бельгия|бельгія|belgium;fr.:париж|paris,лион|ліон|lyon,марсель|marseille,ницца|ніцца|nice,страсбург|strasbourg,франция|франція|france;" +
   "gb.:лондон|london,манчестер|manchester,бирмингем|бірмінгем|birmingham,эдинбург|единбург|edinburgh,бристоль|bristol,ливерпуль|liverpool,англия|англія|великобритания|велика британія|england|united kingdom|uk;ie.:дублин|дублін|dublin,ирландия|ірландія|ireland;" +
   "pt.:лиссабон|лісабон|lisboa|lisbon,порту|porto,фару|faro,фуншал|funchal,португалия|португалія|portugal;es.:мадрид|madrid,барселона|barcelona,валенсия|валенсія|valencia,малага|málaga|malaga,аликанте|аліканте|alicante,испания|іспанія|spain;it.:рим|rome|roma,милан|мілан|milano|milan,бергамо|bergamo,болонья|bologna,неаполь|napoli|naples,венеция|венеція|venezia,италия|італія|italy;" +
   "dk.:копенгаген|copenhagen|københavn,дания|данія|denmark;se.:стокгольм|stockholm,гётеборг|гетеборг|göteborg,швеция|швеція|sweden;no.:осло|oslo,норвегия|норвегія|norway;fi.:хельсинки|гельсінкі|helsinki,финляндия|фінляндія|finland;" +
   "ro.:бухарест|bucharest,клуж|cluj,румыния|румунія|romania;md.:кишинев|кишинёв|кишинів|chisinau,молдова|moldova;bg.:софия|софія|sofia,варна|varna,болгария|болгарія|bulgaria;gr.:афины|афіни|athens,салоники|салоніки,греция|греція|greece;rs.:белград|belgrade,сербия|сербія|serbia;hr.:загреб|zagreb,хорватия|хорватія|croatia;lu.:люксембург|luxembourg")
    .split(";").forEach(function (g) { var p = g.split(":"), h = p[0].split("."); p[1].split(",").forEach(function (c) { var n = c.split("|"); var land = /^(германия|польша|австрия|швейцария|чехия|венгрия|словакия|литва|латвия|эстония|нидерланды|бельгия|франция|англия|ирландия|португалия|испания|италия|дания|швеция|норвегия|финляндия|румыния|молдова|болгария|греция|сербия|хорватия)$/.test(n[0]); n.forEach(function (x) { CITY[x] = h[0] + "." + h[1] + "." + (land ? "" : /^[а-яё -]+$/.test(n[0]) ? n[0] : ""); }); }); });
  CITY["дюссельдорф"] = CITY["düsseldorf"] = CITY["duesseldorf"] = CITY["dusseldorf"] = "de.nrw.дюссельдорф";
  /* «Ганновер или Берлин», «из Варшавы»: ищем название по началу слова, чтобы падежи не мешали */
  function cities(s) {
    s = " " + s.toLowerCase().replace(/ё/g, "е").replace(/[^a-zа-яіїєґ0-9äöüßłńóżźćęąśéèøå-]+/g, " ") + " "; var out = [];
    if (/(любо|угодно|будь-як|завгодно|без разниц|не важно| any | anywhere |doesn.t matter)/.test(s)) return ["any"];
    for (var k in CITY) { var q = k.replace(/ё/g, "е"), stem = q.length > 4 && /[а-яіїєґ]$/.test(q) ? q.slice(0, q.length > 6 ? -2 : -1) : q, re = new RegExp(" " + stem.replace(/[-]/g, "\\-") + (stem === q ? "(а|у|е|ом|і)?" : "[а-яіїєґ]{0,3}") + " "); if (re.test(s) && out.indexOf(CITY[k]) < 0) out.push(CITY[k]); }
    return out.slice(0, 8);
  }

  /* ---------- анкета ---------- */
  var S = { to: [], when: [], sum: "", sex: "", mate: "", like: "1" }, tour = null, edit = false;
  f.querySelector("[data-to]").dataset.v = Object.keys(TO).map(function (k) { return k + ":" + TO[k][LX]; }).join("|");
  /* сегодня и пять следующих месяцев; в последние дни месяца начинаем со следующего */
  var mm = f.querySelector("[data-months]"), now = new Date(), s0 = now.getMonth() + (now.getDate() > 20 ? 1 : 0), ml = [];
  for (var i = 0; i < 6; i++) { var y = now.getFullYear() + Math.floor((s0 + i) / 12), m = (s0 + i) % 12; ml.push(y + "-" + ("0" + (m + 1)).slice(-2) + ":" + M[m]); }
  ml.push("any:" + T.any); mm.dataset.v = ml.join("|");
  function mon(k) { return k === "any" ? T.any.toLowerCase() : EN ? M[+k.slice(5) - 1] : M[+k.slice(5) - 1].toLowerCase(); }
  function toName(k) { return TO[k] ? TO[k][LX] : EN ? EN.tr(k.charAt(0).toUpperCase() + k.slice(1)) : k.charAt(0).toUpperCase() + k.slice(1); }
  function sumName(n) { return n > 2 ? L("больше", "понад") + " 800" + N + "€" : L("до ", "до ") + [300, 500, 800][n] + N + "€"; }

  var groups = [];
  f.querySelectorAll(".chips").forEach(function (g) {
    var multi = g.dataset.multi, k = multi || g.dataset.one, ord = g.dataset.v.split("|").map(function (v) { var p = v.indexOf(":"); return [v.slice(0, p), v.slice(p + 1)]; });
    ord.forEach(function (v) {
      var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = v[1]; b.dataset.k = v[0];
      b.addEventListener("click", function () {
        if (multi) {
          var a = S[k], at = a.indexOf(v[0]);
          if (at > -1) a.splice(at, 1); else S[k] = v[0] === "any" ? ["any"] : a.filter(function (x) { return x !== "any"; }).concat(v[0]);
        } else S[k] = v[0];
        press(); clear(k); draw();
      });
      g.appendChild(b);
    });
    groups.push([g, k]);
  });
  function press() { groups.forEach(function (x) { x[0].querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", (Array.isArray(S[x[1]]) ? S[x[1]].indexOf(b.dataset.k) > -1 : S[x[1]] === b.dataset.k) ? "true" : "false"); }); }); }
  function box(k) { return f.querySelector('[data-need="' + k + '"]'); }
  function clear(k) { var b = box(k); if (b) { b.classList.remove("bad"); b.querySelector(".e").textContent = ""; } $("p-all").textContent = ""; }
  function val(k) { return f.elements[k].value.trim(); }
  function years(a) { var d = a % 10, h = a % 100; return a + (h > 10 && h < 20 ? L(" лет", " років") : d === 1 ? L(" год", " рік") : d > 1 && d < 5 ? L(" года", " роки") : L(" лет", " років")); }
  function mateName(m) { return m === "f" ? L("женщину", "жінку") : m === "m" ? L("мужчину", "чоловіка") : m === "x" ? L("любого попутчика", "будь-якого попутника") : ""; }

  /* тур, с карточки которого пришёл человек: показываем его цены и не спрашиваем направление, даты и бюджет */
  var keep = {}; ["cmp-h", "cmp-w", "cmp-1", "cmp-2", "cmp-s", "cmp-d"].forEach(function (id) { keep[id] = $(id).innerHTML; });
  function eur(n) { return n + N + "€"; }
  function loc(t, k) { if (EN) return EN.tr(t[k]); return (UK && t[k + "u"]) || t[k] || ""; }
  function setTour(t) {
    tour = t;
    f.querySelectorAll(".free").forEach(function (x) { x.hidden = !!t; });
    $("picked").hidden = $("like").hidden = !t;
    var one = document.querySelector("#cmp .one"), two = document.querySelector("#cmp .two");
    one.hidden = false; two.style.setProperty("--w", "64%");
    if (!t) { for (var id in keep) $(id).innerHTML = keep[id]; draw(); return; }
    var fr = t.f ? L("вылет: ", "виліт: ") + loc(t, "f") : "";
    $("pk-h").textContent = t.h; $("pk-w").textContent = [loc(t, "d"), loc(t, "w"), fr, t.e ? eur(t.e) + L(" с человека", " з людини") : ""].filter(Boolean).join(" · ");
    if (!t.e) { for (var i2 in keep) $(i2).innerHTML = keep[i2]; draw(); return; }
    $("cmp-h").textContent = t.h; $("cmp-w").textContent = [loc(t, "d"), loc(t, "w"), fr].filter(Boolean).join(", ");
    $("cmp-2").textContent = eur(t.e); $("cmp-d").textContent = L("Цены меняются каждый день. Точную увидите у туроператора.", "Ціни змінюються щодня. Точну побачите в туроператора.");
    var s = $("cmp-s"); s.textContent = "";
    if (t.s > t.e) {
      $("cmp-1").textContent = eur(t.s); two.style.setProperty("--w", Math.round(t.e / t.s * 100) + "%");
      var b = document.createElement("b"); b.textContent = (EN ? "" : "на" + N) + eur(t.s - t.e) + L(" меньше", " менше");
      s.append(L("Отель и рейс те же, а каждый платит ", "Готель і рейс ті самі, а кожен платить "), b, ".");
    } else {
      one.hidden = true;
      s.textContent = t.s === 0 ? L("Одному этот тур на эти даты не продают: нужен второй человек.", "Одному цей тур на ці дати не продають: потрібна друга людина.") : L("Одному обычно выходит дороже: номер придётся оплатить целиком.", "Одному зазвичай виходить дорожче: номер доведеться оплатити повністю.");
    }
    draw();
  }
  function fromUrl(str) {
    var q = new URLSearchParams(str), g = function (k, n) { return (q.get(k) || "").slice(0, n); };
    if (!q.get("h") || !(+q.get("e") > 0) || !/^20\d\d-\d\d-\d\d$/.test(q.get("m") || "")) return null;
    return { h: g("h", 90), d: g("d", 60), du: g("du", 60), w: g("w", 50), wu: g("wu", 50), f: g("f", 50), fu: g("fu", 50), start: g("m", 10), e: Math.round(+q.get("e")), s: q.get("s") == null ? null : Math.round(+q.get("s")), u: /^https:\/\//.test(q.get("u") || "") ? g("u", 900) : "" };
  }
  function tourKey(t) { var r = t.d.split(",")[0].trim().toLowerCase(); return RU2KEY[r] || r; }
  $("pk-x").addEventListener("click", function () { setTour(null); if (history.replaceState) history.replaceState(null, "", location.pathname); });

  function rowsOf(o, own) {
    var r = [];
    if (o.tour) r = [[L("Тур", "Тур"), o.tour.h], [L("Куда", "Куди"), loc(o.tour, "d")], [L("Когда", "Коли"), loc(o.tour, "w")], [L("Вылет", "Виліт"), loc(o.tour, "f")]];
    else r = [[L("Куда", "Куди"), (o.to || []).map(toName).join(", ")], [L("Когда", "Коли"), (o.when || []).slice().sort().map(mon).join(", ")], [L("Вылет", "Виліт"), o.dep], [L("Бюджет", "Бюджет"), o.sum === "" || o.sum == null ? "" : sumName(+o.sum)]];
    if (own) r.push([L("Ищет", "Шукає"), mateName(o.mate)]); else if (!own && o.sex) r.unshift([L("Пол", "Стать"), o.sex === "f" ? L("женщина", "жінка") : L("мужчина", "чоловік")]);
    return r;
  }
  function dl(d, rows) { d.textContent = ""; rows.forEach(function (r) { var t = document.createElement("dt"), v = document.createElement("dd"); t.textContent = r[0]; v.textContent = r[1] || "…"; d.append(t, v); }); }
  function draw() {
    var a = parseInt(val("age"), 10);
    $("c-who").textContent = (val("name") || L("Ваше имя", "Ваше ім’я")) + (a >= 18 ? ", " + years(a) : "");
    dl($("c-dl"), rowsOf({ tour: tour, to: Object.keys(TO).filter(function (k) { return S.to.indexOf(k) > -1; }), when: S.when, dep: val("dep"), sum: S.sum, mate: S.mate }, true));
    var no = val("note"); $("c-note").textContent = no; $("c-note").hidden = !no;
  }
  f.addEventListener("input", function (e) { if (e.target.name === "age") e.target.value = e.target.value.replace(/\D/g, ""); clear(e.target.name); draw(); });
  f.addEventListener("change", function (e) { if (e.target.name === "ok") clear("ok"); });

  function check() {
    var c = val("contact"), a = parseInt(val("age"), 10), bad = [], ch = L("Выберите вариант.", "Оберіть варіант.");
    function no(k, t) { var b = box(k); b.classList.add("bad"); b.querySelector(".e").textContent = t; bad.push(b); }
    if (!tour) {
      if (!S.to.length) no("to", L("Выберите хотя бы одно направление.", "Оберіть хоча б один напрямок."));
      if (!S.when.length) no("when", L("Выберите месяц или «Любое время».", "Оберіть місяць або «Будь-коли»."));
      if (!val("dep")) no("dep", L("Напишите город вылета.", "Напишіть місто вильоту."));
      if (S.sum === "") no("sum", L("Выберите бюджет.", "Оберіть бюджет."));
    }
    var hide = /(\+?\d[\d\s().-]{7,}\d)|@|https?:|www\.|t\.me|wa\.me/i;
    if (!tour && hide.test(val("dep"))) no("dep", L("Здесь только город.", "Тут лише місто."));
    if (!val("name")) no("name", L("Напишите имя.", "Напишіть ім’я.")); else if (hide.test(val("name"))) no("name", L("Здесь только имя или ник, без телефона и ссылок.", "Тут лише ім’я або нік, без телефону та посилань."));
    if (!a) no("age", L("Укажите возраст.", "Вкажіть вік.")); else if (a < 18) no("age", L("Анкеты принимаем с 18 лет.", "Анкети приймаємо з 18 років."));
    if (!S.sex) no("sex", ch); if (!S.mate) no("mate", ch);
    if (hide.test(val("note"))) no("note", L("Уберите телефон, почту или ссылку. Обменяться контактами можно в чате.", "Приберіть телефон, пошту або посилання. Обмінятися контактами можна в чаті."));
    if (!edit) {
      if (!c) no("contact", L("Укажите почту, иначе вы не узнаете об ответе.", "Вкажіть пошту, інакше ви не дізнаєтеся про відповідь."));
      else if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;.]{2,}$/.test(c)) no("contact", L("Проверьте адрес почты.", "Перевірте адресу пошти."));
      if (!f.elements.ok.checked) no("ok", L("Нужно ваше согласие, иначе мы не сможем показать анкету.", "Потрібна ваша згода, інакше ми не зможемо показати анкету."));
    }
    return bad;
  }
  function pack() {
    var o = { lang: EN ? "en" : UK ? "uk" : "ru", n: val("name"), age: val("age"), sex: S.sex, mate: S.mate, note: val("note"), like: +S.like };
    if (tour) { var t = {}; ["h", "d", "du", "w", "wu", "f", "fu", "start", "e", "u"].forEach(function (k) { t[k] = tour[k]; }); var k = tourKey(tour); o.tour = t; o.to = FAR.indexOf(k) > -1 ? [k, "far"] : [k]; o.dep = tour.f; o.from = cities(tour.f); }
    else { o.to = S.to; o.when = S.when; o.dep = val("dep"); o.from = cities(o.dep); o.sum = +S.sum; }
    return o;
  }
  var go = $("p-go"), busy = false;
  f.addEventListener("submit", function (e) {
    e.preventDefault(); if (busy) return;
    var bad = check();
    if (bad.length) { $("p-all").textContent = L("Заполните отмеченные поля.", "Заповніть позначені поля."); bad[0].scrollIntoView({ block: "center" }); var x = bad[0].querySelector("input,button,textarea"); if (x) x.focus({ preventScroll: true }); return; }
    var o = pack(); if (!edit) { o.mail = val("contact"); o.ok = 1; o.website = f.elements.website.value; }
    busy = go.disabled = true; go.textContent = T.send;
    api(edit ? "edit" : "reg", o).then(function (r) {
      busy = go.disabled = false; go.textContent = edit ? T.save : T.find;
      if (r.err === "gone") { forget(); form(false); }
      if (!r.ok) { $("p-all").textContent = why(r.err); return; }
      if (r.id) { ME = { id: r.id, key: r.key, mail: o.mail }; store(ME); }
      if (location.search && history.replaceState) history.replaceState(null, "", location.pathname);
      show(r, true);
    });
  });
  function forget() { ME = null; D = null; store(null); }
  /* форма: пустая или с данными своей анкеты */
  function form(ed) {
    edit = !!ed; $("anketa").hidden = false; $("p-mailbox").hidden = edit; go.textContent = edit ? T.save : T.find;
    if (edit && D) {
      var m = D.me; f.elements.name.value = m.n; f.elements.age.value = m.age; f.elements.note.value = m.note || ""; S.sex = m.sex; S.mate = m.mate; S.like = String(m.like == null ? 1 : m.like);
      if (!m.tour) { S.to = m.to.slice(); S.when = m.when.filter(function (k) { return mm.querySelector('[data-k="' + k + '"]'); }); S.sum = String(m.sum); f.elements.dep.value = m.dep || ""; }
    }
    press(); draw();
  }

  /* ---------- подходящие люди и список чатов ---------- */
  function el(p, t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; p.appendChild(e); return e; }
  function fitText(x) {
    if (x.same) return L("Выбрал тот же тур", "Обирає той самий тур");
    var a = [L("направление", "напрямок")]; if (x.t) a.push(L("даты", "дати"));
    if (x.p === 3) a.push(L("город вылета", "місто вильоту")); else if (x.p === 1 || x.p === 2) a.push(L("страна вылета", "країна вильоту"));
    var z = a.length > 1 ? a.slice(0, -1).join(", ") + L(" и ", " і ") + a[a.length - 1] : a[0];
    return L("Совпали ", "Збіглися ") + z + (x.p === 2 ? L(", города рядом", ", міста поруч") : "");
  }
  /* ссылка на сам тур: сервер пропускает только наши партнёрские адреса, проверяем ещё раз */
  function tourLink(p, t) {
    if (!t || !/^https:\/\/(www\.awin1\.com\/cread\.php\?|www\.wakacje\.pl\/oferty\/)/.test(t.u || "")) return;
    var a = el(p, "a", "tl", L("Открыть этот тур", "Відкрити цей тур")); a.href = t.u; a.target = "_blank"; a.rel = "noopener sponsored";
  }
  function mateCard(p) {
    var c = document.createElement("article"); c.className = "card";
    el(c, "p", "who", p.n + ", " + years(p.age)); el(c, "p", "fit" + (p.fit.t && p.fit.p ? "" : " half"), p.fit.same ? L("Тот же тур", "Той самий тур") : fitText(p.fit));
    dl(el(c, "dl"), rowsOf(p)); tourLink(c, p.tour); if (p.note) el(c, "p", "say", p.note);
    var b = el(c, "button", "btn", L("Написать", "Написати")); b.type = "button"; b.addEventListener("click", function () { open(p); });
    return c;
  }
  function plural(n, a, b, c) { var d = n % 10, h = n % 100; return h > 10 && h < 20 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c; }
  function show(r, jump) {
    D = r; ver = r.v || ver; var m = r.me, isNew = m.st === "new", full = r.mates.filter(function (x) { return x.fit.t && x.fit.p; }), near = r.mates.filter(function (x) { return !(x.fit.t && x.fit.p); });
    $("anketa").hidden = true; $("intro").classList.add("small"); $("pary").hidden = false; $("chat").hidden = true; $("lists").hidden = $("pr-head").hidden = false;
    var talk = {}; r.chats.forEach(function (c) { talk[c.id] = 1; });
    $("vf").hidden = !isNew; $("v-l").textContent = L("Мы отправили код на ", "Ми надіслали код на ") + ((ME && ME.mail) || L("вашу почту", "вашу пошту")) + L(". Введите его: после этого вас увидят попутчики, и вы сможете им писать.", ". Введіть його: після цього вас побачать попутники, і ви зможете їм писати.");
    if (m.st === "hid") { $("pr-h").textContent = L("Анкета скрыта", "Анкету приховано"); $("pr-p").textContent = L("На вас пожаловались два разных человека, поэтому сайт скрыл анкету. Если это ошибка, напишите нам через форму на странице «Политика конфиденциальности».", "На вас поскаржилися двоє різних людей, тому сайт приховав анкету. Якщо це помилка, напишіть нам через форму на сторінці «Політика конфіденційності»."); }
    else {
      var n = full.length;
      $("pr-h").textContent = n && EN ? "You have " + n + (n === 1 ? " match" : " matches") : n ? L("Вам " + plural(n, "подходит ", "подходят ", "подходят ") + n + plural(n, " человек", " человека", " человек"), "Вам " + plural(n, "підходить ", "підходять ", "підходять ") + n + plural(n, " людина", " людини", " людей")) : isNew ? L("Осталось подтвердить почту", "Залишилося підтвердити пошту") : L("Вы в списке попутчиков", "Ви у списку попутників");
      $("pr-p").textContent = n ? L("Напишите тому, кто понравился. Можно сразу нескольким.", "Напишіть тому, хто сподобався. Можна одразу кільком.") : L("Пока никто не совпал полностью. Как только появится подходящий человек, мы пришлём письмо.", "Поки ніхто не збігся повністю. Щойно з’явиться людина, яка підходить, ми надішлемо лист.");
    }
    $("cl-w").hidden = !r.chats.length; var cl = $("cl"); cl.textContent = "";
    r.chats.forEach(function (c) {
      var b = el(cl, "button", "crow" + (c.un ? " un" : "")); b.type = "button"; el(b, "b", "", c.n + ", " + c.age); el(b, "span", "x", c.st ? T.err.end : (c.my ? L("Вы: ", "Ви: ") : "") + c.x); el(b, "span", "t", when(c.at)); if (c.un) el(b, "i", "", c.un).setAttribute("aria-label", L("новых: ", "нових: ") + c.un);
      b.addEventListener("click", function () { open(c); });
    });
    var a = $("mates"); a.textContent = ""; full.forEach(function (p) { a.appendChild(mateCard(p)); }); $("m1-w").hidden = !n; $("m1-h").textContent = r.chats.length ? L("Подходят вам", "Підходять вам") : ""; $("m1-h").hidden = !r.chats.length;
    var z = $("near"); z.textContent = ""; near.forEach(function (p) { z.appendChild(mateCard(p)); }); $("m2-w").hidden = !near.length || m.st === "hid";
    $("my-edit").hidden = m.st === "hid"; delB._ask = 0; delB.textContent = delT; $("my-e").textContent = "";
    if (jump) { var s = $("pary"); s.scrollIntoView(); s.focus({ preventScroll: true }); }
    tick(isNew ? 0 : 15000);
  }
  function when(t) { var d = new Date(t), n = new Date(), h = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); return d.toDateString() === n.toDateString() ? h : ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2) + " " + h; }

  /* ---------- код из письма ---------- */
  $("vf").addEventListener("submit", function (e) {
    e.preventDefault(); var c = $("v-code").value.replace(/\D/g, ""), b = $("vf").querySelector(".btn"); if (c.length !== 6) { $("v-e").textContent = L("В коде шесть цифр.", "У коді шість цифр."); return; }
    b.disabled = true; $("v-e").textContent = "";
    api("code", { code: c }).then(function (r) { b.disabled = false; if (!r.ok) { $("v-e").textContent = why(r.err); return; } take(r); show(r, true); });
  });
  $("v-again").addEventListener("click", function () { $("v-e").textContent = T.send; api("again", {}).then(function (r) { $("v-e").textContent = r.ok ? L("Отправили ещё раз.", "Надіслали ще раз.") : why(r.err); }); });
  function take(r) { if (r.id) { ME = { id: r.id, key: r.key, mail: ME && ME.mail }; store(ME); } }

  $("my-edit").addEventListener("click", function () { $("pary").hidden = true; tick(0); setTour(D.me.tour ? Object.assign({ s: null }, D.me.tour) : null); form(true); $("anketa").scrollIntoView(); });
  var delB = $("my-del"), delT = delB.textContent;
  delB.addEventListener("click", function () {
    if (!delB._ask) { delB._ask = 1; delB.textContent = L("Точно удалить анкету и чаты?", "Точно видалити анкету й чати?"); return; }
    $("my-e").textContent = L("Удаляем…", "Видаляємо…");
    api("del", {}).then(function (r) { if (!r.ok) { $("my-e").textContent = why(r.err); return; } forget(); tick(0); $("pary").hidden = true; $("intro").classList.remove("small"); setTour(null); f.reset(); S.sex = S.mate = S.sum = ""; S.to = []; S.when = []; form(false); $("p-all").textContent = L("Анкета и чаты удалены.", "Анкету й чати видалено."); $("anketa").scrollIntoView(); });
  });

  /* ---------- чат ---------- */
  var who = null, last = 0, hot = 0, timer = 0, loading = 0;
  function open(p) {
    if (D && D.me.st === "new") { $("vf").scrollIntoView({ block: "center" }); $("v-code").focus({ preventScroll: true }); $("v-e").textContent = T.err["new"]; return; }
    who = p; last = 0; hot = Date.now(); loading++; $("lists").hidden = $("pr-head").hidden = true; $("chat").hidden = false; $("ch-log").textContent = ""; $("ch-e").textContent = ""; $("ch-why").hidden = true;
    $("ch-n").textContent = p.n + ", " + p.age; $("ch-s").textContent = p.tour ? p.tour.h : (p.to || []).map(toName).join(", ");
    var cl = $("ch-l"); cl.textContent = ""; tourLink(cl, p.tour || D && D.me.tour);
    $("ch-f").hidden = false; $("ch-bad").hidden = false; $("ch-q").textContent = "";
    line(L("Открываем чат…", "Відкриваємо чат…"), "sys wait"); $("pary").scrollIntoView(); poll(true);
  }
  function line(t, c) { var e = document.createElement("p"); e.className = c; e.textContent = t; var g = $("ch-log"); g.appendChild(e); g.scrollTop = g.scrollHeight; return e; }
  function quick() {
    var q = $("ch-q"); q.textContent = "";
    [L("Здравствуйте! Вы ещё ищете попутчика?", "Вітаю! Ви ще шукаєте попутника?"), L("Созвонимся по видео?", "Зідзвонимося по відео?"), L("Как разделим оплату?", "Як розділимо оплату?")].forEach(function (t) { var b = el(q, "button", "chip", t); b.type = "button"; b.addEventListener("click", function () { b.remove(); say(t); }); });
  }
  function put(r) {
    var w = $("ch-log").querySelector(".wait"); if (w) w.remove();
    (r.m || []).forEach(function (m) { if (m.i <= last) return; last = m.i; if (m.my) { var p = $("ch-log").querySelector(".me.pend"); if (p && p._x === m.x) { p.classList.remove("pend"); return; } } line(m.x, m.my ? "me" : "it"); if (!m.my) hot = Date.now(); });
    if (r.st) shut();
  }
  function shut() { if ($("ch-f").hidden) return; $("ch-f").hidden = $("ch-q").hidden = $("ch-bad").hidden = true; line(T.err.end, "sys"); }
  function poll(first) {
    var me = loading; return api("poll", who ? { w: who.id, i: last } : {}).then(function (r) {
      if (me !== loading) return;
      if (r.err === "gone") { forget(); location.reload(); return; }
      if (!r.ok) { if (first) { $("ch-e").textContent = why(r.err); } return next(); }
      if (who) { put(r); if (first && !$("ch-f").hidden) { $("ch-q").hidden = last > 0; if (!last) quick(); $("ch-t").focus({ preventScroll: true }); } if (first) $("ch-e").textContent = ""; }
      else if (r.v !== ver) { ver = r.v; return api("me", {}).then(function (x) { if (me === loading && x.ok && !who && !$("pary").hidden) show(x); else next(); }); }
      next();
    });
  }
  /* в открытом чате спрашиваем каждые 4 секунды, через три минуты тишины реже; когда вкладка скрыта, не спрашиваем */
  function next() { tick(who ? (Date.now() - hot < 180000 ? 4000 : 15000) : 15000); }
  function tick(ms) { clearTimeout(timer); if (ms) timer = setTimeout(function () { if (document.hidden) return; poll(); }, ms); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && ME && D && D.me.st === "ok" && !$("pary").hidden) { hot = Date.now(); tick(300); } });
  function say(t) {
    var p = line(t, "me pend"); p._x = t; hot = Date.now(); $("ch-e").textContent = ""; var to = who, me = loading;
    api("say", { w: to.id, x: t, i: last }).then(function (r) {
      if (me !== loading) return;
      if (!r.ok) { p.remove(); $("ch-e").textContent = why(r.err); if (r.err === "end" || r.err === "left") shut(); else if (!$("ch-t").value) $("ch-t").value = t; return; }
      put(r); next();
    });
  }
  $("ch-f").addEventListener("submit", function (e) { e.preventDefault(); var t = $("ch-t").value.replace(/\s+/g, " ").trim(); if (!t) return; $("ch-t").value = ""; $("ch-q").hidden = true; say(t); });
  function back() { who = null; loading++; tick(0); return api("me", {}).then(function (r) { if (r.ok) show(r, true); else { $("chat").hidden = true; $("lists").hidden = $("pr-head").hidden = false; next(); } }); }
  $("ch-back").addEventListener("click", function () { $("chat").hidden = true; $("lists").hidden = $("pr-head").hidden = false; $("pary").scrollIntoView(); back(); });
  $("ch-bad").addEventListener("click", function () { var w = $("ch-why"); w.hidden = !w.hidden; $("ch-bad").setAttribute("aria-expanded", String(!w.hidden)); });
  $("why-x").addEventListener("click", function () { $("ch-why").hidden = true; $("ch-bad").setAttribute("aria-expanded", "false"); });
  $("ch-why").querySelectorAll("[data-why]").forEach(function (b) {
    b.addEventListener("click", function () {
      var y = b.dataset.why; loading++; tick(0); $("ch-e").textContent = T.send;
      api("bad", { w: who.id, why: y }).then(function (r) { if (!r.ok) { $("ch-e").textContent = why(r.err); return; } who = null; show(r, true); $("pr-p").textContent = y ? L("Жалоба принята, чат закрыт. Этот человек вам больше не напишет.", "Скаргу прийнято, чат закрито. Ця людина вам більше не напише.") : L("Чат закрыт. Этот человек вам больше не напишет.", "Чат закрито. Ця людина вам більше не напише."); });
    });
  });

  /* на телефоне карточка стоит внутри анкеты, перед согласием: человек видит, что именно разрешает показать */
  var peek = document.querySelector(".peek"), side = peek.parentNode, mq = matchMedia("(max-width:900px)");
  function place() { if (mq.matches) $("p-mailbox").before(peek); else side.appendChild(peek); }
  mq.addEventListener("change", place); place();

  /* ---------- вход: ссылка из письма, сохранённая анкета или карточка тура ---------- */
  var h = /^#me=([a-z0-9]{12})\.([\w-]{32})(?:\.([a-z0-9]{12}))?$/.exec(location.hash), want = fromUrl(location.search), chatWith = h && h[3];
  if (h) { ME = { id: h[1], key: h[2], mail: ME && ME.id === h[1] ? ME.mail : "" }; store(ME); if (history.replaceState) history.replaceState(null, "", location.pathname + location.search); }
  setTour(want); form(false);
  if (ME) {
    if (!want) { $("anketa").hidden = true; $("pary").hidden = false; $("lists").hidden = true; $("pr-h").textContent = L("Открываем вашу анкету…", "Відкриваємо вашу анкету…"); $("intro").classList.add("small"); }
    api("me", h ? { link: 1 } : {}).then(function (r) {
      if (r.err === "net" || r.err === "fail") { if (!want) $("pr-h").textContent = L("Анкета не открылась", "Анкета не відкрилася"), $("pr-p").textContent = T.net; return; }
      if (!r.ok) { forget(); $("pary").hidden = true; $("intro").classList.remove("small"); form(false); $("p-all").textContent = why(r.err); return; }
      take(r);
      if (want && r.me.st !== "hid") { D = r; if (r.me.st === "ok") form(true); return; }
      show(r, !!h);
      if (chatWith) { var c = r.chats.concat(r.mates).filter(function (x) { return x.id === chatWith; })[0]; if (c) open(c); }
    });
  }
})();
