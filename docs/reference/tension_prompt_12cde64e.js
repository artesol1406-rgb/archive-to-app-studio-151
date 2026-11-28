#!/usr/bin/env node
/* tension_prompt.js v2 — matriz del destino + estado del test → tensiones → prompt de imagen.
   Uso: node tension_prompt.js 1990-05-14 [--dyn "l,e,o,es,t,r,c,d"] [--events 50] [--hour 22:00] [--body 0.5]
                                            [--traits reflexion=.7,impulso=.2,precision=.6,radicalidad=.1] [--rho 0.9] [--seq]
   Sin --dyn usa solo la matriz (modo estructural). Con --dyn aparece el polo dinámico del psicógrafo.
   Todo lo marcado [P] es una propuesta de diseño, no un resultado medido. */
'use strict';

const AX = ['luz', 'energia', 'orden', 'escala', 'tiempo', 'realidad', 'calidez', 'densidad'];
const AXL = { luz: ['Sombra', 'Luz'], energia: ['Quietud', 'Pulso'], orden: ['Azar', 'Orden'], escala: ['Íntimo', 'Inmenso'],
  tiempo: ['Memoria', 'Porvenir'], realidad: ['Tangible', 'Sueño'], calidez: ['Frío', 'Abrigo'], densidad: ['Vacío', 'Pleno'] };
// mismo diccionario visual que el psicógrafo: [suave, fuerte]
const AW = {
  luz: { neg: ['soft shadows', 'murky low-key darkness'], pos: ['gentle luminosity', 'luminous high-key air'] },
  energia: { neg: ['calm stillness', 'utter stillness, a suspended moment'], pos: ['restless movement', 'kinetic charge, motion blur'] },
  orden: { neg: ['loose organic arrangement', 'fractured, chaotic composition'], pos: ['balanced structure', 'precise geometry'] },
  escala: { neg: ['intimate scale', 'tiny, intimate world'], pos: ['generous sense of space', 'vast open space'] },
  tiempo: { neg: ['faint nostalgia', 'timeworn, like a half-remembered memory'], pos: ['a subtly futuristic feel', 'speculative distant future'] },
  realidad: { neg: ['grounded realism', 'hyper-real documentary honesty'], pos: ['a slightly uncanny feel', 'dreamlike, impossible physics'] },
  calidez: { neg: ['cool restraint', 'icy emotional distance'], pos: ['gentle warmth', 'enveloping warmth'] },
  densidad: { neg: ['sparse composition', 'vast negative space, extreme minimalism'], pos: ['layered detail', 'dense, intricate, overflowing detail'] },
};
const ARC = [['Mago', [1, 2, 1, 0, 1, 0, 0, 1]], ['Sacerdotisa', [-1, -2, 0, 0, -1, 2, 0, 0]], ['Emperatriz', [1, 0, 0, 0, 0, -1, 2, 2]], ['Emperador', [1, 1, 2, 1, 0, -2, -1, 1]], ['Hierofante', [1, -1, 2, 1, -2, 0, 0, 0]], ['Enamorados', [1, 0, -1, -1, 0, 0, 2, 1]], ['Carro', [1, 2, 1, 1, 2, -1, -1, 0]], ['Justicia', [1, 0, 2, 0, 0, -2, -1, 0]], ['Ermitaño', [-1, -2, 1, -1, -1, 0, -1, -1]], ['Rueda', [0, 1, -2, 2, 1, 1, 0, 0]], ['Fuerza', [1, 1, 0, 0, 0, -1, 1, 1]], ['Colgado', [0, -2, -1, 0, -1, 2, 0, -1]], ['Muerte', [-2, 0, -1, 1, -2, 1, -1, -2]], ['Templanza', [1, -1, 1, 0, 0, 1, 1, 0]], ['Diablo', [-2, 1, -1, 0, -1, -1, 1, 2]], ['Torre', [-1, 2, -2, 1, 0, -1, -1, 0]], ['Estrella', [2, -1, 0, 2, 2, 1, 1, -1]], ['Luna', [-2, -1, -1, 0, -1, 2, 0, 1]], ['Sol', [2, 1, 1, 1, 1, -1, 2, 1]], ['Juicio', [1, 1, 0, 2, 0, 1, 0, 0]], ['Mundo', [1, 0, 1, 2, 0, -1, 1, 2]], ['Loco', [0, 1, -2, 0, 2, 2, 0, -2]]];

