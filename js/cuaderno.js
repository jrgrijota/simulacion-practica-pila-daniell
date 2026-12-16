'use strict';
// ============================================================
//  Guion de la práctica y cuaderno de laboratorio (nivel guiado)
//  El alumno escribe lo que marca el polímetro y el cuaderno lo
//  revisa como un técnico que ha estado mirando: se apuntan las
//  lecturas estables que ha dado el aparato y con qué montaje.
// ============================================================

const PASOS_ESO = [
    ['Gafas y guantes; lijar las láminas de cinc y de cobre', 'El óxido de la superficie falsea la medida. Toca cada lámina para lijarla.'],
    ['Llenar los vasos: cinc en ZnSO₄ y cobre en CuSO₄, 0,1 mol/L', 'Cada metal, en la disolución de sus propios iones. Arrastra cada frasco a su vaso.'],
    ['Conectar el voltímetro sin puente salino: ¿qué marca?', 'Escala de 20 V. COM (negro) al cinc y VΩ (rojo) al cobre.'],
    ['Poner el puente salino y medir el voltaje', 'Es un tubo con gel de KNO₃ que une los dos líquidos.'],
    ['Cambiar los cables de lado: ¿qué cambia?', 'El signo te dice cuál de los dos metales es el polo +.'],
    ['Cerrar el circuito con una resistencia de 100 Ω y medir la corriente', 'Polímetro en 20 mA, en serie. La resistencia evita un cortocircuito.'],
    ['Mirar lo que no se ve: ¿qué cruza el hilo y qué cruza el puente?', 'Pulsa «Lo que no se ve» con la corriente pasando y mira las dos láminas con la lupa.'],
    ['Probar con una lámina más pequeña y recoger', '¿Cambia el voltaje? Las disoluciones van al bidón de metales, no al fregadero.'],
];
const PASOS_BACH = [
    ['Gafas y guantes; lijar las láminas de Zn, Cu y Ag', 'Todas las disoluciones, 0,1 mol/L. Toca cada lámina para lijarla.'],
    ['Montar la pila Zn | Cu y medir su fuerza electromotriz', 'Voltímetro en 20 V: COM al polo que creas negativo. La fem se da positiva.'],
    ['Compararla con la tabla: E = E°(cátodo) − E°(ánodo)', 'Ánodo: oxidación. Cátodo: reducción. Los potenciales están en la pared.'],
    ['Escribir las semirreacciones y la reacción global', 'Ajusta los electrones que se ceden y se ganan.'],
    ['Lo que no se ve: electrones por el hilo e iones por el puente', 'Con una resistencia de 100 Ω y el amperímetro en serie (20 mA).'],
    ['Montar la pila Cu | Ag: ¿quién es ahora el polo −?', 'Lleva el puente a los vasos de cobre y plata. Puente de KNO₃: con KCl precipitaría AgCl.'],
    ['Predecir y medir la pila Zn | Ag', 'Cambia los vasos de sitio para poner juntos el de cinc y el de plata. ¿Se suman las dos anteriores?'],
    ['Explicar las diferencias con la tabla', 'La tabla es para 1 mol/L y 25 °C; aquí todo está a 0,1 mol/L.'],
];
const PARES = { zc: ['Zn', 'Cu'], ca: ['Cu', 'Ag'], za: ['Zn', 'Ag'] };

let CU = {};
function cuadernoNuevo() {
    CU = { txt: {}, val: {}, ok: {}, tec: null, resp: {}, respOk: {}, guionAbierto: false, lecturas: [] };
}
const pasos = () => E.curso === 'eso' ? PASOS_ESO : PASOS_BACH;

// ── Lecturas estables que ha dado el polímetro ─────────────
// Se apunta cada lectura distinta: magnitud, valor, qué metal hay en cada borna y si pasa por la resistencia.
function metalEn(nudo) {
    const C = E.circ, vN = C.v[nudo];
    if (vN == null) return null;
    let m = null;
    E.vasos.forEach(v => { if (v.lam && E.cables.some(c => c.fin.some(f => f.en === 'lam-' + v.id))) { if (Math.abs(C.v['L' + v.slot] - vN) < 2e-3 && cableEntre(nudo, 'L' + v.slot)) m = v.lam.metal; } });
    return m;
}
function cableEntre(a, b) { return E.cables.some(c => { const x = nudoDe(c.fin[0]), y = nudoDe(c.fin[1]); return (x === a && y === b) || (x === b && y === a); }); }
function registrarLectura() {
    if (E.estable < .8 || E.selector === 'off') return;
    const C = E.circ, m = E.selector;
    const modo = ES_V(m) ? 'V' : ES_A(m) ? 'A' : null;
    if (!modo) return;
    const val = Math.round(E.lect * 100) / 100;
    const conR = C.ramas.some(r => r.que === 'R' && Math.abs(r.i) > 1e-6);
    const pila = C.pila;
    const q = { modo, val, esc: m, pila: !!pila, com: metalEn('COM'), alto: metalEn(modo === 'V' ? 'VO' : 'mA'), conR, peq: E.vasos.some(v => v.lam && v.lam.peq),
        metales: pila ? [pila.a.lam.metal, pila.b.lam.metal].sort().join() : '', sucias: pila ? pila.sucias : 0 };
    const k = JSON.stringify(q), ult = CU.lecturas[CU.lecturas.length - 1];
    if (!ult || ult.k !== k) { q.k = k; CU.lecturas.push(q); if (CU.lecturas.length > 200) CU.lecturas.shift(); }
}
const hay = (f) => CU.lecturas.filter(f);

