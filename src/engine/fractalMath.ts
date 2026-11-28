// @ts-nocheck -- ported verbatim from the original project, which compiled without strict index checks.
import {
  ButterflyEffect,
  CausalDiagnostics,
  CharacterCensusItem,
  EnergeticCharge,
  FieldDynamics,
  ForeshadowingLink,
  FourProjectionOutput,
  ObservationTensor,
  OrthogonalComplementNode,
  PlotHoleAlert,
  ProjectedSceneNode,
  QuadripolarStateId,
  RawSceneNode,
  RetrocausalityLink,
  TwistDiagnosis,
} from '../types/fractal';
import { hasPlaneResolution, observeCharacter } from './manualRelations';

export const STATIONS = [
  { id: 0, name: 'Mundo Ordinario', short: 'Origen', angle: 0 },
  { id: 1, name: 'Llamado a la Aventura', short: 'Llamado', angle: 30 },
  { id: 2, name: 'Rechazo del Llamado', short: 'Rechazo', angle: 60 },
  { id: 3, name: 'Encuentro con el Mentor', short: 'Mentor', angle: 90 },
  { id: 4, name: 'Cruce del Umbral', short: 'Umbral', angle: 120 },
  { id: 5, name: 'Pruebas, Aliados y Enemigos', short: 'Pruebas', angle: 150 },
  { id: 6, name: 'Acercamiento a la Cueva', short: 'Cueva', angle: 180 },
  { id: 7, name: 'Calvario / Muerte', short: 'Calvario', angle: 210 },
  { id: 8, name: 'Recompensa', short: 'Elixir', angle: 240 },
  { id: 9, name: 'Camino de Regreso', short: 'Regreso', angle: 270 },
  { id: 10, name: 'Resurrección', short: 'Clímax', angle: 300 },
  { id: 11, name: 'Retorno Transformado', short: 'Retorno', angle: 330 },
] as const;

export const PLANES = [
  { id: 0, name: 'Material / Físico', short: 'Material', color: '#E11D48', ring: 1 },
  { id: 1, name: 'Emocional / Pulsión', short: 'Emocional', color: '#EA580C', ring: 2 },
  { id: 2, name: 'Volitivo / Poder', short: 'Volitivo', color: '#D97706', ring: 3 },
  { id: 3, name: 'Relacional / Vínculo', short: 'Relacional', color: '#10B981', ring: 4 },
  { id: 4, name: 'Expresivo / Revelación', short: 'Expresivo', color: '#0EA5E9', ring: 5 },
  { id: 5, name: 'Estratégico / Visión', short: 'Estratégico', color: '#6366F1', ring: 6 },
  { id: 6, name: 'Trascendental / Sentido', short: 'Sentido', color: '#A855F7', ring: 7 },
] as const;

export const ARCANES = [
  { id: 0, roman: '0', name: 'El Loco', role: 'Impulso puro, salto sin garantías', defaultPolar: 'Dinámico / Activo' },
  { id: 1, roman: 'I', name: 'El Mago', role: 'Herramienta, iniciativa consciente', defaultPolar: 'Activo / Consciente' },
  { id: 2, roman: 'II', name: 'La Sacerdotisa', role: 'Subtexto, secreto guardado (Iceberg)', defaultPolar: 'Receptivo / Estático' },
  { id: 3, roman: 'III', name: 'La Emperatriz', role: 'Gestación orgánica, abundancia', defaultPolar: 'Receptivo / Dinámico' },
  { id: 4, roman: 'IV', name: 'El Emperador', role: 'La Ley, orden institucional o decreto', defaultPolar: 'Estático / Activo' },
  { id: 5, roman: 'V', name: 'El Hierofante', role: 'Tradición, pacto o doctrina', defaultPolar: 'Estático / Normativo' },
  { id: 6, roman: 'VI', name: 'Los Enamorados', role: 'Bifurcación relacional, elección', defaultPolar: 'Relacional / Dual' },
  { id: 7, roman: 'VII', name: 'El Carro', role: 'Avance vectorial, conquista directa', defaultPolar: 'Activo / Dinámico' },
  { id: 8, roman: 'VIII', name: 'La Justicia', role: 'Equilibrio causal, retribución', defaultPolar: 'Estático / Simétrico' },
  { id: 9, roman: 'IX', name: 'El Ermitaño', role: 'Introspección, retirada estratégica', defaultPolar: 'Receptivo / Estático' },
  { id: 10, roman: 'X', name: 'La Rueda', role: 'Giro del destino, contingencia', defaultPolar: 'Dinámico / Cíclico' },
  { id: 11, roman: 'XI', name: 'La Fuerza', role: 'Dominio interno, perseverancia moral', defaultPolar: 'Dinámico / Contenido' },
  { id: 12, roman: 'XII', name: 'El Colgado', role: 'Suspensión, sacrificio, pivote', defaultPolar: 'Estático / Pivote' },
  { id: 13, roman: 'XIII', name: 'La Muerte', role: 'Transmutación, ruptura irreversible', defaultPolar: 'Dinámico / Transformador' },
  { id: 14, roman: 'XIV', name: 'La Templanza', role: 'Síntesis de opuestos, alquimia', defaultPolar: 'Integrador / Fluido' },
  { id: 15, roman: 'XV', name: 'El Diablo', role: 'Atadura, sombra, pacto oscuro', defaultPolar: 'Atractor / Denso' },
  { id: 16, roman: 'XVI', name: 'La Torre', role: 'Colapso súbito, plot twist destructivo', defaultPolar: 'Ruptura de Atractor' },
  { id: 17, roman: 'XVII', name: 'La Estrella', role: 'Horizonte lejano, fe tras la caída', defaultPolar: 'Receptivo / Expansivo' },
  { id: 18, roman: 'XVIII', name: 'La Luna', role: 'Ilusión, ambigüedad, engaño latente', defaultPolar: 'Receptivo / Oculto' },
  { id: 19, roman: 'XIX', name: 'El Sol', role: 'Claridad absoluta, verdad manifiesta', defaultPolar: 'Activo / Radiante' },
  { id: 20, roman: 'XX', name: 'El Juicio', role: 'Llamado final, despertar retrocausal', defaultPolar: 'Resolución / Eco' },
  { id: 21, roman: 'XXI', name: 'El Mundo', role: 'Integración total, atractor terminal', defaultPolar: 'Atractor Terminal' },
] as const;

