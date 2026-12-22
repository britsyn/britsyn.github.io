# D11 — Series / design:ref aliases (Phase 0A)

Status: delivered 2026-12-22 by `d11-series-aliases` (task-11).
Scope: conservative parsing and canonicalisation of OSM `design:ref` values
for Moscow residential series. No architectural-equivalence claims are made
beyond the string evidence described here.

| Deliverable | Path |
|---|---|
| Parser + map builder + CLI (stdlib + optional pyosmium for scanning) | `tools/geo/enrich/series.py` |
| unittest suite (33 tests) | `tools/geo/enrich/test_series.py` |
| Generated alias map (v1) | `data/enrichment/series_alias_map.json` |
| This note | `docs/data/SERIES_ALIASES.md` |

## Result in one screen

- **23,422** OSM features carry `design:ref`: **22,409 ways + 1,013 relations**.
  This is *all* features (ways + relations), not only building-tagged ones.
  D02's building-only universe is 22,015; use that when joining building rows.
  Filter by building tags rather than assuming every `design:ref` is a building.
- **1,235** distinct raw values -> **26,801** semicolon components.
- **482** canonical designators; **550** observed spellings; **539** aliases;
  **240** families (222 coded series + 18 named projects); **35** confusable
  Latin-I / digit-1 groups.
- **10,164** components (37.9%) carry an unambiguous storey number from the
  `/NN` suffix.
- Coverage: **96.97%** of raw occurrences resolve to exactly one family;
  **99.92%** resolve either to one family or to an explicit `multi_family`;
  **99.93%** of components resolve. Only **19 occurrences / 11 raw values**
  (0.08%) stay unresolved. **166** raw values (690 occurrences) are
  `multi_family` records, e.g. `П46-2/12В;П46-3/12;П55-4/12` -> families
  `["П46","П55"]`, `family=null` (never guessed).
- 166 `multi_family` + 1,058 single-family raw values = 1,224 of 1,235 raw
  values are mapped. 11 unresolved raw values (19 occurrences) are listed below.

Provenance: `data/raw/Moscow.osm.pbf`, size 85,994,364 bytes,
sha256 `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9`.
The map's `source` block records this and the ways/relations counts.
Separate tag `building:series` has 4 values (`I-515/9Ш`, 4 ways) and is
recorded in `source.building_series_tag`; it is **not** merged into
`design:ref` counts (different key).

## How to use

```python
import sys
sys.path.insert(0, "tools/geo/enrich")
from series import parse_design_ref, load_alias_map

index = load_alias_map()                 # cached default: data/enrichment/series_alias_map.json
rec = parse_design_ref("П44Т-1/17 тип 1", index)
# rec["status"] == "resolved"; rec["family"] == "П44Т"
# c = rec["components"][0]:
#   designator "П44Т-1", suffix "17", storeys 17, modifier None,
#   block_type "тип 1", variant None, family "П44Т"

rec = parse_design_ref("П46-2/12В;П46-3/12;П55-4/12", index)
# rec["status"] == "multi_family"; rec["family"] is None;
# rec["families"] == ["П46", "П55"]; three resolved components
```

CLI:

```sh
.venv/bin/python tools/geo/enrich/series.py summary
.venv/bin/python tools/geo/enrich/series.py classify "П44Т-1/17 тип 1" "1-515-04/9ЮЛ"
.venv/bin/python tools/geo/enrich/series.py build --pbf data/raw/Moscow.osm.pbf
.venv/bin/python -m unittest tools/geo/enrich/test_series.py -v
```

`build --pbf` takes about one minute (pyosmium scan) and rewrites the map
deterministically; `build --counts <json>` accepts a `{raw: count}` dict (or
`{"counts": {...}}` / list of pairs) for offline rebuilds.

## Parser contract (per `design:ref`)

`parse_design_ref(raw)` returns:

- `raw` — cleaned input value.
- `status` — `resolved` (all components mapped, exactly one family),
  `multi_family` (all mapped, several families), `unresolved` (at least one
  component not mapped).
