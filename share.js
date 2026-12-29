/* Двое на острове: «Отправить другу» на карточках туров. Ссылка ведёт на наш сайт, где этот тур показан первым (mir.js). */
(function () {
  /* короткий номер тура: отель, город вылета и дата. Цена меняется, номер остаётся */
  window.shareId = function (h, f, m) {
    var s = [h, f, m].map(function (x) { return String(x || "").trim().toLowerCase(); }).join("|"), a = 5381, b = 52711;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; }
    return a.toString(36) + b.toString(36).slice(-3);
  };
  var LG = (document.documentElement.lang || "ru").slice(0, 2), EN = LG === "en" && window.EN, UK = LG === "uk";
  var T = EN ? { b: "Send to a friend", h: "Send this deal", copy: "Copy link", ok: "Link copied", no: "Couldn’t copy", x: "Close", dep: "from ", pp: " per person, two sharing", go: "Shall we go?" } :
    UK ? { b: "Надіслати другу", h: "Надіслати тур", copy: "Скопіювати посилання", ok: "Посилання скопійовано", no: "Не вдалося скопіювати", x: "Закрити", dep: "виліт: ", pp: " з людини, якщо вдвох", go: "Летимо?" } :
    { b: "Отправить другу", h: "Отправить тур", copy: "Скопировать ссылку", ok: "Ссылка скопирована", no: "Не получилось скопировать", x: "Закрыть", dep: "вылет: ", pp: " с человека, если вдвоём", go: "Летим?" };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  var st = el("style");
  st.textContent = ".tour .shr{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:46px;margin:0;padding:0 14px;border:1px solid currentColor;border-radius:10px;background:none;color:inherit;font:inherit;font-size:15.5px;font-weight:600;cursor:pointer;opacity:.9}.tour>.shr{margin-top:10px}.tour .shr:hover{opacity:1;text-decoration:underline;text-underline-offset:4px}.tour .shr svg{width:18px;height:18px;flex:none}" +
    ".gift{padding:20px;border:1px solid #ffb65c;border-radius:14px;display:flex;flex-direction:column;gap:14px;scroll-margin-top:84px}.gift h3{font-size:24px}.gift p{color:var(--soft)}.gift .tours{grid-template-columns:minmax(0,420px)}.gift .tour p{color:inherit}@media(max-width:600px){.gift{padding:14px}.gift .tours{grid-template-columns:1fr}}" +
    ".shd{width:min(400px,calc(100vw - 32px));border:0;border-radius:16px;padding:18px;background:#071a26;color:#f3ecdf;font-family:inherit;color-scheme:dark}.shd::backdrop{background:rgba(3,12,18,.62)}.shd h2{margin:0 0 6px;font:600 20px/1.3 inherit;color:inherit}.shd p{margin:0 0 14px;font-size:15.5px;line-height:1.45;color:#c4c6c2}.shd a,.shd button{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin-top:10px;border:1px solid rgba(243,236,223,.4);border-radius:10px;background:none;color:inherit;font:inherit;font-size:17px;font-weight:600;text-decoration:none;cursor:pointer}.shd .m{background:#ffb65c;border-color:#ffb65c;color:#20140a}.shd a:focus-visible,.shd button:focus-visible,.tour .shr:focus-visible{outline:3px solid #ffb65c;outline-offset:3px}";
  document.head.appendChild(st);

  function info(q) {
    var g = function (k) { return EN ? EN.tr(q.get(k)) : (UK && q.get(k + "u")) || q.get(k) || ""; }, h = q.get("h") || "", e = +q.get("e");
    var a = [EN ? EN.tr(h) : h, g("d"), g("w"), g("f") ? T.dep + g("f") : ""].filter(Boolean).join(", ");
    return { h: h, t: a + (e > 0 ? ". " + e + " €" + T.pp : "") + ". " + T.go, u: "https://dvoenaostrove.com/" + (EN ? "en/" : UK ? "ua/" : "") + "mir.html?tour=" + window.shareId(h, q.get("f"), q.get("m")) };
  }
  function box(d) {
    var w = el("dialog", "shd"); w.setAttribute("aria-label", T.h);
    w.appendChild(el("h2", null, T.h)); w.appendChild(el("p", null, d.t));
    var wa = el("a", "m", "WhatsApp"), tg = el("a", null, "Telegram"), c = el("button", null, T.copy), x = el("button", null, T.x);
    wa.href = "https://wa.me/?text=" + encodeURIComponent(d.t + "\n" + d.u); tg.href = "https://t.me/share/url?url=" + encodeURIComponent(d.u) + "&text=" + encodeURIComponent(d.t);
    [wa, tg].forEach(function (a) { a.target = "_blank"; a.rel = "noopener"; w.appendChild(a); });
    c.type = x.type = "button"; w.appendChild(c); w.appendChild(x);
    c.addEventListener("click", function () {
      var ok = function () { c.textContent = T.ok; }, no = function () {
        var i = el("input"); i.value = d.u; i.style.cssText = "position:fixed;opacity:0"; w.appendChild(i); i.select(); var r = false; try { r = document.execCommand("copy"); } catch (e) {} i.remove(); c.textContent = r ? T.ok : T.no; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(d.u).then(ok, no); else no();
    });
    x.addEventListener("click", function () { w.close(); }); w.addEventListener("click", function (e) { if (e.target === w) w.close(); }); w.addEventListener("close", function () { w.remove(); });
    document.body.appendChild(w); if (w.showModal) w.showModal(); else w.setAttribute("open", "");
  }
  function send(q) {
    var d = info(q); if (window.dnStat) dnStat("поделиться · " + d.h);
    if (navigator.share && matchMedia("(pointer:coarse)").matches) navigator.share({ text: d.t, url: d.u }).catch(function (e) { if (!e || e.name !== "AbortError") box(d); });
    else box(d);
  }
  function add(card) {
    if (card.querySelector(".shr")) return; var s = card.querySelector(".solo"), l = s && s.querySelector('a[href*="poputchiki.html?"]'); if (!l) return;
    var b = el("button", "shr"); b.type = "button";
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
    b.appendChild(document.createTextNode(T.b));
    b.addEventListener("click", function () { send(new URLSearchParams(l.getAttribute("href").split("?")[1])); });
    s.parentNode.insertBefore(b, s.nextSibling);
  }
  function all() { document.querySelectorAll(".tour").forEach(add); }
  function start() { all(); if (window.MutationObserver) new MutationObserver(all).observe(document.body, { childList: true, subtree: true }); }
  if (document.body && document.readyState !== "loading") start(); else document.addEventListener("DOMContentLoaded", start);
})();
