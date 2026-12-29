/* dvoenaostrove.com — счётчик посещений (пишет в Google-таблицу владельца) */
(function () {
  try {
    var EP = "https://script.google.com/macros/s/AKfycbwWSW3b_JBXwRSuh2veCal_BtkfYe6LcTR-cn5C8jzsnsTkqzhj_QMSq4IM-uoxwwNk/exec";
    if (location.hostname !== "dvoenaostrove.com" && location.hostname !== "www.dvoenaostrove.com") return;
    if (localStorage.getItem("dn_off") === "1") return; /* посетитель отключил счётчик на странице политики */
    var q = new URLSearchParams(location.search), ref = document.referrer || "", h = "";
    try { h = ref ? new URL(ref).hostname : ""; } catch (e) {}
    var ua = navigator.userAgent, own = /dvoenaostrove\.com$/.test(h);
    var src = sessionStorage.getItem("dn_src");
    if (!src) {
      var p = (q.get("src") || q.get("utm_source") || "").toLowerCase();
      var map = { tiktok: "TikTok", tt: "TikTok", tg: "Telegram", telegram: "Telegram", ig: "Instagram", instagram: "Instagram", yt: "YouTube", youtube: "YouTube", fb: "Facebook", facebook: "Facebook", car: "Наклейка в машине", qr: "QR-код" };
      if (p) src = map[p] || p;
      else if (q.get("tour")) src = "Прислал друг";
      else if (/musical_ly|bytedance|tiktok/i.test(ua) || /tiktok/.test(h)) src = "TikTok";
      else if (/telegram/i.test(ua) || /(^|\.)t\.me$|telegram/.test(h)) src = "Telegram";
      else if (/instagram/i.test(ua) || /instagram/.test(h)) src = "Instagram";
      else if (/FBAN|FBAV|FB_IAB/i.test(ua) || /facebook/.test(h)) src = "Facebook";
      else if (/youtube/.test(h)) src = "YouTube";
      else if (/google\./.test(h)) src = "Google";
      else if (h && !own) src = h;
      else src = "Прямой заход";
      sessionStorage.setItem("dn_src", src);
    }
    var rnd = function (n) { return Math.random().toString(36).slice(2, 2 + n); };
    var vid = localStorage.getItem("dn_vid"); if (!vid) { vid = rnd(8); localStorage.setItem("dn_vid", vid); }
    var sid = sessionStorage.getItem("dn_sid"); if (!sid) { sid = rnd(6); sessionStorage.setItem("dn_sid", sid); }
    var send = function (page, ref) {
      if (localStorage.getItem("dn_off") === "1") return;
      var body = JSON.stringify({ t: "pv", p: page, s: src, r: ref, m: /Mobi|Android|iPhone/i.test(ua) ? 1 : 0, l: /^(uk|en)/.test(document.documentElement.lang) ? document.documentElement.lang.slice(0, 2) : "ru", v: vid, k: sid });
      if (navigator.sendBeacon) navigator.sendBeacon(EP, new Blob([body], { type: "text/plain" }));
      else fetch(EP, { method: "POST", mode: "no-cors", keepalive: true, body: body });
    };
    window.dnStat = function (name) { send("Клик: " + String(name).slice(0, 60), ""); };
    send(location.pathname, h && !own ? h : "");
    /* нажатия на внешние ссылки: какой тур или сервис открыли. В таблице это строки «Клик: …» */
    document.addEventListener("click", function (ev) {
      try {
        var a = ev.target.closest && ev.target.closest("a[href]"); if (!a) return;
        var u = new URL(a.href, location.href);
        if (!/^https?:$/.test(u.protocol) || /(^|\.)dvoenaostrove\.com$/.test(u.hostname)) return;
        var to = u.hostname; try { if (u.searchParams.get("ued")) to = new URL(u.searchParams.get("ued")).hostname; } catch (e) {}
        var card = a.closest(".tour"), h3 = card && card.querySelector("h3"), tour = a.getAttribute("data-tour") || (h3 && h3.textContent);
        var name = String(tour || a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 42);
        send((tour ? "Клик: тур · " : "Клик: ") + name + " → " + to.replace(/^www\./, "").slice(0, 20), "");
      } catch (e) {}
    }, true);
  } catch (e) {}
})();