export const QUADRIPOLAR_META: Record<
  QuadripolarStateId,
  {
    title: string;
    axesLabel: string;
    shortDesc: string;
    color: string;
    bgClass: string;
    borderClass: string;
  }
> = {
  atractor_dominante: {
    title: 'Atractor Dominante',
    axesLabel: 'A/S · Activa (+) · Estática',
    shortDesc: 'Emite sin cambiar respecto al centro de observación.',
    color: '#F59E0B',
    bgClass: 'bg-amber-500/10 text-amber-300',
    borderClass: 'border-amber-500/30',
  },
  agente_en_accion: {
    title: 'Agente en Acción',
    axesLabel: 'A/D · Activa (+) · Dinámica',
    shortDesc: 'Se lanza a la acción en primera persona: ejecuta, confronta, rompe reglas o se desplaza.',
    color: '#10B981',
    bgClass: 'bg-emerald-500/10 text-emerald-300',
    borderClass: 'border-emerald-500/30',
  },
  pozo_silencioso: {
    title: 'Pozo / Voto Silencioso',
    axesLabel: 'R/S · Receptiva (-) · Estática',
    shortDesc: 'Permanece inmutable como testigo o refugio; absorbe el impacto sin quebrarse ni moverse.',
    color: '#6366F1',
    bgClass: 'bg-indigo-500/10 text-indigo-300',
    borderClass: 'border-indigo-500/30',
  },
  transformado_impactado: {
    title: 'Transformado o Impactado',
    axesLabel: 'R/D · Receptiva (-) · Dinámica',
    shortDesc: 'Recibe el golpe de la trama y es arrastrado o transformado por fuerzas fuera de su control.',
    color: '#F43F5E',
    bgClass: 'bg-rose-500/10 text-rose-300',
    borderClass: 'border-rose-500/30',
  },
};

export function clamp(val: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, val));
}

export function getQuadripolarId(charge: EnergeticCharge, dynamics: FieldDynamics): QuadripolarStateId {
  if (charge === 'activa' && dynamics === 'estatica') return 'atractor_dominante';
  if (charge === 'activa' && dynamics === 'dinamica') return 'agente_en_accion';
  if (charge === 'receptiva' && dynamics === 'estatica') return 'pozo_silencioso';
  return 'transformado_impactado';
}

// Distancias geodésicas modulares
export function dArcane(ax: number, ay: number): number {
  const diff = Math.abs(ax - ay);
  return Math.min(diff, 22 - diff);
}

export function dStation(sx: number, sy: number): number {
  const diff = Math.abs(sx - sy);
  return Math.min(diff, 12 - diff);
}

// Índice de Oposición Corregido Ω(x, y)
export function oppositionIndex(
  x: { a: number; q: number; c: number; delta: number },
  y: { a: number; q: number; c: number; delta: number }
): number {
  return (
    0.45 * (dArcane(x.a, y.a) / 11) +
    0.15 * (Math.abs(x.q - y.q) / 2) +
    0.15 * (Math.abs(x.c - y.c) / 6) +
    0.25 * Math.abs(x.delta - y.delta)
  );
}