- `family` — the family when `status == "resolved"`, else `null`.
- `families` — ordered unique mapped families.
- `unresolved_components` — raw atoms that failed.
- `components[]` — one object per semicolon atom:
  `raw`, `designator_raw`, `designator` (canonical subseries code),
  `family`, `family_basis` (`observed-prefix` | `structural-strip` |
  `self` | `named` | `fallback-*`), `resolved`, `suffix`, `storeys`,
  `modifier`, `variant`, `block_type`, `notes`, plus `reason` when
  unresolved.

Map JSON keys: `schema`, `parser_version`, `generated_at`, `source`,
`method`, `counts`, `families[]`, `designators{}`, `aliases{}`,
`identity{}`, `confusables[]`, `unresolved[]`.

- `designators[canonical]`: `family`, `family_basis`, `occurrences`,
  `spellings` (observed spelling -> count), `storeys` (observed list).
- `aliases`: observed designator spelling -> canonical designator
  (for example `"П-44": "П44"`, `"I-511-4": "1-511-4"`).
  Only designator spellings are aliases; suffix variants are parsed per raw value.
- `identity`: `identity_key(spelling)` -> canonical designator
  (`"P44": "П44"`, `"1511": "1-511"`). Use this for unseen case/punctuation variants.
- `confusables[]`: review flags for Latin/Cyrillic `I` vs digit `1` merges.
- `review_flags[]`: evidence-based family overrides (currently the K-7 collision).

## Normalisation rules (conservative)

### 1. Identity key (lookup only)

`identity_key()`: NFKC, uppercase, lookalike fold (А→A, В→B, Е→E, К→K,
М→M, Н→H, О→O, Р→P, С→C, Т→T, У→Y, Х→X, І→I, Ј→J, Ѕ→S, Ё→E), plus
П→P as a *transliteration* (`П44 == P44`; no designator in the extract
starts with Cyrillic Р, so the collision is not exercised), then strip all
non-alphanumerics. Thus case, hyphenation and spacing do not matter.

- Leading Latin/Cyrillic `I` before digits is read as digit 1:
  `I-511 == 1-511`, `I-515 == 1-515`, `I-410 == 1-410`.
  This is a **decision, not a certainty** — flagged in `confusables`.
  `LATIN_I_AS_ONE = False` in `series.py` turns the merge off.
- **Leading zeros are NOT unified**: `1-515-04` stays a separate designator
  from `1-515-4` (ambiguous project numbering is not guessed).
- `II-18` is Roman two and never becomes `1-18`; `ПЗ` (Cyrillic З) stays
  unresolved and is not silently merged into `П3`.

### 2. Canonical spelling

For each identity group the canonical display is the most frequent observed
spelling, preferring a digit-start (1-511 over I-511) and a glued Cyrillic
letter+digit form (П44 over П-44, П44Т over П-44Т). This yields e.g.
`П44`, `П44Т`, `1-511`, `1-515`, `И-209А`, `СМ-6`, `П3`, `П3М`,
`К7`, `КОПЭ`.

### 3. Family

Family = base series/project code. Three bases, recorded per designator:

1. `observed-prefix` (203 designators): the longest hyphen-delimited prefix
   that is itself an observed designator, when the dropped first token
   contains a digit. E.g. `II-18-01 -> II-18`, `П44Т-1 -> П44Т`,
   `П44-1 -> П44`, `1-515-04 -> 1-515`, `1-447С-7 -> 1-447С`,
   `КОПЭ-85 -> КОПЭ`, `К-7-3 -> К7`, `П3-2 -> П3`.
2. `structural-strip` (103 designators): no observed prefix, so strip a
   trailing digit-bearing token (iteratively, never to a 1-2 char root).
   E.g. `1-447С-7 -> 1-447С`, `1-260-3А -> 1-260`, `1-225-109 -> 1-225`.
   These families are lower-confidence, data-derived groupings — flagged by
   the basis value.
3. `self` (158 designators): the designator is its own family
   (e.g. `II-14`, `СМ-6`, `П43`, `1-410`).
