/* Holiday greeting: a small dismissible note plus light snowfall.
   Runs automatically from 15 Dec to 7 Jan; preview any time with ?holiday=1. */
(function () {
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var inSeason = (m === 11 && d >= 15) || (m === 0 && d <= 7);
  if (!inSeason && !/[?&]holiday=1/.test(location.search)) return;

  var newYear = (m === 0) ? now.getFullYear() : now.getFullYear() + 1;
  var line = (m === 0)
    ? 'Happy New Year! Wishing you a wonderful ' + newYear + '.'
    : 'Happy holidays! Merry Christmas and a happy New Year.';

  var css = document.createElement('style');
  css.textContent =
    '.hol{position:fixed;left:16px;right:16px;margin:0 auto;width:fit-content;bottom:22px;transform:translateY(12px);z-index:70;display:flex;align-items:center;gap:12px;' +
    'padding:10px 12px 10px 16px;border-radius:999px;background:#13294B;color:#fff;' +
    "font:500 15px/1.4 'DM Sans','Avenir Next','Segoe UI',sans-serif;box-shadow:0 10px 30px -8px rgba(19,41,75,.45);" +
    'opacity:0;transition:opacity .5s ease,transform .5s ease}' +
    '.hol.on{opacity:1;transform:translateY(0)}' +
    '.hol .st{color:#F3D58A;font-size:16px}' +
    '.hol button{flex:none;width:26px;height:26px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font:400 17px/1 sans-serif;cursor:pointer}' +
    '.hol button:hover{background:rgba(255,255,255,.26)}' +
    '.snow{position:fixed;inset:0;pointer-events:none;z-index:60}';
  document.head.appendChild(css);

  var seen = false;
  try { seen = sessionStorage.getItem('holiday-seen') === '1'; } catch (e) {}
  if (!seen) {
    var b = document.createElement('div');
    b.className = 'hol';
    b.setAttribute('role', 'status');
    b.innerHTML = '<span class="st" aria-hidden="true">&#10022;</span><span></span>' +
      '<button type="button" aria-label="Close">&times;</button>';
    b.children[1].textContent = line;
    b.querySelector('button').addEventListener('click', function () {
      b.classList.remove('on');
      try { sessionStorage.setItem('holiday-seen', '1'); } catch (e) {}
      setTimeout(function () { b.remove(); }, 500);
    });
    document.body.appendChild(b);
    setTimeout(function () { b.classList.add('on'); }, 600);
  }

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var c = document.createElement('canvas');
  c.className = 'snow';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  var x = c.getContext('2d'), W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), flakes = [];
  function size() { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  var n = Math.round(Math.min(40, W / 30));
  for (var i = 0; i < n; i++) {
    flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.2,
      s: 0.25 + Math.random() * 0.5, w: Math.random() * 6.28, a: 0.35 + Math.random() * 0.4 });
  }
  function tick() {
    x.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.s; f.w += 0.01; f.x += Math.sin(f.w) * 0.3;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283);
      x.fillStyle = 'rgba(169,186,214,' + f.a + ')'; x.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
