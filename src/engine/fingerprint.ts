export function computeFingerprint(controlId: string, rawSnippet: string): string {
  const normalized = `${controlId.trim().toUpperCase()}::${rawSnippet
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()}`;

  // Dual 32-bit FNV-1a lanes for a compact deterministic 64-bit hex fingerprint
  let h1 = 0x811c9dc5;
  let h2 = 0x050c5d1f;
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x01000193);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `fp_${part1}${part2}`;
}