const ds = n => String(n).split('').reduce((a, b) => a + +b, 0);
const red = n => { while (n > 22) n = ds(n); return n; };
const vec = n => ARC[n - 1][1].map(x => x / 2);           // 8 ejes en [-1, 1]
const nrm = v => Math.hypot(...v);
const cos = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0) / ((nrm(a) * nrm(b)) || 1);

/* matriz idéntica a la del psicógrafo (puntos, extensiones, tabla de 7 filas, líneas) */
function matrix(date) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) throw new Error('Fecha inválida, usa AAAA-MM-DD');
  const y = +m[1], mo = +m[2], d = +m[3];
  const A = red(d), B = mo, C = red(ds(y)), D = red(A + B + C), E = red(A + B + C + D);
  const p2 = P => red(P + E), p1 = P => red(P + p2(P)), p3 = P => red(p2(P) + E);
  const tab = [[A, B], [p1(A), p1(B)], [p2(A), p2(B)], [p3(A), p3(B)], [E, E], [p2(D), p2(C)], [C, D]].map(([a, b]) => [a, b, red(a + b)]);
  const ext = [red(A + B), red(B + C), red(C + D), red(D + A)];
  const cielo = red(B + D), tierra = red(A + C);
  return { pts: [A, B, C, D, E], ext, tab, E, cielo, tierra };
}

const WT = [.2, .15, .2, .15, .3], PM = [0, .5, .5, 0, 0, -.5, -.5, 0];
const clamp = (x, a = -1, b = 1) => Math.max(a, Math.min(b, x));
const nrm0 = v => Math.hypot(...v) || 1;

/* nodo estático MX.v del psicógrafo: 50 % promedio de las 21 celdas + 50 % de los 5 puntos ponderados; hora nocturna y cuerpo lo ajustan */
function staticVec(date, { hour = null, body = 0 } = {}) {
  const M = matrix(date), cells = M.tab.flat(), vT = Array(8).fill(0);
  cells.forEach(p => ARC[p - 1][1].forEach((x, k) => { vT[k] += x / 2 / cells.length * 1.7; }));
  const w0 = M.pts.map((p, i) => WT[i] * (.5 + nrm0(ARC[p - 1][1]) / 3)), ws = w0.reduce((a, b) => a + b, 0), wn = w0.map(x => x / ws);
  const v = vT.map((_, k) => .5 * vT[k] + .5 * M.pts.reduce((s, p, i) => s + wn[i] * ARC[p - 1][1][k] / 2 * 1.7, 0));
  const h = hour ? +String(hour).split(':')[0] : null;
  if (h !== null && (h < 6 || h >= 20)) { v[0] -= .1; v[5] += .1; }
  return v.map(x => clamp(x)).map((x, i) => clamp(x - body * PM[i] * 1.2));
}

/* 13 dimensiones del Manual (operacionalización [P] del psicógrafo) y firma anidada */
const u = x => (x + 1) / 2, c01 = x => clamp(x, 0, 1);
function sigma(v, tr, rho) {
  tr = tr || {}; const [lu, en, or, es, ti, re, ca, de] = v, q = (x, d) => x == null ? d : x;
  return { 'Ξ': c01(1 - q(tr.reflexion, .5)), 'Ω': c01(.7 * u(re) + .3 * u(-or)), S: c01(.6 * u(-or) + .4 * u(es)), R: u(ca), T: c01(.5 * u(en) + .5 * u(-or)),
    E: c01(.5 * u(ti) + .25 * u(ca) + .25 * u(es)), 'φe': c01(.6 * u(es) + .4 * u(lu)), 'φc': c01(.5 * u(de) + .3 * u(-es) + .2 * u(-lu)),
    A: c01(.7 * u(en) + .3 * q(tr.impulso, .5)), F: c01(.5 * u(or) + .5 * q(tr.precision, .5)), M: u(-ti), V: u(-de), '∇': c01((rho || 0) / 1.5) };
}
const RO = { R: 0, 'Ω': 1, S: 2, V: 3, M: 4, E: 5, 'φe': 6, '∇': 7, 'φc': 8, T: 9, A: 10, F: 11 };
function sigS(s, k) {
  const ks = Object.keys(RO).sort((a, b) => Math.abs(s[b] - .5) - Math.abs(s[a] - .5)).slice(0, k || 5).sort((a, b) => RO[a] - RO[b]);
  let o = ks[ks.length - 1]; for (let i = ks.length - 2; i >= 0; i--) o = ks[i] + ' { ' + o + ' }'; return 'Ξ { ' + o + ' }';
}

