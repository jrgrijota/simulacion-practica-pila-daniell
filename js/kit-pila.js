/*
 * Pila Daniell · boceto (2026-12-13). Piezas nuevas con el lenguaje de la biblioteca:
 * 2 px = 1 mm, vista frontal, luz arriba a la izquierda. Se carga después de kit.js,
 * kit-valoracion.js, kit-val3.js y aparatos-ohm.js (polímetro, portarresistencias, clavijas).
 *
 *  K.defsPila(svg)                       degradados de metales, gel y partículas
 *  K.lamina(p, {metal, w, h, uso})       lámina de Zn, Cu o Ag lijada (origen: centro del borde inferior)
 *  K.cocodrilo(p, {color})               pinza de cocodrilo con funda (origen: canto superior de la lámina)
 *  K.puente(p, {a, h, etiqueta})         puente salino en U con gel de agar y KNO3 (origen: entre las dos bocas)
 *  K.cable(p, d, color, s)               cable de cocodrilo a banana (trazado en px del banco)
 *  K.particula(p, x, y, r, tipo, rot)    esfera de partícula (lupas y banco)
 *  K.lupaMetal(c, R, o)                  lo que no se ve en la superficie de una lámina
 *  K.cartelSerie(p, {x, y, W, bach})     cartel de la pared: serie de actividad / potenciales
 */
