# Moscow Residential Series Catalogue (D10, Phase 0A)

**Task:** task-10 / D10-series-catalogue · **Status:** complete, pending review · **Generated:** 2026-12-22T14:08Z
**Machine-readable twin:** [`data/enrichment/series_catalogue.json`](../../data/enrichment/series_catalogue.json) (schema `bike-moscow.series-catalogue.v1`)
**Phase:** Phase 0A data enrichment only — graphics are frozen. This file is evidence, not a rendering instruction.

## 1. Headline numbers

- **199,962** building features in `data/raw/Moscow.osm.pbf`; **22,015 (11.01%)** carry `design:ref`.
- **13,493** features fall into the 13 catalogue families under the D10 prefix rule = **61.29%** of `design:ref` carriers, **6.75%** of all buildings.
- 13 family profiles: II-18, 1-511, I-209A, P-3, II-68, P-44, II-14, 1-515, II-49, SM-6, P-44T, K-7, KOPE.
- Top five: II-18 2,512 · 1-515 2,046 · 1-511 1,966 · II-49 1,319 · P-44 1,080.
- 22 external sources cited (Wikipedia, reference sites, two mos.ru news items). No photos were inspected or copied.
- Every qualitative field in the JSON carries `value` + `basis` + `sources[]`; where no evidence exists the value is `null` with `basis: unresolved` — not guessed.

**Counts are OSM tag carriers, not a survey.** `design:ref` is mapped to variable quality; the same building can list several series. D10 counts each building once under its leading family; D02/D11 count family *memberships*.

## 2. Evidence vocabulary

| Basis | Meaning |
|---|---|
| `source_reported` | Explicitly stated in a cited source (encyclopedia / reference / municipal news). |
| `osm_observed` | Counted from the current PBF (`design:ref`, `building:levels`, `start_date`, `building:material`, `roof:shape`). Not a survey. |
| `derived` | Statistic computed from OSM observations (shares, percentiles). |
| `inferred` | Analyst interpretation — not a fact; flagged in JSON `inference_for_future_generators`. |
| `unresolved` | Not established; value is `null`. Fall back explicitly. |

In the profile tables below, **Basis** is `source` = `source_reported`, `OSM` = `osm_observed`. Sources are IDs from §9.

## 3. Method, coverage and limits

- **Scan:** one-off `.venv/bin/python` + pyosmium `SimpleHandler` over ways + relations tagged `building` (30073 `building:part`-only features excluded). PBF `sha256 518ee6f0…d293c9`. Counts computed 2026-12-22, Europe/Moscow.
- **Reproducible tools:** raw observations — `tools/geo/enrich/series_observations.py` (D02); canonical classifier — `tools/geo/enrich/series.py` `parse_design_ref` (D11, parser 1.0.0) was run over the same PBF as a cross-check. D10's own scan regexes are recorded in the JSON `method.family_match_rules`; D10's scan script is not committed (write scope limited to these two files).
- **Family match:** leading `design:ref` designation only. `P44T` checked before `P44`; `K-7/16` excluded. `design:ref` lists with `;` are counted under the first component in D10.
- **Alias merges applied:** `I-511` (179) → 1-511; `I-515` (265) → 1-515; `И-209` (184) → I-209A family; `П3М` (205) → P-3 family; `П44К` (55) → P-44 family. D11 keeps the last three as separate families — see §7.
- **Percentiles:** 4-digit `start_date` only; p10/p90 nearest-rank. Year, level, material and roof counts use only records that carry that tag — missing ≠ absent.
- **No per-building join yet:** these are series-level profiles. D12 owns the application audit; D18 owns the final schema.

### Family coverage warning

`building:material` is tagged on <2% of most families in this extract (all-family total 22,583 = 11.3%). Material and facade statements below are **series-level design knowledge from sources**, not per-building measurements. Years and storeys are OSM-tagged observations. `building:architecture` is almost empty for these families (0–2 records each).

## 4. Ranking and quick reference

| # | Family | D10 n | % design:ref | Storey mode (OSM) | Year median (OSM) | Confidence |
|---:|---|---:|---:|---|---:|---|
| 1 | **II-18** | 2,512 | 11.41% | 12 (1,524) | 1966 | high |
| 2 | **1-515** | 2,046 | 9.29% | 5 (1,292) | 1966 | high |
| 3 | **1-511** | 1,966 | 8.93% | 5 (1,889) | 1962 | high |
| 4 | **II-49** | 1,319 | 5.99% | 9 (1,272) | 1972 | high |
| 5 | **P-44 (П-44)** | 1,080 | 4.91% | 17 (809) | 1990 | high |
| 6 | **II-68** | 971 | 4.41% | 16 (664) | 1980 | high |
| 7 | **P-3 (П-3)** | 802 | 3.64% | 17 (363) | 1986 | high |
| 8 | **II-14** | 782 | 3.55% | 5 (564) | 1959 | high |
| 9 | **I-209A (И-209А)** | 703 | 3.19% | 14 (695) | 1972 | high |
| 10 | **P-44T (П-44Т)** | 562 | 2.55% | 17 (364) | 2004 | high |
| 11 | **KOPE (КОПЭ)** | 475 | 2.16% | 22 (365) | 1999 | high |
| 12 | **SM-6 (СМ-6)** | 261 | 1.19% | 8 (191) | 1959 | medium |
| 13 | **K-7 (К-7)** | 14 | 0.06% | 5 (12) | 1964.5 | medium |
| | **Total** | **13,493** | **61.29%** | | | |

Level mode is the most frequent OSM `building:levels` value inside that family (full distributions in §5 and JSON). Median year from OSM `start_date`; use source ranges for the design history.

## 5. Family profiles

Order: descending D10 count. Each profile: canonical/aliases, OSM snapshot, then evidence table. `—` in Sources means OSM-only or unresolved. Full quotes, cross-checks and caveats live in the JSON.

### II-18 — `II-18`

**Canonical:** II-18 · **D11 family key:** `II-18` · **Confidence:** high · **Nickname:** башня / точечная башня (informal)

**Aliases:** `II-18/9`, `II-18/12`, `II-18-01`, `II-18-01/12`, `II-18-01/МИ`, `II-18-11/МИ`, `II-18-21/12`, `II-18-31/12`, `II-18-31/12А`, `И-18`

**OSM snapshot (D10 scan):** 2,512 features · 11.41% of design:ref · 1.26% of all buildings. Levels: 12→1,524, 9→903, 8→62, 10→11, 13→6, 11→2, 14→1, 5→1. Years: p10 1963, median 1966, p90 1970 (min 1958, max 1974). Material tags: concrete 51, porcelain_stoneware 16, brick 7, plaster 5. Roof tags: flat 825, hipped 6, gabled 4, five_aisled 2.

