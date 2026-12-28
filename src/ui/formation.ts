/** Where everyone in the army stands. Pure math, so it can be tested. Distances are in person heights. */

/** Few and big instead of many and tiny. */
export const MAX_FIGURES = 24;
const ONE_EACH_UP_TO = 20;
/** How far each row is drawn above the one in front of it. */
export const ROW_STEP = 0.34;
const MAX_ROWS = 5;

export interface Slot {
  weapon: number;
  /** Distance behind the front of the army. */
  x: number;
  /** Height above the ground line: rows go back in space, flyers go up. */
  y: number;
  /** 0 is the front row. Further back is smaller and lighter. */
  row: number;
  phase: number;
}

export interface Formation {
  ground: Slot[];
  air: Slot[];
  /** How far back the ground army reaches. */
  depth: number;
}

/** One figure per unit up to 20. After that one figure stands for more and more. Never over `max` in total. */
export function figureCounts(owned: number[], max = MAX_FIGURES): number[] {
  const wanted = owned.map((count) =>
    count <= ONE_EACH_UP_TO ? count : ONE_EACH_UP_TO + Math.floor(4 * Math.log2(count / ONE_EACH_UP_TO)));
  let cap = Math.max(...wanted, 0);
  const total = (limit: number): number => wanted.reduce((sum, count) => sum + Math.min(count, limit), 0);
  while (total(cap) > max && cap > 1) cap -= 1;
  return wanted.map((count) => Math.min(count, cap));
}

/**
 * The newest weapon stands at the front, so buying one always changes the picture.
 * `widths` is how wide each weapon's figure is. `space` is the width of the free space divided by its height:
 * a tall space gets more rows.
 */
export function formation(counts: number[], widths: number[], flies: boolean[], space = 1): Formation {
  const groundOrder: number[] = [];
  const airOrder: number[] = [];
  for (let weapon = counts.length - 1; weapon >= 0; weapon--) {
    for (let n = 0; n < counts[weapon]; n++) (flies[weapon] ? airOrder : groundOrder).push(weapon);
  }

  const footprint = groundOrder.reduce((sum, weapon) => sum + widths[weapon], 0);
  const rows = Math.max(1, Math.min(MAX_ROWS, Math.round(Math.sqrt((footprint * 0.62) / (ROW_STEP * space)))));
  const ground: Slot[] = [];
  let x = 0;
  for (let start = 0; start < groundOrder.length; start += rows) {
    const column = groundOrder.slice(start, start + rows);
    const width = Math.max(...column.map((weapon) => widths[weapon])) * (rows > 1 ? 0.62 : 0.8);
    column.forEach((weapon, row) => {
      ground.push({
        weapon, row, y: row * ROW_STEP, phase: ((start + row) * 0.37) % 1,
        x: x + width / 2 + (row % 2) * width * 0.4,
      });
    });
    x += width;
  }

  const airRows = airOrder.length > 12 ? 3 : airOrder.length > 4 ? 2 : 1;
  const air = airOrder.map((weapon, i): Slot => {
    const row = i % airRows;
    return { weapon, row, y: row * 0.62, x: Math.floor(i / airRows) * 1.05 + row * 0.4, phase: (i * 0.29) % 1 };
  });
  return { ground, air, depth: x };
}
