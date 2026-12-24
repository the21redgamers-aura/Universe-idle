/** The times at which the places of a run were taken. */
export const isTime = (time: unknown): time is number => typeof time === 'number' && Number.isFinite(time) && time >= 0;

/** Times that make sense: one for each place, never going back. Whatever is missing is spread out over the time there was. */
export function cleanMarks(raw: unknown, places: number, seconds: number): number[] {
  const known = (Array.isArray(raw) ? raw : []).filter(isTime).slice(0, places);
  const missing = places - known.length;
  const end = known[0] ?? seconds;
  const guessed = Array.from({ length: missing }, (_, i) => Math.round(end * ((i + 1) / missing) ** 2));
  return [...guessed, ...known].sort((a, b) => a - b);
}
