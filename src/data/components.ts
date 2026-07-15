import type { ComponentRecord } from './types'

// Engineering records for a reference utility-scale module:
// 72-cell (144 half-cut) M10 mono-PERC/TOPCon, ~580 W, ~2278 × 1134 × 30 mm,
// ~28 kg, glass-backsheet construction. Figures are typical 2024–25 industry
// values (±) — real data, honest ranges.
export const COMPONENTS: ComponentRecord[] = [
  {
    id: 'glass',
    chapterId: 'tempered-glass',
    index: 'C-01',
    name: 'TEMPERED FRONT GLASS',
    material: 'Low-iron soda-lime glass, 3.2 mm, thermally tempered, AR-coated',
    spec: [
      { k: 'SOLAR TRANSMISSION', v: '≈ 93–94% (AR-coated)' },
      { k: 'IRON CONTENT', v: '≤ 0.015% Fe₂O₃ (vs ~0.1% window glass)' },
      { k: 'IMPACT RATING', v: '25 mm hail @ 23 m/s (IEC 61215)' },
      { k: 'THICKNESS', v: '3.2 mm framed · 2.0 mm ×2 glass-glass' },
    ],
    costShare: '≈ 10–13% of BOM',
    massShare: '≈ 65% of module mass (~18 kg)',
    suppliers: ['XINYI SOLAR', 'FLAT GLASS GROUP', 'CSG HOLDING', 'IRICO'],
    failureModes:
      'Hail fracture; glass corrosion; sodium migration from the glass contributing to potential-induced degradation (PID) under high system voltage.',
    chainNote:
      'Solar glass runs on dedicated low-iron float/rolled lines — furnace restarts take weeks, so capacity is inelastic and regional shortages spike module costs.',
  },
  {
    id: 'front-encapsulant',
    chapterId: 'front-encapsulant',
    index: 'C-02',
    name: 'FRONT ENCAPSULANT',
    material: 'EVA (ethylene-vinyl acetate) or POE (polyolefin elastomer) sheet, ~0.45 mm',
    spec: [
      { k: 'LAMINATION', v: '~145–160 °C vacuum lamination, 8–15 min' },
      { k: 'CROSSLINK (EVA)', v: '> 75% gel content after cure' },
      { k: 'LIGHT TRANSMISSION', v: '> 91% (UV-cutoff or UV-through grades)' },
      { k: 'POE ADVANTAGE', v: 'No acetic-acid hydrolysis · higher volume resistivity' },
    ],
    costShare: '≈ 5–7% of BOM (both layers)',
    massShare: '≈ 6% (~1.7 kg both layers)',
    suppliers: ['FIRST APPLIED MATERIAL (HIUV)', 'SVECK', 'HANGZHOU FIRST', 'CYBRID'],
    failureModes:
      'Yellowing and acetic-acid generation (EVA hydrolysis) corroding cell metallization; delamination admitting moisture; PID acceleration with low-resistivity grades.',
    chainNote:
      'TOPCon and bifacial glass-glass modules push the mix toward POE/EPE, tightening supply of polyolefin feedstock from a handful of petrochemical majors.',
  },
  {
    id: 'solar-cells',
    chapterId: 'photovoltaic-cells',
    index: 'C-03',
    name: 'PHOTOVOLTAIC CELL MATRIX',
    material: 'Monocrystalline silicon, 182 mm (M10) half-cut, n-type TOPCon or p-type PERC',
    spec: [
      { k: 'CELL EFFICIENCY', v: 'PERC ~23.2% · TOPCon ~25.5% · HJT ~25.8% (production)' },
      { k: 'WAFER THICKNESS', v: '~125–150 µm (diamond-wire sawn)' },
      { k: 'CELL VOLTAGE', v: '~0.72 V open-circuit — hence 144 in series' },
      { k: 'SILVER LOADING', v: '~9–13 mg/W (TOPCon > PERC; ~20 mg/W HJT)' },
      { k: 'TEMP COEFFICIENT', v: '−0.29 to −0.35 %/°C of P_max' },
    ],
    costShare: '≈ 55–60% of BOM',
    massShare: '≈ 5% (~1.3 kg)',
    suppliers: ['TONGWEI', 'LONGI', 'JINKOSOLAR', 'JA SOLAR', 'AIKO (ABC)', 'TRINA'],
    failureModes:
      'Micro-cracks from handling and thermal cycling; light-induced degradation (LID/LeTID); hot-spots under partial shade; PID; solder-joint fatigue at the cell contacts.',
    chainNote:
      'The active layer and the cost center. Cell technology transitions (PERC→TOPCon→BC/HJT) turn over billions in fab equipment every 3–5 years — faster than any other component.',
  },
  {
    id: 'interconnects',
    chapterId: 'cell-interconnects',
    index: 'C-04',
    name: 'BUSBARS & INTERCONNECT RIBBONS',
    material: 'Tin-coated copper ribbon / round wire (SnPb or Pb-free coat), screen-printed Ag busbars',
    spec: [
      { k: 'ARCHITECTURE', v: '9–16 multi-busbar (MBB) round wire · SMBB/0BB emerging' },
      { k: 'RIBBON SECTION', v: '~0.26–0.32 mm round wire (MBB)' },
      { k: 'TRADE-OFF', v: 'Series resistance ↓ vs optical shading ↑ (~2–3% cell area)' },
      { k: 'JOINING', v: 'IR soldering ~180–240 °C · ECA bonding for HJT' },
    ],
    costShare: '≈ 4–6% of BOM (incl. Ag paste share of cell)',
    massShare: '≈ 2% (~0.5 kg)',
    suppliers: ['ULBRICH', 'LUVATA', 'TONGLING JINTAI', 'HERAEUS (PASTE)', 'DUPONT SOLAMET'],
    failureModes:
      'Solder-joint fatigue from daily thermal cycling (ΔT ≈ 40–60 °C); ribbon breakage at cell gaps; increased series resistance quietly degrading fill factor.',
    chainNote:
      'Photovoltaics already consume ~15–20% of global industrial silver — paste thrifting and copper metallization (0BB, plated Cu) are the sector’s most-watched cost curves.',
  },
  {
    id: 'rear-encapsulant',
    chapterId: 'rear-encapsulation',
    index: 'C-05',
    name: 'REAR ENCAPSULANT',
    material: 'EVA / EPE (EVA-POE-EVA co-extrusion), ~0.45 mm — white grades gain ~1–2 W via reflection',
    spec: [
      { k: 'FUNCTION', v: 'Completes the hermetic envelope around the cell matrix' },
      { k: 'WHITE GRADE GAIN', v: '+1.5–2.5 W from inter-cell reflection' },
      { k: 'VOLUME RESISTIVITY', v: '≥ 10¹⁴ Ω·cm (PID defense)' },
    ],
    costShare: 'included in C-02 figure',
    massShare: 'included in C-02 figure',
    suppliers: ['FIRST APPLIED MATERIAL', 'SVECK', 'HIUV'],
    failureModes:
      'Delamination at the backsheet interface; moisture ingress paths along ribbon exits; inconsistent crosslinking leaving soft zones that creep under load.',
    chainNote:
      'Front and rear sheets cure simultaneously in one laminator pass — lamination is the module line’s throughput bottleneck (~25–35 MW/yr per laminator).',
  },
  {
    id: 'backsheet-frame',
    chapterId: 'backsheet-and-frame',
    index: 'C-06',
    name: 'BACKSHEET & ALUMINIUM FRAME',
    material: 'PVDF/PET/PVDF or PVF laminate (KPK/TPT) ~0.3 mm · anodized 6063-T5 aluminium frame',
    spec: [
      { k: 'INSULATION', v: 'System voltage 1500 V DC · partial discharge ≥ 1000 V' },
      { k: 'WVTR', v: '< 2 g/m²·day water-vapor transmission' },
      { k: 'FRAME SECTION', v: '30–35 mm, 5400 Pa front / 2400 Pa rear load rating' },
      { k: 'ALTERNATIVE', v: 'Glass-glass (no backsheet) — now >60% of utility modules' },
    ],
    costShare: '≈ 12–16% of BOM (frame ~9–11%, backsheet ~4–5%)',
    massShare: '≈ 16% (frame ~3.8 kg, backsheet ~0.8 kg)',
    suppliers: ['CYBRID', 'JOLYWOOD', 'COVEME', 'YONZ (FRAME)', 'CHALCO (AL)'],
    failureModes:
      'Backsheet cracking/chalking after UV + humidity (notorious with early co-extruded grades); frame corrosion at coastal sites; grounding-bond failure.',
    chainNote:
      'Aluminium is the module’s embodied-carbon hotspot after silicon — frame alloying and recycled billet content are becoming procurement criteria for EU tenders.',
  },
  {
    id: 'junction-box',
    chapterId: 'junction-box',
    index: 'C-07',
    name: 'JUNCTION BOX & BYPASS DIODES',
    material: 'IP68 PPO/PA enclosure, potted; 3 Schottky (or active MOSFET) bypass diodes',
    spec: [
      { k: 'CONFIGURATION', v: '3 diodes — one per 48-cell (24×2 half-cut) substring' },
      { k: 'RATING', v: '25 A · 1500 V DC system · −40…+85 °C' },
      { k: 'DIODE DROP', v: '~0.3–0.45 V (Schottky) → W-scale heat when active' },
      { k: 'ATTACH', v: 'Silicone-potted, soldered or clamped to foil ribbons' },
    ],
    costShare: '≈ 5–7% of BOM (with cables)',
    massShare: '≈ 4% (~1.1 kg with cables)',
    suppliers: ['STÄUBLI', 'QC SOLAR', 'RENHESOLAR', 'ZJRH'],
    failureModes:
      'Diode thermal runaway under sustained shading; potting voids admitting moisture; arcing at poorly crimped pigtails — the leading module-level fire initiator.',
    chainNote:
      'The only semiconductor on the module besides the cells. Smart-module vendors replace it with rapid-shutdown/optimizer electronics — the on-panel beachhead for power electronics.',
  },
  {
    id: 'connectors',
    chapterId: 'connectors',
    index: 'C-08',
    name: 'DC CABLES & CONNECTORS',
    material: '4–6 mm² XLPE/rubber double-insulated PV wire · MC4-type connectors',
    spec: [
      { k: 'STANDARD', v: 'EN 50618 / UL 4703 PV wire · IEC 62852 connectors' },
      { k: 'CONTACT RESISTANCE', v: '≤ 0.35 mΩ (new, mated pair)' },
      { k: 'RATING', v: '1500 V DC · 30–45 A · IP68 mated' },
      { k: 'OUTPUT', v: 'Module I_mp ~13.9 A · V_mp ~41.7 V (≈580 W)' },
    ],
    costShare: 'included in C-07 figure',
    massShare: 'included in C-07 figure',
    suppliers: ['STÄUBLI (MC4)', 'AMPHENOL', 'WEIDMÜLLER', 'LUMBERG'],
    failureModes:
      'Cross-mating different connector brands (the #1 documented cause of PV DC arc fires); UV-embrittled insulation; water ingress in horizontal mating orientations.',
    chainNote:
      'The panel ends here as a 41 V DC source — string inverters, the next machine in the chain, convert and shape it into grid AC. That is a different deconstruction.',
  },
]

export const componentByChapter = (chapterId: string): ComponentRecord | undefined =>
  COMPONENTS.find((c) => c.chapterId === chapterId)
