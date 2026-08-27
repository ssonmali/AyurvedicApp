/**
 * Deterministic PRNG (mulberry32). Generated datasets must be identical across
 * runs, otherwise a perf regression or a failing test cannot be reproduced.
 */
export const createRandom = (seed: number) => {
  let state = seed >>> 0;
  return (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type Random = ReturnType<typeof createRandom>;

export const pick = <T>(random: Random, values: readonly T[]): T =>
  values[Math.floor(random() * values.length)] as T;

export const pickMany = <T>(random: Random, values: readonly T[], count: number): T[] => {
  const pool = [...values];
  const result: T[] = [];
  for (let i = 0; i < count && pool.length > 0; i += 1) {
    result.push(...pool.splice(Math.floor(random() * pool.length), 1));
  }
  return result;
};

export const intBetween = (random: Random, min: number, max: number): number =>
  min + Math.floor(random() * (max - min + 1));

export const floatBetween = (random: Random, min: number, max: number, decimals = 1): number =>
  Number((min + random() * (max - min)).toFixed(decimals));