*Cross-check:* D11 II-18=2512; D02=2512. Material/roof tags are sparse and are not a survey.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | II-18/9: 8–9 storeys (originally 8). II-18/12: 12 storeys. Single-entrance tower form typical; rare 2–3-entrance variants exist. _OSM: 12 storeys 60.7%, 9 storeys 35.9%, 8 storeys 2.5%; 13–14 storeys <0.4% (probable mis-tags)._ | source + OSM | S01, S02 |
| Years | II-18/9: 1958–1969. II-18/12 in Moscow: 1965–1973 (other cities to late 1970s). _OSM 4-digit start_date p10 1963, median 1966, p90 1970._ | source + OSM | S01, S02 |
| Materials | Expanded-clay concrete blocks: external 400 mm, internal 390 mm; hollow-core RC slabs 220 mm; gypsum-concrete partitions 80 mm. Brick versions also exist (e.g. II-18/12 МИК). | source | S01, S17 |
| Windows | Lift-shaft windows on the rear wall are blind (glass-block infill, no access). No general window rhythm is documented. _Renderer inference: regular stairwell window column; not a documented window typology._ | source | S01 |
| Balconies | Balconies in every apartment (secondary source). II-18/12 puts fire-escape ladders on balconies above floor 4; two-section variants can have 6 m loggias. | source | S17, S02 |
| Entrances / plan | One entrance (одноподъездная башня) is the norm; rare 2- and 3-entrance houses exist. 8 flats per floor in II-18/9; 1 passenger lift 400 kg + garbage chute; II-18/12 has 2 lifts, separate bathrooms and 1 three-room flat per floor. | source | S01, S02 |
| Roof | Flat (OSM roof:shape=flat 825 of 838 tagged). _No roof form stated in the cited encyclopedia text; OSM is the only evidence._ | OSM | — |
| Facade | Unpainted concrete-block facades originally; repainted in blue/yellow/pink during renovation (secondary source). | source | S17 |
| Other | Height 2.50 m; 1–2 room flats in II-18/9; lift-shaft doors and refuse-chute hatches on half-landings; nickname 'башня'. | source | S01 |

**Do not conflate:** И-1820 and И-1822/1 — separate 25-storey 2000s projects (not II-18). II-18/12 is a 12-storey modification of II-18/9, not a subseries of II-68.

**Caveats:** Year/level mix comes from OSM design:ref matching, not a registry; 13–14-storey and 5-storey outliers should be audited. Balcony statement comes from a secondary real-estate reference, not the encyclopedia.

### 1-515 — `1-515`

**Canonical:** 1-515 · **D11 family key:** `1-515` · **Confidence:** high

**Aliases:** `I-515`, `1-515/5`, `1-515/9`, `1-515/9ш`, `1-515/9м`, `1-515-3/М`, `1-515-4/М`, `1-515-5/М`, `1-515-04/9ЮЛ`, `1-515-06/9ЮЛ`, `1-515-4/М37`, `1-515-5/М37`

**OSM snapshot (D10 scan):** 2,046 features · 9.29% of design:ref · 1.02% of all buildings. Levels: 5→1,292, 9→733, 10→13, 6→6, 22→1, 4→1. Years: p10 1961, median 1966, p90 1976 (min 1960, max 2026). Material tags: concrete 33, plaster 7, porcelain_stoneware 2. Roof tags: gabled 386, flat 221, hipped 6.

*Cross-check:* D10 digit-prefix 1781 + I-515 265 = 2046. D11 1-515=2046. D02: 1-515 1786 + I-515 265.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | Two subfamilies: 1-515/5 = 5 storeys; 1-515/9ш (and 9м) = 9 storeys (rare 5-storey modification in Moscow Oblast). _OSM: 5=63.1%, 9=35.8% (after alias merge); 10-storey 13 records._ | source + OSM | S10, S11 |
| Years | 1-515/5: 1959–1980. 1-515/9ш: 1966–1984. _OSM p10 1961, median 1966, p90 1976._ | source + OSM | S10, S11 |
| Materials | Expanded-clay concrete facade panels 40 cm with small ceramic tile facing; heavy-concrete internal wall panels; hollow-core floor slabs 590×199 cm; gypsum-concrete partitions 80 mm (double with 40 mm air gap between flats). | source | S10 |
| Windows | No window typology stated. Second-generation 1-515/5 facades differ by orientation (М/Ю): paired balconies with one window between them; first generation has separate balconies with two windows between. | source | S10 |
| Balconies | 1-515/5: first generation separate balconies; second generation paired balconies, paired on courtyard side. No series-level balcony statement found for 1-515/9ш. | source | S10 |
| Entrances / plan | 1-515/5 first generation: 3-, 4- or 5-section houses (60/80/100 flats). 1-515/9ш: usually 2, 4 or 6 entrances, 4 flats per floor; 1 passenger lift 400 kg + refuse chute. | source | S10, S11 |
| Roof | 1-515/5: two-slope roof; sometimes flat with high technical floor (from 1966). 1-515/9ш: flat roof with high technical floor. OSM: gabled 386, flat 221. | source + OSM | S10, S11 |
| Facade | Kerosene-expanded-clay panels with tile facing; grey small square tiles on late 1-515/37–38 variants; М/Ю orientation changes facade symmetry. | source | S10 |
| Other | 1-515/9ш replaced 1-515/5 over time; 1-515/9м (meridional) was largely superseded; 1-515/5 has no lifts. | source | S10, S11 |

**Do not conflate:** 1-515 is TWO subfamilies: 1-515/5 (5-storey) and 1-515/9ш/9м (9-storey). Do not assign one massing to all 1-515 records — split by building:levels or design:ref suffix. I-515 (Latin I, 265 features) is an alias of 1-515 per D11 and Wikipedia usage; D02 keeps it separate pre-resolution.

**Caveats:** Merged 5- and 9-storey forms: never apply one storey band to all 1-515 features. OSM 10/22-storey and 2026 start_date records are anomalies.

### 1-511 — `1-511`

**Canonical:** 1-511 · **D11 family key:** `1-511` · **Confidence:** high

**Aliases:** `I-511`, `1-511-2`, `1-511-3`, `1-511-4`, `1-511-14`, `1-511-3/М`, `1-511-4/М`, `1-511-3/Ю`, `1-511-4/Ю`, `1-511-4/М37`, `1-511-3/М37`, `1-511-14/М37`

**OSM snapshot (D10 scan):** 1,966 features · 8.93% of design:ref · 0.98% of all buildings. Levels: 5→1,889, 6→73, 7→3, 4→1. Years: p10 1960, median 1962, p90 1966 (min 1953, max 1975). Material tags: brick 233. Roof tags: hipped 350, gabled 257, flat 77.