// Complementariedad Eje Inicio -> Final Γ(u, v)
export function complementarityGamma(
  u: { q: number; a: number; s: number },
  v: { q: number; a: number; s: number }
): number {
  return (
    0.5 * (Math.abs(u.q - v.q) / 2) +
    0.3 * (dArcane(u.a, v.a) / 11) +
    0.2 * (dStation(u.s, v.s) / 6)
  );
}

// Extrae censo de personajes ordenado por peso dramático
export function buildCharacterCensus(scenes: RawSceneNode[]): CharacterCensusItem[] {
  const map = new Map<
    string,
    {
      appearances: number;
      intensitySum: number;
      activaCount: number;
      receptivaCount: number;
      estaticaCount: number;
      dinamicaCount: number;
      archetypeCounts: Map<number, number>;
      notes: string[];
    }
  >();

  scenes.forEach((sc) => {
    sc.characterStates.forEach((cs) => {
      if (!cs.present) return;
      const key = cs.characterName.trim();
      if (!key) return;
      if (!map.has(key)) {
        map.set(key, {
          appearances: 0,
          intensitySum: 0,
          activaCount: 0,
          receptivaCount: 0,
          estaticaCount: 0,
          dinamicaCount: 0,
          archetypeCounts: new Map(),
          notes: [],
        });
      }
      const entry = map.get(key)!;
      entry.appearances += 1;
      entry.intensitySum += cs.intensity ?? sc.iota;
      if (cs.energeticCharge === 'activa') entry.activaCount += 1;
      else entry.receptivaCount += 1;
      if (cs.fieldDynamics === 'estatica') entry.estaticaCount += 1;
      else entry.dinamicaCount += 1;

      const arch = Number.isFinite(cs.archetypeId) ? ((cs.archetypeId % 22) + 22) % 22 : sc.a;
      entry.archetypeCounts.set(arch, (entry.archetypeCounts.get(arch) || 0) + 1);
      if (cs.justification) entry.notes.push(cs.justification);
    });
  });

  const census: CharacterCensusItem[] = [];
  map.forEach((val, name) => {
    let topArch = 0;
    let topCount = -1;
    val.archetypeCounts.forEach((cnt, arch) => {
      if (cnt > topCount) {
        topCount = cnt;
        topArch = arch;
      }
    });
    const arc = ARCANES[topArch] || ARCANES[0];
    census.push({
      name,
      archetypeId: topArch,
      archetypeName: `${arc.roman} · ${arc.name}`,
      appearances: val.appearances,
      avgIntensity: val.appearances > 0 ? val.intensitySum / val.appearances : 0.5,
      dominantCharge: val.activaCount >= val.receptivaCount ? 'activa' : 'receptiva',
      dominantDynamics: val.estaticaCount >= val.dinamicaCount ? 'estatica' : 'dinamica',
      roleSummary: val.notes[0] || arc.role,
    });
  });

  return census.sort((a, b) => b.appearances - a.appearances || b.avgIntensity - a.avgIntensity);
}

/**
 * Proyección Relativista P_ancla sobre la secuencia de escenas.
 * Al cambiar de ancla (ej. de Harry a Snape, o de Irina a Juan), las polaridades,
 * el estado cuadripolar y las relaciones de soporte/confrontación se re-proyectan instantáneamente.
 */
