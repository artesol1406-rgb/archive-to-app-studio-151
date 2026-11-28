/** Exact counting is deterministic; inference receives the resulting scale. */
export const TARGET_CHUNK_CHARACTERS = 12000;
export const MIN_CHUNK_CHARACTERS = 20;

export function splitIntoProportionalChunks(text: string, target = TARGET_CHUNK_CHARACTERS): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (!Number.isFinite(target) || target < MIN_CHUNK_CHARACTERS * 2) {
    throw new RangeError('La ventana debe permitir al menos dos fragmentos válidos.');
  }
  const count = Math.max(1, Math.ceil(clean.length / target));
  if (count === 1) return [clean];
  const size = clean.length / count;
  const chunks: string[] = [];
  let start = 0;
  for (let part = 1; part < count; part++) {
    const ideal = Math.round(part * size);
    const low = Math.max(start + MIN_CHUNK_CHARACTERS, Math.ceil(ideal - size * 0.075));
    const high = Math.min(clean.length - (count - part) * MIN_CHUNK_CHARACTERS, Math.floor(ideal + size * 0.075));
    const window = clean.slice(low, high);
    let end = ideal;
    // Prefer paragraph, sentence, then word boundaries within the balancing window.
    for (const pattern of [/\n\s*\n/g, /[.!?…]["»”']?\s+/g, /\s+/g]) {
      const candidates = [...window.matchAll(pattern)].map((m) => low + (m.index ?? 0) + m[0].length);
      if (candidates.length) {
        end = candidates.reduce((best, point) => Math.abs(point - ideal) < Math.abs(best - ideal) ? point : best, candidates[0] ?? ideal);
        break;
      }
    }
    // Never split a UTF-16 surrogate pair.
    const code = clean.charCodeAt(end - 1);
    if (code >= 0xd800 && code <= 0xdbff) end++;
    chunks.push(clean.slice(start, end));
    start = end;
  }
  chunks.push(clean.slice(start));
  // Whitespace-heavy input can defeat raw-length balancing. Merge, never discard it.
  for (let i = chunks.length - 1; i >= 0; i--) {
    const chunk = chunks[i];
    if (chunk === undefined || chunk.trim().length >= MIN_CHUNK_CHARACTERS || chunks.length === 1) continue;
    if (i > 0) chunks.splice(i - 1, 2, (chunks[i - 1] ?? '') + chunk);
    else chunks.splice(0, 2, chunk + (chunks[1] ?? ''));
  }
  return chunks;
}