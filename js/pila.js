'use strict';
// ============================================================
//  Pila Daniell · química y circuito
//  Cada semipila es una lámina en la disolución de sus propios
//  iones (0,1 mol/L). Con el puente salino, la pareja de semipilas
//  es un generador: fuerza electromotriz E y resistencia interna r
//  (casi toda es el gel del puente). El circuito se resuelve por
//  nudos: cables, resistencia de 100 Ω, polímetro (10 MΩ entre VΩ
//  y COM; la borna mA es un fusible y una resistencia de 1 Ω) y la
//  pila, si hay puente.
// ============================================================

// Potencial de cada electrodo a 0,1 mol/L, ajustado a lo que se mide en un instituto:
// Zn | Cu 1,09 V, Cu | Ag 0,42 V y Zn | Ag 1,51 V. La tabla (1 mol/L, 25 °C) da 1,10, 0,46 y 1,56.
const E_ELECTRODO = { Zn: -0.770, Cu: 0.320, Ag: 0.740 };
const E_TABLA = { Zn: -0.76, Cu: 0.34, Ag: 0.80 };
const R_INTERNA = 316;          // Ω: con 100 Ω en serie pasan 2,61 mA
const R_INTERNA_PEQ = 420;      // Ω: la lámina pequeña (25 × 40 mm) deja pasar algo menos
const OXIDO = 0.05;             // V que se pierden por cada lámina sin lijar
const R_POLI_V = 1e7, R_POLI_MA = 1, R_POLI_10A = 0.01, R_CABLE = 0.001, R_PORTA = 100;

const SOLUCION = {
    Zn: { formula: 'ZnSO4', nombre: 'Sulfato de cinc', ion: 'Zn2', anion: 'SO4', color: '#dce8ef', op: .2, ghs: ['corr', 'amb', '!'] },
    Cu: { formula: 'CuSO4', nombre: 'Sulfato de cobre(II)', ion: 'Cu2', anion: 'SO4', color: '#2f86d6', op: .46, ghs: ['amb', '!'] },
    Ag: { formula: 'AgNO3', nombre: 'Nitrato de plata', ion: 'Ag1', anion: 'NO3', color: '#dce8ef', op: .2, ghs: ['ox', 'corr', 'amb'], topacio: true },
    KNO3: { formula: 'KNO3', nombre: 'Nitrato de potasio', color: '#dce8ef', op: .18, ghs: [] },
};
const NOMBRE_METAL = { Zn: 'cinc', Cu: 'cobre', Ag: 'plata' };

// ── Semipilas y pila ───────────────────────────────────────
// Un vaso es semipila si tiene disolución de los iones de su lámina
function semipila(v) { return !!(v && v.lam && v.V > 0 && v.sol === v.lam.metal); }
function vasoEnSlot(i) { return E.vasos.find(v => v.slot === i) || null; }
// La pila que forma el puente: { a, b (vasos), E (V, b respecto de a), r }
function pilaActual() {
    const p = E.puente;
    if (!p || p.donde !== 'par') return null;
    const a = vasoEnSlot(p.par[0]), b = vasoEnSlot(p.par[1]);
    if (!semipila(a) || !semipila(b)) return null;
    let fem = E_ELECTRODO[b.lam.metal] - E_ELECTRODO[a.lam.metal];
    // lámina sin lijar: la capa de óxido resta y la lectura no se queda quieta
    const sucias = (a.lam.lijada ? 0 : 1) + (b.lam.lijada ? 0 : 1);
    if (sucias) fem += -Math.sign(fem || 1) * sucias * (OXIDO + 0.012 * Math.sin(ahora / 1300));
    const r = (a.lam.peq || b.lam.peq) ? R_INTERNA_PEQ : R_INTERNA;
    return { a, b, E: fem, r, sucias };
}