*Cross-check:* D10 digit-prefix scan 1787 + Latin-I I-511 179 = 1966. D11 family 1-511=1966. D02: 1-511 1788 + I-511 179.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 5 storeys typical; smaller numbers exist; infobox says 3–5. _OSM 5 storeys 96.1%, 6 storeys 3.7% (66–73 records)._ | source + OSM | S03 |
| Years | 1958–1976. _OSM p10 1960, median 1962, p90 1966._ | source + OSM | S03 |
| Materials | Brick: external usually white silicate brick (some brick blocks); internal gypsum-concrete walls 270 mm; gypsum-concrete partitions 80 mm; RC slabs 220 mm. | source | S03 |
| Windows | No series-specific window pattern documented. Rare extra window between end windows on floor 5 for communal flats. | source | S03 |
| Balconies | Balconies in every flat on floors 2–5; rare end-section loggias in about 10 Moscow houses (including floor 1). | source | S03 |
| Entrances / plan | Multi-section row + end sections; typically 3–4 or 6–8 entrances. Lifts absent in most houses; some central Moscow houses have an external lift shaft. Some houses have refuse chutes. | source | S03 |
| Roof | Usually four-slope (hipped) slate or iron roof; OSM also shows gabled and flat variants. _OSM tagged: hipped 350, gabled 257, flat 77. Multiple roof forms are real; do not force one._ | source + OSM | S03 |
| Facade | Brick; 1-511-14 variant has non-residential ground floor; rare communal end flats. | source | S03 |
| Other | Early versions ceiling 2.70 m, later 2.48 m; full-length 150 cm baths; central heating. | source | S03 |

**Do not conflate:** 1-510 and 1-515 are different series. I-511 (Latin I, 179 features) is treated as an alias of 1-511 following D11 and Wikipedia usage; D02 keeps it separate until D11 resolution.

**Caveats:** OSM 6–7-storey outliers (about 4%) may be wall-height/attic mis-tags; not resolved here. Latin-I alias merge follows D11; D02 kept I-511 separate.

### II-49 — `II-49`

**Canonical:** II-49 · **D11 family key:** `II-49` · **Confidence:** high

**Aliases:** `И-49`, `II-49-02`, `II-49-04`, `II-49-06`, `II-49-08`, `II-49/Ю вариант «Д»`, `II-49-04/Ю вариант «Д»`, `II-49-06/Ю вариант «Д»`, `II-49-08/Ю вариант «Д»`

**OSM snapshot (D10 scan):** 1,319 features · 5.99% of design:ref · 0.66% of all buildings. Levels: 9→1,272, 12→30, 10→10, 5→3, 2→1, 13→1, 8→1, 16→1. Years: p10 1968, median 1972, p90 1978 (min 1959, max 2004). Material tags: concrete 27, plaster 6, brick 1. Roof tags: flat 279, hipped 1.

*Cross-check:* D11 II-49=1319; D02=1319. OSM 'Д'/'П' variants dominate; 9 storeys 96.4%.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 9 storeys (multi-section). Plans for 12 or 20 storeys were not realised. _OSM: 9 storeys 1272 of 1319; 12 storeys 30 records._ | source + OSM | S08 |
| Years | 1965–1985. _OSM p10 1968, median 1972, p90 1978._ | source + OSM | S08 |
| Materials | External panels: 34 cm single-layer expanded-clay concrete or 28 cm three-layer RC; internal wall/floor panels 14 cm; gypsum-concrete partitions 80 mm; facade faced with small ceramic tile or coloured concrete. | source | S08 |
| Windows | **No window typology stated in the cited article; facade finishes are documented.** | unresolved | — |
| Balconies | Loggias (extra 1 m structural span) and balconies: prefabricated RC slabs. | source | S08 |
| Entrances / plan | Multi-section: 4-, 6- and 8-section standard houses (two project types each, 1965); 1 passenger lift per stair, refuse chutes; ground-floor shops in some sections. | source | S08 |
| Roof | Flat roof (OSM roof:shape=flat 279 of 280 tagged); internal drainage to ground level. | source + OSM | S08 |
| Facade | Panel facades faced with small ceramic tile or coloured concrete; orientation variants М/Ю and plan variants Д/П. | source | S08 |
| Other | 1–5 room flats; first building at Bolshaya Cheryomushkinskaya 2k1; about 63% of Moscow houses renovated with insulation and utilities replacement. | source | S08 |

**Do not conflate:** 'Вариант «Д»' and '«П»' are plan/orientation variants, not new series; 'М'/'Ю' are meridional/latitudinal orientation.

**Caveats:** OSM 12-storey (30) and 16-storey records are not explained by the article; likely variants or errors.

### P-44 (П-44) — `P-44`

**Canonical:** P-44 · **D11 family key:** `П44` · **Confidence:** high

**Aliases:** `П-44`, `П44`, `П44-1`, `П44-4`, `П44-1/17 тип 1`, `П44-1/16 тип 1`, `П44-4/17 тип 2`, `П44К-1/17`, `P-44`

**OSM snapshot (D10 scan):** 1,080 features · 4.91% of design:ref · 0.54% of all buildings. Levels: 17→809, 16→141, 14→85, 10→18, 12→8, 15→7, 18→3, 13→2. Years: p10 1982, median 1990, p90 1999 (min 1970, max 2017). Material tags: concrete 8, tiles 1. Roof tags: flat 218, quadruple_saltbox 7, mansard 2.

*Cross-check:* D11 П44=1013, П44К=55; D02 П44=1013. D10 prefix scan=1080 (includes П44К and other П44x forms).

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 16/17 storeys typical (2- and 4-section П-44-1 sections; corner section П-44-4); maximum 17 for the base series. _OSM 17=74.9%, 16=13.1%, 14=7.9% (D10 scan)._ | source + OSM | S07 |
| Years | Designed late 1970s; DSK-1 production 1979–2019 including derivatives; base P-44 produced to 2002 (D11 base: p10 1982, median 1989, p90 1998). _D10 scan incl. derivatives: 1970–2017, p10 1982, median 1990, p90 1999._ | source + OSM | S07 |
| Materials | Prefabricated reinforced-concrete panels, three-layer external panels with locked joints; external finish ceramic tile — white/blue initially, white/brown from 1987; later houses use RC balcony railings instead of metal. | source | S18, S07 |
| Windows | **Base P-44 window geometry is not described in cited sources; P-44T (separate family) adds bay windows.** | unresolved | — |
| Balconies | One balcony per flat except the ground floor; some earliest houses have an extra row of balconies at 3-room flats. | source | S18 |
| Entrances / plan | 2- and 4-section houses typical, connected by corner section П-44-4; 2 lifts per entrance (passenger + freight), concierge place, refuse chute, smoke extraction; ground-floor halls up to 3 m. | source | S07, S18 |
| Roof | Flat exploitable roof over a warm attic; a technical floor above the top residential floor; internal drainage. _OSM roof:shape=flat 212 of 219 tagged base П44._ | source + OSM | S18 |
| Facade | Ceramic-tiled panel facade, white/blue → white/brown; large kitchens 8.3–10 m²; mass series of Moscow. | source | S18, S07 |
| Other | Most mass series of Moscow (with derivatives); first houses on Khoroshevskoye shosse; all rooms isolated; 1–3 room flats. | source | S07, S18 |

