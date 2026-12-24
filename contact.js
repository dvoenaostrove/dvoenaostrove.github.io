/* Двое на острове: письмо с сайта (страница en/ и политика конфиденциальности) и кнопка «Не считать мои посещения».
   Письмо приходит Виктору на почту и в его таблицу, туда же, куда заявки. */
(function () {
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbwWSW3b_JBXwRSuh2veCal_BtkfYe6LcTR-cn5C8jzsnsTkqzhj_QMSq4IM-uoxwwNk/exec";
  /* язык берём из адреса: автоперевод в браузере меняет атрибут lang */
  var L = /^\/en\//.test(location.pathname) ? "en" : /^\/ua\//.test(location.pathname) ? "uk" : "ru";
  var T = {
    ru: { bad: "Заполните имя, почту и сообщение.", mail: "Проверьте почту: похоже, в адресе ошибка.", sending: "Отправляем…", ok: "Письмо отправлено. Виктор ответит на ", err: "Письмо не ушло. Попробуйте ещё раз или напишите в TikTok: @dvoenaostrove." },
    uk: { bad: "Заповніть ім’я, пошту та повідомлення.", mail: "Перевірте пошту: схоже, в адресі помилка.", sending: "Надсилаємо…", ok: "Лист надіслано. Віктор відповість на ", err: "Лист не надіслано. Спробуйте ще раз або напишіть у TikTok: @dvoenaostrove." },
    en: { bad: "Please fill in your name, email and message.", mail: "Please check your email address.", sending: "Sending…", ok: "Your message has been sent. The reply will come to ", err: "The message was not sent. Please try again or write to @dvoenaostrove on TikTok." }
  }[L] || {};

  var f = document.getElementById("contact-form");
  if (f) {
    var msg = f.querySelector(".msg"), go = f.querySelector("button"), label = go.textContent;
    f.addEventListener("submit", function (ev) {
      ev.preventDefault(); msg.textContent = "";
      var name = f.elements.name.value.trim(), mail = f.elements.mail.value.trim(), note = f.elements.note.value.trim();
      if (!name || !mail || !note) { msg.textContent = T.bad; (!name ? f.elements.name : !mail ? f.elements.mail : f.elements.note).focus(); return; }
      if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;.]{2,}$/.test(mail)) { msg.textContent = T.mail; f.elements.mail.focus(); return; }
      if (f.elements.website.value) { done(mail); return; }
      go.disabled = true; go.textContent = T.sending;
      fetch(ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ t: "msg", name: name, mail: mail, note: note, lang: L, page: location.pathname }) })
        .then(function () { done(mail); }, function () { go.disabled = false; go.textContent = label; msg.textContent = T.err; });
    });
    var done = function (mail) {
      f.reset(); go.disabled = false; go.textContent = label; msg.textContent = T.ok + mail + ".";
    };
  }

  var off = document.getElementById("stat-off"), say = document.getElementById("stat-msg");
  if (off) {
    var is = function () { try { return localStorage.getItem("dn_off") === "1"; } catch (e) { return false; } };
    var draw = function () { off.textContent = is() ? off.dataset.off : off.dataset.on; say.textContent = is() ? say.dataset.done : ""; };
    off.addEventListener("click", function () {
      try {
        if (is()) localStorage.removeItem("dn_off");
        else {
          localStorage.setItem("dn_off", "1"); localStorage.removeItem("dn_vid");
          sessionStorage.removeItem("dn_sid"); sessionStorage.removeItem("dn_src");
        }
      } catch (e) {}
      draw();
    });
    draw();
  }
})();