// ── Circuito por nudos ─────────────────────────────────────
// Nudos: L0, L1, L2 (lámina de cada sitio), las bornas del polímetro y las de la resistencia.
const NUDOS = ['L0', 'L1', 'L2', 'A10', 'mA', 'COM', 'VO', 'Pi', 'Pd'];
function nudoDe(fin) {
    if (!fin || !fin.en) return null;
    if (fin.en.startsWith('lam')) { const v = E.vasos.find(q => q.id === fin.en.slice(4)); return v && v.lam ? 'L' + v.slot : null; }
    return fin.en;
}
function resolverCircuito() {
    const n = NUDOS.length, idx = {}; NUDOS.forEach((k, i) => { idx[k] = i; });
    const G = Array.from({ length: n }, () => new Array(n).fill(0)), I = new Array(n).fill(0);
    const ramas = [];
    const pon = (a, b, g, que) => {
        if (a == null || b == null || a === b) return;
        const i = idx[a], j = idx[b];
        G[i][i] += g; G[j][j] += g; G[i][j] -= g; G[j][i] -= g;
        ramas.push({ a, b, g, que });
    };
    E.cables.forEach(c => { const a = nudoDe(c.fin[0]), b = nudoDe(c.fin[1]); if (a && b) pon(a, b, 1 / R_CABLE, c.id); });
    if (E.porta) pon('Pi', 'Pd', 1 / R_PORTA, 'R');
    pon('VO', 'COM', 1 / R_POLI_V, 'poliV');
    pon('mA', 'COM', 1 / R_POLI_MA, 'poliA');
    pon('A10', 'COM', 1 / R_POLI_10A, 'poli10');
    const pila = pilaActual();
    if (pila) {
        const a = 'L' + pila.a.slot, b = 'L' + pila.b.slot, g = 1 / pila.r;
        pon(a, b, g, 'pila');
        I[idx[b]] += pila.E * g; I[idx[a]] -= pila.E * g;
    }
    for (let i = 0; i < n; i++) G[i][i] += 1e-9;
    // tierra en COM: se quita su fila y su columna
    const k0 = idx.COM, M = [], B = [];
    for (let i = 0; i < n; i++) { if (i === k0) continue; M.push(G[i].filter((_, j) => j !== k0)); B.push(I[i]); }
    const x = gauss(M, B), v = {};
    let q = 0; NUDOS.forEach((k, i) => { v[k] = i === k0 ? 0 : x[q++]; });
    // corriente de cada rama (de a hacia b, sentido convencional)
    ramas.forEach(r => { r.i = (v[r.a] - v[r.b]) * r.g; });
    const iPila = pila ? (v['L' + pila.b.slot] - v['L' + pila.a.slot] - pila.E) / pila.r : 0;   // entra por el + (negativa: sale por el +)
    return { v, ramas, pila, iPila: -iPila };
}
function gauss(A, b) {
    const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
    for (let c = 0; c < n; c++) {
        let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
        [M[c], M[p]] = [M[p], M[c]];
        const d = M[c][c] || 1e-30;
        for (let r = c + 1; r < n; r++) { const f = M[r][c] / d; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / (M[r][r] || 1e-30); }
    return x;
}

// ── Lo que marca el polímetro ──────────────────────────────
// Devuelve el valor «verdadero» de la magnitud que mide (V, mA o A) o null si no mide nada útil.
function magnitudPolimetro(C) {
    const m = E.selector;
    if (m === 'off') return null;
    if (m === 'V2' || m === 'V20' || m === 'V200') return C.v.VO - C.v.COM;
    if (m === 'A20m' || m === 'A200m') return (C.v.mA - C.v.COM) / R_POLI_MA * 1000;
    if (m === 'A10') return (C.v.A10 - C.v.COM) / R_POLI_10A;
    return null;
}
// Texto de la pantalla (punto decimal, como el aparato) a partir del valor mostrado
function textoPantalla(m, x) {
    if (m === 'off') return null;
    if (m === 'VAC') return '0.0';
    if (m === 'O200' || m === 'O2k' || m === 'O20k') return '1';          // fuera de escala: no hay resistencia que medir así
    const dec = { V2: 3, V20: 2, V200: 1, A20m: 2, A200m: 1, A10: 2 }[m];
    const tope = { V2: 1.999, V20: 19.99, V200: 199.9, A20m: 19.99, A200m: 199.9, A10: 9.99 }[m];
    if (Math.abs(x) > tope) return '1';
    let s = Math.abs(x).toFixed(dec);
    if (s === (0).toFixed(dec)) return s;
    return (x < 0 ? '-' : '') + s;
}
const ES_V = m => m === 'V2' || m === 'V20' || m === 'V200';
const ES_A = m => m === 'A20m' || m === 'A200m' || m === 'A10';
