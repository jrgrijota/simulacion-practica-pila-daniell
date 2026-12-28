'use strict';
// ============================================================
//  Pila Daniell · banco de laboratorio (SVG)
//  Escala única: 2 px = 1 mm, vista algo elevada (las bocas de los
//  vasos se ven como elipses), luz arriba a la izquierda, encimera
//  de y = 588 (pared) a y = 668 (canto); los objetos se apoyan en
//  y = 630. Tres sitios para vasos, el polímetro a la derecha y el
//  portarresistencias delante, entre los dos.
// ============================================================

const K = window.KIT;
const W = 946, H = 692, Y = K.YB3, S = 1;
const SLOT = [290, 445, 600];             // centro de cada vaso
const LAMX = [-30, 0, 30];                // la lámina, hacia fuera del montaje
const HL = 160, HL_PEQ = 80;              // alto de las láminas (110 y 40 mm; 80 sumergidos en la grande)
const APU = 45, HPU = 190, YPU = Y - 40;  // puente: media separación, alto, apoyo de las patas
const YRIM = Y - 190;                     // boca de los vasos
const XM = 862, YM = Y + 8;               // polímetro
const XP = 722, YP = 662, SP = 0.8;       // portarresistencias, delante
const SU = Y + 24;                        // los cables corren por la encimera
const FRASCOS_X = [54, 156];
const LIJA = { x: 66, y: 656 }, TOALLA = { x: 168, y: 657 };
const SELECTOR = [
    { id: 'off', a: 0 }, { id: 'V2', a: 33 }, { id: 'V20', a: 56 }, { id: 'V200', a: 79 },
    { id: 'A20m', a: 128 }, { id: 'A200m', a: 151 }, { id: 'A10', a: 174 },
    { id: 'O200', a: 222 }, { id: 'O2k', a: 245 }, { id: 'O20k', a: 268 }, { id: 'VAC', a: 322 },
];
const BORNA = { A10: [XM - 48, YM - 36], mA: [XM - 16, YM - 36], COM: [XM + 16, YM - 36], VO: [XM + 48, YM - 36],
    Pi: [XP - 70 * SP, YP - 72 * SP], Pd: [XP + 70 * SP, YP - 72 * SP] };
const C_SEL = [XM, YM - 132];
const LUPAS = { R: 104, y: 176, x: [150, 545] };

let svg = null;
const capa = {};
const vaciar = g => { while (g.firstChild) g.removeChild(g.firstChild); };
const el = K.el, txt = K.txt, gg = K.g;

function interactivo(g, rotulo, rol) {
    g.setAttribute('class', 'coger');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', rol || 'button');
    g.setAttribute('aria-label', rotulo);
    if (rol === 'slider') { g.setAttribute('aria-valuenow', '0'); g.setAttribute('aria-valuetext', rotulo); } // un slider necesita valor (axe)
}
function marcoFoco(g, x, y, w, h, r) {
    return el('rect', { class: 'foco', x, y, width: w, height: h, rx: r || 8, fill: 'none', stroke: '#005a80', 'stroke-width': 3, 'stroke-dasharray': '7 4' }, g);
}
function zona(g, x, y, w, h, r) { return el('rect', { x, y, width: w, height: h, rx: r || 0, fill: '#fff', opacity: 0 }, g); }