export function projectScenesForAnchor(
  rawScenes: RawSceneNode[],
  anchorName: string | null
): ProjectedSceneNode[] {
  if (!rawScenes || rawScenes.length === 0) return [];

  const sorted = [...rawScenes].sort((a, b) => a.index - b.index);
  const dMax = Math.max(1, ...sorted.map((sc) => sc.d || 1));

  // Paso 1: calcular tau para definir eje u -> v
  const taus = sorted.map((sc) => sc.s + sc.c / 7);
  const tauU = taus[0];
  const tauV = taus[taus.length - 1] !== tauU ? taus[taus.length - 1] : tauU + 1;
  const deltaU = sorted[0].delta;
  const deltaV = sorted[sorted.length - 1].delta;

  return sorted.map((sc, idx) => {
    const tau = sc.s + sc.c / 7;
    const t = clamp((tau - tauU) / (tauV - tauU), 0, 1);
    const deltaIdeal = deltaU + t * (deltaV - deltaU);
    const deltaInertia = Math.abs(sc.delta - deltaIdeal);
    const inertiaClass: 'Estático' | 'Dinámico' = deltaInertia <= 0.12 ? 'Estático' : 'Dinámico';

    // Buscar si el ancla participa en esta escena (coincidencia exacta o parcial)
    const normalizedAnchor = (anchorName || '').trim().toLowerCase();
    const exactMatch = normalizedAnchor
      ? sc.characterStates.find(
          (c) => c.present && c.characterName.trim().toLowerCase() === normalizedAnchor
        )
      : undefined;
    const partialMatch =
      !exactMatch && normalizedAnchor
        ? sc.characterStates.find(
            (c) =>
              c.present &&
              (c.characterName.trim().toLowerCase().includes(normalizedAnchor) ||
                normalizedAnchor.includes(c.characterName.trim().toLowerCase()))
          )
        : undefined;
    const matchedAnchorState = exactMatch || partialMatch;
    const anchorObservation = matchedAnchorState
      ? observeCharacter(sc, matchedAnchorState, matchedAnchorState.characterName)
      : null;

    const anchorPresent = Boolean(matchedAnchorState);
    const projectedCharge: EnergeticCharge = matchedAnchorState
      ? anchorObservation?.energeticCharge ?? matchedAnchorState.energeticCharge
      : sc.p > 0
      ? 'activa'
      : 'receptiva';
    const projectedDynamics: FieldDynamics = matchedAnchorState
      ? anchorObservation?.fieldDynamics ?? matchedAnchorState.fieldDynamics
      : inertiaClass === 'Estático'
      ? 'estatica'
      : 'dinamica';

    const projectedPolarity: 1 | -1 = projectedCharge === 'activa'
      ? 1
      : -1;

    const effectiveDelta = matchedAnchorState ? matchedAnchorState.density : sc.delta;
    const effectiveIota = matchedAnchorState ? matchedAnchorState.intensity : sc.iota;
    const effectiveArcane = matchedAnchorState
      ? ((matchedAnchorState.archetypeId % 22) + 22) % 22
      : sc.a;

    const q = projectedPolarity * effectiveIota;
    const tension = clamp(0.65 * effectiveDelta + 0.35 * effectiveIota, 0, 1);
    const dimensionD = Math.round(13 - 12 * (sc.d / dMax));

    const qId = getQuadripolarId(projectedCharge, projectedDynamics);
    const qMeta = QUADRIPOLAR_META[qId];

    // Relaciones polares de los demás personajes frente al Ancla en esta escena (proyección relativista)
    const interactingCharacters = sc.characterStates
      .filter(
        (c) =>
          c.present &&
          (!matchedAnchorState ||
            c.characterName.trim().toLowerCase() !==
              matchedAnchorState.characterName.trim().toLowerCase())
      )
      .map((c) => {
        const view = observeCharacter(sc, c, matchedAnchorState?.characterName ?? anchorName);
        const charge = view?.energeticCharge ?? c.energeticCharge;
        const dynamics = view?.fieldDynamics ?? c.fieldDynamics;
        const polarityToAnchor: 1 | -1 | 0 = view?.polarityToAnchor ??
          (anchorName ? 0 : c.relativePolarityToAnchor ?? 0);
        return {
          name: c.characterName,
          polarityToAnchor,
          archetypeId: ((c.archetypeId % 22) + 22) % 22,
          quadripolarState: getQuadripolarId(charge, dynamics),
          roleNote:
            view?.justification || c.justification ||
            `${c.energeticCharge === 'activa' ? 'Activa' : 'Receptiva'} · ${
              c.fieldDynamics === 'estatica' ? 'Estática' : 'Dinámica'
            }`,
        };
      });

    const iTwist = Math.abs((sc.qNarrator ?? q) - (sc.qReader ?? q));

    return {
      ...sc,
      index: idx,
      a: effectiveArcane,
      delta: effectiveDelta,
      iota: effectiveIota,
      anchorPresent,
      projectedPolarity,
      projectedCharge,
      projectedDynamics,
      quadripolarState: qId,
      quadripolarLabel: qMeta.title,
      quadripolarJustification:
        anchorObservation?.justification || matchedAnchorState?.justification ||
        `En el marco actual, la escena opera en régimen ${qMeta.axesLabel.toLowerCase()} (Δ=${deltaInertia.toFixed(2)}).`,
      q,
      tau,
      t,
      deltaInertia,
      inertiaClass,
      tension,
      dimensionD,
      iTwist,
      interactingCharacters,
    };
  });
}

/**
 * Tensor Causal Determinista:
 * Calcula Retrocausalidad (R), Foreshadowing (F), Efecto Mariposa (M),
 * Deus ex Machina vs Deus ex Nihil, Plot Holes, Hilo del Ancla y Complemento Ortogonal V^\perp.
 */
