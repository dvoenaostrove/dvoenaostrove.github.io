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
    var d = { t: "pv", p: location.pathname, s: src, r: h && !own ? h : "", m: /Mobi|Android|iPhone/i.test(ua) ? 1 : 0, l: document.documentElement.lang === "uk" ? "uk" : "ru", v: vid, k: sid };
    var body = JSON.stringify(d);
    if (navigator.sendBeacon) navigator.sendBeacon(EP, new Blob([body], { type: "text/plain" }));
    else fetch(EP, { method: "POST", mode: "no-cors", body: body });
  } catch (e) {}
})();
