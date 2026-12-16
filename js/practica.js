'use strict';
// ============================================================
//  Pila Daniell · práctica de laboratorio
//  Estado, manejo del banco y bucle. El dibujo está en banco.js,
//  la química y el circuito en pila.js, y el guion y el cuaderno
//  en cuaderno.js.
//
//  Todo se coge y se arrastra: frascos, puente salino, vasos,
//  pinzas de cocodrilo, clavijas y el selector del polímetro. Las
//  láminas se lijan tocándolas. Nada se mide solo: el polímetro
//  marca lo que hay entre sus bornas según cómo esté montado.
// ============================================================

const REDUCIDO = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CLAVE_TEMA = 'sim-practica-pila-daniell-tema';

const E = {
    nivel: 'guiada', curso: 'eso', tema: 'claro', fijo: false,
    gafas: false, ver: false, selector: 'off', pantalla: null, lect: 0, estable: 0,
    vasos: [], frascos: [], puente: null, porta: true, cables: [], peqSuelta: null,
    anim: null, circ: null, aviso: null, bloqueado: false, panX: 206, tVer: 0, tCorriente: 0,
};
let ahora = 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const guiada = () => E.nivel === 'guiada';

function estadoInicial() {
    const eso = E.curso === 'eso';
    E.gafas = false; E.ver = false; E.selector = 'off'; E.pantalla = null; E.lect = 0; E.estable = 0;
    E.anim = null; E.aviso = null; E.tVer = 0; E.tCorriente = 0;
    if (eso) {
        E.vasos = [
            { id: 'zn', slot: 0, sol: 'Zn', V: 0, lam: { metal: 'Zn', lijada: false } },
            { id: 'cu', slot: 1, sol: 'Cu', V: 0, lam: { metal: 'Cu', lijada: false } },
            { id: 'k', slot: 2, sol: 'KNO3', V: 150, lam: null },
        ];
        E.frascos = ['Zn', 'Cu'];
        E.puente = { donde: 'kno3' };
        E.peqSuelta = { metal: 'Zn', peq: true, lijada: true };
    } else {
        E.vasos = [
            { id: 'zn', slot: 0, sol: 'Zn', V: 150, lam: { metal: 'Zn', lijada: false } },
            { id: 'cu', slot: 1, sol: 'Cu', V: 150, lam: { metal: 'Cu', lijada: false } },
            { id: 'ag', slot: 2, sol: 'Ag', V: 150, lam: { metal: 'Ag', lijada: false } },
        ];
        E.frascos = ['Cu', 'Ag'];
        E.puente = { donde: 'par', par: [0, 1] };
        E.peqSuelta = null;
    }
    E.porta = true;
    E.cables = [
        { id: 'negro', color: 'negro', fin: [{ tipo: 'banana', en: 'COM' }, { tipo: 'coco', en: null, x: 250, y: 652 }] },
        { id: 'rojo', color: 'rojo', fin: [{ tipo: 'banana', en: 'VO' }, { tipo: 'coco', en: null, x: 410, y: 657 }] },
        { id: 'negro2', color: 'negro', fin: [{ tipo: 'banana', en: null, x: 572, y: 655 }, { tipo: 'banana', en: null, x: 612, y: 661 }] },
    ];
    E.circ = resolverCircuito();
}

// ── Dónde puede ir cada cosa ───────────────────────────────
const vasoDe = id => E.vasos.find(v => v.id === id);
const ocupaLam = (v, menos) => E.cables.some(c => c.fin.some((f, k) => f.en === 'lam-' + v.id && !(menos && menos[0] === c.id && menos[1] === k)));
const ocupaBorna = (b, menos) => E.cables.reduce((n, c) => n + c.fin.filter((f, k) => f.en === b && !(menos && menos[0] === c.id && menos[1] === k)).length, 0);
const tienePinza = v => E.cables.some(c => c.fin.some(f => f.en === 'lam-' + v.id));
function sitiosFin(c, k) {
    const f = c.fin[k], out = [];
    if (f.tipo === 'coco') E.vasos.forEach(v => { if (v.lam && !ocupaLam(v, [c.id, k])) { const t = topLamina(v); out.push({ en: 'lam-' + v.id, x: t[0], y: t[1] }); } });
    else ['COM', 'VO', 'mA', 'A10', 'Pi', 'Pd'].forEach(b => { if ((b[0] !== 'P' || E.porta) && ocupaBorna(b, [c.id, k]) < 2) out.push({ en: b, x: BORNA[b][0], y: BORNA[b][1] }); });
    return out;
}
function paresPuente() {
    const out = [];
    for (let i = 0; i < 2; i++) { const a = vasoEnSlot(i), b = vasoEnSlot(i + 1); if (a && b && a.V > 0 && b.V > 0) out.push({ donde: 'par', par: [i, i + 1], x: (SLOT[i] + SLOT[i + 1]) / 2 }); }
    const k = vasoKNO3(); if (k) out.push({ donde: 'kno3', x: SLOT[k.slot] });
    return out;
}
const puenteEnVaso = v => E.puente && ((E.puente.donde === 'par' && E.puente.par.includes(v.slot)) || (E.puente.donde === 'kno3' && v.sol === 'KNO3'));
function vasoMovible(v, avisar) {
    if (puenteEnVaso(v)) { if (avisar) aviso(i18n.t('Quita antes el puente salino de ese vaso.')); return false; }
    if (tienePinza(v)) { if (avisar) aviso(i18n.t('Quita antes la pinza de la lámina.')); return false; }
    return true;
}

