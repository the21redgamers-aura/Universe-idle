/** Paint for the models. One place, so the people, the things and the land of a look belong together. */
import { Color } from 'three';
import type { Look } from '../../engine/state.ts';
import { solidColor, type Ink } from '../art/pen.ts';

export type Look3D = Exclude<Look, 'notebook'>;

export const SKINS = ['#f2c9a0', '#d9a273', '#a8713f', '#7b4a2b', '#e8b48a'];
export const HAIRS = ['#2c1d14', '#5b3a21', '#191512', '#8a5a2c', '#3d2b20'];

const hsl = { h: 0, s: 0, l: 0 };
/** The realistic look has earth and metal, not poster paint. */
export function tone(color: Color, look: Look3D): Color {
  if (look !== 'real') return color;
  color.getHSL(hsl);
  return color.setHSL(hsl.h, hsl.s * 0.62, hsl.l * 0.72);
}

export const paint = (hex: string, look: Look3D): Color => tone(new Color(hex), look);
export const inkPaint = (ink: Ink, look: Look3D): Color => paint(solidColor(ink), look);

/** White paper inside an outline: pale things, with a hint of whose they are. */
export function shapePaint(fill: Ink, ink: Ink | null, look: Look3D): Color {
  if (fill !== 'paper') return inkPaint(fill, look);
  if (ink === 'blue') return new Color(look === 'real' ? '#a4a6a4' : look === 'blocks' ? '#c9ccd0' : '#d6d9de');
  const base = new Color(look === 'real' ? '#a9a79f' : look === 'blocks' ? '#e4e0d4' : '#efeadf');
  return ink ? base.lerp(new Color(solidColor(ink)), look === 'real' ? 0.13 : 0.2) : base;
}