/* una fila [a,b,c] → tensión medible. d = polo a − polo b sobre los 8 ejes */
function tension(row, idx) {
  const [a, b, c] = row, va = vec(a), vb = vec(b), vc = vec(c);
  const d = va.map((x, i) => x - vb[i]);
  const dist = nrm(d);
  const axes = d.map((x, k) => [k, Math.abs(x)]).filter(([, x]) => x > 0).sort((p, q) => q[1] - p[1] || p[0] - q[0]).slice(0, 2).map(([k]) => k);
  // [P] tipo de unión: contención si un polo es ≥1.5× el otro; circulación si apuntan en sentidos opuestos; si no, tercero emergente
  const na = nrm(va), nb = nrm(vb);
  const union = Math.max(na, nb) >= 1.5 * (Math.min(na, nb) || 1e-9) ? 'contencion' : cos(va, vb) < -0.3 ? 'circulacion' : 'emergente';
  return { idx, a, b, c, va, vb, vc, d, dist, axes, union, bigIsA: na >= nb, wa: .5 };
}

const word = (k, sign, strong) => AW[AX[k]][sign < 0 ? 'neg' : 'pos'][strong ? 1 : 0];
function poles(t) {            // palabras opuestas garantizadas: el signo sale de d, no de cada polo
  const A = [], B = [];
  t.axes.forEach(k => { const s = Math.sign(t.d[k]), st = Math.abs(t.d[k]) >= 1; A.push(word(k, s, st)); B.push(word(k, -s, st)); });
  return [A.join(' with '), B.join(' with ')];
}
function third(t) {            // raccord: eje más fuerte del arcano de la suma, fuera de los ejes en tensión
  let k = -1;
  t.vc.forEach((x, i) => { if (!t.axes.includes(i) && (k < 0 || Math.abs(x) > Math.abs(t.vc[k]))) k = i; });
  return k < 0 || Math.abs(t.vc[k]) < 0.25 ? 'a single thread of light' : word(k, Math.sign(t.vc[k]), false);
}
function edge(rho) {          // umbrales de lectura del psicógrafo: <0.6 confirma, <1.2 tensión moderada, ≥1.2 se aleja
  if (rho == null) return 'a clear but soft edge separates the two sides';
  return rho < 0.6 ? 'the boundary between the two sides dissolves in a soft gradient'
    : rho >= 1.2 ? 'a hard, razor-clean edge separates the two sides' : 'a clear but soft edge separates the two sides';
}
/* peso del polo a: posición del estado dinámico entre los polos, proyectada sobre d. 1 = en a, 0 = en b, .5 = al medio */
function lean(t, dy) {
  const m = t.va.map((x, i) => (x + t.vb[i]) / 2), dd = t.d.reduce((s, x) => s + x * x, 0) || 1;
  return clamp(.5 + dy.reduce((s, x, i) => s + (x - m[i]) * t.d[i], 0) / dd, 0, 1);
}
const dom = t => t.wa >= .65 ? 'a' : t.wa <= .35 ? 'b' : null;     // polo que toma dos tercios, o null si hay equilibrio
const ordered = t => { const [pa, pb] = poles(t); return dom(t) === 'b' ? [pb, pa, 'b'] : [pa, pb, dom(t) || 'a']; };  // el dominante va primero

/* 1ª tensión → eje central del cuadro */
function mainClause(t) {
  const [pa, pb] = poles(t), th = third(t), d = dom(t), [first, second] = ordered(t);
  if (t.union === 'contencion') {
    const [big, small] = d ? [first, second] : (t.bigIsA ? [pa, pb] : [pb, pa]);
    return `A frame within a frame: the outer space holds ${big}; inside the inner doorway the world turns to ${small}. ${cap(th)} appears on both sides of the inner frame`;
  }
  if (t.union === 'circulacion') {
    const tail = d ? `; the mirror is uneven, the ${d === 'a' ? 'left' : 'right'} half takes two thirds` : '';
    return `The composition is mirrored and closes in a loop: the left half carries ${pa}, the right half carries ${pb}, each echoing the other${tail}. ${cap(th)} runs across both halves`;
  }
  const off = d ? `, set off-center so the ${d === 'a' ? 'left' : 'right'} side takes two thirds of the frame` : ', set at the exact center';
  return `A tall doorway divides the frame${off}. Left: ${pa}. Right: ${pb}. ${cap(th)} spills through the doorway across both sides, binding them`;
}
const depthClause = t => { const [f, b] = ordered(t); return `In depth, the foreground holds ${f} while the background holds ${b}, tied together by ${third(t)}`; };
const diagClause = t => {
  const [f, b] = ordered(t);
  return dom(t) ? `A diagonal of light runs through the frame: ${f} along most of its length, ${b} only at its far end`
                : `A diagonal of light runs through the frame: ${f} on one side, ${b} on the other`;
};
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function topAxisWord(n) { const v = vec(n); let k = 0; v.forEach((x, i) => { if (Math.abs(x) > Math.abs(v[k])) k = i; }); return Math.abs(v[k]) < 0.25 ? null : word(k, Math.sign(v[k]), false); }