(function () {
  'use strict';
  var K = window.KIT, el = K.el, txt = K.txt, g = K.g;
  var TINTA = '#14202b';
  function rnd(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  function f(v) { return Math.round(v * 10) / 10; }

  var METAL = {
    Zn: { gr: 'pZn', borde: '#4e575e', esf: 'pEsfZn' },
    Cu: { gr: 'pCu', borde: '#6b2f17', esf: 'pEsfCu' },
    Ag: { gr: 'pAg', borde: '#6c7378', esf: 'pEsfAg' }
  };
  // tipo de partícula: [degradado, radio por defecto en la lupa, texto, color del texto]
  var PART = {
    Zn: ['pEsfZn', 15], Cu: ['pEsfCu', 15], Ag: ['pEsfAg', 15],
    Zn2: ['pEsfZn2', 10, 'Zn²⁺', '#1d2a33'], Cu2: ['pEsfCu2', 10, 'Cu²⁺', '#0b2a55'], Ag1: ['pEsfAg2', 12, 'Ag⁺', '#1d2a33'],
    K: ['pEsfK', 13, 'K⁺', '#3a1670'], NO3: ['pEsfNO3', 13, 'NO₃⁻', '#0f4a2a'], SO4: ['pEsfSO4', 14, 'SO₄²⁻', '#5a3500'],
    e: ['pEsfE', 5]
  };

  K.defsPila = function (svg) {
    var d = svg.querySelector('defs') || el('defs', {}, svg);
    function lin(id, horiz, stops) {
      var gr = el('linearGradient', horiz ? { id: id, x1: 0, y1: 0, x2: 1, y2: 0 } : { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, d);
      stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, gr); });
    }
    function rad(id, c0, c1, c2) {
      var gr = el('radialGradient', { id: id, cx: .36, cy: .32, r: .74, fx: .3, fy: .26 }, d);
      el('stop', { offset: 0, 'stop-color': c0 }, gr); el('stop', { offset: .55, 'stop-color': c1 }, gr); el('stop', { offset: 1, 'stop-color': c2 }, gr);
    }
    // metales lijados: bandas verticales de luz (lámina algo curvada) y canto oscuro
    lin('pZn', true, [[0, '#636c73'], [.1, '#9aa3aa'], [.3, '#cfd5d9'], [.42, '#dfe4e7'], [.6, '#b6bec4'], [.84, '#8e979e'], [1, '#5c656c']]);
    lin('pCu', true, [[0, '#7d3a1f'], [.1, '#b96846'], [.3, '#eba783'], [.42, '#f7c3a2'], [.6, '#d78d65'], [.84, '#a9583a'], [1, '#73341b']]);
    lin('pAg', true, [[0, '#868d92'], [.1, '#c3c9cc'], [.3, '#f2f4f5'], [.42, '#ffffff'], [.6, '#dadee0'], [.84, '#aab1b5'], [1, '#7f868b']]);
    lin('pBrillo', false, [[0, '#fff', .4], [.18, '#fff', 0], [.8, '#000', 0], [1, '#000', .14]]);
    // cromado de las mandíbulas y fundas de PVC
    lin('pCromo', true, [[0, '#59626a'], [.22, '#c9d0d4'], [.4, '#ffffff'], [.6, '#c2c9ce'], [.85, '#6e777e'], [1, '#434a50']]);
    lin('pFundaR', true, [[0, '#6c120c'], [.18, '#b8291f'], [.4, '#ec5a4c'], [.55, '#d83a2e'], [.85, '#9a1d14'], [1, '#560d08']]);
    lin('pFundaN', true, [[0, '#030404'], [.2, '#1f2429'], [.42, '#4a525a'], [.58, '#2b3137'], [.85, '#121518'], [1, '#020303']]);
    lin('pFundaA', true, [[0, '#0d2550'], [.2, '#1f4f99'], [.42, '#5d8fda'], [.58, '#2d62b3'], [.85, '#163b78'], [1, '#0a1d40']]);
    // gel del puente: agar con KNO3, blanco lechoso algo translúcido
    lin('pGel', true, [[0, '#cfd5cf'], [.25, '#f3f2ea'], [.5, '#fbfaf4'], [.8, '#e7e6dc'], [1, '#c5cbc4']]);
    // partículas
    rad('pEsfZn', '#f1f4f6', '#a8b1b8', '#5d666d');
    rad('pEsfCu', '#ffd9c0', '#d9845a', '#7c3517');
    rad('pEsfAg', '#ffffff', '#cfd4d7', '#80878c');
    rad('pEsfZn2', '#ffffff', '#c9d4dc', '#7d8c97');
    rad('pEsfCu2', '#dcefff', '#3f8fe0', '#123f86');
    rad('pEsfAg2', '#ffffff', '#dde2e5', '#8d969c');
    rad('pEsfK', '#efe2ff', '#9b6bdc', '#4a2189');
    rad('pEsfNO3', '#dcf7e6', '#43b373', '#16613a');
    rad('pEsfSO4', '#fff0c8', '#f0b13a', '#9a5a00');
    rad('pEsfE', '#fffbe0', '#ffd21f', '#c48a00');
    d.insertAdjacentHTML('beforeend',
      '<filter id="pAlga" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.6 1.1"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      '<filter id="pGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.2"/></filter>');
    return d;
  };

  // ───────────── Lámina de metal lijada: 25 × 110 mm, 0,5 mm de grosor ─────────────
  K.lamina = function (p, o) {
    var gg = g(p), w = o.w || 50, h = o.h || 220, x0 = -w / 2, M = METAL[o.metal], R = rnd(o.semilla || 11);
    el('rect', { x: x0, y: -h, width: w, height: h, rx: 1, fill: 'url(#' + M.gr + ')' }, gg);
    // rayas del papel de lija (casi horizontales, en dos pasadas cruzadas)
    for (var i = 0; i < 120; i++) {
      var y = -h + 3 + R() * (h - 6), x1 = x0 + R() * w * .7, L = 5 + R() * w * .55, dy = (R() - .5) * (i % 2 ? 4 : 2);
      el('line', { x1: f(x1), y1: f(y), x2: f(Math.min(x0 + w - .5, x1 + L)), y2: f(y + dy), stroke: R() < .55 ? '#fff' : '#000', 'stroke-width': .45 + R() * .4, opacity: f(.06 + R() * .16) }, gg);
    }
    if (o.metal === 'Zn') {   // cinc: grano cristalino apagado
      for (i = 0; i < 26; i++) el('path', { d: 'M' + f(x0 + R() * w) + ' ' + f(-h + R() * h) + ' l' + f(3 + R() * 6) + ' ' + f(-2 + R() * 4) + ' l' + f(-1 + R() * 3) + ' ' + f(3 + R() * 4) + ' z', fill: R() < .5 ? '#fff' : '#3d454b', opacity: .07 }, gg);
    }
    if (o.uso && o.metal === 'Zn') {   // tras un rato funcionando: cinc atacado, gris mate bajo el líquido
      el('rect', { x: x0, y: -o.uso, width: w, height: o.uso, fill: '#59626a', opacity: .28 }, gg);
    }
    if (o.uso && o.metal === 'Cu') {   // cobre nuevo depositado: rosa salmón mate
      el('rect', { x: x0, y: -o.uso, width: w, height: o.uso, fill: '#c46a48', opacity: .25 }, gg);
    }
    el('rect', { x: x0, y: -h, width: w, height: h, rx: 1, fill: 'url(#pBrillo)' }, gg);
    el('line', { x1: x0 + .7, y1: -h + 1, x2: x0 + .7, y2: -1, stroke: '#fff', 'stroke-width': 1.1, opacity: .6 }, gg);
    el('line', { x1: x0 + w - .6, y1: -h + 1, x2: x0 + w - .6, y2: -1, stroke: '#000', 'stroke-width': 1, opacity: .3 }, gg);
    el('rect', { x: x0 + .5, y: -h, width: w - 1, height: 1.6, fill: '#fff', opacity: .55 }, gg);
    el('rect', { x: x0, y: -h, width: w, height: h, rx: 1, fill: 'none', stroke: M.borde, 'stroke-width': .8 }, gg);
    // símbolo grabado con punzón en la esquina (lo hace el técnico para no confundirlas)
    txt(gg, x0 + w / 2, -h + 20, o.metal, { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#000', opacity: .22, 'letter-spacing': .5 });
    txt(gg, x0 + w / 2 + .6, -h + 20.8, o.metal, { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#fff', opacity: .25, 'letter-spacing': .5 });
    return gg;
  };

  // ───────────── Pinza de cocodrilo de 50 mm con funda de PVC ─────────────
  // Origen: canto superior de la lámina. Mandíbulas abajo (muerden 10 mm de lámina), cable arriba en (0, -104).
  K.cocodrilo = function (p, o) {
    var gg = g(p), fun = { rojo: 'pFundaR', negro: 'pFundaN', azul: 'pFundaA' }[o.color || 'rojo'];
    var osc = { rojo: '#4a0905', negro: '#000', azul: '#081833' }[o.color || 'rojo'];
    // mandíbula trasera (asoma por el lado)
    el('path', { d: 'M-9 22 L-12.5 -34 L-6 -36 L-4 20 Z', fill: '#7d868c', stroke: '#3c4349', 'stroke-width': .6 }, gg);
    // mandíbula delantera, cromada, ahusada, con dientes
    var dj = 'M-8 21 L-10.5 -6 Q-12 -30 -11 -40 L11 -40 Q12 -30 10.5 -6 L8 21 ';
    var dientes = ''; for (var i = 0; i < 6; i++) dientes += 'L' + f(8 - (i + .5) * 16 / 6) + ' ' + (i % 2 ? 21 : 25.5) + ' ';
    el('path', { d: dj + dientes + 'L-8 21 Z', fill: 'url(#pCromo)', stroke: '#3c4349', 'stroke-width': .7, 'stroke-linejoin': 'round' }, gg);
    el('path', { d: 'M-3 18 L-4.6 -36', stroke: '#fff', 'stroke-width': 1.6, opacity: .7 }, gg);
    // estampado de la mandíbula y remache
    el('path', { d: 'M-7 4 Q0 1.5 7 4', fill: 'none', stroke: '#4b545a', 'stroke-width': .7, opacity: .7 }, gg);
    el('circle', { cx: 0, cy: -24, r: 3.6, fill: 'url(#pCromo)', stroke: '#3c4349', 'stroke-width': .7 }, gg);
    el('circle', { cx: -1, cy: -25, r: 1.1, fill: '#fff', opacity: .8 }, gg);
    // muelle asomando entre mandíbula y funda
    for (i = 0; i < 4; i++) el('path', { d: 'M-9 ' + (-33 - i * 2.2) + ' q9 -2.6 18 0', fill: 'none', stroke: '#2c3237', 'stroke-width': 1.1 }, gg);
    // funda de PVC con estrías y labio
    var df = 'M-14 -38 Q-15 -44 -12.5 -50 L-10 -96 Q-10 -103 -5 -104 L5 -104 Q10 -103 10 -96 L12.5 -50 Q15 -44 14 -38 Z';
    el('path', { d: df, fill: 'url(#' + fun + ')', stroke: osc, 'stroke-width': .8 }, gg);
    for (i = 0; i < 9; i++) { var yy = -56 - i * 4.6; el('path', { d: 'M' + f(-11.4 + i * .17) + ' ' + yy + ' Q0 ' + (yy + 1.6) + ' ' + f(11.4 - i * .17) + ' ' + yy, fill: 'none', stroke: osc, 'stroke-width': .7, opacity: .45 }, gg); }
    el('path', { d: 'M-14 -38 Q0 -35 14 -38', fill: 'none', stroke: osc, 'stroke-width': 1, opacity: .5 }, gg);
    el('path', { d: 'M-6 -50 L-5 -98', stroke: '#fff', 'stroke-width': 2, opacity: .28, 'stroke-linecap': 'round' }, gg);
    return gg;
  };

  // ───────────── Cable (estilo del cable de seguridad de Ohm, 3 mm) en px del banco ─────────────
  var COLC = { rojo: ['#c62f26', '#7d1710', '#ff9a8c'], negro: ['#2a3036', '#060708', '#8b949b'], azul: ['#2a66b8', '#102f5c', '#9cc0f2'] };
  K.cable = function (p, d, color, s) {
    var c = COLC[color || 'rojo'], gg = g(p), k = s || .8;
    el('path', { d: d, fill: 'none', stroke: '#16202a', 'stroke-width': 7 * k, opacity: .16, transform: 'translate(2 3)', filter: 'url(#wB2)', 'stroke-linecap': 'round' }, gg);
    el('path', { d: d, fill: 'none', stroke: c[1], 'stroke-width': 7.4 * k, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gg);
    el('path', { d: d, fill: 'none', stroke: c[0], 'stroke-width': 5.6 * k, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gg);
    var lp = el('path', { d: d, fill: 'none', stroke: c[2], 'stroke-width': 1.4 * k, opacity: .55, transform: 'translate(-.8 -1.1)', 'stroke-linecap': 'round' }, gg);
    gg.trazo = lp;
    return gg;
  };

  // ───────────── Puente salino en U: tubo de 10 mm con gel de agar y KNO3, tapones de algodón ─────────────
  // a: media separación de las patas (unidades de 2 px/mm); h: alto desde las bocas al exterior de la curva.
  K.puente = function (p, o) {
    var gg = g(p), a = o.a || 50, h = o.h || 220, r = 24, yc = -h + 10 + r;
    var d = 'M' + (-a) + ' 0 V' + yc + ' A' + r + ' ' + r + ' 0 0 1 ' + (-a + r) + ' ' + (yc - r) + ' H' + (a - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + a + ' ' + yc + ' V0';
    el('path', { d: d, fill: 'none', stroke: '#3f596a', 'stroke-width': 20.5, opacity: .55, 'stroke-linejoin': 'round' }, gg);
    el('path', { d: d, fill: 'none', stroke: '#e9f1f5', 'stroke-width': 18.6, opacity: .9, 'stroke-linejoin': 'round' }, gg);
    // gel: deja 1,5 mm de vidrio a cada lado
    var dg = 'M' + (-a) + ' -16 V' + yc + ' A' + r + ' ' + r + ' 0 0 1 ' + (-a + r) + ' ' + (yc - r) + ' H' + (a - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + a + ' ' + yc + ' V-16';
    el('path', { d: dg, fill: 'none', stroke: '#c9cfc8', 'stroke-width': 13.2, 'stroke-linejoin': 'round' }, gg);
    el('path', { d: dg, fill: 'none', stroke: '#f4f3eb', 'stroke-width': 11, 'stroke-linejoin': 'round' }, gg);
    el('path', { d: dg, fill: 'none', stroke: '#fffef9', 'stroke-width': 4, opacity: .9, transform: 'translate(-1.5 -1.2)', 'stroke-linejoin': 'round' }, gg);
    // burbujitas atrapadas en el gel
    [[-a + 1, yc + 40, 1.6], [a - 2, yc + 70, 1.2], [-a + 30, yc - r + 1, 1.3], [a + 1, -40, 1.4]].forEach(function (b) { el('circle', { cx: b[0], cy: b[1], r: b[2], fill: '#fff', stroke: '#b8c2c8', 'stroke-width': .5 }, gg); });
    // tapones de algodón en las bocas
    [-a, a].forEach(function (x) {
      el('rect', { x: x - 6.5, y: -17, width: 13, height: 17, rx: 2, fill: '#fbfbf9' }, gg);
      var t = g(gg, { filter: 'url(#pAlga)' }); el('rect', { x: x - 6.5, y: -17, width: 13, height: 17, fill: '#e6e6e0' }, t);
      el('path', { d: 'M' + (x - 6) + ' 0 Q' + (x - 4) + ' 6 ' + x + ' 4.5 Q' + (x + 5) + ' 6.5 ' + (x + 6) + ' 0 Z', fill: '#f7f7f4', stroke: '#d4d6d2', 'stroke-width': .6 }, gg);
      el('ellipse', { cx: x, cy: 0, rx: 9.8, ry: 2.4, fill: 'none', stroke: '#3f596a', 'stroke-width': 1, opacity: .7 }, gg);
    });
    // reflejos del vidrio
    var dr = 'M' + (-a - 5.5) + ' -6 V' + yc + ' A' + (r + 5.5) + ' ' + (r + 5.5) + ' 0 0 1 ' + (-a + r) + ' ' + (yc - r - 5.5) + ' H' + (a - r);
    el('path', { d: dr, fill: 'none', stroke: '#fff', 'stroke-width': 1.8, opacity: .95, 'stroke-linecap': 'round' }, gg);
    el('path', { d: 'M' + (a + 6.5) + ' ' + yc + ' V-8', fill: 'none', stroke: '#2e4656', 'stroke-width': 1, opacity: .5 }, gg);
    // etiqueta de cinta en la curva
    if (o.etiqueta !== false) {
      var e = g(gg, { transform: 'rotate(-2 0 ' + (yc - r) + ')' });
      el('rect', { x: -30, y: yc - r - 10, width: 60, height: 20, rx: 1.5, fill: 'url(#vCinta)', stroke: '#cbbd8c', 'stroke-width': .7 }, e);
      txt(e, 0, yc - r + 5.5, o.etiqueta || 'KNO₃', { 'font-size': 14, 'text-anchor': 'middle', fill: '#1b2a6b', 'font-family': 'Segoe Print, Bradley Hand, Comic Sans MS, cursive' });
    }
    gg.trazo = d; gg.yc = yc; gg.r = r;
    return gg;
  };

  // ───────────── Partícula ─────────────
  K.particula = function (p, x, y, r, tipo, o) {
    o = o || {}; var P = PART[tipo], gg = g(p);
    r = r || P[1];
    if (o.hueco) { el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: '#6a747b', 'stroke-width': 1.3, 'stroke-dasharray': '3 3' }, gg); return gg; }
    el('circle', { cx: x + r * .12, cy: y + r * .16, r: r, fill: '#0e1a24', opacity: .18 }, gg);
    el('circle', { cx: x, cy: y, r: r, fill: 'url(#' + P[0] + ')', stroke: 'rgba(0,0,0,.25)', 'stroke-width': .6 }, gg);
    if (o.signo) txt(gg, x, y + r * .42, o.signo, { 'text-anchor': 'middle', 'font-size': r * 1.35, 'font-weight': 800, fill: P[3] || '#3a2a00' });
    if (o.rotulo) {
      var lx = x + (o.lado === 'izq' ? -r - 5 : r + 5);
      var t = txt(gg, lx, y + 5.5, P[2], { 'text-anchor': o.lado === 'izq' ? 'end' : 'start', 'font-size': 16, 'font-weight': 750, fill: P[3], stroke: '#fff', 'stroke-width': 3.5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' });
    }
    return gg;
  };
  function flecha(p, x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = 8;
    el('line', { x1: x1, y1: y1, x2: f(x2 - Math.cos(a) * 4), y2: f(y2 - Math.sin(a) * 4), stroke: col, 'stroke-width': w || 2.2, 'stroke-linecap': 'round' }, p);
    el('path', { d: 'M' + x2 + ' ' + y2 + ' L' + f(x2 - L * Math.cos(a - .45)) + ' ' + f(y2 - L * Math.sin(a - .45)) + ' L' + f(x2 - L * Math.cos(a + .45)) + ' ' + f(y2 - L * Math.sin(a + .45)) + ' Z', fill: col }, p);
  }
  K.flecha = flecha;

  // ───────────── Lupa de partículas en la superficie de una lámina ─────────────
  // o.metal 'Zn' (oxidación: sale Zn2+) o 'Cu' (reducción: llega Cu2+); o.lado: dónde está el metal ('izq'/'der').
  K.lupaMetal = function (c, R, o) {
    var izq = o.lado === 'izq', s = izq ? 1 : -1, xs = 0, ra = 15, dy = ra * 1.732, j, i;
    el('rect', { x: -R, y: -R, width: 2 * R, height: 2 * R, fill: o.metal === 'Cu' ? '#d6e7f6' : '#edf3f6' }, c);
    // red de átomos del metal (empaquetamiento compacto); la superficie queda en xs
    var hueco = null;
    for (j = -5; j <= 5; j++) {
      var y = j * dy, off = (Math.abs(j) % 2) * ra;
      for (i = 0; i < 8; i++) {
        var x = xs - s * (ra + off + i * 2 * ra);
        if (Math.hypot(x, y) > R + ra) continue;
        if (o.metal === 'Zn' && j === 0 && i === 0) { hueco = [x, y]; K.particula(c, x, y, ra, 'Zn', { hueco: true }); continue; }
        K.particula(c, x, y, ra, o.metal);
      }
    }
    var lab = function (x, y, t, col, anc) { txt(c, x, y, t, { 'text-anchor': anc || 'middle', 'font-size': 16, 'font-weight': 800, fill: col, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }); };
    if (o.metal === 'Zn') {
      // un Zn2+ acaba de salir de la red; sus dos electrones se quedan en el metal y suben hacia el hilo
      var zx = hueco[0] + s * 54;
      flecha(c, hueco[0] + s * 17, 0, zx - s * 14, 0, '#5d6b75', 2.2);
      K.particula(c, zx, 0, 10, 'Zn2'); lab(zx + s * 2, -16, 'Zn²⁺', '#1d2a33');
      K.particula(c, hueco[0] - s * 14, 13, 6, 'e', { signo: '−' });
      K.particula(c, hueco[0] - s * 30, -8, 6, 'e', { signo: '−' });
      flecha(c, hueco[0] - s * 33, -22, hueco[0] - s * 33, -44, '#a26d00', 2.6);
      lab(hueco[0] - s * 26, -56, 'e⁻ al hilo', '#7a5200');
      K.particula(c, xs + s * 70, 64, 10, 'Zn2'); K.particula(c, xs + s * 40, -70, 10, 'Zn2');
      K.particula(c, xs + s * 74, -38, 13, 'NO3'); lab(xs + s * 74, -58, 'NO₃⁻', '#0f4a2a');
      K.particula(c, xs + s * 40, 52, 14, 'SO4'); lab(xs + s * 40, 88, 'SO₄²⁻', '#5a3500');
    } else {
      // un Cu2+ llega a la superficie y toma dos electrones que vienen del hilo
      var cy = dy, cx = xs - s * (ra + 1) + 0;   // hueco de la fila impar, pegado a la superficie
      cx = xs - s * 5;
      flecha(c, cx + s * 50, cy + 34, cx + s * 14, cy + 9, '#2d6fbf', 2.2);
      K.particula(c, cx, cy, 10, 'Cu2'); lab(cx + s * 4, cy - 16, 'Cu²⁺', '#0b2a55');
      K.particula(c, cx - s * 26, cy - 22, 6, 'e', { signo: '−' });
      K.particula(c, cx - s * 46, cy - 40, 6, 'e', { signo: '−' });
      flecha(c, cx - s * 46, -56, cx - s * 48, cy - 50, '#a26d00', 2.6);
      lab(cx - s * 40, -68, 'e⁻ del hilo', '#7a5200');
      K.particula(c, xs + s * 26, -58, 10, 'Cu2'); K.particula(c, xs + s * 84, 26, 10, 'Cu2'); K.particula(c, xs + s * 12, -94, 10, 'Cu2');
      K.particula(c, xs + s * 68, -30, 13, 'K'); lab(xs + s * 68, -2, 'K⁺', '#3a1670');
      K.particula(c, xs + s * 62, 72, 14, 'SO4'); lab(xs + s * 40, 78, 'SO₄²⁻', '#5a3500', 'start');
    }
    el('line', { x1: xs, y1: -R, x2: xs, y2: R, stroke: '#000', 'stroke-width': .6, opacity: .12 }, c);
    return c;
  };

  // ───────────── Cartel de la pared: serie de actividad (ESO) o potenciales de reducción (Bach) ─────────────
  K.cartelSerie = function (p, o) {
    var gg = g(p, { transform: 'translate(' + o.x + ',' + o.y + ')' }), W = o.W || 250, bach = !!o.bach;
    var filas = [['Mg', 'Mg²⁺/Mg', '−2,37'], ['Zn', 'Zn²⁺/Zn', '−0,76'], ['Fe', 'Fe²⁺/Fe', '−0,44'], ['Pb', 'Pb²⁺/Pb', '−0,13'], ['H₂', '2H⁺/H₂', '0,00'], ['Cu', 'Cu²⁺/Cu', '+0,34'], ['Ag', 'Ag⁺/Ag', '+0,80'], ['Au', 'Au³⁺/Au', '+1,50']];
    if (!bach) filas = filas.filter(function (x) { return x[0] !== 'H₂'; });
    var H = 64 + filas.length * 24 + 12, dest = o.destacar || ['Zn', 'Cu'];
    el('rect', { x: 5, y: 7, width: W, height: H, rx: 3, fill: '#1d2a35', opacity: .16, filter: 'url(#kS3)' }, gg);
    el('rect', { x: 0, y: 0, width: W, height: H, rx: 3, fill: '#fdfdfb', stroke: '#c8d0d6', 'stroke-width': 1 }, gg);
    el('path', { d: 'M' + (W * .55) + ' 0 L' + (W * .72) + ' 0 L' + (W * .3) + ' ' + H + ' L' + (W * .13) + ' ' + H + ' Z', fill: '#fff', opacity: .35 }, gg);
    [[16, -6], [W - 60, -6]].forEach(function (c) { el('rect', { x: c[0], y: c[1], width: 44, height: 14, fill: 'url(#vCinta)', opacity: .9, transform: 'rotate(' + (c[0] < 50 ? -4 : 3) + ' ' + (c[0] + 22) + ' 1)' }, gg); });
    txt(gg, 14, 28, bach ? 'POTENCIALES DE REDUCCIÓN' : 'SERIE DE ACTIVIDAD', { 'font-size': 15, 'font-weight': 800, 'letter-spacing': 1.1 });
    txt(gg, 14, 48, bach ? 'E° a 25 °C, en voltios' : 'de los metales', { 'font-size': 15, fill: '#4a5863' });
    var y0 = 64;
    // flecha lateral: cuanto más arriba, más fácil cede electrones
    el('line', { x1: 22, y1: y0 + filas.length * 24 - 6, x2: 22, y2: y0 + 6, stroke: '#005a80', 'stroke-width': 2.4 }, gg);
    el('path', { d: 'M22 ' + (y0) + ' l-6 11 h12 z', fill: '#005a80' }, gg);
    var tl = txt(gg, 0, 0, 'cede e⁻ con más facilidad', { 'font-size': 12.5, 'font-weight': 700, fill: '#005a80', transform: 'translate(38 ' + (y0 + filas.length * 24 - 4) + ') rotate(-90)' });
    tl.setAttribute('x', 0); tl.setAttribute('y', 0);
    filas.forEach(function (fi, k) {
      var y = y0 + k * 24, hi = dest.indexOf(fi[0]) >= 0;
      if (hi) el('rect', { x: 46, y: y + 1, width: W - 56, height: 22, rx: 3, fill: '#e4f1f7' }, gg);
      txt(gg, 56, y + 18, bach ? fi[1] : fi[0], { 'font-size': 15.5, 'font-weight': hi ? 800 : 500 });
      if (bach) txt(gg, W - 14, y + 18, fi[2], { 'font-size': 15.5, 'font-weight': hi ? 800 : 500, 'text-anchor': 'end' });
    });
    return gg;
  };
})();