export function computeCausalDiagnostics(
  nodes: ProjectedSceneNode[],
  tensor: ObservationTensor,
  anchorName: string | null
): CausalDiagnostics {
  const K = nodes.length;
  const butterflies: ButterflyEffect[] = [];
  const foreshadowings: ForeshadowingLink[] = [];
  const retrocausalities: RetrocausalityLink[] = [];
  const twists: TwistDiagnosis[] = [];
  const plotHoles: PlotHoleAlert[] = [];

  if (K === 0) {
    return {
      butterflies,
      foreshadowings,
      retrocausalities,
      twists,
      plotHoles,
      anchorThreadEdges: [],
      complementNodes: computeOrthogonalComplement([]),
      coverageRatio: 0,
      gammaArc: 0,
      declaredVsManifested: {
        declared: tensor.declaredIntent || 'Sin intención declarada',
        manifested: 'Carga un manuscrito para calcular el flujo manifestado.',
        coherenceScore: 0,
      },
    };
  }

  // Indexed, text-supported cross-plane links; temporal reinterpretation is a narrative hypothesis.
  nodes.forEach((target, targetIndex) => {
    target.planeResolutions?.forEach((link) => {
      const sourceIndex = nodes.findIndex((source) => source.index === link.fromSceneIndex);
      const source = nodes[sourceIndex];
      if (!source || !hasPlaneResolution(source, target, anchorName)) return;
      retrocausalities.push({
        fromFutureIndex: targetIndex, toPastIndex: sourceIndex,
        futureTitle: target.title, pastTitle: source.title,
        magnitude: clamp(Math.abs(target.q - source.q) / 2 + Math.abs(target.tension - source.tension) / 2),
        explanation: `[Hipótesis narrativa: ${link.kind}] ${PLANES[source.c]?.short} → ${PLANES[target.c]?.short}: ${link.explanation} Evidencia: «${link.evidence}».`,
      });
    });
  });

  // 1. Foreshadowing F_{i -> j} y Retrocausalidad R_{j -> i}
  for (let i = 0; i < K; i++) {
    for (let j = i + 2; j < K; j++) {
      const ni = nodes[i];
      const nj = nodes[j];
      const samePlane = ni.c === nj.c;
      const sameArcane = ni.a === nj.a;

      if (samePlane || sameArcane) {
        const strength = (j - i - 1) / Math.max(K - 2, 1);
        foreshadowings.push({
          fromIndex: i,
          toIndex: j,
          fromTitle: ni.title,
          toTitle: nj.title,
          sharedAxis: samePlane && sameArcane ? 'ambos' : samePlane ? 'plano' : 'arcano',
          strength,
        });

        // Retrocausalidad: s_j > s_i + 1 y signos polares opuestos
        if (!hasPlaneResolution(ni, nj, anchorName) && nj.s > ni.s + 1 && Math.sign(nj.q) !== Math.sign(ni.q)) {
          const mag = Math.abs(nj.q - ni.q) * (nj.tension / 2);
          retrocausalities.push({
            fromFutureIndex: j,
            toPastIndex: i,
            futureTitle: nj.title,
            pastTitle: ni.title,
            magnitude: mag,
            explanation: `La escena "${nj.title}" invierte el signo polar (q: ${ni.q.toFixed(2)} → ${nj.q.toFixed(2)}) sobre el mismo ${sameArcane ? `arcano (${ARCANES[ni.a]?.name})` : `plano (${PLANES[ni.c]?.short})`}, resignificando el pasado.`,
          });
        }
      }

      // 2. Efecto Mariposa M_{i -> j}
      if (ni.tension <= 0.45 && nj.tension >= 0.85 && nj.tension - ni.tension > 0.45) {
        let valleyMin: number | null = null;
        let hasValley = false;
        for (let k = i + 1; k < j; k++) {
          if (valleyMin === null || nodes[k].tension < valleyMin) {
            valleyMin = nodes[k].tension;
          }
          if (nodes[k].tension < nj.tension - 0.2) {
            hasValley = true;
          }
        }
        if (hasValley) {
          butterflies.push({
            fromIndex: i,
            toIndex: j,
            fromTitle: ni.title,
            toTitle: nj.title,
            tStart: ni.tension,
            tEnd: nj.tension,
            valleyMin,
            magnitude: nj.tension - ni.tension,
            description: `Perturbación mínima (T=${ni.tension.toFixed(2)}) en "${ni.title}" atraviesa un valle (mín=${valleyMin?.toFixed(2)}) y detona crisis (T=${nj.tension.toFixed(2)}) en "${nj.title}".`,
          });
        }
      }
    }
  }

  // 3. Deus ex Machina vs Deus ex Nihil
  for (let k = 1; k < K; k++) {
    const nk = nodes[k];
    // Contar conexiones previas en el subgrafo G_{t < k} (mismo plano o mismo arcano o personaje coincidente)
    let inDegree = 0;
    for (let prev = 0; prev < k; prev++) {
      if (hasPlaneResolution(nodes[prev], nk, anchorName) || nodes[prev].a === nk.a || nodes[prev].c === nk.c) {
        inDegree += 1;
      }
    }

    const isClimaxOrResolution = nk.s >= 7 || nk.tension >= 0.8 || nk.isClimaxCandidate;

    if (isClimaxOrResolution && inDegree === 0) {
      twists.push({
        sceneIndex: k,
        sceneTitle: nk.title,
        classification: 'Deus ex Machina',
        inDegree: 0,
        iTwist: nk.iTwist,
        reason: `InDegree = 0 en G(t < ${k + 1}): el arcano ${ARCANES[nk.a]?.name} en el plano ${PLANES[nk.c]?.short} irrumpe en el clímax sin siembra causal previa.`,
      });
    } else if (inDegree > 0 && nk.iTwist >= 0.45) {
      twists.push({
        sceneIndex: k,
        sceneTitle: nk.title,
        classification: 'Deus ex Nihil Legítimo',
        inDegree,
        iTwist: nk.iTwist,
        reason: `InDegree = ${inDegree} > 0 con diferencia epistémica I_twist = ${nk.iTwist.toFixed(2)} entre O_narrador y O_lector: giro sostenido por polos receptivos previos.`,
      });
    }

    // Cancelación destructiva arbitraria (falso cierre / Deus ex Nihil negativo)
    const prevNode = nodes[k - 1];
    if (!nodes.some((source) => hasPlaneResolution(source, nk, anchorName)) && prevNode.tension >= 0.75 && prevNode.tension - nk.tension >= 0.45) {
      const omega = oppositionIndex(prevNode, nk);
      if (omega < 0.35) {
        twists.push({
          sceneIndex: k,
          sceneTitle: nk.title,
          classification: 'Cancelación Arbitraria',
          inDegree,
          iTwist: nk.iTwist,
          reason: `Caída abrupta de tensión (ΔT = -${(prevNode.tension - nk.tension).toFixed(2)}) sin síntesis dialéctica válida (Ω = ${omega.toFixed(2)} < 0.35).`,
        });
      }
    }
  }

  // 4. Plot Holes & Loopholes (dependientes del marco del Ancla)
  for (let i = 1; i < K; i++) {
    const prev = nodes[i - 1];
    const curr = nodes[i];

    // Salto de estación >= 4 sin puente
    if (curr.s - prev.s >= 4 && !nodes.some((source) => hasPlaneResolution(source, curr, anchorName))) {
      plotHoles.push({
        id: `jump-${i}`,
        type: 'Salto Causal Sin Transición',
        severity: 'media',
        sceneIndices: [i - 1, i],
        title: `Salto de estación ${prev.s} → ${curr.s}`,
        description: `Salto desde "${STATIONS[prev.s]?.name}" hacia "${STATIONS[curr.s]?.name}" omitiendo etapas intermedias sin operador puente.`,
      });
    }

    // Inversión polar abrupta del ancla o personaje sin variación de densidad
    if (
      prev.anchorPresent &&
      curr.anchorPresent &&
      prev.projectedPolarity !== curr.projectedPolarity &&
      Math.abs(curr.delta - prev.delta) < 0.15
    ) {
      plotHoles.push({
        id: `polar-${i}`,
        type: 'Inversión Polar Sin Costo',
        severity: 'alta',
        sceneIndices: [i - 1, i],
        title: `Cambio de signo en ${anchorName || 'el ancla'} (${prev.title} → ${curr.title})`,
        description: `El ancla pasa de ${prev.projectedCharge} a ${curr.projectedCharge} con Δδ = ${Math.abs(curr.delta - prev.delta).toFixed(2)} < 0.15. Verifica si un cambio de ancla revela la coherencia oculta.`,
      });
    }
  }

  // Tensiones huérfanas en Acto I (s <= 4) sin eco en Acto II/III
  nodes.forEach((n, idx) => {
    if (n.s <= 4 && n.tension >= 0.7) {
      const hasPartner = nodes.some(
        (m, mIdx) => mIdx > idx && (hasPlaneResolution(n, m, anchorName) || ((m.a === n.a || m.c === n.c) && m.projectedPolarity !== n.projectedPolarity))
      );
      if (!hasPartner) {
        plotHoles.push({
          id: `orphan-${idx}`,
          type: 'Tensión Huérfana',
          severity: 'media',
          sceneIndices: [idx],
          title: `Dipolo abierto sin respuesta en "${n.title}"`,
          description: `Alta tensión inicial (T=${n.tension.toFixed(2)}) en ${PLANES[n.c]?.short} que no recibe su contraparte polar en escenas posteriores.`,
        });
      }
    }
  });

  // 5. Hilo del Ancla (conexiones contiguas + resonancias no contiguas entre escenas donde participa el ancla)
  const anchorNodes = nodes.filter((n) => n.anchorPresent);
  const anchorThreadEdges: CausalDiagnostics['anchorThreadEdges'] = [];
  for (let i = 0; i < anchorNodes.length - 1; i++) {
    const curr = anchorNodes[i];
    const next = anchorNodes[i + 1];
    anchorThreadEdges.push({
      fromIndex: curr.index,
      toIndex: next.index,
      type: next.index - curr.index === 1 ? 'contigua' : 'resonancia',
    });
  }
  // Resonancias no contiguas dentro del hilo del ancla con mismo plano o arcano
  for (let i = 0; i < anchorNodes.length; i++) {
    for (let j = i + 2; j < anchorNodes.length; j++) {
      if (anchorNodes[i].a === anchorNodes[j].a || anchorNodes[i].c === anchorNodes[j].c) {
        anchorThreadEdges.push({
          fromIndex: anchorNodes[i].index,
          toIndex: anchorNodes[j].index,
          type: 'resonancia',
        });
      }
    }
  }

  // 6. Complemento Ortogonal V^\perp
  const complementNodes = computeOrthogonalComplement(nodes);
  const activeCoords = new Set(nodes.map((n) => `${n.s}-${n.c}`));
  const coverageRatio = activeCoords.size / 84;
  const gammaArc = complementarityGamma(nodes[0], nodes[K - 1]);

  // 7. Contraste Intención Declarada vs Flujo Manifestado
  const avgTension = nodes.reduce((s, n) => s + n.tension, 0) / K;
  const activeRatio = nodes.filter((n) => n.projectedPolarity > 0).length / K;
  const dynamicRatio = nodes.filter((n) => n.projectedDynamics === 'dinamica').length / K;
  const deusMachinaCount = twists.filter((t) => t.classification === 'Deus ex Machina').length;

  const manifestedSummary = `Tensión media ${Math.round(avgTension * 100)}%, régimen ${Math.round(activeRatio * 100)}% Activo / ${Math.round(dynamicRatio * 100)}% Dinámico, complementariedad inicio-cierre Γ=${gammaArc.toFixed(2)}, cobertura fractal ${activeCoords.size}/84 nodos${deusMachinaCount > 0 ? ` y ${deusMachinaCount} alerta(s) de ruptura causal` : ''}.`;

  const coherenceScore = clamp(
    0.45 * gammaArc +
      0.3 * (1 - Math.min(1, plotHoles.length * 0.15)) +
      0.25 * (deusMachinaCount === 0 ? 1 : 0.4),
    0,
    1
  );

  return {
    butterflies: butterflies.slice(0, 6),
    foreshadowings: foreshadowings.slice(0, 8),
    retrocausalities: retrocausalities.slice(0, 6),
    twists,
    plotHoles: plotHoles.slice(0, 8),
    anchorThreadEdges,
    complementNodes,
    coverageRatio,
    gammaArc,
    declaredVsManifested: {
      declared:
        tensor.declaredIntent.trim() ||
        `Telos "${tensor.telos}" en género ${tensor.genre} (análisis autónomo).`,
      manifested: manifestedSummary,
      coherenceScore,
    },
  };
}