// ── Paso en el que está el alumno ──────────────────────────
const lijadas = () => E.vasos.filter(v => v.lam).every(v => v.lam.lijada);
function pasoActual() {
    if (E.nivel !== 'guiada') return 0;
    const o = CU.ok, r = CU.respOk;
    if (E.curso === 'eso') {
        if (!(E.gafas && lijadas()) && !o.p1) return 1; o.p1 = true;
        if (!E.vasos.filter(v => v.lam).every(v => v.V > 0) && !o.p2) return 2; o.p2 = true;
        if (!(o.v0 && CU.resp.pred != null)) return 3;
        if (!o.v1) return 4;
        if (!(o.v2 && o.pn && o.pp)) return 5;
        if (!o.i) return 6;
        if (!(E.tVer > 2.5 && r.puente)) return 7;
        if (!(o.ipeq && r.tam && r.residuos)) return 8;
        return 9;
    }
    if (!(E.gafas && lijadas()) && !o.p1) return 1; o.p1 = true;
    if (!(o.zc_n && o.zc_p && o.zc_m)) return 2;
    if (!o.zc_t) return 3;
    if (!r.semi) return 4;
    if (!(o.i && E.tVer > 2.5)) return 5;
    if (!(o.ca_n && o.ca_p && o.ca_m && o.ca_t)) return 6;
    if (!(o.pred && o.za_n && o.za_p && o.za_m && o.za_t)) return 7;
    if (!r.dif) return 8;
    return 9;
}
// Lo que pide el paso, para el halo: [x, y, radio]
function objetoDelPaso() {
    const p = pasoActual(), eso = E.curso === 'eso';
    if (p === 1 && E.gafas) { const v = E.vasos.find(q => q.lam && !q.lam.lijada); if (v) { const t = topLamina(v); return [t[0], t[1] + 20, 30]; } }
    if (p === 2 && eso) { const i = E.frascos.findIndex(s => E.vasos.some(v => v.lam && v.lam.metal === s && v.V === 0)); if (i >= 0 && !E.anim) return [FRASCOS_X[i], Y - 150, 40]; }
    if ((p === 3 && eso) || (p === 2 && !eso)) { if (!ES_V(E.selector)) return [C_SEL[0], C_SEL[1], 40]; }
    if (p === 4 && eso && E.puente.donde !== 'par') return [xPuente(), YPU - HPU + 20, 50];
    if ((p === 6 && eso) || (p === 5 && !eso)) { if (!ES_A(E.selector)) return [C_SEL[0], C_SEL[1], 40]; }
    if (p === 8 && eso && E.peqSuelta && E.peqSuelta.peq) return [TOALLA.x, TOALLA.y, 34];
    return null;
}

// ── Guion ──────────────────────────────────────────────────
function renderGuion() {
    if (E.nivel !== 'guiada') return;
    const P = pasos(), N = P.length, a = pasoActual() - 1, completo = a >= N;
    const li = i => `<li class="ahora" aria-current="step"><i>${i + 1}</i><div><b>${i18n.t(P[i][0])}</b><span>${i18n.t(P[i][1])}</span></div></li>`;
    document.getElementById('lista-pasos').innerHTML = P.map((p, i) => i < a
        ? `<li class="hecho"><i aria-hidden="true">✓</i><span class="sr-only">${i18n.t('Hecho:')} </span>${i18n.t(p[0])}</li>`
        : i === a ? li(i) : `<li><i>${i + 1}</i>${i18n.t(p[0])}</li>`).join('');
    const nota = document.getElementById('guion-paso');
    nota.textContent = completo ? '✓ ' + i18n.t('{n} de {n}', { n: N }) : i18n.t('Paso {a} de {n}', { a: a + 1, n: N });
    nota.classList.toggle('completo', completo);
    document.getElementById('obj-texto').innerHTML = i18n.t(E.curso === 'eso'
        ? '<b>Objetivo:</b> montar una pila con cinc y cobre, medir su voltaje y su corriente y ver qué pasa por el hilo y por el puente salino.'
        : '<b>Objetivo:</b> medir la fuerza electromotriz de tres pilas, compararla con los potenciales de reducción y ver que un metal es + o − según con cuál lo emparejes.');
    document.getElementById('guion-cab').setAttribute('aria-expanded', String(CU.guionAbierto));
    document.getElementById('guion-cuerpo').hidden = !CU.guionAbierto;
    const plegado = document.getElementById('guion-plegado');
    plegado.hidden = CU.guionAbierto || completo;
    plegado.innerHTML = completo ? '' : li(a);
}