**Do not conflate:** П-44Т (P-44T) is a separate family and must not be collapsed into P-44. П44К (55 features) and П44М are derived subfamilies; D11 keeps П44К distinct. D10 n=1080 includes them; D11 П44 alone=1013.

**Caveats:** D10 n includes P-44K/other P-44x; use D11 'П44' for the base family. OSM 10-, 18-storey and non-flat roof records are small anomalies.

### II-68 — `II-68`

**Canonical:** II-68 · **D11 family key:** `II-68` · **Confidence:** high · **Nickname:** дома-лесенки / брежневки (informal)

**Aliases:** `И-68`, `II-68-01`, `II-68-02`, `II-68-03`, `II-68-04`, `II-68-01/16Ю-2/78`, `II-68-01/16Ю`, `II-68-03/12Ю`, `II-68-02/16М`

**OSM snapshot (D10 scan):** 971 features · 4.41% of design:ref · 0.49% of all buildings. Levels: 16→664, 12→220, 22→34, 14→29, 9→12, 17→3, 21→3, 10→3. Years: p10 1974, median 1980, p90 1989 (min 1969, max 1999). Material tags: concrete 11, plastic 3, brick 2, plastic_sheeting 1. Roof tags: flat 224, gabled 1.

*Cross-check:* D11 II-68=971; D02=971. All roof-tagged records are flat except one.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 16 storeys typical; 12–14 also built; 17 rare; 5 rare. 22-storey variants exist in OSM. _OSM: 16=68.4%, 12=22.7%, 22=3.5%, 14=3.0%; 17=3 records._ | source + OSM | S06 |
| Years | 1970–2000 (built to early 2000s). _OSM p10 1974, median 1980, p90 1989._ | source + OSM | S06 |
| Materials | 12-storey: expanded-clay concrete blocks. 14–16-storey: blocks + hinged three-layer facade panels. Facade panels changed from dark grey to light blue from the late 1970s. | source | S06 |
| Windows | **No series-specific window typology stated in the cited sources.** | unresolved | — |
| Balconies | Stepped balcony arrangement ('лесенки'), loggias in all flats and on stair landings; common evacuation balcony reached from the lift hall in later versions; some variants with 2 adjacent balconies. | source | S06 |
| Entrances / plan | One entrance (one-section) typical; 7 flats per floor (or 6/9 in variants); 1 passenger + 1 freight-passenger lift; refuse chute; non-smoke stair with exit to common balcony. | source | S06 |
| Roof | Flat roof (OSM roof:shape=flat 224 of 225 tagged). | OSM | — |
| Facade | Expanded-clay block or hinged three-layer panel; early dark-grey / brown, late light-blue panels; black external stair tower on late variants. | source | S06 |
| Other | Ceiling 2.48 m; origin traced to II-18 and I-209A; first block series above 14 storeys; few internal load-bearing walls. | source | S06 |

**Do not conflate:** 22-storey records II-68-01/22-83 (35) are a tall derivative noted in OSM; the encyclopedia infobox lists 5–17 storeys, so treat 22-storey as a separate question. II-68-03 is a separate modification with its own article; this profile covers the whole II-68 family.

**Caveats:** 22-storey (II-68-01/22-83) and 9-storey records are not explained by the main II-68 article; audit before assigning storey-based massing. Balcony statement derives from the encyclopedia and infobox.

### P-3 (П-3) — `P-3`

**Canonical:** P-3 · **D11 family key:** `П3` (related: `П3М`) · **Confidence:** high

**Aliases:** `П-3`, `П3`, `П3-1/16`, `П3-2/16`, `П3/16`, `П-3/17`, `П3М`, `П-3М`, `П3М-1/16`, `П3М-1/17`, `П3-1/16;П3-2/16`

**OSM snapshot (D10 scan):** 802 features · 3.64% of design:ref · 0.40% of all buildings. Levels: 17→363, 16→338, 14→44, 12→20, 23→14, 10→8, 15→5, 9→4. Years: p10 1977, median 1986, p90 2004 (min 1973, max 2016). Material tags: concrete 12. Roof tags: flat 113.

*Cross-check:* D10 prefix scan=802 (П3+П3М). Final D11 building-only: П3=615, П3М=205 (=820); D02: П3=592, П3М=205.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 16 storeys initially; 17 storeys from the mid-1980s without changing the structural scheme; predominantly 16–17; a few 12/14-storey forms observed. _OSM: 17=45.3%, 16=42.1%, 14=5.5%, 12=2.5%; 23-storey = 14 records (likely П3М high-rise variants, audit)._ | source + OSM | S05 |
| Years | Started early 1970s (experimental houses 1970–1972); base series to 1999; П-3М through 2015 (infobox). _OSM p10 1977, median 1986, p90 2004._ | source + OSM | S05 |
| Materials | Large-panel: 350 mm expanded-clay concrete external panels; 140/180 mm RC internal walls; 140 mm RC floor slabs; ceiling 2.64 m. | source | S05 |
| Windows | **No series-specific window typology found in the cited encyclopedia article. Do not invent a P-3 window module.** | unresolved | — |
| Balconies | Balconies in all 2–, 3– and 4-room flats except the first floor; large loggias are also a signature. | source | S05 |
| Entrances / plan | Isolated block-sections, from 2 sections; row section 4 flats per floor, corner section up to 8; 2 lifts per section (passenger + freight-passenger); refuse chute on every floor. | source | S05 |
| Roof | Flat roof with roll roofing. _OSM roof:shape=flat for all 113 tagged P-3 records._ | source + OSM | S05 |
| Facade | Large-panel; one of the first series to use both row and corner (поворотные) sections; spacious flats and kitchens. | source | S05 |
| Other | П-3М is a modernised series (late 1980s/early 1990s onward); 2 lifts per section. | source | S05 |

**Do not conflate:** П30 and П31 are different 12-storey series (П30 364 features, П31 etc.), NOT P-3. П-3М is a later modernised subfamily (D11 family П3М, 205 features); this profile includes it but D11 keeps it separate.

**Caveats:** P-3 and P-3M are merged only for this profile; D11 classifies them separately. 14–23-storey outliers are not explained by the base P-3 article; audit before use as P-3 form.

### II-14 — `II-14`

**Canonical:** II-14 · **D11 family key:** `II-14` · **Confidence:** high

**Aliases:** `И-14`, `II-14-31`, `II-14-32`, `II-14-33`, `II-14-34`, `II-14-35`

**OSM snapshot (D10 scan):** 782 features · 3.55% of design:ref · 0.39% of all buildings. Levels: 5→564, 4→101, 6→71, 9→32, 7→5, 8→4, 10→3, 3→2. Years: p10 1958, median 1959, p90 1961 (min 1952, max 1974). Material tags: brick 93, concrete 1, plaster 1. Roof tags: hipped 344, flat 29, gabled 15, mansard 1, gambrel 1.

