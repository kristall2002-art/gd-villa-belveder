/* Подбор номера: три вопроса — подходящие номера с ценой, звонок или сообщение в WhatsApp. Данные — window.NOMERA. */
(function () {
  'use strict';
  var root = document.querySelector('[data-qz]'), R = window.NOMERA || []; if (!root || !R.length) return;
  var body = root.querySelector('.qbody'), bar = root.querySelector('.qbar i'), A = {}, TEL = '79182035611';
  var NUM = { 2: 'двое', 3: 'трое', 4: 'четверо', 5: 'пятеро', 6: 'шестеро' };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rub(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽'; }
  function day(v) { var p = v.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  function draw(w, h, move) { bar.style.width = w + '%'; body.innerHTML = '<div class="qstep">' + h + '</div>'; if (move) { var y = root.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .6) root.scrollIntoView({ block: 'start' }); } }
  function opts(list, k) { return '<div class="qos">' + list.map(function (o) { return '<button type="button" class="qo" data-k="' + k + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function back(to) { return '<div class="qnav"><button type="button" class="qlink" data-go="' + to + '">Назад</button></div>'; }
  function fits(r) { return r.cap >= A.n; }
  function q1(m) { draw(8, '<h2>Сколько вас приедет?</h2><p class="muted">Три коротких вопроса — и покажем номера, которые вам подойдут, с фото и ценой.</p>' + opts([[2, 'Двое'], [3, 'Трое'], [4, 'Четверо'], [5, 'Пятеро'], [6, 'Шестеро']], 'n'), m); }
  function q2(m) {
    var T = [['price', 'Цена пониже'], ['sea', 'Вид на море'], ['balcony', 'Балкон или терраса'], ['beds', 'Отдельные кровати'], ['kitchen', 'Своя кухня'], ['any', 'Покажите всё, что подходит']];
    draw(40, '<h2>Что для вас важнее?</h2><p class="muted">Выберите что-то одно.</p>' + opts(T.filter(function (t) { return t[0] === 'price' || t[0] === 'any' || R.some(function (r) { return fits(r) && r.tags.indexOf(t[0]) >= 0; }); }), 'w') + back(1), m);
  }
  function q3(m) {
    var d = new Date(), t = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    draw(72, '<h2>Когда вас ждать?</h2><p class="muted">Даты подставим в сообщение хозяевам. Не знаете точно — пропустите.</p><div class="qd"><label>Заезд<input type="date" id="qa" min="' + t + '"></label><label>Выезд<input type="date" id="qb" min="' + t + '"></label></div>' +
      '<div class="qnav"><button type="button" class="btn" data-go="4">Показать номера</button><button type="button" class="qlink" data-go="skip">Пропустить</button><button type="button" class="qlink" data-go="2">Назад</button></div>', m);
    var a = body.querySelector('#qa'), b = body.querySelector('#qb'); a.value = A.a || ''; b.value = A.b || '';
    a.addEventListener('change', function () { b.min = a.value || t; if (b.value && b.value <= a.value) b.value = ''; });
  }
  function cost(r) { return r.price + Math.max(0, A.n - r.inc) * r.extra; }   /* цена на столько гостей: за третьего и дальше — доплата хозяев */
  function res(m) {
    var L = R.filter(fits), w = A.w, P = L.filter(function (r) { return r.tags.indexOf(w) >= 0; }); if (w === 'price' || w === 'any' || !P.length) P = L;
    P = P.slice().sort(function (x, y) { return cost(x) - cost(y) || x.cap - y.cap; }).slice(0, w === 'any' ? 99 : 3);
    var when = A.a && A.b ? 'с ' + day(A.a) + ' по ' + day(A.b) : A.a ? 'с ' + day(A.a) : '';
    draw(100, '<h2>' + (P.length > 1 ? 'Вам подойдут' : 'Вам подойдёт') + '</h2><p class="muted">Вас ' + NUM[A.n] + (when ? ', ' + when : '') + '. Свободен ли номер на ваши даты, хозяева ответят по телефону или в сообщении.</p><div class="qres">' + P.map(function (r) {
      var t = 'Здравствуйте! На сайте «Вилла Бельведер» мне подошёл номер «' + r.name + '», от ' + cost(r) + ' ₽ за сутки. Нас ' + NUM[A.n] + (when ? ', ' + when : '') + '. Он свободен?';
      return '<div class="qr"><img src="' + r.img + '" alt="' + esc(r.name) + '"><div class="in"><h3>' + esc(r.name) + '</h3><p class="muted" style="margin:0">До ' + r.cap + ' гостей, завтрак включён</p><span class="rp">от ' + rub(cost(r)) + '</span><div class="bs"><a class="btn" href="tel:+' + TEL + '">Позвонить</a><a class="btn ghost" href="https://t.me/+' + TEL + '?text=' + encodeURIComponent(t) + '" target="_blank" rel="noopener"><svg class="ci tg" viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>Telegram</a><a class="btn ghost" href="https://wa.me/' + TEL + '?text=' + encodeURIComponent(t) + '" target="_blank" rel="noopener"><svg class="ci wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>WhatsApp</a><a class="qlink" href="#' + r.k + '">Подробнее о номере</a></div></div></div>';
    }).join('') + '</div><div class="qnav"><button type="button" class="qlink" data-go="1">Подобрать заново</button><a class="qlink" href="#nomera">Все номера</a></div>', m);
  }
  root.addEventListener('click', function (e) {
    var o = e.target.closest('[data-k]'), g = e.target.closest('[data-go]');
    if (o) { var k = o.getAttribute('data-k'), v = o.getAttribute('data-v'); if (k === 'n') { A.n = +v; q2(1); } else { A.w = v; q3(1); } return; }
    if (!g) return; g = g.getAttribute('data-go');
    if (g === '4' || g === 'skip') { A.a = g === '4' ? body.querySelector('#qa').value : ''; A.b = g === '4' ? body.querySelector('#qb').value : ''; res(1); }
    else if (g === '1') { A = {}; q1(1); } else if (g === '2') q2(1);
  });
  var n = +(new URLSearchParams(location.search).get('n') || 0);
  if (NUM[n]) { A.n = n; q2(0); } else q1(0);
})();
