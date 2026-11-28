export type EnergeticCharge = 'activa' | 'receptiva';
export type FieldDynamics = 'estatica' | 'dinamica';

export type QuadripolarStateId =
  | 'atractor_dominante'
  | 'agente_en_accion'
  | 'pozo_silencioso'
  | 'transformado_impactado';

export type TelosType = 'Generar' | 'Mostrar' | 'Explicar' | 'Describir';

export interface ObservationTensor {
  telos: TelosType;
  genre: string;
  audienceThreshold: 'baja' | 'media' | 'alta';
  icebergRatio: number; // 0..1 (visible vs subtexto)
  declaredIntent: string;
  isCompleteWork: boolean;
}

export interface CharacterPerspective {
  characterName: string;
  present: boolean;
  energeticCharge: EnergeticCharge; // Activa (+) vs Receptiva (-)
  fieldDynamics: FieldDynamics; // Estática (Mente) vs Dinámica (Cuerpo)
  relativePolarityToAnchor?: 1 | -1; // +1 soporte, -1 confrontación (se re-proyecta por ancla)
  localPolarity: 1 | -1;
  intensity: number; // 0..1
  density: number; // 0..1
  archetypeId: number; // 0..21
  justification: string;
  observations?: AnchorObservation[];
}

export interface AnchorObservation {
  anchorName: string;
  energeticCharge: EnergeticCharge;
  fieldDynamics: FieldDynamics;
  polarityToAnchor: 1 | -1;
  justification: string;
}

export interface NarrativeDipole {
  emitter: string;
  receiver: string;
  mode: 'contencion' | 'circulacion';
  depth: number;
  evidence: string;
  explanation: string;
}

export interface PlaneResolution {
  fromSceneIndex: number;
  sourcePlane: number;
  anchorName: string;
  kind: 'resolucion' | 'reinterpretacion';
  evidence: string;
  explanation: string;
}

export interface RawSceneNode {
  id: string;
  index: number; // orden cronológico 0..K-1
  chunkIndex: number;
  title: string;
  summary: string;
  excerpt: string;
  // Coordenadas 7-tupla base (marco narrador)
  s: number; // Estación 0..11
  c: number; // Plano / Chakra 0..6
  a: number; // Arcano 0..21
  p: 1 | -1; // Polaridad direccional (-1 | +1)
  delta: number; // Densidad dramática [0, 1]
  iota: number; // Intensidad polar [0, 1]
  d: number; // Profundidad fractal [0..4]
  // Marcos epistémicos para Deus ex Nihil vs Machina
  qReader: number; // Carga percibida por el lector [-1, 1]
  qNarrator: number; // Carga real orquestada por el narrador [-1, 1]
  // Causalidad narrativa declarada
  causes: string[];
  effects: string[];
  isClimaxCandidate?: boolean;
  // Perspectivas por personaje para proyección relativista P_ancla
  characterStates: CharacterPerspective[];
  dipoles?: NarrativeDipole[];
  planeResolutions?: PlaneResolution[];
  rhythm?: { phase: 'expansion' | 'contraccion' | 'pausa'; explanation: string };
}

export interface ProjectedSceneNode extends RawSceneNode {
  // Coordenadas proyectadas respecto al Ancla actual
  anchorPresent: boolean;
  projectedPolarity: 1 | -1;
  projectedCharge: EnergeticCharge;
  projectedDynamics: FieldDynamics;
  quadripolarState: QuadripolarStateId;
  quadripolarLabel: string;
  quadripolarJustification: string;
  q: number; // Carga polar continua p * iota
  tau: number; // Tiempo métrico continuo s + c/7
  t: number; // Progresión normalizada [0, 1]
  deltaInertia: number; // Desviación de inercia respecto al eje inicio->final
  inertiaClass: 'Estático' | 'Dinámico';
  tension: number; // T(n) = 0.65 * delta + 0.35 * iota
  dimensionD: number; // D(n) en [1, 13]
  iTwist: number; // |qNarrator - qReader|
  interactingCharacters: {
    name: string;
    polarityToAnchor: 1 | -1 | 0; // 0 = no documented support/confrontation
    archetypeId: number;
    roleNote: string;
    quadripolarState?: QuadripolarStateId;
  }[];
}

export interface CharacterCensusItem {
  name: string;
  archetypeId: number;
  archetypeName: string;
  appearances: number;
  avgIntensity: number;
  dominantCharge: EnergeticCharge;
  dominantDynamics: FieldDynamics;
  roleSummary: string;
}

export interface ButterflyEffect {
  fromIndex: number;
  toIndex: number;
  fromTitle: string;
  toTitle: string;
  tStart: number;
  tEnd: number;
  valleyMin: number | null;
  magnitude: number;
  description: string;
}

export interface ForeshadowingLink {
  fromIndex: number;
  toIndex: number;
  fromTitle: string;
  toTitle: string;
  sharedAxis: 'plano' | 'arcano' | 'ambos';
  strength: number;
}

export interface RetrocausalityLink {
  fromFutureIndex: number;
  toPastIndex: number;
  futureTitle: string;
  pastTitle: string;
  magnitude: number;
  explanation: string;
}

export interface TwistDiagnosis {
  sceneIndex: number;
  sceneTitle: string;
  classification: 'Deus ex Nihil Legítimo' | 'Deus ex Machina' | 'Cancelación Arbitraria';
  inDegree: number;
  iTwist: number;
  reason: string;
}

export interface PlotHoleAlert {
  id: string;
  type: 'Inversión Polar Sin Costo' | 'Salto Causal Sin Transición' | 'Tensión Huérfana';
  severity: 'alta' | 'media';
  sceneIndices: number[];
  title: string;
  description: string;
  resolvedByAnchorShift?: boolean;
}

export interface OrthogonalComplementNode {
  s: number;
  c: number;
  stationName: string;
  planeName: string;
  potentialEnergy: number; // qué tan ortogonal / fértil es respecto a V_historia
  suggestionHint: string;
}

export interface CausalDiagnostics {
  butterflies: ButterflyEffect[];
  foreshadowings: ForeshadowingLink[];
  retrocausalities: RetrocausalityLink[];
  twists: TwistDiagnosis[];
  plotHoles: PlotHoleAlert[];
  anchorThreadEdges: {
    fromIndex: number;
    toIndex: number;
    type: 'contigua' | 'resonancia';
  }[];
  complementNodes: OrthogonalComplementNode[];
  coverageRatio: number; // % de nodos encendidos de los 84
  gammaArc: number; // Complementariedad Inicio -> Final
  declaredVsManifested: {
    declared: string;
    manifested: string;
    coherenceScore: number;
  };
}

export interface FourProjectionOutput {
  desiredF: [number, number, number, number];
  invertedP: [number, number, number, number];
  perturbedP: [number, number, number, number];
  extremes: {
    id: 'e1' | 'e2' | 'e3' | 'e4';
    label: string;
    subtitle: string;
    vector: [number, number, number, number];
    weight: number; // 0..100
    narrativeSuggestion?: string;
  }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  fourProjection?: FourProjectionOutput;
}
