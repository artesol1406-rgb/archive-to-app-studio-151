import type { CharacterPerspective, RawSceneNode } from '../types/fractal';

export const normalizeName = (name: string) => name.trim().toLocaleLowerCase('es');

/** Pairwise observations are distinct from allegiance to the original protagonist. */
export function observeCharacter(scene: RawSceneNode, character: CharacterPerspective, anchor: string | null) {
  const observer = normalizeName(anchor ?? '');
  const explicit = character.observations?.find((view) => normalizeName(view.anchorName) === observer);
  if (explicit) return explicit;
  const dipole = scene.dipoles?.find((pair) => pair.mode === 'contencion' && (
    (normalizeName(pair.emitter) === normalizeName(character.characterName) && normalizeName(pair.receiver) === observer) ||
    (normalizeName(pair.receiver) === normalizeName(character.characterName) && normalizeName(pair.emitter) === observer)
  ));
  if (dipole) {
    const emitting = normalizeName(dipole.emitter) === normalizeName(character.characterName);
    return {
      anchorName: anchor ?? '',
      energeticCharge: emitting ? 'activa' as const : 'receptiva' as const,
      fieldDynamics: emitting ? 'estatica' as const : 'dinamica' as const,
      // Emission does not establish allegiance. Keep it unknown without an observation.
      polarityToAnchor: 0 as const,
      justification: `${dipole.explanation} (Manual Δ §7; ${dipole.receiver} ⊃ ${dipole.emitter}).`,
    };
  }
  return null;
}

/** Only textual, indexed antecedents count as cross-plane resolution evidence. */
export function hasPlaneResolution(source: RawSceneNode, target: RawSceneNode, anchor: string | null) {
  return target.planeResolutions?.some((link) =>
    link.fromSceneIndex === source.index && link.sourcePlane === source.c &&
    source.c !== target.c && source.index < target.index &&
    Boolean(link.evidence.trim()) && target.excerpt.includes(link.evidence) &&
    (!link.anchorName || normalizeName(link.anchorName) === normalizeName(anchor ?? ''))
  ) ?? false;
}