function crearLienzo() {
    const cont = document.getElementById('lienzo');
    cont.innerHTML = '';
    svg = el('svg', { id: 'svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'group', 'aria-label': i18n.t('Banco de laboratorio') }, cont);
    K.defs(svg); K.defsVal(svg); LAB.ohmDefs(svg); K.defsPila(svg); defsExtra(svg);
    ['fondo', 'cartel', 'frascos', 'mesa', 'vasos', 'porta', 'poli', 'cables', 'pinzas', 'puenteTop', 'ver', 'anim', 'mano', 'pulso'].forEach(n => { capa[n] = gg(svg); });
    capa.pulso.setAttribute('class', 'pulso');
    capa.ver.setAttribute('pointer-events', 'none');
}
function defsExtra(svg) {
    const d = svg.querySelector('defs');
    d.insertAdjacentHTML('beforeend',
        // óxido de una lámina sin lijar: velo mate e irregular
        '<filter id="pOxido" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".06 .03" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .24  0 0 0 0 .22  0 0 0 .9 .25"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
        '<linearGradient id="pLija" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a46a"/><stop offset="1" stop-color="#a7834c"/></linearGradient>' +
        '<filter id="pGrano" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="2"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .22  0 0 0 0 .1  0 0 0 1.2 -.35"/><feComposite in2="SourceGraphic" operator="in"/></filter>');
}

// ── Lo que no cambia ───────────────────────────────────────
function dibujarBanco() {
    crearLienzo();
    K.fondo3(capa.fondo); K.banco3(capa.fondo);
    renderCartel();
    renderTodo();
}
function renderTodo() { renderFrascos(); renderMesa(); renderVasos(); renderPorta(); renderPoli(); renderCables(); }
function renderCartel() {
    vaciar(capa.cartel);
    if (E.ver) return;   // la pared es para las lupas
    const bach = E.curso === 'bach';
    K.cartelSerie(capa.cartel, { x: 14, y: 14, W: bach ? 292 : 214, bach, destacar: bach ? ['Zn', 'Cu', 'Ag'] : ['Zn', 'Cu'] });
}

// ── Frascos de reactivo ────────────────────────────────────
function frascoEn(p, sol, x, y, rot, abierto) {
    const D = SOLUCION[sol];
    const g = gg(p, { transform: `translate(${x},${y}) rotate(${rot || 0}) scale(.82)` });
    K.frascoR(g, { formula: D.formula, nombre: i18n.t(D.nombre), liquido: D.color, op: D.op + (sol === 'Cu' ? .04 : 0), ghs: D.ghs, topacio: D.topacio, sinTapon: abierto });
    return g;
}
function renderFrascos() {
    vaciar(capa.frascos);
    capa.frascoG = [];
    E.frascos.forEach((sol, i) => {
        const g = gg(capa.frascos), x = FRASCOS_X[i];
        if (E.anim && E.anim.que === 'llenar' && E.anim.frasco === i) { capa.frascoG.push(null); return; }
        if (arrastre && arrastre.que === 'frasco' && arrastre.i === i) { capa.frascoG.push(null); return; }
        K.sombra3(g, x, Y, 46, { luz: sol === 'Cu' ? '#5aa6ea' : '#ffffff' });
        frascoEn(g, sol, x, Y);
        zona(g, x - 48, Y - 196, 96, 200);
        marcoFoco(g, x - 50, Y - 200, 100, 206, 10);
        interactivo(g, i18n.t('Frasco de {f} 0,1 mol/L. Arrástralo a un vaso vacío para llenarlo; Intro: llenar el vaso que le corresponde.', { f: SOLUCION[sol].formula.replace(/(\d)/g, '$1') }));
        g.dataset.frasco = i;
        capa.frascoG.push(g);
    });
}

// ── Papel de lija y lámina pequeña, delante ────────────────
function renderMesa() {
    vaciar(capa.mesa);
    const p = capa.mesa;
    // papel de lija de grano 400, plano sobre la encimera
    const l = gg(p, { transform: `translate(${LIJA.x},${LIJA.y})` });
    el('path', { d: 'M-40 -9 L34 -11 L42 7 L-34 9 Z', fill: '#16222c', opacity: .16, transform: 'translate(2 2)', filter: 'url(#pB3)' }, l);
    el('path', { d: 'M-40 -9 L34 -11 L42 7 L-34 9 Z', fill: 'url(#pLija)', stroke: '#7d5f31', 'stroke-width': .7 }, l);
    el('path', { d: 'M-40 -9 L34 -11 L42 7 L-34 9 Z', fill: '#fff', filter: 'url(#pGrano)', opacity: .9 }, l);
    el('path', { d: 'M-40 -9 L34 -11', stroke: '#e5cf9f', 'stroke-width': 1 }, l);
    txt(l, 0, 4, 'P400', { 'font-size': 7, 'font-weight': 800, fill: '#5a3f17', opacity: .55, 'text-anchor': 'middle', transform: 'rotate(-1.5)' });
    capa.lija = l;
    // toalla de papel con la lámina pequeña (solo en ESO)
    if (E.curso !== 'eso') return;
    const t = gg(p, { transform: `translate(${TOALLA.x},${TOALLA.y})` });
    el('path', { d: 'M-36 -10 L30 -12 L37 8 L-30 10 Z', fill: '#16222c', opacity: .14, transform: 'translate(2 2)', filter: 'url(#pB3)' }, t);
    el('path', { d: 'M-36 -10 L30 -12 L37 8 L-30 10 Z', fill: '#fbfbf8', stroke: '#d5d8d6', 'stroke-width': .7 }, t);
    for (let i = -28; i < 32; i += 6) el('line', { x1: i, y1: -10, x2: i + 6, y2: 9, stroke: '#e6e8e6', 'stroke-width': 1 }, t);
    const suelta = E.peqSuelta;   // la lámina que está en la toalla: la pequeña o la grande
    if (suelta && !(arrastre && arrastre.que === 'peq')) {
        const g = gg(t);
        laminaTumbada(g, suelta.metal, suelta.peq ? 40 : 110, suelta.lijada);
        zona(g, -40, -16, 80, 30);
        marcoFoco(g, -42, -18, 84, 34, 6);
        interactivo(g, i18n.t(suelta.peq ? 'Lámina pequeña de cinc (25 × 40 mm). Arrástrala al vaso de cinc para cambiarla por la grande; Intro: cambiarla.' : 'Lámina grande de cinc. Arrástrala al vaso de cinc; Intro: cambiarla.'));
        capa.peqG = g;
    } else capa.peqG = null;
}
// lámina vista desde arriba, tumbada sobre la toalla (el largo, en escorzo)
function laminaTumbada(p, metal, largo, lijada) {
    const L = largo * .55, a = 13;
    const g = gg(p, { transform: 'rotate(-4)' });
    el('path', { d: `M${-L / 2} ${-a / 2} L${L / 2} ${-a / 2 - 1} L${L / 2 + 2} ${a / 2 - 1} L${-L / 2 + 2} ${a / 2} Z`, fill: `url(#${{ Zn: 'pZn', Cu: 'pCu', Ag: 'pAg' }[metal]})`, stroke: '#4e575e', 'stroke-width': .7 }, g);
    if (!lijada) el('path', { d: `M${-L / 2} ${-a / 2} L${L / 2} ${-a / 2 - 1} L${L / 2 + 2} ${a / 2 - 1} L${-L / 2 + 2} ${a / 2} Z`, fill: '#5a5f5c', opacity: .45 }, g);
    el('path', { d: `M${-L / 2 + 2} ${a / 2} L${L / 2 + 2} ${a / 2 - 1}`, stroke: '#2f363b', 'stroke-width': 1.2, opacity: .6 }, g);
    el('path', { d: `M${-L / 2 + 3} ${-a / 2 + 2} L${L / 2 - 4} ${-a / 2 + 1}`, stroke: '#fff', 'stroke-width': 1.2, opacity: .7 }, g);
}

// ── Vasos con las láminas y el puente ──────────────────────
// lámina dentro de un vaso, en coordenadas del vaso
function laminaEn(p, lam, x, dy, semilla) {
    const h = lam.peq ? HL_PEQ : HL, w = lam.metal === 'Ag' ? 24 : 50;
    const g = gg(p, { transform: `translate(${x},${-26 + (dy || 0)})` });
    K.lamina(g, { metal: lam.metal, h, w, semilla, uso: lam.uso || 0 });
    if (!lam.lijada) {   // capa de óxido: gris mate y manchada
        el('rect', { x: -w / 2, y: -h, width: w, height: h, fill: lam.metal === 'Cu' ? '#5b3a2c' : '#55595a', opacity: .42 }, g);
        el('rect', { x: -w / 2, y: -h, width: w, height: h, fill: '#000', filter: 'url(#pOxido)', opacity: .5 }, g);
    }
    return g;
}
function topLamina(v) { return [SLOT[v.slot] + LAMX[v.slot], Y - 26 - (v.lam && v.lam.peq ? HL_PEQ : HL)]; }
function puenteEn(p, xp) { return K.puente(gg(p, { transform: `translate(${xp},${YPU})` }), { a: APU, h: HPU }); }
function xPuente() {
    const p = E.puente;
    if (p.donde === 'par') return (SLOT[p.par[0]] + SLOT[p.par[1]]) / 2;
    if (p.donde === 'kno3') return SLOT[vasoKNO3().slot];
    return null;
}
const vasoKNO3 = () => E.vasos.find(v => v.sol === 'KNO3');
function puenteToca(v) {
    const p = E.puente;
    if (!p || (arrastre && arrastre.que === 'puente')) return false;
    if (p.donde === 'par') return p.par.includes(v.slot);
    return p.donde === 'kno3' && v.sol === 'KNO3';
}
function renderVasos() {
    vaciar(capa.vasos); vaciar(capa.puenteTop); vaciar(capa.pinzas);
    capa.vasoG = {}; capa.lamG = {}; capa.puenteG = null; capa.pinzaG = {};
    const a = E.anim;
    E.vasos.forEach(v => {
        if (arrastre && arrastre.que === 'vaso' && arrastre.id === v.id) return;
        const x = SLOT[v.slot], s = SOLUCION[v.sol];
        const g = gg(capa.vasos);
        K.sombra3(g, x, Y, 70, { luz: v.sol === 'Cu' && v.V > 0 ? '#5aa6ea' : '#ffffff' });
        const gv = gg(gg(g, { filter: 'url(#wMuro)' }), { transform: `translate(${x},${Y})` });
        const lijando = a && a.que === 'lijar' && a.vaso === v.id;
        const V = a && a.que === 'llenar' && a.vaso === v.id ? a.V : v.V;
        const rot = v.V > 0 || V > 0 ? [s.formula, v.sol === 'KNO3' ? 'sat.' : '0,1 M'] : [s.formula, '0,1 M'];
        const vg = K.vaso3(gv, { V, color: s.color, op: s.op, lado: v.slot === 0 ? 1 : -1, rotulo: rot, dentro: gd => {
            if (v.lam && !lijando && !(arrastre && arrastre.que === 'lam' && arrastre.id === v.id)) laminaEn(gd, v.lam, LAMX[v.slot], 0, v.slot * 7 + 3);
            if (puenteToca(v)) puenteEn(gg(gd, { transform: `translate(${-x},${-Y})` }), xPuente());
        } });
        capa.vasoG[v.id] = g;
        // zona para cogerlo y foco
        zona(g, x - 74, YRIM - 20, 148, Y - YRIM + 26);
        marcoFoco(g, x - 78, YRIM - 22, 156, Y - YRIM + 30, 10);
        interactivo(g, rotuloVaso(v));
        g.dataset.vaso = v.id;
        // la lámina sobresale: se coge por arriba
        if (v.lam) {
            const lx = x + LAMX[v.slot], w = v.lam.metal === 'Ag' ? 24 : 50;
            const lg = gg(capa.vasos);
            zona(lg, lx - w / 2 - 4, Y - 26 - HL - 8, w + 8, 56);
            marcoFoco(lg, lx - w / 2 - 7, Y - 26 - HL - 10, w + 14, 60, 6);
            interactivo(lg, rotuloLamina(v));
            lg.dataset.lam = v.id;
            capa.lamG[v.id] = lg;
        }
    });
    // el puente por encima de las bocas
    if (E.puente && !(arrastre && arrastre.que === 'puente')) {
        const xp = xPuente();
        if (xp != null) {
            const cid = 'cpTop';
            el('clipPath', { id: cid }, capa.puenteTop).appendChild(el('rect', { x: 0, y: 0, width: W, height: YRIM + 2 }));
            puenteEn(gg(capa.puenteTop, { 'clip-path': `url(#${cid})` }), xp);
            const pg = gg(capa.puenteTop);
            zona(pg, xp - APU - 16, YPU - HPU - 6, 2 * APU + 32, 70);
            marcoFoco(pg, xp - APU - 20, YPU - HPU - 10, 2 * APU + 40, 76, 10);
            interactivo(pg, rotuloPuente());
            capa.puenteG = pg;
        }
    }
    if (E.puente && E.puente.donde === 'mesa' && !(arrastre && arrastre.que === 'puente')) {
        // tumbado en la encimera, delante: se ve desde arriba, en escorzo
        const pg = gg(capa.puenteTop);
        el('ellipse', { cx: TOALLA.x + 4, cy: TOALLA.y + 6, rx: 66, ry: 10, fill: '#16222c', opacity: .16, filter: 'url(#pB3)' }, pg);
        K.puente(gg(pg, { transform: `translate(${TOALLA.x},${TOALLA.y + 8}) scale(1,.2)` }), { a: APU, h: HPU });
        zona(pg, TOALLA.x - 66, TOALLA.y - 34, 132, 46);
        marcoFoco(pg, TOALLA.x - 70, TOALLA.y - 38, 140, 54, 10);
        interactivo(pg, rotuloPuente());
        capa.puenteG = pg;
    }
    // animación de lijado: la lámina fuera del vaso, con el papel de lija
    if (a && a.que === 'lijar') dibujarLijado(a);
    renderPinzas();
}
function rotuloVaso(v) {
    const T = (s, o) => i18n.t(s, o);
    const que = v.sol === 'KNO3' ? T('Vaso con disolución saturada de KNO₃, donde se guarda el puente salino.')
        : v.V > 0 ? T('Vaso con {f} 0,1 mol/L y lámina de {m}.', { f: SOLUCION[v.sol].formula, m: T(NOMBRE_METAL[v.lam.metal]) })
        : T('Vaso vacío con la lámina de {m}.', { m: T(NOMBRE_METAL[v.lam.metal]) });
    return que + ' ' + T('Arrástralo a otro sitio; Intro: cambiarlo de sitio.');
}
function rotuloLamina(v) {
    const T = (s, o) => i18n.t(s, o), m = T(NOMBRE_METAL[v.lam.metal]);
    return v.lam.lijada ? T('Lámina de {m}, lijada.', { m }) : T('Lámina de {m}, sin lijar. Tócala para lijarla.', { m });
}
function rotuloPuente() {
    const p = E.puente;
    return i18n.t(p.donde === 'par' ? 'Puente salino: une los dos vasos. Arrástralo para quitarlo o moverlo; Intro: moverlo.' : p.donde === 'mesa' ? 'Puente salino, en la encimera. Arrástralo a dos vasos; Intro: ponerlo.' : 'Puente salino guardado en KNO₃. Arrástralo a dos vasos; Intro: ponerlo.');
}
function dibujarLijado(a) {
    const v = E.vasos.find(q => q.id === a.vaso), x = SLOT[v.slot] + LAMX[v.slot];
    const f = Math.min(1, a.t / .35), sube = 120 * (a.t < 1.6 ? f : Math.max(0, 1 - (a.t - 1.6) / .35));
    const g = gg(capa.pinzas);
    const lam = Object.assign({}, v.lam, { lijada: a.t > 1.1 });
    laminaEn(g, lam, x, -sube, v.slot * 7 + 3).setAttribute('transform', `translate(${x},${Y - 26 - sube})`);
    if (a.t > .35 && a.t < 1.6) {   // el papel de lija frota arriba y abajo
        const yy = Y - 26 - sube - HL / 2 + Math.sin((a.t - .35) * 18) * 46;
        el('rect', { x: x - 34, y: yy - 16, width: 68, height: 32, rx: 2, fill: 'url(#pLija)', stroke: '#7d5f31', 'stroke-width': .8, transform: `rotate(-6 ${x} ${yy})` }, g);
        el('rect', { x: x - 34, y: yy - 16, width: 68, height: 32, rx: 2, fill: '#fff', filter: 'url(#pGrano)', transform: `rotate(-6 ${x} ${yy})` }, g);
        for (let k = 0; k < 4; k++) el('circle', { cx: x - 20 + k * 13 + Math.sin(a.t * 30 + k) * 3, cy: yy + 22 + k % 2 * 4, r: .9, fill: v.lam.metal === 'Cu' ? '#a0522d' : '#7d868c', opacity: .7 }, g);
    }
}

// ── Pinzas de cocodrilo ────────────────────────────────────
// Un extremo de cable: { tipo: 'coco'|'banana', en: 'lam-<vaso>'|'COM'|… |null, x, y (si está suelto) }
function posFin(c, k) {
    const f = c.fin[k];
    if (arrastre && arrastre.que === 'fin' && arrastre.c === c.id && arrastre.k === k) return { x: arrastre.x, y: arrastre.y, modo: 'mano' };
    if (f.en && f.en.startsWith('lam')) {
        const v = E.vasos.find(q => q.id === f.en.slice(4));
        if (v && v.lam) { const t = topLamina(v); return { x: t[0], y: t[1], modo: 'lam', slot: v.slot }; }
    }
    if (f.en && BORNA[f.en]) return { x: BORNA[f.en][0], y: BORNA[f.en][1], modo: 'borna' };
    return { x: f.x, y: f.y, modo: 'suelto' };
}
function renderPinzas() {
    vaciar(capa.pinzas.querySelector('.pz') || gg(capa.pinzas, { class: 'pz' }));
    const p = capa.pinzas.querySelector('.pz');
    capa.pinzaG = {};
    E.cables.forEach(c => c.fin.forEach((f, k) => {
        if (f.tipo !== 'coco') return;
        const q = posFin(c, k);
        if (q.modo === 'mano') return;   // la de la mano va en su capa
        const g = gg(p);
        if (q.modo === 'lam') K.cocodrilo(gg(g, { transform: `translate(${q.x},${q.y})` }), { color: c.color });
        else cocoTumbado(g, q.x, q.y, c.color);
        const zx = q.modo === 'lam' ? q.x - 17 : q.x - 30, zy = q.modo === 'lam' ? q.y - 106 : q.y - 16;
        const zw = q.modo === 'lam' ? 34 : 136, zh = q.modo === 'lam' ? 132 : 30;
        zona(g, zx, zy, zw, zh, 6);
        marcoFoco(g, zx - 3, zy - 3, zw + 6, zh + 6, 8);
        interactivo(g, rotuloFin(c, k));
        g.dataset.fin = c.id + ':' + k;
        capa.pinzaG[c.id + ':' + k] = g;
    }));
}
// pinza tumbada en la encimera: mandíbulas a la izquierda, el cable sale por la derecha
function cocoTumbado(p, x, y, color) {
    el('ellipse', { cx: x + 46, cy: y + 7, rx: 62, ry: 6, fill: '#16222c', opacity: .2, filter: 'url(#pB3)' }, p);
    K.cocodrilo(gg(p, { transform: `translate(${x},${y}) rotate(90) scale(.86 .9)` }), { color });
}
function rotuloFin(c, k) {
    const T = (s, o) => i18n.t(s, o), f = c.fin[k], col = T(c.color === 'rojo' ? 'roja' : 'negra');
    const q = f.tipo === 'coco' ? T('Pinza de cocodrilo {c}', { c: col }) : T('Clavija {c}', { c: col });
    let d = T('suelta');
    if (f.en && f.en.startsWith('lam')) { const v = E.vasos.find(q2 => q2.id === f.en.slice(4)); d = T('en la lámina de {m}', { m: T(NOMBRE_METAL[v.lam.metal]) }); }
    else if (f.en) d = T('en la borna {b}', { b: NOMBRE_BORNA[f.en] });
    return q + ', ' + d + '. ' + T('Arrástrala; Intro: llevarla al siguiente sitio.');
}
const NOMBRE_BORNA = { A10: '10A', mA: 'mA', COM: 'COM', VO: 'VΩ', Pi: 'izquierda del portarresistencias', Pd: 'derecha del portarresistencias' };

// ── Cables ─────────────────────────────────────────────────
// Trazado de un extremo hasta el suelo: lista de puntos [P0, c1, c2, P1, (c3, c4, P2)] (cúbicas encadenadas)
function tramo(q, sg, su) {
    const x = q.x, y = q.y;
    if (q.modo === 'lam') {   // sale por arriba de la funda y cae por fuera del vaso
        const d = q.slot === 0 ? -1 : 1, yc = y - 104, x0 = x + d * 46;
        return [[x, yc], [x, yc - 14], [x + d * 44, yc - 16], [x + d * 48, yc + 14], [x + d * 51, yc + 90], [x0 - d * 2, su - 4], [x0 + sg * 22, su]];
    }
    if (q.modo === 'borna') { const R = 30; return [[x, y], [x - sg * 2, y + (su - y) * .75], [x + sg * R * .2, su], [x + sg * R, su]]; }
    if (q.modo === 'mano') return [[x, y - 104 * (q.coco ? 1 : 0)], [x, y + 40], [x + sg * 10, su], [x + sg * 30, su]];
    // suelto en la encimera
    const e = q.coco ? 1 : sg;
    return [[x + (q.coco ? 92 : 0), y], [x + (q.coco ? 104 : 0) + e * 8, y], [x + (q.coco ? 104 : 0) + e * 14, su], [x + (q.coco ? 104 : 0) + e * 24, su]];
}
function trazoCable(c, su) {
    const a = Object.assign(posFin(c, 0), { coco: c.fin[0].tipo === 'coco' }), b = Object.assign(posFin(c, 1), { coco: c.fin[1].tipo === 'coco' });
    const sgA = b.x >= a.x ? 1 : -1, sgB = -sgA;
    const A = tramo(a, sgA, su), B = tramo(b, sgB, su);
    const pt = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
    let d = 'M' + pt(A[0]);
    for (let i = 1; i < A.length; i += 3) d += ' C' + pt(A[i]) + ' ' + pt(A[i + 1]) + ' ' + pt(A[i + 2]);
    const R = B.slice().reverse();
    d += ' L' + pt(R[0]);
    for (let i = 1; i < R.length; i += 3) d += ' C' + pt(R[i]) + ' ' + pt(R[i + 1]) + ' ' + pt(R[i + 2]);
    return d;
}
function renderCables() {
    vaciar(capa.cables);
    capa.trazo = {};
    capa.bananaG = {};
    E.cables.forEach((c, i) => {
        const g = K.cable(capa.cables, trazoCable(c, SU + [-3, 0, 3][i % 3]), c.color);
        capa.trazo[c.id] = g.trazo;
    });
    // clavijas: en las bornas (apiladas si hay dos) y sueltas
    const pila = {};
    E.cables.forEach(c => c.fin.forEach((f, k) => {
        if (f.tipo !== 'banana') return;
        const q = posFin(c, k);
        if (q.modo === 'mano') return;
        const g = gg(capa.cables);
        if (q.modo === 'borna') {
            const ya = pila[f.en]; pila[f.en] = c.color;
            const base = f.en.startsWith('P') ? capa.cables : g;
            LAB.clavijaOhm(g, { x: q.x, y: q.y, color: c.color, apilada: ya || null });
            zona(g, q.x - 14, q.y - 14, 28, 28, 14);
            marcoFoco(g, q.x - 16, q.y - 16, 32, 32, 16);
        } else {
            bananaTumbada(g, q.x, q.y, c.color);
            zona(g, q.x - 10, q.y - 12, 50, 24, 6);
            marcoFoco(g, q.x - 12, q.y - 14, 54, 28, 8);
        }
        interactivo(g, rotuloFin(c, k));
        g.dataset.fin = c.id + ':' + k;
        capa.bananaG[c.id + ':' + k] = g;
    }));
    renderMano();
    if (E.ver) prepararVer();
}
// clavija banana tumbada: cuerpo de 40 mm con la punta de latón hacia la izquierda
function bananaTumbada(p, x, y, color) {
    const C = { rojo: ['#c62f26', '#7d1710'], negro: ['#2a3036', '#060708'] }[color];
    el('ellipse', { cx: x + 22, cy: y + 6, rx: 30, ry: 4, fill: '#16222c', opacity: .2, filter: 'url(#pB3)' }, p);
    el('path', { d: `M${x - 9} ${y - 2} h12 v4 h-12 a2 2 0 0 1 0 -4 Z`, fill: 'url(#ohLatonV)', stroke: '#6a5219', 'stroke-width': .5 }, p);
    el('rect', { x: x + 2, y: y - 6, width: 38, height: 12, rx: 4, fill: C[0], stroke: C[1], 'stroke-width': .8 }, p);
    for (let i = 0; i < 6; i++) el('line', { x1: x + 8 + i * 4, y1: y - 5.5, x2: x + 8 + i * 4, y2: y + 5.5, stroke: C[1], 'stroke-width': .8, opacity: .5 }, p);
    el('rect', { x: x + 4, y: y - 4.5, width: 34, height: 2.4, rx: 1.2, fill: '#fff', opacity: .3 }, p);
}

// ── Lo que lleva el alumno en la mano ──────────────────────
function renderMano() {
    vaciar(capa.mano);
    const a = arrastre; if (!a) return;
    const p = capa.mano;
    if (a.que === 'fin') {
        const c = E.cables.find(q => q.id === a.c), f = c.fin[a.k];
        if (f.tipo === 'coco') K.cocodrilo(gg(p, { transform: `translate(${a.x},${a.y})` }), { color: c.color });
        else LAB.clavijaOhm(p, { x: a.x, y: a.y, color: c.color });
        if (a.cand) halo(p, a.cand.x, a.cand.y, f.tipo === 'coco' ? 22 : 18);
    } else if (a.que === 'puente') {
        puenteEn(p, a.x);
        p.lastChild.setAttribute('transform', `translate(${a.x},${a.y + HPU})`);
        if (a.cand) [-APU, APU].forEach(d => halo(p, a.cand.x + d, YRIM + 4, 22));
    } else if (a.que === 'vaso') {
        const v = E.vasos.find(q => q.id === a.id), s = SOLUCION[v.sol];
        const gv = gg(p, { transform: `translate(${a.x},${a.y})` });
        K.vaso3(gv, { V: v.V, color: s.color, op: s.op, lado: -1, rotulo: [s.formula, v.sol === 'KNO3' ? 'sat.' : '0,1 M'], dentro: gd => { if (v.lam) laminaEn(gd, v.lam, 0, 0, 5); } });
        if (a.cand != null) halo(p, SLOT[a.cand], Y - 8, 70);
    } else if (a.que === 'frasco') {
        frascoEn(p, E.frascos[a.i], a.x, a.y, 0);
        if (a.cand) halo(p, SLOT[a.cand.slot], YRIM, 60);
    } else if (a.que === 'peq') {
        const lam = E.peqSuelta;
        K.lamina(gg(p, { transform: `translate(${a.x},${a.y})` }), { metal: lam.metal, h: lam.peq ? HL_PEQ : HL, w: 50, semilla: 9 });
        if (a.cand) halo(p, SLOT[a.cand.slot] + LAMX[a.cand.slot], Y - 26 - HL, 30);
    }
}
function halo(p, x, y, r) {
    el('ellipse', { cx: x, cy: y, rx: r, ry: r * .5, fill: 'none', stroke: '#00a6d6', 'stroke-width': 3, opacity: .85, 'stroke-dasharray': '6 4' }, p);
}

// ── Portarresistencias y polímetro ─────────────────────────
function renderPorta() {
    vaciar(capa.porta);
    if (!E.porta) return;
    K.sombra3(capa.porta, XP, YP, 84, { op: .16 });
    el('rect', { x: XP - 100 * SP, y: YP - 132 * SP - 15, width: 200 * SP, height: 14, rx: 4, fill: '#fafbfc', stroke: '#aeb8c0', 'stroke-width': .8 }, capa.porta);
    txt(capa.porta, XP, YP - 132 * SP - 4, '100 Ω', { 'font-size': 11, 'font-weight': 800, 'text-anchor': 'middle', fill: '#23477a' });
    const g = gg(capa.porta, { transform: `translate(${XP},${YP}) scale(${SP})` });
    LAB.portaOhm(g, { x: 0, y: 0, bandas: ['marron', 'negro', 'marron', 'oro'] });
}
function renderPoli() {
    vaciar(capa.poli);
    K.sombra3(capa.poli, XM, Y + 10, 72, { op: .18 });
    const gp = K.pieza(capa.poli, XM, YM, S, { muro: false, reflejo: false });
    LAB.polimetroOhm(gp, { x: 0, y: 0, modo: E.selector, lectura: E.pantalla });
    // mando: se coge y se gira
    const g = gg(capa.poli);
    el('circle', { cx: C_SEL[0], cy: C_SEL[1], r: 34, fill: '#fff', opacity: 0 }, g);
    marcoFoco(g, C_SEL[0] - 50, C_SEL[1] - 50, 100, 100, 50);
    interactivo(g, i18n.t('Selector del polímetro: {m}. Gíralo arrastrando; flechas: cambiar de posición.', { m: i18n.t(LAB.MODOS_POLIMETRO[E.selector]) }), 'slider');
    capa.selector = g;
    // pantalla: zona para describir la lectura
    const pg = gg(capa.poli);
    zona(pg, XM - 56, YM - 268, 112, 62, 6);
    capa.pantallaG = pg;
}

// ── Lo que no se ve ────────────────────────────────────────
// Electrones por los cables, iones por el puente y una lupa sobre cada lámina de la pila.
let VER = null;
function prepararVer() {
    vaciar(capa.ver);
    VER = null;
    if (!E.ver) return;
    const p = capa.ver, C = E.circ || resolverCircuito(), T = (s, o) => i18n.t(s, o);
    VER = { e: [], iones: [], lupas: [], fase: 0 };
    // electrones en cada cable conectado por los dos extremos
    E.cables.forEach(c => {
        const pth = capa.trazo[c.id]; if (!pth) return;
        const L = pth.getTotalLength(), rama = C.ramas.find(r => r.que === c.id);
        const lista = [];
        for (let l = 10; l < L - 8; l += 22) lista.push({ l, nodo: K.particula(p, 0, 0, 4.2, 'e') });
        VER.e.push({ pth, L, lista, rama, a: nudoDe(c.fin[0]) });
    });
    // electrones también dentro de la resistencia (por su pista impresa)
    // iones del puente
    const pu = E.puente;
    if (pu && pu.donde === 'par') {
        const xp = xPuente(), gi = gg(p, { transform: `translate(${xp},${YPU})` });
        const tr = el('path', { d: K.puente(gg(p, { opacity: 0 }), { a: APU, h: HPU, etiqueta: false }).trazo, fill: 'none', stroke: 'none' }, gi);
        const Lp = tr.getTotalLength();
        for (let l = 30, k = 0; l < Lp - 26; l += 21, k++) {
            const esK = k % 2 === 0, n = K.particula(gi, 0, 0, 6.6, esK ? 'K' : 'NO3', { signo: esK ? '+' : '−' });
            VER.iones.push({ l, esK, n, tr, Lp });
        }
    }
    // lupas: sobre las dos láminas de la pila (o las que tengan pinza, si no hay puente)
    const pila = C.pila;
    let pares = [];
    if (pila) {
        const anodo = pila.E >= 0 ? pila.a : pila.b, catodo = pila.E >= 0 ? pila.b : pila.a;
        pares = [{ v: anodo, papel: 'ox' }, { v: catodo, papel: 'red' }].sort((x, y) => x.v.slot - y.v.slot);
    } else {
        pares = E.vasos.filter(v => v.lam && v.V > 0 && v.sol === v.lam.metal).filter(v => E.cables.some(c => c.fin.some(f => f.en === 'lam-' + v.id))).slice(0, 2).map(v => ({ v, papel: null }));
    }
    pares.forEach((q, i) => {
        const lx = LUPAS.x[i], ly = LUPAS.y, R = LUPAS.R, v = q.v, xl = SLOT[v.slot] + LAMX[v.slot];
        K.guia(p, xl - 8, Y - 100, 16, 16, lx, ly, R);
        const lado = q.v.slot === 0 || (pares.length === 2 && i === 0) ? 'izq' : 'der';
        let anim = null;
        K.lupa(p, { x: lx, y: ly, r: R, titulo: T('LÁMINA DE {m}', { m: T(NOMBRE_METAL[v.lam.metal]).toUpperCase() }), contenido: c => { anim = lupaElectrodo(c, R, { metal: v.lam.metal, papel: q.papel, lado }); } });
        VER.lupas.push(anim);
        const pie = { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#14202b', stroke: '#f2f5f7', 'stroke-width': 4, 'paint-order': 'stroke' };
        const pie2 = Object.assign({}, pie, { 'font-size': 15, 'font-weight': 500, fill: '#2a3843' });
        const m = v.lam.metal, ion = SOLUCION[m].ion === 'Ag1' ? 'Ag⁺' : m + '²⁺', ne = m === 'Ag' ? 'e⁻' : '2 e⁻';
        if (q.papel === 'ox') { txt(p, lx, ly + R + 28, `${m} → ${ion} + ${ne}`, pie); txt(p, lx, ly + R + 47, T('cede electrones: oxidación'), pie2); }
        else if (q.papel === 'red') { txt(p, lx, ly + R + 28, `${ion} + ${ne} → ${m}`, pie); txt(p, lx, ly + R + 47, T('gana electrones: reducción'), pie2); }
        else txt(p, lx, ly + R + 30, T('sin reacción: nada se mueve'), pie2);
    });
    // polos sobre las pinzas
    if (pila) {
        const neg = pila.E >= 0 ? pila.a : pila.b, pos = pila.E >= 0 ? pila.b : pila.a;
        [[neg, '−', '#14202b'], [pos, '+', '#b3261e']].forEach(q => {
            const t = topLamina(q[0]), dx = q[0].slot === 0 ? 34 : -34;
            el('circle', { cx: t[0] + dx, cy: t[1] - 46, r: 13, fill: '#fff', stroke: q[2], 'stroke-width': 2.2 }, p);
            txt(p, t[0] + dx, t[1] - 39.5, q[1], { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: q[2] });
        });
    }
    // leyenda
    const lx = 736, ly = 62, lw = 202, ley = gg(p);
    el('rect', { x: lx, y: ly, width: lw, height: 236, rx: 8, fill: '#fff', stroke: '#c8d0d6', opacity: .96, filter: 'url(#kSomb)' }, ley);
    txt(ley, lx + 12, ly + 24, T('LO QUE NO SE VE'), { 'font-size': 14, 'font-weight': 800, 'letter-spacing': 1 });
    K.particula(ley, lx + 20, ly + 48, 5.5, 'e');
    txt(ley, lx + 34, ly + 54, T('electrones'), { 'font-size': 15, 'font-weight': 650 });
    txt(ley, lx + 34, ly + 72, T('cada punto, muchísimos'), { 'font-size': 13.5, fill: '#4a5863' });
    txt(ley, lx + 34, ly + 88, T('avanzan ~1 mm por hora'), { 'font-size': 13.5, fill: '#4a5863' });
    K.particula(ley, lx + 20, ly + 112, 7, 'K', { signo: '+' }); txt(ley, lx + 34, ly + 118, 'K⁺', { 'font-size': 15, 'font-weight': 650 });
    K.particula(ley, lx + 84, ly + 112, 7, 'NO3', { signo: '−' }); txt(ley, lx + 98, ly + 118, 'NO₃⁻', { 'font-size': 15, 'font-weight': 650 });
    txt(ley, lx + 12, ly + 144, T('del puente: compensan la'), { 'font-size': 13.5, fill: '#4a5863' });
    txt(ley, lx + 12, ly + 160, T('carga, no reaccionan'), { 'font-size': 13.5, fill: '#4a5863' });
    el('line', { x1: lx + 12, y1: ly + 172, x2: lx + lw - 12, y2: ly + 172, stroke: '#dde3e8' }, ley);
    VER.estado = txt(ley, lx + 12, ly + 192, '', { 'font-size': 13.5, 'font-weight': 650, fill: '#14202b' });
    VER.estado2 = txt(ley, lx + 12, ly + 210, '', { 'font-size': 13.5, 'font-weight': 650, fill: '#14202b' });
    VER.estado3 = txt(ley, lx + 12, ly + 228, '', { 'font-size': 13.5, 'font-weight': 650, fill: '#14202b' });
    pintarVer(0);
}
// Mueve electrones e iones. La velocidad es proporcional a la corriente (2,61 mA → 16 px/s).
function pintarVer(dt) {
    if (!VER) return;
    const C = E.circ, T = (s, o) => i18n.t(s, o), mA = Math.abs(C.iPila) * 1000, k = 16 / 2.61;
    VER.e.forEach(c => {
        // la rama dice la corriente convencional de fin[0] a fin[1]; los electrones van al revés
        const i = c.rama ? c.rama.i * 1000 : 0;
        const vel = Math.abs(i) < 0.01 ? 0 : -Math.sign(i) * Math.min(40, Math.abs(i) * k);
        c.lista.forEach(q => {
            q.l = ((q.l + vel * dt) % c.L + c.L) % c.L;
            const pt = c.pth.getPointAtLength(q.l);
            q.nodo.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
        });
    });
    // en el puente los K⁺ van hacia el cátodo y los NO₃⁻ hacia el ánodo; el trazado va de la pata izquierda a la derecha
    const pila = C.pila;
    let kDer = 0;
    if (pila && mA > 0.01) { const cat = pila.E >= 0 ? pila.b : pila.a, otro = cat === pila.a ? pila.b : pila.a; kDer = cat.slot > otro.slot ? 1 : -1; }
    VER.iones.forEach(q => {
        const v = (q.esK ? 1 : -1) * kDer * Math.min(14, mA * 3);
        q.l = q.l + v * dt; if (q.l > q.Lp - 26) q.l = 30; if (q.l < 30) q.l = q.Lp - 26;
        const pt = q.tr.getPointAtLength(q.l);
        q.n.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
        q.n.setAttribute('opacity', Math.abs(pt.x) < 40 && pt.y < -HPU + 44 ? 0 : 1);   // no tapan la etiqueta
    });
    VER.fase += dt * Math.min(.6, mA * .2);
    VER.lupas.forEach(l => l && l.mover(VER.fase % 1, mA > 0.01));
    // texto del estado
    let a = '', b = '', c3 = '';
    if (!E.puente || E.puente.donde !== 'par' || !pila) { a = T('Sin puente salino no hay'); b = T('circuito: nada se mueve.'); }
    else if (mA < 0.01) { a = T('El voltímetro apenas deja'); b = T('pasar corriente: los'); c3 = T('electrones casi no se mueven.'); }
    else { a = T('Pasan {i} mA.', { i: i18n.num(mA, 2) }); const mg = mA * 600 / 96485 / 2 * 63.55; b = T('En 10 min: +{c} mg de {m}', { c: i18n.num(mg, 2), m: (pila.E >= 0 ? pila.b : pila.a).lam.metal }); c3 = T('y −{z} mg de {m}', { z: i18n.num(mA * 600 / 96485 / 2 * 65.38 * ((pila.E >= 0 ? pila.a : pila.b).lam.metal === 'Zn' ? 1 : 63.55 / 65.38), 2), m: (pila.E >= 0 ? pila.a : pila.b).lam.metal }); }
    VER.estado.textContent = a; VER.estado2.textContent = b; VER.estado3.textContent = c3;
}
// Lupa animada en la superficie de una lámina: la red del metal y lo que llega o sale de ella.
function lupaElectrodo(c, R, o) {
    const izq = o.lado === 'izq', s = izq ? 1 : -1, xs = 0, ra = 15, dy = ra * 1.732, m = o.metal;
    el('rect', { x: -R, y: -R, width: 2 * R, height: 2 * R, fill: m === 'Cu' && o.papel !== 'ox' ? '#d6e7f6' : '#edf3f6' }, c);
    let hueco = null;
    for (let j = -5; j <= 5; j++) {
        const y = j * dy, off = (Math.abs(j) % 2) * ra;
        for (let i = 0; i < 8; i++) {
            const x = xs - s * (ra + off + i * 2 * ra);
            if (Math.hypot(x, y) > R + ra) continue;
            if (j === 0 && i === 0) { hueco = [x, y]; if (o.papel) continue; }
            K.particula(c, x, y, ra, m);
        }
    }
    const lab = (x, y, t, col, anc) => txt(c, x, y, t, { 'text-anchor': anc || 'middle', 'font-size': 16, 'font-weight': 800, fill: col, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' });
    const ionT = SOLUCION[m].ion, ionTxt = { Zn2: 'Zn²⁺', Cu2: 'Cu²⁺', Ag1: 'Ag⁺' }[ionT], an = SOLUCION[m].anion;
    // disolución: cationes del metal y aniones, quietos
    K.particula(c, xs + s * 70, 64, 10, ionT); K.particula(c, xs + s * 40, -74, 10, ionT);
    K.particula(c, xs + s * 44, 50, an === 'SO4' ? 14 : 13, an); lab(xs + s * 44, 86, an === 'SO4' ? 'SO₄²⁻' : 'NO₃⁻', an === 'SO4' ? '#5a3500' : '#0f4a2a');
    if (o.papel === 'ox') { K.particula(c, xs + s * 80, -36, 13, 'NO3'); lab(xs + s * 80, -56, 'NO₃⁻', '#0f4a2a'); }
    if (o.papel === 'red') { K.particula(c, xs + s * 80, -30, 13, 'K'); lab(xs + s * 80, -2, 'K⁺', '#3a1670'); }
    const mov = gg(c), flechas = gg(c);
    const ne = m === 'Ag' ? 1 : 2;
    let ion = null, hueN = null, es = [];
    if (o.papel) {
        hueN = gg(mov); ion = gg(mov);
        for (let k = 0; k < ne; k++) es.push(gg(mov));
        if (o.papel === 'ox') { flecha(flechas, hueco[0] + s * 18, 0, hueco[0] + s * 50, 0, '#5d6b75'); flecha(flechas, hueco[0] - s * 33, -24, hueco[0] - s * 33, -46, '#a26d00'); lab(hueco[0] - s * 26, -58, i18n.t('e⁻ al hilo'), '#7a5200'); }
        else { flecha(flechas, hueco[0] + s * 62, 30, hueco[0] + s * 24, 8, '#2d6fbf'); flecha(flechas, hueco[0] - s * 33, -48, hueco[0] - s * 33, -26, '#a26d00'); lab(hueco[0] - s * 26, -60, i18n.t('e⁻ del hilo'), '#7a5200'); }
        lab(hueco[0] + s * 56, -20, ionTxt, { Zn2: '#1d2a33', Cu2: '#0b2a55', Ag1: '#1d2a33' }[ionT]);
    }
    el('line', { x1: xs, y1: -R, x2: xs, y2: R, stroke: '#000', 'stroke-width': .6, opacity: .12 }, c);
    let ultimo = -1;
    function mover(f, vivo) {
        flechas.setAttribute('opacity', vivo ? 1 : 0);
        if (!o.papel) return;
        const fq = Math.round(f * 60) / 60;
        if (fq === ultimo) return; ultimo = fq;
        [hueN, ion].concat(es).forEach(vaciar);
        const h = hueco;
        if (o.papel === 'ox') {
            // el átomo deja dos electrones y sale como ion; el hueco se ve punteado
            if (f < .25) K.particula(hueN, h[0], h[1], ra, m);
            else { K.particula(hueN, h[0], h[1], ra, m, { hueco: true }); const t = (f - .25) / .75; K.particula(ion, h[0] + s * (8 + t * 60), -t * 6, 10, ionT); ion.setAttribute('opacity', (1 - Math.max(0, t - .75) * 4).toFixed(2)); }
            es.forEach((e, k) => { const t = Math.max(0, f - .2) / .8; K.particula(e, h[0] - s * (12 + k * 16), h[1] + 10 - k * 18 - t * 80, 6, 'e', { signo: '−' }); e.setAttribute('opacity', (1 - Math.max(0, t - .7) * 3.3).toFixed(2)); });
        } else {
            // llega un ion y toma los electrones que bajan del hilo: queda como átomo del metal
            const t = Math.min(1, f / .7);
            if (f < .75) { K.particula(ion, h[0] + s * (70 - t * 66), 40 - t * 40, 10, ionT); K.particula(hueN, h[0], h[1], ra, m, { hueco: true }); }
            else K.particula(hueN, h[0], h[1], ra, m);
            es.forEach((e, k) => { if (f >= .75) return; K.particula(e, h[0] - s * (12 + k * 16), -90 + t * 80 + k * 14, 6, 'e', { signo: '−' }); });
        }
    }
    return { mover };
}
function flecha(p, x1, y1, x2, y2, col) { K.flecha(p, x1, y1, x2, y2, col, 2.4); }
