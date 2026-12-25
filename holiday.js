/* Christmas theme: scrolling LED "shop sign" banner, snowflakes and a Santa hat, with an on/off switch.
   Runs automatically from 15 Dec to 7 Jan; preview any time with ?holiday=1. */
(function () {
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var inSeason = (m === 11 && d >= 15) || (m === 0 && d <= 7);
  if (!inSeason && !/[?&]holiday=1/.test(location.search)) return;

  var MESSAGE = 'WELCOME! * MERRY CHRISTMAS AND A HAPPY NEW YEAR! * ';

  // 5x7 dot-matrix font (each row is 5 dots, left to right)
  var F = {
    'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    'C': ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
    'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    'H': ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    'I': ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
    'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    'M': ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
    'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    'S': ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    'W': ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
    'Y': ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
    '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
    '*': ['00100', '10101', '01110', '11111', '01110', '10101', '00100'],
    ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000']
  };

  // The message as columns of dots (7 rows each), with a blank column between letters
  var cols = [], star = [];
  for (var i = 0; i < MESSAGE.length; i++) {
    var g = F[MESSAGE[i]] || F[' '];
    for (var c = 0; c < 5; c++) {
      var col = [];
      for (var r = 0; r < 7; r++) col.push(g[r][c] === '1');
      cols.push(col); star.push(MESSAGE[i] === '*');
    }
    cols.push([0, 0, 0, 0, 0, 0, 0]); star.push(false);
  }

  var css = document.createElement('style');
  css.textContent =
    '.led{position:sticky;top:0;z-index:50;width:100vw;margin-left:calc(50% - 50vw);background:#0E1116;border-bottom:2px solid #1E2530;padding:4px 0;overflow:hidden}' +
    '.led canvas{display:block;width:100%}' +
    '@media (max-width:760px){.has-hat .led{margin-bottom:20px}}' +
    'html:not(.xmas-off){scroll-padding-top:56px}' +
    'html.xmas-off .led,html.xmas-off .snow,html.xmas-off .santa-hat{display:none}' +
    '.xmas-sw{position:fixed;right:16px;bottom:16px;z-index:70;display:flex;align-items:center;gap:10px;padding:8px 10px 8px 14px;border:1px solid rgba(19,41,75,.15);border-radius:999px;' +
    "background:#fff;color:#13294B;font:500 14px/1 'DM Sans','Avenir Next','Segoe UI',sans-serif;cursor:pointer;box-shadow:0 6px 18px -8px rgba(19,41,75,.35)}" +
    '.xmas-sw .tr{position:relative;width:34px;height:20px;border-radius:999px;background:#C21F2C;transition:background .2s}' +
    '.xmas-sw .tr::after{content:"";position:absolute;top:2px;left:16px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .2s;box-shadow:0 1px 2px rgba(0,0,0,.25)}' +
    'html.xmas-off .xmas-sw .tr{background:#C9CFD8}html.xmas-off .xmas-sw .tr::after{left:2px}' +
    '.snow{position:fixed;inset:0;pointer-events:none;z-index:60}' +
    '.hat-wrap{position:relative;display:inline-block;flex:none;line-height:0}' +
    '.santa-hat{position:absolute;width:104%;left:-10%;top:-52%;transform:rotate(-20deg);transform-origin:30% 80%;pointer-events:none;filter:drop-shadow(0 3px 3px rgba(0,0,0,.18))}';
  document.head.appendChild(css);

  // On/off switch for the theme, remembered across visits
  var root = document.documentElement;
  function isOff() { return root.classList.contains('xmas-off'); }
  try { if (localStorage.getItem('xmas-theme') === 'off') root.classList.add('xmas-off'); } catch (e) {}
  var sw = document.createElement('button');
  sw.type = 'button'; sw.className = 'xmas-sw';
  sw.innerHTML = '<span>Christmas theme</span><span class="tr" aria-hidden="true"></span>';
  function syncSw() { sw.setAttribute('aria-pressed', isOff() ? 'false' : 'true'); }
  syncSw();
  sw.addEventListener('click', function () {
    root.classList.toggle('xmas-off');
    try { localStorage.setItem('xmas-theme', isOff() ? 'off' : 'on'); } catch (e) {}
    syncSw();
  });
  document.body.appendChild(sw);

  // Santa hat on the profile photo, as if the round photo is a head
  var face = document.querySelector('.me img');
  if (face) {
    var hw = document.createElement('span');
    hw.className = 'hat-wrap';
    root.classList.add('has-hat');
    face.parentNode.insertBefore(hw, face);
    hw.appendChild(face);
    var hat = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    hat.setAttribute('class', 'santa-hat');
    hat.setAttribute('viewBox', '0 0 120 100');
    hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML =
      '<defs>' +
      '<linearGradient id="hatRed" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#E0393E"/><stop offset=".55" stop-color="#C21F2C"/><stop offset="1" stop-color="#8E1420"/></linearGradient>' +
      '<radialGradient id="fur" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E4E8EE"/></radialGradient>' +
      '</defs>' +
      // cone, flopping over to the right
      '<path d="M14 70 C 22 40, 42 14, 70 10 C 88 8, 104 18, 108 34 C 100 26, 88 24, 80 30 C 92 42, 100 56, 104 70 Z" fill="url(#hatRed)"/>' +
      '<path d="M70 10 C 88 8, 104 18, 108 34 C 100 26, 88 24, 80 30" fill="none" stroke="#7A0F1A" stroke-opacity=".35" stroke-width="2"/>' +
      // pompom
      '<circle cx="108" cy="38" r="10" fill="url(#fur)"/>' +
      '<circle cx="104" cy="35" r="3.5" fill="#fff" opacity=".9"/>' +
      // fur brim, scalloped
      '<path d="M8 72 Q 6 62, 16 62 Q 22 57, 30 62 Q 38 57, 46 62 Q 54 57, 62 62 Q 70 57, 78 62 Q 86 57, 94 62 Q 102 57, 108 63 Q 116 66, 112 75 Q 114 85, 104 84 Q 96 88, 88 84 Q 80 88, 72 84 Q 64 88, 56 84 Q 48 88, 40 84 Q 32 88, 24 84 Q 14 88, 10 80 Q 4 76, 8 72 Z" fill="url(#fur)"/>' +
      '<path d="M16 80 Q 60 86, 106 78" fill="none" stroke="#C9D1DC" stroke-width="1.5" opacity=".7"/>';
    hw.appendChild(hat);
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  {
    var wrap = document.createElement('div');
    wrap.className = 'led';
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', 'Welcome! Merry Christmas and a Happy New Year!');
    var cv = document.createElement('canvas');
    wrap.appendChild(cv);
    document.body.insertBefore(wrap, document.body.firstChild);

    var g2 = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W, H, pitch, rows = 9;
    var palette = ['#FF4D4D', '#FFC94D', '#4DDB7A'];
    function size() {
      pitch = window.innerWidth < 600 ? 3.5 : 4.5;
      W = wrap.clientWidth; H = rows * pitch;
      cv.style.height = H + 'px';
      cv.width = W * dpr; cv.height = H * dpr;
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size(); addEventListener('resize', size);

    var offset = 0, last = 0;
    function draw(t) {
      if (isOff()) { requestAnimationFrame(draw); return; }
      if (!reduce && t - last > 70) { offset = (offset + 1) % cols.length; last = t; }
      g2.shadowBlur = 0; g2.fillStyle = '#0E1116'; g2.fillRect(0, 0, W, H);
      var n = Math.ceil(W / pitch), rad = pitch * 0.34;
      for (var x = 0; x < n; x++) {
        var ci = (offset + x) % cols.length, col = cols[ci];
        var colour = star[ci] ? '#FFF3C4' : palette[Math.floor(ci / 6) % palette.length];
        for (var y = 0; y < rows; y++) {
          var lit = y > 0 && y < 8 && col[y - 1];
          g2.beginPath(); g2.arc(x * pitch + pitch / 2, y * pitch + pitch / 2, rad, 0, 6.283);
          if (lit) { g2.fillStyle = colour; g2.shadowColor = colour; g2.shadowBlur = pitch * 0.9; }
          else { g2.fillStyle = 'rgba(255,255,255,0.07)'; g2.shadowBlur = 0; }
          g2.fill();
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);

  }

  if (reduce) return;

  var c2 = document.createElement('canvas');
  c2.className = 'snow';
  c2.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c2);
  var x2 = c2.getContext('2d'), SW, SH, sd = Math.min(window.devicePixelRatio || 1, 2), flakes = [];
  function ssize() { SW = innerWidth; SH = innerHeight; c2.width = SW * sd; c2.height = SH * sd; x2.setTransform(sd, 0, 0, sd, 0, 0); }
  ssize(); addEventListener('resize', ssize);
  var count = Math.round(Math.min(40, SW / 30));
  for (var k = 0; k < count; k++) {
    flakes.push({ x: Math.random() * SW, y: Math.random() * SH, r: 3 + Math.random() * 4,
      s: 0.25 + Math.random() * 0.5, w: Math.random() * 6.28, a: 0.4 + Math.random() * 0.4,
      rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.01 });
  }
  function flake(f) {
    x2.save();
    x2.translate(f.x, f.y); x2.rotate(f.rot);
    x2.strokeStyle = 'rgba(150,172,208,' + f.a + ')';
    x2.lineWidth = f.r > 5 ? 1.2 : 1; x2.lineCap = 'round';
    x2.beginPath();
    for (var a = 0; a < 6; a++) {
      x2.rotate(1.0472);
      x2.moveTo(0, 0); x2.lineTo(0, -f.r);
      var b = f.r * 0.55, t = f.r * 0.3;
      x2.moveTo(0, -b); x2.lineTo(t * 0.8, -b - t);
      x2.moveTo(0, -b); x2.lineTo(-t * 0.8, -b - t);
    }
    x2.stroke();
    x2.restore();
  }
  function tick() {
    if (isOff()) { requestAnimationFrame(tick); return; }
    x2.clearRect(0, 0, SW, SH);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.s; f.w += 0.01; f.x += Math.sin(f.w) * 0.3;
      if (f.y > SH + 5) { f.y = -5; f.x = Math.random() * SW; }
      f.rot += f.spin;
      flake(f);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
