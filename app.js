/* Двое на острове: загрузка свежих туров из папки tours/ */
(function () {
  var REPO = "dvoenaostrove/dvoenaostrove.github.io";
  var DAYS = 21;
  var FROM = { de: "из Германии", uk: "из Англии", pl: "из Польши", pt: "из Португалии", ca: "из Канады", us: "из США", other: "" };
  var FLAG = { de: "🇩🇪", uk: "🇬🇧", pl: "🇵🇱", pt: "🇵🇹", ca: "🇨🇦", us: "🇺🇸", other: "🌍" };

  function iso(d) { return d.toISOString().slice(0, 10); }
  function minDate() { var d = new Date(); d.setDate(d.getDate() - DAYS); return iso(d); }

  function listFiles() {
    return fetch("https://api.github.com/repos/" + REPO + "/contents/tours", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (a) {
        var min = minDate();
        return a.map(function (f) { return f.name; })
          .filter(function (n) { return /^\d{4}-\d{2}-\d{2}.*\.json$/.test(n) && n.slice(0, 10) >= min; });
      })
      .catch(function () {
        // запасной путь: по одному файлу на день
        var out = [], d = new Date();
        for (var i = 0; i < DAYS; i++) { out.push(iso(d) + ".json"); d.setDate(d.getDate() - 1); }
        return out;
      });
  }

  function load() {
    return listFiles().then(function (names) {
      names.sort().reverse();
      return Promise.all(names.map(function (n) {
        return fetch("tours/" + n, { cache: "no-cache" })
          .then(function (r) { return r.ok ? r.json() : null; })
          .catch(function () { return null; });
      })).then(function (files) {
        var today = iso(new Date()), seen = {}, out = [];
        files.forEach(function (f, i) {
          if (!f || !f.tours) return;
          f.tours.forEach(function (t) {
            var until = t.until || t.start;
            if (!t.url || !/^https:\/\//.test(t.url)) return;
            if (until && until < today) return;
            if (seen[t.url]) return;
            seen[t.url] = 1;
            t._added = f.date || names[i].slice(0, 10);
            t._order = out.length;
            out.push(t);
          });
        });
        return out;
      });
    });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function card(t, showCountry) {
    var a = el("article", "tour");
    var dest = (showCountry ? (FLAG[t.country] || "") + " " : "") + t.dest +
      (showCountry && FROM[t.country] ? " · вылет " + FROM[t.country] : "");
    a.appendChild(el("div", "dest", dest));
    a.appendChild(el("h3", null, t.hotel));
    var ul = el("ul");
    if (t.dep) ul.appendChild(el("li", null, "✈️ Вылет: " + t.dep));
    if (t.dates) ul.appendChild(el("li", null, "📅 " + t.dates));
    if (t.food) ul.appendChild(el("li", null, "🍽 " + t.food));
    a.appendChild(ul);
    var row = el("div", "row");
    var p = el("div", "price", t.price);
    p.appendChild(el("span", "per", t.per || ""));
    row.appendChild(p);
    var go = el("a", "go", "Смотреть тур");
    go.href = t.url; go.rel = "sponsored noopener";
    row.appendChild(go);
    a.appendChild(row);
    var d = t._added ? t._added.split("-").reverse().join(".") : "";
    if (d) a.appendChild(el("p", "seen", "Цена на " + d + ", меняется каждый день"));
    return a;
  }

  window.renderCountry = function (code, box) {
    load().then(function (all) {
      var list = all.filter(function (t) { return t.country === code; })
        .sort(function (x, y) { return (x.eur || 9e9) - (y.eur || 9e9); })
        .slice(0, 8);
      box.textContent = "";
      if (!list.length) {
        box.appendChild(el("p", "empty", "Свежие туры отсюда появятся в ближайшие дни. А пока загляните в поиск ниже или напишите нам — подберём."));
        return;
      }
      list.forEach(function (t) { box.appendChild(card(t, false)); });
    });
  };

  window.renderLatest = function (box, n) {
    load().then(function (all) {
      n = n || 4;
      // самые новые, но по одному на страну, чтобы было разнообразно
      var list = [], used = {};
      all.forEach(function (t) { if (list.length < n && !used[t.country]) { used[t.country] = 1; list.push(t); } });
      all.forEach(function (t) { if (list.length < n && list.indexOf(t) < 0) list.push(t); });
      box.textContent = "";
      if (!list.length) { box.closest("section").hidden = true; return; }
      list.forEach(function (t) { box.appendChild(card(t, true)); });
    });
  };
})();
