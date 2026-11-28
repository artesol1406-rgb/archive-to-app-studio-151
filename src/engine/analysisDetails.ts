import { z } from 'zod';
import type { RawSceneNode } from '../types/fractal';

export const observationSchema = z.object({
  anchorName: z.string().trim().min(1),
  energeticCharge: z.enum(['activa', 'receptiva']),
  fieldDynamics: z.enum(['estatica', 'dinamica']),
  polarityToAnchor: z.union([z.literal(1), z.literal(-1)]),
  justification: z.string().trim().min(1),
});
const dipoleSchema = z.object({
  emitter: z.string().trim().min(1), receiver: z.string().trim().min(1),
  mode: z.enum(['contencion', 'circulacion']), depth: z.number().int().min(1).max(4),
  evidence: z.string().trim().min(1), explanation: z.string().trim().min(1),
});
const resolutionSchema = z.object({
  fromSceneIndex: z.number().int().min(0), sourcePlane: z.number().int().min(0).max(6),
  anchorName: z.string().trim(), kind: z.enum(['resolucion', 'reinterpretacion']),
  evidence: z.string().trim().min(1), explanation: z.string().trim().min(1),
});
const rhythmSchema = z.object({
  phase: z.enum(['expansion', 'contraccion', 'pausa']), explanation: z.string().trim().min(1),
});

export function normalizeManualDetails(input: unknown, chunk: string, index: number, earlier: Pick<RawSceneNode, 'index' | 'c'>[]) {
  const record = z.object({ dipoles: z.array(z.unknown()).optional(), planeResolutions: z.array(z.unknown()).optional(), rhythm: z.unknown().optional() }).safeParse(input);
  if (!record.success) return { dipoles: [], planeResolutions: [] };
  const dipoles = (record.data.dipoles ?? []).flatMap((value) => {
    const result = dipoleSchema.safeParse(value);
    return result.success && result.data.emitter !== result.data.receiver && chunk.includes(result.data.evidence) ? [result.data] : [];
  });
  const planeResolutions = (record.data.planeResolutions ?? []).flatMap((value) => {
    const result = resolutionSchema.safeParse(value);
    if (!result.success) return [];
    const link = result.data;
    return link.fromSceneIndex < index && chunk.includes(link.evidence) && earlier.some((scene) => scene.index === link.fromSceneIndex && scene.c === link.sourcePlane) ? [link] : [];
  });
  const rhythm = rhythmSchema.safeParse(record.data.rhythm);
  return { dipoles, planeResolutions, ...(rhythm.success ? { rhythm: rhythm.data } : {}) };
}