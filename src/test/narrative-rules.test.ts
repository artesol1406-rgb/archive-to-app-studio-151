import { describe, expect, it } from 'vitest';
import { splitIntoProportionalChunks } from '../engine/chunking';
import { normalizeManualDetails } from '../engine/analysisDetails';
import { observeCharacter, hasPlaneResolution } from '../engine/manualRelations';
import { projectScenesForAnchor, computeCausalDiagnostics } from '../engine/fractalMath';
import type { CharacterPerspective, RawSceneNode, ObservationTensor } from '../types/fractal';

const character = (name: string, active: boolean): CharacterPerspective => ({
  characterName: name, present: true, energeticCharge: active ? 'activa' : 'receptiva',
  fieldDynamics: active ? 'estatica' : 'dinamica', localPolarity: active ? 1 : -1,
  intensity: 0.9, density: 0.9, archetypeId: 4, justification: 'La orden transforma a la receptora.',
});
const scene = (index: number, c = 0): RawSceneNode => ({
  id: `scene-${index}`, index, c, chunkIndex: 0, title: `Escena ${index}`, summary: '',
  excerpt: 'La carta revela que la orden protegía a Ana.', s: index === 0 ? 0 : 8,
  a: index === 0 ? 4 : 20, p: 1, delta: index === 0 ? 0.9 : 0.2,
  iota: index === 0 ? 0.9 : 0.2, d: 3, qReader: 0.1, qNarrator: 0.1,
  causes: [], effects: [], characterStates: [character('Ley', true), character('Ana', false)],
  dipoles: [{ emitter: 'Ley', receiver: 'Ana', mode: 'contencion', depth: 2,
    evidence: 'La orden transforma a Ana.', explanation: 'Ana contiene el efecto de la orden.' }],
});
const tensor: ObservationTensor = { telos: 'Mostrar', genre: 'Relato', audienceThreshold: 'media',
  icebergRatio: 0.5, declaredIntent: '', isCompleteWork: true };

describe('Partición proporcional', () => {
  it('equilibra un cierre corto sin perder ningún carácter', () => {
    const text = `${'a'.repeat(14000)}\n\nFin.`;
    const chunks = splitIntoProportionalChunks(text);
    expect(chunks).toHaveLength(2);
    expect(chunks.join('')).toBe(text);
    expect(chunks.every((chunk) => chunk.trim().length >= 20)).toBe(true);
    expect(Math.abs((chunks[0]?.length ?? 0) - (chunks[1]?.length ?? 0))).toBeLessThan(10);
  });
  it('divide también un párrafo gigante en ventanas proporcionales', () => {
    const text = 'x'.repeat(36000);
    expect(splitIntoProportionalChunks(text).map((chunk) => chunk.length)).toEqual([12000, 12000, 12000]);
  });
  it('conserva espacios, saltos y caracteres Unicode sin cortar pares', () => {
    const text = '😀 mundo.\n\n'.repeat(3000);
    const chunks = splitIntoProportionalChunks(text);
    expect(chunks.join('')).toBe(text.trim());
    expect(chunks.every((chunk) => !/^[\uDC00-\uDFFF]|[\uD800-\uDBFF]$/.test(chunk))).toBe(true);
  });
  it('une ventanas vacías sin descartar residuos', () => {
    const text = 'Inicio narrativo suficientemente largo.' + ' '.repeat(20000) + 'Fin.';
    const chunks = splitIntoProportionalChunks(text);
    expect(chunks.join('')).toBe(text);
    expect(chunks.every((chunk) => chunk.trim().length >= 20)).toBe(true);
  });
});

