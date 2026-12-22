# ARCHITECTURE FEATURES V2 — Moscow building families

**D15 · Phase 0A data synthesis · draft for review**

| | |
|---|---|
| Task | `task-15` — d15-arch-features |
| Generated | 2026-12-22T14:00:16Z (17:00 MSK) |
| Companion machine file | `data/enrichment/architecture_features.json` (schema `bike-moscow.architecture-features/1`, 16 series profiles, 9 family profiles, 39 sources) |
| Scope | Series- and period-typical façade features: windows, balconies, entrances, panel seams, roof, materials, colour |
| Writes | ONLY this file and the JSON (no renderer, no visual code, no other repo files) |
| Status | **draft for review** — evidence gaps listed in §10; no photography inspected |

> **Separation rule.** Everything here is *series- or period-typical* or an aggregate OSM tag count. **No address-specific fact is asserted.** Address-specific facts remain in per-building OSM tags and require the D03/D18 join. Do not quote a sentence from this file as a fact about a particular house.

## 0. TL;DR for reviewers

- **16 series profiles** — II-18, 1-511, 1-515, II-49, II-68, P-44, II-29, II-14, 1-410, 1-510, P-3, I-209A, P-44T, KOPE, SM-6, K-7 — covering the ten families named in MASTER §6A and the section-4 families (P-44, P-44T, II-49, II-68, 1-515, 1-510, K-7, P-3, KOPE). P-44T is kept separate from P-44.
- **9 non-series families** — pre-1917 historic, constructivism, Stalinist neoclassicism, Seven Sisters, post-Soviet residential, commercial/office, industrial, civic/education, religious.
- **Design:ref ranking from the real PBF**: 23,225 occurrences, 1,232 distinct raw values. Top 10 families = **58.0%** of design:ref records, top 15 = **71.6%**. The remaining 21.4% stays in `other` (not guessed).
- **Biggest gaps remain**: no photograph or imagery inspection was done (all window typology except seven documented cases is `period_typical_inference`); D13/D14 outputs did not exist yet; counts are D15-only and not yet reconciled with D01–D03.
- **Current V1 gap** (from the 018 audit): one window sheet for every style, no ground floor, no balconies, flat empty roofs. V1 style buckets are coarse (soviet = 62.0% and bundles Khrushchevka + Brezhnevka + panel series), so no V1-style→series map is claimed here.

## 1. What this is, and what it is not

**Is:** a reviewable catalogue that tells a future generator what traits are defensible for which Moscow building family, with a source and a confidence class for every trait. It gives D18 a controlled vocabulary and tells D20 what may and may not be called evidence.

**Is not:** a per-building profile, a set of measurements, a visual specification, or an image-derived survey. It does not change the renderer. It does not assert that any particular address has the traits described.

## 2. Evidence base

### 2.1 Direct OSM scan (the only quantitative source)

One ad-hoc `pyosmium` pass over `data/raw/Moscow.osm.pbf` on 2026-12-22 (SHA-256 `518ee6f0…293c9`, 85,994,364 bytes): ways + relations carrying `building` or `building:part`; `building:part` counted separately; tag keys/values counted; `design:ref` cross-tabbed with levels, material, colour, roof; `design:ref` grouped into families with ordered regexes (П-44Т before П-44; К-7; КОПЭ; …). The scan script is **not committed** (write scope); §Appendix A is the reproduction recipe.

| Quantity | Count | Share of 230,032 building-tagged objects |
|---|---:|---:|
| Building objects (no `building:part`) | 199,562 | 86.7% |
| `building:part` objects | 30,470 | 13.2% |
| **All building-tagged objects (denominator)** | **230,032** | **100%** |
| Exported V1 tile buildings (`stats.json`) | 198,951 | — |
| `design:ref` occurrences (1,232 distinct values) | 23,225 | 10.1% |
| `building:levels` | 121,718 | 52.9% |
| `start_date` (30,698 with a 4-digit year) | 30,799 | 13.4% |
| `height` | 15,224 | 6.6% |
| `building:material` | 26,437 | 11.5% |
| `roof:shape` | 46,490 | 20.2% |
| `roof:material` | 26,270 | 11.4% |
| `building:colour` | 32,708 | 14.2% |
| `roof:colour` | 28,240 | 12.3% |
| `building:architecture` | 2,754 | 1.2% |

Note: D15 denominators here include `building:part` objects and count ways+relations directly, so they differ from the MASTER §6A prior hints and from V1 export counts. Reconciliation with D01–D03 is an open item (gap G3, §10).

Start-date periods among the 30,698 dated records: pre-1917 **675** (2.2%), 1918–1955 **1,004** (3.3%), 1956–1994 **21,772** (70.9%), 1995–2010 **3,787** (12.3%), 2011+ **3,460** (11.3%). `building:architecture` top values: stalinist_neoclassicism 1,242 · neoclassicism 676 · constructivism 433 · art_nouveau 142 · neo-gothic 39 · baroque 25 · brutalist 22 · postconstructivism 21. Full distributions are in the JSON (`osm_tag_distributions`).

**V1 context** (`data/processed/stats.json`): 1,404 tiles, 198,951 buildings, 3,085 measured height tags, 101,183 heights from levels, 94,683 fallback. V1 style buckets: historic 10,185 · stalin 918 · soviet 123,439 (62.0%) · modern 21,139 · industrial 32,671 · civic 9,670 · church 878 · glass 51. These buckets are **not** the series taxonomy and must not be mapped one-to-one.

### 2.2 Text references

12 novostroev.ru series pages were read in full (II-18, 1-511, 1-515/5, II-49, II-68, P-44, P-3, II-29, 1-510, K-7, P-44T, KOPE; the 1-410 page was unavailable). mos.ru news, two official PDFs, restate.ru, domophoto.ru, elib.bsut.by and pnp.ru were **snippet-only**. Wikipedia / Wikidata / Wikimedia Commons were used as pointers; the Commons category `Category:P-44 in Moscow` was fetched (HTTP 200, 23 subcategories) and is reference-only. Every source id, URL, licence note and review level is in the JSON `source_register` (39 rows).

### 2.3 What was NOT inspected

- **No photograph, street image, Street View, Mapillary, PastVu or Commons image was inspected.** `photography: NONE` in the JSON.
- No field visit; no address-level colour/balcony/window check.
- No join of these profiles to individual tile buildings (D03/D12/D18 job).
- No imagery was copied or downloaded into the repo; Commons/Wikipedia pages are cited only.

### 2.4 D13 / D14 cross-reference — PENDING

At authoring time (2026-12-22T14:00Z) `data/reference/` did not exist and neither did D13/D14 artifacts. Expected paths: `data/reference/wikimedia_refs.json`, `docs/data/WIKIMEDIA_REFERENCES.md`, `data/reference/imagery_refs.json`, `docs/data/STREET_IMAGERY_SOURCES.md`. **No record-level D13/D14 references are cited here.** D15 checked only `https://commons.wikimedia.org/wiki/Category:P-44_in_Moscow` directly (HTTP 200, 23 subcategories) as a reference-only pointer. Re-check when D13/D14 land and attach their record ids to the profiles (see §10).

## 3. Evidence labels

| Label | Meaning | How the generator may use it |
|---|---|---|
| `documented` | Explicit in a cited text source for this series. | Strongest available series-level evidence; still not an address fact. |
| `documented_partial` | Part of the trait is documented, the rest is period-typical. | Use the documented part; fall back for the rest. |
| `osm_pattern_only` | Only an OSM tag count supports it (no text, no photo). | Corroboration only; do not call measured. |
| `period_typical_inference` | Era/type expectation, **not verified** for this family in this pass. | Deterministic fallback only; label `inferred`. |
| `unknown` | No evidence. | Use deterministic fallback; never state as fact. |
| `address_specific` | Attached to one building. | **None asserted in this file.** |

Per-profile `trait_basis` maps each trait key to one of these labels. High-count documented facts are strongest for II-18, 1-511, 1-515, II-49, II-68, P-44, P-3, 1-510, P-44T and KOPE; II-14, SM-6, II-29 are condensed from one/two sources; **1-410 and I-209A are the weakest**.

## 4. Series ranking by `design:ref` (PBF, 2026-12-22)

| # | Family | `design:ref` | share | profile? |
|---:|---|---:|---:|---|
| 1 | II-18 | 2,695 | 11.6% | yes |
| 2 | 1-511 | 1,814 | 7.8% | yes |
| 3 | 1-515 | 1,794 | 7.7% | yes |
| 4 | II-49 | 1,346 | 5.8% | yes |
| 5 | II-68 | 1,123 | 4.8% | yes |
| 6 | P-44 | 1,112 | 4.8% | yes |
| 7 | II-29 | 979 | 4.2% | yes |
| 8 | II-14 | 884 | 3.8% | yes |
| 9 | 1-410 | 868 | 3.7% | yes |
| 10 | 1-510 | 858 | 3.7% | yes |
| 11 | П-3 | 826 | 3.6% | — |
| 12 | И-209А | 825 | 3.5% | — |
| 13 | P-44T | 573 | 2.5% | yes |
| 14 | КОПЭ | 480 | 2.1% | — |
| 15 | 1605АМ | 453 | 1.9% | — |
| 16 | Башня Вулыха | 303 | 1.3% | — |
| 17 | СМ-6 | 274 | 1.2% | — |
| 18 | 1-447 | 243 | 1.1% | — |
| 19 | П-43 | 235 | 1.0% | — |
| 20 | П-47 | 192 | 0.8% | — |
| 21 | II-01 | 187 | 0.8% | — |
| 22 | II-67 | 115 | 0.5% | — |
| 23 | II-04 | 45 | 0.2% | — |
| 24 | II-34 | 25 | 0.1% | — |
| 25 | К-7 | 16 | 0.1% | — |
| 26 | П-49 | 1 | 0.0% | — |