/**
 * Calcula los nodos en el complemento ortogonal V^\perp (nodos apagados del mandala 12x7).
 * Cuanto más ortogonal es una coordenada (estación y plano poco visitados por V_historia),
 * mayor energía potencial no colapsada posee.
 */
export function computeOrthogonalComplement(nodes: ProjectedSceneNode[]): OrthogonalComplementNode[] {
  const activeCoords = new Set(nodes.map((n) => `${n.s}-${n.c}`));
  const stationLoad = Array(12).fill(0);
  const planeLoad = Array(7).fill(0);

  nodes.forEach((n) => {
    stationLoad[n.s] = (stationLoad[n.s] || 0) + 1;
    planeLoad[n.c] = (planeLoad[n.c] || 0) + 1;
  });

  const maxStation = Math.max(1, ...stationLoad);
  const maxPlane = Math.max(1, ...planeLoad);

  const result: OrthogonalComplementNode[] = [];
  for (let s = 0; s < 12; s++) {
    for (let c = 0; c < 7; c++) {
      if (!activeCoords.has(`${s}-${c}`)) {
        // Energía ortogonal: máxima cuando ni la estación s ni el plano c han sido saturados
        const orthoS = 1 - stationLoad[s] / maxStation;
        const orthoC = 1 - planeLoad[c] / maxPlane;
        const potentialEnergy = clamp(0.55 * orthoS + 0.45 * orthoC, 0.15, 1);

        result.push({
          s,
          c,
          stationName: STATIONS[s].name,
          planeName: PLANES[c].name,
          potentialEnergy,
          suggestionHint: `Explorar ${PLANES[c].short} en ${STATIONS[s].short} (subespacio V⊥ no colapsado)`,
        });
      }
    }
  }

  return result.sort((a, b) => b.potentialEnergy - a.potentialEnergy);
}

