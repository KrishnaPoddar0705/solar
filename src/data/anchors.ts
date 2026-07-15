// Callout anchors per chapter, in normalized frame coordinates (u, v relative
// to the 1440×2580 render). Hand-placed against each chapter's representative
// frame; the Stage's contain-fit transform maps them to screen space.
export interface Callout {
  u: number
  v: number
  side: 'left' | 'right'
  label: string
}

export const CALLOUTS: Record<string, Callout[]> = {
  'assembled-panel': [{ u: 0.5, v: 0.42, side: 'right', label: 'ASSEMBLED MODULE — ≈28 KG' }],
  'tempered-glass': [{ u: 0.3, v: 0.5, side: 'left', label: 'C-01 // TEMPERED GLASS — 3.2 MM' }],
  'front-encapsulant': [{ u: 0.37, v: 0.47, side: 'left', label: 'C-02 // FRONT ENCAPSULANT' }],
  'photovoltaic-cells': [
    { u: 0.43, v: 0.48, side: 'left', label: 'C-03 // CELL MATRIX — 144 HALF-CUT' },
  ],
  'cell-interconnects': [
    { u: 0.46, v: 0.38, side: 'right', label: 'C-04 // BUSBARS & RIBBONS' },
  ],
  'rear-encapsulation': [{ u: 0.55, v: 0.45, side: 'right', label: 'C-05 // REAR ENCAPSULANT' }],
  'backsheet-and-frame': [
    { u: 0.73, v: 0.34, side: 'right', label: 'C-06 // FRAME — 6063-T5 AL' },
    { u: 0.62, v: 0.6, side: 'left', label: 'C-06 // BACKSHEET' },
  ],
  'junction-box': [{ u: 0.6, v: 0.24, side: 'right', label: 'C-07 // JUNCTION BOX — 3 DIODES' }],
  connectors: [{ u: 0.56, v: 0.76, side: 'right', label: 'C-08 // MC4 CONNECTORS — 1500 V' }],
}
