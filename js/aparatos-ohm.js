/*
 * ==============================================================
 *  Aparatos eléctricos para la práctica «Ley de Ohm con polímetro»
 *  Biblioteca de materiales de laboratorio de SimulaCiencia (piezas NUEVAS, boceto)
 * ==============================================================
 *  Mismo lenguaje que la biblioteca: 2 px = 1 mm, vista frontal ortográfica,
 *  luz desde arriba a la izquierda, sombra de contacto y sombra sobre la pared.
 *  Encimera en y = 552 (APOYO). Todas las piezas: (x, y) = centro de la base.
 *
 *  LAB.ohmDefs(svg)                       degradados y filtros (una vez por SVG)
 *  LAB.fuenteOhm(p, {x, y, V, encendida, sobrecarga})          150 × 93 mm
 *  LAB.polimetroOhm(p, {x, y, modo, lectura, etiqueta, fusible}) 75 × 145 mm
 *       modo: 'off' | 'V2' | 'V20' | 'V200' | 'A20m' | 'A200m' | 'A10' | 'O200' | 'O2k' | 'O20k' | 'VAC'
 *       lectura: texto del LCD tal cual (punto decimal, «1» de rebose) o null
 *       devuelve también .bornas = {A10, mA, COM, VO} en coordenadas del banco
 *  LAB.portaOhm(p, {x, y, bandas, quemada})  portarresistencias 100 × 66 mm
 *       devuelve .bornas = {izq, der} y .resistencia = {x, y}
 *  LAB.resistenciaOhm(p, {x, y, k, bandas, patas, quemada}) resistencia de 1/4 W
 *  LAB.cableOhm(p, {a, b, color, suelo, enMano})   cable de seguridad con bananas
 *  LAB.clavijaOhm(p, {x, y, color, apilada})       clavija vista desde atrás
 *  LAB.codigoColoresOhm(p, {x, y, w, h})           cartel plastificado de la pared
 *  LAB.fichasOhm(p, {x, y, fichas:[{rot, bandas, vacia}]})   listón con fichas
 *  LAB.fusibleOhm(p, {x, y, k, fundido})           fusible de vidrio 5 × 20 mm
 * ==============================================================
 */