4. `named` (18 designators): named projects/non-coded families
   (`Башня Вулыха`, `Унифицированный каркас`, `МЮ`, `КОПЭ-М`,
   `КОПЭ-Башня`, `ПИК`, `Айсберг`, `Колос`, ...).

### 4. Subtypes are never collapsed

- `П44Т-1/17` -> family **П44Т**; `П44-1/17` -> family **П44**.
- `И-209А` -> **И-209А**; `И-209` -> **И-209**; `И-209A` (Latin A) -> canonical И-209А.
- `1-447С-7` -> **1-447С**, not 1-447; `П44К` is its own family; `П3М` is its own family.
- The exact subseries code is always kept in `components[].designator`
  (`II-18-01`, `1-515-04`, `П44Т-1`) even when the family is coarser.
- Family grouping is lexical except for the reviewed K-7 override (see below).
  It does NOT merge `П44Т` with `П44` or `И-209А` with `И-209` because there is
  no evidence here that they are the same product; D10 may attach profile
  behaviour per family key.

D10 catalogue keys (agreed via message): `II-18`, `1-511`, `И-209А`,
`П3` (+ `П3М` separate), `II-68`, `П44`, `II-14`, `1-515`, `II-49`,
`СМ-6`, `П44Т`, `К7` (**classic 5-storey only, 12 records**), `КОПЭ` (covers
КОПЭ, КОПЭ-85, КОПЭ-2000, КОПЭ-80, КОПЭ-87; `КОПЭ-М` and `КОПЭ-Башня` are
separate named families). After D10's K-7 evidence (below) the colliding
`К7/16` group is its own family, so use `d11_family_key = rec["family"]` and
never treat `К7/16` as classic K-7. D10's Latin "K-7" label maps to our
Cyrillic `К7` classic family only via the `К-7-3` / `К-7-2-4` designators.

### 5. Suffixes, storeys, sections

After the designator, `/suffix` is kept in `components[].suffix` verbatim.
Only a **leading integer 5..25** in the suffix is read as `storeys`
(e.g. `II-18-01/12 -> 12`, `П44-1/17 тип 1 -> 17`,
`1-515-04/9ЮЛ -> 9`, `II-68-01/16Ю-2/78 -> 16`).
The remainder is `modifier` (`ЮЛ`, `М37`, `Ю37`, `МИ`, `Ю-2/78`).
Numbers outside 5..25 are never read as storeys:
`1-511-4/М37` -> storeys null, modifier М37; `II-29-41/37` -> storeys
null, modifier 37. `вариант «Д»` is parsed into `variant`; `тип 1` into
`block_type`. No explicit section-count syntax (`секция`, `подъезд`) exists
in the extract (grep count 0); the suffix is preserved rather than guessed.

### 6. Multi-value records

Split on `;`. A bare `Тип ...` / `Вариант ...` atom is attached to the
previous component (`1-410 (общежития);Тип IV` -> one component with
`block_type = "Тип IV"`, note `общежития`). Records whose components map to
several families are `multi_family` with `family = null` — no arbitrary
choice. Parenthetical notes (`общежития`, `САКБ`, `монолит-кирпич`) are kept
in `notes`; a parenthetical code such as `Призма(И-1630)` is used as the
designator when the prefix has no code.

### 7. K-7 collision: evidence-based split (reviewed 2026-12-22)

D10's catalogue (`series_catalogue.json` -> `d11_family_key_contract.k7_warning`)
and ru.wikipedia "К-7 (серия домов)" show that the lexically identical K-7
forms are two unrelated things:

- **Classic K-7** — 5-storey frame-panel series; OSM has 12 records:
  `К-7-3` (8) and `К-7-2-4` (4) -> family **К7** (unchanged D10 key).
- **К7/16** — an unrelated 16-storey tower series (4 records, 1974-77), plus
  two modern outliers `K-7` and `K-7(индивидуальный проект)` at ул. Обручева
  (2020-21) -> family **К7/16** (6 records).

