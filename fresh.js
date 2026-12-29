/* Двое на острове: три самых дешёвых свежих тура на Мадейру для страниц «Мадейра в январе» и «Сколько стоит неделя».
   На странице с ценами пересчитывает сумму по самому дешёвому туру с завтраками. */
(function () {
  var box = document.getElementById("fresh"); if (!box) return;
  var LG = window.LANG || "ru", EN = LG === "en" && window.EN, UK = LG === "uk", BASE = window.BASE || "";
  function f(t, k) { return EN ? EN.fld(t, k) : (UK && t[k + "_uk"]) || t[k] || ""; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function eur(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + "\u00a0€"; }
  function hide() { var w = document.getElementById("fresh"); if (w) w.textContent = ""; }
  fetch("https://api.github.com/repos/dvoenaostrove/dvoenaostrove.github.io/contents/tours", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (a) {
      var n = a.map(function (x) { return x.name; }).filter(function (s) { return /^\d{4}-\d{2}-\d{2}.*\.json$/.test(s); }).sort().reverse().slice(0, 12);
      return Promise.all(n.map(function (s) { return fetch(BASE + "tours/" + s, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }));
    })
    .then(function (files) {
      var today = new Date().toISOString().slice(0, 10), all = [];
      files.forEach(function (fl) { if (fl && fl.tours) fl.tours.forEach(function (t) { if (/Мадейр/.test(t.dest || "") && t.eur > 0 && /^https:\/\//.test(t.url || "") && !((t.until || t.start || "9") < today)) { t._d = fl.date || ""; all.push(t); } }); });
      if (!all.length) return hide();
      /* цены только за последний день, когда туры проверяли */
      var last = all.reduce(function (m, t) { return t._d > m ? t._d : m; }, ""), now = all.filter(function (t) { return t._d === last; }).sort(function (a, b) { return a.eur - b.eur; }), used = {}, n = 0;
      box.textContent = "";
      now.forEach(function (t) {
        if (n > 2 || used[t.hotel]) return; used[t.hotel] = 1; n++;
        var a = el("a", "row"); a.href = t.url; a.target = "_blank"; a.rel = "sponsored noopener"; a.setAttribute("data-tour", t.hotel);
        a.appendChild(el("b", null, t.hotel)); a.appendChild(el("i", null, eur(t.eur)));
        a.appendChild(el("span", null, [f(t, "dest").replace(/^[^,]+,\s*/, ""), "✈\u00a0" + f(t, "dep"), f(t, "dates"), f(t, "food").toLowerCase()].filter(Boolean).join(" · "))); box.appendChild(a);
      });
      var d = last.split("-").reverse().join(".");
      box.appendChild(el("p", "src", (EN ? "Prices on " : UK ? "Ціни на " : "Цены на ") + d + (EN ? ", they change every day." : UK ? ", змінюються щодня." : ", меняются каждый день.")));
      var c = now.filter(function (t) { return /Завтрак/i.test(t.food || ""); })[0], S = function (k) { return document.querySelectorAll('[data-sum="' + k + '"]'); };
      if (c && S("all").length) {
        var rest = 488, sum = c.eur * 2 + rest;   /* 189 + 112 + 90 + 23 + 18 + 56 */
        S("tour").forEach(function (e) { e.textContent = eur(c.eur * 2); }); S("all").forEach(function (e) { e.textContent = eur(sum); }); S("one").forEach(function (e) { e.textContent = eur(Math.round(sum / 2)); });
        S("note").forEach(function (e) { e.textContent = [c.hotel, "✈\u00a0" + f(c, "dep"), f(c, "dates"), eur(c.eur) + (EN ? " per person" : UK ? " з людини" : " с человека")].join(", ") + (EN ? ". Price on " : UK ? ". Ціна на " : ". Цена на ") + d; });
      }
    }).catch(hide);
})();