function traitWords(t) {      // mismos umbrales y palabras que el psicógrafo
  const o = []; if (!t) return o;
  if (t.reflexion > .6) o.push('a contemplative, patient long-exposure feel');
  if (t.impulso > .62) o.push('spontaneous, gestural energy');
  if (t.precision > .5) o.push('meticulous, razor-sharp detail');
  if (t.radicalidad > .5) o.push('uncompromising high contrast');
  return o;
}

function tensionPrompt(date, opts = {}) {
  const aspect = opts.aspect || '16:9', M = matrix(date), st = staticVec(date, opts), notes = [];
  const dy = opts.dyn && opts.dyn.length === 8 ? opts.dyn.map(x => clamp(+x)) : null;
  const events = opts.events ?? (dy ? 40 : 0), pi = clamp(events / 60, .2, .9);
  const rho = dy ? Math.hypot(...dy.map((x, i) => x - st[i])) / nrm0(st) : (opts.rho ?? null);
  const diff = dy ? dy.map((x, i) => x - st[i]) : null;
  let kLive = -1; if (diff) diff.forEach((x, i) => { if (kLive < 0 || Math.abs(x) > Math.abs(diff[kLive])) kLive = i; });

  const all = M.tab.map((r, i) => tension(r, i));
  const live = all.filter(t => t.dist > 1e-9);
  if (live.length < all.length) notes.push(`fila(s) ${all.filter(t => t.dist <= 1e-9).map(t => t.idx + 1).join(', ')} sin tensión (polos iguales): es el centro, se usa como foco y no como par`);
  // [P] puntaje = distancia entre polos × (1 + alineación con el desplazamiento vivo): pasan primero las tensiones que el test está moviendo
  live.forEach(t => { const al = diff && nrm(diff) > 1e-9 ? Math.abs(cos(t.d, diff)) : 0; t.score = t.dist * (1 + al); if (dy) t.wa = lean(t, dy); });
  const sorted = live.slice().sort((p, q) => q.score - p.score || p.idx - q.idx), top = [], used = new Set();
  while (top.length < 3 && top.length < sorted.length) {
    const pick = sorted.find(t => !top.includes(t) && !used.has(t.axes[0])) || sorted.find(t => !top.includes(t));
    if (used.has(pick.axes[0])) notes.push(`la tensión de la fila ${pick.idx + 1} repite el eje ${AXL[AX[pick.axes[0]]].join('↔')}: no hay otra distinta`);
    used.add(pick.axes[0]); top.push(pick);
  }
  if (top.length < 3) notes.push('hay menos de 3 tensiones distintas');
  const rest = live.filter(t => !top.includes(t));
  if (rest.length) notes.push(`${rest.length} tensión(es) menores quedan fuera del cuadro (filas ${rest.map(t => t.idx + 1).join(', ')}); ver secuencia con --seq`);
  if (!dy) notes.push('[P] sin estado dinámico: izquierda/derecha y primer plano/fondo siguen el orden a,b de la tabla (arbitrario)');
  else notes.push('[P] con estado dinámico, el polo más cercano al estado actual toma dos tercios del cuadro o el primer plano; si hay equilibrio (peso 0,35–0,65) el orden a,b es arbitrario');
  notes.push('[P] el tipo de unión, los umbrales y el puntaje son propuestas de diseño');

  const parts = ['Cinematic still'];
  if (top[0]) parts.push(mainClause(top[0]));
  if (top[1]) parts.push(depthClause(top[1]));
  if (top[2]) parts.push(diagClause(top[2]));
  const up = topAxisWord(M.cielo), dn = topAxisWord(M.tierra);
  if (up && dn && up !== dn) parts.push(`The upper part of the frame carries ${up}; the lower part carries ${dn}`);
  // foco = cero dinámico del manual, value(Ξ) = π·dinámico − (1−π)·estático; sin estado dinámico, el arcano del centro
  let foc;
  if (dy) { const tp = dy.map((x, i) => pi * x - (1 - pi) * st[i]); let k = 0; tp.forEach((x, i) => { if (Math.abs(x) > Math.abs(tp[k])) k = i; }); foc = Math.abs(tp[k]) < .15 ? null : word(k, Math.sign(tp[k]), false); }
  else foc = topAxisWord(M.E);
  parts.push(`A single sharp focal point sits where the lines cross${foc ? `, marked by ${foc}` : ''}`);
  if (dy) {
    if (rho >= .2) {
      const sgn = Math.sign(diff[kLive]), strong = Math.abs(diff[kLive]) >= .8;
      parts.push(`At the threshold, the starting side shows ${word(kLive, -sgn, strong)}; the present side shows ${word(kLive, sgn, strong)}`);
    } else notes.push('desplazamiento vivo casi nulo (ρ < 0,2): el umbral no lleva cláusula propia');
  }
  parts.push(cap(edge(rho)));
  const tw = traitWords(opts.traits);
  if (tw.length) parts.push(cap(tw.join('; ')));
  parts.push(`Eye-level, 35mm lens, deep focus. Aspect ratio ${aspect}, no text`);
  const prompt = parts.join('. ').replace(/\.\./g, '.') + '.';

  const label = t => t.axes.map(k => AXL[AX[k]].join(' ↔ ')).join(' y ');
  const reflexion = top.map(t => `La imagen sostiene a la vez ${label(t)}. ¿Qué parte ves primero? ¿Qué cambiaría si el otro lado ganara espacio?`);
  if (dy && rho >= .2) reflexion.push(`Entre tu punto de partida y hoy, el mayor desplazamiento está en ${AXL[AX[kLive]].join(' ↔ ')}. ¿Qué lado del umbral reconoces como tuyo hoy?`);
  const trazas = top.map(t => ({ fila: t.idx + 1, polos: [ARC[t.a - 1][0], ARC[t.b - 1][0]], tercero: ARC[t.c - 1][0], union: t.union, distancia: +t.dist.toFixed(2), pesoPoloA: +t.wa.toFixed(2), ejes: t.axes.map(k => AXL[AX[k]].join('↔')) }));
  const estado = { estatico: st.map(x => +x.toFixed(2)), firmaEstatica: sigS(sigma(st, null, rho || 0)) };
  if (dy) Object.assign(estado, { dinamico: dy.map(x => +x.toFixed(2)), rho: +rho.toFixed(2), pi: +pi.toFixed(2), ejeVivo: rho >= .2 ? AXL[AX[kLive]].join('↔') : null, firmaDinamica: sigS(sigma(dy, opts.traits, rho)) });

  const out = { prompt, estado, trazas, reflexion, notes };
  if (opts.seq) out.secuencia = sequence(top[0], rho, aspect);
  return out;
}