// ── Acciones ───────────────────────────────────────────────
function ponerFin(c, k, sitio) {
    const f = c.fin[k];
    if (sitio && sitio.en) { f.en = sitio.en; delete f.x; delete f.y; }
    else { f.en = null; f.x = clamp(sitio.x, 236, f.tipo === 'coco' ? 620 : 700); f.y = clamp(sitio.y, 650, 662); }
    cambioMontaje();
    const T = (s, o) => i18n.t(s, o);
    if (f.en) anunciar(rotuloFin(c, k).split('. ')[0] + '.');
    // avisos de seguridad del polímetro
    if (f.tipo === 'banana' && f.en === 'A10' && guiada()) aviso(T('La borna 10A es para corrientes grandes: aquí basta la borna mA.'));
}
function lijar(v) {
    if (!v || !v.lam) return;
    if (E.anim) return;
    if (v.lam.lijada) { aviso(i18n.t('Esta lámina ya está lijada.')); return; }
    if (!E.gafas) { aviso(i18n.t('Ponte antes las gafas y los guantes: botón «Gafas y guantes».')); return; }
    if (tienePinza(v)) { aviso(i18n.t('Quita antes la pinza de la lámina.')); return; }
    E.anim = { que: 'lijar', vaso: v.id, t: 0 };
    anunciar(i18n.t('Lijas la lámina de {m} hasta que brilla.', { m: i18n.t(NOMBRE_METAL[v.lam.metal]) }));
}
function llenar(i, v) {
    const sol = E.frascos[i], T = (s, o) => i18n.t(s, o);
    if (E.anim) return false;
    if (!v) return false;
    if (!E.gafas) { aviso(T('Ponte antes las gafas y los guantes: botón «Gafas y guantes».')); return false; }
    if (v.V > 0) { aviso(T('Ese vaso ya tiene 150 mL.')); return false; }
    if (v.lam && v.lam.metal !== sol) { aviso(T('Cada metal va en la disolución de sus propios iones: la lámina de {m} va en {f}.', { m: T(NOMBRE_METAL[v.lam.metal]), f: SOLUCION[v.lam.metal].formula })); return false; }
    E.anim = { que: 'llenar', frasco: i, vaso: v.id, t: 0, V: 0 };
    renderFrascos();
    anunciar(T('Echas 150 mL de {f} en el vaso.', { f: SOLUCION[sol].formula }));
    return true;
}
function moverVaso(v, slot) {
    if (slot === v.slot) return;
    const otro = vasoEnSlot(slot);
    if (otro && !vasoMovible(otro, true)) return;
    if (otro) otro.slot = v.slot;
    v.slot = slot;
    cambioMontaje();
    anunciar(i18n.t('Vaso cambiado de sitio.'));
}
function moverPuente(sitio) {
    if (!sitio) return;
    const p = E.puente;
    if (sitio.donde === 'par') {
        const a = vasoEnSlot(sitio.par[0]), b = vasoEnSlot(sitio.par[1]);
        if (a.sol === 'KNO3' || b.sol === 'KNO3') { aviso(i18n.t('El puente une dos semipilas: cada pata en un vaso con su lámina.')); return; }
        E.puente = { donde: 'par', par: sitio.par };
        anunciar(i18n.t('Puente salino puesto entre los dos vasos.'));
    } else if (sitio.donde === 'mesa') { E.puente = { donde: 'mesa' }; anunciar(i18n.t('Dejas el puente salino en la encimera.')); }
    else { E.puente = { donde: 'kno3' }; anunciar(i18n.t('Puente salino guardado en el vaso de KNO₃.')); }
    if (p.donde === 'par' && E.puente.donde === 'par' && (p.par[0] !== E.puente.par[0]) && E.curso === 'bach' && guiada()) aviso(i18n.t('Antes de cambiarlo de vasos, el técnico aclara las patas del puente con agua destilada.'));
    cambioMontaje();
}
function cambiarLamina(v) {
    const T = (s, o) => i18n.t(s, o), s = E.peqSuelta;
    if (!s || !v || !v.lam || v.lam.metal !== s.metal) { aviso(T('Esta lámina es de cinc: va en el vaso de cinc.')); return; }
    if (tienePinza(v)) { aviso(T('Quita antes la pinza de la lámina.')); return; }
    const vieja = v.lam;
    v.lam = Object.assign({}, s);
    E.peqSuelta = vieja;
    cambioMontaje(); renderMesa();
    anunciar(T(v.lam.peq ? 'Has puesto la lámina pequeña en el vaso de cinc.' : 'Has vuelto a poner la lámina grande.'));
}
function girarSelector(id) {
    if (E.selector === id) return;
    E.selector = id;
    if (ES_V(id) !== ES_V(E.selAnt) || ES_A(id) !== ES_A(E.selAnt)) E.lect = 0;
    E.selAnt = id; E.estable = 0;
    renderPoli();
    anunciar(i18n.t('Selector en {m}.', { m: i18n.t(LAB.MODOS_POLIMETRO[id]) }));
    if (guiada()) actualizarInterfaz();
}
function ponerGafas() {
    E.gafas = !E.gafas;
    actualizarMandos();
    anunciar(i18n.t(E.gafas ? 'Te pones las gafas y los guantes.' : 'Te quitas las gafas y los guantes.'));
    if (guiada()) actualizarInterfaz();
}
function alternarVer() {
    E.ver = !E.ver;
    renderCartel(); prepararVer();
    actualizarMandos();
    anunciar(i18n.t(E.ver ? 'Lo que no se ve: electrones por los cables e iones por el puente.' : 'Vuelves a ver el banco como en el laboratorio.'));
    if (guiada()) actualizarInterfaz();
}
function cambioMontaje() {
    E.circ = resolverCircuito(); E.estable = 0;
    renderVasos(); renderCables();
    if (guiada()) actualizarInterfaz();
}