*Cross-check:* D11 II-14=782; D02=782. All material-tagged records are brick.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 4–5 storeys typical; 6 rare. _OSM 5=72.1%, 4=12.9%, 6=9.1%, 9=4.1% (9-storey cluster needs audit)._ | source + OSM | S16 |
| Years | Built 1956–1964 across Moscow (mos.ru); late 1950s – early 1960s (Restate). _OSM p10 1958, median 1959, p90 1961._ | source + OSM | S20, S16 |
| Materials | Brick: external walls up to 61 cm, internal load-bearing walls 43 cm; RC floor slabs; gypsum-concrete partitions; grey or red brick, no cladding. | source | S16 |
| Windows | Characteristic four-leaf windows. | source | S16 |
| Balconies | Standard balconies in almost all flats except the ground floor. | source | S16 |
| Entrances / plan | Multi-section; 3 flats per landing; number of entrances varies (example: 6 entrances, 81 flats). | source | S16, S20 |
| Roof | Hipped roof dominates OSM (344 of 390 roof-tagged); flat 29, gabled 15. | OSM | — |
| Facade | Unclad grey or red brick; four-leaf windows; thick walls. | source | S16 |
| Other | No refuse chutes; no lifts in 5-storey houses (lifts in 6-storey); gas water heaters common; some walk-through rooms. | source | S16 |

**Do not conflate:** И-1414, И-1483, И-1477А are different individual projects (4–14 storeys, 1990s) and are NOT II-14. II-14 is not II-14-31 alone — that is one project variant.

**Caveats:** The 32 OSM 9-storey ‘II-14’ records are unexplained by sources and should be audited (possible mismatches with II-14-type codes). No Wikipedia article exists; relies on two secondary references + one municipal news snippet.

### I-209A (И-209А) — `I-209A`

**Canonical:** I-209A · **D11 family key:** `И-209А` · **Confidence:** high

**Aliases:** `И-209А`, `И-209A`, `I-209A`, `I-209А`, `И-209(А)`, `И-209`

**OSM snapshot (D10 scan):** 703 features · 3.19% of design:ref · 0.35% of all buildings. Levels: 14→695, 15→4, 12→3, 5→1. Years: p10 1970, median 1972, p90 1975 (min 1955, max 1979). Material tags: concrete 7, porcelain_stoneware 1. Roof tags: flat 174, gambrel 1.

*Cross-check:* D11 И-209А=519, И-209=184; D02 top_series 519 + 184 = 703. OSM И-209А alone: p10 1971, median 1973, p90 1976.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 14-storey block tower. _OSM: 14 storeys in 695 of 703 features (98.9%)._ | source + OSM | S04 |
| Years | Built in the 1970s–1980s. _OSM combined p10 1970, median 1972, p90 1975; И-209 first edition 1967–1971._ | source + OSM | S04 |
| Materials | External expanded-clay concrete blocks (usually M-75), internal concrete blocks 400 mm, 200 mm RC stiffness diaphragms at the ends. About 77% of Moscow houses were renovated with insulation + ventilated facade. | source | S04 |
| Windows | Three-room flats have windows facing three facades. | source | S04 |
| Balconies | Large loggias spanning the whole facade; balconies in all flats except some ground-floor flats (7–8 flats per floor). | source | S04 |
| Entrances / plan | Tower, 1 section (подъезд); 7–8 flats per floor; 2 passenger lifts; no freight lift; refuse chutes. | source | S04 |
| Roof | Flat roof (OSM roof:shape=flat 109 of 110 tagged). | OSM | — |
| Facade | Expanded-clay block wall, often insulated + ventilated facade after renovation; end walls carry RC diaphragms. | source | S04 |
| Other | Ceiling 2.50 m; poor thermal performance of the original block walls; around 77% renovated; developed from II-18/12. | source | S04 |

**Do not conflate:** И-209 (first edition, 184 features, 1967–1971) is an earlier revision of И-209А, kept as a separate D11 family; this profile includes it as part of the I-209A family. OSM cross-references such as 'С-222-02/17;222-09/17' contain '209' by coincidence and are NOT I-209A.

**Caveats:** 'И-209' and 'И-209А' are kept distinct by D11; this profile explicitly covers both. OSM roof:shape and material coverage is very sparse (about 16–25% for roof, <2% for material).

### P-44T (П-44Т) — `P-44T`

**Canonical:** P-44T · **D11 family key:** `П44Т` · **Confidence:** high

**Aliases:** `П-44Т`, `П44Т`, `П-44Т`, `P-44T`, `П44Т-1/17 тип 1`, `П44Т-1/17`, `П44Т-4/17`, `П44Т-1/25`

**OSM snapshot (D10 scan):** 562 features · 2.55% of design:ref · 0.28% of all buildings. Levels: 17→364, 14→118, 12→23, 16→14, 15→14, 25→11, 10→9, 24→3. Years: p10 2000, median 2004, p90 2011 (min 1998, max 2018). Material tags: brick 7. Roof tags: quadruple_saltbox 64, flat 42, mansard 13, saltbox 4.

*Cross-check:* D11 П44Т=577; D02=577. D10 strict prefix scan=562 (difference from multi-family/mixed components).

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 9–25 storeys; most common 14 and 17. _OSM: 17=64.8%, 14=21.0%, 12=4.1%; 25-storey 11 records._ | source + OSM | S19, S07 |
| Years | From 1997 to present (Novostroev); OSM 1998–2018, p10 2000, median 2004, p90 2011. | source + OSM | S19 |
| Materials | Three-layer RC facade panels up to 30 cm (concrete–polystyrene–concrete); internal RC panels 16/18 cm; large floor slabs 14 cm; facade finish 'под кирпич' in dark orange / light sand; lower floors and bay windows grey-white. | source | S19 |
| Windows | Bay windows (эркеры) and half-bay windows in 2- and 3-room flats; glazed loggias in all flats above the 2nd–3rd floor. | source | S19 |
| Balconies | Glazed loggias in every flat above the 2nd–3rd floor; bay windows in 2–3 room flats. | source | S19 |
| Entrances / plan | 1–8 sections, 4 flats per floor; 2 lifts (passenger 400 kg + freight-passenger 630 kg); 20–25-storey sections have 2 freight-passenger + 1 passenger lift; refuse chute; ceilings 2.70–2.75 m. | source | S19 |
| Roof | Flat-sloped or tiled pitched roof, brown or green (BRAAS, DSK-1); OSM roof:shape has 64 saltbox-like (quadruple_saltbox), 42 flat and 13 mansard records. _OSM roof tags are unusually varied for a panel series but the source does mention pitched tile roof options — audit before rendering._ | source + OSM | S19 |
| Facade | Facade 'под кирпич', dark orange/light sand; bay windows; lower floors grey-white; improved panel insulation. | source | S19 |
| Other | Late modification of P-44; improved insulation, water supply; ventilation box in hall; sections may mix P-44T / P-44K / P-44TM-25; about 600 houses in Moscow and 200 in Oblast (source). | source | S19, S07 |

