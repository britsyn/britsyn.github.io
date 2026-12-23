// BIKE MOSCOW 2.0 — P2-01 architecture family registry (pure, deterministic, three-free).
//
// The registry is the bridge between the PASSed v2 enrichment profile (D18 / D11 / D15)
// and the procedural building generator.  It answers one question for every building:
// "which architectural family should generate this footprint, and on what evidence?"
//
// Selection order is fixed and evidence-first:
//   1. D11 `family` (series family)      -> a series-anchored family      (via series-family)
//   2. D11 `series` prefix                -> same, when family is absent   (via series-prefix)
//   3. derived `archetype` + material/floors/use -> an archetype family (via archetype-*)
//   4. v1 style code 0..7                  -> a legacy compatibility family (via legacy-v1-style)
//   5. nothing at all                      -> legacy_v1_soviet              (via default)
//
// A direct series match is stronger evidence than the low-confidence derived archetype.
// When the two disagree the series family is used and `conflict: true` is recorded;
// the derived archetype stays available on the profile, it is never silently obeyed.
//
// Nothing here allocates randomness, clocks, DOM or three.js objects.  The same input
// always produces the same selection (see profileLoader.test.ts).

export const ARCHETYPES = [
  'pre_revolutionary',
  'stalinist',
  'khrushchyovka',
  'brezhnevka',
  'late_soviet',
  'modern_residential',
  'commercial',
  'industrial',
  'religious',
  'civic',
  'other',
] as const;
export type Archetype = (typeof ARCHETYPES)[number];

const ARCHETYPE_SET: ReadonlySet<string> = new Set(ARCHETYPES);
export function isArchetype(value: unknown): value is Archetype {
  return typeof value === 'string' && ARCHETYPE_SET.has(value);
}

export type ConfidenceGrade = 'high' | 'medium' | 'low';
export type Massing = 'tower' | 'slab' | 'block' | 'perimeter' | 'mansion' | 'lowrise' | 'shed' | 'hall' | 'church' | 'mixed';
export type WallClass = 'brick' | 'panel' | 'block' | 'plaster' | 'concrete' | 'glass' | 'metal' | 'wood' | 'mixed';
export type RoofClass = 'flat' | 'hipped' | 'gabled' | 'pitched_metal' | 'mansard' | 'onion' | 'sawtooth' | 'skillion' | 'mixed';
export type WindowClass = 'punched' | 'wide_bay' | 'bay_window' | 'four_leaf' | 'arched' | 'ribbon' | 'curtain_wall' | 'industrial_grid' | 'narrow_arched' | 'shopfront_glazing' | 'mixed';
export type BalconyClass = 'none' | 'slab' | 'loggia' | 'glazed_loggia' | 'balustrade' | 'stepped' | 'mixed' | 'unknown';
export type EntranceClass = 'tower_single' | 'multi_section' | 'portal' | 'arch' | 'shopfront' | 'loading' | 'porch' | 'mixed' | 'unknown';

/** Generator-facing traits of a family.  They are series/period typical, never an address fact. */
export interface FamilySpec {
  massing: Massing;
  /** Typical above-ground storey band from D15/D10 evidence; NOT a clamp on a building's own floors. */
  storeys: readonly [number, number];
  /** Deterministic storey default used only when the building profile has floors: null. */
  defaultStoreys: number;
  wall: WallClass;
  roof: RoofClass;
  window: WindowClass;
  balcony: BalconyClass;
  entrance: EntranceClass;
  /** Facade palette tokens in prominence order (D15 colour notes / OSM colour vocabulary). */
  palette: readonly string[];
  /** Secondary tokens: bay windows, plinth, tiled inserts. */
  accents?: readonly string[];
}

export type FamilyKind = 'series' | 'archetype' | 'legacy';
export type FamilyEvidence = 'documented' | 'documented_partial' | 'period_typical_inference' | 'v1_compat';

export interface ArchitecturalFamily {
  id: string;
  label: string;
  kind: FamilyKind;
  /** Exact D11 `family` keys that select this family via series-family. */
  seriesFamilies: readonly string[];
  /** Archetypes this family can represent; used to surface series vs archetype conflicts. */
  compatibleArchetypes: readonly Archetype[];
  spec: FamilySpec;
  evidence: FamilyEvidence;
  /** Provenance pointers: D15 section ids (docs/data/ARCHITECTURE_FEATURES_V2.md) and D10 profile ids. */
  sources: readonly string[];
  note?: string;
}

