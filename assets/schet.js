/* Счётчик агентства «Всети» на сайте дома (Сергей 27.12): открытая страница, экскурсия, нажатые кнопки. Без cookies, хранилища, имён и адресов: уходят название сайта, страница, действие, телефон или компьютер.
   ?k=1 — наш просмотр, метка сама переходит на следующие страницы. Страницы внутри экскурсии открытиями не считаются. Действия пишет autoschool_visits/counter.py, сводка — engine/tools/watch_doma.py.
   w=2 и e=chel — было ли на странице действие человека (да или ничего, без времени и числа), робот без действий в заходы не идёт (KATE 01.01.2027, образец — schet.js «Автошкол»). */
(function () {
  try {
    if (!/\.vseti-site\.ru$/.test(location.hostname)) return;
    var q = location.search, inside = top !== self; if (inside) try { q = top.location.search; } catch (e) {}
    var k = /[?&]k=1\b/.test(q) ? 1 : 0, was = {}, n = 0, p = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '').toLowerCase();
    var base = 'https://rinazolotareva.ru/vseti-api/avto-hit?s=' + location.hostname.split('.')[0] + '&p=' + p + '&k=' + k + '&w=' + (navigator.webdriver ? 1 : 2) + '&m=' + (/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 1 : 0) + '&e=';
    var post = function (e) { if (!(navigator.sendBeacon && navigator.sendBeacon(base + e))) new Image().src = base + e; };
    var once = function (e) { if (!was[e]) { was[e] = 1; post(e); if (e === 'view') tell(); } };
    var tell = function () { if (chel === 1 && (inside || was.view)) { chel = 2; post('chel'); } };   /* внутри экскурсии открытие страницы не пишется, а касание считается */
    var chel = 0, mv = 0, dey = function (e) { if (!e.isTrusted || chel) return; if (e.type === 'mousemove' && (!(e.movementX || e.movementY) || ++mv < 3)) return; chel = 1; tell(); };
    ['pointerdown', 'touchstart', 'wheel', 'keydown', 'mousemove'].forEach(function (t) { addEventListener(t, dey, { capture: true, passive: true }); });
    var act = function (e, each) { if (!inside) once('view'); if (each) post(e); else once(e); };
    if (!inside) var iv = setInterval(function () { if (document.visibilityState === 'visible' && ++n >= 3) { clearInterval(iv); once('view'); } }, 1000);
    document.addEventListener('click', function (e) {
      if (!e.isTrusted || !e.target.closest) return;   /* экскурсия сама нажимает кнопки на страницах, это не гость */
      var a = e.target.closest('a[href]'), h = a ? a.href : '';
      if (/^tel:/.test(h)) act('call', 1);
      else if (/\/\/wa\.me\//.test(h)) act('whatsapp', 1);
      else if (/autoportye\.ru|bronirui\.online/.test(h)) act('book', 1);
      else if (/yandex\.ru\/maps/.test(h)) act('route', 1);
      else if (/\/\/t\.me\/(\+|%2B)?\d/.test(h)) act('telegram', 1);
      else if (/\/\/(vk\.(ru|com)|t\.me|max\.ru)\//.test(h)) act('social', 1);
      else if (e.target.closest('[data-a=rec]')) act('contact');
      else if (e.target.closest('.snd')) act('sound');
      else if (e.target.closest('.gal')) act('photo');
      else if (e.target.closest('details.acc summary')) act('faq');
      else if (e.target.closest('[data-qz] [data-k]')) act('podbor');
      else if (e.target.closest('[data-qz] [data-go="4"],[data-qz] [data-go="skip"]')) act('podbor-end');
      if (k && a && a.origin === location.origin && !/[?&]k=1\b/.test(a.search)) a.search += (a.search ? '&' : '?') + 'k=1';
    }, true);
    var au = document.getElementById('au');
    if (au && p === 'ekskursiya') {
      au.addEventListener('play', function () { act('tour-play'); });
      au.addEventListener('timeupdate', function () { var d = au.duration; if (d) [25, 50, 75].forEach(function (x) { if (au.currentTime >= d * x / 100) act('tour-' + x); }); });
      au.addEventListener('ended', function () { act('tour-end'); });
    }
  } catch (e) {}
})();
