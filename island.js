/* Двое на острове — объёмная Мадейра по настоящему рельефу.
   Прокрутка страницы ведёт камеру вокруг острова и меняет время суток.
   Нужны: three.js (window.THREE), <canvas id="scene">, файл relief.png рядом со страницей. */
(function () {
  'use strict';

  var root = document.documentElement;
  var canvas = document.getElementById('scene');
  var THREE = window.THREE;
  var STILL = /[?&]still/.test(location.search);          // для проверки: рисуем кадры вручную
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LITE = /[?&]lite/.test(location.search);              // облегчённый режим только вручную: ?lite

  /* ---------- мир: 1 единица = 1 км, высота увеличена в EXAG раз ---------- */
  var EXAG = 1.9, W = 63.66, D = W * 358 / 660;
  var LON0 = -17.30, LON1 = -16.62, LAT0 = 32.90, LAT1 = 32.59;
  function ll(lon, lat) {
    return [((lon - LON0) / (LON1 - LON0) - 0.5) * W, ((LAT0 - lat) / (LAT0 - LAT1) - 0.5) * D];
  }

  /* ---------- остановки дня: камера, свет, небо, океан ---------- */
  function rgb(r, g, b) { return [r, g, b]; }
  var K = [
    { id: 'top',      cam: [-41, 1.9, 15.5], look: [-2, 1.7, -1],      ox: 0.22,
      sun: [80, -2.5], sunCol: rgb(1.0, 0.55, 0.28), sunInt: 0.0, glow: 1.0,
      amb: rgb(0.24, 0.28, 0.40), zen: rgb(0.05, 0.09, 0.21), hor: rgb(0.30, 0.30, 0.42), horSun: rgb(0.98, 0.55, 0.30),
      sea: rgb(0.02, 0.05, 0.10), shal: rgb(0.05, 0.14, 0.20), fog: 0.007, night: 0.75, cloud: 0.30 },
    { id: 'arieiro',  cam: [-4.5, 4.5, 0.4], look: [6, 3.0, 2.0],      ox: 0.18,
      sun: [105, 7], sunCol: rgb(1.0, 0.72, 0.45), sunInt: 1.5, glow: 1.0,
      amb: rgb(0.42, 0.42, 0.52), zen: rgb(0.22, 0.38, 0.66), hor: rgb(0.78, 0.76, 0.80), horSun: rgb(1.0, 0.72, 0.44),
      sea: rgb(0.05, 0.13, 0.24), shal: rgb(0.12, 0.36, 0.44), fog: 0.010, night: 0.08, cloud: 0.85 },
    { id: 'lourenco', cam: [36, 2.8, -7],    look: [21, 0.3, 1.5],     ox: 0.13,
      sun: [150, 52], sunCol: rgb(1.0, 0.96, 0.88), sunInt: 1.7, glow: 0.7,
      amb: rgb(0.42, 0.50, 0.62), zen: rgb(0.16, 0.42, 0.80), hor: rgb(0.66, 0.82, 0.93), horSun: rgb(0.80, 0.90, 0.96),
      sea: rgb(0.02, 0.22, 0.38), shal: rgb(0.10, 0.62, 0.66), fog: 0.006, night: 0.0, cloud: 0.22 },
    { id: 'fanal',    cam: [-23.5, 3.2, -2.5], look: [-16, 2.0, -8.5], ox: 0.18,
      sun: [225, 40], sunCol: rgb(0.90, 0.92, 0.90), sunInt: 0.55, glow: 0.35,
      amb: rgb(0.48, 0.53, 0.53), zen: rgb(0.44, 0.52, 0.56), hor: rgb(0.58, 0.64, 0.65), horSun: rgb(0.68, 0.72, 0.70),
      sea: rgb(0.10, 0.20, 0.26), shal: rgb(0.20, 0.42, 0.44), fog: 0.050, night: 0.0, cloud: 0.95 },
    { id: 'moniz',    cam: [-9.5, 1.1, -15.5], look: [-22, 0.5, -15.5], ox: 0.16,
      sun: [283, 4], sunCol: rgb(1.0, 0.52, 0.26), sunInt: 1.5, glow: 1.0,
      amb: rgb(0.36, 0.30, 0.38), zen: rgb(0.20, 0.24, 0.48), hor: rgb(0.74, 0.52, 0.50), horSun: rgb(1.0, 0.56, 0.25),
      sea: rgb(0.06, 0.10, 0.20), shal: rgb(0.16, 0.30, 0.38), fog: 0.008, night: 0.25, cloud: 0.40 },
    { id: 'funchal',  cam: [9.5, 1.7, 18.5], look: [3.8, 1.0, 8.5],    ox: 0.20,
      sun: [300, -22], sunCol: rgb(1.0, 0.50, 0.30), sunInt: 0.0, glow: 0.0,
      amb: rgb(0.14, 0.18, 0.30), zen: rgb(0.015, 0.03, 0.08), hor: rgb(0.06, 0.09, 0.17), horSun: rgb(0.08, 0.10, 0.18),
      sea: rgb(0.01, 0.03, 0.07), shal: rgb(0.03, 0.08, 0.13), fog: 0.006, night: 1.0, cloud: 0.30 },
    { id: 'tours',    cam: [0, 34, 40],      look: [0, 0, 3],          ox: 0.0,
      sun: [300, -22], sunCol: rgb(1.0, 0.50, 0.30), sunInt: 0.0, glow: 0.0,
      amb: rgb(0.14, 0.18, 0.30), zen: rgb(0.015, 0.03, 0.08), hor: rgb(0.06, 0.09, 0.17), horSun: rgb(0.08, 0.10, 0.18),
      sea: rgb(0.01, 0.03, 0.07), shal: rgb(0.03, 0.08, 0.13), fog: 0.006, night: 1.0, cloud: 0.30 }
  ];
  var MOON = sunVec(215, 38);
  function sunVec(az, el) {
    var a = az * Math.PI / 180, e = el * Math.PI / 180;
    return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)];
  }

  /* ---------- прокрутка → положение в дне (работает и без 3D) ---------- */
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
  function dayPos() {
    var c = scrollY + line();
    if (c <= centers[0]) return 0;
    for (var i = 0; i < centers.length - 1; i++) {
      if (c < centers[i + 1]) return i + smooth(0.14, 0.86, (c - centers[i]) / (centers[i + 1] - centers[i]));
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
    if (veil) veil.style.opacity = (past * 0.62).toFixed(3);
    root.classList.toggle('landed', past > 0.5);
  }
  railBtns.forEach(function (b, n) {
    b.addEventListener('click', function () {
      scrollTo({ top: centers[n] - line(), behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('in'); });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.02 });
    [].forEach.call(document.querySelectorAll('.rise'), function (el) { io.observe(el); });
    root.classList.add('js');
  }
  measure();
  chrome(dayPos());
  addEventListener('scroll', function () { chrome(dayPos()); fade(); }, { passive: true });
  addEventListener('resize', function () { measure(); chrome(dayPos()); fade(); });
  if (window.ResizeObserver) new ResizeObserver(function () { measure(); chrome(dayPos()); }).observe(document.body);   // туры подгрузились, высота изменилась
  window.stopTop = function (n) { measure(); return centers[n] - line(); };
  addEventListener('load', measure);

  /* ---------- 3D ---------- */
  if (!THREE || !canvas) { root.classList.add('flat'); return; }
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !LITE, powerPreference: 'high-performance' });
  } catch (e) { root.classList.add('flat'); return; }
  var DPR = Math.min(window.devicePixelRatio || 1, LITE ? 1.5 : 2);
  renderer.setPixelRatio(DPR);
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.05, 1400);

  var U = {
    uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
    uSunInt: { value: 1 }, uGlow: { value: 1 }, uMoonDir: { value: new THREE.Vector3(MOON[0], MOON[1], MOON[2]) },
    uAmb: { value: new THREE.Color() }, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() },
    uHorSun: { value: new THREE.Color() }, uSea: { value: new THREE.Color() }, uShal: { value: new THREE.Color() },
    uFog: { value: 0.006 }, uNight: { value: 0 }, uCloud: { value: 0.3 }, uRelief: { value: null },
    uWorld: { value: new THREE.Vector2(W, D) }, uExag: { value: EXAG }, uDpr: { value: DPR }
  };
  function uni(extra) { var o = {}; for (var k in U) o[k] = U[k]; for (var e in extra || {}) o[e] = extra[e]; return o; }

  var COMMON = [
    'precision highp float;',
    'uniform float uTime, uSunInt, uGlow, uFog, uNight, uCloud, uExag, uDpr;',
    'uniform vec3 uSunDir, uSunCol, uMoonDir, uAmb, uZen, uHor, uHorSun, uSea, uShal;',
    'uniform vec2 uWorld; uniform sampler2D uRelief;',
    'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }',
    'float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * noise(p); p = p * 2.03 + 17.; a *= .5; } return s; }',
    'vec3 horizonCol(vec3 d){ float a = max(dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz + 1e-5)), 0.); return mix(uHor, uHorSun, a * a * a); }',
    'vec3 fogged(vec3 col, vec3 wpos){ vec3 v = wpos - cameraPosition; float d = length(v);',
    '  float f = 1. - exp(-d * uFog); return mix(col, horizonCol(v), f); }',
    'float reliefAt(vec2 xz){ vec2 uv = xz / uWorld + .5;',
    '  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return 0.; return texture2D(uRelief, uv).r * 255.; }',
    'vec3 tone(vec3 c){ return 1. - exp(-c * 1.25); }'
  ].join('\n');

  /* небо */
  var sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), new THREE.ShaderMaterial({
    uniforms: uni(), side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: COMMON + [
      'varying vec3 vDir;',
      'void main(){ vec3 d = normalize(vDir); vec3 hc = horizonCol(d);',
      '  float t = clamp(d.y, 0., 1.); vec3 col = mix(hc, uZen, pow(t, .5));',
      '  float sd = max(dot(d, normalize(uSunDir)), 0.);',
      '  col += uSunCol * uGlow * (pow(sd, 900.) * 6. + pow(sd, 60.) * .40 + pow(sd, 6.) * .20);',
      '  float md = max(dot(d, uMoonDir), 0.); col += vec3(.75, .82, 1.) * uNight * (smoothstep(.99985, .99992, md) * .9 + pow(md, 300.) * .12);',
      '  vec2 sp = vec2(atan(d.z, d.x) * 300., d.y * 420.); vec2 cell = floor(sp); float h = hash(cell);',
      '  float star = step(.988, h) * (1. - smoothstep(.0, .38, length(fract(sp) - .5))) * (.55 + .45 * sin(uTime * 1.5 + h * 60.));',
      '  col += vec3(star) * uNight * smoothstep(.03, .3, d.y) * (1. - smoothstep(.12, .55, dot(col, vec3(.3, .5, .2))));',
      '  gl_FragColor = vec4(tone(col), 1.); }'
    ].join('\n')
  }));
  sky.frustumCulled = false; sky.renderOrder = -10;
  scene.add(sky);

  /* океан */
  var ocean = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: uni(),
    vertexShader: 'varying vec3 vPos; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: COMMON + [
      'varying vec3 vPos;',
      'void main(){ vec3 V = cameraPosition - vPos; float dist = length(V); V /= dist; vec2 p = vPos.xz;',
      '  float t = uTime; float damp = exp(-dist * .035);',
      '  vec2 g = vec2(0.);',
      '  g += vec2(.80, .60) * cos(dot(p, vec2(.80, .60)) * 2.6 + t * .9) * .050;',
      '  g += vec2(-.50, .86) * cos(dot(p, vec2(-.50, .86)) * 4.7 + t * 1.2) * .040;',
      '  g += vec2(.95, -.30) * cos(dot(p, vec2(.95, -.30)) * 8.3 + t * 1.7) * .030;',
      '  g += (vec2(noise(p * 9. + t * .35), noise(p * 9. + 31. - t * .3)) - .5) * .16;',
      '  g += (vec2(noise(p * 31. - t * .5), noise(p * 31. + 7. + t * .45)) - .5) * .12;',
      '  vec3 n = normalize(vec3(-g.x * (.25 + damp), 1., -g.y * (.25 + damp)));',
      '  float r = reliefAt(p); float shore = clamp(r / 24., 0., 1.);',
      '  float day = clamp(uSunInt + .25, .12, 1.);',
      '  vec3 water = mix(uSea, uShal, shore * shore * .9) * (.55 + .45 * day);',
      '  vec3 R = reflect(-V, n); vec3 refl = mix(horizonCol(R), uZen, pow(clamp(R.y, 0., 1.), .6));',
      '  float fres = .03 + .97 * pow(1. - max(dot(n, V), 0.), 5.);',
      '  vec3 col = mix(water, refl, fres * .85);',
      '  vec3 L = normalize(uSunDir); vec3 Hh = normalize(L + V);',
      '  float lowSun = smoothstep(-.06, .04, uSunDir.y);',
      '  col += uSunCol * uGlow * lowSun * (pow(max(dot(n, Hh), 0.), 260.) * 2.6 + pow(max(dot(R, L), 0.), 14.) * .10);',
      '  col += vec3(.7, .8, 1.) * uNight * pow(max(dot(n, normalize(uMoonDir + V)), 0.), 180.) * .5;',
      '  float foam = smoothstep(.84, .99, shore + (noise(p * 14. + t * .2) - .5) * .14) * (.25 + .5 * day);',
      '  col = mix(col, vec3(.92, .95, .96) * (uAmb + .35), foam * .55);',
      '  gl_FragColor = vec4(tone(fogged(col, vPos)), 1.); }'
    ].join('\n')
  }));
  ocean.renderOrder = -5;
  scene.add(ocean);

  var terrain, clouds = [], lights, beacons, HM, IW, IH, Hv, NX, NZ, litAttr;
  var sunNow = new THREE.Vector3(), shadedFor = new THREE.Vector3(9, 9, 9), shadedAt = 0;

  function height(x, z) {            // высота рельефа в единицах мира
    var u = (x / W + 0.5) * (IW - 1), v = (z / D + 0.5) * (IH - 1);
    if (u < 0 || v < 0 || u > IW - 1 || v > IH - 1) return -0.4;
    var i = Math.min(IW - 2, u | 0), j = Math.min(IH - 2, v | 0), fu = u - i, fv = v - j, o = j * IW + i;
    return (HM[o] * (1 - fu) + HM[o + 1] * fu) * (1 - fv) + (HM[o + IW] * (1 - fu) + HM[o + IW + 1] * fu) * fv;
  }

  function build(img, sat) {
    var satTex = new THREE.Texture(sat); satTex.flipY = false; satTex.minFilter = THREE.LinearFilter; satTex.magFilter = THREE.LinearFilter;
    satTex.generateMipmaps = false; satTex.anisotropy = 4; satTex.needsUpdate = true;
    IW = img.naturalWidth; IH = img.naturalHeight;
    var cv = document.createElement('canvas'); cv.width = IW; cv.height = IH;
    var cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
    var px = cx.getImageData(0, 0, IW, IH).data;
    HM = new Float32Array(IW * IH);
    for (var i = 0; i < IW * IH; i++) HM[i] = (px[i * 4] - 24) / 231 * 1.83 * EXAG;

    var tex = new THREE.Texture(img); tex.flipY = false; tex.minFilter = tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false; tex.needsUpdate = true; U.uRelief.value = tex;

    /* сетка острова */
    var gx = LITE ? 240 : 520, gz = Math.round(gx * D / W);
    NX = gx + 1; NZ = gz + 1;
    var n = NX * NZ, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ao = new Float32Array(n), lit = new Float32Array(n);
    Hv = new Float32Array(n);
    var a, b, x, z, o;
    for (b = 0; b < NZ; b++) for (a = 0; a < NX; a++) {
      o = b * NX + a; x = (a / gx - 0.5) * W; z = (b / gz - 0.5) * D;
      Hv[o] = height(x, z); pos[o * 3] = x; pos[o * 3 + 1] = Hv[o]; pos[o * 3 + 2] = z; lit[o] = 1;
    }
    var cxs = W / gx, czs = D / gz, R = LITE ? 4 : 7;
    var tmp = new Float32Array(n), blur = new Float32Array(n), s, c, k;
    for (b = 0; b < NZ; b++) for (a = 0; a < NX; a++) {          // размытие по горизонтали
      s = 0; c = 0; for (k = -R; k <= R; k++) { if (a + k >= 0 && a + k < NX) { s += Hv[b * NX + a + k]; c++; } } tmp[b * NX + a] = s / c;
    }
    for (b = 0; b < NZ; b++) for (a = 0; a < NX; a++) {          // и по вертикали
      s = 0; c = 0; for (k = -R; k <= R; k++) { if (b + k >= 0 && b + k < NZ) { s += tmp[(b + k) * NX + a]; c++; } } blur[b * NX + a] = s / c;
    }
    for (b = 0; b < NZ; b++) for (a = 0; a < NX; a++) {
      o = b * NX + a;
      var hl = Hv[b * NX + Math.max(0, a - 1)], hr = Hv[b * NX + Math.min(gx, a + 1)];
      var hu = Hv[Math.max(0, b - 1) * NX + a], hd = Hv[Math.min(gz, b + 1) * NX + a];
      var nx = -(hr - hl) / (2 * cxs), nz = -(hd - hu) / (2 * czs), len = Math.sqrt(nx * nx + 1 + nz * nz);
      nor[o * 3] = nx / len; nor[o * 3 + 1] = 1 / len; nor[o * 3 + 2] = nz / len;
      ao[o] = Math.min(1, Math.max(0.35, 1 - (blur[o] - Hv[o]) * 1.6));
    }
    var idx = n > 65535 ? new Uint32Array(gx * gz * 6) : new Uint16Array(gx * gz * 6), q = 0;
    for (b = 0; b < gz; b++) for (a = 0; a < gx; a++) {
      o = b * NX + a;
      idx[q++] = o; idx[q++] = o + NX; idx[q++] = o + 1; idx[q++] = o + 1; idx[q++] = o + NX; idx[q++] = o + NX + 1;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('ao', new THREE.BufferAttribute(ao, 1));
    litAttr = new THREE.BufferAttribute(lit, 1); litAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('lit', litAttr);
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    terrain = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: uni({ uSat: { value: satTex } }), defines: LITE ? {} : { DETAIL: 1 },
      vertexShader: [
        'attribute float ao; attribute float lit; varying vec3 vPos; varying vec3 vN; varying float vAO; varying float vLit;',
        'void main(){ vPos = position; vN = normal; vAO = ao; vLit = lit; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }'
      ].join('\n'),
      fragmentShader: COMMON + [
        'varying vec3 vPos; varying vec3 vN; varying float vAO; varying float vLit; uniform sampler2D uSat;',
        'void main(){ vec3 n = normalize(vN); float h = vPos.y / uExag;',
        '#ifdef DETAIL',
        '  float cd = length(vPos - cameraPosition); float e = .06; vec2 bp = vPos.xz * 2.4;',
        '  float b0 = fbm(bp), bx = fbm(bp + vec2(e, 0.)), bz = fbm(bp + vec2(0., e));',
        '  n = normalize(n + vec3(b0 - bx, 0., b0 - bz) / e * .07 * exp(-cd * .06) * smoothstep(.0, .06, h));',
        '#endif',
                '  vec3 col = texture2D(uSat, vPos.xz / uWorld + .5).rgb;',
        '  col = col * 1.08;',                      // снимок тёмный: поднимаем
        '  col = mix(vec3(dot(col, vec3(.3, .5, .2))), col, 1.06);',
        '  float ndl = max(dot(n, normalize(uSunDir)), 0.);',
        '  float sunUp = smoothstep(-.02, .05, uSunDir.y);',
        '  vec3 light = uAmb * (.45 + .55 * n.y) * (.35 + .65 * vAO);',
        '  light += uSunCol * uSunInt * sunUp * ndl * vLit;',
        '  light += vec3(.30, .38, .62) * uNight * max(dot(n, uMoonDir), 0.) * .8;',
        '  col *= light;',
        '  vec2 fc = vPos.xz - vec2(4.2, 10.0);',   // зарево Фуншала
        '  col += vec3(1., .62, .30) * uNight * exp(-dot(fc, fc) / 14.) * (1. - smoothstep(.15, .7, h)) * smoothstep(.0, .03, h) * .10;',
        '  gl_FragColor = vec4(tone(fogged(col, vPos)), 1.); }'
      ].join('\n')
    }));
    scene.add(terrain);

    /* облака: море облаков на высоте около 1200 м */
    var layers = LITE ? [2.25] : [2.15, 2.45];
    layers.forEach(function (y, li) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
        uniforms: uni({ uY: { value: y }, uSeed: { value: li * 37.7 } }), transparent: true, depthWrite: false, side: THREE.DoubleSide,
        vertexShader: 'varying vec3 vPos; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: COMMON + [
          'varying vec3 vPos; uniform float uY, uSeed;',
          'void main(){ vec2 p = vPos.xz; vec2 q = p * .11 + vec2(uTime * .012, uTime * .004) + uSeed;',
          '  float f = fbm(q) * .75 + fbm(q * 3.1 + 9.) * .25;',
          '  float north = (1. - smoothstep(-7., 5., p.y)) * .16;',
          '  float th = mix(.78, .30, uCloud) - north;',
          '  float a = smoothstep(th, th + .22, f);',
          '  a *= 1. - smoothstep(70., 125., length(p));',
          '  float terr = (reliefAt(p) - 24.) / 231. * 1.83 * uExag;',
          '  a *= smoothstep(-.05, .45, uY - terr);',
          '  float sunUp = smoothstep(-.05, .08, uSunDir.y);',
          '  vec3 col = uAmb * 1.25 + uSunCol * uSunInt * sunUp * (.30 + .45 * f) + vec3(.10, .13, .22) * uNight;',
          '  vec3 v = normalize(vPos - cameraPosition); float sd = max(dot(v, normalize(uSunDir)), 0.);',
          '  col += uSunCol * uGlow * pow(sd, 8.) * .35;',
          '  col = fogged(col, vPos);',
          '  gl_FragColor = vec4(tone(col), a * .92); }'
        ].join('\n')
      }));
      m.position.y = y; m.renderOrder = 5 + li; clouds.push(m); scene.add(m);
    });

    /* огни городов */
    var towns = [[-16.915, 32.655, 3.2, 1.0], [-16.977, 32.650, 1.2, 0.35], [-16.840, 32.650, 1.5, 0.35], [-16.790, 32.690, 1.2, 0.25],
      [-16.770, 32.717, 1.2, 0.30], [-17.065, 32.672, 1.0, 0.20], [-17.170, 32.720, 1.2, 0.15], [-17.170, 32.865, 0.7, 0.08],
      [-17.040, 32.800, 0.8, 0.08], [-16.880, 32.800, 1.2, 0.12], [-17.100, 32.680, 0.8, 0.10], [-16.830, 32.770, 0.7, 0.06]]
      .map(function (t) { var p = ll(t[0], t[1]); return [p[0], p[1], t[2], t[3]]; });
    var want = LITE ? 1800 : 5200, lp = [], ls = [], tries = 0, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    while (lp.length / 3 < want && tries++ < 400000) {
      var t = towns[(rnd() * towns.length) | 0];
      var ang = rnd() * 6.2832, rr = Math.sqrt(-2 * Math.log(rnd() + 1e-6)) * t[2];
      x = t[0] + Math.cos(ang) * rr; z = t[1] + Math.sin(ang) * rr;
      var hh = height(x, z);
      if (hh < 0.012 || hh > 0.62 * EXAG || rnd() > t[3] * 1.4) continue;
      lp.push(x, hh + 0.02, z); ls.push(rnd());
    }
    var lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lp), 3));
    lg.setAttribute('seed', new THREE.BufferAttribute(new Float32Array(ls), 1));
    lights = new THREE.Points(lg, new THREE.ShaderMaterial({
      uniforms: uni(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: [
        'uniform float uTime, uNight, uDpr; attribute float seed; varying float vS; varying float vA;',
        'void main(){ vS = seed; vec4 mv = modelViewMatrix * vec4(position, 1.);',
        '  gl_PointSize = clamp(70. / -mv.z, 1.8, 7.) * uDpr * (.65 + seed * .7);',
        '  vA = uNight * (.72 + .28 * sin(uTime * (1. + seed * 2.) + seed * 40.)) * smoothstep(seed * .5, seed * .5 + .5, uNight) * 1.25;',
        '  gl_Position = projectionMatrix * mv; }'
      ].join('\n'),
      fragmentShader: 'precision highp float; varying float vS; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = (1. - smoothstep(.05, .5, d)) * vA; vec3 c = mix(vec3(1., .70, .36), vec3(1., .92, .78), step(.8, vS)); gl_FragColor = vec4(c * a, a); }'
    }));
    lights.renderOrder = 3; scene.add(lights);

    /* метки остановок */
    var spots = [[-16.9289, 32.7356], [-16.70, 32.743], [-17.142, 32.809], [-17.167, 32.867], [-16.908, 32.650]];
    var bp = [], bi = [];
    spots.forEach(function (s, i2) { var p = ll(s[0], s[1]); bp.push(p[0], height(p[0], p[1]) + 0.12, p[1]); bi.push(i2 + 1); });
    var bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bp), 3));
    bg.setAttribute('stop', new THREE.BufferAttribute(new Float32Array(bi), 1));
    beacons = new THREE.Points(bg, new THREE.ShaderMaterial({
      uniforms: { uF: { value: 0 }, uTime: U.uTime, uDpr: U.uDpr }, transparent: true, depthWrite: false, depthTest: false,
      vertexShader: 'uniform float uF, uDpr; attribute float stop; varying float vA; void main(){ vA = 1. - clamp(abs(uF - stop) * 1.6, 0., 1.); gl_PointSize = 30. * uDpr; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'precision highp float; uniform float uTime; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; float pulse = fract(uTime * .45); float ring = (1. - smoothstep(.0, .09, abs(d - pulse * .95))) * (1. - pulse); float core = 1. - smoothstep(.16, .24, d); float a = (core + ring * .8) * vA; gl_FragColor = vec4(mix(vec3(1., .82, .52), vec3(1.), core), a); }'
    }));
    beacons.renderOrder = 20; scene.add(beacons);

    ready = true;
    root.classList.add('scene-on');
    if (STILL) { window.__frame = function (f, t) { draw(f, t || 0); }; draw(0, 0); }
    else requestAnimationFrame(loop);
  }

  /* тени гор: луч от каждой точки к солнцу по сетке высот */
  function shade() {
    var lit = litAttr.array, sx = sunNow.x, sy = sunNow.y, sz = sunNow.z, hl = Math.sqrt(sx * sx + sz * sz);
    if (sy <= 0.012 || hl < 1e-4) { for (var m = 0; m < lit.length; m++) lit[m] = sy <= 0.012 ? 0 : 1; litAttr.needsUpdate = true; return; }
    var tanEl = sy / hl, gxk = (NX - 1) / W, gzk = (NZ - 1) / D, dx = sx / hl * gxk, dz = sz / hl * gzk;
    var steps = LITE ? 18 : 24, a, b, s, o, y0, maxS, dist, px, pz, h;
    for (b = 0; b < NZ; b++) for (a = 0; a < NX; a++) {
      o = b * NX + a; y0 = Hv[o];
      if (y0 < 0) { lit[o] = 1; continue; }
      y0 += 0.03; maxS = -1; dist = 0.22;
      for (s = 0; s < steps; s++) {
        px = a + dx * dist; pz = b + dz * dist;
        if (px < 0 || pz < 0 || px > NX - 1 || pz > NZ - 1) break;
        h = Hv[(pz | 0) * NX + (px | 0)];
        h = (h - y0) / dist; if (h > maxS) maxS = h;
        dist = dist * 1.22 + 0.04;
      }
      h = (tanEl - maxS) / 0.07 + 0.5;
      lit[o] = h < 0 ? 0 : h > 1 ? 1 : h;
    }
    litAttr.needsUpdate = true;
  }

  /* состояние кадра */
  var ready = false, fNow = dayPos(), mouse = [0, 0], mouseNow = [0, 0];
  var vA = new THREE.Vector3(), vB = new THREE.Vector3(), camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  function mix(a, b, t) { return a + (b - a) * t; }
  function mixCol(c, a, b, t) { c.setRGB(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)); }
  function draw(f, time) {
    var i = Math.min(K.length - 2, Math.max(0, Math.floor(f))), t = Math.min(1, Math.max(0, f - i)), A = K[i], B = K[i + 1];
    var portrait = camera.aspect < 0.9;
    U.uTime.value = time; U.uDpr.value = DPR;
    mixCol(U.uSunCol.value, A.sunCol, B.sunCol, t); mixCol(U.uAmb.value, A.amb, B.amb, t); mixCol(U.uZen.value, A.zen, B.zen, t);
    mixCol(U.uHor.value, A.hor, B.hor, t); mixCol(U.uHorSun.value, A.horSun, B.horSun, t);
    mixCol(U.uSea.value, A.sea, B.sea, t); mixCol(U.uShal.value, A.shal, B.shal, t);
    U.uSunInt.value = mix(A.sunInt, B.sunInt, t); U.uGlow.value = mix(A.glow, B.glow, t);
    U.uFog.value = mix(A.fog, B.fog, t); U.uNight.value = mix(A.night, B.night, t); U.uCloud.value = mix(A.cloud, B.cloud, t);
    var sv = sunVec(mix(A.sun[0], B.sun[0], t), mix(A.sun[1], B.sun[1], t));
    sunNow.set(sv[0], sv[1], sv[2]); U.uSunDir.value.copy(sunNow);
    if (sunNow.distanceTo(shadedFor) > 0.02 && (STILL || performance.now() - shadedAt > 90)) { shade(); shadedFor.copy(sunNow); shadedAt = performance.now(); }

    vA.set(A.cam[0], A.cam[1], A.cam[2]); vB.set(B.cam[0], B.cam[1], B.cam[2]);
    var lift = Math.sin(Math.PI * t) * Math.min(5, vA.distanceTo(vB) * 0.10);
    camPos.lerpVectors(vA, vB, t); camPos.y += lift;
    vA.set(A.look[0], A.look[1], A.look[2]); vB.set(B.look[0], B.look[1], B.look[2]);
    camLook.lerpVectors(vA, vB, t);
    if (portrait) {                                   // на телефоне отходим дальше, остров в верхней части экрана
      var back = i === 0 ? mix(1.25, 1.0, t) : i >= K.length - 2 ? mix(1.0, 1.55, t) : 1.0;
      camPos.sub(camLook).multiplyScalar(back).add(camLook);
    }
    var range = camPos.distanceTo(camLook);
    if (!reduce && !STILL) {
      camPos.x += Math.sin(time * 0.11) * range * 0.012; camPos.z += Math.cos(time * 0.09) * range * 0.012;
      camPos.y += Math.sin(time * 0.16) * range * 0.003;
      mouseNow[0] += (mouse[0] - mouseNow[0]) * 0.04; mouseNow[1] += (mouse[1] - mouseNow[1]) * 0.04;
      camPos.x += mouseNow[0] * range * 0.02; camPos.y += mouseNow[1] * range * 0.008;
    }
    var ground = height(camPos.x, camPos.z) + 0.25; if (camPos.y < ground) camPos.y = ground;
    camera.position.copy(camPos); camera.lookAt(camLook);
    camera.fov = portrait ? 56 : 38; camera.updateProjectionMatrix();
    var ox = portrait ? 0 : mix(A.ox, B.ox, t), oy = portrait ? mix(0.30, 0.0, Math.max(0, f - (K.length - 2))) : 0;
    camera.projectionMatrix.elements[8] = -ox * 2; camera.projectionMatrix.elements[9] = -oy * 2;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    sky.position.copy(camPos);
    if (beacons) beacons.material.uniforms.uF.value = f;
    renderer.render(scene, camera);
  }

  var t0 = performance.now(), visible = true;
  function loop(now) {
    requestAnimationFrame(loop);
    if (!visible || !ready) return;
    var target = dayPos();
    fNow += (target - fNow) * (reduce ? 1 : 0.085);
    if (Math.abs(target - fNow) < 0.0004) fNow = target;
    draw(fNow, (now - t0) / 1000 * (reduce ? 0.25 : 1));
  }
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; });
  addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') { mouse[0] = e.clientX / innerWidth - 0.5; mouse[1] = 0.5 - e.clientY / innerHeight; }
  }, { passive: true });

  var lastW = 0, lastH = 0;
  function fit() {
    var w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    if (w === lastW && Math.abs(h - lastH) < 120) return;      // адресная строка телефона не дёргает картинку
    lastW = w; lastH = h;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (STILL && ready) draw(fNow, 0);
  }
  fit(); addEventListener('resize', fit);

  var img = new Image(), sat = new Image(), got = 0;
  function go() { if (++got < 2) return; try { build(img, sat); } catch (e) { root.classList.add('flat'); if (window.console) console.error(e); } }
  img.onload = go; sat.onload = go;
  img.onerror = sat.onerror = function () { root.classList.add('flat'); };
  var BASE = window.BASE || '';                       // украинская страница лежит в папке ua/
  img.src = BASE + 'relief.png'; sat.src = BASE + (LITE ? 'sat-s.jpg' : 'sat.jpg');
})();