/** Compact positional helper so the registry below reads like a table. */
function sp(
  massing: Massing,
  storeys: readonly [number, number],
  defaultStoreys: number,
  wall: WallClass,
  roof: RoofClass,
  window: WindowClass,
  balcony: BalconyClass,
  entrance: EntranceClass,
  palette: readonly string[],
  accents?: readonly string[],
): FamilySpec {
  return { massing, storeys, defaultStoreys, wall, roof, window, balcony, entrance, palette, accents };
}

/** 21 procedural architectural families selected from v2 profile attributes. */
export const ARCHITECTURE_FAMILIES: readonly ArchitecturalFamily[] = [
  // ---- Series-anchored families (D11 family key -> D15 series profile) ----------------
  {
    id: 'khrushchyovka_brick',
    label: 'Khrushchyovka — brick 5-storey block',
    kind: 'series',
    seriesFamilies: ['1-511', 'II-14', '1-410'],
    compatibleArchetypes: ['khrushchyovka', 'stalinist'],
    spec: sp('block', [4, 5], 5, 'brick', 'hipped', 'punched', 'slab', 'multi_section', ['grey', 'red', 'beige', 'sand']),
    evidence: 'documented',
    sources: ['D15:5.2', 'D15:5.8', 'D15:5.9', 'D10:1-511', 'D10:II-14'],
    note: '1-511 hipped->flat, II-14 four-leaf windows, 1-410 hipped: series overrides belong to P2-02.',
  },
  {
    id: 'khrushchyovka_panel',
    label: 'Khrushchyovka — panel/block 5–9 storey block',
    kind: 'series',
    seriesFamilies: ['1-515', '1-510', 'К7', 'К7/16'],
    compatibleArchetypes: ['khrushchyovka'],
    spec: sp('block', [5, 9], 5, 'panel', 'gabled', 'punched', 'slab', 'multi_section', ['white', 'lightgrey', 'beige']),
    evidence: 'documented',
    sources: ['D15:5.3', 'D15:5.10', 'D15:5.16', 'D10:1-515', 'D10:1-510', 'D10:K-7'],
    note: '1-510 end-wall balconies; 1-515 two window rows on end walls; K-7 blind end walls and no balconies.',
  },
  {
    id: 'brezhnevka_tower',
    label: 'Brezhnevka — single-section tower',
    kind: 'series',
    seriesFamilies: ['II-18', 'II-68', 'И-209А'],
    compatibleArchetypes: ['brezhnevka', 'modern_residential'],
    spec: sp('tower', [8, 17], 12, 'panel', 'flat', 'punched', 'slab', 'tower_single', ['white', 'grey', 'lightblue', 'beige']),
    evidence: 'documented',
    sources: ['D15:5.1', 'D15:5.5', 'D15:5.12', 'D10:II-18', 'D10:II-68', 'D10:I-209A'],
    note: 'II-18 block tower 8/9/12; II-68 12–17; I-209A 14-storey block tower. Floors come from the building profile.',
  },
  {
    id: 'brezhnevka_slab',
    label: 'Brezhnevka — multi-section panel slab',
    kind: 'series',
    seriesFamilies: ['II-49', 'П44', 'П3'],
    compatibleArchetypes: ['brezhnevka', 'modern_residential'],
    spec: sp('slab', [9, 17], 9, 'panel', 'flat', 'punched', 'loggia', 'multi_section', ['white', 'beige', 'blue', 'brown']),
    evidence: 'documented',
    sources: ['D15:5.4', 'D15:5.6', 'D15:5.11', 'D10:II-49', 'D10:P-44', 'D10:P-3'],
    note: 'P-44 white+blue (to 1987) then white+brown; II-49 tiled facade; P-3 16/17 storeys.',
  },
  {
    id: 'brezhnevka_brick',
    label: 'Brezhnevka — brick mid-rise',
    kind: 'series',
    seriesFamilies: ['II-29', 'СМ-6'],
    compatibleArchetypes: ['brezhnevka', 'khrushchyovka'],
    spec: sp('block', [8, 9], 9, 'brick', 'flat', 'punched', 'slab', 'multi_section', ['orange', 'beige', 'brown', 'red']),
    evidence: 'documented',
    sources: ['D15:5.7', 'D15:5.15', 'D10:II-29', 'D10:SM-6'],
    note: 'II-29 9-storey brick tower mostly single-section; SM-6 8-storey brick with some bay windows and hipped roofs.',
  },
  {
    id: 'late_soviet_bay',
    label: 'Late-Soviet panel with bay windows (P-44T lineage)',
    kind: 'series',
    seriesFamilies: ['П44Т'],
    compatibleArchetypes: ['brezhnevka', 'modern_residential'],
    spec: sp('slab', [12, 17], 17, 'panel', 'flat', 'bay_window', 'glazed_loggia', 'multi_section', ['orange', 'sand', 'grey', 'white'], ['grey', 'white']),
    evidence: 'documented',
    sources: ['D15:5.13', 'D10:P-44T'],
    note: 'P-44T is NOT P-44: bay/semi-bay windows and glazed loggias are the documented distinction.',
  },
  {
    id: 'late_soviet_composite',
    label: 'Late-Soviet composite panel tower (KOPE family)',
    kind: 'series',
    seriesFamilies: ['КОПЭ', 'КОПЭ-Башня'],
    compatibleArchetypes: ['brezhnevka', 'modern_residential'],
    spec: sp('tower', [16, 25], 22, 'panel', 'flat', 'wide_bay', 'loggia', 'multi_section', ['white', 'brown', 'beige']),
    evidence: 'documented_partial',
    sources: ['D15:5.14', 'D10:KOPE'],
    note: 'KOPE-80/85/87 plain; later variants add bay windows / complex facades. 22-storey massing is typical.',
  },
  // ---- Archetype-anchored families ----------------------------------------------------
  {
    id: 'khrushchyovka_generic',
    label: 'Khrushchyovka — evidence-limited fallback',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['khrushchyovka'],
    spec: sp('block', [1, 9], 5, 'mixed', 'flat', 'punched', 'unknown', 'multi_section', ['beige', 'grey']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.1', 'D15:6.5'],
    note: 'Archetype only (no series family, no decisive material). Deliberately low-detail; never claims brick or panel.',
  },
  {
    id: 'brezhnevka_generic',
    label: 'Brezhnevka — evidence-limited fallback',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['brezhnevka'],
    spec: sp('block', [9, 12], 9, 'panel', 'flat', 'punched', 'loggia', 'multi_section', ['white', 'grey', 'beige']),
    evidence: 'period_typical_inference',
    sources: ['D15:5.1', 'D15:5.4', 'D15:5.6'],
    note: 'The large archetype-only bucket with floors:null and no series; no tower/slab or material claim is made.',
  },
  {
    id: 'late_soviet_generic',
    label: 'Late-Soviet — evidence-limited fallback',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['late_soviet'],
    spec: sp('slab', [9, 17], 12, 'panel', 'flat', 'punched', 'loggia', 'multi_section', ['white', 'grey', 'brown']),
    evidence: 'period_typical_inference',
    sources: ['D15:5.13', 'D15:5.14'],
    note: 'Defensive branch: the enrichment export contains zero late_soviet archetype rows on 2026-12-22.1.',
  },
  {
    id: 'pre_rev_mansion',
    label: 'Pre-revolutionary — mansion / low-rise',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['pre_revolutionary'],
    spec: sp('mansion', [1, 3], 2, 'plaster', 'hipped', 'arched', 'balustrade', 'porch', ['ochre', 'cream', 'terracotta', 'white', 'red']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.1'],
    note: 'Selected when the verified floors value is <= 3; floors:null falls to the perimeter family.',
  },
  {
    id: 'pre_rev_perimeter',
    label: 'Pre-revolutionary — perimeter street block',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['pre_revolutionary'],
    spec: sp('perimeter', [4, 5], 4, 'plaster', 'pitched_metal', 'arched', 'balustrade', 'arch', ['ochre', 'cream', 'terracotta', 'white', 'red']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.1'],
    note: 'Street wall with ground-floor shopfronts; includes the floors:null default.',
  },
  {
    id: 'stalinist_empire',
    label: 'Stalinist neoclassicism / Empire',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['stalinist'],
    spec: sp('perimeter', [5, 8], 6, 'plaster', 'hipped', 'arched', 'balustrade', 'portal', ['ochre', 'cream', 'lightgrey', 'terracotta', 'white', 'red']),
    evidence: 'documented_partial',
    sources: ['D15:6.3'],
    note: 'Symmetric street-defining blocks, profiled cornices, pilasters, tall arched windows, balustrades.',
  },
  {
    id: 'modern_residential',
    label: 'Modern residential complex',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['modern_residential'],
    spec: sp('tower', [10, 25], 17, 'panel', 'flat', 'wide_bay', 'glazed_loggia', 'porch', ['white', 'grey', 'terracotta', 'orange', 'beige']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.5'],
    note: 'Towers/plates, glazed loggias and ventilated facades; period-typical only (no dedicated text source).',
  },
  {
    id: 'commercial_glass',
    label: 'Commercial — glass / curtain-wall tower',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['commercial'],
    spec: sp('tower', [10, 25], 12, 'glass', 'flat', 'curtain_wall', 'none', 'shopfront', ['bluegrey', 'steel', 'stone']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.6'],
    note: 'Selected by glass-like material, or floors >= 10, or use=office.',
  },
  {
    id: 'commercial_masonry',
    label: 'Commercial — masonry / mixed mid-rise',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['commercial'],
    spec: sp('block', [2, 5], 3, 'brick', 'flat', 'shopfront_glazing', 'none', 'shopfront', ['beige', 'brown', 'grey', 'stone']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.6'],
    note: 'Retail/office mid-rise default; ground-floor shopfront band with signed street-level glazing.',
  },
  {
    id: 'industrial_brick',
    label: 'Industrial — brick factory / warehouse',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['industrial'],
    spec: sp('shed', [1, 3], 2, 'brick', 'sawtooth', 'industrial_grid', 'none', 'loading', ['red', 'brown', 'grey']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.7'],
    note: 'Brick material from the profile selects this family; sparse large industrial windows.',
  },
  {
    id: 'industrial_shed',
    label: 'Industrial — concrete/metal shed',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['industrial'],
    spec: sp('shed', [1, 2], 1, 'concrete', 'skillion', 'industrial_grid', 'none', 'loading', ['grey', 'concrete', 'zinc', 'red']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.7'],
    note: 'Concrete/metal warehouses, garages, service buildings; the industrial default.',
  },
  {
    id: 'civic_education',
    label: 'Civic — school / kindergarten / university',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['civic'],
    spec: sp('block', [2, 4], 3, 'brick', 'flat', 'punched', 'none', 'porch', ['cream', 'white', 'ochre', 'lightbrick']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.8'],
    note: 'Selected from verified use: school, kindergarten, university, college.',
  },
  {
    id: 'civic_public',
    label: 'Civic — public / health / administration',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['civic'],
    spec: sp('block', [2, 5], 3, 'plaster', 'flat', 'punched', 'none', 'portal', ['white', 'cream', 'ochre', 'lightgrey']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.8'],
    note: 'Civic default: hospital, public, government and other public buildings.',
  },
  {
    id: 'religious_orthodox',
    label: 'Religious — Orthodox church / chapel',
    kind: 'archetype',
    seriesFamilies: [],
    compatibleArchetypes: ['religious'],
    spec: sp('church', [1, 3], 1, 'plaster', 'onion', 'narrow_arched', 'none', 'arch', ['white', 'gold', 'green', 'red']),
    evidence: 'period_typical_inference',
    sources: ['D15:6.9'],
    note: 'Onion-dome roof, narrow arched windows, arched portal. Landmark models remain outside this registry.',
  },
];

/** v1 style names, mirrored from src/render/facadeMaterials.ts STYLE_NAMES (not imported: no three.js here). */
export const V1_STYLE_NAMES = ['historic', 'stalin', 'soviet', 'modern', 'industrial', 'civic', 'church', 'glass'] as const;

/**
 * Compatibility families for v1 tiles that have no v2 enrichment profile.
 * They preserve the old 8-bucket style vocabulary exactly (style code -> family id) and do not
 * claim evidence-driven typology.  A renderer that receives a legacy family may keep the v1 path.
 */
export const LEGACY_FAMILIES: readonly ArchitecturalFamily[] = V1_STYLE_NAMES.map((name, index) => ({
  id: 'legacy_v1_' + name,
  label: 'v1 compatibility — style ' + index + ' (' + name + ')',
  kind: 'legacy' as const,
  seriesFamilies: [],
  compatibleArchetypes: [],
  spec: sp('mixed', [1, 16], 5, 'mixed', 'flat', 'punched', 'unknown', 'mixed', []),
  evidence: 'v1_compat' as const,
  sources: ['src/render/facadeMaterials.ts:STYLE_NAMES'],
  note: 'v1 style bucket only; no v2 evidence. Keep the v1 rendering path for these items.',
}));

export const LEGACY_FAMILY_IDS: readonly string[] = LEGACY_FAMILIES.map((f) => f.id);

export const ALL_FAMILIES: readonly ArchitecturalFamily[] = [...ARCHITECTURE_FAMILIES, ...LEGACY_FAMILIES];

export const FAMILY_BY_ID: ReadonlyMap<string, ArchitecturalFamily> = new Map(ALL_FAMILIES.map((f) => [f.id, f]));

const SERIES_KEY_TO_FAMILY: ReadonlyMap<string, ArchitecturalFamily> = (() => {
  const map = new Map<string, ArchitecturalFamily>();
  for (const family of ARCHITECTURE_FAMILIES) {
    for (const key of family.seriesFamilies) {
      if (map.has(key)) throw new Error('duplicate series family key in architecture registry: ' + key);
      map.set(key, family);
    }
  }
  return map;
})();

/** Series family keys sorted longest-first so P-44T is checked before P-44. */
const SERIES_KEYS_LONGEST_FIRST: readonly string[] = [...SERIES_KEY_TO_FAMILY.keys()].sort((a, b) => b.length - a.length);

export function familyById(id: string): ArchitecturalFamily | undefined {
  return FAMILY_BY_ID.get(id);
}

/** Exact D11 family -> series-anchored family (null when the family has no dedicated series family). */
export function familyForSeriesFamilyKey(key: string | null | undefined): ArchitecturalFamily | null {
  if (typeof key !== 'string' || !key.trim()) return null;
  return SERIES_KEY_TO_FAMILY.get(key.trim()) ?? null;
}

/**
 * Resolve a D11 series designator to a series family by longest-prefix match on a '-' boundary.
 * P44T-1 matches P44T (not P44); II-18-01 matches II-18; 1-515-04 matches 1-515.
 */
export function familyForSeriesDesignator(series: string | null | undefined): ArchitecturalFamily | null {
  if (typeof series !== 'string' || !series.trim()) return null;
  const s = series.trim();
  const exact = SERIES_KEY_TO_FAMILY.get(s);
  if (exact) return exact;
  for (const key of SERIES_KEYS_LONGEST_FIRST) {
    if (s.length > key.length && s.startsWith(key) && s.charAt(key.length) === '-') return SERIES_KEY_TO_FAMILY.get(key) ?? null;
  }
  return null;
}

export type SelectionVia =
  | 'series-family'
  | 'series-prefix'
  | 'archetype-material'
  | 'archetype-floors'
  | 'archetype-use'
  | 'archetype-default'
  | 'legacy-v1-style'
  | 'default';

export interface FamilySelectionInput {
  /** D11 family field, e.g. 'П44Т'. Direct evidence, tried first. */
  family?: string | null;
  /** D11 series field, e.g. 'П44Т-1'. Tried when family is null. */
  series?: string | null;
  /** D18 derived archetype (low confidence, never stronger than a direct series match). */
  archetype?: string | null;
  use?: string | null;
  floors?: number | null;
  material?: string | null;
  /** v1 building style 0..7; only consulted when no v2 structural evidence resolves. */
  v1Style?: number | null;
}

export interface FamilySelection {
  familyId: string;
  family: ArchitecturalFamily;
  via: SelectionVia;
  /** medium for direct series evidence, low for derived archetype / legacy fallback. */
  confidence: ConfidenceGrade;
  /** Stable machine-readable rule id, e.g. 'series-family:II-18' or 'archetype-material:khrushchyovka:brick'. */
  rule: string;
  reason: string;
  /** True when a direct series family disagrees with the derived archetype; the series family was used. */
  conflict: boolean;
}

const EDUCATION_USES: ReadonlySet<string> = new Set(['school', 'kindergarten', 'university', 'college']);

function tokens(value: string | null | undefined): string[] {
  if (typeof value !== 'string') return [];
  return value.toLowerCase().split(/[+,;/|]/).map((s) => s.trim()).filter(Boolean);
}

function hasAnyToken(value: string | null | undefined, set: ReadonlySet<string>): boolean {
  return tokens(value).some((t) => set.has(t));
}

const BRICK_TOKENS: ReadonlySet<string> = new Set(['brick', 'brickwork', 'plastered', 'plaster']);
const PANEL_TOKENS: ReadonlySet<string> = new Set(['panel', 'concrete', 'cement_block', 'block', 'porcelain_stoneware', 'tiles']);
const GLASS_COMMERCIAL_TOKENS: ReadonlySet<string> = new Set(['glass', 'metal_plates', 'metal', 'porcelain_stoneware']);

interface ArchetypePick {
  familyId: string;
  via: SelectionVia;
  rule: string;
  reason: string;
}

/**
 * Deterministic archetype decision tree.  Every branch only uses attributes that are verified
 * (or null) and never picks a family incompatible with the archetype itself.
 */
function pickArchetypeFamily(archetype: Archetype, input: FamilySelectionInput): ArchetypePick | null {
  const floors = typeof input.floors === 'number' && Number.isFinite(input.floors) ? input.floors : null;
  const material = input.material ?? null;
  const use = (input.use ?? '').toLowerCase();
  const brickLike = hasAnyToken(material, BRICK_TOKENS);
  const panelLike = hasAnyToken(material, PANEL_TOKENS);

  switch (archetype) {
    case 'pre_revolutionary':
      if (floors !== null && floors <= 3) {
        return { familyId: 'pre_rev_mansion', via: 'archetype-floors', rule: 'archetype-floors:pre_revolutionary:<=3', reason: 'pre_revolutionary with floors <= 3 -> mansion / low-rise family' };
      }
      return { familyId: 'pre_rev_perimeter', via: 'archetype-floors', rule: 'archetype-floors:pre_revolutionary:>3-or-null', reason: 'pre_revolutionary with floors > 3 or unknown -> perimeter street block' };
    case 'stalinist':
      return { familyId: 'stalinist_empire', via: 'archetype-default', rule: 'archetype-default:stalinist', reason: 'stalinist archetype -> Stalinist neoclassicism / Empire family' };
    case 'khrushchyovka':
      if (brickLike) return { familyId: 'khrushchyovka_brick', via: 'archetype-material', rule: 'archetype-material:khrushchyovka:brick', reason: 'khrushchyovka with brick/plaster material -> brick family' };
      if (panelLike) return { familyId: 'khrushchyovka_panel', via: 'archetype-material', rule: 'archetype-material:khrushchyovka:panel', reason: 'khrushchyovka with panel/concrete material -> panel family' };
      return { familyId: 'khrushchyovka_generic', via: 'archetype-default', rule: 'archetype-default:khrushchyovka', reason: 'khrushchyovka without a decisive material -> evidence-limited generic family' };
    case 'brezhnevka':
      if (brickLike) return { familyId: 'brezhnevka_brick', via: 'archetype-material', rule: 'archetype-material:brezhnevka:brick', reason: 'brezhnevka with brick/plaster material -> brick mid-rise family' };
      if (floors !== null && floors >= 13) return { familyId: 'brezhnevka_tower', via: 'archetype-floors', rule: 'archetype-floors:brezhnevka:>=13', reason: 'brezhnevka with floors >= 13 -> tower family' };
      if (floors !== null && floors >= 4) return { familyId: 'brezhnevka_slab', via: 'archetype-floors', rule: 'archetype-floors:brezhnevka:4..12', reason: 'brezhnevka with floors 4..12 -> slab family' };
      return { familyId: 'brezhnevka_generic', via: 'archetype-default', rule: 'archetype-default:brezhnevka', reason: 'brezhnevka without floors or decisive material -> evidence-limited generic family' };
    case 'late_soviet':
      return { familyId: 'late_soviet_generic', via: 'archetype-default', rule: 'archetype-default:late_soviet', reason: 'late_soviet archetype -> evidence-limited fallback family' };
    case 'modern_residential':
      return { familyId: 'modern_residential', via: 'archetype-default', rule: 'archetype-default:modern_residential', reason: 'modern_residential archetype -> modern residential family' };
    case 'commercial': {
      const glassLike = hasAnyToken(material, GLASS_COMMERCIAL_TOKENS);
      if (glassLike) return { familyId: 'commercial_glass', via: 'archetype-material', rule: 'archetype-material:commercial:glass', reason: 'commercial with glass/metal/cladding material -> glass family' };
      if (floors !== null && floors >= 10) return { familyId: 'commercial_glass', via: 'archetype-floors', rule: 'archetype-floors:commercial:>=10', reason: 'commercial with floors >= 10 -> glass tower family' };
      if (use === 'office') return { familyId: 'commercial_glass', via: 'archetype-use', rule: 'archetype-use:commercial:office', reason: 'commercial office use -> glass/office family' };
      return { familyId: 'commercial_masonry', via: 'archetype-default', rule: 'archetype-default:commercial', reason: 'commercial without glass/height/office evidence -> masonry mid-rise family' };
    }
    case 'industrial':
      if (brickLike) return { familyId: 'industrial_brick', via: 'archetype-material', rule: 'archetype-material:industrial:brick', reason: 'industrial with brick/plaster material -> brick factory family' };
      return { familyId: 'industrial_shed', via: 'archetype-default', rule: 'archetype-default:industrial', reason: 'industrial default -> concrete/metal shed family' };
    case 'civic':
      if (EDUCATION_USES.has(use)) return { familyId: 'civic_education', via: 'archetype-use', rule: 'archetype-use:civic:education', reason: 'civic with education use (' + use + ') -> school/kindergarten/university family' };
      return { familyId: 'civic_public', via: 'archetype-default', rule: 'archetype-default:civic', reason: 'civic default -> public / health / administration family' };
    case 'religious':
      return { familyId: 'religious_orthodox', via: 'archetype-default', rule: 'archetype-default:religious', reason: 'religious archetype -> Orthodox church / chapel family' };
    default:
      return null;
  }
}

function makeSelection(
  family: ArchitecturalFamily,
  via: SelectionVia,
  confidence: ConfidenceGrade,
  rule: string,
  reason: string,
  conflict: boolean,
): FamilySelection {
  return { familyId: family.id, family, via, confidence, rule, reason, conflict };
}

function legacySelection(style: number | null | undefined): FamilySelection {
  const index = typeof style === 'number' && Number.isFinite(style) ? Math.trunc(style) : -1;
  const familyId = index >= 0 && index < LEGACY_FAMILY_IDS.length ? LEGACY_FAMILY_IDS[index] : 'legacy_v1_soviet';
  const family = FAMILY_BY_ID.get(familyId) as ArchitecturalFamily;
  const known = index >= 0 && index < LEGACY_FAMILY_IDS.length;
  return makeSelection(
    family,
    known ? 'legacy-v1-style' : 'default',
    'low',
    known ? 'legacy-v1-style:' + index : 'default:legacy_v1_soviet',
    known ? 'v1 style ' + index + ' (' + V1_STYLE_NAMES[index] + ') without a v2 profile -> legacy compatibility family' : 'no usable structural evidence -> ultimate legacy_v1_soviet fallback',
    false,
  );
}

/**
 * Deterministic family selection.  Never returns null and never throws for a well-formed input.
 * Precedence: D11 family > D11 series prefix > derived archetype branch > v1 style > ultimate default.
 */
export function selectFamily(input: FamilySelectionInput = {}): FamilySelection {
  const familyKey = typeof input.family === 'string' ? input.family.trim() : '';
  if (familyKey) {
    const family = SERIES_KEY_TO_FAMILY.get(familyKey) ?? null;
    if (family) {
      const archetype = typeof input.archetype === 'string' ? input.archetype : '';
      const conflict = isArchetype(archetype) && archetype !== 'other' && !family.compatibleArchetypes.includes(archetype);
      return makeSelection(
        family,
        'series-family',
        'medium',
        'series-family:' + familyKey,
        conflict
          ? 'D11 family ' + familyKey + ' -> ' + family.id + '; derived archetype ' + archetype + ' conflicts and is not used for the structural style'
          : 'D11 family ' + familyKey + ' -> ' + family.id,
        conflict,
      );
    }
  }

  const seriesKey = typeof input.series === 'string' ? input.series.trim() : '';
  if (seriesKey) {
    const family = familyForSeriesDesignator(seriesKey);
    if (family) {
      const archetype = typeof input.archetype === 'string' ? input.archetype : '';
      const conflict = isArchetype(archetype) && archetype !== 'other' && !family.compatibleArchetypes.includes(archetype);
      return makeSelection(
        family,
        'series-prefix',
        'medium',
        'series-prefix:' + seriesKey,
        conflict
          ? 'D11 series ' + seriesKey + ' -> ' + family.id + '; derived archetype ' + archetype + ' conflicts and is not used for the structural style'
          : 'D11 series ' + seriesKey + ' -> ' + family.id,
        conflict,
      );
    }
  }

  if (isArchetype(input.archetype) && input.archetype !== 'other') {
    const pick = pickArchetypeFamily(input.archetype, input);
    if (pick) {
      const family = FAMILY_BY_ID.get(pick.familyId) as ArchitecturalFamily;
      return makeSelection(family, pick.via, 'low', pick.rule, pick.reason, false);
    }
  }

  return legacySelection(input.v1Style);
}

// ---------------------------------------------------------------------------------------------
// Deterministic per-building trait resolution ("null -> family default").
// ---------------------------------------------------------------------------------------------

export interface TraitSource {
  floors?: number | null;
  material?: string | null;
  roofShape?: string | null;
  colour?: readonly string[] | null;
}

export interface ResolvedFamilyTraits {
  familyId: string;
  storeys: number;
  storeysDefaulted: boolean;
  wall: WallClass;
  wallDefaulted: boolean;
  roof: RoofClass;
  roofDefaulted: boolean;
  window: WindowClass;
  balcony: BalconyClass;
  entrance: EntranceClass;
  palette: readonly string[];
  paletteDefaulted: boolean;
  /** Names of fields whose null/unknown per-building value fell back to the family default. */
  defaulted: readonly string[];
}

const MATERIAL_TO_WALL: Readonly<Record<string, WallClass>> = {
  brick: 'brick',
  brickwork: 'brick',
  panel: 'panel',
  concrete: 'concrete',
  plaster: 'plaster',
  plastered: 'plaster',
  glass: 'glass',
  metal: 'metal',
  metal_plates: 'metal',
  wood: 'wood',
  cement_block: 'block',
  block: 'block',
  porcelain_stoneware: 'panel',
  tiles: 'panel',
};

const ROOF_TO_CLASS: Readonly<Record<string, RoofClass>> = {
  flat: 'flat',
  hipped: 'hipped',
  half_hipped: 'hipped',
  side_hipped: 'hipped',
  side_half_hipped: 'hipped',
  hipped_and_gabled: 'hipped',
  hipped_flat: 'hipped',
  flat_hipped: 'hipped',
  gabled: 'gabled',
  gabled_row: 'gabled',
  crosspitched: 'gabled',
  saltbox: 'gabled',
  double_saltbox: 'gabled',
  quadruple_saltbox: 'gabled',
  mansard: 'mansard',
  gambrel: 'mansard',
  dome: 'onion',
  onion: 'onion',
  cone: 'onion',
  skillion: 'skillion',
  pitched: 'pitched_metal',
  sawtooth: 'sawtooth',
};

function wallFromMaterial(material: string | null | undefined): WallClass | null {
  for (const token of tokens(material)) {
    const hit = MATERIAL_TO_WALL[token];
    if (hit) return hit;
  }
  return null;
}

function roofFromShape(shape: string | null | undefined): RoofClass | null {
  if (typeof shape !== 'string') return null;
  return ROOF_TO_CLASS[shape.toLowerCase().trim()] ?? null;
}

/** Clamp a reported floors value to the generator's integer storey range. */
export function storeysFromFloors(floors: number | null | undefined): number | null {
  if (typeof floors !== 'number' || !Number.isFinite(floors)) return null;
  return Math.max(1, Math.min(60, Math.round(floors)));
}

/**
 * Resolve the traits a generator consumes.  Per-building evidence wins when present; when a field
 * is null (or an unknown token) the family default is used and recorded in `defaulted`.
 * This function is pure and deterministic and is the "null fallback" contract of P2-01.
 */
export function resolveFamilyTraits(selection: FamilySelection, source: TraitSource | null | undefined = null): ResolvedFamilyTraits {
  const spec = selection.family.spec;
  const src = source ?? {};
  const defaulted: string[] = [];

  const floorsStoreys = storeysFromFloors(src.floors);
  const storeys = floorsStoreys ?? spec.defaultStoreys;
  if (floorsStoreys === null) defaulted.push('floors');

  const wall = wallFromMaterial(src.material);
  if (wall === null) defaulted.push('material');

  const roof = roofFromShape(src.roofShape);
  if (roof === null) defaulted.push('roofShape');

  const colours = Array.isArray(src.colour) ? src.colour.filter((c): c is string => typeof c === 'string' && c.length > 0) : [];
  const palette = colours.length ? colours : spec.palette;
  if (!colours.length) defaulted.push('colour');

  return {
    familyId: selection.familyId,
    storeys,
    storeysDefaulted: floorsStoreys === null,
    wall: wall ?? spec.wall,
    wallDefaulted: wall === null,
    roof: roof ?? spec.roof,
    roofDefaulted: roof === null,
    window: spec.window,
    balcony: spec.balcony,
    entrance: spec.entrance,
    palette,
    paletteDefaulted: colours.length === 0,
    defaulted,
  };
}