// ── Animaciones ────────────────────────────────────────────
function avanzarAnim(dt) {
    const a = E.anim; if (!a) return;
    a.t += dt * (REDUCIDO ? 3 : 1);
    if (a.que === 'lijar') {
        if (a.t >= 2) { vasoDe(a.vaso).lam.lijada = true; E.anim = null; renderVasos(); renderCables(); E.circ = resolverCircuito(); if (guiada()) actualizarInterfaz(); }
        else renderVasos();
    } else if (a.que === 'llenar') {
        const v = vasoDe(a.vaso);
        a.V = 150 * clamp((a.t - .6) / 1.4, 0, 1);
        if (a.t >= 2.4) { v.V = 150; E.anim = null; vaciar(capa.anim); renderFrascos(); renderVasos(); renderCables(); E.circ = resolverCircuito(); if (guiada()) actualizarInterfaz(); return; }
        renderVasos(); dibujarVertido(a, v);
    }
}
// el frasco sube, se inclina sobre el vaso y la boca queda sobre el borde; cae un chorro
function dibujarVertido(a, v) {
    vaciar(capa.anim);
    const x0 = FRASCOS_X[a.frasco], f = clamp(a.t / .6, 0, 1), sal = clamp((a.t - 2.05) / .35, 0, 1), k = f - sal;
    const giro = 104 * clamp((a.t - .45) / .3, 0, 1) * (1 - sal), r = giro * Math.PI / 180, L = 156;
    const xb = SLOT[v.slot] - 46 - L * Math.sin(104 * Math.PI / 180), yb = YRIM - 8 + L * Math.cos(104 * Math.PI / 180);
    const x = x0 + (xb - x0) * k, y = Y + (yb - Y) * k;
    const sol = E.frascos[a.frasco], D = SOLUCION[sol];
    if (a.t > .75 && a.t < 2.05) {
        const bx = x + L * Math.sin(r) + 4, by = y - L * Math.cos(r) + 4, yl = Y - 6 - 2 * a.V * 0.285;
        const d = `M${bx.toFixed(1)} ${by.toFixed(1)} C${bx + 8} ${by + 8} ${bx + 10} ${by + 26} ${bx + 10} ${yl}`;
        el('path', { d, fill: 'none', stroke: sol === 'Cu' ? '#2f86d6' : '#bcd3e2', 'stroke-width': 6, opacity: sol === 'Cu' ? .8 : .75, 'stroke-linecap': 'round' }, capa.anim);
        el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 1.4, opacity: .8, transform: 'translate(-1.4 0)' }, capa.anim);
    }
    frascoEn(capa.anim, sol, x, y, giro, a.t > .3 && a.t < 2.3);
}