// ── Leer lo que escribe el alumno ──────────────────────────
function leerNumero(texto, unidad) {
    let t = String(texto || '').trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
    if (unidad) t = t.replace(new RegExp(unidad + '\\.?$', 'i'), '');
    const m = /^([-+]?\d+(?:[.,]\d+)?)$/.exec(t);
    if (!m) return null;
    const num = m[1].replace(',', '.');
    return { x: parseFloat(num), dec: num.includes('.') ? num.split('.')[1].length : 0 };
}
function leerMetal(texto) {
    const t = String(texto || '').trim().toLowerCase().replace(/[().]/g, '');
    if (/^(zn|cinc|zinc|zinco|zink)$/.test(t)) return 'Zn';
    if (/^(cu|cobre|copper|coure|kobre)$/.test(t)) return 'Cu';
    if (/^(ag|plata|silver|prata|zilar)$/.test(t)) return 'Ag';
    return null;
}
const n2 = v => i18n.num(v, 2);
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

let pintando = false;
function comprobar(id) {
    const texto = (CU.txt[id] || '').trim();
    if (pintando || !texto || CU.ok[id]) return;
    const T = (s, v) => i18n.t(s, v);
    const bien = msg => { CU.ok[id] = true; CU.tec = { tipo: 'bien', msg }; };
    const revisa = msg => { CU.ok[id] = false; CU.tec = { tipo: 'revisa', msg }; };
    const hecho = () => { renderGuion(); renderCuaderno(true); if (CU.tec) anunciar((CU.tec.tipo === 'bien' ? '' : T('Revisa:') + ' ') + CU.tec.msg); };
    // polos: se escribe el símbolo del metal
    const mp = /^(pn|pp|(zc|ca|za)_(n|p))$/.exec(id);
    if (mp) {
        const metal = leerMetal(texto);
        if (!metal) { revisa(T('Escribe el símbolo del metal: Zn, Cu o Ag.')); return hecho(); }
        const par = id[0] === 'p' ? ['Zn', 'Cu'] : PARES[id.slice(0, 2)], neg = id.endsWith('n');
        const anodo = E_ELECTRODO[par[0]] < E_ELECTRODO[par[1]] ? par[0] : par[1], catodo = anodo === par[0] ? par[1] : par[0];
        if (!par.includes(metal)) { revisa(T('Esa pila es de {a} y {b}.', { a: par[0], b: par[1] })); return hecho(); }
        if ((neg ? anodo : catodo) !== metal) { revisa(T(neg ? 'Mira el signo de la lectura: con el COM en el polo − marca en positivo. ¿Dónde estaba el COM cuando salió positiva?' : 'El polo + es el que recibe los electrones del hilo: el que tiene mayor potencial de reducción.')); return hecho(); }
        CU.txt[id] = metal; CU.val[id] = metal;
        bien(T(neg ? 'Sí: {m} es el polo −. Cede electrones al hilo (se oxida): es el ánodo.' : 'Sí: {m} es el polo +. Recibe los electrones del hilo (se reduce): es el cátodo.', { m: metal }));
        return hecho();
    }
    const e = leerNumero(texto, /^(i|ipeq)$/.test(id) ? 'mA' : 'V');
    if (!e) { revisa(T('Escribe solo el número, por ejemplo {ej}. La unidad ya está escrita.', { ej: n2(1.25) })); return hecho(); }
    const x = e.x, cerca = (q, tol) => Math.abs(q.val - x) <= (tol || .011);
    const pocas = () => e.dec >= 2 ? '' : E.selector === 'V200' || E.selector === 'A200m'
        ? T('En esta escala la pantalla solo da un decimal. Gira el selector a {e} para leer dos.', { e: E.selector === 'V200' ? '20 V' : '20 mA' })
        : T('Escribe las dos cifras decimales que da el polímetro en esta escala.');

    if (id === 'v0') {
        const L = hay(q => q.modo === 'V' && !q.pila && q.com && q.alto);
        if (!L.length) revisa(T('Mide antes: selector en V⎓ 20 V y una pinza en cada lámina, sin el puente salino.'));
        else if (!L.some(q => cerca(q))) revisa(T('No es lo que ha marcado el polímetro. Mira la pantalla.'));
        else if (pocas()) revisa(pocas());
        else { CU.val.v0 = 0; bien(T('0,00 V: con los dos vasos separados todavía no hay pila. Falta algo que una los dos líquidos.')); }
    } else if (id === 'v1' || id === 'v2') {
        const ida = id === 'v1';
        const L = hay(q => q.modo === 'V' && q.pila && q.metales === 'Cu,Zn' && q.com === (ida ? 'Zn' : 'Cu') && q.alto === (ida ? 'Cu' : 'Zn'));
        const otro = hay(q => q.modo === 'V' && q.pila && q.metales === 'Cu,Zn' && q.com === (ida ? 'Cu' : 'Zn'));
        if (!L.length) revisa(otro.length ? T(ida ? 'Para esta fila, la pinza negra (COM) va al cinc y la roja (VΩ) al cobre.' : 'Para esta fila, cambia las pinzas: la negra (COM) al cobre y la roja (VΩ) al cinc.') : T('Mide antes: selector en V⎓ 20 V, una pinza en cada lámina y el puente salino puesto. Espera a que la lectura esté estable.'));
        else if (!L.some(q => cerca(q))) revisa(T(Math.abs(Math.abs(x) - Math.abs(L[L.length - 1].val)) < .011 ? 'Mira el signo de la pantalla.' : 'No es lo que ha marcado el polímetro. Mira la pantalla.'));
        else if (pocas()) revisa(pocas());
        else {
            const q = L.find(q2 => cerca(q2)); CU.val[id] = q.val;
            const lija = q.sucias ? ' ' + T('Te sale algo baja y bailando: con las láminas bien lijadas daría {v} V.', { v: n2(ida ? 1.09 : -1.09) }) : '';
            bien((ida ? T('Con el puente salino ya hay pila: {v} V. Lo que cruza el puente lo verás al final.', { v: n2(q.val) }) : T('Lo mismo con el signo cambiado: el polímetro marca en positivo cuando el COM está en el polo −.')) + lija);
        }
    } else if (id === 'i' || id === 'ipeq') {
        const peq = id === 'ipeq';
        const deMA = q => q.esc !== 'A10' && Math.abs(q.val) >= .05;
        const todas = hay(q => q.modo === 'A' && q.pila && q.conR && q.peq === peq);
        const L = todas.filter(q => q.metales === 'Cu,Zn' && deMA(q));
        const sinR = hay(q => q.modo === 'A' && q.pila && !q.conR);
        const ult = todas[todas.length - 1];
        if (!L.length) revisa(ult && ult.esc === 'A10' && !todas.some(deMA) ? T('En la escala de 10 A la pantalla da amperios y esta corriente es tan pequeña que marca 0,00. Gira el selector a 20 mA y pon la clavija roja en la borna mA.')
            : ult && !deMA(ult) && !todas.some(deMA) ? T('La pantalla marca 0,00: la clavija roja tiene que estar en la borna mA, y el selector en 20 mA.')
            : todas.some(q => q.metales !== 'Cu,Zn') ? T('Esa corriente es de otra pila. Aquí va la de la pila Zn | Cu: el puente entre los vasos de cinc y cobre.')
            : peq ? T('Cambia la lámina de cinc por la pequeña (en la toalla) y vuelve a medir la corriente con la resistencia.') : sinR.length ? T('Así mides la corriente de cortocircuito: el amperímetro solo, sin la resistencia, une los dos polos. Pon la resistencia de 100 Ω en serie.') : T('Mide antes la corriente: selector en A⎓ 20 mA, la clavija roja en la borna mA y la resistencia de 100 Ω en serie.'));
        else if (!L.some(q => cerca(q, .021) || cerca({ val: -q.val }, .021))) revisa(T('No es lo que ha marcado el polímetro. Mira la pantalla.'));
        else if (x < 0) revisa(T('Te ha salido negativa porque la corriente entra por COM. Escríbela en positivo: el signo solo dice el sentido.'));
        else if (pocas()) revisa(pocas());
        else {
            const q = L.find(q2 => cerca(q2, .021) || cerca({ val: -q2.val }, .021)), iq = Math.abs(q.val); CU.val[id] = iq;
            bien(peq ? T('{i} mA: algo menos de corriente que con la lámina grande ({g} mA), pero el voltaje no cambia.', { i: n2(iq), g: n2(CU.val.i || 2.61) })
                : T('{i} mA. Por la resistencia pasan unos {n} mil billones de electrones cada segundo.', { i: n2(iq), n: Math.round(iq * 6.24) }));
        }
    } else {
        const mm = /^(zc|ca|za)_(m|t)$/.exec(id);
        if (mm) {
            const par = PARES[mm[1]], clave = par.slice().sort().join();
            if (mm[2] === 't') {
                const an = E_TABLA[par[0]] < E_TABLA[par[1]] ? par[0] : par[1], ca = an === par[0] ? par[1] : par[0], et = E_TABLA[ca] - E_TABLA[an];
                if (Math.abs(x + et) < .006) revisa(T('Al revés: E = E°(cátodo) − E°(ánodo). El cátodo es el polo +.'));
                else if (Math.abs(x - et) > .006) revisa(T('Con los potenciales de la pared: E = E°(cátodo) − E°(ánodo) = {c} − ({a}).', { c: (E_TABLA[ca] > 0 ? '+' : '') + n2(E_TABLA[ca]), a: (E_TABLA[an] > 0 ? '+' : '') + n2(E_TABLA[an]) }));
                else { const med = CU.val[mm[1] + '_m'] || 0; CU.val[id] = et; bien(et - med > .025 ? T('{e} V en la tabla; tú has medido {m} V. Esta diferencia la explicarás en el último paso.', { e: n2(et), m: n2(med) }) : T('{e} V en la tabla y {m} V medidos: casi lo mismo.', { e: n2(et), m: n2(med) })); }
                return hecho();
            }
            const L = hay(q => q.modo === 'V' && q.pila && q.metales === clave);
            if (!L.length) revisa(T('Mide antes: el puente entre los vasos de {a} y {b}, una pinza en cada lámina y el selector en V⎓ 20 V.', { a: par[0], b: par[1] }));
            else if (!L.some(q => cerca(q) || cerca({ val: -q.val }))) revisa(T('No es lo que ha marcado el polímetro. Mira la pantalla.'));
            else if (x < 0) revisa(T('La fem se da positiva: pon el COM (negro) en el polo − y vuelve a leer.'));
            else if (pocas()) revisa(pocas());
            else {
                const q = L.find(q2 => cerca(q2)) || L[0]; CU.val[id] = Math.abs(x);
                const lija = q.sucias ? ' ' + T('Baila y sale baja: ¿has lijado las láminas?') : '';
                if (mm[1] === 'za' && CU.ok.pred) bien(T('{m} V, y habías predicho {p} V. Zn | Cu + Cu | Ag = {s} V: las fem se suman, como las alturas de una escalera.', { m: n2(x), p: n2(CU.val.pred), s: n2((CU.val.zc_m || 1.09) + (CU.val.ca_m || .42)) }) + lija);
                else bien(T('{m} V con el COM en el polo −.', { m: n2(x) }) + lija);
            }
            return hecho();
        }
        if (id === 'pred') {
            if (x <= 0) revisa(T('La fem de una pila se da en positivo: ¿cuántos voltios crees que dará?'));
            else if (x > 3) revisa(T('Una pila de estos metales da menos de 3 V. Piensa en las dos pilas que ya has medido.'));
            else { CU.val.pred = x; bien(Math.abs(x - 1.51) < .03 ? T('Has sumado las dos pilas medidas: buena predicción. Ahora, a medirla.') : Math.abs(x - 1.56) < .03 ? T('Es lo que da la tabla. Ahora, a medirla.') : T('Apuntada. Ahora, a medirla.')); }
        }
    }
    hecho();
}