**Do not conflate:** P-44 (П44) is a separate family. Do NOT collapse P-44T into P-44. П44К and П44ТМ/25 are separate related modifications; OSM mixed tokens like 'П44К-1/17;П44Т-1/17 тип 1' exist.

**Caveats:** D11 П44Т=577 vs D10 strict prefix=562: use D11 for exact family membership. Roof-form mix in OSM is unusual and needs field/photo validation before massing.

### KOPE (КОПЭ) — `KOPE`

**Canonical:** KOPE · **D11 family key:** `КОПЭ` · **Confidence:** high

**Aliases:** `КОПЭ`, `KOPE`, `КОПЭ-80`, `КОПЭ-85`, `КОПЭ-87`, `КОПЭ-2000`, `КОПЭ-М «Парус»`, `КОПЭ-Башня`, `КТЖС-1`, `КТЖС-2`, `КТЖС-5`, `КТЖС-9`

**OSM snapshot (D10 scan):** 475 features · 2.16% of design:ref · 0.24% of all buildings. Levels: 22→365, 18→52, 25→18, 16→8, 14→8, 17→5, 19→4, 20→4. Years: p10 1986, median 1999, p90 2009 (min 1982, max 2016). Material tags: concrete 4, concrate 2. Roof tags: flat 99.

*Cross-check:* D10 raw prefix scan=475. Final D11 building-only: КОПЭ=440, КОПЭ-М «Парус»=40, КОПЭ-Башня=7 (=487 memberships). D02 top_series: КОПЭ-85 293, КОПЭ-2000 73, КОПЭ-80 46 + named 40/17/7.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 12, 18, 22, 25 storeys (infobox); first Vrontsovo complex had 18–22 storeys; OSM 22-storey is the clear mode. _OSM: 22=76.8%, 18=10.9%, 25=3.8%, 16=1.7%._ | source + OSM | S09 |
| Years | 1981–2017 (first houses 1982, ул. Архитектора Власова; last at Ельнинская, 2017). _OSM p10 1986, median 1999, p90 2009._ | source + OSM | S09 |
| Materials | Hinged three-layer RC external panels 30 cm (concrete–insulation–concrete); internal RC panels 14/18/22 cm; gypsum-concrete partitions 8 cm; low inter-flat sound insulation. | source | S09 |
| Windows | KOPE-2000 used KBE plastic windows with double-glazed units (per source). | source | S09 |
| Balconies | 1980s generation: simple smooth facades without balconies; 1990s generation adds balconies and loggias; 2000s generation adds colour and narrower panel seams. | source | S09 |
| Entrances / plan | Multi-section; 3 lifts; 7 modifications; all rooms in flats are isolated; 1–5 room flats. | source | S09 |
| Roof | Flat roof (OSM roof:shape=flat for all 99 tagged KOPE records). | OSM | — |
| Facade | Three generations: smooth 1980s; balconies/loggias 1990s; coloured 2000s with narrow seams; blank ends and balconies unclad. | source | S09 |
| Other | Name = composite volume-planning elements; 7 modifications; first built 1982; replaced by PIK-1 after 2017. | source | S09 |

**Do not conflate:** КТЖС (компоновочные типовые жилые секции) tokens after ';' are section designations, not another series. КОПЭ-М «Парус» and КОПЭ-Башня are separate named families in D11's final map (40 + 7); D10 includes them in its raw КОПЭ prefix count. KOPE-85 etc. are generations, not separate families.

**Caveats:** D11 splits КОПЭ 440 / КОПЭ-М 40 / КОПЭ-Башня 7 while D10 raw prefix gives 475; reconcile before joins. OSM 'КТЖС' tokens are section codes, not series — never count them as KOPE houses.

### SM-6 (СМ-6) — `SM-6`

**Canonical:** SM-6 · **D11 family key:** `СМ-6` · **Confidence:** medium

**Aliases:** `СМ-6`, `SM-6`, `Серия 6`, `Серия 6 (Моспроект)`, `СМ-6 (Секции Моспроекта-6)`

**OSM snapshot (D10 scan):** 261 features · 1.19% of design:ref · 0.13% of all buildings. Levels: 8→191, 9→49, 7→12, 10→4, 6→3, 5→2. Years: p10 1957, median 1959, p90 1961 (min 1956, max 1968). Material tags: brick 29. Roof tags: hipped 78, flat 3, skillion 1.

*Cross-check:* D11 СМ-6=261; D02=261. Note OSM mode 8 storeys (73%) vs sources saying 'most often 9'.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 8–10 storeys (sources); Flatinfo says most often 9; OSM shows 8 storeys 73%, 9 storeys 19%. _Discrepancy between source text and OSM mode is unresolved; expose both._ | source + OSM | S13, S14 |
| Years | 1957–1963. _OSM p10 1957, median 1959, p90 1961._ | source + OSM | S13, S14, S22 |
| Materials | Brick: outer walls 50 cm, inner walls 40–50 cm; RC hollow-core slabs 22 cm; bare sand/beige brick, no cladding; some red-brick detailing. | source | S13, S14 |
| Windows | Bay windows (эркеры) exist in some buildings/apartments; Flatinfo places them from the 3rd floor. | source | S13, S14 |
| Balconies | Balconies in all flats from the 3rd (or 4th) floor; separate balconies. | source | S13, S14 |
| Entrances / plan | 3–8 entrances; 4 flats per floor (rare 3); 1 passenger lift 400 kg; refuse chute; ceilings 2.7–3.0 m. | source | S13, S14 |
| Roof | Four-hipped, sheet-metal roof; later 8-storey houses may have a flat roof. _OSM hipped 78, flat 3._ | source + OSM | S13, S14 |
| Facade | Bare brick, sand/beige, no cladding; some bay windows; ground floors often shops. | source | S13, S14 |
| Other | No 1-room flats per Flatinfo (2–4 room only); separated bathrooms with full 170 cm baths; no 1-room flats; architecturally closer to 'сталинка' than panel series. | source | S13, S14 |

**Do not conflate:** СМ-3 / Серия 3 is a related but different series. DomoFoto says the formally correct designation is 'Серия 6 (Моспроект)', while 'СМ-6' is the widely used informal name; both are retained as aliases.

**Caveats:** Formal naming conflict: 'СМ-6' vs 'Серия 6 (Моспроект)' (S15). Storey-mode conflict: OSM says 8, Flatinfo says 9. No municipal registry evidence.

### K-7 (К-7) — `K-7`

**Canonical:** K-7 · **D11 family key:** `К7` · **Confidence:** medium

**Aliases:** `К-7`, `K-7`, `К-7-3`, `К-7-2-4`, `К-7-3-3`, `К-7-2-4 (K-7-2-4)`

**OSM snapshot (D10 scan):** 14 features · 0.06% of design:ref · 0.01% of all buildings. Levels: 5→12, 16→1, 25→1. Years: p10 1963, median 1964.5, p90 2020 (min 1963, max 2021). Material tags: concrete 10. Roof tags: flat 1.

