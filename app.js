/* أحمد وملك — page logic */
(function () {
  'use strict';

  /* ---------- constants ---------- */
  var USERNAME = 'malakandahmed';
  var PASSWORD = '2432026';
  var START = new Date(2026, 2, 24, 0, 0, 0);

  var STORE_URL = 'https://api.restful-api.dev/objects/ff808181a2289a8e01a2877a633f4143';
  var STORE_NAME = 'ahmed-malak-comments';
  var KEEP = 60;
  var NAME_MAX = 40;
  var TEXT_MAX = 500;

  var SONG_VIDEO = 'Pe7MPafp65U';

  var NOTES = [
    'من يوم 24 مارس 2026 وأنا مبقتش زي الأول. اليوم بقى ليه طعم، وليه حد مستنيه.',
    'لو رجع بيا الزمن، هرجع لنفس اليوم ونفس المكان، عشان أقابلك تاني من الأول.',
    'ضحكتك بتظبط يومي كله، حتى لو اليوم كان تعبان ومليان حاجات مش على مزاجي.',
    'أنا مش من الناس اللي بتتكلم كتير، بس اللي بيني وبينك أكبر من أي كلام أقدر أقوله.',
    'وأنا مطمن طول ما إنتي موجودة. خلاص، كده كفاية عليا.'
  ];

  var PHOTOS = [
    { src: 'QCFEHGEU.jpg', position: '50% 52%', alt: 'سيلفي بالليل لأحمد وملك جنب بعض، الاتنين لابسين نظارة سوداء' },
    { src: 'EJ72DV75.jpg', position: '50% 42%', alt: 'أحمد واقف على البحر وبيصور بموبايله، لابس هودي أبيض' },
    { src: 'RERIS6GL.jpg', position: '50% 50%', alt: 'أحمد في العربية وماسك إيد ملك على الفتيس' },
    { src: 'ZCEISSJW.jpg', position: '50% 42%', alt: 'أحمد واقف في قاعة لابس بدلة سودا' },
    { src: '26DQSC2Q.jpg', position: '50% 48%', alt: 'أحمد بيوري عضلاته، لابس تيشيرت كحلي' },
    { src: '72RZW3K3.jpg', position: '50% 45%', alt: 'أحمد قاعد على كرسي في حديقة خضرا، لابس قميص أزرق' },
    { src: 'H7FUGBBO.jpg', position: '50% 40%', alt: 'أحمد وملك واقفين في حديقة وماسكين إيدين بعض' },
    { src: 'DL5CKLMI.jpg', position: '50% 50%', alt: 'قميص أبيض وحزام بني وساعة على إيد أحمد' },
    { src: 'BNVJ3JK5.jpg', position: '50% 50%', alt: 'جزمة سودا وإيد أحمد على ركبته فيها ساعة، والأرض بلاط' }
  ];

  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72c0 .4.44.65.78.44l10.8-6.86a.52.52 0 0 0 0-.88L8.78 4.7A.52.52 0 0 0 8 5.14z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5h3.4c.3 0 .6.3.6.6v13.8c0 .3-.3.6-.6.6H7a.6.6 0 0 1-.6-.6V5.1c0-.3.3-.6.6-.6zm6.6 0H17c.3 0 .6.3.6.6v13.8c0 .3-.3.6-.6.6h-3.4a.6.6 0 0 1-.6-.6V5.1c0-.3.3-.6.6-.6z" fill="currentColor"/></svg>',
    chevronUp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14.5l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- helpers ---------- */
  function toLatinDigits(value) {
    return String(value).replace(/[\u0660-\u0669\u06f0-\u06f9]/g, function (digit) {
      return String(digit.charCodeAt(0) & 15);
    });
  }
  function pad2(value) { return value < 10 ? '0' + value : String(value); }
  function pad2num(index) { return index < 9 ? '0' + (index + 1) : String(index + 1); }

  /* ================= gate ================= */
  var gateScreen = $('screen-gate');
  var appScreen = $('screen-app');
  var gateForm = $('gate-form');
  var gateName = $('gate-name');
  var gatePass = $('gate-pass');
  var gateError = $('gate-error');
  var unlocked = false;

  gateForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var okName = gateName.value.trim().toLowerCase().replace(/\s+/g, '') === USERNAME;
    var okPass = toLatinDigits(gatePass.value.trim()) === PASSWORD;
    if (okName && okPass) {
      gateError.hidden = true;
      unlock();
    } else {
      gateError.textContent = 'الاسم أو الباسورد مش مظبوطين. جرّب تاني.';
      gateError.hidden = false;
      gatePass.select();
    }
  });

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    gateScreen.hidden = true;
    appScreen.hidden = false;
    $('dock').hidden = false;
    window.scrollTo(0, 0);
    startCounter();
    renderNotes();
    renderGallery();
    renderPromises();
    renderSong();
    loadComments();
    loadPromises();
    mountPlayer();
  }

  /* ================= navigation ================= */
  var PANELS = ['letter', 'gallery', 'comments', 'promises', 'hearts', 'gift'];
  var current = 'letter';
  var navButtons = Array.prototype.slice.call(document.querySelectorAll('#nav button'));

  function show(next) {
    if (PANELS.indexOf(next) === -1 || next === current) return;
    current = next;
    PANELS.forEach(function (name) {
      var panel = document.querySelector('[data-panel="' + name + '"]');
      if (!panel) return;
      if (name === next) {
        panel.hidden = false;
        panel.classList.remove('is-enter');
        void panel.offsetWidth;
        panel.classList.add('is-enter');
      } else {
        panel.hidden = true;
      }
    });
    navButtons.forEach(function (button) {
      var on = button.getAttribute('data-go') === next;
      button.classList.toggle('is-active', on);
      if (on) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest ? event.target.closest('[data-go]') : null;
    if (trigger) show(trigger.getAttribute('data-go'));
  });

  /* swipe between panels */
  var touchStart = null;
  document.addEventListener('touchstart', function (event) {
    if (!unlocked || event.touches.length !== 1) { touchStart = null; return; }
    if (event.target.closest('#lightbox, .dock, .gallery, input, textarea, button')) { touchStart = null; return; }
    var point = event.touches[0];
    touchStart = { x: point.clientX, y: point.clientY };
  }, { passive: true });

  document.addEventListener('touchend', function (event) {
    if (!touchStart) return;
    var point = event.changedTouches[0];
    var dx = point.clientX - touchStart.x;
    var dy = point.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    var at = PANELS.indexOf(current);
    var next = dx < 0 ? at + 1 : at - 1;
    if (next >= 0 && next < PANELS.length) show(PANELS[next]);
  }, { passive: true });

  /* ================= counter ================= */
  var counterTimer = null;
  function startCounter() {
    var days = $('c-days'), hours = $('c-hours'), mins = $('c-mins'), secs = $('c-secs');
    function tick() {
      var total = Math.max(0, Math.floor((Date.now() - START.getTime()) / 1000));
      days.textContent = String(Math.floor(total / 86400));
      hours.textContent = pad2(Math.floor((total % 86400) / 3600));
      mins.textContent = pad2(Math.floor((total % 3600) / 60));
      secs.textContent = pad2(total % 60);
    }
    tick();
    if (counterTimer) window.clearInterval(counterTimer);
    counterTimer = window.setInterval(tick, 1000);
  }

  /* ================= notes ================= */
  function renderNotes() {
    var list = $('notes');
    list.innerHTML = NOTES.map(function (note, index) {
      return '<li><span class="num">' + pad2num(index) + '</span><span>' + note + '</span></li>';
    }).join('');
  }

  /* ================= gallery + lightbox ================= */
  function renderGallery() {
    var grid = $('gallery');
    grid.innerHTML = PHOTOS.map(function (photo, index) {
      return '<button type="button" class="shot" data-index="' + index + '" aria-label="افتحي الصورة رقم ' + (index + 1) + ' من ' + PHOTOS.length + '">' +
        '<img src="' + photo.src + '" alt="' + photo.alt + '" style="object-position:' + photo.position + '" loading="' + (index < 2 ? 'eager' : 'lazy') + '">' +
        '<span class="tag">' + pad2num(index) + '</span>' +
        '</button>';
    }).join('');
  }

  var lightbox = $('lightbox');
  var lbImg = $('lb-img');
  var lbCount = $('lb-count');
  var lbIndex = 0;

  function openLightbox(index) {
    lbIndex = index;
    paintLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function paintLightbox() {
    var photo = PHOTOS[lbIndex];
    lbImg.src = photo.src;
    lbImg.alt = photo.alt;
    lbImg.style.objectPosition = photo.position;
    lbCount.textContent = (lbIndex + 1) + ' / ' + PHOTOS.length;
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
  function stepLightbox(delta) {
    lbIndex = (lbIndex + delta + PHOTOS.length) % PHOTOS.length;
    paintLightbox();
  }

  $('gallery').addEventListener('click', function (event) {
    var shot = event.target.closest('.shot');
    if (shot) openLightbox(Number(shot.getAttribute('data-index')));
  });
  $('lb-close').addEventListener('click', closeLightbox);
  $('lb-prev').addEventListener('click', function () { stepLightbox(-1); });
  $('lb-next').addEventListener('click', function () { stepLightbox(1); });
  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox || event.target.classList.contains('lb-body')) closeLightbox();
  });
  document.addEventListener('keydown', function (event) {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowRight') stepLightbox(-1);
    if (event.key === 'ArrowLeft') stepLightbox(1);
  });
  var lbTouch = null;
  lightbox.addEventListener('touchstart', function (event) {
    lbTouch = event.touches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', function (event) {
    if (lbTouch === null) return;
    var dx = event.changedTouches[0].clientX - lbTouch;
    lbTouch = null;
    if (Math.abs(dx) > 60) stepLightbox(dx > 0 ? -1 : 1);
  }, { passive: true });

  /* ================= comments board ================= */
  var noteName = $('note-name');
  var noteText = $('note-text');
  var noteSend = $('note-send');
  var noteError = $('note-error');
  var noteDone = $('note-done');
  var board = $('board');
  var boardCount = $('board-count');
  var boardEmpty = $('board-empty');
  var boardError = $('board-error');
  var boardRefresh = $('board-refresh');
  var boardState = 'idle';

  function isNote(value) {
    return value && typeof value === 'object' && typeof value.c === 'string' && value.c.trim().length > 0;
  }
  function normalise(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(isNote).map(function (item) {
      return {
        n: typeof item.n === 'string' && item.n.trim() ? item.n.trim().slice(0, NAME_MAX) : 'حد',
        c: item.c.trim().slice(0, TEXT_MAX),
        t: typeof item.t === 'number' && isFinite(item.t) ? item.t : 0
      };
    }).sort(function (a, b) { return b.t - a.t; }).slice(0, KEEP);
  }
  function readStore() {
    return fetch(STORE_URL, { headers: { Accept: 'application/json' } })
      .then(function (response) {
        if (!response.ok) throw new Error('read ' + response.status);
        return response.json();
      })
      .then(function (body) {
        var data = body && body.data;
        return data && typeof data === 'object' ? data : {};
      });
  }
  function writeData(data) {
    return fetch(STORE_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: STORE_NAME, data: data })
    }).then(function (response) {
      if (!response.ok) throw new Error('write ' + response.status);
      return data;
    });
  }
  function readNotes() {
    return readStore().then(function (data) { return normalise(data.comments); });
  }
  function saveNote(note) {
    return readStore().then(function (data) {
      var next = [note].concat(normalise(data.comments)).slice(0, KEEP);
      var out = Object.assign({}, data, { comments: next });
      return writeData(out).then(function () { return next; });
    });
  }

  function countLabel(count) {
    if (!count) return 'لسه مفيش كلام';
    if (count === 1) return 'كلمة واحدة بينا';
    if (count === 2) return 'كلمتين بينا';
    if (count <= 10) return count + ' كلمات بينا';
    return count + ' كلمة بينا';
  }
  function formatTime(value) {
    if (!value) return '';
    try {
      var date = new Date(value);
      return date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }) + '، ' +
        date.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
    } catch (error) {
      return '';
    }
  }

  function paintBoard(list) {
    boardCount.textContent = countLabel(list.length);
    boardEmpty.hidden = list.length > 0;
    board.innerHTML = list.map(function (note) {
      var initial = note.n.trim().charAt(0) || '؟';
      return '<li class="comment">' +
        '<span class="avatar" aria-hidden="true">' + initial + '</span>' +
        '<div class="comment-body">' +
          '<div class="comment-head">' +
            '<span class="comment-name">' + note.n + '</span>' +
            '<span class="comment-time">' + formatTime(note.t) + '</span>' +
          '</div>' +
          '<p class="comment-text">' + note.c + '</p>' +
        '</div>' +
      '</li>';
    }).join('');
  }

  function loadComments() {
    boardState = 'loading';
    boardRefresh.disabled = true;
    boardRefresh.textContent = 'بيحمّل...';
    boardError.hidden = true;
    return readNotes().then(function (list) {
      boardState = 'ready';
      paintBoard(list);
    }).catch(function () {
      boardState = 'error';
      boardError.textContent = 'مش قادرين نحمّل الكلام دلوقتي. جرّب تحديث الصفحة كمان شوية.';
      boardError.hidden = false;
    }).then(function () {
      boardRefresh.disabled = false;
      boardRefresh.textContent = 'حدّث الكلام';
    });
  }

  boardRefresh.addEventListener('click', loadComments);

  noteSend.addEventListener('click', function () {
    var name = noteName.value.trim().slice(0, NAME_MAX);
    var body = noteText.value.trim().slice(0, TEXT_MAX);
    noteError.hidden = true;
    noteDone.hidden = true;
    if (!name) {
      noteError.textContent = 'اكتب اسمك الأول، عشان نعرف مين اللي بيقول الكلام.';
      noteError.hidden = false;
      return;
    }
    if (!body) {
      noteError.textContent = 'لسه مفيش كلام. اكتب حاجة صغيرة وابعت.';
      noteError.hidden = false;
      return;
    }
    noteSend.disabled = true;
    noteSend.textContent = 'بيبعث...';
    saveNote({ n: name, c: body, t: Date.now() }).then(function (list) {
      noteText.value = '';
      noteDone.textContent = 'وصل الكلام. هيفضل هنا على طول.';
      noteDone.hidden = false;
      boardState = 'ready';
      paintBoard(list);
    }).catch(function () {
      noteError.textContent = 'مش قادرين نوصل لكلام بعض دلوقتي. جرّب تاني بعد شوية.';
      noteError.hidden = false;
    }).then(function () {
      noteSend.disabled = false;
      noteSend.textContent = 'ابعت الكلام';
    });
  });


  /* ================= promises + fingerprints ================= */
  var PROMISE_WHO = [
    { key: 'ahmed', name: 'أحمد', title: 'وعد أحمد', initial: 'أ', photo: 'ahmed.jpg' },
    { key: 'malak', name: 'ملك', title: 'وعد ملك', initial: 'م', photo: 'malak.jpg' }
  ];
  var PROMISE_MAX = 400;
  var HOLD_MS = 950;
  var promiseData = {};

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function drawPrint(canvas, seed) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    var rnd = mulberry32(seed || 1);
    var cx = w / 2, cy = h * 0.52;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var rings = 15;
    for (var i = 0; i < rings; i++) {
      var rx = w * 0.045 + i * (w * 0.0315);
      var ry = h * 0.055 + i * (h * 0.0335);
      var start = rnd() * Math.PI * 2;
      var span = Math.PI * 2 - (0.35 + rnd() * 0.85);
      var wobble = rnd() * Math.PI * 2;
      var alpha = 0.92 - i * 0.035;
      ctx.strokeStyle = 'rgba(255, 146, 180, ' + Math.max(0.18, alpha).toFixed(3) + ')';
      ctx.lineWidth = i < 3 ? 2.1 : 1.7;
      ctx.beginPath();
      var steps = 60;
      for (var s = 0; s <= steps; s++) {
        var angle = start + span * (s / steps);
        var k = 1 + Math.sin(angle * 2.4 + wobble) * 0.028 + (rnd() - 0.5) * 0.012;
        var x = cx + Math.cos(angle) * rx * k;
        var y = cy + Math.sin(angle) * ry * k;
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 190, 210, .55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.09, cy + h * 0.29);
    ctx.quadraticCurveTo(cx, cy + h * 0.35, cx + w * 0.09, cy + h * 0.29);
    ctx.stroke();
  }

  function printDate(ts) {
    try {
      return new Date(ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (error) {
      return '';
    }
  }

  function promiseCard(who) {
    var card = document.createElement('section');
    card.className = 'promise card';
    card.setAttribute('data-who', who.key);
    card.innerHTML =
      '<div class="promise-head">' +
        (who.photo
          ? '<img class="avatar avatar-photo" src="' + who.photo + '" alt="" width="36" height="36">'
          : '<span class="avatar" aria-hidden="true">' + who.initial + '</span>') +
        '<div><b>' + who.title + '</b><small data-role="state">لسه فاضي</small></div>' +
        '<button class="promise-edit" type="button" data-role="edit">اكتب</button>' +
      '</div>' +
      '<p class="promise-text is-empty" data-role="text">لسه مفيش وعد مكتوب. دوس «اكتب» واكتب وعدك بإيدك.</p>' +
      '<div class="promise-edit-area" data-role="area" hidden>' +
        '<label class="field"><span>وعدك</span>' +
          '<textarea maxlength="' + PROMISE_MAX + '" data-role="input" placeholder="اكتب وعدك هنا"></textarea>' +
        '</label>' +
        '<div class="promise-row">' +
          '<button class="btn btn-primary" type="button" data-role="save">حفظ الوعد</button>' +
          '<button class="btn btn-ghost" type="button" data-role="cancel">إلغاء</button>' +
        '</div>' +
        '<p class="msg msg-error" data-role="error" role="alert" hidden></p>' +
      '</div>' +
      '<div class="print-zone" data-role="zone"></div>';
    return card;
  }

  function paintPrintZone(card, who) {
    var zone = card.querySelector('[data-role="zone"]');
    var record = promiseData[who.key] || {};
    var print = record.print;
    if (print && print.seed) {
      zone.innerHTML =
        '<div class="print-stamp">' +
          '<canvas width="160" height="160" data-role="print"></canvas>' +
          '<div><b>بصمة ' + who.name + '</b><small>' + printDate(print.t) + '</small></div>' +
          '<button class="print-again" type="button" data-role="again">غيّر</button>' +
        '</div>';
      var canvas = zone.querySelector('[data-role="print"]');
      if (canvas) drawPrint(canvas, print.seed);
    } else {
      zone.innerHTML =
        '<button class="print-btn" type="button" data-role="hold">' +
          '<span class="ring"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4c-4.4 0-8 3.6-8 8 0 1.4.4 2.7 1 3.8M20 12c0-4.4-3.6-8-8-8M12 20c-1.4 0-2.7-.4-3.8-1M16 20.5c2.3-1.3 4-3.7 4-6.5"/><path d="M12 8c-2.2 0-4 1.8-4 4 0 .8.2 1.5.6 2.1M16 12c0-2.2-1.8-4-4-4M12 16c-1 0-1.9-.4-2.5-1"/></svg></span>' +
          '<span><b>اضغط مطوّل تحت الوعد</b><small>بصمة ' + who.name + ' تتسجل بتاريخ اليوم</small></span>' +
        '</button>';
      bindHold(zone.querySelector('[data-role="hold"]'), who);
    }
  }

  function bindHold(button, who) {
    if (!button) return;
    var timer = null, started = 0, frame = null;
    function stop(cancelled) {
      if (frame) cancelAnimationFrame(frame);
      frame = null;
      window.clearTimeout(timer);
      timer = null;
      button.style.setProperty('--p', cancelled ? '0' : '100');
      if (cancelled) button.classList.remove('is-holding');
    }
    function finish() {
      stop(false);
      var seed = Math.floor(Math.random() * 2 ** 31);
      var stamp = Date.now();
      savePromise(who.key, { print: { seed: seed, t: stamp } }).catch(function () { /* shown below */ });
    }
    function begin(event) {
      if (event.button !== undefined && event.button !== 0) return;
      if (timer) return;
      started = Date.now();
      button.classList.add('is-holding');
      button.style.setProperty('--p', '0');
      (function tick() {
        var ratio = Math.min(1, (Date.now() - started) / HOLD_MS);
        button.style.setProperty('--p', String(Math.round(ratio * 100)));
        if (ratio < 1) frame = requestAnimationFrame(tick);
      })();
      timer = window.setTimeout(finish, HOLD_MS);
    }
    button.addEventListener('pointerdown', function (event) {
      event.preventDefault();
      begin(event);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (name) {
      button.addEventListener(name, function () { stop(true); });
    });
    button.addEventListener('contextmenu', function (event) { event.preventDefault(); });
    button.addEventListener('keydown', function (event) {
      if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); begin({}); }
    });
    button.addEventListener('keyup', function (event) {
      if (event.key === ' ' || event.key === 'Enter') stop(true);
    });
  }

  function paintPromise(card, who) {
    var record = promiseData[who.key] || {};
    var text = typeof record.text === 'string' ? record.text.trim() : '';
    var textEl = card.querySelector('[data-role="text"]');
    var stateEl = card.querySelector('[data-role="state"]');
    var editBtn = card.querySelector('[data-role="edit"]');
    var area = card.querySelector('[data-role="area"]');
    var input = card.querySelector('[data-role="input"]');
    textEl.textContent = text || 'لسه مفيش وعد مكتوب. دوس «اكتب» واكتب وعدك بإيدك.';
    textEl.classList.toggle('is-empty', !text);
    stateEl.textContent = text ? ('مكتوب ' + printDate(record.t)) : 'لسه فاضي';
    editBtn.textContent = text ? 'عدّل' : 'اكتب';
    area.hidden = true;
    if (document.activeElement !== input) input.value = text;
    paintPrintZone(card, who);
  }

  function renderPromises() {
    var host = $('promise-list');
    if (!host || host.childElementCount) return;
    PROMISE_WHO.forEach(function (who) {
      var card = promiseCard(who);
      card.querySelector('[data-role="edit"]').addEventListener('click', function () {
        var area = card.querySelector('[data-role="area"]');
        var input = card.querySelector('[data-role="input"]');
        area.hidden = !area.hidden;
        if (!area.hidden) {
          input.value = (promiseData[who.key] || {}).text || '';
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      });
      card.querySelector('[data-role="cancel"]').addEventListener('click', function () {
        paintPromise(card, who);
      });
      card.querySelector('[data-role="save"]').addEventListener('click', function () {
        var area = card.querySelector('[data-role="area"]');
        var input = card.querySelector('[data-role="input"]');
        var error = card.querySelector('[data-role="error"]');
        var save = card.querySelector('[data-role="save"]');
        var value = input.value.trim().slice(0, PROMISE_MAX);
        error.hidden = true;
        save.disabled = true;
        save.textContent = 'بيحفظ...';
        savePromise(who.key, { text: value, t: Date.now() }).then(function () {
          paintPromise(card, who);
        }).catch(function () {
          error.textContent = 'مش قادرين نحفظ دلوقتي. جرّب تاني بعد شوية.';
          error.hidden = false;
          area.hidden = false;
        }).then(function () {
          save.disabled = false;
          save.textContent = 'حفظ الوعد';
        });
      });
      card.addEventListener('click', function (event) {
        if (event.target.closest('[data-role="again"]')) {
          var record = promiseData[who.key] || {};
          var next = Object.assign({}, record);
          delete next.print;
          promiseData[who.key] = next;
          paintPrintZone(card, who);
        }
      });
      host.appendChild(card);
      paintPromise(card, who);
    });
  }

  function savePromise(who, patch) {
    return readStore().then(function (data) {
      var promises = Object.assign({}, data.promises || {});
      promises[who] = Object.assign({}, promises[who] || {}, patch);
      var out = Object.assign({}, data, { promises: promises });
      return writeData(out).then(function () {
        promiseData = promises;
        var host = $('promise-list');
        if (host) {
          var card = host.querySelector('[data-who="' + who + '"]');
          var meta = PROMISE_WHO.filter(function (item) { return item.key === who; })[0];
          if (card && meta) paintPromise(card, meta);
        }
        return promises;
      });
    });
  }

  function loadPromises() {
    return readStore().then(function (data) {
      promiseData = data.promises && typeof data.promises === 'object' ? data.promises : {};
      var host = $('promise-list');
      if (!host) return;
      PROMISE_WHO.forEach(function (who) {
        var card = host.querySelector('[data-who="' + who.key + '"]');
        if (card) paintPromise(card, who);
      });
      var note = $('promise-error');
      if (note) note.hidden = true;
    }).catch(function () {
      var note = $('promise-error');
      if (note) {
        note.textContent = 'مش قادرين نحمّل الوعود دلوقتي. حدّث الصفحة كمان شوية.';
        note.hidden = false;
      }
    });
  }

  $('promise-refresh').addEventListener('click', function () { loadPromises(); });

  /* ================= hearts: one tap, a sky of hearts, then the line ================= */
  var heartsBtn = $('hearts-btn');
  var heartsReveal = $('hearts-reveal');
  var heartsLine = $('hearts-line');
  var heartsLine2 = $('hearts-line-2');
  var heartsAgain = $('hearts-again');
  var heartsLayer = null;
  var heartsClear = null;
  var HEART_COLORS = ['#ff5d8f', '#ff8fb1', '#ff4d6d', '#a86cf0', '#ffc27a', '#ffffff'];

  function getHeartsLayer() {
    if (!heartsLayer) {
      heartsLayer = document.createElement('div');
      heartsLayer.className = 'hearts-layer';
      heartsLayer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(heartsLayer);
    }
    return heartsLayer;
  }

  function heartWave(layer, originX, originY, count) {
    var frag = document.createDocumentFragment();
    var vw = window.innerWidth || 390;
    var vh = window.innerHeight || 700;
    for (var i = 0; i < count; i++) {
      var bit = document.createElement('span');
      var size = 10 + Math.random() * 26;
      bit.className = 'heart-bit';
      bit.style.setProperty('--x', Math.round(originX) + 'px');
      bit.style.setProperty('--y', Math.round(originY) + 'px');
      bit.style.setProperty('--dx', Math.round((Math.random() - 0.5) * vw * 1.05) + 'px');
      bit.style.setProperty('--dy', Math.round(-(0.22 + Math.random() * 0.72) * vh) + 'px');
      bit.style.setProperty('--rot', Math.round((Math.random() - 0.5) * 260) + 'deg');
      bit.style.setProperty('--s', size.toFixed(1) + 'px');
      bit.style.setProperty('--dur', (2 + Math.random() * 1.8).toFixed(2) + 's');
      bit.style.setProperty('--delay', (Math.random() * 0.5).toFixed(2) + 's');
      bit.style.setProperty('--c', HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]);
      frag.appendChild(bit);
    }
    layer.appendChild(frag);
  }

  function showHearts() {
    var layer = getHeartsLayer();
    var rect = heartsBtn.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    heartWave(layer, x, y, calm ? 16 : 64);
    if (!calm) window.setTimeout(function () { heartWave(layer, x, y, 34); }, 260);

    window.clearTimeout(heartsClear);
    heartsClear = window.setTimeout(function () { layer.innerHTML = ''; }, 5600);

    heartsBtn.hidden = true;
    window.setTimeout(function () {
      heartsReveal.hidden = false;
      void heartsReveal.offsetWidth;
      heartsReveal.classList.add('is-in');
    }, calm ? 150 : 950);
    window.setTimeout(function () { heartsLine.classList.add('is-in'); }, calm ? 260 : 1250);
    window.setTimeout(function () {
      heartsLine2.classList.add('is-in');
      heartsAgain.hidden = false;
    }, calm ? 400 : 2000);
  }

  if (heartsBtn) {
    heartsBtn.addEventListener('click', showHearts);
    heartsAgain.addEventListener('click', function () {
      heartsReveal.classList.remove('is-in');
      heartsLine.classList.remove('is-in');
      heartsLine2.classList.remove('is-in');
      heartsReveal.hidden = true;
      heartsAgain.hidden = true;
      heartsBtn.hidden = false;
      void heartsBtn.offsetWidth;
      showHearts();
    });
  }

  /* ================= door: a heart, a burst, then the gate ================= */
  var door = $('screen-door');
  var doorHeart = $('door-heart');
  var doorOpened = false;

  function openDoor() {
    if (!door || doorOpened) return;
    doorOpened = true;

    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var layer = getHeartsLayer();
    var rect = doorHeart.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;

    heartWave(layer, x, y, calm ? 14 : 62);
    if (!calm) {
      window.setTimeout(function () { heartWave(layer, x, y, 44); }, 250);
      window.setTimeout(function () { heartWave(layer, x, y, 26); }, 560);
    }

    window.clearTimeout(heartsClear);
    heartsClear = window.setTimeout(function () { layer.innerHTML = ''; }, 5400);

    document.body.classList.remove('door-locked');

    /* the hearts lead, then the two leaves swing apart */
    window.setTimeout(function () { door.classList.add('is-open'); }, calm ? 0 : 180);
    window.setTimeout(function () { door.classList.add('is-gone'); }, calm ? 420 : 1330);
    window.setTimeout(function () {
      door.hidden = true;
      door.classList.remove('is-open', 'is-gone');
    }, calm ? 620 : 1960);
  }

  if (door && doorHeart) {
    document.body.classList.add('door-locked');
    doorHeart.addEventListener('click', openDoor);
  }

  /* ================= gift: a box, a burst, and his voice ================= */
  var giftBtn = $('gift-btn');
  var giftReveal = $('gift-reveal');
  var giftLine = $('gift-line');
  var giftAgain = $('gift-again');
  var giftAudio = $('gift-audio');
  var giftPlayBtn = $('gift-play');
  var giftBar = $('gift-bar');
  var giftTime = $('gift-time');
  var giftPlayer = document.querySelector('.gift-player');
  var giftLength = 0;

  function clockOf(seconds) {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    var m = Math.floor(seconds / 60);
    var s = Math.floor(seconds % 60);
    return m + ':' + (s < 10 ? '0' + s : String(s));
  }

  function renderGift() {
    if (!giftAudio) return;
    var total = (isFinite(giftAudio.duration) && giftAudio.duration > 0) ? giftAudio.duration : giftLength;
    var playing = !giftAudio.paused && !giftAudio.ended;
    giftTime.textContent = clockOf(giftAudio.currentTime) + ' / ' + clockOf(total);
    var pct = total > 0 ? (giftAudio.currentTime / total) * 100 : 0;
    giftBar.style.width = Math.max(0, Math.min(100, pct)).toFixed(2) + '%';
    giftPlayBtn.innerHTML = playing ? ICON.pause : ICON.play;
    giftPlayBtn.setAttribute('aria-label', playing ? 'وقّف التسجيل' : 'شغّل التسجيل');
    giftPlayer.classList.toggle('is-playing', playing);
  }

  function playGift() {
    var attempt = giftAudio.play();
    if (attempt && attempt.catch) attempt.catch(function () { renderGift(); });
  }

  function hushSong() {
    if (song.playing && song.player) {
      song.wantPlay = false;
      try { song.player.pauseVideo(); } catch (error) { /* player not ready */ }
    }
  }

  function openGift() {
    if (!giftAudio) return;
    var layer = getHeartsLayer();
    var rect = giftBtn.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    hushSong();

    /* the sound starts on this same tap, so the phone lets it play */
    try { giftAudio.currentTime = 0; } catch (error) { /* not ready yet */ }
    playGift();

    heartWave(layer, x, y, calm ? 16 : 72);
    if (!calm) window.setTimeout(function () { heartWave(layer, x, y, 36); }, 300);

    window.clearTimeout(heartsClear);
    heartsClear = window.setTimeout(function () { layer.innerHTML = ''; }, 5600);

    giftBtn.classList.add('is-open');
    giftBtn.setAttribute('aria-expanded', 'true');

    window.setTimeout(function () {
      giftReveal.hidden = false;
      void giftReveal.offsetWidth;
      giftReveal.classList.add('is-in');
      renderGift();
    }, calm ? 150 : 900);
    window.setTimeout(function () { giftLine.classList.add('is-in'); }, calm ? 300 : 1300);
    window.setTimeout(function () { giftAgain.hidden = false; }, calm ? 450 : 1900);
  }

  if (giftAudio) {
    ['loadedmetadata', 'durationchange', 'canplay'].forEach(function (name) {
      giftAudio.addEventListener(name, function () {
        if (isFinite(giftAudio.duration) && giftAudio.duration > 0) giftLength = giftAudio.duration;
        renderGift();
      });
    });
    ['play', 'pause', 'ended', 'timeupdate', 'seeked', 'emptied'].forEach(function (name) {
      giftAudio.addEventListener(name, renderGift);
    });
    giftAudio.addEventListener('play', hushSong);

    giftBtn.addEventListener('click', openGift);

    giftPlayBtn.addEventListener('click', function () {
      if (giftAudio.paused || giftAudio.ended) playGift();
      else giftAudio.pause();
    });

    giftAgain.addEventListener('click', function () {
      giftAudio.pause();
      giftReveal.classList.remove('is-in');
      giftLine.classList.remove('is-in');
      giftReveal.hidden = true;
      giftAgain.hidden = true;
      giftBtn.classList.remove('is-open');
      void giftBtn.offsetWidth;
      openGift();
    });

    renderGift();
  }

  /* ================= song: one player, lives outside the panels ================= */
  var song = { player: null, ready: false, playing: false, open: false, wantPlay: false, failed: false };
  var dock = $('dock');
  var dockMount = $('dock-mount');
  var dockPlay = $('dock-play');
  var dockToggle = $('dock-toggle');
  var dockProgress = $('dock-progress');
  var songCard = $('song-card');
  var songCardPlay = $('song-card-play');

  function renderSong() {
    var playLabel = song.playing ? 'وقّف الأغنية' : 'شغّل الأغنية';
    var glyph = song.playing ? ICON.pause : ICON.play;
    dockPlay.innerHTML = glyph;
    dockPlay.setAttribute('aria-label', playLabel);
    songCardPlay.innerHTML = glyph;
    songCardPlay.setAttribute('aria-label', playLabel);
    songCard.classList.toggle('is-playing', song.playing);
    dock.classList.toggle('is-open', song.open);
    dockToggle.innerHTML = song.open ? ICON.chevronDown : ICON.chevronUp;
    dockToggle.setAttribute('aria-label', song.open ? 'صغّر المشغل' : 'كبّر المشغل');
    if (!song.playing) dockProgress.style.width = '0%';
  }

  function toggleSong() {
    if (!song.player || !song.ready) {
      song.wantPlay = !song.wantPlay;
      if (song.wantPlay) mountPlayer();
      return;
    }
    try {
      if (song.playing) {
        song.wantPlay = false;
        song.player.pauseVideo();
      } else {
        song.wantPlay = true;
        if (giftAudio && !giftAudio.paused) giftAudio.pause();
        song.player.playVideo();
      }
    } catch (error) { /* player not ready yet */ }
  }

  function setOpen(next) {
    song.open = next;
    renderSong();
  }

  dockPlay.addEventListener('click', toggleSong);
  songCardPlay.addEventListener('click', toggleSong);
  dockToggle.addEventListener('click', function () { setOpen(!song.open); });
  songCard.addEventListener('click', function (event) {
    if (event.target.closest('#song-card-play')) return;
    setOpen(true);
  });
  $('dock-hit').addEventListener('click', function () { setOpen(true); });

  function loadYouTubeApi(callback) {
    if (window.YT && window.YT.Player) { callback(); return; }
    window.__loveSongQueue = window.__loveSongQueue || [];
    window.__loveSongQueue.push(callback);
    if (window.__loveSongLoading) return;
    window.__loveSongLoading = true;
    window.onYouTubeIframeAPIReady = function () {
      var queue = window.__loveSongQueue || [];
      window.__loveSongQueue = [];
      queue.forEach(function (fn) { try { fn(); } catch (error) { /* ignore */ } });
    };
    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    document.head.appendChild(tag);
  }

  function mountPlayer() {
    if (song.player || song.mounting) return;
    song.mounting = true;
    loadYouTubeApi(function () {
      if (song.player || !dockMount) return;
      var inner = document.createElement('div');
      dockMount.appendChild(inner);
      try {
        song.player = new window.YT.Player(inner, {
          videoId: SONG_VIDEO,
          playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            controls: 0,
            disablekb: 1,
            iv_load_policy: 3,
            fs: 0,
            origin: window.location.origin
          },
          events: {
            onReady: function () {
              song.ready = true;
              renderSong();
              if (song.wantPlay) {
                try { song.player.playVideo(); } catch (error) { /* ignore */ }
              }
            },
            onStateChange: function (event) {
              var data = event.data;
              song.playing = data === 1;
              if (data === 1) song.wantPlay = true;
              if (data === 2) song.wantPlay = false;
              if (data === 0) {
                try { song.player.seekTo(0, true); } catch (error) { /* ignore */ }
              }
              renderSong();
            }
          }
        });
      } catch (error) {
        fallbackPlayer();
      }
    });
    window.setTimeout(function () {
      if (!song.player && !song.failed) fallbackPlayer();
    }, 9000);
  }

  function fallbackPlayer() {
    if (song.failed || song.player) return;
    song.failed = true;
    dockMount.innerHTML = '';
    var frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + SONG_VIDEO + '?rel=0&modestbranding=1';
    frame.title = 'مكاني الصح — تامر عاشور';
    frame.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
    frame.setAttribute('allowfullscreen', '');
    dockMount.appendChild(frame);
  }

  window.setInterval(function () {
    if (!song.playing || !song.player) return;
    try {
      var total = song.player.getDuration() || 0;
      var at = song.player.getCurrentTime() || 0;
      dockProgress.style.width = (total > 0 ? Math.min(100, at / total * 100) : 0) + '%';
    } catch (error) { /* ignore */ }
  }, 900);

  renderSong();
})();