// ── Avisos ─────────────────────────────────────────────────
function aviso(texto) { E.aviso = { txt: texto, t: ahora }; anunciar(texto); }
let ultimoAnuncio = '';
function anunciar(texto) {
    const a = document.getElementById('anuncio');
    a.textContent = texto === ultimoAnuncio ? texto + ' ' : texto;
    ultimoAnuncio = a.textContent;
}
let chipAnterior = '';
function textoEstado() {
    const C = E.circ, T = (s, o) => i18n.t(s, o), m = E.selector, pila = C.pila;
    if (m === 'off') return null;
    const conectado = b => E.cables.some(c => c.fin.some(f => f.en === b) && c.fin.some(f => f.en && f.en.startsWith('lam')));
    if (ES_V(m)) {
        if (!(conectado('COM') && conectado('VO'))) return null;
        if (!pila) return [T('! Sin puente salino: {v} V', { v: i18n.num(0, 2) }), 'aviso'];
        if (pila.sucias) return [T('! La lectura no se queda quieta: ¿están lijadas las láminas?'), 'aviso'];
        if (E.estable > .8) return [T('✓ Lectura estable: {v} V', { v: i18n.num(Math.round(E.lect * 100) / 100, 2) }), 'bien'];
        return [T('La lectura se está estabilizando…'), 'info'];
    }
    if (ES_A(m)) {
        const mA = Math.abs(C.iPila) * 1000;
        if (mA > 0.01) {
            if (!E.circ.ramas.some(r => r.que === 'R' && Math.abs(r.i) > 1e-6)) return [T('! Amperímetro sin resistencia: la pila está en cortocircuito'), 'aviso'];
            return [T('✓ Circula corriente: {i} mA', { i: i18n.num(mA, 2) }), 'bien'];
        }
    }
    return null;
}
function renderChip() {
    const chip = document.getElementById('chip');
    if (E.aviso && ahora - E.aviso.t > 5200) E.aviso = null;
    const est = E.aviso ? [E.aviso.txt, 'aviso'] : textoEstado();
    const txt = est ? est[0] : '', clase = est ? est[1] : '';
    if (txt + clase === chipAnterior) return;
    chipAnterior = txt + clase;
    chip.hidden = !txt; chip.className = 'estado ' + clase; chip.textContent = txt;
}
function describirInstrumentos() {
    const T = (s, o) => i18n.t(s, o), partes = [];
    partes.push(T('Polímetro: selector en {m}; pantalla {p}.', { m: T(LAB.MODOS_POLIMETRO[E.selector]), p: E.pantalla == null ? T('apagada') : E.pantalla.replace('.', i18n.lang === 'en' ? '.' : ',') }));
    E.vasos.forEach(v => partes.push(rotuloVaso(v).split('. ')[0] + '.'));
    partes.push(E.puente.donde === 'mesa' ? T('El puente salino está en la encimera.') : E.puente.donde === 'par' ? T('El puente salino une los vasos de los sitios {a} y {b}.', { a: E.puente.par[0] + 1, b: E.puente.par[1] + 1 }) : T('El puente salino está guardado en KNO₃.'));
    E.cables.forEach(c => c.fin.forEach((f, k) => partes.push(rotuloFin(c, k).split('. ')[0] + '.')));
    aviso(partes.join(' '));
}

// ── Parámetros del enlace ──────────────────────────────────
function leerParametros() {
    const p = new URLSearchParams(location.search);
    if (p.get('nivel') === 'libre') E.nivel = 'libre';
    if (/^bach/i.test(p.get('curso') || '')) E.curso = 'bach';
    E.fijo = p.get('fijo') === '1';
    let tema = p.get('tema');
    const valido = t => ['claro', 'oscuro', 'contraste'].includes(t);
    if (!valido(tema)) { try { tema = localStorage.getItem(CLAVE_TEMA); } catch (e) { tema = null; } }
    if (valido(tema)) E.tema = tema;
}
function enlaceClase() {
    const u = new URL(location.href), p = new URLSearchParams();
    if (i18n.lang !== 'es') p.set('lang', i18n.lang);
    p.set('nivel', E.nivel); p.set('curso', E.curso); p.set('fijo', 1);
    u.search = p.toString(); u.hash = '';
    return u.toString();
}

// ── Empezar ────────────────────────────────────────────────
function reiniciar() {
    estadoInicial();
    arrastre = null;
    cuadernoNuevo();
    dibujarBanco();
    pasoAnterior = -1;
    actualizarMandos();
    actualizarInterfaz();
}