// ── Preguntas ──────────────────────────────────────────────
function opciones(cual) {
    const T = s => i18n.t(s);
    if (cual === 'pred') return [
        { txt: T('Electrones'), ok: true, exp: T('Apuntado. Lo comprobarás con «Lo que no se ve».') },
        { txt: T('Iones'), ok: true, exp: T('Apuntado. Lo comprobarás con «Lo que no se ve».') },
        { txt: T('Nada: solo cierra el circuito'), ok: true, exp: T('Apuntado. Lo comprobarás con «Lo que no se ve».') }];
    if (cual === 'puente') {
        const antes = CU.resp.pred != null ? ' ' + i18n.t('Antes de ponerlo habías dicho: «{r}».', { r: opciones('pred')[CU.resp.pred].txt }) : '';
        return [
            { txt: T('Electrones'), exp: T('Mira el puente: por él no pasa ni un electrón. Los electrones van por los cables, del cinc al cobre.') + antes },
            { txt: T('Iones'), ok: true, exp: T('Por los cables y la resistencia pasan electrones, del cinc al cobre. Por el puente no pasa ninguno: lo cruzan iones, K⁺ hacia el cobre y NO₃⁻ hacia el cinc, y así ningún vaso se queda con carga.') + antes },
            { txt: T('Nada: solo cierra el circuito'), exp: T('Algo cruza: mira los K⁺ y los NO₃⁻ moviéndose por el gel. Sin ellos, el vaso de cobre se quedaría con carga negativa y todo se pararía.') + antes }];
    }
    if (cual === 'tam') return [
        { txt: T('Sí: baja a la mitad'), exp: T('Mide el voltaje con la lámina pequeña: sigue dando 1,09 V. Lo que baja un poco es la corriente.') },
        { txt: T('No: el voltaje depende de los metales y de las disoluciones, no del tamaño'), ok: true, exp: T('Eso es. El tamaño cambia cuánta corriente puede dar la pila y cuánto dura, no su voltaje.') },
        { txt: T('Sí: sube, porque hay menos metal'), exp: T('Mide el voltaje con la lámina pequeña: sigue dando 1,09 V.') }];
    if (cual === 'residuos') return [
        { txt: T('Al fregadero, con mucha agua'), exp: T('No: el cobre y el cinc disueltos son tóxicos para los seres vivos del agua (mira el pictograma del pez).') },
        { txt: T('Al bidón de residuos de metales'), ok: true, exp: T('Eso es. Las láminas se aclaran, se secan y se guardan; el puente, en su vaso de KNO₃.') }];
    if (cual === 'semi') return [
        { txt: T('Ánodo (Zn): Zn → Zn²⁺ + 2 e⁻ · Cátodo (Cu): Cu²⁺ + 2 e⁻ → Cu · Global: Zn + Cu²⁺ → Zn²⁺ + Cu'), ok: true, exp: T('Eso es. Se ceden y se ganan 2 electrones: no hace falta multiplicar ninguna semirreacción.') },
        { txt: T('Ánodo (Cu): Cu → Cu²⁺ + 2 e⁻ · Cátodo (Zn): Zn²⁺ + 2 e⁻ → Zn · Global: Cu + Zn²⁺ → Cu²⁺ + Zn'), exp: T('Al revés: el polo − (el que cede electrones) era el cinc. En el ánodo hay oxidación.') },
        { txt: T('Ánodo (Zn): Zn + 2 e⁻ → Zn²⁺ · Cátodo (Cu): Cu²⁺ → Cu + 2 e⁻'), exp: T('Los electrones están del lado equivocado: oxidarse es perder electrones, que salen como producto.') }];
    if (cual === 'dif') return [
        { txt: T('El voltímetro gasta parte del voltaje'), exp: T('Un voltímetro de 10 MΩ apenas deja pasar corriente: no se lleva nada que se note.') },
        { txt: T('La tabla es para 1 mol/L: con el Ag⁺ a 0,1 mol/L el electrodo de plata baja unos 0,06 V y el de cobre unos 0,03 V'), ok: true, exp: T('Eso es. En Zn | Cu las dos disoluciones están igual de diluidas y casi no se nota; en las pilas con plata, sí. El potencial depende de la concentración.') },
        { txt: T('La lámina de plata es más estrecha'), exp: T('El tamaño de la lámina no cambia el voltaje: cambia la corriente que puede dar.') }];
    return [];
}
function elegirRespuesta(cual, k) {
    if (CU.respOk[cual]) return;
    CU.resp[cual] = k;
    const o = opciones(cual)[k];
    if (cual === 'tam' && !CU.ok.ipeq) { anunciar(i18n.t('Mide antes la corriente con la lámina pequeña.')); }
    if (o.ok) CU.respOk[cual] = true;
    CU.tec = null;
    renderGuion(); renderCuaderno(true);
    anunciar(o.exp);
}
function pregunta(cual, titulo) {
    const ops = opciones(cual), r = CU.resp[cual];
    let h = `<div class="bloque"><h3>${titulo}</h3><div class="opciones" role="group" aria-label="${esc(titulo)}">` + ops.map((o, k) =>
        `<button type="button" class="opcion${r === k ? (cual === 'pred' ? ' elegida' : o.ok ? ' acierto' : ' fallo') : ''}" data-resp="${cual}:${k}" ${CU.respOk[cual] ? 'disabled' : ''}>${esc(o.txt)}</button>`).join('') + '</div>';
    if (r != null) h += `<p class="tecnico${cual === 'pred' ? ' pista' : ops[r].ok ? '' : ' revisa'}">${esc(ops[r].exp)}</p>`;
    return h + '</div>';
}