The earlier purely lexical map merged all 18 into `К7`. `FAMILY_OVERRIDES` in
`series.py` now splits them; all three designators carry
`family_basis = "review-override"`, and `review_flags[]` records the evidence
and action. `parse_design_ref("К7/16")` -> family `К7/16` (storeys 16);
`parse_design_ref("К-7-3")` -> family `К7`; `parse_design_ref("K-7")` ->
family `К7/16`. Do **not** use `К7/16` for the classic K-7 profile. Other
families were not changed by this review. `counts.families` is 240 (was 239).

## Top families (by component occurrences)

| family | occurrences | designators | examples |
|---|---:|---:|---|
| II-18 | 2697 | 9 | II-18-01, II-18-31, II-18-11, II-18-21, II-18-02 … |
| 1-515 | 2184 | 11 | 1-515-4, 1-515-04, 1-515-3, 1-515-5, 1-515-06 … |
| 1-511 | 2130 | 6 | 1-511-4, 1-511-3, 1-511-2, 1-511, 1-511-14 … |
| П44 | 1603 | 3 | П44-1, П44-4, П44 |
| II-49 | 1445 | 5 | II-49-04, II-49-06, II-49-08, II-49, II-49-02 |
| II-68 | 1130 | 5 | II-68-01, II-68-03, II-68-02, II-68, II-68-04 |
| 1-510 | 1032 | 4 | 1-510-4, 1-510-3, 1-510, 1-510-2 |
| II-29 | 1010 | 10 | II-29-03, II-29-04, II-29, II-29-41, II-29-05 … |
| П44Т | 981 | 3 | П44Т-1, П44Т-4, П44Т |
| 1-410 | 976 | 9 | 1-410, 1-410-9, 1-410-10, 1-410-12, 1-410-13 … |
| II-14 | 895 | 6 | II-14, II-14-33, II-14-31, II-14-32, II-14-34 |
| П3 | 757 | 5 | П3-2, П3-1, П3, П3-3, П3-4 |
| И-209А | 621 | 1 | И-209А |
| П30 | 525 | 7 | П30-4, П30-3, П30-1, П30, П30-2 … |
| 1605АМ | 463 | 5 | 1605АМ, 1605АМ-04, 1605АМ-06, 1605АМ-08, 1605АМ-03 |
| КОПЭ | 445 | 5 | КОПЭ-85, КОПЭ-2000, КОПЭ-80, КОПЭ, КОПЭ-87 |
| П46М | 433 | 12 | П46М-2, П46М-4, П46М-22пр, П46М-21, П46М-22л … |
| П46 | 384 | 3 | П46-2, П46-3, П46 |
| П55 | 379 | 9 | П55-4, П55-26, П55-25, П55-21, П55-23 … |
| II-57 | 354 | 5 | II-57-03, II-57-05, II-57-07, II-57, II-57-02 |
| П3М | 321 | 7 | П3М-1, П3М-3, П3М-2, П3М-4, П3М-7 … |
| Башня Вулыха | 303 | 1 | named project |
| 1-447С | 282 | 25 | 1-447С-7, 1-447С-5, 1-447С-8, 1-447С-3 … |
| СМ-6 | 274 | 1 | СМ-6 |
| П43 | 235 | 1 | П43 |

Full list: `data/enrichment/series_alias_map.json -> families`.

## Confusables (flagged, merged)

35 identity groups contain both a digit-1 and an I- form (6,533 component
occurrences = 24.4% of 26,801 components). They were merged in favour of the digit-1 spelling,
because the two forms occur for the same codes and Russian typology normally
writes 1-511/1-515 (Wikipedia also spells 1-515 as I-515/5). Every group is
listed in `confusables[]` with both spellings and the decision. Examples:

| identity | canonical | spellings |
|---|---|---|
| 15114 | 1-511-4 | 1-511-4 ×838, I-511-4 ×59 |
| 15113 | 1-511-3 | 1-511-3 ×719, I-511-3 ×30 |
| 15154 | 1-515-4 | 1-515-4 ×530, I-515-4 ×58 |
| 15104 | 1-510-4 | 1-510-4 ×516, I-510-4 ×61 |
| 1410 | 1-410 | 1-410 ×413, I-410 ×99 |
| 151504 | 1-515-04 | 1-515-04 ×381, I-515-04 ×26 |
| 1511 | 1-511 | 1-511 ×116, I-511 ×95 |
| 1515 | 1-515 | 1-515 ×57, I-515 ×95 |