*Cross-check:* D10 classic K-7 = 12 five-storey records; D10 n=14 adds 2 modern outliers. **D11 rebuilt 17:14Z splits К7=12 classic (К-7-3 8, К-7-2-4 4) and К7/16=6 separate** (4 towers 1974–77 + the 2 modern outliers). Collision fixed — use `rec['family']`; never use К7/16 for K-7. D02 top-60 does not list K-7.

| Trait | Evidence | Basis | Sources |
|---|---|---|---|
| Storeys | 5 storeys (classic K-7). The separate K-7/16 tower is 16 storeys and unrelated. _OSM 5-storey 12 records (8 К-7-3 + 4 К-7-2-4); 2 modern outliers (16, 25) excluded from the classic profile._ | source + OSM | S12 |
| Years | 1958–1970 (built by DSK-1; last house in Tver 1970). _OSM classic 5-storey records 1963–1965. As of Aug 2012, 194 K-7 houses remained in Moscow (source)._ | source + OSM | S12 |
| Materials | Frame-panel: columns and rigels integrated into panels; outer walls slag expanded-clay concrete blocks 400 mm; inner concrete panels 270 mm; gypsum-concrete partitions 40 mm; RC slabs 220 mm; facade faced with white or red square unglazed ceramic tiles (~5 cm). | source | S12 |
| Windows | **No window typology documented in the cited article; blind end walls are a distinctive trait.** | unresolved | — |
| Balconies | Usually NO balconies (project variants with balconies existed, e.g. K-7-3-3 4-storey houses in Zelenograd). | source | S12 |
| Entrances / plan | Multi-section; 3 flats per floor; 1–3 room flats; no lifts; refuse chute only in some 3rd and 5th modifications; protruding corner columns/rigels at room corners. | source | S12 |
| Roof | **No Moscow roof form stated; regional K-7-2-4 houses have pitched roofs; OSM has only 1 roof:shape tag (flat). Needs validation.** | unresolved | S12 |
| Facade | White or red unglazed square tiles; blank end walls; protruding structural elements at corners. | source | S12 |
| Other | One of the first industrial series; being demolished since the 1990s — only 12 classic 5-storey OSM matches survive in this extract. | source | S12 |

**Do not conflate:** К-7/16 is an UNRELATED 16-storey tower series (name coincidence only; Wikipedia says so explicitly). OSM has 4 records ('К7/16', 16 storeys, 1974–1977). D11 rebuilt 17:14Z puts those 4 and the 2 modern outliers in separate family К7/16 (6) — use К7 (12) for classic K-7. OSM 'K-7' and 'K-7(индивидуальный проект)' at ул. Обручева (16 and 25 storeys, 2020–2021) are modern outliers, not classic K-7. К-7 is a 5-storey FRAME-panel series, not a 16-storey tower.

**Caveats:** Small n (12 classic 5-storey OSM records); counts are fragile and should not drive massing without audit. K-7/16 is explicitly unrelated — never join. Two modern outliers pollute the raw K-7 prefix; excluded.

## 6. Frequent families not yet profiled (next pass)

D11 canonical family aggregation over 22,015 design:ref features. These are **not** covered by the 13 profiles; D12 or a follow-up D10 pass should pick them up. Counts are family occurrences, not unique features.

| Family | Occurrences | Comment |
|---|---:|---|
| 1-510 | 969 |  |
| 1-410 | 928 |  |
| II-29 | 907 |  |
| 1605АМ | 451 |  |
| П30 | 364 |  |
| П46 | 334 |  |
| II-57 | 334 |  |
| П55 | 270 |  |
| Башня Вулыха | 253 | named tower; 303 raw tokens in the earlier scan |
| 1-447С | 250 |  |
| П43 | 233 |  |
| КТЖС-2 (section code, not a series) | 222 | section code of KOPE — not a separate series |
| П47 | 218 |  |
| П46М | 205 |  |
| II-28 | 188 |  |
| II-01 | 176 | short family code |
| 1Мг | 126 | short family code |
| II-67 | 100 |  |
| Мг-1 | 93 |  |
| СМ-3 | 86 |  |
| II-05 | 80 |  |
| Унифицированный каркас | 80 | named frame system, not a single series |

## 7. Reconciliation with D02 and D11

D02 `series_observations.json` landed mid-task and D11's alias map was read afterwards (rebuilt 17:14Z after D10 flagged the K-7/16 collision). Both report 22,015 design:ref building features. Differences below are alias/boundary choices, not errors in the PBF scan.

| Family | D10 n (this file) | D11 family counts | D02 top_series |
|---|---:|---|---|
| II-18 | 2512 | 2512 | 2512 |
| 1-515 | 2046 | 2046 | 1-515 1786 + I-515 265 |
| 1-511 | 1966 | 1966 | 1-511 1788 + I-511 179 |
| II-49 | 1319 | 1319 | 1319 |
| P-44 (П-44) | 1080 | П44 1013 + П44К 55 | П44 1013 (+П44К 55) |
| II-68 | 971 | 971 | 971 |
| P-3 (П-3) | 802 | П3 615 + П3М 205 | П3 592 + П3М 205 |
| II-14 | 782 | 782 | 782 |
| I-209A (И-209А) | 703 | И-209А 519 + И-209 184 | И-209А 519 + И-209 184 |
| P-44T (П-44Т) | 562 | 577 | 577 |
| KOPE (КОПЭ) | 475 | КОПЭ 440 + КОПЭ-М 40 + КОПЭ-Башня 7 | КОПЭ-85 293; КОПЭ-2000 73; КОПЭ-80 46; named 40/17/7 |
| SM-6 (СМ-6) | 261 | 261 | 261 |
| K-7 (К-7) | 14 | К7 12 + К7/16 6 (separate) | not in top 60 |

- **Merged aliases:** D10 includes Latin-I `I-511` (179) and `I-515` (265) following D11's resolver and Wikipedia spellings (`I-515/5`, `I-515/9ш`); D02 conservatively splits them.
- **Subfamilies:** D10 folds `И-209` → I-209A, `П3М` → P-3, `П44К` → P-44 for profile counts. D11 keeps them distinct. **Use D11 `parse_design_ref` for per-record classification.**
- **K-7 identity collision fixed (D11 rebuilt 17:14Z):** Classic K-7 = 12 five-storey records (8 К-7-3 + 4 К-7-2-4); D10 n=14 adds two modern outliers at ул. Обручева (16 and 25 storeys, 2020–21). D11 now puts the unrelated К7/16 (4 towers, 1974–77) + the 2 outliers in separate family `К7/16` (6); `К7`=12. D10 flagged the earlier 18-record collision; D11 added `review_flags[0].code=k7_identity_collision`. `К7/16` is **not** K-7.
- **KOPE:** final D11 building-only: `КОПЭ` 440, `КОПЭ-М «Парус»` 40, `КОПЭ-Башня` 7 (487 memberships); D10 raw prefix scan = 475 unique features. `КТЖС` tokens are section codes. Reconcile before joins.
- **D11 key contract (rebuilt 17:14Z):** use `parse_design_ref(...)["family"]` for per-record joins. Keys: `II-18`, `1-511`, `И-209А`, `П3`, `II-68`, `П44`, `II-14`, `1-515`, `II-49`, `СМ-6`, `П44Т`, `К7` (12), `КОПЭ`; separate related families `К7/16` (6), `П3М` (205), `П44К` (55), `И-209` (184), `КОПЭ-М «Парус»` (40), `КОПЭ-Башня` (7). D11's final building-only aggregate table is in JSON `d11_final_building_only_counts`.
- **What to use for what:** D10 `families[].osm.n_features` → approximate family frequency and profile coverage; D02 → raw tag facts and ambiguities; D11 → per-record canonical family/designator/storeys suffix. This file does not replace either.