(function () {
  'use strict';
  var LAB = window.LAB = window.LAB || {};
  var NS = 'http://www.w3.org/2000/svg', FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  var APOYO = 552;
  function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; }
  function rad(a) { return a * Math.PI / 180; }
  function pol(cx, cy, r, a) { return [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))]; }
  function f1(v) { return (+v).toFixed(1); }

  // ---------- colores del código de resistencias ----------
  var COL = {
    negro: '#16181a', marron: '#6e3b1c', rojo: '#c9271f', naranja: '#ee7a12', amarillo: '#f3c81a',
    verde: '#25884a', azul: '#1f5fbf', violeta: '#7a3c9e', gris: '#8b9196', blanco: '#f3f2ec', oro: 'url(#ohOro)', plata: 'url(#ohPlata)'
  };
  LAB.COLORES_OHM = COL;

  // ---------- degradados y filtros ----------
  LAB.ohmDefs = function (svg) {
    if (svg.querySelector('#ohYel')) return;
    var d = el('defs', {}, svg);
    d.innerHTML = [
      // funda de goma amarilla del polímetro
      '<linearGradient id="ohYel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d6800"/><stop offset=".05" stop-color="#cf9f05"/><stop offset=".14" stop-color="#fbd64a"/><stop offset=".26" stop-color="#f6c923"/><stop offset=".74" stop-color="#e9b40d"/><stop offset=".92" stop-color="#bf8e00"/><stop offset="1" stop-color="#7e5c00"/></linearGradient>',
      '<linearGradient id="ohYelV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".07" stop-color="#fff" stop-opacity="0"/><stop offset=".9" stop-color="#3a2a00" stop-opacity="0"/><stop offset="1" stop-color="#3a2a00" stop-opacity=".3"/></linearGradient>',
      '<linearGradient id="ohCara" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#434b53"/><stop offset=".5" stop-color="#30373e"/><stop offset="1" stop-color="#22282e"/></linearGradient>',
      '<linearGradient id="ohCaraL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".05" stop-color="#000" stop-opacity="0"/><stop offset=".95" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>',
      '<linearGradient id="ohLCD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3dccb"/><stop offset=".55" stop-color="#c3cdb9"/><stop offset="1" stop-color="#aebaa3"/></linearGradient>',
      '<linearGradient id="ohLCDsom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".22" stop-color="#000" stop-opacity="0"/></linearGradient>',
      '<radialGradient id="ohMando" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#6d767e"/><stop offset=".45" stop-color="#2d3338"/><stop offset="1" stop-color="#0b0d0f"/></radialGradient>',
      '<radialGradient id="ohMandoTapa" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#565f67"/><stop offset=".6" stop-color="#22272c"/><stop offset="1" stop-color="#121518"/></radialGradient>',
      '<linearGradient id="ohBarra" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a1e22"/><stop offset=".35" stop-color="#4b545c"/><stop offset=".6" stop-color="#2a3035"/><stop offset="1" stop-color="#0f1215"/></linearGradient>',
      // bornas y clavijas
      '<radialGradient id="ohRojoP" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#ff8f7f"/><stop offset=".35" stop-color="#d8392c"/><stop offset=".8" stop-color="#9e1d14"/><stop offset="1" stop-color="#6d120c"/></radialGradient>',
      '<radialGradient id="ohNegroP" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#7d868e"/><stop offset=".35" stop-color="#30373d"/><stop offset=".8" stop-color="#14181b"/><stop offset="1" stop-color="#050607"/></radialGradient>',
      '<radialGradient id="ohAzulP" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#8fb8f2"/><stop offset=".35" stop-color="#2f6ec4"/><stop offset=".8" stop-color="#174a8f"/><stop offset="1" stop-color="#0d2f5c"/></radialGradient>',
      '<radialGradient id="ohLaton" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#d7b45a"/><stop offset=".8" stop-color="#9a7a2c"/><stop offset="1" stop-color="#6a5219"/></radialGradient>',
      '<radialGradient id="ohCromoR" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#c6ced5"/><stop offset=".85" stop-color="#7b8790"/><stop offset="1" stop-color="#56616a"/></radialGradient>',
      '<radialGradient id="ohHueco" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000"/><stop offset=".7" stop-color="#15191c"/><stop offset="1" stop-color="#3a4248"/></radialGradient>',
      // fuente
      '<linearGradient id="ohCaja" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f5"/><stop offset=".06" stop-color="#dbe2e7"/><stop offset=".5" stop-color="#cdd5db"/><stop offset="1" stop-color="#aab4bc"/></linearGradient>',
      '<linearGradient id="ohCajaL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e6b76" stop-opacity=".45"/><stop offset=".04" stop-color="#5e6b76" stop-opacity="0"/><stop offset=".96" stop-color="#46525c" stop-opacity="0"/><stop offset="1" stop-color="#46525c" stop-opacity=".5"/></linearGradient>',
      '<linearGradient id="ohAlu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9edf0"/><stop offset=".35" stop-color="#d4dadf"/><stop offset=".55" stop-color="#e2e7ea"/><stop offset="1" stop-color="#bcc5cc"/></linearGradient>',
      '<pattern id="ohCepillado" width="300" height="3" patternUnits="userSpaceOnUse"><rect width="300" height="1" fill="#fff" opacity=".16"/><rect y="2" width="300" height=".6" fill="#5a6670" opacity=".07"/></pattern>',
      '<radialGradient id="ohFalda" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f6f8f9"/><stop offset=".55" stop-color="#bcc5cc"/><stop offset="1" stop-color="#7d8992"/></radialGradient>',
      '<radialGradient id="ohLedV" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#e9ffe9"/><stop offset=".4" stop-color="#3ddc5c"/><stop offset="1" stop-color="#127a2a"/></radialGradient>',
      '<radialGradient id="ohLedVoff" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#9fb7a4"/><stop offset=".5" stop-color="#3c5a43"/><stop offset="1" stop-color="#22362a"/></radialGradient>',
      '<radialGradient id="ohLedR" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff0ea"/><stop offset=".4" stop-color="#ff3b26"/><stop offset="1" stop-color="#8e130a"/></radialGradient>',
      '<radialGradient id="ohLedRoff" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#c2a39f"/><stop offset=".5" stop-color="#6a2e29"/><stop offset="1" stop-color="#3e1a17"/></radialGradient>',
      // portarresistencias
      '<linearGradient id="ohABS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdfb"/><stop offset=".08" stop-color="#f3f4f2"/><stop offset=".8" stop-color="#e4e8e9"/><stop offset="1" stop-color="#c9d0d4"/></linearGradient>',
      '<linearGradient id="ohABSL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d8a94" stop-opacity=".35"/><stop offset=".05" stop-color="#7d8a94" stop-opacity="0"/><stop offset=".95" stop-color="#5f6c76" stop-opacity="0"/><stop offset="1" stop-color="#5f6c76" stop-opacity=".4"/></linearGradient>',
      '<linearGradient id="ohLatonV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c5f1e"/><stop offset=".3" stop-color="#f2d98c"/><stop offset=".55" stop-color="#c9a447"/><stop offset="1" stop-color="#76591a"/></linearGradient>',
      '<linearGradient id="ohAluV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f9aa3"/><stop offset=".3" stop-color="#eef1f3"/><stop offset=".6" stop-color="#c3cbd1"/><stop offset="1" stop-color="#87939c"/></linearGradient>',
      // resistencia: cuerpo cilíndrico (claro arriba, oscuro abajo)
      '<linearGradient id="ohCil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".28" stop-color="#fff" stop-opacity=".12"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>',
      '<linearGradient id="ohBeige" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6cfa4"/><stop offset=".5" stop-color="#d4b483"/><stop offset="1" stop-color="#a98656"/></linearGradient>',
      '<linearGradient id="ohOro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e4a0"/><stop offset=".45" stop-color="#c9a234"/><stop offset="1" stop-color="#8a6a17"/></linearGradient>',
      '<linearGradient id="ohPlata" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f7"/><stop offset=".5" stop-color="#b5bec5"/><stop offset="1" stop-color="#7a858d"/></linearGradient>',
      '<linearGradient id="ohEstano" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f4f5"/><stop offset=".5" stop-color="#a9b2b9"/><stop offset="1" stop-color="#6c767e"/></linearGradient>',
      // cables
      '<linearGradient id="ohHaya" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5c391"/><stop offset=".5" stop-color="#cc9e63"/><stop offset="1" stop-color="#a87843"/></linearGradient>',
      '<linearGradient id="ohVidrioF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset=".2" stop-color="#e8f0f4" stop-opacity=".35"/><stop offset=".7" stop-color="#cfdbe2" stop-opacity=".25"/><stop offset="1" stop-color="#7d93a2" stop-opacity=".6"/></linearGradient>',
      '<filter id="ohS" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>',
      '<filter id="ohS2" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>',
      '<filter id="ohMuro" x="-30%" y="-30%" width="170%" height="170%"><feGaussianBlur stdDeviation="9"/></filter>',
      '<filter id="ohBlur1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1"/></filter>',
      '<filter id="ohHalo" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3.2"/></filter>',
      '<filter id="ohHoja" x="-10%" y="-10%" width="125%" height="125%"><feDropShadow dx="2" dy="3" stdDeviation="3" flood-color="#1b2f40" flood-opacity=".2"/></filter>'
    ].join('');
  };

  // sombra de contacto con la encimera y sombra arrojada en la pared
  function sombra(p, cx, w, op, y) {
    y = y || APOYO;
    el('ellipse', { cx: cx, cy: y + 5, rx: w / 2, ry: 5, fill: '#1f2e3a', opacity: op, filter: 'url(#ohS)' }, p);
    el('ellipse', { cx: cx, cy: y + 1.2, rx: w / 2 * .92, ry: 1.6, fill: '#18232c', opacity: op * 1.15, filter: 'url(#ohS2)' }, p);
  }
  function sombraMuro(p, d, op) { el('path', { d: d, fill: '#1d2c38', opacity: op || .13, filter: 'url(#ohMuro)', transform: 'translate(11 -5)' }, p); }
  function rr(x, y, w, h, r) { return 'M' + (x + r) + ' ' + y + ' H' + (x + w - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) + ' V' + (y + h - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + h) + ' H' + (x + r) + ' A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + h - r) + ' V' + (y + r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + ' Z'; }
  function tornillo(p, x, y, r) {
    r = r || 3.2;
    el('circle', { cx: x, cy: y, r: r + .6, fill: '#000', opacity: .18 }, p);
    el('circle', { cx: x, cy: y, r: r, fill: 'url(#ohCromoR)', stroke: '#5c6770', 'stroke-width': .5 }, p);
    el('path', { d: 'M' + (x - r * .6) + ' ' + y + ' H' + (x + r * .6) + ' M' + x + ' ' + (y - r * .6) + ' V' + (y + r * .6), stroke: '#4b555d', 'stroke-width': .9 }, p);
  }

  // ---------- 7 segmentos (LCD de 3½ dígitos) ----------
  var SEG = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': '' };
  function digito(g, x, y, w, h, t, c, col, fant) {
    var q = t / 2, m = h / 2, sk = .1, g1 = 1;
    function Hs(x1, x2, yc) { return [[x1, yc], [x1 + q, yc - q], [x2 - q, yc - q], [x2, yc], [x2 - q, yc + q], [x1 + q, yc + q]]; }
    function Vs(xc, y1, y2) { return [[xc, y1], [xc + q, y1 + q], [xc + q, y2 - q], [xc, y2], [xc - q, y2 - q], [xc - q, y1 + q]]; }
    var s = { a: Hs(q + g1, w - q - g1, q), g: Hs(q + g1, w - q - g1, m), d: Hs(q + g1, w - q - g1, h - q), f: Vs(q, q + g1, m - g1), b: Vs(w - q, q + g1, m - g1), e: Vs(q, m + g1, h - q - g1), c: Vs(w - q, m + g1, h - q - g1) };
    'abcdefg'.split('').forEach(function (k) {
      var on = (SEG[c] || '').indexOf(k) >= 0;
      if (!on && !fant) return;
      el('polygon', { points: s[k].map(function (p) { return f1(x + p[0] + sk * (h - p[1])) + ',' + f1(y + p[1]); }).join(' '), fill: col, opacity: on ? .93 : .045 }, g);
    });
  }
  // texto tipo «14.83», «0.00», «1» (rebose), «-5.02»
  function lcd(g, x, y, texto, o) {
    o = o || {};
    var w = o.w || 15, h = o.h || 29, t = o.t || 3.6, paso = o.paso || 20, col = '#1a211b';
    var neg = false, s = texto == null ? null : String(texto);
    if (s && s.charAt(0) === '-') { neg = true; s = s.slice(1); }
    var celdas = [], i;
    if (s != null) { for (i = 0; i < s.length; i++) { if (s[i] === '.') { if (celdas.length) celdas[celdas.length - 1].dp = true; } else celdas.push({ c: s[i] }); } }
    var rebose = s === '1';
    while (celdas.length < 4) celdas.unshift({ c: ' ' });
    if (rebose) celdas = [{ c: '1' }, { c: ' ' }, { c: ' ' }, { c: ' ' }];
    // signo menos
    el('rect', { x: x - 13, y: y + h / 2 - t / 2, width: 8, height: t * .9, rx: 1, fill: col, opacity: neg ? .93 : .045 }, g);
    for (i = 0; i < 4; i++) {
      var dx = x + i * paso;
      if (i === 0) digito(g, dx, y, w, h, t, celdas[0].c === '1' ? '1' : ' ', col, false);
      else digito(g, dx, y, w, h, t, celdas[i].c, col, s !== null);
      if (i < 3) el('rect', { x: dx + w + 1.6, y: y + h - t + .3, width: t * .85, height: t * .85, rx: .8, fill: col, opacity: celdas[i].dp ? .93 : (s !== null ? .045 : 0) }, g);
    }
  }

  // ---------- selector del polímetro ----------
  var POS = [
    { id: 'off', a: 0, t: 'OFF' },
    { id: 'V2', a: 33, t: '2', g: 'V' }, { id: 'V20', a: 56, t: '20', g: 'V' }, { id: 'V200', a: 79, t: '200', g: 'V' },
    { id: 'A20m', a: 128, t: '20m', g: 'A' }, { id: 'A200m', a: 151, t: '200m', g: 'A' }, { id: 'A10', a: 174, t: '10', g: 'A10' },
    { id: 'O200', a: 222, t: '200', g: 'O' }, { id: 'O2k', a: 245, t: '2k', g: 'O' }, { id: 'O20k', a: 268, t: '20k', g: 'O' },
    { id: 'VAC', a: 322, t: '600', g: 'VAC' }
  ];
  var UNIDAD = { V2: 'V', V20: 'V', V200: 'V', A20m: 'mA', A200m: 'mA', A10: 'A', O200: 'Ω', O2k: 'kΩ', O20k: 'kΩ', VAC: 'V' };
  LAB.MODOS_POLIMETRO = { V2: 'V⎓ 2 V', V20: 'V⎓ 20 V', V200: 'V⎓ 200 V', A20m: 'A⎓ 20 mA', A200m: 'A⎓ 200 mA', A10: 'A⎓ 10 A', O200: 'Ω 200', O2k: 'Ω 2 kΩ', O20k: 'Ω 20 kΩ', VAC: 'V~ 600 V', off: 'apagado' };

  // ================= POLÍMETRO =================
  LAB.polimetroOhm = function (p, o) {
    o = o || {};
    var X = o.x || 0, Y = o.y == null ? APOYO : o.y, modo = o.modo || 'off';
    var g = el('g', { transform: 'translate(' + X + ' ' + Y + ')' }, p);
    var W2 = 75, H = 290;
    sombraMuro(g, rr(-W2, -H, 2 * W2, H, 18), .14);
    sombra(g, 0, 150, .32, 0);
    // patas de goma
    [-50, 50].forEach(function (x) { el('rect', { x: x - 13, y: -5, width: 26, height: 5, rx: 2, fill: '#3b2c00' }, g); });
    // funda de goma
    el('path', { d: rr(-W2, -H, 2 * W2, H - 3, 18), fill: 'url(#ohYel)', stroke: '#6e5000', 'stroke-width': 1 }, g);
    el('path', { d: rr(-W2, -H, 2 * W2, H - 3, 18), fill: 'url(#ohYelV)' }, g);
    // refuerzos de las esquinas (más gruesos)
    [[-W2, -H, 1, 1], [W2, -H, -1, 1], [-W2, -3, 1, -1], [W2, -3, -1, -1]].forEach(function (c) {
      var x = c[0], y = c[1], sx = c[2], sy = c[3];
      el('path', { d: 'M' + x + ' ' + (y + sy * 46) + ' V' + (y + sy * 18) + ' A18 18 0 0 ' + ((sx * sy > 0) ? 1 : 0) + ' ' + (x + sx * 18) + ' ' + y + ' H' + (x + sx * 46), fill: 'none', stroke: sy > 0 ? '#fff4c2' : '#6e5000', 'stroke-width': 1.2, opacity: sy > 0 ? .55 : .35, transform: 'translate(' + (sx * 3) + ' ' + (sy * 3) + ')' }, g);
    });
    // estrías de agarre en los costados
    for (var i = 0; i < 7; i++) {
      var yy = -168 + i * 9;
      el('path', { d: 'M' + (-W2 + 1.5) + ' ' + yy + ' h5', stroke: '#7a5900', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: .6 }, g);
      el('path', { d: 'M' + (-W2 + 1.5) + ' ' + (yy + 1.6) + ' h5', stroke: '#fff1b0', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: .5 }, g);
      el('path', { d: 'M' + (W2 - 6.5) + ' ' + yy + ' h5', stroke: '#6e5000', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: .6 }, g);
    }
    // cara del aparato (plástico gris oscuro) dentro de la funda
    var fx = -64, fy = -279, fw = 128, fh = 266;
    el('path', { d: rr(fx - 1.5, fy - 1.5, fw + 3, fh + 3, 11), fill: '#5c4400', opacity: .55 }, g);
    el('path', { d: rr(fx, fy, fw, fh, 10), fill: 'url(#ohCara)' }, g);
    el('path', { d: rr(fx, fy, fw, fh, 10), fill: 'url(#ohCaraL)' }, g);
    el('path', { d: 'M' + (fx + 10) + ' ' + (fy + .8) + ' H' + (fx + fw - 10), stroke: '#8a959e', 'stroke-width': 1, opacity: .7 }, g);
    // etiqueta de cinta con el número del aparato (arriba de la funda)
    if (o.etiqueta) {
      el('path', { d: 'M-22 -292 L22 -293 L21.5 -277 L-21.5 -276.5 Z', fill: '#fbfaf3', stroke: '#c9c3a6', 'stroke-width': .6 }, g);
      txt(g, 0, -279.5, o.etiqueta, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1c2a38' });
    }
    // pantalla LCD
    el('path', { d: rr(-55, -268, 110, 62, 6), fill: '#101417' }, g);
    el('path', { d: rr(-55, -268, 110, 62, 6), fill: 'none', stroke: '#5b656d', 'stroke-width': .8, opacity: .8 }, g);
    var on = modo !== 'off';
    el('rect', { x: -50, y: -263, width: 100, height: 52, rx: 2.5, fill: on ? 'url(#ohLCD)' : '#98a290' }, g);
    el('rect', { x: -50, y: -263, width: 100, height: 52, rx: 2.5, fill: 'url(#ohLCDsom)' }, g);
    var u = UNIDAD[modo] || '';
    if (on) {
      txt(g, -46, -254, modo === 'VAC' ? 'AC' : 'DC', { 'font-size': 7.5, 'font-weight': 800, fill: '#1a211b', opacity: .9 });
      lcd(g, -34, -253, o.lectura == null ? null : o.lectura, {});
      txt(g, 46, -214.5, u, { 'text-anchor': 'end', 'font-size': 9.5, 'font-weight': 800, fill: '#1a211b' });
    }
    // reflejo del cristal
    el('path', { d: 'M-50 -263 L-14 -263 L-44 -211 L-50 -211 Z', fill: '#fff', opacity: .16 }, g);
    el('path', { d: 'M-6 -263 L4 -263 L-26 -211 L-36 -211 Z', fill: '#fff', opacity: .08 }, g);
    // rótulo
    txt(g, 0, -194, 'POLÍMETRO DIGITAL', { 'text-anchor': 'middle', 'font-size': 7.4, 'font-weight': 700, 'letter-spacing': 1.1, fill: '#e9edf0', opacity: .9 }, g);
    // esfera del selector
    var cx = 0, cy = -132;
    el('circle', { cx: cx, cy: cy, r: 44, fill: '#1b2025', stroke: '#4d575f', 'stroke-width': .8 }, g);
    // arcos de grupo
    function arco(a1, a2, r, col) { var A = pol(cx, cy, r, a1), B = pol(cx, cy, r, a2); el('path', { d: 'M' + f1(A[0]) + ' ' + f1(A[1]) + ' A' + r + ' ' + r + ' 0 0 1 ' + f1(B[0]) + ' ' + f1(B[1]), fill: 'none', stroke: col, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g); }
    arco(26, 86, 41, '#e8ecef'); arco(121, 181, 41, '#f3c81a'); arco(215, 275, 41, '#7fd39a'); arco(316, 328, 41, '#9fc4ff');
    POS.forEach(function (q) {
      var M = pol(cx, cy, 37, q.a), N = pol(cx, cy, 44, q.a);
      el('line', { x1: f1(M[0]), y1: f1(M[1]), x2: f1(N[0]), y2: f1(N[1]), stroke: '#dfe5e9', 'stroke-width': q.id === modo ? 2 : 1, opacity: .9 }, g);
      var L = pol(cx, cy, 52.5, q.a);
      txt(g, f1(L[0]), f1(L[1] + 3), q.t, { 'text-anchor': 'middle', 'font-size': q.id === 'off' ? 7.2 : 7.8, 'font-weight': q.id === modo ? 800 : 600, fill: q.id === modo ? '#ffffff' : '#c6ced4' });
    });
    // símbolos de grupo
    var gs = [['V⎓', 52, -183, '#e8ecef'], ['A⎓', 53, -81, '#f3c81a'], ['Ω', -54, -81, '#7fd39a'], ['V~', -52, -183, '#9fc4ff']];
    gs.forEach(function (s) { txt(g, s[1], s[2] + 3.5, s[0], { 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: s[3] }); });
    // mando giratorio: falda estriada + barra con índice
    var ang = (POS.filter(function (q) { return q.id === modo; })[0] || POS[0]).a;
    el('circle', { cx: cx + 1.5, cy: cy + 2.5, r: 31, fill: '#000', opacity: .35, filter: 'url(#ohBlur1)' }, g);
    el('circle', { cx: cx, cy: cy, r: 30, fill: 'url(#ohMando)' }, g);
    for (i = 0; i < 36; i++) { var A1 = pol(cx, cy, 27.5, i * 10), B1 = pol(cx, cy, 30, i * 10); el('line', { x1: f1(A1[0]), y1: f1(A1[1]), x2: f1(B1[0]), y2: f1(B1[1]), stroke: '#000', 'stroke-width': 1.4, opacity: .5 }, g); }
    el('circle', { cx: cx, cy: cy, r: 24, fill: 'url(#ohMandoTapa)' }, g);
    var gb = el('g', { transform: 'rotate(' + ang + ' ' + cx + ' ' + cy + ')' }, g);
    el('rect', { x: cx - 7, y: cy - 29, width: 14, height: 58, rx: 6, fill: 'url(#ohBarra)', stroke: '#050607', 'stroke-width': .6 }, gb);
    el('rect', { x: cx - 5.5, y: cy - 27.5, width: 3, height: 55, rx: 1.5, fill: '#fff', opacity: .1 }, gb);
    el('path', { d: 'M' + cx + ' ' + (cy - 27) + ' L' + (cx - 3.2) + ' ' + (cy - 20) + ' L' + (cx + 3.2) + ' ' + (cy - 20) + ' Z', fill: '#ffffff' }, gb);
    el('rect', { x: cx - 1.1, y: cy - 21, width: 2.2, height: 12, fill: '#ffffff' }, gb);
    // bornas de entrada
    var JY = -36, JX = { A10: -48, mA: -16, COM: 16, VO: 48 };
    var ROT = { A10: '10A', mA: 'mA', COM: 'COM', VO: 'VΩ' };
    var SUB = { A10: 'MÁX 10A', mA: 'MÁX 200mA', COM: '', VO: 'MÁX 600V' };
    Object.keys(JX).forEach(function (k) {
      var x = JX[k], rojo = k !== 'COM';
      txt(g, x, JY - 15, ROT[k], { 'text-anchor': 'middle', 'font-size': 8.6, 'font-weight': 800, fill: rojo ? '#ff8b80' : '#e9edf0' });
      el('circle', { cx: x, cy: JY + .8, r: 10.5, fill: '#000', opacity: .45 }, g);
      el('circle', { cx: x, cy: JY, r: 10, fill: rojo ? 'url(#ohRojoP)' : 'url(#ohNegroP)' }, g);
      el('circle', { cx: x, cy: JY, r: 6.4, fill: 'url(#ohHueco)' }, g);
      el('circle', { cx: x, cy: JY, r: 2.3, fill: 'none', stroke: '#9aa4ab', 'stroke-width': 1 }, g);
      
    });
    el('path', { d: 'M-62 ' + (JY + 26) + ' H62', stroke: '#000', opacity: .2 }, g);
    txt(g, 0, JY + 20, '10A y mA con fusible · máx. 600 V', { 'text-anchor': 'middle', 'font-size': 6, 'font-weight': 700, fill: '#aeb7bd' });
    g.bornas = {}; Object.keys(JX).forEach(function (k) { g.bornas[k] = [X + JX[k], Y + JY]; });
    return g;
  };

  // ================= FUENTE DE ALIMENTACIÓN =================
  LAB.fuenteOhm = function (p, o) {
    o = o || {};
    var X = o.x || 0, Y = o.y == null ? APOYO : o.y, V = o.V || 0, on = !!o.encendida;
    var g = el('g', { transform: 'translate(' + X + ' ' + Y + ')' }, p);
    var W2 = 150, H = 186;
    sombraMuro(g, rr(-W2, -H, 2 * W2, H, 6), .15);
    sombra(g, 0, 300, .34, 0);
    [-118, 118].forEach(function (x) { el('path', { d: rr(x - 15, -9, 30, 9, 3), fill: '#22282d' }, g); el('rect', { x: x - 13, y: -8, width: 26, height: 2, fill: '#fff', opacity: .1 }, g); });
    // carcasa de chapa pintada
    el('path', { d: rr(-W2, -H, 2 * W2, H - 7, 7), fill: 'url(#ohCaja)', stroke: '#7b8791', 'stroke-width': 1 }, g);
    el('path', { d: rr(-W2, -H, 2 * W2, H - 7, 7), fill: 'url(#ohCajaL)' }, g);
    el('path', { d: 'M' + (-W2 + 8) + ' ' + (-H + 1.2) + ' H' + (W2 - 8), stroke: '#fff', 'stroke-width': 1.4, opacity: .9 }, g);
    // panel frontal de aluminio cepillado
    var px = -141, py = -177, pw = 282, ph = 158;
    el('rect', { x: px - 1, y: py - 1, width: pw + 2, height: ph + 2, rx: 3.5, fill: '#76828c' }, g);
    el('rect', { x: px, y: py, width: pw, height: ph, rx: 3, fill: 'url(#ohAlu)' }, g);
    el('rect', { x: px, y: py, width: pw, height: ph, rx: 3, fill: 'url(#ohCepillado)' }, g);
    el('path', { d: 'M' + (px + 2) + ' ' + (py + .8) + ' H' + (px + pw - 2), stroke: '#fff', 'stroke-width': 1, opacity: .8 }, g);
    [[px + 8, py + 8], [px + pw - 8, py + 8], [px + 8, py + ph - 8], [px + pw - 8, py + ph - 8]].forEach(function (s) { tornillo(g, s[0], s[1], 3); });
    // rótulos serigrafiados
    txt(g, px + 18, py + 22, 'FUENTE DE ALIMENTACIÓN', { 'font-size': 9.4, 'font-weight': 800, 'letter-spacing': .3, fill: '#1e2b36' });
    txt(g, px + 18, py + 35, '0 – 12 V ⎓   máx. 2 A', { 'font-size': 9, 'font-weight': 600, fill: '#3a4855' });
    el('line', { x1: px + 18, y1: py + 41, x2: px + 166, y2: py + 41, stroke: '#1e2b36', 'stroke-width': .8, opacity: .5 }, g);
    // mando de tensión con escala 0-12 V (sin pantalla: la escala es orientativa)
    var cx = -72, cy = -78;
    for (var v = 0; v <= 12.001; v += .5) {
      var a = -135 + 270 * v / 12, mayor = Math.abs(v - Math.round(v)) < .01, M = pol(cx, cy, 37, a), N = pol(cx, cy, mayor ? 43 : 40.5, a);
      el('line', { x1: f1(M[0]), y1: f1(M[1]), x2: f1(N[0]), y2: f1(N[1]), stroke: '#1e2b36', 'stroke-width': mayor ? 1.3 : .8 }, g);
      if (mayor && Math.round(v) % 2 === 0) { var T = pol(cx, cy, 51, a); txt(g, f1(T[0]), f1(T[1] + 3.4), String(Math.round(v)), { 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, fill: '#1e2b36' }); }
    }
    txt(g, cx, cy + 52, 'TENSIÓN', { 'text-anchor': 'middle', 'font-size': 8.4, 'font-weight': 800, 'letter-spacing': .8, fill: '#1e2b36' });
    var ang = -135 + 270 * Math.max(0, Math.min(12, V)) / 12;
    el('circle', { cx: cx + 2, cy: cy + 3, r: 32, fill: '#000', opacity: .28, filter: 'url(#ohBlur1)' }, g);
    el('circle', { cx: cx, cy: cy, r: 31, fill: 'url(#ohFalda)', stroke: '#6d7983', 'stroke-width': .8 }, g);
    for (var i = 0; i < 48; i++) { var A1 = pol(cx, cy, 28.5, i * 7.5), B1 = pol(cx, cy, 31, i * 7.5); el('line', { x1: f1(A1[0]), y1: f1(A1[1]), x2: f1(B1[0]), y2: f1(B1[1]), stroke: '#55616b', 'stroke-width': 1.1, opacity: .55 }, g); }
    el('circle', { cx: cx, cy: cy, r: 23, fill: 'url(#ohMandoTapa)' }, g);
    el('circle', { cx: cx, cy: cy, r: 23, fill: 'none', stroke: '#000', 'stroke-width': .8 }, g);
    el('ellipse', { cx: cx - 8, cy: cy - 10, rx: 9, ry: 5, fill: '#fff', opacity: .1, transform: 'rotate(-35 ' + (cx - 8) + ' ' + (cy - 10) + ')' }, g);
    var gi = el('g', { transform: 'rotate(' + ang + ' ' + cx + ' ' + cy + ')' }, g);
    el('rect', { x: cx - 1.4, y: cy - 30, width: 2.8, height: 13, rx: 1, fill: '#ffffff' }, gi);
    el('rect', { x: cx - 1.4, y: cy - 21, width: 2.8, height: 18, rx: 1, fill: '#fff', opacity: .85 }, gi);
    // interruptor basculante con piloto
    var sx = 22, sy = -112;
    el('path', { d: rr(sx - 17, sy - 12, 34, 24, 3), fill: '#1c2125', stroke: '#0a0c0e' }, g);
    el('path', { d: rr(sx - 14, sy - 9.5, 28, 19, 2), fill: on ? '#2b3237' : '#3a4248' }, g);
    if (on) { el('path', { d: rr(sx - 14, sy - 9.5, 14, 19, 2), fill: '#11151a' }, g); el('rect', { x: sx, y: sy - 9.5, width: 14, height: 19, fill: '#525c63' }, g); }
    else { el('path', { d: rr(sx, sy - 9.5, 14, 19, 2), fill: '#11151a' }, g); el('rect', { x: sx - 14, y: sy - 9.5, width: 14, height: 19, fill: '#525c63' }, g); }
    txt(g, sx - 7, sy + 3.5, 'I', { 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700, fill: '#e9edf0' });
    el('circle', { cx: sx + 7, cy: sy, r: 3.2, fill: 'none', stroke: '#e9edf0', 'stroke-width': 1.3 }, g);
    txt(g, sx, sy - 16, 'RED', { 'text-anchor': 'middle', 'font-size': 7, 'font-weight': 800, 'letter-spacing': .6, fill: '#3a4855' });
    function led(x, y, verde, lit, rot) {
      if (lit) el('circle', { cx: x, cy: y, r: 9, fill: verde ? '#3ddc5c' : '#ff3b26', opacity: .45, filter: 'url(#ohHalo)' }, g);
      el('circle', { cx: x, cy: y, r: 4.8, fill: '#9aa5ad' }, g);
      el('circle', { cx: x, cy: y, r: 3.8, fill: lit ? (verde ? 'url(#ohLedV)' : 'url(#ohLedR)') : (verde ? 'url(#ohLedVoff)' : 'url(#ohLedRoff)') }, g);
      el('circle', { cx: x - 1.2, cy: y - 1.3, r: 1, fill: '#fff', opacity: .8 }, g);
      txt(g, x + 9, y + 3, rot, { 'font-size': 7.6, 'font-weight': 800, 'letter-spacing': .4, fill: '#1e2b36' });
    }
    led(66, -120, true, on, 'ON');
    led(66, -100, false, !!o.sobrecarga, 'SOBRECARGA');
    // bornas de salida (bornes roscados con capuchón)
    var BY = -52, BX = { pos: 50, neg: 108 };
    txt(g, BX.pos, BY - 23, '+', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#b3261e' });
    txt(g, BX.neg, BY - 23, '−', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1e2b36' });
    el('line', { x1: BX.pos + 14, y1: BY, x2: BX.neg - 14, y2: BY, stroke: '#1e2b36', 'stroke-width': .7, 'stroke-dasharray': '2 2', opacity: .5 }, g);
    [['pos', true], ['neg', false]].forEach(function (b) {
      var x = BX[b[0]];
      el('polygon', { points: [0, 60, 120, 180, 240, 300].map(function (a) { var P = pol(x, BY, 16, a + 30); return f1(P[0]) + ',' + f1(P[1]); }).join(' '), fill: '#2a3035', stroke: '#14181b', 'stroke-width': .8 }, g);
      el('circle', { cx: x + 1, cy: BY + 1.6, r: 13.2, fill: '#000', opacity: .35 }, g);
      el('circle', { cx: x, cy: BY, r: 12.5, fill: b[1] ? 'url(#ohRojoP)' : 'url(#ohNegroP)' }, g);
      for (var j = 0; j < 24; j++) { var A = pol(x, BY, 11, j * 15), B = pol(x, BY, 12.5, j * 15); el('line', { x1: f1(A[0]), y1: f1(A[1]), x2: f1(B[0]), y2: f1(B[1]), stroke: '#000', 'stroke-width': .8, opacity: .3 }, g); }
      el('circle', { cx: x, cy: BY, r: 4.6, fill: 'url(#ohHueco)' }, g);
      el('circle', { cx: x, cy: BY, r: 2.4, fill: 'none', stroke: '#c9a447', 'stroke-width': 1 }, g);
    });
    // pegatina de aviso
    el('rect', { x: px + 176, y: py + 11, width: 92, height: 26, rx: 2, fill: '#fff8d6', stroke: '#d9c26a', 'stroke-width': .7 }, g);
    txt(g, px + 222, py + 22, 'Monta con la fuente', { 'text-anchor': 'middle', 'font-size': 7.4, 'font-weight': 700, fill: '#5b4700' });
    txt(g, px + 222, py + 31.5, 'apagada', { 'text-anchor': 'middle', 'font-size': 7.4, 'font-weight': 700, fill: '#5b4700' });
    g.bornas = { pos: [X + BX.pos, Y + BY], neg: [X + BX.neg, Y + BY] };
    return g;
  };

  // ================= RESISTENCIA DE 1/4 W =================
  // (x, y) = centro del cuerpo; k = escala (1 = tamaño real en el banco, 5 = vista ×5)
  LAB.resistenciaOhm = function (p, o) {
    o = o || {};
    var x = o.x || 0, y = o.y || 0, k = o.k || 1, B = o.bandas || ['marron', 'negro', 'rojo', 'oro'];
    var g = el('g', {}, p);
    var L = 6.3 * 2 * k, R = 1.25 * 2 * k, r = .95 * 2 * k, pata = (o.patas == null ? 9 : o.patas) * 2 * k, dl = .6 * 2 * k;
    var x0 = x - L / 2, x1 = x + L / 2;
    // patas de cobre estañado
    [[x0 - pata, x0 + 2], [x1 - 2, x1 + pata]].forEach(function (s) {
      el('rect', { x: s[0], y: y - dl / 2, width: s[1] - s[0], height: dl, fill: 'url(#ohEstano)' }, g);
    });
    // cuerpo en «hueso de perro»
    var e = L * .2;
    var d = 'M' + f1(x0 + R * .55) + ' ' + f1(y - R) +
      ' C' + f1(x0 + e) + ' ' + f1(y - R) + ' ' + f1(x0 + e * 1.2) + ' ' + f1(y - r) + ' ' + f1(x0 + e * 1.55) + ' ' + f1(y - r) +
      ' H' + f1(x1 - e * 1.55) +
      ' C' + f1(x1 - e * 1.2) + ' ' + f1(y - r) + ' ' + f1(x1 - e) + ' ' + f1(y - R) + ' ' + f1(x1 - R * .55) + ' ' + f1(y - R) +
      ' A' + f1(R * .55) + ' ' + f1(R) + ' 0 0 1 ' + f1(x1 - R * .55) + ' ' + f1(y + R) +
      ' C' + f1(x1 - e) + ' ' + f1(y + R) + ' ' + f1(x1 - e * 1.2) + ' ' + f1(y + r) + ' ' + f1(x1 - e * 1.55) + ' ' + f1(y + r) +
      ' H' + f1(x0 + e * 1.55) +
      ' C' + f1(x0 + e * 1.2) + ' ' + f1(y + r) + ' ' + f1(x0 + e) + ' ' + f1(y + R) + ' ' + f1(x0 + R * .55) + ' ' + f1(y + R) +
      ' A' + f1(R * .55) + ' ' + f1(R) + ' 0 0 1 ' + f1(x0 + R * .55) + ' ' + f1(y - R) + ' Z';
    var id = 'ohCp' + Math.random().toString(36).slice(2, 8);
    var cp = el('clipPath', { id: id }, g); el('path', { d: d }, cp);
    el('path', { d: d, fill: o.quemada ? '#7a5532' : 'url(#ohBeige)' }, g);
    var gb = el('g', { 'clip-path': 'url(#' + id + ')' }, g);
    // bandas: 1.ª, 2.ª, multiplicador juntas cerca de un extremo; tolerancia separada
    var pos = [1.15, 1.95, 2.75, 5.0], ancho = .62;
    B.forEach(function (c, i) { el('rect', { x: f1(x0 + pos[i] * 2 * k), y: y - R - 1, width: f1(ancho * 2 * k), height: 2 * R + 2, fill: COL[c] || c }, gb); });
    if (o.quemada) {
      el('rect', { x: x0 - 1, y: y - R - 1, width: L + 2, height: 2 * R + 2, fill: '#3a2210', opacity: .45 }, gb);
      el('ellipse', { cx: x + L * .05, cy: y, rx: L * .3, ry: R, fill: '#1c0f06', opacity: .75 }, gb);
      el('path', { d: 'M' + f1(x - L * .12) + ' ' + f1(y - R) + ' l' + f1(L * .05) + ' ' + f1(R * .7) + ' l' + f1(-L * .03) + ' ' + f1(R * .5) + ' l' + f1(L * .06) + ' ' + f1(R * .8), fill: 'none', stroke: '#000', 'stroke-width': Math.max(.6, .35 * k) }, gb);
    }
    el('rect', { x: x0 - 1, y: y - R - 1, width: L + 2, height: 2 * R + 2, fill: 'url(#ohCil)' }, gb);
    if (k > 2) {
      el('path', { d: 'M' + f1(x0 + e * 1.6) + ' ' + f1(y - r * .55) + ' H' + f1(x1 - e * 1.6), stroke: '#fff', 'stroke-width': .9 * k, opacity: .35, 'stroke-linecap': 'round' }, gb);
      el('path', { d: d, fill: 'none', stroke: '#5b4426', 'stroke-width': .5 * k / 2, opacity: .5 }, g);
    }
    return g;
  };

  // ================= PORTARRESISTENCIAS =================
  LAB.portaOhm = function (p, o) {
    o = o || {};
    var X = o.x || 0, Y = o.y == null ? APOYO : o.y;
    var g = el('g', { transform: 'translate(' + X + ' ' + Y + ')' }, p);
    var W2 = 100, top = -132;
    sombraMuro(g, rr(-W2, top, 2 * W2, -top - 10, 8), .12);
    sombra(g, 0, 200, .26, 0);
    // pie de aluminio en L
    el('path', { d: 'M' + (-W2 + 6) + ' -12 H' + (W2 - 6) + ' V0 H' + (-W2 + 6) + ' Z', fill: 'url(#ohAluV)', stroke: '#6f7b85', 'stroke-width': .7 }, g);
    el('path', { d: 'M' + (-W2 + 7) + ' -11 H' + (W2 - 7), stroke: '#fff', 'stroke-width': 1, opacity: .8 }, g);
    // placa de ABS blanco
    el('path', { d: rr(-W2, top, 2 * W2, -top - 12, 8), fill: 'url(#ohABS)', stroke: '#93a0aa', 'stroke-width': 1 }, g);
    el('path', { d: rr(-W2, top, 2 * W2, -top - 12, 8), fill: 'url(#ohABSL)' }, g);
    el('path', { d: 'M' + (-W2 + 9) + ' ' + (top + 1.2) + ' H' + (W2 - 9), stroke: '#fff', 'stroke-width': 1.4 }, g);
    [[-W2 + 9, top + 9], [W2 - 9, top + 9], [-W2 + 9, -21], [W2 - 9, -21]].forEach(function (s) { tornillo(g, s[0], s[1], 2.6); });
    // serigrafía
    var tinta = '#23477a';
    txt(g, 0, top + 18, 'PORTARRESISTENCIAS', { 'text-anchor': 'middle', 'font-size': 8.6, 'font-weight': 800, 'letter-spacing': .9, fill: tinta });
    txt(g, 0, top + 29, 'máx. 1/4 W', { 'text-anchor': 'middle', 'font-size': 8, 'font-weight': 600, fill: tinta });
    var yb = -72, bx = 70, cx1 = -26, cx2 = 26;
    // pistas impresas (borna → pinza) y símbolo
    el('path', { d: 'M' + (-bx) + ' ' + yb + ' H' + cx1 + ' M' + cx2 + ' ' + yb + ' H' + bx, stroke: '#b9c3ca', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M' + (-bx) + ' ' + yb + ' H' + cx1 + ' M' + cx2 + ' ' + yb + ' H' + bx, stroke: '#e9edf0', 'stroke-width': 1, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M-36 -36 H-16 M16 -36 H36', stroke: tinta, 'stroke-width': 1.4 }, g);
    el('rect', { x: -16, y: -41, width: 32, height: 10, fill: 'none', stroke: tinta, 'stroke-width': 1.4 }, g);
    txt(g, 0, -24, 'R', { 'text-anchor': 'middle', 'font-size': 8, 'font-weight': 700, 'font-style': 'italic', fill: tinta });
    // pinzas de latón (muelle)
    [cx1, cx2].forEach(function (x) {
      el('rect', { x: x - 6, y: yb - 9, width: 12, height: 18, rx: 2, fill: 'url(#ohLatonV)', stroke: '#6a5219', 'stroke-width': .7 }, g);
      for (var j = 0; j < 4; j++) el('path', { d: 'M' + (x - 5) + ' ' + (yb - 6 + j * 4) + ' q5 -2.2 10 0', fill: 'none', stroke: '#5a4413', 'stroke-width': .8, opacity: .7 }, g);
      el('rect', { x: x - 6, y: yb - 1, width: 12, height: 2, fill: '#3b2c0a', opacity: .5 }, g);
    });
    if (o.bandas) LAB.resistenciaOhm(g, { x: 0, y: yb, k: 1, bandas: o.bandas, patas: 13, quemada: o.quemada });
    // bornas de 4 mm (casquillo apilable)
    [-bx, bx].forEach(function (x) {
      el('circle', { cx: x + 1, cy: yb + 1.5, r: 12.5, fill: '#000', opacity: .22 }, g);
      el('circle', { cx: x, cy: yb, r: 12, fill: 'url(#ohNegroP)' }, g);
      el('circle', { cx: x, cy: yb, r: 7, fill: 'url(#ohLaton)' }, g);
      el('circle', { cx: x, cy: yb, r: 3.2, fill: 'url(#ohHueco)' }, g);
    });
    g.bornas = { izq: [X - bx, Y + yb], der: [X + bx, Y + yb] };
    g.resistencia = { x: X, y: Y + yb };
    return g;
  };

  // ================= CLAVIJA BANANA (vista desde atrás) =================
  var COLC = { rojo: ['url(#ohRojoP)', '#c62f26', '#7d1710', '#ff9a8c'], negro: ['url(#ohNegroP)', '#22272c', '#060708', '#8b949b'], azul: ['url(#ohAzulP)', '#2a66b8', '#102f5c', '#9cc0f2'] };
  LAB.clavijaOhm = function (p, o) {
    var c = COLC[o.color || 'rojo'], g = el('g', {}, p), x = o.x, y = o.y;
    if (o.apilada) { var c2 = COLC[o.apilada]; el('circle', { cx: x + 1, cy: y + 1.8, r: 13.2, fill: '#000', opacity: .3 }, g); el('circle', { cx: x, cy: y, r: 12.6, fill: c2[0] }, g); el('circle', { cx: x, cy: y, r: 12.6, fill: 'none', stroke: c2[2], 'stroke-width': .8 }, g); }
    el('circle', { cx: x + 1.2, cy: y + 2, r: 11.6, fill: '#000', opacity: .35 }, g);
    el('circle', { cx: x, cy: y, r: 11, fill: c[0] }, g);
    // estrías de agarre del cuerpo
    for (var j = 0; j < 20; j++) { var a = j * 18 * Math.PI / 180; el('line', { x1: f1(x + 9 * Math.sin(a)), y1: f1(y - 9 * Math.cos(a)), x2: f1(x + 11 * Math.sin(a)), y2: f1(y - 11 * Math.cos(a)), stroke: c[2], 'stroke-width': .9, opacity: .55 }, g); }
    el('circle', { cx: x, cy: y, r: 7.2, fill: c[1], stroke: c[2], 'stroke-width': 1 }, g);
    // casquillo trasero (apilable) de latón
    el('circle', { cx: x, cy: y, r: 3.8, fill: 'url(#ohLaton)' }, g);
    el('circle', { cx: x, cy: y, r: 2, fill: 'url(#ohHueco)' }, g);
    el('path', { d: 'M' + (x - 7.8) + ' ' + (y - 4.2) + ' A9 9 0 0 1 ' + (x - 2) + ' ' + (y - 8.8), fill: 'none', stroke: c[3], 'stroke-width': 1.6, opacity: .75, 'stroke-linecap': 'round' }, g);
    return g;
  };

  // ================= CABLE DE SEGURIDAD =================
  // a, b: puntos [x, y]; el cable cae desde cada clavija hasta la encimera (suelo) y va por ella.
  LAB.cableOhm = function (p, o) {
    var c = COLC[o.color || 'rojo'], a = o.a, b = o.b, s = o.suelo || APOYO - 4, g = el('g', {}, p);
    var sg = b[0] > a[0] ? 1 : -1, R = Math.min(34, Math.abs(b[0] - a[0]) / 2.2);
    var d;
    if (o.libre) d = o.libre;   // trazado a mano (cable en el aire)
    else d = 'M' + a[0] + ' ' + a[1] + ' C' + f1(a[0] - sg * 2) + ' ' + f1(a[1] + (s - a[1]) * .75) + ' ' + f1(a[0] + sg * R * .2) + ' ' + s + ' ' + f1(a[0] + sg * R) + ' ' + s +
      ' L' + f1(b[0] - sg * R) + ' ' + s + ' C' + f1(b[0] - sg * R * .2) + ' ' + s + ' ' + f1(b[0] + sg * 2) + ' ' + f1(b[1] + (s - b[1]) * .75) + ' ' + b[0] + ' ' + b[1];
    el('path', { d: d, fill: 'none', stroke: '#16202a', 'stroke-width': 7, opacity: .18, transform: 'translate(2 3)', filter: 'url(#ohBlur1)', 'stroke-linecap': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: c[2], 'stroke-width': 7.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: c[1], 'stroke-width': 5.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: c[3], 'stroke-width': 1.5, opacity: .55, transform: 'translate(-1 -1.4)', 'stroke-linecap': 'round' }, g);
    return g;
  };

  // ================= CARTEL DEL CÓDIGO DE COLORES =================
  LAB.codigoColoresOhm = function (p, o) {
    var x = o.x, y = o.y, w = o.w || 262, h = o.h || 332, g = el('g', {}, p);
    el('rect', { x: x, y: y, width: w, height: h, rx: 6, fill: '#fcfdfc', stroke: '#c7d0d6', filter: 'url(#ohHoja)' }, g);
    el('path', { d: 'M' + (x + w * .55) + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h * .35) + ' Z', fill: '#fff', opacity: .5 }, g);
    [[x + 12, y - 6, -8], [x + w - 46, y - 6, 7]].forEach(function (t) { el('rect', { x: t[0], y: t[1], width: 34, height: 13, fill: '#f2eccc', opacity: .85, transform: 'rotate(' + t[2] + ' ' + (t[0] + 17) + ' ' + (t[1] + 6) + ')' }, g); });
    txt(g, x + 14, y + 26, 'CÓDIGO DE COLORES', { 'font-size': 14, 'font-weight': 800, 'letter-spacing': .8, fill: '#14202b' });
    // resistencia de ejemplo
    LAB.resistenciaOhm(g, { x: x + w / 2, y: y + 50, k: 6, bandas: ['amarillo', 'violeta', 'rojo', 'oro'], patas: 4 });
    txt(g, x + w / 2, y + 80, '1.ª cifra · 2.ª cifra · multiplicador · tolerancia', { 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 600, fill: '#3a4855' });
    var filas = [['negro', 'negro', 0, '1'], ['marron', 'marrón', 1, '10'], ['rojo', 'rojo', 2, '100'], ['naranja', 'naranja', 3, '1 000'], ['amarillo', 'amarillo', 4, '10 000'],
      ['verde', 'verde', 5, '100 000'], ['azul', 'azul', 6, ''], ['violeta', 'violeta', 7, ''], ['gris', 'gris', 8, ''], ['blanco', 'blanco', 9, '']];
    var ty = y + 100, fh = 16;
    txt(g, x + 50, ty, 'color', { 'font-size': 11, fill: '#3a4855' }); txt(g, x + 140, ty, 'cifra', { 'font-size': 11, fill: '#3a4855', 'text-anchor': 'middle' }); txt(g, x + w - 14, ty, 'multiplica por', { 'font-size': 11, fill: '#3a4855', 'text-anchor': 'end' });
    filas.forEach(function (f, i) {
      var yy = ty + 6 + i * fh;
      if (i % 2) el('rect', { x: x + 8, y: yy, width: w - 16, height: fh, fill: '#eef2f4' }, g);
      el('rect', { x: x + 14, y: yy + 2.5, width: 28, height: fh - 5, rx: 2, fill: COL[f[0]], stroke: '#7b868e', 'stroke-width': .6 }, g);
      txt(g, x + 50, yy + 11.8, f[1], { 'font-size': 12.5, 'font-weight': 600, fill: '#14202b' });
      txt(g, x + 140, yy + 11.8, String(f[2]), { 'font-size': 12.5, 'font-weight': 800, fill: '#14202b', 'text-anchor': 'middle' });
      txt(g, x + w - 14, yy + 11.8, f[3], { 'font-size': 12.5, 'font-weight': 600, fill: '#14202b', 'text-anchor': 'end' });
    });
    var ty2 = ty + 8 + 10 * fh + 6;
    [['oro', 'oro', '± 5 %'], ['plata', 'plata', '± 10 %']].forEach(function (f, i) {
      var yy = ty2 + i * fh;
      el('rect', { x: x + 14, y: yy + 2.5, width: 28, height: fh - 5, rx: 2, fill: COL[f[0]], stroke: '#7b868e', 'stroke-width': .6 }, g);
      txt(g, x + 50, yy + 11.8, f[1] + ' (4.ª banda)', { 'font-size': 12.5, 'font-weight': 600, fill: '#14202b' });
      txt(g, x + w - 14, yy + 11.8, f[2], { 'font-size': 12.5, 'font-weight': 800, fill: '#14202b', 'text-anchor': 'end' });
    });
    el('line', { x1: x + 12, y1: y + h - 26, x2: x + w - 12, y2: y + h - 26, stroke: '#d5dce1' }, g);
    txt(g, x + 14, y + h - 9, 'amarillo violeta rojo oro: 4 700 Ω ± 5 %', { 'font-size': 11, 'font-weight': 600, fill: '#3a4855' });
    return g;
  };

  // ================= LISTÓN CON FICHAS DE RESISTENCIAS =================
  LAB.fichasOhm = function (p, o) {
    var x = o.x, y = o.y, fichas = o.fichas, paso = o.paso || 74, g = el('g', {}, p), w = (fichas.length - 1) * paso + 74;
    sombraMuro(g, rr(x - 8, y - 6, w + 16, 14, 3), .12);
    el('rect', { x: x - 8, y: y - 6, width: w + 16, height: 14, rx: 2.5, fill: 'url(#ohHaya)', stroke: '#8a5f2e', 'stroke-width': .8 }, g);
    el('line', { x1: x - 6, y1: y - 4.5, x2: x + w + 6, y2: y - 4.5, stroke: '#f3dcb6', 'stroke-width': 1, opacity: .8 }, g);
    [x - 1, x + w + 1].forEach(function (sx) { tornillo(g, sx, y + 1, 2.4); });
    fichas.forEach(function (f, i) {
      var fx = x + i * paso + 4, fw = 66, fh = 104, fy = y + 12;
      // pinza de madera
      el('rect', { x: fx + fw / 2 - 5, y: y - 2, width: 10, height: 22, rx: 1.5, fill: '#d8b582', stroke: '#8a5f2e', 'stroke-width': .6 }, g);
      el('line', { x1: fx + fw / 2, y1: y + 3, x2: fx + fw / 2, y2: y + 18, stroke: '#8a5f2e', 'stroke-width': .6 }, g);
      el('path', { d: 'M' + (fx + 2) + ' ' + (fy + 3) + ' h' + fw + ' v' + fh + ' h-' + fw + ' Z', fill: '#1d2c38', opacity: .12, filter: 'url(#ohBlur1)' }, g);
      el('rect', { x: fx, y: fy, width: fw, height: fh, rx: 2, fill: '#fbfbf6', stroke: '#cfd5d9', 'stroke-width': .8 }, g);
      el('rect', { x: fx + fw / 2 - 5, y: y - 2, width: 10, height: 18, rx: 1.5, fill: '#d8b582', stroke: '#8a5f2e', 'stroke-width': .6 }, g);
      txt(g, fx + fw / 2, fy + 42, f.rot, { 'text-anchor': 'middle', 'font-size': f.rot.length > 2 ? 22 : 26, 'font-weight': 800, fill: '#14202b' });
      txt(g, fx + fw / 2, fy + 96, '1/4 W', { 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 600, fill: '#53616d' });
      var ry = fy + 70;
      if (f.vacia) {
        el('rect', { x: fx + 12, y: ry - 5, width: fw - 24, height: 10, fill: '#efe9cf', opacity: .8 }, g);
        txt(g, fx + fw / 2, ry + 3.5, 'en uso', { 'text-anchor': 'middle', 'font-size': 10, 'font-style': 'italic', fill: '#8a7a3a' });
      } else {
        LAB.resistenciaOhm(g, { x: fx + fw / 2, y: ry, k: 1, bandas: f.bandas, patas: 11 });
        el('rect', { x: fx + 6, y: ry - 5, width: 9, height: 10, fill: '#efe9cf', opacity: .85 }, g);
        el('rect', { x: fx + fw - 15, y: ry - 5, width: 9, height: 10, fill: '#efe9cf', opacity: .85 }, g);
      }
    });
    return g;
  };

  // ================= FUSIBLE DE VIDRIO 5 × 20 mm =================
  // (x, y) = centro; k = escala (1 en el banco, 5 en la lupa)
  LAB.fusibleOhm = function (p, o) {
    var x = o.x, y = o.y, k = o.k || 1, g = el('g', {}, p);
    var L = 20 * 2 * k, D = 5 * 2 * k, cap = 4.5 * 2 * k;
    var x0 = x - L / 2, x1 = x + L / 2;
    // tubo de vidrio
    el('rect', { x: x0 + cap - 1, y: y - D / 2 + k * .4, width: L - 2 * cap + 2, height: D - k * .8, fill: '#eef4f7', opacity: .55 }, g);
    if (o.fundido) {
      // depósito negro del metal vaporizado en el vidrio
      el('ellipse', { cx: x + k * .8, cy: y, rx: L * .27, ry: D * .46, fill: '#2b2620', opacity: .6, filter: 'url(#ohBlur1)' }, g);
      el('ellipse', { cx: x + k * .4, cy: y + D * .05, rx: L * .15, ry: D * .42, fill: '#0f0c0a', opacity: .85, filter: 'url(#ohBlur1)' }, g);
      for (var q = 0; q < 9; q++) el('circle', { cx: f1(x - L * .22 + q * L * .055), cy: f1(y + (q % 3 - 1) * D * .22), r: Math.max(.6, .22 * k), fill: '#3d3428', opacity: .6 }, g);
      // hilo partido con gotitas en las puntas
      el('path', { d: 'M' + (x0 + cap) + ' ' + y + ' L' + f1(x - L * .09) + ' ' + f1(y + k * .4), stroke: '#9aa4ab', 'stroke-width': Math.max(.8, .25 * k), fill: 'none' }, g);
      el('path', { d: 'M' + f1(x + L * .08) + ' ' + f1(y - k * .5) + ' L' + (x1 - cap) + ' ' + y, stroke: '#9aa4ab', 'stroke-width': Math.max(.8, .25 * k), fill: 'none' }, g);
      el('circle', { cx: f1(x - L * .09), cy: f1(y + k * .4), r: Math.max(.9, .4 * k), fill: '#7f878e' }, g);
      el('circle', { cx: f1(x + L * .08), cy: f1(y - k * .5), r: Math.max(.9, .4 * k), fill: '#7f878e' }, g);
    } else {
      el('path', { d: 'M' + (x0 + cap) + ' ' + y + ' L' + (x1 - cap) + ' ' + y, stroke: '#9aa4ab', 'stroke-width': Math.max(.8, .25 * k) }, g);
    }
    el('rect', { x: x0 + cap - 1, y: y - D / 2 + k * .4, width: L - 2 * cap + 2, height: D - k * .8, fill: 'url(#ohVidrioF)' }, g);
    el('rect', { x: x0 + cap - 1, y: y - D / 2 + k * .4, width: L - 2 * cap + 2, height: D - k * .8, fill: 'none', stroke: '#7f96a5', 'stroke-width': Math.max(.5, .12 * k), opacity: .8 }, g);
    // casquillos niquelados
    [x0, x1 - cap].forEach(function (cx) {
      el('rect', { x: cx, y: y - D / 2, width: cap, height: D, rx: Math.max(.6, .3 * k), fill: 'url(#ohEstano)', stroke: '#5f6a72', 'stroke-width': Math.max(.4, .1 * k) }, g);
      el('rect', { x: cx + cap * .1, y: y - D / 2 + D * .12, width: cap * .8, height: D * .16, fill: '#fff', opacity: .55 }, g);
    });
    if (k > 2) txt(g, x1 - cap / 2, y + D * .12, 'F200mA', { 'text-anchor': 'middle', 'font-size': 2.2 * k * .5 + 4, 'font-weight': 700, fill: '#3b454c', transform: 'rotate(-90 ' + (x1 - cap / 2) + ' ' + y + ')', opacity: .0 }, g);
    return g;
  };
})();