// ── Bucle ──────────────────────────────────────────────────
let previo = 0, pasoAnterior = -1;
function tic(t) {
    ahora = t;
    const dt = Math.min(0.05, Math.max(0, (t - previo) / 1000 || 0));
    previo = t;
    if (!E.bloqueado) {
        avanzarAnim(dt);
        E.circ = resolverCircuito();
        // la pantalla sigue a la magnitud con algo de retraso, como un aparato de verdad
        const real = magnitudPolimetro(E.circ);
        if (real == null) { E.lect = 0; E.estable = 0; }
        else {
            const antes = E.lect;
            E.lect += (real - E.lect) * (1 - Math.exp(-dt / .25));
            const paso = E.selector === 'V2' ? .0005 : .005;
            E.estable = Math.abs(real - E.lect) < paso && Math.abs(E.lect - antes) < paso * .3 ? E.estable + dt : 0;
        }
        const pant = real == null ? textoPantalla(E.selector, 0) : textoPantalla(E.selector, E.lect);
        if (pant !== E.pantalla) { E.pantalla = pant; renderPoli(); }
        // cuánto rato se ha mirado lo que no se ve con corriente
        const mA = Math.abs(E.circ.iPila) * 1000;
        if (E.ver && mA > 0.5) E.tVer += dt;
        if (E.ver) pintarVer(dt);
        registrarLectura();
        try {
            const paso = pasoActual();
            if (paso !== pasoAnterior) { pasoAnterior = paso; actualizarInterfaz(); }
        } catch (err) { console.error(err); }
        renderPulso();
    }
    renderChip();
    requestAnimationFrame(tic);
}
// Halo sobre lo que pide el paso del guion
let pulsoAnt = '';
function renderPulso() {
    const q = guiada() ? objetoDelPaso() : null, k = q ? q.join() : '';
    if (k === pulsoAnt) return;
    pulsoAnt = k; vaciar(capa.pulso);
    if (!q) return;
    el('circle', { cx: q[0], cy: q[1], r: q[2] || 26, fill: 'none', stroke: '#00a6d6', 'stroke-width': 3 }, capa.pulso);
}