/**
 * Cuatro-Proyección Cuaternaria (Sección 7 del PDF PROYECTO_INTEGRAL):
 * Dado F = (t_F, Δ_F, δ_F, ι_F) en [0,1]^4, invierte el presente P = 1 - F,
 * aplica perturbación mínima ε, proyecta e_1..e_4 y calcula los pesos gaussianos w_k.
 */
export function computeFourProjection(F: [number, number, number, number]): FourProjectionOutput {
  const desiredF: [number, number, number, number] = [
    clamp(F[0]),
    clamp(F[1]),
    clamp(F[2]),
    clamp(F[3]),
  ];

  // Inversión polar retroactiva del presente P = 1 - F
  const invertedP: [number, number, number, number] = [
    clamp(1 - desiredF[0]),
    clamp(1 - desiredF[1]),
    clamp(1 - desiredF[2]),
    clamp(1 - desiredF[3]),
  ];

  // Vector perturbación mínima ε
  const diff = [
    desiredF[0] - invertedP[0],
    desiredF[1] - invertedP[1],
    desiredF[2] - invertedP[2],
    desiredF[3] - invertedP[3],
  ];
  const normDiff = Math.hypot(...diff) || 1;
  const eps0 = 0.05;
  const eps = diff.map((d) => (d / normDiff) * eps0);

  const perturbedP: [number, number, number, number] = [
    clamp(invertedP[0] + eps[0]),
    clamp(invertedP[1] + eps[1]),
    clamp(invertedP[2] + eps[2]),
    clamp(invertedP[3] + eps[3]),
  ];

  const rawExtremes: {
    id: 'e1' | 'e2' | 'e3' | 'e4';
    label: string;
    subtitle: string;
    deltaVec: [number, number, number, number];
  }[] = [
    {
      id: 'e1',
      label: 'Extremo Activo',
      subtitle: 'Intervención / Choque frontal',
      deltaVec: [0.3, 0, 0.2, 0.2],
    },
    {
      id: 'e2',
      label: 'Extremo Receptivo',
      subtitle: 'Asimilación / Entrega estratégica',
      deltaVec: [-0.3, 0, -0.2, -0.2],
    },
    {
      id: 'e3',
      label: 'Extremo Dinámico',
      subtitle: 'Ruptura de reglas / Aceleración',
      deltaVec: [0, 0.3, 0.25, 0],
    },
    {
      id: 'e4',
      label: 'Extremo Estático',
      subtitle: 'Anclaje / Contención silenciosa',
      deltaVec: [0, -0.3, -0.25, 0],
    },
  ];

  const vectors = rawExtremes.map((ex) => {
    const v: [number, number, number, number] = [
      clamp(perturbedP[0] + ex.deltaVec[0]),
      clamp(perturbedP[1] + ex.deltaVec[1]),
      clamp(perturbedP[2] + ex.deltaVec[2]),
      clamp(perturbedP[3] + ex.deltaVec[3]),
    ];
    const dist = Math.hypot(
      v[0] - desiredF[0],
      v[1] - desiredF[1],
      v[2] - desiredF[2],
      v[3] - desiredF[3]
    );
    return { ...ex, vector: v, dist };
  });

  const sigma = Math.max(0.01, vectors.reduce((s, v) => s + v.dist, 0) / 4);
  const rawWeights = vectors.map((v) => Math.exp(-(v.dist * v.dist) / (2 * sigma * sigma)));
  const sumW = rawWeights.reduce((a, b) => a + b, 0) || 1;

  return {
    desiredF,
    invertedP,
    perturbedP,
    extremes: vectors.map((v, i) => ({
      id: v.id,
      label: v.label,
      subtitle: v.subtitle,
      vector: v.vector,
      weight: Math.round((rawWeights[i] / sumW) * 1000) / 10,
    })),
  };
}
