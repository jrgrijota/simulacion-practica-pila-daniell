/*
 * Pila Daniell · añadidos al material (2026-12-15).
 * Pictogramas GHS que faltaban en la biblioteca: corrosivo (ZnSO₄ y AgNO₃) y comburente (AgNO₃).
 * Mismo rombo que LAB.pictogramaGHS ('!' y 'amb' siguen igual).
 */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  var base = LAB.pictogramaGHS;
  LAB.pictogramaGHS = function (padre, o) {
    o = o || {};
    if (o.tipo !== 'corr' && o.tipo !== 'ox') return base(padre, o);
    var g = el('g', { transform: 'translate(' + (o.x || 0) + ' ' + (o.y || 0) + ')' }, padre), r = o.r || 20;
    el('path', { d: 'M0 ' + (-r) + ' L' + r + ' 0 L0 ' + r + ' L' + (-r) + ' 0 Z', fill: '#fff', stroke: '#d0202a', 'stroke-width': 2.4 * r / 20 }, g);
    var k = r / 20, w = Math.max(.6, 1.2 * k);
    if (o.tipo === 'corr') {
      // dos tubos que gotean: sobre una mano y sobre una barra
      el('path', { d: 'M' + (-9 * k) + ' ' + (-9 * k) + ' l' + (6 * k) + ' ' + (-3 * k) + ' M' + (2 * k) + ' ' + (-11 * k) + ' l' + (6 * k) + ' ' + (3 * k), stroke: '#111', 'stroke-width': 2.2 * k, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: -6 * k, cy: -4 * k, r: 1.3 * k, fill: '#111' }, g);
      el('circle', { cx: 6 * k, cy: -4 * k, r: 1.3 * k, fill: '#111' }, g);
      el('path', { d: 'M' + (-12 * k) + ' ' + (5 * k) + ' h' + (9 * k) + ' v' + (3 * k) + ' h' + (-9 * k) + ' z', fill: '#111' }, g);
      el('path', { d: 'M' + (2 * k) + ' ' + (4 * k) + ' h' + (10 * k) + ' l' + (-2 * k) + ' ' + (4 * k) + ' h' + (-8 * k) + ' z', fill: '#111' }, g);
      el('path', { d: 'M' + (-13 * k) + ' ' + (11 * k) + ' h' + (26 * k), stroke: '#111', 'stroke-width': w }, g);
    } else {
      // llama sobre un círculo
      el('circle', { cx: 0, cy: 6 * k, r: 5 * k, fill: 'none', stroke: '#111', 'stroke-width': 1.8 * k }, g);
      el('path', { d: 'M0 ' + (-12 * k) + ' C' + (5 * k) + ' ' + (-6 * k) + ' ' + (6 * k) + ' ' + (-1 * k) + ' ' + (3 * k) + ' ' + (1 * k) + ' C' + (2 * k) + ' ' + (-2 * k) + ' ' + (1 * k) + ' ' + (-3 * k) + ' 0 ' + (-5 * k) + ' C' + (-1 * k) + ' ' + (-2 * k) + ' ' + (-3 * k) + ' ' + (-1 * k) + ' ' + (-3 * k) + ' ' + (1 * k) + ' C' + (-6 * k) + ' ' + (-2 * k) + ' ' + (-4 * k) + ' ' + (-8 * k) + ' 0 ' + (-12 * k) + ' Z', fill: '#111' }, g);
      el('path', { d: 'M' + (-10 * k) + ' ' + (13 * k) + ' h' + (20 * k), stroke: '#111', 'stroke-width': w }, g);
    }
    return g;
  };
})();