// ── Ratón, dedo y teclado ──────────────────────────────────
let arrastre = null;
function puntoBanco(e) {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
}
function objetoEn(e) {
    const t = e.target.closest ? e.target.closest('[data-fin],[data-lam],[data-vaso],[data-frasco]') : null;
    if (capa.selector && capa.selector.contains(e.target)) return { que: 'selector' };
    if (capa.puenteG && capa.puenteG.contains(e.target)) return { que: 'puente' };
    if (capa.peqG && capa.peqG.contains(e.target)) return { que: 'peq' };
    if (!t) return null;
    if (t.dataset.fin) { const q = t.dataset.fin.split(':'); return { que: 'fin', c: q[0], k: +q[1] }; }
    if (t.dataset.lam) return { que: 'lam', id: t.dataset.lam };
    if (t.dataset.vaso) return { que: 'vaso', id: t.dataset.vaso };
    if (t.dataset.frasco != null) return { que: 'frasco', i: +t.dataset.frasco };
    return null;
}
function angSelector(q) {
    let a = Math.atan2(q.x - C_SEL[0], -(q.y - C_SEL[1])) * 180 / Math.PI; if (a < 0) a += 360;
    let mejor = SELECTOR[0], d0 = 999;
    SELECTOR.forEach(s => { let d = Math.abs(s.a - a); d = Math.min(d, 360 - d); if (d < d0) { d0 = d; mejor = s; } });
    return mejor.id;
}
function candidato(a) {
    const d = (x, y) => Math.hypot(a.x - x, a.y - y);
    if (a.que === 'fin') {
        const c = E.cables.find(q => q.id === a.c);
        let mejor = null, dm = c.fin[a.k].tipo === 'coco' ? 46 : 26;
        sitiosFin(c, a.k).forEach(s => { const q = d(s.x, s.y); if (q < dm) { dm = q; mejor = s; } });
        return mejor;
    }
    if (a.que === 'puente') {
        let mejor = null, dm = 70;
        paresPuente().forEach(s => { const q = Math.abs(a.x - s.x); if (q < dm && a.y < YRIM - 60) { dm = q; mejor = s; } });
        return mejor;
    }
    if (a.que === 'vaso') {
        let mejor = null, dm = 80;
        SLOT.forEach((x, i) => { const q = Math.abs(a.x - x); if (q < dm) { dm = q; mejor = i; } });
        return mejor;
    }
    if (a.que === 'frasco') {
        let mejor = null, dm = 90;
        E.vasos.forEach(v => { const q = Math.abs(a.x + 20 - SLOT[v.slot]); if (q < dm && a.y < Y - 60 && v.sol !== 'KNO3') { dm = q; mejor = v; } });
        return mejor;
    }
    if (a.que === 'peq') {
        let mejor = null, dm = 70;
        E.vasos.forEach(v => { if (v.lam && v.lam.metal === 'Zn') { const q = Math.abs(a.x - SLOT[v.slot] - LAMX[v.slot]); if (q < dm) { dm = q; mejor = v; } } });
        return mejor;
    }
    return null;
}
function prepararPuntero() {
    const cont = document.getElementById('lienzo');
    cont.addEventListener('pointerdown', e => {
        if (E.bloqueado || E.anim) return;
        const o = objetoEn(e); if (!o) return;
        const q = puntoBanco(e);
        arrastre = Object.assign(o, { x0: q.x, y0: q.y, x: q.x, y: q.y, movido: false, id2: e.pointerId });
        if (o.que === 'selector') { girarSelector(angSelector(q)); }
        try { cont.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
        cont.classList.add('cogiendo');
        e.preventDefault();
    });
    cont.addEventListener('pointermove', e => {
        const a = arrastre; if (!a || e.pointerId !== a.id2) return;
        const q = puntoBanco(e);
        if (!a.movido && Math.hypot(q.x - a.x0, q.y - a.y0) < 6) return;
        if (!a.movido) {
            a.movido = true;
            if (a.que === 'lam') { arrastre = null; return; }
            if (a.que === 'vaso' && !vasoMovible(vasoDe(a.id), true)) { arrastre = null; return; }
            if (a.que === 'frasco') renderFrascos();
            if (a.que === 'vaso' || a.que === 'puente') renderVasos();
            if (a.que === 'peq') renderMesa();
        }
        a.x = q.x; a.y = q.y;
        if (a.que === 'selector') { girarSelector(angSelector(q)); return; }
        a.cand = candidato(a);
        if (a.que === 'fin') { renderVasos(); renderCables(); }
        else renderMano();
    });
    const fin = e => {
        const a = arrastre; if (!a || (e.pointerId != null && e.pointerId !== a.id2)) return;
        arrastre = null; cont.classList.remove('cogiendo');
        vaciar(capa.mano);
        if (a.que === 'selector') return;
        if (!a.movido) {   // un toque
            if (a.que === 'lam') lijar(vasoDe(a.id));
            else if (a.que === 'frasco') llenarAuto(a.i);
            else if (a.que === 'peq') cambiarLaminaAuto();
            else if (a.que === 'fin') siguienteSitio(a.c, a.k);
            return;
        }
        if (a.que === 'fin') {
            const c = E.cables.find(q => q.id === a.c);
            ponerFin(c, a.k, a.cand || { x: a.x - (c.fin[a.k].tipo === 'coco' ? 0 : 10), y: a.y });
        } else if (a.que === 'puente') { if (a.cand) moverPuente(a.cand); else if (E.curso === 'bach') moverPuente({ donde: 'mesa' }); else { aviso(i18n.t('El puente va con una pata en cada vaso, o guardado en el KNO₃.')); renderVasos(); } }
        else if (a.que === 'vaso') { const v = vasoDe(a.id); if (a.cand != null) moverVaso(v, a.cand); renderVasos(); renderCables(); }
        else if (a.que === 'frasco') { if (!(a.cand && llenar(a.i, a.cand))) renderFrascos(); }
        else if (a.que === 'peq') { if (a.cand) cambiarLamina(a.cand); renderMesa(); }
        if (guiada()) actualizarInterfaz();
    };
    cont.addEventListener('pointerup', fin);
    cont.addEventListener('pointercancel', fin);
    // en el móvil, touch-action no basta dentro de un SVG: sin esto la página se desplaza y el gesto se cancela
    const coge = e => e.target.closest && e.target.closest('.coger');
    cont.addEventListener('touchstart', e => { if (coge(e)) e.preventDefault(); }, { passive: false });
    cont.addEventListener('touchmove', e => { if (arrastre) e.preventDefault(); }, { passive: false });
}
function llenarAuto(i) {
    const sol = E.frascos[i], v = E.vasos.find(q => q.lam && q.lam.metal === sol && q.V === 0) || E.vasos.find(q => q.lam && q.lam.metal === sol);
    if (!v) { aviso(i18n.t('Todos los vasos de este metal ya tienen disolución.')); return; }
    llenar(i, v);
}
function cambiarLaminaAuto() { cambiarLamina(E.vasos.find(v => v.lam && v.lam.metal === 'Zn')); }
// Intro en una pinza o una clavija: la lleva al siguiente sitio libre (y al final, a la encimera)
function siguienteSitio(cid, k) {
    const c = E.cables.find(q => q.id === cid), f = c.fin[k], s = sitiosFin(c, k);
    const i = s.findIndex(q => q.en === f.en);
    const sig = i < 0 ? s[0] : s[i + 1];
    if (sig) ponerFin(c, k, sig);
    else ponerFin(c, k, { x: f.tipo === 'coco' ? (cid === 'rojo' ? 410 : 250) : 572 + k * 40, y: 655 });
    const g = (capa.pinzaG && capa.pinzaG[cid + ':' + k]) || (capa.bananaG && capa.bananaG[cid + ':' + k]);
    if (g) g.focus({ preventScroll: true });
}
function prepararTeclado() {
    document.getElementById('lienzo').addEventListener('keydown', e => {
        const t = e.target;
        if (capa.selector && t === capa.selector) {
            const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
            if (d) { const i = SELECTOR.findIndex(s => s.id === E.selector); girarSelector(SELECTOR[(i + d + SELECTOR.length) % SELECTOR.length].id); capa.selector.focus({ preventScroll: true }); e.preventDefault(); }
            return;
        }
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        const foco = sel => { const n = sel && document.querySelector(sel); if (n) n.focus({ preventScroll: true }); };
        if (t.dataset.fin) { const q = t.dataset.fin.split(':'); siguienteSitio(q[0], +q[1]); return; }
        if (t.dataset.lam) { lijar(vasoDe(t.dataset.lam)); return; }
        if (t.dataset.frasco != null) { llenarAuto(+t.dataset.frasco); return; }
        if (t.dataset.vaso) {
            const v = vasoDe(t.dataset.vaso);
            if (vasoMovible(v, true)) { const libres = [0, 1, 2].filter(i => i !== v.slot && (!vasoEnSlot(i) || vasoMovible(vasoEnSlot(i)))); if (libres.length) moverVaso(v, libres.find(i => i > v.slot) ?? libres[0]); }
            foco(`[data-vaso="${v.id}"]`);
            return;
        }
        if (capa.puenteG && t === capa.puenteG) {
            const s = paresPuente().filter(q => q.donde === 'kno3' || (vasoEnSlot(q.par[0]).sol !== 'KNO3' && vasoEnSlot(q.par[1]).sol !== 'KNO3'));
            if (E.curso === 'bach') s.push({ donde: 'mesa' });
            const i = s.findIndex(q => q.donde === E.puente.donde && (q.donde !== 'par' || q.par[0] === E.puente.par[0]));
            if (s.length) moverPuente(s[(i + 1) % s.length]);
            if (capa.puenteG) capa.puenteG.focus({ preventScroll: true });
            return;
        }
        if (capa.peqG && t === capa.peqG) { cambiarLaminaAuto(); return; }
    });
}

// ── Botones y cabecera ─────────────────────────────────────
function actualizarMandos() {
    document.querySelectorAll('button[data-parte]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.parte === 'der') === (E.panX > 100)));
    document.querySelectorAll('.btn-ver').forEach(b => b.setAttribute('aria-pressed', String(E.ver)));
    document.querySelectorAll('.btn-gafas').forEach(b => b.setAttribute('aria-pressed', String(E.gafas)));
}
function setNivel(n) {
    E.nivel = n;
    document.body.classList.toggle('nivel-guiada', n === 'guiada');
    document.body.classList.toggle('nivel-libre', n === 'libre');
    document.getElementById('nivel-guiada').setAttribute('aria-pressed', n === 'guiada');
    document.getElementById('nivel-libre').setAttribute('aria-pressed', n === 'libre');
}
function setCurso(c) {
    E.curso = c;
    document.body.classList.toggle('curso-eso', c === 'eso');
    document.body.classList.toggle('curso-bach', c === 'bach');
    document.getElementById('curso-eso').setAttribute('aria-pressed', c === 'eso');
    document.getElementById('curso-bach').setAttribute('aria-pressed', c === 'bach');
    document.getElementById('montaje').textContent = i18n.t(c === 'eso' ? 'Pila Zn | Cu' : 'Semipilas de Zn, Cu y Ag');
}
function setTema(tema, guardar) {
    E.tema = tema;
    document.body.dataset.tema = tema;
    document.querySelectorAll('.menu-temas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tema === tema));
    if (guardar) { try { localStorage.setItem(CLAVE_TEMA, tema); } catch (e) { /* sin almacenamiento */ } }
}
function actualizarInterfaz() {
    renderGuion();
    renderCuaderno();
    document.getElementById('libre-problema').textContent = i18n.t(E.curso === 'eso' ? 'Pila Zn | Cu · 4.º ESO' : 'Semipilas de Zn, Cu y Ag · Bachillerato');
}
function prepararControles() {
    document.body.classList.toggle('fijo', E.fijo);
    const cambiarNivel = n => { if (E.nivel === n || E.fijo) return; setNivel(n); reiniciar(); };
    document.getElementById('nivel-guiada').addEventListener('click', () => cambiarNivel('guiada'));
    document.getElementById('nivel-libre').addEventListener('click', () => cambiarNivel('libre'));
    const cambiarCurso = c => { if (E.curso === c || E.fijo) return; setCurso(c); reiniciar(); };
    document.getElementById('curso-eso').addEventListener('click', () => cambiarCurso('eso'));
    document.getElementById('curso-bach').addEventListener('click', () => cambiarCurso('bach'));
    document.getElementById('btn-reiniciar').addEventListener('click', reiniciar);
    document.querySelectorAll('button[data-parte]').forEach(b => b.addEventListener('click', () => { E.panX = b.dataset.parte === 'der' ? 206 : 0; ajustar(); actualizarMandos(); }));
    document.querySelectorAll('.btn-ver').forEach(b => b.addEventListener('click', alternarVer));
    document.querySelectorAll('.btn-gafas').forEach(b => b.addEventListener('click', ponerGafas));

    // menú de ajustes
    const menu = document.getElementById('menu-ajustes'), bAj = document.getElementById('btn-ajustes');
    const cerrar = () => { menu.hidden = true; bAj.setAttribute('aria-expanded', 'false'); };
    bAj.addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; bAj.setAttribute('aria-expanded', String(!menu.hidden)); });
    document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) cerrar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { cerrar(); bAj.focus(); } });
    menu.querySelectorAll('.menu-temas button').forEach(b => b.addEventListener('click', () => setTema(b.dataset.tema, true)));
    document.getElementById('btn-describir').addEventListener('click', () => { describirInstrumentos(); cerrar(); });
    document.getElementById('btn-enlace').addEventListener('click', () => {
        const url = enlaceClase(), nota = document.getElementById('nota-enlace');
        const hecho = () => { nota.textContent = i18n.t('Enlace copiado.'); anunciar(i18n.t('Enlace copiado.')); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(hecho, () => { nota.textContent = url; });
        else nota.textContent = url;
    });
    document.getElementById('btn-pantalla').addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    });
    const sello = document.getElementById('sello');
    if (['en', 'ca', 'eu', 'gl'].includes(i18n.lang)) sello.href = 'https://simulaciencia.es/' + i18n.lang + '/';

    // pestañas del móvil
    const pest = p => {
        document.body.dataset.pestana = p;
        document.getElementById('tab-guion').setAttribute('aria-selected', p === 'guion');
        document.getElementById('tab-cuaderno').setAttribute('aria-selected', p === 'cuaderno');
    };
    document.getElementById('tab-guion').addEventListener('click', () => pest('guion'));
    document.getElementById('tab-cuaderno').addEventListener('click', () => pest('cuaderno'));
    pest('cuaderno');
}