D02 asked to flag these separately: done. If the gate prefers no merge, set
`LATIN_I_AS_ONE = False` and rebuild. `ПЗ` is not merged at all.

## Unresolved (emitted, not dropped)

11 raw values, 19 occurrences (0.08%):

| value | occurrences | reason |
|---|---:|---|
| индивидуальный проект | 7 | no_series_code |
| Проект архитектора Л.А. Степановой 1951 г. | 3 | prose_or_long_name |
| Проект архитектора Л.А. Степановой 1951 г | 1 | prose_or_long_name |
| ЦИТП No 51 | 1 | prose_or_long_name |
| Ired-410 (тип I, IV) | 1 | damaged_spelling_of_1-410 |
| Школа проекта Л. А. Степановой (1949) | 1 | prose_or_long_name |
| система КУБ | 1 | no_series_code |
| проект архитектора Л.А. Степановой | 1 | prose_or_long_name |
| ПЗ | 1 | no_series_code |
| 17 (Союзтранспроект) | 1 | too_short |
| 11 (Союзтранспроект) | 1 | too_short |

Additional designators rejected before the family stage (10): mostly prose and
`ПЗ`-type non-codes; the rejected raw atoms above are the same values with
their suffix context. Unresolved records keep `status = "unresolved"`,
`family = null` and a per-component `reason`.

## Known limits / things not guessed

- Family derivation is lexical, not a structural-typology judgement: e.g.
  61 families have at least one designator assigned via `structural-strip`
  (no standalone designator in OSM); treat those as lower confidence. `БС 05`, `КТЖС 1п` are examples
  where the strip yields a family with a space/word fragment — review before
  using them for architecture. Use `family_basis` to filter.
- КТЖС-1 .. КТЖС-16 are separate families (the number is treated as part of
  the family, because the prefix `КТЖС` never occurs alone); КОПЭ-85/2000/80/87
  do group under КОПЭ because standalone КОПЭ occurs. This asymmetry is
  evidence-driven, not an architectural claim.
- `1-515-04` vs `1-515-4` and `II-49-04` vs a hypothetical `II-49-4` are
  kept apart (no zero-padding normalisation); both remain the same family.
- Storey extraction is heuristic from the suffix (37.9% of components); it
  should be cross-checked against `building:levels` (D01/D12) before use.
  No section-count field exists in the source tag.
- `design:ref` can describe building parts or non-building features; the scan
  counts all 23,422 features while D02 counts building-tagged 22,015. Join on
  building features before applying to building profiles.
- No external data was integrated here; only the local PBF and the wiki tag
  documentation were consulted (RU:Key:design:ref; RU:Proposed features/Типовые
  серии: design:ref is the project number, without year/leading zeros).

## Verification

```
.venv/bin/python -m unittest tools/geo/enrich/test_series.py -v
# Ran 33 tests ... OK  (2026-12-22)
```

Covered: Cyrillic/Latin lookalikes, I-as-1, no zero merge, subtype separation
(П44 vs П44Т, И-209 vs И-209А, 1-447С vs 1-447, П3 vs П3М), suffix/storey
parsing and guards (М37, 37), variants/types, continuation atoms, multi-family
records, named projects, unresolved reasons, all 482 designators and 539
aliases round-trip to their map family/designator, confusable flags, the
K-7 collision split (К7 classic 12 vs К7/16 6 + review flag), and deterministic
rebuild on synthetic counts.

Rebuild evidence (this delivery):
```
$ .venv/bin/python tools/geo/enrich/series.py build --pbf data/raw/Moscow.osm.pbf
wrote data/enrichment/series_alias_map.json
raw values 1235 / occurrences 23422; families 240; designators 482;
single-family coverage 97.0%; unresolved occurrences 19
```