## 8. Unresolved / audit queue

- 1-515 has two distinct storey forms (5 and 9). Split by building:levels or design:ref suffix before any massing or facade fallback.
- I-209 vs I-209A and P-3 vs P-3M and P-44 vs P-44K are merged in D10 family counts but kept separate by D11. Do not silently re-merge at join time.
- K-7/16 is unrelated to K-7: D11 rebuilt family `К7/16` = 6 (4 towers 1974–77 + 2 modern outliers 16/25 storeys, ул. Обручева, 2020–21). Classic `К7` = 12 five-storey records. D11 `review_flags[0].code=k7_identity_collision` records the fix.
- OSM anomalies needing D12 audit: II-14 9-storey cluster (32), II-68 22-storey variants (34), P-3 23-storey (14) and 12/14-storey, 1-515 10-storey (13) and start_date 2026, P-44T OSM roof:shape mix (64 quadruple_saltbox / 42 flat / 13 mansard) despite source mentioning pitched tile roofs, II-18 13–14-storey (7), 1-511 6–7-storey (76).
- building:material is tagged on <2% of most families; material statements come from series-level sources and must not be treated as per-building evidence.
- Window typology is documented only for SM-6 (bay windows), II-14 (four-leaf windows), P-44T (bay/half-bay windows), I-209A (triple-aspect 3-room flats), KOPE-2000 (KBE plastic windows); others are null/unresolved rather than invented.
- SM-6 storey mode conflicts: OSM 8 storeys 73% vs Flatinfo 'most often 9'. Keep both.
- Roof form is often only OSM-observed (flat in most panel families); no field photos were inspected. K-7 roof form unresolved.
- All sources are secondary/reference (Wikipedia, real-estate reference, one municipal snippet); no official housing-registry join. Confidence is not survey-grade.

## 9. Source register

All sources accessed 2026-12-22 (Europe/Moscow). Reference pages are cited for facts; no text or images were copied into assets. Wikipedia text is CC BY-SA 4.0; respect attribution if facts are reused.

| ID | Source | URL | Kind |
|---|---|---|---|
| S01 | II-18/9 — Википедия | https://ru.wikipedia.org/wiki/II-18/9 | encyclopedia |
| S02 | II-18/12 — Википедия | https://ru.wikipedia.org/wiki/II-18/12 | encyclopedia |
| S03 | 1-511 — Википедия | https://ru.wikipedia.org/wiki/1-511 | encyclopedia |
| S04 | И-209(А) — Википедия | https://ru.wikipedia.org/wiki/И-209(А) | encyclopedia |
| S05 | П-3 (серия домов) — Википедия | https://ru.wikipedia.org/wiki/П-3_(серия_домов) | encyclopedia |
| S06 | II-68 — Википедия | https://ru.wikipedia.org/wiki/II-68 | encyclopedia |
| S07 | П-44 — Википедия | https://ru.wikipedia.org/wiki/П-44 | encyclopedia |
| S08 | II-49 — Википедия | https://ru.wikipedia.org/wiki/II-49 | encyclopedia |
| S09 | КОПЭ — Википедия | https://ru.wikipedia.org/wiki/КОПЭ | encyclopedia |
| S10 | 1-515/5 — Википедия | https://ru.wikipedia.org/wiki/1-515/5 | encyclopedia |
| S11 | I-515/9ш — Википедия | https://ru.wikipedia.org/wiki/I-515/9ш | encyclopedia |
| S12 | К-7 (серия домов) — Википедия | https://ru.wikipedia.org/wiki/К-7_(серия_домов) | encyclopedia |
| S13 | Серия дома «СМ-6» — Flatinfo | https://flatinfo.ru/articles/2021/seriya_doma_sm_6 | reference |
| S14 | Серия дома СМ-3, СМ-6 — tipDoma.ru | http://tipdoma.ru/series_sm-3_sm-6.html | reference |
| S15 | Ошибочные названия московских серий домов — ДомоФото | https://domophoto.ru/page/87 | reference |
| S16 | Толстые стены, отсутствие лифта и риски старого фонда — стоит ли покупать II-14 — Restate.ru | https://www.restate.ru/material/pyatietazhki-ii14-pochemu-eti-doma-dorozhe-hrushhevok-na-vtorichke-moskvy-187892.html | reference |
| S17 | Дома серии II-18 — Novostroev.ru | https://novostroev.ru/other/doma-serii-ii-18/ | reference |
| S18 | Дома серии П-44 — Novostroev.ru | https://novostroev.ru/other/doma-serii-p-44/ | reference |
| S19 | Дома серии П-44Т — Novostroev.ru | https://novostroev.ru/other/doma-serii-p-44t/ | reference |
| S20 | Капитальный ремонт проведут в пятиэтажке на Перовской улице — mos.ru | https://www.mos.ru/news/item/89815073/ | municipal_news |
| S21 | В 2024 году в Москве отремонтируют 57 домов самой массовой позднесоветской типовой серии — mos.ru | https://www.mos.ru/news/item/144254073/ | municipal_news |
| S22 | СМ-6 — Википедия (значения) | https://ru.wikipedia.org/wiki/СМ-6 | encyclopedia |

Supplementary local evidence: `data/enrichment/series_observations.json` (D02, `sha256 29e28716…b78c`), `data/enrichment/series_alias_map.json` (D11 rebuilt 17:14Z, `sha256 a006079a…c5c6`), `docs/data/SERIES_ALIASES.md`, `tools/geo/enrich/series.py` (D11 parser 1.0.0), `data/raw/Moscow.osm.pbf` (`sha256 518ee6f0…d293c9`).

## 10. Files and verification

- `data/enrichment/series_catalogue.json` — machine-readable catalogue: 22 sources, 13 families, per-field basis/sources, reconciliation, unresolved queue.
- `docs/data/SERIES_CATALOGUE.md` — this file.
- Validation: JSON parses; total = 13,493; every family has canonical_name, aliases, osm.n_features, storeys/years/materials/windows/balconies/entrances/roof profile fields; JSON has no duplicate family ids.

_Authored by d10-series-catalogue, 2026-12-22. Graphics remain frozen until the Phase 0A gate passes._
