/* Двое на острове: туры, подбор, чек-лист, перевод на украинский */
(function () {
  var REPO = "dvoenaostrove/dvoenaostrove.github.io";
  var DAYS = 21;
  var LANG = window.LANG || "ru";
  var BASE = window.BASE || "";
  var UK = LANG === "uk", EN = LANG === "en" && window.EN;

  /* ---------- запоминаем язык ---------- */
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("[data-setlang]");
    if (a) store("dn_lang", a.getAttribute("data-setlang"));
  });
  if (!UK && BASE === "" && !store("dn_lang")) {
    var nl = (navigator.language || "").toLowerCase();
    if (nl.indexOf("uk") === 0) { store("dn_lang", "uk"); location.replace("ua/" + location.pathname.split("/").pop()); return; }
  }
  if (!UK && store("dn_lang") === "uk" && BASE === "") {
    location.replace("ua/" + location.pathname.split("/").pop()); return;
  }

  /* ---------- тексты интерфейса ---------- */
  var TX = {
    ru: { from: { de: "из Германии", uk: "из Англии", pl: "из Польши", pt: "из Португалии", ca: "из Канады", us: "из США", other: "" },
      dep: "Вылет: ", look: "Смотреть тур", price: "Цена на ", changes: ", меняется каждый день", from_: "вылет ",
      empty: "Свежие туры отсюда появятся в ближайшие дни. А пока загляните в поиск ниже или напишите нам — подберём.",
      cheapFrom: "от ", sheetH: "Тур открылся в новой вкладке", sheetP: "Что ещё пригодится в поездке:",
      kit: [["Трансфер из аэропорта", "kiwitaxi"], ["Машина", "car"], ["Экскурсии", "tours"], ["Интернет eSIM", "esim"]],
      allTrip: "Собрать всю поездку по шагам", close: "Закрыть" },
    uk: { from: { de: "з Німеччини", uk: "з Англії", pl: "з Польщі", pt: "з Португалії", ca: "з Канади", us: "зі США", other: "" },
      dep: "Виліт: ", look: "Дивитися тур", price: "Ціна на ", changes: ", змінюється щодня", from_: "виліт ",
      empty: "Свіжі тури звідси з'являться найближчими днями. А поки зазирніть у пошук нижче або напишіть нам — підберемо.",
      cheapFrom: "від ", sheetH: "Тур відкрився в новій вкладці", sheetP: "Що ще знадобиться в подорожі:",
      kit: [["Трансфер з аеропорту", "kiwitaxi"], ["Авто", "car"], ["Екскурсії", "tours"], ["Інтернет eSIM", "esim"]],
      allTrip: "Зібрати всю подорож крок за кроком", close: "Закрити" },
    en: { from: { de: "from Germany", uk: "from the UK", pl: "from Poland", pt: "from Portugal", ca: "from Canada", us: "from the USA", other: "" },
      dep: "From ", look: "View deal", price: "Price on ", changes: ", changes every day", from_: "departing ",
      empty: "New deals from here will appear in the next few days. Meanwhile, try the search below or write to us and we’ll look for one.",
      cheapFrom: "from ", sheetH: "The deal opened in a new tab", sheetP: "What else you may need for the trip:",
      kit: [["Airport transfer", "kiwitaxi"], ["Car hire", "car"], ["Excursions", "tours"], ["eSIM internet", "esim"]],
      allTrip: "Plan the whole trip step by step", close: "Close" }
  }[LANG];
  var LINKS = {
    kiwitaxi: "https://kiwitaxi.tpx.li/8NBKgBsg?erid=2VtzqvfmYrL",
    car: "https://discovercars.tpx.li/faEFiLD8?erid=2VtzqvcoaHe",
    tours: "https://getyourguide.tpx.li/QVJkOwy2?erid=2VtzqvVPdsv",
    toursMad: "https://www.viator.com/Madeira/d5392-ttd?pid=P00337599&mcid=42383&medium=link&campaign=site",
    esim: "https://airalo.tpx.li/3yz2uCuh?erid=2VtzqvpfUYQ"
  };
  var FLAG = { de: "🇩🇪", uk: "🇬🇧", pl: "🇵🇱", pt: "🇵🇹", ca: "🇨🇦", us: "🇺🇸", other: "🌍" };

  /* ---------- перевод полей тура на украинский ---------- */
  var DICT = [
    ["января", "січня"], ["февраля", "лютого"], ["марта", "березня"], ["апреля", "квітня"], ["мая", "травня"], ["июня", "червня"],
    ["июля", "липня"], ["августа", "серпня"], ["сентября", "вересня"], ["октября", "жовтня"], ["ноября", "листопада"], ["декабря", "грудня"],
    ["Всё включено", "Все включено"], ["Все включено", "Все включено"], ["Завтраки", "Сніданки"], ["Без питания", "Без харчування"],
    ["Полупансион", "Напівпансіон"], ["Полный пансион", "Повний пансіон"], ["ночей", "ночей"], ["ночи", "ночі"],
    ["даты — на сайте", "дати — на сайті"], ["с человека", "з людини"], ["за двоих", "за двох"], ["на выходные", "на вихідні"],
    ["Египет", "Єгипет"], ["Тунис", "Туніс"], ["Турция", "Туреччина"], ["Алания", "Аланія"], ["Анталья", "Анталія"], ["Фуэртевентура", "Фуертевентура"],
    ["Гран-Канария", "Гран-Канарія"], ["Канары", "Канари"], ["Кипр", "Кіпр"], ["Доминикана", "Домінікана"], ["Греция", "Греція"],
    ["Испания", "Іспанія"], ["Португалия", "Португалія"], ["Италия", "Італія"], ["Таиланд", "Таїланд"], ["Мальдивы", "Мальдіви"],
    ["Азоры", "Азори"], ["Иордания", "Йорданія"], ["ОАЭ", "ОАЕ"], ["Хорватия", "Хорватія"], ["Шарм-эль-Шейх", "Шарм-ель-Шейх"],
    ["Марса-Алам", "Марса-Алам"], ["Кёльн", "Кельн"], ["Берлин", "Берлін"], ["Бристоль", "Брістоль"], ["Катовице", "Катовіце"],
    ["Лиссабон", "Лісабон"], ["Базель", "Базель"], ["Мюнстер", "Мюнстер"], ["Ганновер", "Ганновер"], ["Нюрнберг", "Нюрнберг"],
    ["Майами", "Маямі"], ["Бирмингем", "Бірмінгем"], ["Гданьск", "Гданськ"], ["Краков", "Краків"], ["Вена", "Відень"], ["Цюрих", "Цюрих"],
    ["от ", "від "]
  ];
  function tr(s) {
    if (EN) return EN.tr(s);
    if (!UK || !s) return s || "";
    DICT.forEach(function (p) { s = s.split(p[0]).join(p[1]); });
    return s;
  }
  function f(t, k) { if (EN) return EN.fld(t, k); return UK && t[k + "_uk"] ? t[k + "_uk"] : tr(t[k]); }

  /* ---------- загрузка туров ---------- */
  function iso(d) { return d.toISOString().slice(0, 10); }
  function minDate() { var d = new Date(); d.setDate(d.getDate() - DAYS); return iso(d); }
  function listFiles() {
    return fetch("https://api.github.com/repos/" + REPO + "/contents/tours", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (a) {
        var min = minDate();
        return a.map(function (x) { return x.name; })
          .filter(function (n) { return /^\d{4}-\d{2}-\d{2}.*\.json$/.test(n) && n.slice(0, 10) >= min; });
      })
      .catch(function () {
        var out = [], d = new Date();
        for (var i = 0; i < DAYS; i++) { out.push(iso(d) + ".json"); d.setDate(d.getDate() - 1); }
        return out;
      });
  }
  var cache = null;
  function load() {
    if (cache) return cache;
    cache = listFiles().then(function (names) {
      names.sort().reverse();
      return Promise.all(names.map(function (n) {
        return fetch(BASE + "tours/" + n, { cache: "no-cache" })
          .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
      })).then(function (files) {
        var today = iso(new Date()), seen = {}, out = [];
        files.forEach(function (fl, i) {
          if (!fl || !fl.tours) return;
          fl.tours.forEach(function (t) {
            var until = t.until || t.start;
            if (!t.url || !/^https:\/\//.test(t.url)) return;
            if (until && until < today) return;
            var same = [t.hotel, t.dep, t.start, t.country].join("|");   /* тот же тур за прошлый день: оставляем свежую цену */
            if (seen[t.url] || seen[same]) return;
            seen[t.url] = seen[same] = 1;
            t._added = fl.date || names[i].slice(0, 10);
            out.push(t);
          });
        });
        return out;
      });
    });
    return cache;
  }

  /* ---------- карточка тура ---------- */
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }

  /* ---------- «Летите один»: цена для одного и ссылка на анкету попутчика ----------
     t.solo: число = цена для одного в евро; 0 = одному этот тур не продают; нет поля = не проверяли */
  var SOLO = LANG === "en" ? { pp: 'per person, two sharing', one: 'Going alone: ', two: 'For two only', ask: 'Going alone?', find: 'Find a travel buddy' } : LANG === "uk" ?
    { pp: 'з людини, якщо летите вдвох', one: 'Летите самі: ', two: 'Лише на двох', ask: 'Летите самі?', find: 'Знайти попутника' } :
    { pp: 'с человека, если летите вдвоём', one: 'Летите один: ', two: 'Только на двоих', ask: 'Летите один?', find: 'Найти попутчика' };
  function perTwo(s) { return s.replace(/^(с человека|з людини|per person)/, SOLO.pp).replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').replace(/ zł/g, '\u00a0zł'); }
  function soloRow(t) {
    var UKR = LANG === "uk", p = document.createElement('p'), s = document.createElement('span'), a = document.createElement('a'), q = new URLSearchParams();
    p.className = 'solo';
    s.textContent = t.solo > 0 ? SOLO.one + (/≈/.test(t.price || '') ? '≈\u00a0' : '') + t.solo + '\u00a0€' : t.solo === 0 ? SOLO.two : SOLO.ask;
    [['h', t.hotel], ['d', t.dest], ['du', t.dest_uk !== t.dest && t.dest_uk], ['w', t.dates], ['wu', t.dates_uk], ['f', t.dep], ['fu', t.dep_uk !== t.dep && t.dep_uk], ['m', t.start], ['e', t.eur], ['s', t.solo], ['u', t.url]].forEach(function (x) { if (x[1] != null && x[1] !== '' && x[1] !== false) q.set(x[0], x[1]); });
    a.textContent = SOLO.find; a.href = 'poputchiki.html?' + q.toString();
    p.appendChild(s); p.appendChild(a);
    return p;
  }

  (function () {
    var st = document.createElement("style");
    st.textContent = ".tour .solo{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2px 14px;margin:12px 0 0;padding-top:6px;border-top:1px solid var(--line);font-size:15.5px}" +
      ".tour .solo a{display:inline-flex;align-items:center;min-height:44px;font-weight:700;text-underline-offset:4px}";
    document.head.appendChild(st);
  })();
  function card(t, showFrom) {
    var a = el("article", "tour");
    var dest = (showFrom ? (FLAG[t.country] || "") + " " : "") + f(t, "dest") +
      (showFrom && TX.from[t.country] ? " · " + TX.from_ + TX.from[t.country] : "");
    a.appendChild(el("div", "dest", dest));
    a.appendChild(el("h3", null, EN ? EN.tr(t.hotel) : t.hotel));
    var ul = el("ul");
    if (t.dep) ul.appendChild(el("li", null, "✈️ " + TX.dep + f(t, "dep")));
    if (t.dates) ul.appendChild(el("li", null, "📅 " + f(t, "dates")));
    if (t.food) ul.appendChild(el("li", null, "🍽 " + f(t, "food")));
    a.appendChild(ul);
    var row = el("div", "row");
    var p = el("div", "price", tr(t.price));
    p.appendChild(el("span", "per", perTwo(f(t, "per"))));
    row.appendChild(p);
    var go = el("a", "go", TX.look);
    go.href = t.url; go.rel = "sponsored noopener"; go.target = "_blank";
    go.setAttribute("data-mad", /Мадейр/.test(t.dest || "") ? "1" : "0");
    row.appendChild(go);
    a.appendChild(row);
    a.appendChild(soloRow(t));
    if (t._added) a.appendChild(el("p", "seen", TX.price + t._added.split("-").reverse().join(".") + TX.changes));
    return a;
  }
  function fill(box, list, showFrom) {
    box.textContent = "";
    list.forEach(function (t) { box.appendChild(card(t, showFrom)); });
  }
  function byPrice(a, b) { return (a.eur || 9e9) - (b.eur || 9e9); }

  /* ---------- окно «что ещё пригодится» после клика по туру ---------- */
  function sheet(isMad) {
    if (document.querySelector(".sheet-bg")) return;
    var bg = el("div", "sheet-bg"), s = el("div", "sheet");
    s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true");
    var x = el("button", "x", "×"); x.setAttribute("aria-label", TX.close);
    s.appendChild(x);
    s.appendChild(el("h2", null, TX.sheetH));
    s.appendChild(el("p", "sub", TX.sheetP));
    var g = el("div", "grid");
    TX.kit.forEach(function (k) {
      var a = el("a", "btn"); a.href = (k[1] === "tours" && isMad) ? LINKS.toursMad : LINKS[k[1]];
      a.rel = "sponsored noopener"; a.target = "_blank";
      a.appendChild(el("b", null, k[0])); g.appendChild(a);
    });
    s.appendChild(g);
    var all = el("a", "btn-main", TX.allTrip); all.href = "poezdka.html"; all.style.marginTop = "14px";
    s.appendChild(all);
    bg.appendChild(s); document.body.appendChild(bg);
    function close() { bg.remove(); }
    x.addEventListener("click", close);
    bg.addEventListener("click", function (ev) { if (ev.target === bg) close(); });
    document.addEventListener("keydown", function k(ev) { if (ev.key === "Escape") { close(); document.removeEventListener("keydown", k); } });
    x.focus();
  }
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a.go");
    if (!a || a.getAttribute("data-kit") === "0" || !a.closest(".tour")) return;
    setTimeout(function () { sheet(a.getAttribute("data-mad") === "1"); }, 300);
  });

  /* ---------- публичные функции ---------- */
  var DN = window.DN = {};

  DN.latest = function (box, n) {
    load().then(function (all) {
      n = n || 4;
      var list = [], used = {};
      all.forEach(function (t) { if (list.length < n && !used[t.country]) { used[t.country] = 1; list.push(t); } });
      all.forEach(function (t) { if (list.length < n && list.indexOf(t) < 0) list.push(t); });
      if (!list.length) { box.closest("section").hidden = true; return; }
      fill(box, list, true);
    });
  };

  DN.cheapest = function (box) {
    load().then(function (all) {
      var best = {};
      all.forEach(function (t) {
        if (!t.eur) return;
        var key = (t.dest || "").split(",")[0].replace(/ на выходные/, "").trim();
        if (!best[key] || t.eur < best[key].eur) best[key] = t;
      });
      var list = Object.keys(best).map(function (k) { return best[k]; }).sort(byPrice).slice(0, 8);
      if (!list.length) { box.closest("section").hidden = true; return; }
      box.textContent = "";
      list.forEach(function (t) {
        var a = el("a", "chip"); a.href = t.url; a.rel = "sponsored noopener"; a.target = "_blank";
        a.className = "chip go";
        a.setAttribute("data-mad", /Мадейр/.test(t.dest || "") ? "1" : "0");
        a.appendChild(el("b", null, tr((t.dest || "").split(",")[0].replace(/ на выходные/, "")) + " " + TX.cheapFrom + "≈" + t.eur + " €"));
        a.appendChild(el("span", null, (FLAG[t.country] || "") + " " + (TX.from[t.country] || "") + (t.dates ? " · " + f(t, "dates") : "")));
        box.appendChild(a);
      });
    });
  };
  // чипы «дешевле всего» тоже открывают окно с услугами
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a.chip.go");
    if (a) setTimeout(function () { sheet(a.getAttribute("data-mad") === "1"); }, 300);
  });

  DN.country = function (code, box) {
    load().then(function (all) {
      var list = all.filter(function (t) { return t.country === code; }).sort(byPrice).slice(0, 8);
      if (!list.length) { box.textContent = ""; box.appendChild(el("p", "empty", TX.empty)); return; }
      fill(box, list, false);
    });
  };

  DN.madeira = function (box) {
    load().then(function (all) {
      var list = all.filter(function (t) { return /Мадейр/.test(t.dest || ""); }).sort(byPrice).slice(0, 6);
      if (!list.length) { box.closest("section").hidden = true; return; }
      fill(box, list, true);
    });
  };

  DN.quiz = function () {
    var ans = {};
    document.querySelectorAll(".q").forEach(function (q) {
      q.addEventListener("click", function (ev) {
        var b = ev.target.closest(".opt"); if (!b) return;
        q.querySelectorAll(".opt").forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        ans[q.getAttribute("data-q")] = b.getAttribute("data-v");
      });
    });
    function monthOff(iso) {
      if (!iso) return -1;
      var d = new Date(iso + "T00:00:00"), n = new Date();
      return (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth();
    }
    function kindOf(t) {
      var s = (t.dest || "") + " " + (t.dates || "");
      if (/выходн/.test(s)) return "short";
      if (/Мадейр/.test(s)) return "madeira";
      return "beach";
    }
    function match(t, a, strict) {
      if (a.from && a.from !== "any" && t.country !== a.from) return false;
      if (a.budget && a.budget !== "any" && (t.eur || 9e9) > +a.budget * (strict ? 1 : 1.25)) return false;
      if (strict && a.when && a.when !== "any") {
        var m = monthOff(t.start);
        if (a.when === "m0" && m !== 0) return false;
        if (a.when === "m1" && m !== 1) return false;
        if (a.when === "m2" && m < 2) return false;
      }
      if (a.kind && a.kind !== "any") {
        var k = kindOf(t);
        if (a.kind === "madeira" && k !== "madeira" && !(strict === false && k === "short" && /Мадейр/.test(t.dest || ""))) return false;
        if (a.kind === "short" && k !== "short") return false;
        if (a.kind === "beach" && k === "short" && strict) return false;
      }
      return true;
    }
    document.getElementById("qgo").addEventListener("click", function () {
      load().then(function (all) {
        var res = document.getElementById("qres"), list = document.getElementById("qlist"), msg = document.getElementById("qmsg"), tg = document.getElementById("qtg");
        var hit = all.filter(function (t) { return match(t, ans, true); }).sort(byPrice);
        msg.textContent = ""; tg.hidden = true;
        if (!hit.length) {
          hit = all.filter(function (t) { return match(t, ans, false); }).sort(byPrice);
          if (!hit.length) {
            var a2 = { from: ans.from }; hit = all.filter(function (t) { return match(t, a2, false); }).sort(byPrice);
          }
          msg.textContent = hit.length ? window.QUIZ_TXT.none : window.QUIZ_TXT.nothing;
          tg.hidden = false;
        }
        fill(list, hit.slice(0, 6), true);
        res.hidden = false;
        res.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  };

  DN.checklist = function () {
    var key = "dn_trip";
    var st = {}; try { st = JSON.parse(store(key) || "{}"); } catch (e) { st = {}; }
    document.querySelectorAll("input[data-step]").forEach(function (cb) {
      var k = cb.getAttribute("data-step");
      cb.checked = !!st[k];
      cb.closest(".step").classList.toggle("done", cb.checked);
      cb.addEventListener("change", function () {
        st[k] = cb.checked; store(key, JSON.stringify(st));
        cb.closest(".step").classList.toggle("done", cb.checked);
      });
    });
  };
})();
/* счётчик посещений */
(function(){try{var s=document.createElement("script");s.src=(window.BASE||"/")+"stats.js?v=3";s.defer=true;document.head.appendChild(s)}catch(e){}})();