/* [P] 3 cuadros para la tensión principal: lado a, lado b, resolución */
function sequence(t, rho, aspect) {
  if (!t) return [];
  const [pa, pb] = poles(t), th = third(t);
  return [
    `Cinematic still. A single scene dominated by ${pa}; at the far edge a hint of the opposite appears. Aspect ratio ${aspect}, no text.`,
    `Cinematic still. The same scene, now dominated by ${pb}; at the far edge a hint of the first appears. Aspect ratio ${aspect}, no text.`,
    `Cinematic still. The same scene holding both: ${pa} and ${pb}, joined by ${th}; ${edge(rho)}. Aspect ratio ${aspect}, no text.`,
  ];
}

module.exports = { matrix, staticVec, tension, tensionPrompt, sequence, sigma, sigS };

if (require.main === module) {
  const args = process.argv.slice(2), date = args.find(a => /^\d{4}-\d{2}-\d{2}$/.test(a));
  if (!date) { console.log('Uso: node tension_prompt.js AAAA-MM-DD [--dyn "l,e,o,es,t,r,c,d"] [--events N] [--hour HH:MM] [--body -1..1] [--traits k=v,...] [--rho X] [--seq]'); process.exit(1); }
  const get = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
  const o = { seq: args.includes('--seq') };
  if (get('--dyn')) o.dyn = get('--dyn').split(',').map(Number);
  if (get('--events')) o.events = +get('--events');
  if (get('--hour')) o.hour = get('--hour');
  if (get('--body')) o.body = +get('--body');
  if (get('--rho')) o.rho = +get('--rho');
  if (get('--traits')) o.traits = Object.fromEntries(get('--traits').split(',').map(p => p.split('=')).map(([k, v]) => [k, +v]));
  console.log(JSON.stringify(tensionPrompt(date, o), null, 2));
}
