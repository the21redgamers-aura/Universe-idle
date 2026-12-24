/** Colors for your side. The first is the ballpoint from the start, the others come with turning the page. */
export interface PenDef {
  id: string;
  name: string;
  /** Dark ink for light paper, and light ink for dark paper. Empty: whatever the paper came with. */
  onLight: string;
  onDark: string;
}

export const PENS: PenDef[] = [
  { id: '', name: 'Blue', onLight: '', onDark: '' },
  { id: 'purple', name: 'Purple', onLight: '#6a2fb0', onDark: '#d0b4ff' },
  { id: 'green', name: 'Green', onLight: '#0f6133', onDark: '#a5f0b4' },
  { id: 'black', name: 'Black', onLight: '#26262b', onDark: '#f6f4ec' },
  { id: 'orange', name: 'Orange', onLight: '#8f4305', onDark: '#ffc07a' },
  { id: 'pink', name: 'Pink', onLight: '#a02468', onDark: '#ffabd8' },
];