describe('Manual Δ: relaciones relativas al ancla', () => {
  it('desde el receptivo ve al activo como estático', () => {
    const node = scene(0);
    const emitter = node.characterStates[0];
    if (!emitter) throw new Error('Falta emisor');
    expect(observeCharacter(node, emitter, 'Ana')).toMatchObject({ energeticCharge: 'activa', fieldDynamics: 'estatica' });
  });
  it('desde el activo ve al receptivo como dinámico y mantiene la contención', () => {
    const node = scene(0);
    const receiver = node.characterStates[1];
    if (!receiver) throw new Error('Falta receptor');
    expect(observeCharacter(node, receiver, 'Ley')).toMatchObject({ energeticCharge: 'receptiva', fieldDynamics: 'dinamica' });
    expect(node.dipoles?.[0]?.receiver).toBe('Ana');
  });
  it('usa relaciones por ancla y no la multiplicación de lealtades', () => {
    const node = scene(0);
    const emitter = node.characterStates[0];
    if (!emitter) throw new Error('Falta emisor');
    emitter.relativePolarityToAnchor = -1;
    emitter.observations = [{ anchorName: 'Ana', energeticCharge: 'receptiva', fieldDynamics: 'estatica', polarityToAnchor: 1, justification: 'Desde Ana la ley contiene su acción.' }];
    const projected = projectScenesForAnchor([node], 'Ana');
    expect(projected[0]?.interactingCharacters[0]).toMatchObject({ polarityToAnchor: 1, quadripolarState: 'pozo_silencioso' });
    expect(projectScenesForAnchor([node], 'Ley')[0]?.quadripolarState).toBe('atractor_dominante');
    expect(node.characterStates[0]?.energeticCharge).toBe('activa');
  });
  it('no impone inversión de perspectiva a circulación simétrica', () => {
    const node = scene(0);
    const pair = node.dipoles?.[0];
    const emitter = node.characterStates[0];
    if (!pair || !emitter) throw new Error('Falta dipolo');
    pair.mode = 'circulacion';
    expect(observeCharacter(node, emitter, 'Ana')).toBeNull();
  });
  it('no confunde un dipolo complementario con soporte o confrontación', () => {
    expect(projectScenesForAnchor([scene(0)], 'Ana')[0]?.interactingCharacters[0]?.polarityToAnchor).toBe(0);
  });
});

describe('Resolución entre planos', () => {
  const link = { fromSceneIndex: 0, sourcePlane: 0, anchorName: 'Ana', kind: 'reinterpretacion' as const,
    evidence: 'La carta revela que la orden protegía a Ana.', explanation: 'La revelación resuelve la amenaza material.' };
  it('vincula la amenaza material con una revelación y no la marca huérfana', () => {
    const first = scene(0); const last = { ...scene(1, 4), planeResolutions: [link] };
    expect(hasPlaneResolution(first, last, 'Ana')).toBe(true);
    const diagnostics = computeCausalDiagnostics(projectScenesForAnchor([first, last], 'Ana'), tensor, 'Ana');
    expect(diagnostics.retrocausalities[0]).toMatchObject({ fromFutureIndex: 1, toPastIndex: 0 });
    expect(diagnostics.plotHoles.some((alert) => alert.type === 'Tensión Huérfana')).toBe(false);
  });
  it('la resolución es relativa al ancla, no universal', () => {
    expect(hasPlaneResolution(scene(0), { ...scene(1, 4), planeResolutions: [link] }, 'Ley')).toBe(false);
  });
  it('rechaza antecedentes inexistentes, planos incorrectos o citas inventadas', () => {
    for (const invalid of [{ ...link, fromSceneIndex: 3 }, { ...link, sourcePlane: 6 }, { ...link, evidence: 'Cita inexistente' }]) {
      expect(normalizeManualDetails({ planeResolutions: [invalid] }, scene(1).excerpt, 1, [scene(0)]).planeResolutions).toEqual([]);
    }
  });
  it('conserva la pausa como ritmo independiente de la carga activa', () => {
    const node = { ...scene(0), rhythm: { phase: 'pausa' as const, explanation: 'La orden queda suspendida.' } };
    expect(projectScenesForAnchor([node], 'Ley')[0]).toMatchObject({ projectedCharge: 'activa', rhythm: { phase: 'pausa' } });
  });
});