// ── Tamaño: el diseño de 1366 × 768 se escala entero ───────
function ajustar(sinTransicion) {
    const raiz = document.documentElement;
    const vw = Math.min(window.innerWidth, raiz.clientWidth || window.innerWidth), vh = Math.min(window.innerHeight, raiz.clientHeight || window.innerHeight), b = document.body;
    const app = document.getElementById('app'), banco = document.getElementById('banco'), esc = document.getElementById('escenario');
    const modo = vw < 700 ? 'movil' : vw < 1000 ? 'apilado' : 'escritorio';
    b.classList.toggle('escritorio', modo === 'escritorio');
    b.classList.toggle('apilado', modo !== 'escritorio');
    b.classList.toggle('movil', modo === 'movil');
    esc.style.transition = sinTransicion === true ? 'none' : '';
    if (modo === 'escritorio') {
        const s = Math.min(vw / 1366, vh / 768);
        app.style.height = (vh / s) + 'px';
        app.style.transform = `translate(${Math.max(0, (vw - 1366 * s) / 2)}px, 0) scale(${s})`;
        esc.style.transform = ''; banco.style.height = '';
    } else {
        app.style.height = ''; app.style.transform = '';
        const bw = banco.clientWidth;
        if (modo === 'movil') {
            const s = bw / 740;
            esc.style.transform = `scale(${s}) translate(${-E.panX}px, 0)`;
            banco.style.height = (H - 6) * s + 'px';
        } else {
            const s = bw / W;
            esc.style.transform = `scale(${s})`;
            banco.style.height = (H * s) + 'px';
        }
    }
}

// ── Arranque ───────────────────────────────────────────────
function arrancar() {
    leerParametros();
    setNivel(E.nivel);
    setCurso(E.curso);
    setTema(E.tema, false);
    estadoInicial();
    cuadernoNuevo();
    prepararControles();
    prepararCuaderno();
    ajustar();
    reiniciar();
    prepararPuntero();
    prepararTeclado();
    window.addEventListener('resize', () => ajustar());
    // el cuaderno no se guarda: si ya hay trabajo, el navegador pregunta antes de salir o recargar
    window.addEventListener('beforeunload', e => { if (CU.lecturas.length || Object.keys(CU.txt).length || E.gafas) { e.preventDefault(); e.returnValue = ''; } });
    previo = performance.now();
    requestAnimationFrame(tic);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
else arrancar();
