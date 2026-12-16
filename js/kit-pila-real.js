/*
 * Pila Daniell · boceto v2 «ultrarrealista» (2026-12-13). Se carga después de kit-pila.js.
 * Toda la escena pasa a verse ligeramente desde arriba (los círculos se ven como elipses de
 * achatamiento E = 0,22), con una sola proyección: verticales sin cambio, fondo hacia arriba.
 *
 *  K.banco3(svg)                      encimera vista desde arriba (pared en y = 588, canto en 668)
 *  K.vaso3(p, {V, color, op, dentro}) vaso de 250 mL: bocas y fondo elípticos, líquido con superficie,
 *                                     lo sumergido refractado, reflejos de ventana, graduación curva
 *  K.frascoR(p, {formula, nombre, conc, liquido, op, ghs}) frasco de 100 mL con etiqueta impresa
 *  K.sombra3(p, x, y, rx, o)          sombra de contacto elíptica (+ mancha de luz coloreada)
 *  K.mano(p, x, y, texto, tam, o)     rotulador sobre el vidrio (Caveat), con subíndices
 */
(function () {
  'use strict';
  var K = window.KIT, el = K.el, txt = K.txt, g = K.g, nv = 0;
  var E = K.E3 = .22, YW = 588, YF = 668;
  K.YB3 = 630;
  function f(v) { return Math.round(v * 10) / 10; }
  function lin(d, id, x1, y1, x2, y2, stops, user) {
    var a = { id: id, x1: x1, y1: y1, x2: x2, y2: y2 }; if (user) a.gradientUnits = 'userSpaceOnUse';
    var gr = el('linearGradient', a, d);
    stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, gr); });
    return gr;
  }
  // arco de elipse entre dos extremos horizontales: frente (por abajo) o fondo (por arriba)
  function arco(x1, x2, y, rx, ry, frente) { return 'A' + rx + ' ' + f(ry) + ' 0 0 ' + ((x2 > x1) === !frente ? 1 : 0) + ' ' + x2 + ' ' + y; }

  var _defs = K.defsPila;
  K.defsPila = function (svg) {
    var d = _defs(svg);
    d.insertAdjacentHTML('beforeend',
      // metal cepillado: vetas horizontales de la lija
      '<filter id="pCepillo" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".015 .9" numOctaves="3" seed="7"/><feColorMatrix values="1.4 0 0 0 -.2  1.4 0 0 0 -.2  1.4 0 0 0 -.2  0 0 0 0 .3"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      // deslustre irregular del metal
      '<filter id="pMancha" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035 .02" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -.62"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      '<filter id="pB1" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="1"/></filter>' +
      '<filter id="pB3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>' +
      '<filter id="pB10" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="9"/></filter>');
    lin(d, 'pEnc', 0, 0, 0, 1, [[0, '#9eaab4'], [.1, '#b4bec7'], [.55, '#bfc8cf'], [1, '#b2bcc5']]);
    lin(d, 'pCanto', 0, 0, 0, 1, [[0, '#fbfcfd'], [.35, '#d3dae0'], [1, '#98a3ad']]);
    lin(d, 'pFalda', 0, 0, 0, 1, [[0, '#5d6872'], [1, '#7a858f']]);
    lin(d, 'pVidrioC', 0, 0, 1, 0, [[0, '#4d6a80', .34], [.035, '#fff', .5], [.09, '#fff', .08], [.2, '#fff', 0], [.7, '#fff', 0], [.84, '#fff', .2], [.93, '#9db4c4', .14], [1, '#46647a', .36]]);
    lin(d, 'pSup', 0, 0, 0, 1, [[0, '#fff', .62], [.5, '#fff', .2], [1, '#fff', .05]]);
    lin(d, 'pTapa', 0, 0, 1, 0, [[0, '#0d2a63'], [.12, '#1d4aa3'], [.34, '#4d82dd'], [.5, '#2a5fc0'], [.85, '#143a86'], [1, '#0a2151']]);
    lin(d, 'pEtiq', 0, 0, 1, 0, [[0, '#b9c0c4'], [.08, '#f1f2f0'], [.3, '#ffffff'], [.75, '#f4f5f3'], [.94, '#d6dbdd'], [1, '#aab2b7']]);
    return d;
  };

  // ───────────── Encimera vista desde arriba ─────────────
  K.banco3 = function (svg) {
    var gg = g(svg);
    el('rect', { x: 0, y: YW, width: 946, height: 110, fill: '#b2bcc5' }, gg);
    el('rect', { x: 0, y: YW, width: 946, height: YF - YW, fill: 'url(#pEnc)' }, gg);
    // junta de silicona con la pared y sombra de la pared sobre la encimera
    el('rect', { x: 0, y: YW - 2.5, width: 946, height: 4, fill: '#fbfcfc' }, gg);
    el('line', { x1: 0, y1: YW - 2.5, x2: 946, y2: YW - 2.5, stroke: '#9aa6af', 'stroke-width': .8, opacity: .7 }, gg);
    el('line', { x1: 0, y1: YW + 1.6, x2: 946, y2: YW + 1.6, stroke: '#87939c', 'stroke-width': .8, opacity: .45 }, gg);
    // reflejo difuso de las juntas del alicatado en la resina pulida
    for (var jx = 143; jx < 946; jx += 300) el('line', { x1: jx, y1: YW + 3, x2: jx + 6, y2: YW + 30, stroke: '#aab4bc', 'stroke-width': 2, opacity: .18, filter: 'url(#pB1)' }, gg);
    // canto redondeado y faldón
    el('rect', { x: 0, y: YF, width: 946, height: 11, fill: 'url(#pCanto)' }, gg);
    el('line', { x1: 0, y1: YF + .6, x2: 946, y2: YF + .6, stroke: '#fff', 'stroke-width': 1.2 }, gg);
    el('rect', { x: 0, y: YF + 11, width: 946, height: 20, fill: 'url(#pFalda)' }, gg);
    return gg;
  };

  K.sombra3 = function (p, x, y, rx, o) {
    o = o || {}; var gg = g(p);
    el('ellipse', { cx: x + rx * .22, cy: y + 3, rx: rx * 1.18, ry: rx * E * 1.25, fill: '#22313d', opacity: o.op || .2, filter: 'url(#pB10)' }, gg);
    el('ellipse', { cx: x + 2, cy: y + 1, rx: rx * 1.01, ry: rx * E * 1.04, fill: '#16222c', opacity: .32, filter: 'url(#pB3)' }, gg);
    if (o.luz) el('ellipse', { cx: x + rx * .5, cy: y + rx * E * .9, rx: rx * .62, ry: rx * E * .5, fill: o.luz, opacity: .3, filter: 'url(#pB3)' }, gg);
    return gg;
  };

  // rotulador azul sobre el vidrio; los números tras una letra se escriben como subíndices
  K.mano = function (p, x, y, texto, tam, o) {
    var t = el('text', Object.assign({ x: x, y: y, 'text-anchor': 'middle', 'font-family': 'Caveat, Segoe Print, Bradley Hand, cursive', 'font-weight': 600, 'font-size': tam, fill: '#16307a', opacity: .88 }, o || {}), p);
    var partes = texto.split(/([A-Za-z\)])(\d)/), i = 0, baja = false;
    texto.replace(/([A-Za-z\)])(\d)|([^])/g, function (m, l, n, c) {
      if (l) { el('tspan', baja ? { dy: -tam * .22, 'font-size': tam } : {}, t).textContent = l; el('tspan', { dy: tam * .22, 'font-size': tam * .68 }, t).textContent = n; baja = true; }
      else { var a = {}; if (baja) { a.dy = -tam * .22; a['font-size'] = tam; baja = false; } el('tspan', a, t).textContent = c; }
      return m;
    });
    return t;
  };

  // ───────────── Vaso de precipitados de 250 mL, forma baja (Ø 70 × 95 mm) ─────────────
  // Origen: centro del fondo exterior. o.dentro(gObj): dibuja lo que hay dentro (láminas, patas del puente)
  // en coordenadas del vaso; se muestra tal cual sobre el líquido y refractado y teñido bajo él.
  K.vaso3 = function (p, o) {
    var id = 'v3' + (++nv), gg = g(p), R = 70, ry = R * E, H = 190, ri = R - 3.2, ryi = ri * E;
    var mm = 1000 / (Math.PI * 33.4 * 33.4), yl = -6 - 2 * o.V * mm, c = o.color || '#dce8ef', a = o.op == null ? .2 : o.op;
    var d = el('defs', {}, gg);
    lin(d, id + 'L', -R, 0, R, 0, [[0, c, a * .8], [.07, c, Math.min(1, a * 1.25)], [.5, c, a], [.93, c, Math.min(1, a * 1.25)], [1, c, a * .8]], true);
    var cuerpoLiq = 'M' + (-ri) + ' ' + f(yl) + ' V-6 ' + arco(-ri, ri, -6, ri, ryi, true) + ' V' + f(yl) + ' ' + arco(ri, -ri, f(yl), ri, ryi, true) + ' Z';
    var todoLiq = 'M' + (-ri) + ' ' + f(yl) + ' V-6 ' + arco(-ri, ri, -6, ri, ryi, true) + ' V' + f(yl) + ' ' + arco(ri, -ri, f(yl), ri, ryi, false) + ' Z';
    // pared trasera y fondo
    el('path', { d: 'M' + (-R) + ' ' + (-H) + ' V0 ' + arco(-R, R, 0, R, ry, true) + ' V' + (-H) + ' ' + arco(R, -R, -H, R, ry, false) + ' Z', fill: '#f2f7fa', opacity: .34 }, gg);
    el('path', { d: 'M' + (-R) + ' 0 ' + arco(-R, R, 0, R, ry, false), fill: 'none', stroke: '#7f98a9', 'stroke-width': .8, opacity: .45 }, gg);
    el('ellipse', { cx: 0, cy: -6, rx: ri, ry: ryi, fill: '#fff', opacity: .25 }, gg);
    // líquido: cuerpo y superficie vista desde arriba
    if (o.V > 0) {
      el('path', { d: todoLiq, fill: 'url(#' + id + 'L)' }, gg);
      el('ellipse', { cx: 0, cy: yl, rx: ri, ry: ryi, fill: c, opacity: Math.min(1, a * .7) }, gg);
      el('ellipse', { cx: 0, cy: yl, rx: ri, ry: ryi, fill: 'url(#pSup)' }, gg);
    }
    // lo de dentro: en seco sobre la superficie, refractado (un 9 % más ancho) bajo ella
    if (o.dentro) {
      var ob = g(d, { id: id + 'O' }); o.dentro(ob, yl);
      el('clipPath', { id: id + 'A' }, d).appendChild(el('rect', { x: -R + 2, y: -900, width: 2 * R - 4, height: 900 + yl }));
      el('clipPath', { id: id + 'B' }, d).appendChild(el('path', { d: 'M' + (-ri) + ' ' + f(yl) + ' V-6 ' + arco(-ri, ri, -6, ri, ryi, true) + ' V' + f(yl) + ' Z' }));
      el('use', { href: '#' + id + 'O' }, g(gg, { 'clip-path': 'url(#' + id + 'A)' }));
      el('use', { href: '#' + id + 'O', transform: 'scale(1.09 1)' }, g(gg, { 'clip-path': 'url(#' + id + 'B)' }));
    }
    if (o.V > 0) {
      // líquido por delante de lo sumergido y media superficie delantera
      el('path', { d: cuerpoLiq, fill: c, opacity: Math.min(1, a * .55) }, gg);
      el('path', { d: 'M' + (-ri) + ' ' + f(yl) + ' ' + arco(-ri, ri, f(yl), ri, ryi, true) + ' Z', fill: '#fff', opacity: .13 }, gg);
      el('path', { d: 'M' + (-ri) + ' ' + f(yl) + ' ' + arco(-ri, ri, f(yl), ri, ryi, true), fill: 'none', stroke: '#2c4f6c', 'stroke-width': 1.6, opacity: .22, transform: 'translate(0 1.4)' }, gg);
      el('ellipse', { cx: 0, cy: yl, rx: ri, ry: ryi, fill: 'none', stroke: '#fff', 'stroke-width': 1.5, opacity: .9 }, gg);
      // reflejo de la ventana en la superficie
      el('path', { d: 'M-34 ' + f(yl - ryi * .55) + ' L-8 ' + f(yl - ryi * .62) + ' L-14 ' + f(yl - ryi * .1) + ' L-42 ' + f(yl - ryi * .02) + ' Z', fill: '#fff', opacity: .5, filter: 'url(#wB05)' }, gg);
    }
    // fondo grueso de vidrio
    el('path', { d: 'M' + (-R) + ' -7 V0 ' + arco(-R, R, 0, R, ry, true) + ' V-7 ' + arco(R, -R, -7, R, ry, true) + ' Z', fill: '#cfe0ea', opacity: .55 }, gg);
    el('path', { d: 'M' + (-R + 8) + ' ' + f(-3 + ry * .5) + ' Q0 ' + f(ry + 1.5) + ' ' + (R - 8) + ' ' + f(-3 + ry * .5), fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: .8 }, gg);
    el('path', { d: 'M' + (-R) + ' 0 ' + arco(-R, R, 0, R, ry, true), fill: 'none', stroke: '#48637a', 'stroke-width': 1.4 }, gg);
    // pared delantera: sombreado del cilindro, cantos y reflejos
    el('rect', { x: -R, y: -H, width: 2 * R, height: H, fill: 'url(#pVidrioC)' }, gg);
    el('path', { d: 'M' + (-R) + ' ' + (-H) + ' V-2 M' + R + ' ' + (-H) + ' V-2', stroke: '#48637a', 'stroke-width': 1.3, opacity: .85 }, gg);
    el('rect', { x: -R + 10, y: -H + 16, width: 9, height: H - 44, rx: 4.5, fill: '#fff', opacity: .62, filter: 'url(#wB05)' }, gg);
    el('rect', { x: -R + 24, y: -H + 22, width: 2.6, height: H - 62, rx: 1.3, fill: '#fff', opacity: .45 }, gg);
    el('path', { d: 'M' + (R - 34) + ' ' + (-H + 22) + ' L' + (R - 17) + ' ' + (-H + 24) + ' L' + (R - 17) + ' -26 L' + (R - 34) + ' -22 Z', fill: '#fff', opacity: .1 }, gg);
    // graduación esmaltada (curva, como la pared) y recuadro para rotular
    var e = g(gg), ld = o.lado || 1;
    [50, 100, 150, 200].forEach(function (v) {
      var yy = -6 - 2 * v * mm, pts = [];
      for (var an = 42; an <= 62; an += 4) { var r_ = an * Math.PI / 180; pts.push(f(-ld * R * Math.sin(r_)) + ' ' + f(yy + ry * Math.cos(r_))); }
      el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: '#fff', 'stroke-width': 2.1, 'stroke-linecap': 'round' }, e);
      el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: '#8598a6', 'stroke-width': .5, opacity: .5, transform: 'translate(0 1.3)' }, e);
      txt(e, -ld * 43, yy + ry * .74 + 3.4, String(v), { 'font-size': 9.5, fill: '#fff', stroke: '#8ea2b0', 'stroke-width': .3, 'font-weight': 700, 'text-anchor': ld > 0 ? 'start' : 'end' });
    });
    txt(e, -ld * 54, -6 - 2 * 226 * mm + ry * .6, 'mL', { 'font-size': 8.5, fill: '#fff', stroke: '#8ea2b0', 'stroke-width': .3, 'font-weight': 700, 'text-anchor': 'middle' });
    // recuadro mate para rotular, con lo escrito a rotulador
    if (o.rotulo) {
      var cx = ld * 10, w2 = 26, y0 = -70, y1 = -28, cv = 2.2;
      el('path', { d: 'M' + (cx - w2) + ' ' + y0 + ' Q' + cx + ' ' + (y0 + cv) + ' ' + (cx + w2) + ' ' + y0 + ' V' + y1 + ' Q' + cx + ' ' + (y1 + cv) + ' ' + (cx - w2) + ' ' + y1 + ' Z', fill: '#fff', opacity: .86 }, e);
      var r = g(e, { transform: 'rotate(-3 ' + cx + ' -48)' });
      K.mano(r, cx, -50, o.rotulo[0], 19); K.mano(r, cx, -33, o.rotulo[1], 15.5);
    }
    // boca: reborde y pico
    el('path', { d: 'M' + (-R - 2) + ' ' + (-H - 1) + ' q-11 -4 -16 -9 q10 3 18 3', fill: '#eaf2f6', stroke: '#48637a', 'stroke-width': 1, opacity: .9 }, gg);
    el('ellipse', { cx: 0, cy: -H, rx: R + 2.6, ry: ry + 1.6, fill: 'none', stroke: '#48637a', 'stroke-width': 1.1, opacity: .9 }, gg);
    el('ellipse', { cx: 0, cy: -H, rx: R - 1.4, ry: ry - 1, fill: 'none', stroke: '#fff', 'stroke-width': 1.5, opacity: .95 }, gg);
    el('path', { d: 'M' + (-R - 2.6) + ' ' + (-H) + ' ' + arco(-R - 2.6, R + 2.6, -H, R + 2.6, ry + 1.6, true), fill: 'none', stroke: '#dbe7ee', 'stroke-width': 3, opacity: .75, transform: 'translate(0 1.6)' }, gg);
    el('path', { d: 'M-40 ' + f(-H + ry * .82) + ' Q-20 ' + f(-H + ry * 1.04) + ' 0 ' + f(-H + ry * 1.08), fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, gg);
    gg.yl = yl; gg.ry = ry;
    return gg;
  };

  // ───────────── Frasco de reactivo de 100 mL con rosca GL 45 y etiqueta impresa ─────────────
  // Ø 56 × 100 mm. Origen: centro de la base.
  K.frascoR = function (p, o) {
    var id = 'fr' + (++nv), gg = g(p), R = 56, ry = R * E, yh = -118, yn = -152, rn = 30, c = o.liquido || '#dce8ef', a = o.op == null ? .22 : o.op;
    var yl = o.nivel == null ? -92 : o.nivel, d = el('defs', {}, gg), ri = R - 3, ryi = ri * E;
    lin(d, id + 'L', -R, 0, R, 0, [[0, c, a * .8], [.07, c, Math.min(1, a * 1.3)], [.5, c, a], [.93, c, Math.min(1, a * 1.3)], [1, c, a * .8]], true);
    var cuerpo = 'M' + (-R) + ' -8 ' + 'V' + (yh + 6) + ' Q' + (-R) + ' ' + (yh - 16) + ' ' + (-rn) + ' ' + (yn + 4) + ' V' + (yn - 16) + ' H' + rn + ' V' + (yn + 4) + ' Q' + R + ' ' + (yh - 16) + ' ' + R + ' ' + (yh + 6) + ' V-8 Q' + R + ' ' + f(ry) + ' 0 ' + f(ry) + ' Q' + (-R) + ' ' + f(ry) + ' ' + (-R) + ' -8 Z';
    el('path', { d: cuerpo, fill: o.topacio ? '#9a5514' : '#f2f7fa', opacity: o.topacio ? .78 : .38 }, gg);
    el('path', { d: 'M' + (-ri) + ' ' + yl + ' V-8 Q' + (-ri) + ' ' + f(ryi - 3) + ' 0 ' + f(ryi - 3) + ' Q' + ri + ' ' + f(ryi - 3) + ' ' + ri + ' -8 V' + yl + ' ' + arco(ri, -ri, yl, ri, ryi, false) + ' Z', fill: 'url(#' + id + 'L)' }, gg);
    el('ellipse', { cx: 0, cy: yl, rx: ri, ry: ryi, fill: 'url(#pSup)' }, gg);
    el('ellipse', { cx: 0, cy: yl, rx: ri, ry: ryi, fill: 'none', stroke: '#fff', 'stroke-width': 1.3, opacity: .85 }, gg);
    // etiqueta envolvente
    var ex = -R + 5, ew = 2 * R - 10, ey = -98, eh = 74;
    el('path', { d: 'M' + ex + ' ' + ey + ' Q0 ' + (ey + ry * .9) + ' ' + (ex + ew) + ' ' + ey + ' V' + (ey + eh) + ' Q0 ' + (ey + eh + ry * .9) + ' ' + ex + ' ' + (ey + eh) + ' Z', fill: 'url(#pEtiq)', stroke: '#a9b2b7', 'stroke-width': .6 }, gg);
    el('path', { d: 'M' + ex + ' ' + ey + ' Q0 ' + (ey + ry * .9) + ' ' + (ex + ew) + ' ' + ey + ' V' + (ey + 13) + ' Q0 ' + (ey + 13 + ry * .9) + ' ' + ex + ' ' + (ey + 13) + ' Z', fill: o.banda || '#005a80' }, gg);
    txt(gg, 0, ey + 31, '', {});
    K.formula(gg, 0, ey + 35, o.formula, 19, { 'font-weight': 800, fill: '#14202b' });
    txt(gg, 0, ey + 47, o.nombre, { 'text-anchor': 'middle', 'font-size': 7.6, fill: '#3a4855', 'font-weight': 600 });
    txt(gg, 0, ey + 60, o.conc || '0,1 mol/L', { 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: '#14202b' });
    (o.ghs || []).forEach(function (t, i, arr) { LAB.pictogramaGHS(gg, { x: (i - (arr.length - 1) / 2) * 19, y: ey + eh - 3, r: 8, tipo: t }); });
    // vidrio: sombreado, cantos, hombros, reflejos
    el('path', { d: cuerpo, fill: 'url(#pVidrioC)' }, gg);
    el('path', { d: cuerpo, fill: 'none', stroke: '#48637a', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, gg);
    el('path', { d: 'M' + (-R + 9) + ' ' + (yh + 2) + ' Q' + (-R + 9) + ' ' + (yh - 12) + ' ' + (-rn + 3) + ' ' + (yn + 8), fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: .8, 'stroke-linecap': 'round' }, gg);
    el('rect', { x: -R + 8, y: yh + 8, width: 6, height: -yh - 24, rx: 3, fill: '#fff', opacity: .6, filter: 'url(#wB05)' }, gg);
    el('path', { d: 'M' + (-R + 8) + ' ' + f(ry * .45 - 4) + ' Q0 ' + f(ry + 1) + ' ' + (R - 8) + ' ' + f(ry * .45 - 4), fill: 'none', stroke: '#fff', 'stroke-width': 1.4, opacity: .7 }, gg);
    // anillo de vertido y tapón azul con estrías
    var yt = yn - 16, rt = 34, ht = 38;
    el('path', { d: 'M' + (-rn - 3) + ' ' + (yt + 3) + ' ' + arco(-rn - 3, rn + 3, yt + 3, rn + 3, (rn + 3) * E, true) + ' V' + (yt + 10) + ' ' + arco(rn + 3, -rn - 3, yt + 10, rn + 3, (rn + 3) * E, true) + ' Z', fill: 'url(#pTapa)', stroke: '#081c45', 'stroke-width': .8 }, gg);
    if (o.sinTapon) {   // boca abierta: rosca de vidrio y el interior
      for (var q = 0; q < 3; q++) el('path', { d: 'M' + (-rn) + ' ' + (yt - 2 - q * 4) + ' ' + arco(-rn, rn, yt - 2 - q * 4, rn, rn * E, true), fill: 'none', stroke: '#48637a', 'stroke-width': .8, opacity: .5 }, gg);
      el('path', { d: 'M' + (-rn) + ' ' + yt + ' V' + (yt - 14) + ' H' + rn + ' V' + yt, fill: '#f2f7fa', opacity: .35, stroke: '#48637a', 'stroke-width': 1 }, gg);
      el('ellipse', { cx: 0, cy: yt - 14, rx: rn, ry: rn * E, fill: '#6f8797', opacity: .55, stroke: '#48637a', 'stroke-width': 1.1 }, gg);
      el('ellipse', { cx: 0, cy: yt - 14, rx: rn - 3, ry: (rn - 3) * E, fill: 'none', stroke: '#fff', 'stroke-width': 1.2, opacity: .8 }, gg);
      return gg;
    }
    el('path', { d: 'M' + (-rt) + ' ' + (yt - ht) + ' V' + yt + ' ' + arco(-rt, rt, yt, rt, rt * E, true) + ' V' + (yt - ht) + ' Z', fill: 'url(#pTapa)', stroke: '#081c45', 'stroke-width': .9 }, gg);
    for (var i = -30; i <= 30; i += 4.6) { var k = Math.sqrt(1 - i * i / (rt * rt)); el('line', { x1: i, y1: f(yt - ht + 6 + rt * E * k), x2: i, y2: f(yt - 2 + rt * E * k), stroke: '#081c45', 'stroke-width': 1.1, opacity: .4 }, gg); }
    el('ellipse', { cx: 0, cy: yt - ht, rx: rt, ry: rt * E, fill: '#3a6fd0', stroke: '#081c45', 'stroke-width': .9 }, gg);
    el('ellipse', { cx: -4, cy: yt - ht - 1, rx: rt * .62, ry: rt * E * .5, fill: '#fff', opacity: .22 }, gg);
    el('rect', { x: -rt + 6, y: yt - ht + 6, width: 4, height: ht - 8, rx: 2, fill: '#fff', opacity: .3 }, gg);
    return gg;
  };
  // fórmula con subíndices (tspan)
  K.formula = function (p, x, y, s, tam, o) {
    var t = el('text', Object.assign({ x: x, y: y, 'text-anchor': 'middle', 'font-family': 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif', 'font-size': tam }, o || {}), p), baja = false;
    s.replace(/(\d)|([^\d])/g, function (m, n, c) {
      if (n) { el('tspan', baja ? { 'font-size': tam * .66 } : { dy: tam * .2, 'font-size': tam * .66 }, t).textContent = n; baja = true; }
      else { el('tspan', baja ? { dy: -tam * .2 } : {}, t).textContent = c; baja = false; }
      return m;
    });
    return t;
  };

  // etiqueta del puente escrita a mano
  var _pu = K.puente;
  K.puente = function (p, o) {
    var gg = _pu(p, Object.assign({}, o, { etiqueta: false }));
    if (o.etiqueta !== false) {
      var yt = gg.yc - gg.r, e = g(gg, { transform: 'rotate(-2 0 ' + yt + ')' });
      el('rect', { x: -30, y: yt - 10, width: 60, height: 20, rx: 1.5, fill: 'url(#vCinta)', stroke: '#cbbd8c', 'stroke-width': .7 }, e);
      K.mano(e, 0, yt + 6, 'KNO3', 18);
    }
    return gg;
  };

  // ───────────── Lámina con vetas de lija, deslustre y canto ─────────────
  var _lam = K.lamina;
  K.lamina = function (p, o) {
    var gg = _lam(p, o), w = o.w || 50, h = o.h || 220, x0 = -w / 2;
    var over = g(gg, { style: 'mix-blend-mode:overlay' });
    el('rect', { x: x0, y: -h, width: w, height: h, fill: '#fff', filter: 'url(#pCepillo)' }, over);
    el('rect', { x: x0, y: -h, width: w, height: h, fill: '#000', opacity: .5, filter: 'url(#pMancha)' }, gg);
    // canto derecho (0,5 mm de grosor visto en escorzo) y brillo del canto superior
    el('rect', { x: x0 + w, y: -h + .6, width: 1.3, height: h - .6, fill: '#000', opacity: .38 }, gg);
    el('rect', { x: x0, y: -h - 1, width: w + 1.3, height: 1.6, rx: .6, fill: '#fff', opacity: .8 }, gg);
    return gg;
  };
})();
