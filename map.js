/* Карта троп PR Мадейры. Данные: OpenStreetMap (tracks/pr.json) */
(function () {
  var el = document.getElementById("trailmap");
  if (!el || !window.L) return;
  var UK = window.LANG === "uk";
  var BASE = window.BASE || "";
  var BOOK = "https://simplifica.madeira.gov.pt/services/78-82-259";
  var TX = window.LANG === "en" ? { book: "Book and pay", km: "km", fail: "The map didn’t load. Refresh the page." } : UK
    ? { book: "Забронювати й оплатити", km: "км", fail: "Не вдалося завантажити карту. Оновіть сторінку." }
    : { book: "Забронировать и оплатить", km: "км", fail: "Не удалось загрузить карту. Обновите страницу." };
  var COLORS = ["#d7263d", "#1b998b", "#2e86ab", "#f46036", "#7b2cbf", "#0f8b8d", "#c1121f", "#3a86ff", "#e36414", "#5f0f40"];

  var map = L.map(el, { scrollWheelZoom: false, zoomControl: true }).setView([32.75, -16.97], 10);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 17,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);

  var layers = {};
  function popup(t) {
    var d = document.createElement("div");
    var b = document.createElement("b"); b.textContent = t.ref.replace(/^PR/, "PR ");
    d.appendChild(b);
    var n = document.createElement("div"); n.textContent = t.name.replace(/^PR ?[\d.]+\s*-\s*/, ""); d.appendChild(n);
    if (t.dist) { var k = document.createElement("div"); k.textContent = t.dist + " " + TX.km; k.style.color = "#4a6370"; d.appendChild(k); }
    var a = document.createElement("a");
    a.href = BOOK; a.target = "_blank"; a.rel = "noopener"; a.textContent = TX.book;
    a.style.cssText = "display:inline-block;margin-top:8px;padding:8px 12px;border-radius:10px;background:#0a6e8f;color:#fff;font-weight:700;text-decoration:none";
    d.appendChild(a);
    return d;
  }

  fetch(BASE + "tracks/pr.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      data.sort(function (a, b) { return a.ref.localeCompare(b.ref, undefined, { numeric: true }); });
      data.forEach(function (t, i) {
        var g = L.polyline(t.lines, { color: COLORS[i % COLORS.length], weight: 4, opacity: 0.9 });
        g.bindTooltip(t.ref.replace(/^PR/, "PR "), { sticky: true });
        g.bindPopup(popup(t));
        g.on("mouseover", function () { g.setStyle({ weight: 7 }); });
        g.on("mouseout", function () { g.setStyle({ weight: 4 }); });
        g.addTo(map);
        layers[t.ref] = g;
      });
    })
    .catch(function () {
      var p = document.createElement("p"); p.className = "empty"; p.textContent = TX.fail; el.parentNode.insertBefore(p, el);
    });

  window.DN_showTrail = function (ref) {
    var g = layers[ref];
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    if (!g) return;
    setTimeout(function () { map.fitBounds(g.getBounds(), { padding: [24, 24] }); g.openPopup(); }, 450);
  };
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-trail]");
    if (b) { ev.preventDefault(); window.DN_showTrail(b.getAttribute("data-trail")); }
  });
})();