// ── Cuaderno ───────────────────────────────────────────────
function abierto(id, paso) {
    if (CU.ok[id]) return false;
    if (E.curso === 'eso') return ({ v0: 3, v1: 4, v2: 5, pn: 5, pp: 5, i: 6, ipeq: 8 })[id] === paso;
    const m = /^(zc|ca|za)_(\w)$/.exec(id);
    if (m) {
        const p = { zc: 2, ca: 6, za: 7 }[m[1]];
        if (m[1] === 'zc' && m[2] === 't') return paso === 3;
        if (m[1] === 'za' && !CU.ok.pred) return false;
        return paso === p;
    }
    return ({ i: 5, pred: 7 })[id] === paso;
}
function renderCuaderno(mantenerFoco) {
    if (E.nivel !== 'guiada' || pintando) return;
    pintando = true;
    try { pintarCuaderno(mantenerFoco); } finally { pintando = false; }
}
function pistaPaso(paso) {
    const T = s => i18n.t(s), eso = E.curso === 'eso';
    if (paso === 1) return E.gafas ? T('Toca cada lámina para lijarla: debe quedar brillante.') : T('Pulsa «Gafas y guantes» debajo del banco. Después toca cada lámina para lijarla.');
    if (eso) return [null, null,
        T('Arrastra cada frasco a su vaso: el ZnSO₄ al de cinc y el CuSO₄ al de cobre.'),
        T('Gira el selector del polímetro a V⎓ 20. Arrastra la pinza negra (COM) a la lámina de cinc y la roja (VΩ) a la de cobre.'),
        T('Arrastra el puente salino desde el vaso de KNO₃ hasta los dos vasos: una pata en cada uno.'),
        T('Cambia las pinzas de lámina: la negra al cobre y la roja al cinc. Después, escribe qué metal es cada polo.'),
        T('Vuelve a poner la negra en el cinc y la roja en el cobre. Selector en A⎓ 20 mA; la clavija roja, de VΩ a mA. La clavija negra, de COM al portarresistencias; con el cable negro suelto, une su otra borna con COM.'),
        T('Pulsa «Lo que no se ve» con la corriente pasando y mira los cables, el puente y las lupas.'),
        T('Quita la pinza negra del cinc, arrastra la lámina pequeña de la toalla a ese vaso y vuelve a poner la pinza.')][paso];
    return [null, null,
        T('Selector en V⎓ 20 V. La pinza negra (COM) a la lámina que creas que es el polo −, la roja (VΩ) a la otra. Si sale negativa, cámbialas.'),
        T('Con los potenciales de la pared: E = E°(cátodo) − E°(ánodo).'),
        null,
        T('Selector en A⎓ 20 mA y la clavija roja en mA. La clavija negra, de COM al portarresistencias; con el cable negro suelto, une su otra borna con COM. Después pulsa «Lo que no se ve».'),
        T('Arrastra el puente a los vasos de cobre y plata, mueve las pinzas y vuelve al voltímetro (clavija roja en VΩ, negra en COM).'),
        T('Escribe tu predicción. Después quita el puente y las pinzas y arrastra los vasos para poner juntos el de cinc y el de plata.'),
        null][paso];
}
function pintarCuaderno(mantenerFoco) {
    const cuerpo = document.getElementById('cuaderno-cuerpo'), pie = document.getElementById('cuaderno-pie');
    const activo = document.activeElement, idFoco = activo && cuerpo.contains(activo) ? activo.id : null;
    const paso = pasoActual(), T = (s, v) => i18n.t(s, v), eso = E.curso === 'eso';
    let primera = true;
    const caja = (id, rot, ancho) => {
        const ok = !!CU.ok[id], ab = abierto(id, paso), act = ab && primera;
        if (ab) primera = false;
        return `<input id="dato-${id}" class="caja${ok ? ' hecha' : act ? ' activa' : ''}" type="text" inputmode="${/_[np]$|^p[np]$/.test(id) ? 'text' : 'decimal'}" autocomplete="off" spellcheck="false" aria-label="${esc(T(rot))}" value="${esc(CU.txt[id] || '')}" ${ok ? 'readonly' : ab ? '' : 'disabled'}${ancho ? ` style="width:${ancho}px"` : ''}>`;
    };
    const tecHtml = () => CU.tec ? `<p class="tecnico${CU.tec.tipo === 'revisa' ? ' revisa' : ''}" id="tecnico">${CU.tec.tipo === 'revisa' ? '<span class="sr-only">' + T('Revisa:') + ' </span>' : ''}${esc(CU.tec.msg)}</p>` : '';
    const pista = t => t ? `<p class="tecnico pista" id="tecnico">${esc(t)}</p>` : '';
    const fila = (id, titulo, sub, u) => `<tr${abierto(id, paso) ? ' class="act"' : ''}><th scope="row">${T(titulo)}${sub ? `<small>${T(sub)}</small>` : ''}</th><td>${caja(id, titulo)}<span class="u">${u}</span></td></tr>`;
    let html = '';
    if (eso) {
        html += '<table class="t3 val pila"><tbody>' + fila('v0', 'Sin puente salino', 'COM al Zn, VΩ al Cu', 'V') + fila('v1', 'Con puente salino', 'COM al Zn, VΩ al Cu', 'V') + fila('v2', 'Cables cambiados de lado', 'COM al Cu, VΩ al Zn', 'V') +
            fila('i', 'Corriente con 100 Ω', 'amperímetro en serie', 'mA') +
            `<tr${abierto('pn', paso) ? ' class="act"' : ''}><th scope="row">${T('Polo − · polo +')}<small>${T('símbolo del metal')}</small></th><td>${caja('pn', 'Polo negativo: metal', 46)} ${caja('pp', 'Polo positivo: metal', 46)}<span class="u"></span></td></tr>`;
        if (paso >= 8) html += fila('ipeq', 'Corriente con la lámina pequeña', 'misma resistencia de 100 Ω', 'mA');
        html += '</tbody></table>';
        if ((paso === 3 && CU.ok.v0) || paso === 4) html += pregunta('pred', T('Antes de poner el puente: ¿qué crees que lo cruza?'));
        if (paso >= 7) html += pregunta('puente', T('¿Qué cruza el puente?'));
        if (paso >= 8 && CU.ok.ipeq) html += pregunta('tam', T('¿Cambia el voltaje con una lámina más pequeña?'));
        if (paso >= 8 && CU.respOk.tam) html += pregunta('residuos', T('Al acabar, ¿dónde van las disoluciones?'));
    } else {
        html += `<table class="t3 val tit pila"><thead><tr><th scope="col">${T('Pila')}</th><th scope="col">${T('Polo −')}</th><th scope="col">${T('Polo +')}</th><th scope="col">${T('E medida')}</th><th scope="col">${T('E de la tabla')}</th></tr><tr class="uds"><th></th><th>${T('ánodo')}</th><th>${T('cátodo')}</th><th>V</th><th>V</th></tr></thead><tbody>`;
        ['zc', 'ca', 'za'].forEach(k => {
            const par = PARES[k], act = ['n', 'p', 'm', 't'].some(c => abierto(k + '_' + c, paso));
            html += `<tr${act ? ' class="act"' : ''}><th scope="row">${par[0]} | ${par[1]}</th><td>${caja(k + '_n', par[0] + ' | ' + par[1] + ': polo negativo', 44)}</td><td>${caja(k + '_p', par[0] + ' | ' + par[1] + ': polo positivo', 44)}</td><td>${caja(k + '_m', par[0] + ' | ' + par[1] + ': fuerza electromotriz medida en V', 62)}</td><td>${caja(k + '_t', par[0] + ' | ' + par[1] + ': fuerza electromotriz de la tabla en V', 56)}</td></tr>`;
        });
        html += '</tbody></table>';
        html += '<table class="t3 val res"><tbody>' + fila('i', 'Corriente de Zn | Cu con 100 Ω', 'amperímetro en serie', 'mA');
        if (paso >= 7) html += fila('pred', 'Predicción para Zn | Ag', 'antes de medir', 'V');
        html += '</tbody></table>';
        if (paso >= 4) html += pregunta('semi', T('Pila Zn | Cu: ¿qué semirreacciones y qué reacción global?'));
        if (paso >= 8) html += pregunta('dif', T('Cu | Ag sale 0,04 V por debajo de la tabla. ¿Por qué?'));
    }
    if (paso <= 8) html += CU.tec ? tecHtml() : pista(pistaPaso(paso));
    if (paso >= 9) {
        html += `<div class="fia"><b>${T('Lo que has visto')}</b> ${esc(eso
            ? T('La pila no funciona hasta que el puente une los dos líquidos. Por el hilo van electrones del cinc (polo −) al cobre (polo +); por el puente, iones. El voltaje depende de los metales, no del tamaño de las láminas.')
            : T('Que un metal sea polo + o − depende de con cuál lo emparejes: el cobre es + frente al cinc y − frente a la plata. Las fem se suman, y la tabla solo vale a 1 mol/L.'))}</div>`;
        html += `<div class="otro"><p class="nota">${T(eso ? 'Práctica terminada. En Bachillerato la repetirás con plata y con los potenciales de reducción.' : 'Práctica terminada. Reto: ¿qué fem daría una pila Mg | Ag con la tabla de la pared?')}</p></div>`;
    }
    cuerpo.innerHTML = html;
    pie.innerHTML = `<span class="nota">${esc(eso ? 'Zn + Cu²⁺ → Zn²⁺ + Cu' : 'E = E°(cátodo) − E°(ánodo)')}</span><button type="button" class="bot" id="btn-csv">⤓ ${T('Exportar CSV')}</button>`;
    cuerpo.querySelectorAll('input.caja').forEach(inp => {
        const id = inp.id.slice(5);
        inp.addEventListener('input', () => { CU.txt[id] = inp.value; });
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); comprobar(id); } });
        inp.addEventListener('change', () => comprobar(id));
    });
    cuerpo.querySelectorAll('[data-resp]').forEach(b => b.addEventListener('click', () => { const q = b.dataset.resp.split(':'); elegirRespuesta(q[0], +q[1]); }));
    document.getElementById('btn-csv').addEventListener('click', exportarCSV);
    const ultimo = cuerpo.querySelector('.otro') || cuerpo.querySelector('#tecnico') || cuerpo.querySelector('.caja.activa');
    if (ultimo && ultimo.scrollIntoView && cuerpo.scrollHeight > cuerpo.clientHeight) ultimo.scrollIntoView({ block: 'nearest' });
    if (idFoco || mantenerFoco) {
        let destino = idFoco && document.getElementById(idFoco);
        if (!destino || destino.readOnly || destino.disabled) destino = cuerpo.querySelector('.caja.activa');
        if (destino && activo !== document.body) destino.focus({ preventScroll: true });
    }
}
function prepararCuaderno() {
    document.getElementById('guion-cab').addEventListener('click', () => { CU.guionAbierto = !CU.guionAbierto; renderGuion(); });
}
function exportarCSV() {
    const T = s => i18n.t(s), filas = [[T('Magnitud'), T('Valor'), T('Unidad'), T('COM'), T('VΩ / mA'), T('Puente'), T('Resistencia')]];
    CU.lecturas.forEach(q => filas.push([q.modo === 'V' ? T('Voltaje') : T('Corriente'), i18n.num(q.val, 2), q.modo === 'V' ? 'V' : 'mA', q.com || '', q.alto || '', q.pila ? q.metales.replace(',', ' | ') : T('no'), q.conR ? '100 Ω' : '']));
    const csv = filas.map(f => f.map(c => /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c).join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = i18n.t('pila-daniell') + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
}
