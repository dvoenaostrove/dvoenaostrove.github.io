/* Двое на острове — земной шар для страницы «Горящие туры по миру».
   Прокрутка страницы ведёт камеру от курорта к курорту, у каждой точки всплывает фото.
   Нужны: three.js (window.THREE), <canvas id="scene">, файлы earth.jpg и earth-night.jpg в корне сайта. */
(function () {
  'use strict';

  var root = document.documentElement;
  var canvas = document.getElementById('scene');
  var THREE = window.THREE;
  var BASE = window.BASE || '';
  var STILL = /[?&]still/.test(location.search);          // для проверки: кадры рисуются вручную
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- маршрут: первая и последняя точки это общий вид планеты ---------- */
  var HOME = { lat: 32.75, lon: -16.95 };                  // Мадейра
  var K = [
    { id: 'top',         lat: 37.0,   lon: -5.0,   far: 1 },
    { id: 'canary',      lat: 28.75,  lon: -13.85 },
    { id: 'mallorca',    lat: 39.60,  lon: 2.95 },
    { id: 'tunisia',     lat: 33.80,  lon: 10.90 },
    { id: 'malta',       lat: 35.92,  lon: 14.40 },
    { id: 'turkey',      lat: 36.62,  lon: 31.55 },
    { id: 'egypt',       lat: 26.70,  lon: 34.00 },
    { id: 'africa',      lat: -6.16,  lon: 39.35 },
    { id: 'india',       lat: 15.40,  lon: 73.90 },
    { id: 'thailand',    lat: 7.88,   lon: 98.39 },
    { id: 'philippines', lat: 11.97,  lon: 121.92 },
    { id: 'mexico',      lat: 21.13,  lon: -86.75 },
    { id: 'dominicana',  lat: 18.58,  lon: -68.37 },
    { id: 'samerica',    lat: -22.95, lon: -43.20 },
    { id: 'tours',       lat: 27.0,   lon: -32.0,  far: 1 }
  ];

  /* ---------- прокрутка → положение на маршруте (работает и без 3D) ---------- */
  var sections = K.map(function (k) { return document.getElementById(k.id); });
  var railBtns = [].slice.call(document.querySelectorAll('.rail button'));
  var hud = document.getElementById('hud');
  var veil = document.getElementById('veil');
  var centers = [];
  /* текст читают не по центру: на телефоне он ниже середины, над ним остаётся видна картинка */
  function line() { return innerHeight * (innerWidth <= 760 ? 0.66 : 0.5); }
  var inners = sections.map(function (s) { return s.querySelector('.inner'); });
  function measure() {
    var L = line();
    centers = sections.map(function (s, i) {
      var top = s.getBoundingClientRect().top + scrollY;
      if (i === 0) return top + L;                                      // в самом верху страницы всегда первая сцена
      if (i === K.length - 1) return top + L - innerHeight * 0.15;
      var r = inners[i].getBoundingClientRect(); return r.top + scrollY + r.height / 2;
    });
  }
  /* прочитанный текст уходит вверх и гаснет, чтобы не спорить со следующим и с картинкой */
  function fade() {
    var H = innerHeight, small = innerWidth <= 760;
    inners.forEach(function (n, i) {
      if (!n || i === K.length - 1) return;
      var b = n.getBoundingClientRect(); if (b.bottom < -80 || b.top > H) return;
      var o = smooth(small ? 0.32 : 0.08, small ? 0.5 : 0.26, b.bottom / H);
      n.style.opacity = o.toFixed(3); n.style.visibility = o < 0.01 ? 'hidden' : '';
    });
  }
  function smooth(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function routePos() {
    var c = scrollY + line();
    if (c <= centers[0]) return 0;
    for (var i = 0; i < centers.length - 1; i++) {
      if (c < centers[i + 1]) return i + smooth(0.16, 0.84, (c - centers[i]) / (centers[i + 1] - centers[i]));
    }
    return centers.length - 1;
  }
  var lastStop = -1;
  function chrome(f) {
    var i = Math.min(K.length - 2, Math.round(f));
    if (i !== lastStop) {
      lastStop = i;
      railBtns.forEach(function (b, n) { b.setAttribute('aria-current', n === i ? 'true' : 'false'); });
      if (hud) hud.textContent = sections[i].getAttribute('data-log') || '';
    }
    var past = Math.max(0, f - (K.length - 2));
    if (veil) veil.style.opacity = (past * 0.66).toFixed(3);
    root.classList.toggle('landed', past > 0.5);
  }
  railBtns.forEach(function (b, n) {
    b.addEventListener('click', function () {
      scrollTo({ top: centers[n] - line(), behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  var go = document.getElementById('fly');
  if (go) go.addEventListener('click', function (ev) {
    ev.preventDefault();
    scrollTo({ top: centers[1] - line(), behavior: reduce ? 'auto' : 'smooth' });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('in'); });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.02 });
    [].forEach.call(document.querySelectorAll('.rise'), function (el) { io.observe(el); });
    root.classList.add('js');
  }
  measure();
  chrome(routePos());
  addEventListener('scroll', function () { chrome(routePos()); fade(); }, { passive: true });
  addEventListener('resize', function () { measure(); chrome(routePos()); fade(); });
  if (window.ResizeObserver) new ResizeObserver(function () { measure(); chrome(routePos()); }).observe(document.body);   // туры подгрузились, высота изменилась
  window.stopTop = function (n) { measure(); return centers[n] - line(); };
  addEventListener('load', measure);

  /* ---------- фото у точек ---------- */
  var pins = K.map(function (k) { return document.querySelector('.pin[data-pin="' + k.id + '"]'); });
  var homePin = document.getElementById('homepin');
  function wake(i) {                                        // фото грузим заранее, за одну остановку
    var p = pins[i]; if (!p || p._on) return;
    p._on = 1;
    var img = p.querySelector('img[data-src]');
    if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
  }

  /* ---------- 3D ---------- */
  function flat() {
    root.classList.add('flat');
    pins.forEach(function (p, i) { if (p) wake(i); });
  }
  if (!THREE || !canvas) { flat(); return; }
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { flat(); return; }
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x04121a, 1);

  var RAD = Math.PI / 180, FOV = 38;
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);

  function vec(lat, lon, r) {                               // совпадает с развёрткой SphereGeometry
    var th = (90 - lat) * RAD, ph = (lon + 180) * RAD; r = r || 1;
    return new THREE.Vector3(-r * Math.cos(ph) * Math.sin(th), r * Math.cos(th), r * Math.sin(ph) * Math.sin(th));
  }
  function slerp(a, b, t, out) {
    var d = Math.min(1, Math.max(-1, a.dot(b))), w = Math.acos(d);
    if (w < 1e-4) return out.copy(a);
    var s = Math.sin(w);
    return out.copy(a).multiplyScalar(Math.sin((1 - t) * w) / s).addScaledVector(b, Math.sin(t * w) / s);
  }
  K.forEach(function (k) { k.v = vec(k.lat, k.lon); });
  HOME.v = vec(HOME.lat, HOME.lon);

  var U = { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(1, 0.3, 0.4).normalize() } };

  /* Земля: день, ночь с огнями городов, блик на воде, облака, дымка по краю */
  var NOISE = [
    'float hash3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }',
    'float noise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);',
    '  return mix(mix(mix(hash3(i), hash3(i + vec3(1., 0., 0.)), f.x), mix(hash3(i + vec3(0., 1., 0.)), hash3(i + vec3(1., 1., 0.)), f.x), f.y),',
    '             mix(mix(hash3(i + vec3(0., 0., 1.)), hash3(i + vec3(1., 0., 1.)), f.x), mix(hash3(i + vec3(0., 1., 1.)), hash3(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }',
    'float fbm3(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * noise3(p); p = p * 2.07 + 11.3; a *= .5; } return s; }'
  ].join('\n');

  var loader = new THREE.TextureLoader();
  function tex(file, done) {
    var t = loader.load(BASE + file, done);
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  }
  var earthMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: U.uTime, uSun: U.uSun,
      uDay: { value: tex('earth.jpg', function () { root.classList.add('scene-on'); if (STILL) draw(); }) },
      uNight: { value: tex('earth-night.jpg') }
    },
    vertexShader: [
      'varying vec2 vUv; varying vec3 vN; varying vec3 vP;',
      'void main(){ vUv = uv; vN = normalize(position); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }'
    ].join('\n'),
    fragmentShader: [
      'precision highp float;',
      'uniform sampler2D uDay, uNight; uniform vec3 uSun; uniform float uTime;',
      'varying vec2 vUv; varying vec3 vN; varying vec3 vP;',
      NOISE,
      'void main(){',
      '  vec3 N = normalize(vN), V = normalize(cameraPosition - vP), L = normalize(uSun);',
      '  float nl = dot(N, L); float dayk = smoothstep(-.14, .26, nl);',
      '  vec3 day = texture2D(uDay, vUv).rgb;',
      '  float lum = dot(day, vec3(.30, .59, .11));',
      '  float water = smoothstep(.0, .05, day.b - max(day.r, day.g)) * (1. - smoothstep(.16, .34, lum));',
      '  vec3 lit = day * (.30 + 1.15 * max(nl, 0.));',
      '  lit = mix(lit, lit * vec3(.72, 1.02, 1.32) + vec3(.0, .012, .03), water);',      // вода чуть синее и светлее
      '  vec3 H = normalize(L + V);',
      '  lit += vec3(1., .88, .70) * pow(max(dot(N, H), 0.), 55.) * water * .55;',
      '  float lat = abs(N.y);',
      '  vec3 q = N * 3.1 + vec3(uTime * .006, 0., uTime * .004);',
      '  float w = fbm3(q * 1.9 + 7.);',
      '  float c = fbm3(q + (w - .5) * 1.5);',
      '  float cloud = smoothstep(.50, .76, c + (lat - .35) * .10) * .46;',
      '  lit = mix(lit, vec3(.96, .97, 1.) * (.20 + .95 * max(nl, 0.)), cloud);',
      '  vec3 nt = texture2D(uNight, vUv).rgb;',
      '  float lights = smoothstep(.10, .55, dot(nt, vec3(.35, .5, .15)));',
      '  vec3 night = day * vec3(.045, .06, .10) + vec3(1., .74, .42) * lights * 1.25 * (1. - cloud * .7);',
      '  vec3 col = mix(night, lit, dayk);',
      '  col += vec3(1., .42, .16) * .16 * smoothstep(-.16, .04, nl) * (1. - smoothstep(.04, .34, nl));',  // полоса рассвета
      '  float fr = pow(1. - max(dot(N, V), 0.), 3.0);',
      '  col += vec3(.26, .52, 1.) * fr * (.16 + .95 * dayk);',
      '  gl_FragColor = vec4(1. - exp(-col * 1.35), 1.);',
      '}'
    ].join('\n')
  });
  var earth = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 80), earthMat);
  scene.add(earth);

  /* свечение атмосферы вокруг шара */
  var halo = new THREE.Mesh(new THREE.SphereGeometry(1.32, 64, 40), new THREE.ShaderMaterial({
    uniforms: { uSun: U.uSun }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: [
      'precision highp float; uniform vec3 uSun; varying vec3 vP;',
      'void main(){ vec3 rd = normalize(vP - cameraPosition); float t = -dot(cameraPosition, rd);',
      '  vec3 p = cameraPosition + rd * t; float b = length(p);',                         // ближайшая к центру точка луча
      '  float g = exp(-max(b - 1., 0.) / .040) * .85 + exp(-max(b - 1., 0.) / .16) * .16;',
      '  float lk = smoothstep(-.45, .35, dot(normalize(p), normalize(uSun)));',
      '  vec3 c = mix(vec3(.05, .10, .30), vec3(.30, .58, 1.), lk) * g * (.12 + .88 * lk);',
      '  gl_FragColor = vec4(c, 1.); }'
    ].join('\n')
  }));
  scene.add(halo);

  /* звёзды */
  (function () {
    var n = 1500, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), s = 7;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var i = 0; i < n; i++) {
      var z = rnd() * 2 - 1, a = rnd() * 6.2832, r = Math.sqrt(1 - z * z), b = 0.25 + Math.pow(rnd(), 3) * 0.75;
      pos[i * 3] = r * Math.cos(a) * 150; pos[i * 3 + 1] = z * 150; pos[i * 3 + 2] = r * Math.sin(a) * 150;
      col[i * 3] = b; col[i * 3 + 1] = b * (0.92 + rnd() * 0.08); col[i * 3 + 2] = b * (0.85 + rnd() * 0.3);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.15 * DPR, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false })));
  })();

  /* точки курортов */
  var SUN = new THREE.Color(1.0, 0.714, 0.361), SEA = new THREE.Color(0.373, 0.816, 0.91);
  var plane = new THREE.PlaneGeometry(1, 1);
  function marker(v, color, phase) {
    var m = new THREE.Mesh(plane, new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uCol: { value: color }, uOn: { value: 0 }, uPhase: { value: phase } },
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: [
        'precision highp float; uniform float uTime, uOn, uPhase; uniform vec3 uCol; varying vec2 vUv;',
        'void main(){ float r = length(vUv - .5) * 2.;',
        '  float core = 1. - smoothstep(.13, .19, r);',
        '  float rim = (1. - smoothstep(.20, .26, r)) * (1. - core);',
        '  float ph = fract(uTime * .45 + uPhase);',
        '  float ring = (1. - smoothstep(.0, .05, abs(r - mix(.26, .96, ph)))) * (1. - ph) * (.35 + .65 * uOn);',
        '  float a = core + rim * .9 + ring * .9;',
        '  vec3 c = mix(uCol, vec3(.03, .08, .12), rim);',
        '  c = mix(c, vec3(1.), core * .35);',
        '  gl_FragColor = vec4(c, a * (.55 + .45 * uOn)); }'
      ].join('\n')
    }));
    m.position.copy(v).multiplyScalar(1.004);
    m.lookAt(v.clone().multiplyScalar(3));
    m.renderOrder = 5;
    scene.add(m);
    return m;
  }
  var homeDot = marker(HOME.v, SEA, 0.5);
  homeDot.material.uniforms.uOn.value = 1;
  var dots = K.map(function (k, i) { return k.far ? null : marker(k.v, SUN, i * 0.37); });

  /* дуги перелётов: от Мадейры к первому курорту и дальше по маршруту */
  var legs = [];
  (function () {
    var tmp = new THREE.Vector3();
    for (var i = 0; i < K.length - 2; i++) {
      var a = i === 0 ? HOME.v : K[i].v, b = K[i + 1].v, w = Math.acos(Math.min(1, a.dot(b)));
      var lift = Math.min(0.075, w * 0.11), pts = [];
      for (var n = 0; n <= 48; n++) {
        var t = n / 48;
        slerp(a, b, t, tmp);
        pts.push(tmp.clone().multiplyScalar(1.006 + lift * Math.sin(Math.PI * t)));
      }
      var mat = new THREE.ShaderMaterial({
        uniforms: { uHead: { value: 0 } }, transparent: true, depthWrite: false,
        vertexShader: 'varying float vT; void main(){ vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: [
          'precision highp float; uniform float uHead; varying float vT;',
          'void main(){ if (vT > uHead) discard;',
          '  float a = .30 + .70 * smoothstep(uHead - .35, uHead, vT) * step(uHead, .999);',
          '  gl_FragColor = vec4(1., .74, .40, a); }'
        ].join('\n')
      });
      var tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.0019, 6, false), mat);
      tube.renderOrder = 4;
      scene.add(tube);
      legs.push(mat);
    }
  })();

  /* ---------- размеры и камера ---------- */
  var W = 1, H = 1, mobile = false, dFar = 4, dNear = 2.3, offFar = [0, 0], offNear = [0, 0];
  function layout() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    mobile = W <= 760;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    var th = Math.tan(FOV / 2 * RAD);
    function dist(px) { return 1 / Math.sin(Math.atan(px / (H / 2) * th)); }     // расстояние, при котором радиус шара = px
    dFar = dist(Math.min(0.40 * H, mobile ? 0.52 * W : 0.34 * W));
    dNear = dist(Math.min(0.68 * H, mobile ? 0.92 * W : 0.52 * W));
    offFar = mobile ? [0, 0.235] : [-0.19, 0.01];                                   // куда сдвинут центр шара на экране
    offNear = mobile ? [0, 0.17] : [-0.17, 0.0];
  }

  var dir = new THREE.Vector3(), right = new THREE.Vector3(), upv = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  var proj = new THREE.Vector3(), camN = new THREE.Vector3(), yAxis = new THREE.Vector3(0, 1, 0);
  function place(el, v, w) {
    if (!el) return;
    var facing = v.dot(camN);
    w *= smooth(0.18, 0.42, facing);
    if (w < 0.01) { if (el._vis) { el.style.visibility = 'hidden'; el._vis = 0; } return; }
    proj.copy(v).project(camera);
    var x = (proj.x * 0.5 + 0.5) * W, y = (-proj.y * 0.5 + 0.5) * H;
    el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    el.style.opacity = w.toFixed(3);
    if (!el._vis) { el.style.visibility = 'visible'; el._vis = 1; }
  }

  var fNow = -1;
  function draw(now) {
    var time = (now || 0) / 1000;
    U.uTime.value = reduce ? 0 : time;
    var goal = routePos();
    fNow = STILL || reduce || fNow < 0 ? goal : fNow + (goal - fNow) * 0.13;             // шар догоняет текст плавно, без рывков
    if (Math.abs(goal - fNow) < 0.0004) fNow = goal;
    var f = fNow;
    var i = Math.min(K.length - 2, Math.floor(f)), t = f - i, A = K[i], B = K[i + 1];
    slerp(A.v, B.v, t, dir).normalize();
    if (!reduce && !STILL) {                                                       // шар чуть дышит, даже когда страницу не листают
      dir.applyAxisAngle(yAxis, 0.028 * Math.sin(time * 0.21));
      dir.y += 0.012 * Math.sin(time * 0.17); dir.normalize();
    }
    var w = Math.acos(Math.min(1, A.v.dot(B.v)));
    var dA = A.far ? dFar : dNear, dB = B.far ? dFar : dNear;
    var hop = (A.far || B.far) ? 0 : Math.min(mobile ? 0.9 : 1.5, w * (mobile ? 0.45 : 0.62));
    var d = dA + (dB - dA) * t + hop * Math.sin(Math.PI * t);
    var farK = (A.far ? 1 - t : 0) + (B.far ? t : 0);
    var oA = A.far ? offFar : offNear, oB = B.far ? offFar : offNear;
    camera.position.copy(dir).multiplyScalar(d);
    camera.up.copy(UP);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(W, H, (oA[0] + (oB[0] - oA[0]) * t) * W, (oA[1] + (oB[1] - oA[1]) * t) * H, W, H);
    camN.copy(dir);
    right.crossVectors(UP, dir).normalize(); upv.crossVectors(dir, right);
    U.uSun.value.copy(dir).multiplyScalar(0.78 - 0.50 * farK).addScaledVector(right, 0.58 + 0.36 * farK).addScaledVector(upv, 0.30).normalize();

    var scale = 0.034 * d;
    homeDot.scale.setScalar(scale);
    for (var n = 0; n < K.length; n++) {
      var near = 1 - smooth(0.22, 0.5, Math.abs(f - n));
      if (dots[n]) { dots[n].scale.setScalar(scale * (0.8 + 0.45 * near)); dots[n].material.uniforms.uOn.value = near; }
      if (pins[n]) { if (Math.abs(f - n) < 1.3) wake(n); place(pins[n], K[n].v, near); }
    }
    for (var l = 0; l < legs.length; l++) legs[l].uniforms.uHead.value = Math.min(1, Math.max(0, f - l));
    place(homePin, HOME.v, 1 - smooth(0.3, 0.8, f));
    renderer.render(scene, camera);
  }

  layout();
  addEventListener('resize', layout);
  if (STILL) { window.__draw = draw; draw(0); return; }
  var running = true;
  document.addEventListener('visibilitychange', function () { running = !document.hidden; last = 0; if (running) requestAnimationFrame(loop); });
  var last = 0, slow = 0, frames = 0;
  function loop(now) {
    if (!running) return;
    if (last && frames < 240 && DPR > 1.25) {                // первые секунды следим за скоростью
      frames++;
      if (now - last > 34) slow++;
      if (frames > 40 && slow > frames * 0.5) { DPR = Math.max(1.25, DPR * 0.75); renderer.setPixelRatio(DPR); layout(); slow = 0; frames = 0; }
    }
    last = now;
    draw(now); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