`other` = 4,959 occurrences (21.4%) not assigned to a named family. Unprofiled families with >100 occurrences: 1605АМ 453, Башня Вулыха 303, 1-447 243, П-43 235, П-47 192, II-01 187, II-67 115. They are listed here for ranking transparency, **not** described.

## 5. Series profiles

Each profile: rank · group · structure · confidence · years · documented storeys · ceiling · traits with `basis` in brackets · OSM observations (raw tag counts among the family's design:ref records) · sources · uninspected. Trait text is series-typical unless labelled otherwise; **not address-specific**.

### 5.1 II-18 — 2,695 design:ref (11.6%, rank 1)

*group* `brezhnevka_panel` · *structure* block · *confidence* **medium** · *years* Москва: 1958–1972; другие регионы: 1964–1975 (S-NOV-II18) · *storeys* 8/9/12 · *sections* 1 (sometimes 2; one 3-section house in Moscow) · *ceiling* 2.5 m

*Example raw design:refs:* `II-18-01/12`, `II-18-01/МИ вариант «Б»`, `II-18-11/МИ вариант «Б»`, `II-18-21/12`, `II-18-31/12`

- **Massing** [documented]: Predominantly single-section tower blocks ('башни') of 8/9/12 storeys; rare 2–3-section buildings. First 8-storey examples in Cheryomushki (1958).
- **Windows** [period_typical_inference]: Period-typical only: rows of rectangular punched windows with balcony doors on the balcony bays, aligned to the structural room grid. No window typology was found in the reviewed sources.
- **Balconies / loggias** [documented]: Balconies in every flat from the 3rd to the 12th floor (documented).
- **Entrances** [documented]: Usually one entrance per tower (1 section). 7 flats per landing (8 in some houses). Lift doors and garbage-chute hatches open onto inter-floor landings; no common fire-escape balcony.
- **Panel seams / wall** [documented]: Not a large-panel series: external walls are 40 cm expanded-clay concrete blocks; originally no facade cladding. Joints between blocks, not large-panel seams.
- **Roof** [documented]: Flat roof with roll (bitumen) covering.
- **Materials** [documented]: Expanded-clay concrete blocks 40 cm; hollow-core RC floor slabs 22 cm; brick variant II-18/12 МИК.
- **Colour** [documented]: Facades were not painted at construction; later renovation painted them blue, yellow, pink, etc. (documented; address-dependent).

*OSM observed* (n=2695 family records; raw mapper values): levels — 4 1, 5 1, 6 1, 8 65, 9 952, 10 12, 11 2, 12 1625; material — concrete 54, porcelain_stoneware 16, brick 7, plaster 5, orange 1; colour — white;brown 111, white;grey 65, white;red 43, white 34, beige 25; roof shape/material — flat 830, tar_paper 34, hipped 6, concrete 4, gabled 4.

*Sources:* S-NOV-II18, S-OSM-PBF. *Uninspected:* facade photographs; window typology; entrance/porch details; actual post-renovation colour by address.

### 5.2 1-511 — 1,814 design:ref (7.8%, rank 2)

*group* `khrushchevka_brick` · *structure* brick · *confidence* **medium** · *years* 1958–1969 (S-NOV-1511) · *storeys* 5/3 · *sections* 2+ · *ceiling* 2.72 m

*Example raw design:refs:* `1-511-4/М`, `1-511-3/М`, `1-511-4/М37`, `1-511-3/Ю`, `1-511-4/Ю`

- **Massing** [documented]: Brick 5-storey multi-section blocks (rare 3-storey variants); 2+ sections; 4 flats per landing.
- **Windows** [period_typical_inference]: Period-typical only: rectangular windows in a regular structural bay grid; no documented special window type in the reviewed source.
- **Balconies / loggias** [documented]: Balconies in all flats from the 2nd floor (documented).
- **Entrances** [documented]: Multi-section; 4 flats per landing; no lift; normally no garbage chute; no common fire-escape balcony; first floor residential. 2.72 m ceilings in early houses, 2.48 m in late ones.
- **Panel seams / wall** [documented]: Masonry; no large-panel seams. No facade cladding; brick is exposed.
- **Roof** [documented]: Early: hipped (four-slope) with slate or sheet iron. Later: flat with a slight gable fall and roll waterproofing.
- **Materials** [documented]: 7-slot or porous-hollow brick 38–40 cm (early silicate brick); hollow-core RC slabs 22 cm; gypsum-concrete partitions.
- **Colour** [documented]: Dark sand, grey, red; no cladding (documented).

*OSM observed* (n=1814 family records; raw mapper values): levels — 5 1728, 6 70, 7 3; material — brick 210; colour — beige;red 47, beige;brown 43, grey;brown 26, lightgrey;red 24, beige 17; roof shape/material — hipped 327, gabled 228, metal 84, flat 75, tar_paper 25.

*Sources:* S-NOV-1511, S-OSM-PBF. *Uninspected:* facade photographs; window typology; entrance/porch details.

### 5.3 1-515 — 1,794 design:ref (7.7%, rank 3)

*group* `khrushchevka_panel` · *structure* panel · *confidence* **medium** · *years* 1957–1973 Moscow (other regions 1959–1976); 9-storey variants were built later (S-NOV-1515) · *storeys* 5/9/12 · *sections* 4+ (typical 5-storey sections) · *ceiling* 2.48 m

*Example raw design:refs:* `1-515-4/М`, `1-515-04/9ЮЛ`, `1-515-4/М37`, `1-515-3/Ю37`, `1-515-5/М`

- **Massing** [documented]: Panel 5-storey blocks (1-515/5) are the mass variant; 9- and 12-storey variants of the same series also exist and dominate the OSM design:ref sample (9-storey: 675 records).
- **Windows** [documented_partial]: Distinguishing feature: two rows of windows on the END walls (documented). General window typology not described: period-typical rectangular windows.
- **Balconies / loggias** [documented]: Balconies in all flats from the 2nd floor; RC slab balconies with asbestos-cement screens (documented).
- **Entrances** [documented]: 4+ sections; 4 flats per landing; no lift, no garbage chute; stair flights are two-flight RC stairs without a common fire balcony.
- **Panel seams / wall** [documented]: Expanded-clay concrete wall panels 40 cm; vertical exterior joints filled with expanded-clay concrete. Some facades clad with small ceramic tiles; most unclad, plastered and painted during renovation.
- **Roof** [osm_pattern_only]: Roof form is not stated in the reviewed text; OSM has gabled 328 and flat 192 for this family. Drainage is external, discharged at plinth level (documented).
- **Materials** [documented]: Expanded-clay concrete panels 40 cm (М150); hollow-core RC floor slabs 22 cm; gypsum-concrete partitions; ceramic tile cladding on part of the stock.
- **Colour** [documented]: Small ceramic tile cladding on some; after renovation plastered and painted in arbitrary colours (documented). OSM colours: beige, white, white;red.

*OSM observed* (n=1794 family records; raw mapper values): levels — 4 1, 5 1099, 6 5, 9 675, 10 13, 22 1; material — concrete 26, plaster 7, porcelain_stoneware 2; colour — beige 20, white 19, white;red 16, beige;red 12, white;brown 12; roof shape/material — gabled 328, flat 192, tar_paper 16, concrete 4, hipped 4.

*Sources:* S-NOV-1515, S-OSM-PBF. *Uninspected:* facade photographs; end-wall window pairing; entrance doors; which storey variants carry the 9-storey facade treatment.

### 5.4 II-49 — 1,346 design:ref (5.8%, rank 4)

*group* `brezhnevka_panel` · *structure* panel · *confidence* **medium-high** · *years* 1965–1985 (S-NOV-II49) · *storeys* 9/12 · *sections* 2+ · *ceiling* 2.64 m

*Example raw design:refs:* `II-49-04/Ю вариант «Д»`, `II-49-06/Ю вариант «Д»`, `II-49-08/Ю вариант «Д»`, `II-49-06/Ю вариант «П»`

- **Massing** [documented]: Multi-section 9-storey panel blocks (a few 12-storey); 4 flats per landing; first floor often non-residential/infrastructure.
- **Windows** [period_typical_inference]: Period-typical only: regular punched windows in a panel grid. Not described in the reviewed source.
- **Balconies / loggias** [documented]: Loggias in all flats except one-room flats (documented).
- **Entrances** [documented]: One passenger lift (400 kg) per section; garbage chute; 4 flats per landing; two-flight RC stairs; no entrance vestibules (there is a documented lack of тамбуры).
- **Panel seams / wall** [documented]: Three-layer expanded-clay concrete wall panels 30 cm with foam or fibreboard insulation. Facade finish: small-sized glazed/ceramic tiles (yellow, pink, light blue, light green) on part of the stock; other houses unclad. This series pioneered factory-applied facade tiling.
- **Roof** [documented]: Flat roof, internal drainage discharging at plinth level; technical attic in some modifications.
- **Materials** [documented]: Three-layer expanded-clay concrete panels 30 cm; internal RC panels; 14 cm RC floor slabs; gypsum-concrete partitions 8 cm; ceramic/glazed small tiles.
- **Colour** [documented]: Tile colours documented: yellow, pink, light blue, light green; others unclad. OSM: beige;grey, white;green, beige.

*OSM observed* (n=1346 family records; raw mapper values): levels — 2 1, 5 3, 8 1, 9 1299, 10 10, 12 30, 13 1, 16 1; material — concrete 29, plaster 6, brick 1; colour — beige;grey 23, white;green 19, beige 18, beige;brown 17, beige;green 12; roof shape/material — flat 288, tar_paper 2, hipped 1.

*Sources:* S-NOV-II49, S-OSM-PBF. *Uninspected:* facade photographs; window typology; entrance door details; share of tiled vs unclad houses.

### 5.5 II-68 — 1,123 design:ref (4.8%, rank 5)

*group* `brezhnevka_panel` · *structure* block-panel · *confidence* **medium-high** · *years* 14-storey: 1970–1980; 16/17-storey: through the late 1990s (S-NOV-II68) · *storeys* 16/12/14/17 · *sections* 1 (односекционные башни; some multi-section) · *ceiling* 2.48 m

*Example raw design:refs:* `II-68-01/16Ю-2/78`, `II-68-01/16Ю`, `II-68-03/12Ю`, `II-68-02/16М`, `II-68-02/12К`

- **Massing** [documented]: Single-section tower blocks of 16 storeys (also 12, 14, 17); 7–9 flats per floor; stepped balcony variants are called 'дома-лесенки'.
- **Windows** [period_typical_inference]: Period-typical only: rectangular punched windows; loggia/balcony glazing varies by address (not inspected).
- **Balconies / loggias** [documented]: Balconies in almost all flats (documented); stepped balconies on some variants; spacious fire-safety loggias; escape route via a common balcony.
- **Entrances** [documented]: One entrance; 7–9 flats per landing; two lifts (passenger + freight-passenger); warm smoke-free stairs opening onto a common fire balcony; garbage chute; basement and attic technical floors.
- **Panel seams / wall** [documented]: 12-storey version: large expanded-clay concrete blocks 400 mm. 14 storeys and above: hinged three-layer expanded-clay concrete wall panels. Late 1970s hinged panels were produced light blue.
- **Roof** [documented]: Flat roof with rolled covering and internal drainage.
- **Materials** [documented]: Expanded-clay concrete blocks 400 mm / hinged three-layer panels; RC slabs; ceiling 2.48 m.
- **Colour** [documented]: Grey series; late-1970s hinged panels light blue (documented). OSM: grey, lightgrey, lightgrey;white, grey;beige.

*OSM observed* (n=1123 family records; raw mapper values): levels — 4 1, 8 2, 9 12, 10 5, 12 238, 14 32, 16 785, 17 3; material — concrete 12, plastic 3, brick 2, plastic_sheeting 1, concrate 1; colour — grey 38, lightgrey 19, lightgrey;white 16, grey;beige 15, grey;white 12; roof shape/material — flat 235, tar_paper 12, concrete 4, gabled 1.

*Sources:* S-NOV-II68, S-OSM-PBF. *Uninspected:* facade photographs; window typology; which variants have stepped balconies; actual colour by address.

### 5.6 P-44 — 1,112 design:ref (4.8%, rank 6)

*group* `brezhnevka_panel` · *structure* panel · *confidence* **medium-high** · *years* 1979–2001 (S-NOV-P44); series designed by MNIITEP · *storeys* 17/16/14 · *sections* 2+ (sections arranged in П or Г shapes) · *ceiling* 2.64 m

*Example raw design:refs:* `П44-1/17 тип 1`, `П44-1/16 тип 1`, `П44-1/17 тип 1;П44-4/17 тип 2`, `П-44`, `П44-1/17 тип 1;П44-4/17 тип 3`

- **Massing** [documented]: Multi-section 17-storey panel houses (also 14/16), sections arranged in П or Г shapes; technical floor and warm attic above the top residential floor.
- **Windows** [period_typical_inference]: Period-typical only: regular rectangular windows in a panel grid; loggia and balcony bays. No window typology was described in the reviewed source.
- **Balconies / loggias** [documented]: One balcony/loggia per flat except the first floor; early houses used metal balcony railings, later ones RC parapets; some earliest houses had an extra row of balconies on 3-room flats.
- **Entrances** [documented]: Entrance hall with a concierge place; passenger + freight lifts; smoke exhaust from corridors; garbage chute on every floor; 2.64 m ceilings.
- **Panel seams / wall** [documented]: Three-layer exterior wall panels with lock joints (30 cm RC); facade clad with ceramic tiles. No cladding described on balconies; panel seams are the dominant facade grid.
- **Roof** [documented]: Flat exploitable roof with internal drainage, above a technical floor and warm attic.
- **Materials** [documented]: Three-layer RC exterior panels 30 cm with lock joint; gypsum-concrete partitions 16–18 cm; ceramic tile cladding.
- **Colour** [documented]: Initial tile scheme white + blue; from 1987 white + brown (documented). OSM: white;beige 97, white;blue 29, white;brown 23.

*OSM observed* (n=1112 family records; raw mapper values): levels — 8 2, 10 18, 11 1, 12 10, 13 2, 14 90, 15 7, 16 142; material — concrete 8, tiles 1; colour — white;beige 97, white;blue 29, white;brown 23, beige 10, lightgrey;beige 8; roof shape/material — flat 219, tar_paper 10, quadruple_saltbox 7, mansard 2, concrete 2.

*Sources:* S-NOV-P44, S-MOS-P44-NEWS, S-OSM-PBF. *Uninspected:* facade photographs; window typology; which addresses use the early white+blue scheme; balcony glazing share.

### 5.7 II-29 — 979 design:ref (4.2%, rank 7)

*group* `soviet_brick_midrise` · *structure* brick · *confidence* **medium** · *years* not captured in the reviewed excerpt (S-NOV-II29); opening date not verified · *storeys* 9/8/10 · *sections* mostly single-section; multi-entrance variants exist · *ceiling* —

*Example raw design:refs:* `II-29-41/37`

- **Massing** [documented]: 9-storey brick houses (8–10 storeys in OSM), most often single-section towers, also multi-entrance variants.
- **Windows** [period_typical_inference]: Period-typical only: rectangular windows; not described in the reviewed source.
- **Balconies / loggias** [documented]: Balconies present (documented); built-in wardrobes and storage rooms in flats.
- **Entrances** [documented]: Garbage chute on inter-floor landings; no freight or freight-passenger lift; no common fire-escape balcony; two-flight RC stairs; technical basement only (no attic).
- **Panel seams / wall** [documented]: Brick masonry 51 cm external walls; no facade cladding, brick left exposed.
- **Roof** [documented]: Flat ventilated roof; no attic floor.
- **Materials** [documented]: Brick 51 cm (external and internal load-bearing); hollow-core RC floor slabs 22 cm; gypsum-concrete partitions 8/16 cm.
- **Colour** [documented]: Unclad brick (documented). OSM: orange, lightgrey;brown, and other brick tones.

*OSM observed* (n=979 family records; raw mapper values): levels — 5 11, 6 3, 7 7, 8 172, 9 744, 10 32, 11 3, 12 1; material — brick 108; colour — orange 41, beige;red 23, beige;lightgrey 21, lightgrey;brown 21, beige 20; roof shape/material — flat 274, hipped 27, tar_paper 19, metal 6, gabled 5.

*Sources:* S-NOV-II29, S-OSM-PBF. *Uninspected:* facade photographs; window typology; construction years.

### 5.8 II-14 — 884 design:ref (3.8%, rank 8)

*group* `khrushchevka_brick` · *structure* brick · *confidence* **medium** · *years* Project II-14-33 approved 18.12.1957 (S-DOMOPHOTO); 5-storey brick blocks of the late 1950s–1960s · *storeys* 5/4/6 · *sections* multi-section · *ceiling* 2.7 m

*Example raw design:refs:* `II-14`, `II-14-33`, `II-14-31`, `II-14-32`

- **Massing** [documented]: Brick 4–5-storey blocks (rarely 6-storey); II-14-33: 5 storeys, 60 flats, 2.7 m floor height.
- **Windows** [documented]: Characteristic four-leaf (четырёхстворчатые) windows (documented via S-RESTATE).
- **Balconies / loggias** [documented]: Standard balconies (documented).
- **Entrances** [period_typical_inference]: 5-storey blocks without lifts (implied by the typology; the reviewed sources do not detail the porch).
- **Panel seams / wall** [documented]: Brick masonry; no panel seams. Facades without cladding.
- **Roof** [osm_pattern_only]: Hipped roofs predominate in OSM (350 of the family's roof:shape values); no text description of the roof in the reviewed excerpts.
- **Materials** [documented]: Brick; 2.7 m floor height; RC floor slabs.
- **Colour** [documented]: Strict grey or red brick facades (documented).

*OSM observed* (n=884 family records; raw mapper values): levels — 3 2, 4 112, 5 593, 6 72, 7 5, 8 5, 9 34, 10 3; material — brick 98, concrete 1, plaster 1; colour — beige 27, lightgrey;brown 18, grey;brown 17, lightgrey;red 16, beige;red 9; roof shape/material — hipped 350, metal 84, flat 30, tar_paper 18, gabled 15.

*Sources:* S-RESTATE-II14, S-DOMOPHOTO-II14-33, S-OSM-PBF. *Uninspected:* facade photographs; entrance porch details; roof typology by variant.

### 5.9 1-410 — 868 design:ref (3.7%, rank 9)

*group* `khrushchevka_brick` · *structure* brick · *confidence* **low** · *years* no dedicated text source reviewed (series page not available at fetch); years not verified · *storeys* 5/4/3 · *sections* — · *ceiling* —

*Example raw design:refs:* `1-410`, `1-410-9`, `1-410-10`, `1-410 (общежития);Тип IV`

- **Massing** [osm_pattern_only]: Brick 5-storey blocks (4–6 storeys in OSM), typical early Khrushchevka massing; also dormitory variants (design:ref notes 'общежития').
- **Windows** [period_typical_inference]: Period-typical only: rectangular windows; not documented in this pass.
- **Balconies / loggias** [unknown]: Not documented in this pass; period-typical: balconies from the 2nd floor.
- **Entrances** [unknown]: Not documented in this pass.
- **Panel seams / wall** [osm_pattern_only]: Brick masonry; no panel seams (OSM building:material: brick 86).
- **Roof** [osm_pattern_only]: OSM dominant: hipped 434, metal 117 (roof:shape/roof:material mixed); no text confirmation.
- **Materials** [osm_pattern_only]: Brick; OSM building:material brick 86.
- **Colour** [osm_pattern_only]: OSM: red 17, lightgrey;red 14, beige 14; no text confirmation.

*OSM observed* (n=868 family records; raw mapper values): levels — 3 30, 4 64, 5 741, 6 19, 7 1, 8 4; material — brick 86, plaster 8, cement_block 2, white;orange 1; colour — red 17, lightgrey;red 14, beige 14, beige;red 13, lightgrey;grey 12; roof shape/material — hipped 434, metal 117, flat 5, gabled 4, tar_paper 3.

*Sources:* S-OSM-PBF. *Uninspected:* facade photographs; window typology; balconies; entrances; text source.

### 5.10 1-510 — 858 design:ref (3.7%, rank 10)

*group* `khrushchevka_panel` · *structure* block · *confidence* **medium-high** · *years* 1957–1968 (S-NOV-1510) · *storeys* 5/4 · *sections* 2+ (рядные and торцевые sections) · *ceiling* 2.48 m

*Example raw design:refs:* `1-510-4/М23`, `1-510-3/М23`, `1-510-4/М`, `1-510-3/М`, `1-510-4/Ю23`

- **Massing** [documented]: Block-built multi-section 5-storey houses (a few 4-storey); 2+ sections; first floor residential.
- **Windows** [period_typical_inference]: Period-typical only: regular rectangular windows. The distinct feature is not the window shape but the balconies on the end walls.
- **Balconies / loggias** [documented]: Balconies in all flats from the 2nd floor; DISTINCTIVE: balconies on the end walls in two rows (documented).
- **Entrances** [documented]: Multi-section; no lift, no garbage chute; 2+ sections; first floor residential; no common fire-escape balcony; all services in the technical basement.
- **Panel seams / wall** [documented]: Block-built: slag-expanded-clay concrete wall blocks 40 cm; joints between blocks filled with mineral wool (documented as a weak point); no facade cladding.
- **Roof** [documented]: Early: four-slope with asbestos-cement sheets; later: gabled with roll waterproofing. OSM: gabled 204, hipped 66.
- **Materials** [documented]: Slag-expanded-clay concrete blocks 40 cm; concrete internal panels 27 cm; gypsum-concrete partitions 8 cm; hollow-core RC slabs 22 cm.
- **Colour** [documented]: Facades unclad, painted white or other light shades (documented). OSM shows white and light-grey as most common.

*OSM observed* (n=858 family records; raw mapper values): levels — 4 1, 5 840, 6 16, 7 1; material — concrete 37, plaster 1; colour — #FFFFFF 28, #A3A8AC 19, white;brown 14, white;grey 8, beige;brown 7; roof shape/material — gabled 204, hipped 66, tar_paper 35, flat 7.

*Sources:* S-NOV-1510, S-OSM-PBF. *Uninspected:* facade photographs; window typology; end-wall balcony arrangement.

### 5.11 П-3 — 826 design:ref (3.6%, rank —)

*group* `brezhnevka_panel` · *structure* panel · *confidence* **medium-high** · *years* 1975–1998 (S-NOV-P3); mos.ru gives 1976–1994 for the stock under renovation (S-MOS-P3-NEWS) · *storeys* 16/17 · *sections* 2+ (рядовые 4 flats/floor; угловые 8 flats/floor) · *ceiling* 2.64 m

*Example raw design:refs:* `П3-2/16`, `П3-1/16;П3-2/16`

- **Massing** [documented]: Late-Brezhnev panel blocks of 16 or 17 storeys; typical sections 4 flats per floor, corner sections 8; first floor may be residential or occupied by infrastructure.
- **Windows** [period_typical_inference]: Period-typical only: wide window bays; large glazed loggias on the main facade are typical; 1-room flats have no balconies.
- **Balconies / loggias** [documented]: Balconies in all 2-, 3- and 4-room flats, none in 1-room flats; RC slab 22 cm on exterior expanded-clay concrete panels; metal blind-screen railing.
- **Entrances** [documented]: 2+ sections; 4 flats per landing (row sections) or 8 (corner sections); passenger 400 kg + freight lift; garbage chute on each floor; sanitary cabins; 2.64 m ceilings.
- **Panel seams / wall** [documented]: Three-layer exterior wall panels; internal RC panels 14/18 cm; RC floor slabs 14 cm; typical panel-joint facade.
- **Roof** [documented]: Flat roof with internal drainage.
- **Materials** [documented]: Three-layer exterior wall panels on expanded-clay concrete; RC slabs; gypsum-concrete partitions 8 cm; metal balcony railings.
- **Colour** [documented]: Colour is arbitrary per house (documented); OSM: white;orange 28, white;beige 16, white;red 13, white;grey 12.

*OSM observed* (n=826 family records; raw mapper values): levels — 9 4, 10 8, 12 20, 13 2, 14 44, 15 5, 16 349, 17 372; material — concrete 14; colour — white;orange 28, white;beige 16, white;red 13, white;grey 12, white;pink 11; roof shape/material — flat 113, tar_paper 8.

*Sources:* S-NOV-P3, S-MOS-P3-NEWS, S-OSM-PBF. *Uninspected:* facade photographs; window typology; how arbitrary colours map to addresses.

### 5.12 И-209А — 825 design:ref (3.5%, rank —)

*group* `brezhnevka_panel` · *structure* block-tower · *confidence* **low** · *years* not established in this pass; 14-storey block tower by MNIITEP (S-MOS-COLOR-ALBUM snippet) · *storeys* 14 · *sections* 1 · *ceiling* 2.64 m

*Example raw design:refs:* `И-209А`, `И-209`

- **Massing** [documented]: Single-section 14-storey block tower; one section; 2.64 m ceilings; described by mos.ru colour album as a block tower series by MNIITEP that develops the ideas of the 12-storey II-18.
- **Windows** [period_typical_inference]: Period-typical only: punched rectangular windows; no description in the reviewed material.
- **Balconies / loggias** [unknown]: Not documented in the reviewed material.
- **Entrances** [documented]: One section/entrance; 14 storeys; 2.64 m ceilings (documented). Other entrance details not reviewed.
- **Panel seams / wall** [documented]: Block tower (блочная серия) — block joints; no large-panel seam description reviewed.
- **Roof** [osm_pattern_only]: OSM roof:shape: flat 176, tar_paper 25 — flat rolled roof; no text confirmation.
- **Materials** [osm_pattern_only]: OSM: concrete 7; block construction per description.
- **Colour** [osm_pattern_only]: OSM: grey;brown 21, grey 19, lightgrey 15, brown;white 14; no text colour scheme reviewed.

*OSM observed* (n=825 family records; raw mapper values): levels — 5 1, 12 3, 14 787, 15 4; material — concrete 7, porcelain_stoneware 1; colour — grey;brown 21, grey 19, lightgrey 15, brown;white 14, lightgrey;white 14; roof shape/material — flat 176, tar_paper 25, gambrel 1.

*Sources:* S-MOS-COLOR-ALBUM, S-OSM-PBF. *Uninspected:* facade photographs; window typology; balconies; construction years; colour by address.

### 5.13 П-44Т — 573 design:ref (2.5%, rank 13)

*group* `late_soviet_panel` · *structure* panel · *confidence* **medium-high** · *years* 1997–2019 (S-WIKI-P44T); S-NOV-P44T: from 1997 to present · *storeys* 17/14/12 · *sections* 1–8 · *ceiling* —

*Example raw design:refs:* `П44Т-1/17 тип 1`, `П44Т-1/17 тип 1;П44Т-4/17 тип 2`, `П44Т`, `П44Т-1/17 тип 1;П44Т-4/17 тип 3`

- **Massing** [documented]: Panel sections of 12–17 storeys (OSM 17: 369, 14: 118); 1–8 sections; some flats on mansard floors; a distinct later evolution of P-44 — DO NOT merge with P-44.
- **Windows** [documented]: Bay windows (эркеры) and semi-bay windows (полуэркеры) are a documented distinguishing feature of P-44T vs P-44.
- **Balconies / loggias** [documented]: Glazed loggias (documented distinguishing feature vs P-44); bay windows; glazing is part of the series character.
- **Entrances** [documented_partial]: 1–8 sections; other entrance details not captured. The series has modern fire-safety and alert systems.
- **Panel seams / wall** [documented]: Panel joints; source notes that shrinkage can cause cracks and joint depressurisation, so sealing quality varies; panels are smoother than earlier series; facade finish imitates brick.
- **Roof** [unknown]: Not documented in the reviewed source; OSM roof values are mixed (quadruple_saltbox 64, flat 42, mansard 13) and should be treated as tag noise until reviewed. Mansard flats exist in some houses.
- **Materials** [documented]: Panel; facade finish 'под кирпич' (brick-like); better panel thermal insulation; partition pitch up to 4.2 m.
- **Colour** [documented]: Facade finish in dark orange or light sand; lower floors, bay windows and semi-bay windows in grey-white (documented); OSM: orange;white;grey 55, orange;white 39.

*OSM observed* (n=573 family records; raw mapper values): levels — 10 9, 11 1, 12 23, 13 2, 14 118, 15 15, 16 14, 17 369; material — brick 7; colour — orange;white;grey 55, orange;white 39, orange;grey 10, #f4a460 8, white;orange 7; roof shape/material — quadruple_saltbox 64, flat 42, mansard 13, saltbox 4.

*Sources:* S-NOV-P44T, S-WIKI-P44T, S-OSM-PBF. *Uninspected:* facade photographs; true roof forms (OSM is inconsistent); entrance details; which addresses carry bay windows.

### 5.14 КОПЭ — 480 design:ref (2.1%, rank —)

*group* `late_soviet_panel` · *structure* panel · *confidence* **medium** · *years* from 1981 (S-NOV-KOPE); KOPE-2000 modifications continue later — end year not verified · *storeys* 22/18/25/16 · *sections* modular vertical block sections; variable storeys · *ceiling* —

*Example raw design:refs:* `КОПЭ-85;КТЖС-2;КТЖС-5`, `КОПЭ-85;КТЖС-1`

- **Massing** [documented]: Composite panel towers up to 22 storeys (OSM: 22: 366, 18: 52, 25: 20, 16: 9); variable storey configurations; KOPE-80/85/87 had continuous facades without projections; later KOPE-Bashnya, KOPE-2000, KOPE-Parus have more complex facades and variable storeys.
- **Windows** [documented_partial]: Late variants (KOPE-Parus, KOPE-Bashnya) have bay windows and stained-glass/loggia glazing; earlier KOPE-80/85/87 facades are plain. Not documented per variant in detail.
- **Balconies / loggias** [documented]: After 1985 every flat has a balcony or loggia (documented); transition balconies absent in KOPE-80/85/87; late variants have two loggia types (round and rectangular), mostly glazed (KOPE-M-Parus).
- **Entrances** [documented_partial]: Built-in premises on the first floor in later projects; underground parking in newer versions; entrance details not reviewed.
- **Panel seams / wall** [documented]: Large-panel; early KOPE-80/85/87 facades continuous without projections; later facades more complex; KOPE-M-Parus uses marble-like tile; KOPE-2000 used unusual colour schemes.
- **Roof** [osm_pattern_only]: OSM: flat 99, tar_paper 1; no text description.
- **Materials** [documented]: Large panels; KOPE-M-Parus marble-like facade tile; glazed loggia glazing; some variants with bay windows.
- **Colour** [documented_partial]: Early KOPE no colour description in the reviewed source; KOPE-2000 used unusual colour variations (documented); OSM: white;brown 67, white;beige 20, brown 11.

*OSM observed* (n=480 family records; raw mapper values): levels — 12 2, 13 1, 14 8, 16 9, 17 5, 18 52, 19 4, 20 5; material — concrete 4, concrate 2; colour — white;brown 67, white;beige 20, brown 11, white;beige;orange;pink 7, yellow;white 6; roof shape/material — flat 99, tar_paper 1.

*Sources:* S-NOV-KOPE, S-OSM-PBF. *Uninspected:* facade photographs; variant-level facade differences; construction years; roof.

### 5.15 СМ-6 — 274 design:ref (1.2%, rank —)

*group* `soviet_brick_midrise` · *structure* brick · *confidence* **medium** · *years* SM-6 blocks existed by 1960 (Leninsky 57, 1960, S-MOS-SM6-NEWS); full range not verified · *storeys* 8/9 · *sections* multi-section; П-shaped plans · *ceiling* —

*Example raw design:refs:* `СМ-6`

- **Massing** [documented]: Brick 8-storey multi-section blocks (7–10 storeys in OSM); П-shaped plans enclose a courtyard on three sides (documented example: Leninsky Prospekt 57, 1960).
- **Windows** [documented]: Some buildings of the series have bay windows (эркеры) (documented, S-BSUT-SM6).
- **Balconies / loggias** [unknown]: Not documented in this pass; period-typical: balconies from the 2nd floor.
- **Entrances** [unknown]: Not documented in this pass.
- **Panel seams / wall** [documented]: Brick masonry; unclad outer brick walls (documented); no panel seams.
- **Roof** [documented]: Hipped roof with sheet-iron covering (documented); OSM: hipped 78, metal 14.
- **Materials** [documented]: Brick, unclad; OSM building:material brick 29.
- **Colour** [documented]: Dark sand; sometimes sand with red (documented). OSM: beige, beige;grey, beige;lightgrey.

*OSM observed* (n=274 family records; raw mapper values): levels — 5 2, 6 3, 7 12, 8 199, 9 51, 10 5; material — brick 29; colour — beige 11, beige;grey 7, beige;lightgrey 6, beige;brown 6, beige;white 6; roof shape/material — hipped 78, metal 14, flat 3, tar_paper 1, skillion 1.

*Sources:* S-MOS-SM6-NEWS, S-BSUT-SM6, S-OSM-PBF. *Uninspected:* facade photographs; balconies; entrances; how many SM-6 blocks have bay windows.

### 5.16 К-7 — 16 design:ref (0.1%, rank —)

*group* `khrushchevka_panel` · *structure* frame-panel · *confidence* **medium** · *years* first mass Soviet panel series; exact years not captured in the reviewed excerpt (S-NOV-K7) · *storeys* 5/4 · *sections* multi-section · *ceiling* —

*Example raw design:refs:* `К-7-3`

- **Massing** [documented]: First mass Soviet panel series: 5-storey multi-section blocks (some 4-storey); 3 flats per section/landing; frame-panel ('К' = каркасный); four-section block assembled in ~12 working days.
- **Windows** [documented_partial]: Period-typical only: regular window grid; END walls are blind (documented).
- **Balconies / loggias** [documented]: No balconies by design (documented), except the rare K-7-3-3 modification in Zelenograd.
- **Entrances** [documented]: No lifts; garbage chute only in some 3rd-modification and all 5th-modification houses; first floor mostly residential (sometimes infrastructure in Lefortovo / Khoroshyovo-Mnyovniki); 3 flats per section per floor.
- **Panel seams / wall** [documented]: Frame-panel: hinged concrete wall panels with foam-glass insulation, total 16 cm (S-PNP-K7 snippet); facade clad small tiles white/light grey/red, some stone chips or mosaic, some unclad.
- **Roof** [unknown]: Not documented in the reviewed source; OSM roof:shape flat on the few tagged K-7 (1 record).
- **Materials** [documented]: Hinged concrete facade panels; foam-glass insulation; RC frame panels; small ceramic tile cladding.
- **Colour** [documented]: Small tiles white, light grey or red; some stone chips/mosaic; some unclad (documented).

*OSM observed* (n=16 family records; raw mapper values): levels — 5 12, 16 4; material — concrete 10; colour — none; roof shape/material — flat 1.

*Sources:* S-NOV-K7, S-PNP-K7, S-WIKI-K7, S-OSM-PBF. *Uninspected:* facade photographs; window typology; roof typology; exact construction years.

## 6. Non-series families

These are **period/functional families**, used when a building has no series match or to guide a fallback. They are weaker than the series profiles: nearly all traits are `period_typical_inference` and **none is photo-verified**.

### 6.1 Pre-revolutionary Moscow (pre-1917) — confidence low

*Scope:* period family. *Sources:* S-OSM-PBF.
*Caution:* MASTER §6A: do not infer pre-1917 architecture solely from a 3 km centre radius. V1 classify_style does exactly that and should not be treated as evidence. Only start_date / building:architecture / heritage tags can classify.

- **Massing** [period_typical_inference]: Period-typical: 2–5-storey street-wall perimeter blocks, mixed residential/commercial with ground-floor shops, courtyards and outbuildings.
- **Windows** [period_typical_inference]: Period-typical: tall rectangular, often arched windows with stucco surrounds, keystones and pediments; Art Nouveau bay windows (эркеры); large ground-floor shop windows. NOT photo-verified.
- **Balconies / loggias** [period_typical_inference]: Period-typical: wrought-iron or stone balconies, balustrades, bay windows.
- **Entrances** [period_typical_inference]: Period-typical: grand front staircases, portal archways, courtyard archways (проездные арки).
- **Panel seams / wall** [period_typical_inference]: Brick masonry with stucco/plaster; no panel seams.
- **Roof** [period_typical_inference]: Period-typical: pitched/hipped sheet-metal roofs, dormers, occasionally turrets; prominent crowning cornice.
- **Materials** [period_typical_inference]: Period-typical: brick + stucco; limestone/granite plinths; terracotta; sheet metal.
- **Colour** [period_typical_inference]: Period-typical: ochre, cream, pale yellow, terracotta, white stucco; red brick; green/patina roofs.

*OSM indicators:* `{"start_date_pre_1917":675,"architecture_tags":[["stalinist_neoclassicism",1242],["neoclassicism",676],["constructivism",433],["art_nouveau",142],["neo-gothic",39],["baroque",25],["brutalist",22],["postconstructivism",21],["classicism",19],["contemporary",17],["empire",15],["constructivism;rationalism",13],["eclectic",13],["pseudo-russian",11],["modern",9],["kitch",6],["modernism",5],["pseudo-gothic",4],["russian_gothic",4],["art_deco",4]],"caveat":"building:architecture tags mix periods and cover only 1.2% of buildings; start_date pre-1917 covers only dated records (675 of 30,698 dated)."}`

*Uninspected:* any facade photograph; building:architecture sub-styles; reconstruction-era changes.

### 6.2 Constructivism (1920s–early 1930s) — confidence low

*Scope:* period family. *Sources:* S-MOS-CONSTRUCTIVISM, S-WIKI-CONSTRUCTIVISM, S-OSM-PBF.

- **Massing** [documented_partial]: Period-typical: 3–7-storey asymmetric volumes, glazed stair towers, roof terraces; strict geometric forms and functional planning; rejection of ornament. (S-MOS-CONSTRUCTIVISM)
- **Windows** [documented_partial]: Documented on a 1928 Zemlyanoy Val building: windows set in vertical niches; round window openings at the inner corner; ribbon/corner glazing is period-typical.
- **Balconies / loggias** [period_typical_inference]: Period-typical: cantilevered slab balconies and roof terraces; simple railings.
- **Entrances** [period_typical_inference]: Period-typical: functional entrances, often via a glazed stair tower.
- **Panel seams / wall** [period_typical_inference]: Concrete/brick/plaster; no ornament; horizontal ribbon or strip window bands; no panel seams documented.
- **Roof** [period_typical_inference]: Period-typical: flat roofs, roof terraces, exposed parapets.
- **Materials** [period_typical_inference]: Period-typical: concrete, brick, plaster, glass, metal.
- **Colour** [period_typical_inference]: Period-typical: grey, white, ochre; minimal decoration.

*OSM indicators:* `{"building_architecture_constructivism":433,"constructivism_rationalism":13,"postconstructivism":21,"levels_constructivism":{"3":25,"4":56,"5":173,"6":92,"7":26}}`

*Uninspected:* any facade photograph; address-level style confirmation.

### 6.3 Stalinist neoclassicism / Empire (1930s–1950s) — confidence medium

*Scope:* period family. *Sources:* S-MOS-SMOLENSKAYA-PDF, S-WIKI-STALIN, S-OSM-PBF.

- **Massing** [period_typical_inference]: Period-typical: 5–8-storey symmetrical street-defining blocks, often with a central risalit/apse or tower; monumental, hierarchical composition.
- **Windows** [documented_partial]: Documented decor (Smolenskaya embankment restoration): profiled inter-floor and crowning cornices, friezes with Empire-style reliefs, pilasters, sculptural decor, window-pier relief compositions; tall rectangular/arched windows with decorative surrounds. Open balconies with balustrades.
- **Balconies / loggias** [documented_partial]: Documented: open balconies, balustrades, sculptural decor; some corner balconies.
- **Entrances** [period_typical_inference]: Period-typical: grand central portal, arches, grand lobby/staircase; often through a courtyard arch.
- **Panel seams / wall** [period_typical_inference]: Brick masonry + plaster; no panel seams; rustication and stucco relief.
- **Roof** [period_typical_inference]: Period-typical: hipped/attic roofs, strong crowning cornice; some with spires (Seven Sisters — separate family).
- **Materials** [period_typical_inference]: Brick, stucco/plaster, granite plinth, metal, bronze; sculptural relief.
- **Colour** [period_typical_inference]: Period-typical: ochre, cream, light grey, terracotta, white; red-brick variants.

*OSM indicators:* `{"building_architecture_stalinist_neoclassicism":1242,"neoclassicism":676,"empire":15,"classicism":19,"levels_stalinist_neoclassicism":{"4":110,"5":251,"6":113,"7":173,"8":181}}`

*Uninspected:* any facade photograph; which OSM-tagged buildings are true Stalinist era.

### 6.4 Seven Sisters high-rises (1949–1953) — confidence medium

*Scope:* landmark family. *Sources:* S-WIKI-SEVEN-SISTERS, S-MOS-SEVEN-SISTERS.

- **Massing** [documented_partial]: Seven tiered high-rises built 1949–1953: central tower + stepped side wings + spire; ceremonial symmetric composition (S-WIKI-SEVEN-SISTERS; S-MOS-SEVEN-SISTERS).
- **Windows** [period_typical_inference]: Period-typical: tall windows in vertical bays; monumental neoclassical decoration and bas-reliefs; ground-level arcades.
- **Balconies / loggias** [period_typical_inference]: Period-typical: balustraded balconies and terraces on side wings.
- **Entrances** [period_typical_inference]: Period-typical: grand portals facing a central axis.
- **Panel seams / wall** [period_typical_inference]: Masonry/stucco; no panel seams.
- **Roof** [documented_partial]: Documented: spires above the central tower; tiered roofline.
- **Materials** [period_typical_inference]: Brick/stucco, granite, bronze, metal spire.
- **Colour** [period_typical_inference]: Period-typical: pale ochre/cream/white with darker roof and spire accents.

*OSM indicators:* `{"note":"Seven buildings; not isolated by OSM building:architecture tags in this pass. Context only — landmark models are outside D15's files."}`

*Uninspected:* any landmark geometry; per-building differences.

### 6.5 Post-Soviet / modern residential (1990s–2020s) — confidence low

*Scope:* period family. *Sources:* S-OSM-PBF.
*Caution:* No dedicated modern-residential text source reviewed in this pass; treat as period-typical only. Do not assign from coarse imagery.

- **Massing** [period_typical_inference]: Period-typical: 10–25-storey towers and plates, often in residential complexes with landscaped courtyards; podium retail; variable storeys.
- **Windows** [period_typical_inference]: Period-typical: large glazed openings, floor-to-ceiling windows on newer complexes, bay windows and glazed loggias.
- **Balconies / loggias** [period_typical_inference]: Period-typical: glazed balconies/loggias; continuous glazed French balconies on some.
- **Entrances** [period_typical_inference]: Period-typical: glazed entrance vestibules, concierge, underground parking access.
- **Panel seams / wall** [period_typical_inference]: Period-typical: ventilated facades (porcelain stoneware/metal cassettes), curtain-wall glazing, monolithic concrete; coloured accent panels.
- **Roof** [period_typical_inference]: Period-typical: flat roofs with parapets and rooftop plant; some stepped/crown tops.
- **Materials** [period_typical_inference]: Period-typical: porcelain stoneware, metal panels, glass, concrete, brick; OSM material tags show porcelain_stoneware and metal_plates growth.
- **Colour** [period_typical_inference]: Period-typical: bright accent panels, white/grey bases, terracotta/brown and orange accents.

*OSM indicators:* `{"dated_1995_2010":3787,"dated_2011_plus":3460,"architecture_contemporary":17,"building_material_porcelain_stoneware":1143,"building_material_glass":612,"building_material_metal_plates":1320}`

*Uninspected:* any facade photograph; developer/style classification.

### 6.6 Commercial, retail and office buildings — confidence low

*Scope:* functional family. *Sources:* S-OSM-PBF.
*Caution:* Moscow City towers and GUM etc. are handled by landmark models; this family is a generic context description only. No source inspection this pass.

- **Massing** [period_typical_inference]: Mixed: glass business towers (Moscow City cluster), mid-rise office blocks, shopping centres, and historic arcades (e.g. GUM) with long two-level galleries; podium + tower composition for modern complexes.
- **Windows** [period_typical_inference]: Modern: curtain-wall/glass façade grids and shopfront glazing at street level. Historic: large arched shop windows and arcade openings.
- **Balconies / loggias** [period_typical_inference]: Usually none; terraces/rooftop terraces on some modern offices.
- **Entrances** [period_typical_inference]: Period-typical: large glazed lobbies, multiple entrances, loading/service zones; ground-floor shopfronts/awnings/signage bands.
- **Panel seams / wall** [period_typical_inference]: Modern: curtain wall mullion grid, metal/stone cladding, glass. Historic: masonry.
- **Roof** [period_typical_inference]: Period-typical: flat roofs with plant rooms; rooftop signage; historic pitched roofs replaced by flat in many cases.
- **Materials** [period_typical_inference]: Glass, aluminium/metal plates, granite/stone plinth, concrete, brick (historic).
- **Colour** [period_typical_inference]: Period-typical: glass blue-grey/green, dark metal mullions, stone/beige plinth; bright retail signage.

*OSM indicators:* `{"building_office":5008,"building_retail":4993,"building_commercial":3422,"shop":1945,"office":677,"office_government":234,"building_material_glass":612,"v1_style_glass_buildings":51}`

*Uninspected:* facade photographs; Moscow City tower-by-tower detail; signage standards.

### 6.7 Industrial and warehouse buildings — confidence low

*Scope:* functional family. *Sources:* S-OSM-PBF.

- **Massing** [period_typical_inference]: Period-typical: long low sheds and multi-bay factory blocks; sawtooth or high-bay volumes; chimneys and silos on some sites.
- **Windows** [period_typical_inference]: Period-typical: large multi-pane industrial windows, often in bands or grids; sparse small windows on warehouses.
- **Balconies / loggias** [period_typical_inference]: None.
- **Entrances** [period_typical_inference]: Period-typical: large industrial doors, loading docks, rail sidings.
- **Panel seams / wall** [period_typical_inference]: Period-typical: brick masonry or precast concrete panels; corrugated metal cladding on newer sheds.
- **Roof** [period_typical_inference]: Period-typical: sawtooth, skillion, gabled or flat industrial roofs; roof lanterns.
- **Materials** [period_typical_inference]: Period-typical: red brick, concrete, corrugated metal, metal plates.
- **Colour** [period_typical_inference]: Period-typical: red/brown brick, grey concrete, zinc/grey metal roofs.

*OSM indicators:* `{"building_industrial":7344,"building_warehouse":926,"building_garages":7253,"building_garage":1222,"building_shed":379,"roof_shape_skillion":3548}`

*Uninspected:* any facade photograph.

### 6.8 Civic, education and healthcare buildings — confidence low

*Scope:* functional family. *Sources:* S-OSM-PBF.

- **Massing** [period_typical_inference]: Period-typical: 2–4-storey symmetrical school/kindergarten/hospital blocks, often with a central entrance and courtyard wings; some Stalinist monumental civic buildings.
- **Windows** [period_typical_inference]: Period-typical: large regular classroom windows in repetitive bays; tall windows and pilasters on Stalinist civic buildings.
- **Balconies / loggias** [period_typical_inference]: Usually none; occasional balconies on administration wings.
- **Entrances** [period_typical_inference]: Period-typical: central entrance, sometimes a portico or porch; separate service entrance.
- **Panel seams / wall** [period_typical_inference]: Brick/plaster, concrete panel or brick; stucco on Stalinist examples.
- **Roof** [period_typical_inference]: Period-typical: flat or low hipped roofs, parapets.
- **Materials** [period_typical_inference]: Brick, plaster, concrete, glass; concrete/stone plinths.
- **Colour** [period_typical_inference]: Period-typical: white/cream/ochre, light brick; bright accent panels on modern schools.

*OSM indicators:* `{"building_school":2158,"building_kindergarten":2180,"building_hospital":1071,"building_university":805,"building_public":767,"v1_style_civic_buildings":9670}`

*Uninspected:* any facade photograph.

### 6.9 Religious architecture — confidence low

*Scope:* functional family. *Sources:* S-OSM-PBF.

- **Massing** [period_typical_inference]: Period-typical: church volumes with one or more onion domes; bell towers; refectory and chapel extensions.
- **Windows** [period_typical_inference]: Period-typical: narrow tall arched windows; drum windows under the domes.
- **Balconies / loggias** [period_typical_inference]: None typical.
- **Entrances** [period_typical_inference]: Period-typical: arched portals on the west side; raised porch.
- **Panel seams / wall** [period_typical_inference]: Brick/plaster masonry; no panel seams.
- **Roof** [period_typical_inference]: Documented tags: dome 205 and onion 145 roof:shape records; crosses above domes.
- **Materials** [period_typical_inference]: Brick, whitewashed plaster, stone, gold/green copper roofs.
- **Colour** [period_typical_inference]: Period-typical: white walls, green/blue/gold domes, red-brick variants.

*OSM indicators:* `{"building_church":552,"amenity_place_of_worship":733,"roof_shape_dome":205,"roof_shape_onion":145,"v1_style_church_buildings":878}`

*Uninspected:* any facade photograph; landmark church models are out of scope.

## 7. Feature vocabulary for D18 / generator

Descriptive controlled terms (`feature_vocabulary` in JSON). No dimensions or frequency are implied. Suggested generator fields: `series_id`, `series_group`, `structure_class`, `facade_generator_key`, `era_class` — plus per-attribute provenance.

- **windows**: rectangular_punched, ribbon_window, arched_window, four_leaf_window, bay_window, semi_bay_window, round_oculus, vertical_window_niche, glazed_loggia, shopfront_glazing, dormer_window
- **balconies**: none, cantilevered_slab_balcony, loggia, french_balcony, stepped_balcony, bay_window, glazed_balcony, balcony_balustrade, solid_parapet, metal_blind_screen
- **entrances**: single_section_tower, multi_section_block, inter_floor_landing, lift_group, garbage_chute, concierge, common_fire_balcony, courtyard_arch, grand_portal, ground_floor_shopfront
- **panel_seams**: large_panel_joint, block_joint, brick_masonry, plastered_facade, tile_cladding, metal_panel_cladding, unclad_brick, sealant_joint, frame_panel
- **roof**: flat_rolled, flat_internal_drain, flat_external_drain, hipped_roof, gabled_roof, pitched_metal, mansard, sawtooth, spire, onion_dome, parapet, technical_attic, roof_terrace
- **materials**: brick, plaster, concrete, expanded_clay_concrete, metal, metal_plates, porcelain_stoneware, glass, wood, cement_block, limestone, granite, ceramic_tile, asbestos_cement

Colour names (OSM top): white, beige, grey, yellow, lightgrey, red, orange, green, brown, pink, blue, lightgreen, lightyellow. OSM colour values include hex codes (#ec8859, #FFFFFF, #A3A8AC) and multi-colour strings separated by ';' (e.g. white;blue, white;brown). These are mapper shorthand, not a measured facade colour; a schema must normalise and mark source=OSM and confidence=reported.

Do not treat derived dimensions (bay spacing, window sizes, storey pitch) as measured. Only documented ceiling heights exist: 2.48 m (1-515, 1-510, II-68), 2.50 m (II-18), 2.64 m (II-49, P-3, P-44, I-209A), 2.70 m (II-14-33), 2.72/2.48 m (1-511 early/late).

## 8. Address-specific facts — separation rule

- **Inspected addresses: none.**
- Address-specific fields exist only as per-building OSM tags in V1: `design:ref`, `building:levels`, `height`, `building:material`, `building:colour`, `roof:shape`, `roof:colour`, `building:architecture`, `start_date`.
- V1 `design:ref` coverage is 10.1% of building-tagged objects (23,225), so ~90% of buildings have no series assignment and must use deterministic fallbacks.
- Rule for the generator: per-building OSM tags win; these profiles fill gaps only and must be recorded as **inferred**, never measured. Never overwrite stronger evidence with these traits.
- No join to tile buildings was performed by D15 — counts by district and the number of buildings that would receive a series label are D03/D12/D18 work.

## 9. What the V1 baseline lacks (why this synthesis exists)

`docs/agent-reports/018-building-audit.md` (read in full) found: one facade window sheet for every style; window rows top-aligned; **no ground-floor band, no balconies, no entrances**; flat empty roofs with no parapet; palette near-monotone; V1 style buckets coarse. This synthesis supplies the family-level feature distinctions needed to address that after the Phase 0A gate — it does **not** implement them.

## 10. Gaps, blockers, next steps

| ID | Severity | Gap | Owner |
|---|---|---|---|
| G1 | blocker_for_full_review | No photography/vision inspection was possible in this pass: all window typology (except documented four-leaf / bay / round), many balcony and entrance details are period-typical inference. | D15b / vision-capable reviewer / D13-D14 imagery |
| G2 | pending | D13 and D14 outputs absent at authoring time; no record-level Wikimedia/imagery references could be cited. | D13, D14 |
| G3 | medium | Counts are D15 ad hoc and not reconciled with D01/D02/D03 (prior hints differ: design:ref 22,015 vs 23,225; start_date 30,592 vs 30,799; building:architecture 2,703 vs 2,754; building:colour 27,832 vs 32,708; roof:shape 37,921 vs 46,490). D15 counted ways+relations incl. building:part; denominators differ. | D01, D02, D03, D15 |
| G4 | medium | 1-410 has no text source reviewed (novostroev page unavailable; returned placeholder); II-14, CM-6, P-44T, KOPE partly snippet-only; years missing for I-209A, K-7, II-29, 1-410. | D15b |
| G5 | medium | OSM tag values are mapper-reported and noisy: e.g. P-44T roof values quadruple_saltbox/flat/mansard conflict with its known flat-roof massing; building:architecture only 1.2% coverage; colour hex strings and multi-value strings. | D18 schema |
| G6 | medium | The 21.4% 'other' design:ref bucket includes 1,600+ occurrences and unprofiled families (1605АМ 453, Башня Вулыха 303, 1-447 243, П-43 235, П-47 192, II-01 187, II-67 115, etc.). Only 16 profiles delivered. | D15b / D10 |
| G7 | low | V1 style buckets (historic/stalin/soviet/modern/industrial/civic/church/glass) are coarse and not consistent with this catalogue: V1 'soviet' 62% bundles Khrushchevka, Brezhnevka and panel types. No automatic mapping from V1 style code to series profile is asserted here. | D18 |
| G8 | low | No derived dimensions (bay spacing, window dimensions, storey pitch) were validated; only documented ceiling heights exist (2.48, 2.50, 2.64, 2.72, 2.7 m). Do not hardcode derived numbers without marking them derived. | Phase 1 generator |

**Next:** attach D13/D14 record ids; vision review of 2–3 references per top-10 series; D18 fields with per-attribute provenance; D15b profiles remaining >100 families; a join audit (share of 198,951 buildings getting a series label).

## 11. Review checklist (for D20 / lead)

- [ ] Open source_register ids used by a claim; confirm the source URL and the sentence (full-text ids vs snippet-only ids are labelled).
- [ ] Confirm no trait marked documented is missing from its profile's sources; confirm no address-specific assertion leaked into traits.
- [ ] Spot-check 20 random design:ref values from data/raw/Moscow.osm.pbf against the family regex classification in Appendix A; count mismatches.
- [ ] Re-run the count scan (Appendix A) and compare: 230,032 / 199,562 / 30,470 / 23,225 / 1,232. Reconcile any delta with D01/D03 before the gate.
- [ ] Re-check D13/D14 artifacts and attach record-level reference ids; sample 2–3 references per series for vision review.
- [ ] Treat all period_typical_inference and osm_pattern_only traits as non-factual until photo-reviewed; the generator may use them only as deterministic fallback labelled inferred.
- [ ] Confirm no V1 style→series mapping is implied: coverage_counts.v1_style_buckets is context only.
- [ ] Confirm no imagery was copied and no source licence is claimed integrated: this is reference-only synthesis (D19 owns the licence register).

## 12. Sources (see JSON `source_register` for full rows)

| id | what | review | url |
|---|---|---|---|
| S-OSM-PBF | OpenStreetMap Moscow extract (PBF) | data_scan | `data/raw/Moscow.osm.pbf` |
| S-OSM-STATS | V1 world pipeline stats | data_scan | `data/processed/stats.json` |
| S-OSM-WIKI-DESIGNREF | OSM Wiki RU:Key:design:ref | linked_by_master_not_refetched | <https://wiki.openstreetmap.org/wiki/RU:Key:design:ref> |
| S-NOV-II18 | Дома серии II-18 | full_text_read | <https://novostroev.ru/other/doma-serii-ii-18/> |
| S-NOV-1511 | Дома серии 1-511 | full_text_read | <https://novostroev.ru/other/doma-serii-1-511/> |
| S-NOV-1515 | Дома серии 1-515/5 | full_text_read | <https://novostroev.ru/other/doma-serii-1-515-5/> |
| S-NOV-II49 | Дома серии II-49 | full_text_read | <https://novostroev.ru/other/doma-serii-ii-49/> |
| S-NOV-II68 | Дома серии II-68 | full_text_read | <https://novostroev.ru/other/doma-serii-ii-68/> |
| S-NOV-P44 | Дома серии П-44 | full_text_read | <https://novostroev.ru/other/doma-serii-p-44/> |
| S-NOV-P3 | Дома серии П-3 | full_text_read | <https://novostroev.ru/other/doma-serii-p-3/> |
| S-NOV-II29 | Дома серии II-29 | full_text_read | <https://novostroev.ru/other/doma-serii-ii-29/> |
| S-NOV-1510 | Дома серии 1-510 | full_text_read | <https://novostroev.ru/other/doma-serii-1-510/> |
| S-NOV-K7 | Дома серии К-7 | full_text_read | <https://novostroev.ru/other/doma-serii-k-7/> |
| S-NOV-P44T | Дома серии П-44Т | full_text_read | <https://novostroev.ru/other/doma-serii-p-44t/> |
| S-NOV-KOPE | Дома серии КОПЭ | full_text_read | <https://novostroev.ru/other/doma-serii-kope/> |
| S-RESTATE-II14 | Толстые стены, отсутствие лифта и риски старого фонда — стоит ли покупать II-14 | snippet_only | <https://www.restate.ru/material/pyatietazhki-ii14-pochemu-eti-doma-dorozhe-hrushhevok-na-vtorichke-moskvy-187892.html> |
| S-DOMOPHOTO-II14-33 | Серия II-14, проект II-14-33 | snippet_only | <https://domophoto.ru/projects/5834/> |
| S-BSUT-SM6 | Типология жилых строений (PDF, elib.bsut.by) | snippet_only | <http://elib.bsut.by:80/bitstream/handle/123456789/672/karamyshev_tip_jil_str-%D0%BA%D0%BE%D0%BD%D0%B2%D0%B5%D1%80%D1%82%D0%B8%D1%80%D0%BE%D0%B2%D0%B0%D0%BD.pdf?sequence=1&isAllowed=y> |
| S-MOS-SM6-NEWS | В 2025 году в столице капитально отремонтируют 13 домов с внутренними дворами | snippet_only | <https://www.mos.ru/news/item/154874073/> |
| S-MOS-P44-NEWS | В 2024 году в Москве отремонтируют 57 домов самой массовой позднесоветской типовой серии | snippet_only | <https://www.mos.ru/news/item/144254073/> |
| S-MOS-P3-NEWS | В Москве капитально отремонтируют 47 домов позднесоветской серии | snippet_only | <https://www.mos.ru/news/item/144143073/> |
| S-MOS-CONSTRUCTIVISM | В столице завершают капремонт двух уникальных зданий в стиле конструктивизма | snippet_only | <https://www.mos.ru/news/item/177010073/> |
| S-MOS-SMOLENSKAYA-PDF | Проект реставрации, Смоленская набережная 53–57 (PDF) | snippet_only | <https://www.mos.ru/upload/documents/files/1931/GIKESmolenskayanab53004.pdf> |
| S-MOS-COLOR-ALBUM | Актуализация Альбома колористики МКА (PDF) | snippet_only | <https://www.mos.ru/upload/documents/files/5717/Aktualizatsiya_Alboma_koloristiki_MKA_itog.pdf> |
| S-MOS-SEVEN-SISTERS | «Семь сестер»: как строились сталинские высотки и как их реставрируют 70 лет спустя | snippet_only | <https://www.mos.ru/news/item/147840073/> |
| S-WIKI-KHRUSHCHEVKA | Хрущёвка — Википедия | page_fetched_not_sentence_extracted | <https://ru.wikipedia.org/wiki/Хрущёвка> |
| S-WIKI-BREZHNEVKA | Брежневка — Википедия | page_fetched_not_sentence_extracted | <https://ru.wikipedia.org/wiki/Брежневка> |
| S-WIKI-STALIN | Сталинская архитектура — Википедия | page_fetched_not_sentence_extracted | <https://ru.wikipedia.org/wiki/Сталинская_архитектура> |
| S-WIKI-CONSTRUCTIVISM | Конструктивистские здания Москвы — Википедия | search_result | <https://ru.wikipedia.org/wiki/Конструктивистские_здания_Москвы> |
| S-WIKI-SEVEN-SISTERS | Сталинские высотки — Википедия | search_result | <https://ru.wikipedia.org/wiki/Сталинские_высотки> |
| S-WIKI-P44T | П-44Т — Википедия | search_result | <https://ru.wikipedia.org/wiki/П-44Т> |
| S-WIKI-K7 | К-7 (серия домов) — Википедия | search_result | <https://ru.wikipedia.org/wiki/К-7_(серия_домов)> |
| S-WIKI-1510 | 1-510 — Википедия | search_result | <https://ru.wikipedia.org/wiki/1-510> |
| S-PNP-K7 | Хрущёвка как музей / «Шестьдесят один год назад…» | snippet_only | <https://www.pnp.ru/regions/2015/12/11/khrushhyovka-kak-muzey.html> |
| S-COMMONS-P44 | Wikimedia Commons — Category:P-44 in Moscow | page_fetched | <https://commons.wikimedia.org/wiki/Category:P-44_in_Moscow> |
| S-WIKIDATA-P44 | Wikidata Q16684149 — P 44 | search_result | <https://www.wikidata.org/wiki/Q16684149> |
| S-AGENT-018 | 018 — Procedural Building Engine audit | full_text_read | `docs/agent-reports/018-building-audit.md` |
| S-D13-PENDING | D13 Wikimedia references (expected: data/reference/wikimedia_refs.json, docs/data/WIKIMEDIA_REFERENCES.md) | not_available | `data/reference/wikimedia_refs.json (absent at authoring)` |
| S-D14-PENDING | D14 imagery references (expected: data/reference/imagery_refs.json, docs/data/STREET_IMAGERY_SOURCES.md) | not_available | `data/reference/imagery_refs.json (absent at authoring)` |

All URLs accessed 2026-12-22. Editorial/encyclopaedic sources are **reference only** (facts cited, no text or imagery redistributed). OSM data is ODbL 1.0 © OpenStreetMap contributors. Licence/attribution register is D19's job; this file does not claim any source is integrated.

## Appendix A — reproduction recipe for the counts

```python
# python: .venv/bin/python  (osmium 4.x / pyosmium; no network)
import osmium, collections, re, json
PBF = 'data/raw/Moscow.osm.pbf'
KEYS = ['design:ref','building:levels','start_date','height','building:material','roof:shape','roof:material','building:colour','roof:colour','building:architecture','building:part']
cnt = collections.defaultdict(collections.Counter); dr = collections.Counter()
class H(osmium.SimpleHandler):
    def _t(self, t):
        if 'building' not in t and not t.get('building:part'): return
        for k in KEYS:  # design:ref, building:levels, start_date, height, building:material, roof:shape,
                        # roof:material, building:colour, roof:colour, building:architecture, ...
            if t.get(k) is not None: cnt[k][t[k]] += 1
        if t.get('design:ref'): dr[t['design:ref']] += 1
    def way(self, w): self._t(w.tags)
    def relation(self, r): self._t(r.tags)
H().apply_file(PBF, locations=False)   # ~9 s on 86 MB PBF
# totals: sum(dr.values()) = 23225; len(dr) = 1232
# building objects = ways+relations where 'building' in tags and not building:part -> 199562
# building:part objects -> 30470; all tagged = 230032
```

Family grouping regexes (order matters; applied to `design:ref` uppercased, spaces and “Ё”→“Е” removed, dashes normalised): `^П-?44Т`→P-44T; `^(П-?44|P-?44)(?!Т|T)`→P-44; `^II-?18`; `^1-?511`; `^(И|I|II)-?209`→I-209A; `^П-?3(?![0-9])`→P-3; `^II-?68`; `^II-?14`; `^1-?515`; `^II-?49`; `^СМ-?6`→SM-6; `^1-?410`; `^1-?510`; `^П-?43`; `^П-?47`; `^1605`→1605АМ; `^II-?29`; `^II-?01`; `^П-?49`; `^II-?67`; `^II-?04`; `^II-?03`; `^БАШНЯВУЛЫХА`; `^КОПЭ`; `^К-?7`; `^1-?447`; `^II-?34`; else `other`. P-44T is matched before P-44 so П44Т never collapses into П-44.

### Known limits of this pass

- Scan is ad hoc (not committed) and unreconciled with D01–D03; D01 hints differ (design:ref 22,015 → 23,225 here, etc.) because D15 counts ways+relations incl. parts.
- `design:ref`/colour/roof tags are mapper-reported; a few are clearly wrong (e.g. P-44T quadruple_saltbox, mixed `roof:shape`/`roof:material` values) and are shown raw, never silently cleaned.
- Family grouping regexes are D15's own; ambiguity stays in `other`; no join to tile geometry was done.
- No photos → windows are the weakest trait; only documented cases: II-14 four-leaf windows, SM-6 bay windows (some), P-44T bay windows/semi-bay, KOPE late variants bay windows, 1-515 two window rows on end walls, K-7 blind end walls, constructivism round windows/vertical niches.
- 1-410 has no text source; I-209A/II-29/K-7 lack years; the 1-410 novostroev page returned an empty placeholder.

---

_D15 — d15-arch-features. Files: `docs/data/ARCHITECTURE_FEATURES_V2.md`, `data/enrichment/architecture_features.json`. No other files written._
