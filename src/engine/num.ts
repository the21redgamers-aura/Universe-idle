/** All number formatting and big math goes through here, so a big-number library could be swapped in. */

const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

export type Rounding = 'round' | 'down' | 'up';
export type NumberStyle = 'short' | 'scientific';

function roundTo(value: number, decimals: number, rounding: Rounding): number {
  const scale = 10 ** decimals;
  const scaled = value * scale;
  // The tiny nudge stops 4.1 * 100 = 409.99999999999994 from being cut to 4.09.
  const nudge = Math.abs(scaled) * 1e-12;
  if (rounding === 'down') return Math.floor(scaled + nudge) / scale;
  if (rounding === 'up') return Math.ceil(scaled - nudge) / scale;
  return Math.round(scaled) / scale;
}

function scientific(value: number, rounding: Rounding): string {
  let exponent = Math.floor(Math.log10(value));
  let mantissa = roundTo(value / 10 ** exponent, 2, rounding);
  if (mantissa >= 10) {
    mantissa /= 10;
    exponent += 1;
  }
  return `${mantissa.toFixed(2)}e${exponent}`;
}

/** 12.5, 1.23K, 45.6M, 789B, then 1.23e36. Three significant digits from 1,000 up. */
export function format(value: number, style: NumberStyle = 'short', rounding: Rounding = 'round'): string {
  if (!Number.isFinite(value)) return value > 0 ? 'a lot' : '0';
  if (value < 0) return `-${format(-value, style, rounding)}`;
  const small = roundTo(value, 1, rounding);
  if (small < 1000) return String(small);
  if (style === 'scientific') return scientific(value, rounding);

  let group = Math.max(1, Math.floor(Math.log10(value) / 3 + 1e-12));
  if (group >= SUFFIXES.length) return scientific(value, rounding);
  const threeDigits = (scaled: number): number =>
    roundTo(scaled, scaled < 10 ? 2 : scaled < 100 ? 1 : 0, rounding);
  let shown = threeDigits(value / 1000 ** group);
  if (shown >= 1000) {
    group += 1;
    if (group >= SUFFIXES.length) return scientific(value, rounding);
    shown = threeDigits(value / 1000 ** group);
  }
  return shown.toFixed(shown < 10 ? 2 : shown < 100 ? 1 : 0) + SUFFIXES[group];
}

export function formatPercent(share: number): string {
  const percent = share * 100;
  if (percent > 0 && percent < 0.05) return 'under 0.1%';
  return `${percent > 0 && percent < 10 ? roundTo(percent, 1, 'round') : Math.round(percent)}%`;
}

/** "45s", "12m 05s", "3h 20m", "2d 4h". */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return 'a very long time';
  const whole = Math.max(0, Math.ceil(seconds - 1e-9));
  const pad = (n: number): string => String(n).padStart(2, '0');
  if (whole < 60) return `${whole}s`;
  if (whole < 3600) return `${Math.floor(whole / 60)}m ${pad(whole % 60)}s`;
  if (whole < 86400) return `${Math.floor(whole / 3600)}h ${pad(Math.floor((whole % 3600) / 60))}m`;
  return `${Math.floor(whole / 86400)}d ${Math.floor((whole % 86400) / 3600)}h`;
}

export function pow(base: number, exponent: number): number {
  return base ** exponent;
}

/** Cost of `count` things whose price starts at `first` and grows by `growth` each time. */
export function geometricCost(first: number, growth: number, count: number): number {
  return (first * (growth ** count - 1)) / (growth - 1);
}

/** How many of those things `money` can buy. */
export function geometricAffordable(first: number, growth: number, money: number): number {
  if (money < first) return 0;
  let count = Math.floor(Math.log(1 + (money * (growth - 1)) / first) / Math.log(growth));
  // Logs can land one off, so settle it with the real cost.
  while (count > 0 && geometricCost(first, growth, count) > money) count -= 1;
  while (geometricCost(first, growth, count + 1) <= money) count += 1;
  return count;
}

const ROMAN: [number, string][] = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

/** Guy, Guy II, Guy III. */
export function guyName(generation: number): string {
  if (generation <= 1) return 'Guy';
  let left = generation;
  let roman = '';
  for (const [size, letters] of ROMAN) {
    while (left >= size) {
      roman += letters;
      left -= size;
    }
  }
  return `Guy ${roman}`;
}
