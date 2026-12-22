# SERIES_OBSERVATIONS — D02 Raw design:ref / series observations

**Duty:** D02 (Phase 0A — Moscow Knowledge Base) · **Date:** 2026-12-22
**Input:** [data/raw/Moscow.osm.pbf](../../data/raw/Moscow.osm.pbf) — 85,994,364 bytes, sha256
518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9
**Outputs:** [data/enrichment/series_observations.json](../../data/enrichment/series_observations.json) ·
[series_observations.py](../../tools/geo/enrich/series_observations.py)
**Rebuild:** .venv/bin/python tools/geo/enrich/series_observations.py

> Observational scan only. No geometry, no renderer, no visual pipeline touched.
> These are raw OSM tag carriers, NOT the geometry-validated tile export in data/processed/stats.json.

---

## 0. TL;DR

- Universe: **199,956 building features** (186,129 ways + 13,827 relations; building tag present and != no).
  7 ways are open (not closed); 6 features have building=no and are skipped.
- **design:ref = 22,015 features (11.01%)**, 1,198 distinct raw values, ways 21,219 + relations 796.
  This exactly reproduces the MASTER_GOAL_V2 §6A prior raw count (22,015, delta 0).
- **building:architecture = 2,703** (1.35%), **building:levels = 103,372** (51.70%),
  **start_date = 30,592** (15.30%); all three also reproduce the §6A hints exactly (2,703 / 30,592).
- 94.6% of design:ref features (20,835) parse to exactly one code series; 612 are multi-series
  (2.8%); 555 named-only (2.5%); 13 descriptor/plain-language (0.06%).
- **Top 5 series (feature x series memberships):** II-18 2,512 · 1-511 1,788 · 1-515 1,786 ·
  II-49 1,319 · П44 1,013. Then II-68 971, II-29 908, 1-510 852, 1-410 823, II-14 782, П3 592,
  П44Т 577, И-209А 519, 1605АМ 451, П30 364.
- **Safe normalization only:** 28 merge groups, 59 raw forms, 1,703 features — case, typography
  (dashes/quotes/asterisks), and 1 true Cyrillic/Latin lookalike group (И-209А + И-209A, 519).
  Subseries stay separate: П44 1,013 · П44Т 577 · П44К 55.
- **Ambiguous, NOT auto-merged:** 291 raw tokens / 1,545 features, including 6 digit-confusable
  I-prefix families (I-515 vs 1-515 etc., 696 features), 142 multi-series tokens (612 features),
  78 parenthetical/alias tokens and 3 manual anomalies (ПЗ, 1I-511-3/М, Ired-410).
  (D11's alias map separately decides to merge the I-prefix families via a toggle; D02's raw
  observations leave them split and flagged — see §5 and §8.)
- **Crosstab warning:** design:ref and building:architecture are almost disjoint —
  only **90** features carry both (0.41% of design:ref). architecture is therefore useless as a
  series-label source. In contrast 21,986 design:ref features (99.9%) have building:levels and
  20,873 (94.8%) have start_date: levels and periods are usable series cross-tabs.
- 555 design:ref features use named designs, led by Башня Вулыха 253, Унифицированный каркас 80,
  МЮ 71, И-III-3 54, КОПЭ-М «Парус» 40.

---

## 1. Scope and method

**Unit of observation:** one OSM building feature = a way or a relation whose building tag is
present and (after strip/lower) is not no. Ways and relations are counted separately.
No footprint assembly, no clipping, no dedupe, no join with the tile export. This makes the
counts a raw tag audit; a polygon-validated count is D01/D03 work.

| Item | Count |
|---|---:|
| building features | 199,956 |
| — ways | 186,129 |
| — relations | 13,827 |
| open building ways (not closed) | 7 |
| building=no skipped | 6 |
| building features that also carry building:part | 400 |
| building:part-only features (no building tag) | 30,073 |
| design:ref on building:part-only features | 1,210 |
| design:ref on other non-building features | 197 |
| **design:ref outside the main building universe** | **1,407** |
| **all design:ref tag carriers (any feature)** | **23,422** |
| all distinct raw design:ref values (any feature) | 1,235 |

The last two rows reconcile exactly with D11's alias-scan heads-up (23,422 features; 1,235 raw
values). The difference from 22,015 is 1,210 building:part-only + 197 other features. Building:parts
are named in the JSON and excluded from the main tables because their design:ref duplicates or
extends the parent building and would double-count series shares. Relations by type: multipolygon
13,786 · building 34 · building:part 4 · collection 1 · none 2.

## 2. Tag coverage and reconciliation with §6A

| field | features | % of 199,956 | ways | relations | distinct raw | §6A prior | delta |
|---|---:|---:|---:|---:|---:|---:|---:|
| design:ref | 22,015 | 11.01% | 21,219 | 796 | 1,198 | 22,015 | 0 |
| building:architecture | 2,703 | 1.35% | 2,088 | 615 | 43 | 2,703 | 0 |
| building:levels | 103,372 | 51.70% | 93,109 | 10,263 | 107 | — | — |
| start_date | 30,592 | 15.30% | 27,900 | 2,692 | 1,196 | 30,592 | 0 |

All three comparable prior raw counts match exactly. Missing coverage is large and is reported
as missing, never as zero: architecture absent on 197,253 features, levels absent on 96,584,
start_date absent on 169,364.

**design:ref overlap with the other fields (feature-level):**

| field also present | features with design:ref | % of 22,015 |
|---|---:|---:|
| building:levels | 21,986 | 99.87% |
| start_date | 20,873 | 94.81% |
| building:architecture | **90** | **0.41%** |

Architecture is effectively disjoint from design:ref: of the 2,703 architecture-tagged features,
only 90 have design:ref. By architecture value: stalinist_neoclassicism 87 / 1,222 (7.1%),
brutalist 1 / 17 (5.9%), every other top-15 value 0. **Do not infer series from
building:architecture, and do not infer architecture for series from it.**

## 3. Normalization — safe merges and what was deliberately not merged

Rules (implemented in series_observations.py, copied verbatim into JSON normalization.rules):

1. NFKC, trim, collapse whitespace; typographic dashes → "-", curly quotes → ASCII "; uppercase.
2. Fold Latin glyph-lookalikes to Cyrillic: A B C E H K M O P T X Y → А В С Е Н К М О Р Т Х У.
   Roman numerals (I, II, III, IV, V, VI, VII, IX, X, XI, XII) are NOT folded into digit 1.
   (Roman regex accepts both I/X scripts after folding; e.g. IX-01-24, XI-36-01 stay Roman.)
3. Safe comparison key removes only: whitespace - _ / . , ; : ( ) [ ] quotes asterisk.
4. The series head is the leading designation token of each ;-separated part; text in
   parentheses is ignored for parsing (kept in raw, flagged as alias/note).
5. Subseries suffix letters are preserved — П44, П44Т, П44К, П44М, П44ТМ never collapse.
6. Digit-confusable I-prefix families and ПЗ are NOT merged (see §5).

**Safe merges applied:** 28 groups / 59 raw forms / 1,703 features. Exactly one group is a
true Latin/Cyrillic lookalike merge: И-209А (517) + И-209A (2) = 519. The rest are case,
typography and punctuation variants:

| key | features | Latin lookalike? | raw forms (features) |
|---|---|---|---|
| И209А | 519 | yes | И-209А (517), И-209A (2) |
| П4316 | 233 | no | П43/16 (228), П-43/16 (5) |
| 15155М | 146 | no | 1-515-5/М (145), 1-515-5М (1) |
| П44 | 130 | no | П-44 (82), П44 (48) |
| МГ1 | 92 | no | Мг-1 (85), МГ-1 (7) |
| П4612 | 69 | no | П46/12 (62), П-46/12 (6), П46/12* (1) |
| II49ЮВАРИАНТД | 57 | no | II-49/Ю вариант «Д» (56), II-49/Ю вариант Д (1) |
| П44Т | 49 | no | П44Т (44), П-44Т (4), П44-Т (1) |
| 2МГ043 | 47 | no | 2МГ-04-3 (46), 2Мг-04-3 (1) |
| 1МГ601Д | 41 | no | 1Мг-601/Д (38), 1МГ-601-Д (3) |
| 1МГ601 | 37 | no | 1Мг-601 (32), 1МГ-601 (5) |
| П3012 | 35 | no | П30/12 (34), П30/12* (1) |
| II49МВАРИАНТД | 33 | no | II-49/М вариант «Д» (29), II-49/М вариант Д (4) |
| 1МГ601Ж | 32 | no | 1Мг-601/Ж (28), 1МГ-601-Ж (4) |
| I515I51537 | 32 | no | I-515(I-515/37) (31), I-515(I-515/37 (1) |

Not applied (resolved as ambiguous, see §5): the I- prefix families I-515/I-511/I-510/I-410/
I-447/I-335, the Cyrillic-З token ПЗ, and the corrupted tokens 1I-511-3/М and Ired-410.

**Subseries proof (the rule "do not collapse П-44Т into П-44"):** П44 = 1,013 memberships,
П44Т = 577, П44К = 55, П44М = 15, П44ТМ is also kept separately. They have different level
and period profiles (e.g. П44 modal 17–24 floors, mean 16.46; П44Т modal 17–24, mean 16.10;
П44Т period is 1995–2010 whereas П44 is mostly 1956–1994). The JSON keeps each as its own
series_key and alias list.

## 4. Top 60 code series

Ranked by **feature x series memberships** (a feature listing several series counts once in
each; share is therefore of 22,015 design:ref features and can sum above 100%). "single-series"
is the number of features whose design:ref yields exactly this one code series; those are the
only features used in the crosstabs (§6). "alias forms" are the distinct matched heads that
the safe normalization collapsed (e.g. П44 and П-44).

| # | series | features | single-series | share | alias forms (match heads) | modal levels | modal period | arch coverage |
|---|---|---|---|---|---|---|---|---|
| 1 | II-18 | 2512 | 2512 | 11.41% | II-18 | 10-12 (1537) | 1956-1994 (2501) | 0.0% |
| 2 | 1-511 | 1788 | 1787 | 8.12% | 1-511 | 5 (1718) | 1956-1994 (1767) | 0.0% |
| 3 | 1-515 | 1786 | 1781 | 8.11% | 1-515 | 5 (1096) | 1956-1994 (1756) | 0.0% |
| 4 | II-49 | 1319 | 1319 | 5.99% | II-49 | 6-9 (1273) | 1956-1994 (1311) | 0.0% |
| 5 | П44 | 1013 | 1008 | 4.60% | П44, П-44 | 17-24 (756) | 1956-1994 (694) | 0.0% |
| 6 | II-68 | 971 | 971 | 4.41% | II-68 | 13-16 (693) | 1956-1994 (936) | 0.0% |
| 7 | II-29 | 908 | 908 | 4.12% | II-29 | 6-9 (867) | 1956-1994 (891) | 0.0% |
| 8 | 1-510 | 852 | 852 | 3.87% | 1-510 | 5 (834) | 1956-1994 (843) | 0.1% |
| 9 | 1-410 | 823 | 823 | 3.74% | 1-410 | 5 (708) | 1956-1994 (682) | 6.2% |
| 10 | II-14 | 782 | 782 | 3.55% | II-14 | 5 (564) | 1956-1994 (760) | 0.3% |
| 11 | П3 | 592 | 581 | 2.69% | П3, П-3 | 13-16 (320) | 1956-1994 (521) | 0.0% |
| 12 | П44Т | 577 | 554 | 2.62% | П44Т, П-44Т, П44-Т | 17-24 (365) | 1995-2010 (473) | 0.0% |
| 13 | И-209А | 519 | 519 | 2.36% | И-209А | 13-16 (516) | 1956-1994 (516) | 0.2% |
| 14 | 1605АМ | 451 | 450 | 2.05% | 1605АМ | 10-12 (312) | 1956-1994 (442) | 0.0% |
| 15 | П30 | 364 | 317 | 1.65% | П30, П-30 | 10-12 (231) | 1956-1994 (307) | 0.0% |
| 16 | II-57 | 338 | 332 | 1.54% | II-57 | 10-12 (178) | 1956-1994 (330) | 0.0% |
| 17 | П46 | 334 | 241 | 1.52% | П46, П-46 | 10-12 (130) | 1956-1994 (231) | 0.0% |
| 18 | КОПЭ-85 | 293 | 28 | 1.33% | КОПЭ-85 | 17-24 (28) | 1995-2010 (15) | 0.0% |
| 19 | П55 | 270 | 139 | 1.23% | П55 | 13-16 (82) | 1956-1994 (102) | 0.0% |
| 20 | I-515 | 265 | 260 | 1.20% | I-515 | 5 (192) | 1956-1994 (247) | 0.0% |
| 21 | СМ-6 | 261 | 261 | 1.19% | СМ-6 | 6-9 (255) | 1956-1994 (250) | 3.8% |
| 22 | П43 | 233 | 233 | 1.06% | П43, П-43 | 13-16 (230) | 1956-1994 (231) | 0.0% |
| 23 | 1-447С | 229 | 229 | 1.04% | 1-447С | 5 (111) | 1956-1994 (222) | 0.0% |
| 24 | КТЖС-2 | 222 | 0 | 1.01% | КТЖС-2 | - (0) | - (0) | 0.0% |
| 25 | П47 | 218 | 182 | 0.99% | П47 | 10-12 (160) | 1956-1994 (179) | 0.0% |
| 26 | КТЖС-1 | 211 | 0 | 0.96% | КТЖС-1 | - (0) | - (0) | 0.0% |
| 27 | П3М | 205 | 205 | 0.93% | П3М, П-3М | 17-24 (125) | 1995-2010 (201) | 0.0% |
| 28 | П46М | 205 | 191 | 0.93% | П46М, П-46М | 13-16 (88) | 1995-2010 (182) | 0.0% |
| 29 | II-28 | 188 | 188 | 0.85% | II-28 | 5 (180) | 1956-1994 (188) | 0.0% |
| 30 | КТЖС-5 | 185 | 0 | 0.84% | КТЖС-5 | - (0) | - (0) | 0.0% |
| 31 | И-209 | 184 | 184 | 0.84% | И-209 | 13-16 (183) | 1956-1994 (184) | 0.0% |
| 32 | I-511 | 179 | 178 | 0.81% | I-511 | 5 (170) | 1956-1994 (174) | 0.6% |
| 33 | II-01 | 176 | 176 | 0.80% | II-01 | 5 (156) | 1956-1994 (170) | 1.1% |
| 34 | 1МГ-601 | 133 | 133 | 0.60% | 1МГ-601 | 13-16 (112) | 1956-1994 (117) | 0.0% |
| 35 | I-510 | 117 | 117 | 0.53% | I-510 | 5 (116) | 1956-1994 (117) | 0.0% |
| 36 | I-410 | 105 | 105 | 0.48% | I-410 | 5 (91) | 1956-1994 (57) | 9.5% |
| 37 | II-67 | 100 | 100 | 0.45% | II-67 | 10-12 (87) | 1956-1994 (100) | 0.0% |
| 38 | МГ-1 | 93 | 93 | 0.42% | МГ-1 | 3-4 (65) | 1956-1994 (80) | 0.0% |
| 39 | КТЖС-9 | 87 | 0 | 0.40% | КТЖС-9 | - (0) | - (0) | 0.0% |
| 40 | СМ-3 | 86 | 86 | 0.39% | СМ-3 | 6-9 (81) | 1956-1994 (85) | 0.0% |
| 41 | II-05 | 80 | 80 | 0.36% | II-05 | 5 (77) | 1956-1994 (80) | 5.0% |
| 42 | 65-426 | 79 | 79 | 0.36% | 65-426 | 3-4 (76) | 1956-1994 (1) | 0.0% |
| 43 | КОПЭ-2000 | 73 | 0 | 0.33% | КОПЭ-2000 | - (0) | - (0) | 0.0% |
| 44 | И-155 | 71 | 71 | 0.32% | И-155 | 17-24 (31) | 1995-2010 (62) | 0.0% |
| 45 | VI-44 | 66 | 66 | 0.30% | VI-44 | 1-2 (65) | - (0) | 0.0% |
| 46 | 2МГ-04 | 60 | 60 | 0.27% | 2МГ-04 | 3-4 (55) | 1956-1994 (1) | 0.0% |
| 47 | 4572А | 60 | 60 | 0.27% | 4572А | 5 (59) | 1956-1994 (60) | 0.0% |
| 48 | П44К | 55 | 40 | 0.25% | П44К | 17-24 (34) | 2011+ (22) | 0.0% |
| 49 | И-522А | 54 | 54 | 0.25% | И-522А | 13-16 (53) | 1956-1994 (54) | 0.0% |
| 50 | ГМС-2001 | 50 | 50 | 0.23% | ГМС-2001 | 17-24 (33) | 1995-2010 (37) | 0.0% |
| 51 | И-1194 | 48 | 48 | 0.22% | И-1194 | 3-4 (45) | 1995-2010 (1) | 0.0% |
| 52 | КОПЭ-80 | 46 | 0 | 0.21% | КОПЭ-80 | - (0) | - (0) | 0.0% |
| 53 | 1-300 | 45 | 45 | 0.20% | 1-300 | 5 (44) | 1956-1994 (17) | 0.0% |
| 54 | И-1158 | 43 | 43 | 0.20% | И-1158 | 3-4 (40) | 1995-2010 (2) | 0.0% |
| 55 | 4570 | 41 | 41 | 0.19% | 4570 | 5 (41) | 1956-1994 (41) | 0.0% |
| 56 | 111М | 40 | 40 | 0.18% | 111М | 17-24 (27) | 1995-2010 (33) | 0.0% |
| 57 | 1-335 | 39 | 39 | 0.18% | 1-335 | 5 (37) | 1956-1994 (37) | 0.0% |
| 58 | II-04 | 38 | 38 | 0.17% | II-04 | 6-9 (38) | 1956-1994 (37) | 2.6% |
| 59 | ПД4 | 36 | 36 | 0.16% | ПД4, ПД-4 | 10-12 (18) | 1995-2010 (36) | 0.0% |
| 60 | VII-40 | 31 | 31 | 0.14% | VII-40 | 3-4 (30) | 1956-1994 (1) | 0.0% |

Reading notes:

- **Membership counts are not exclusive.** П44 1,013 memberships but only 1,008 single-series
  features; II-18 2,512 and 2,512; П3 592 vs 581; П30 364 vs 317; П46 334 vs 241; П55 270 vs 139;
  КОПЭ-85 293 vs 28; КТЖС-2 222 vs 0; КТЖС-1 211 vs 0; КТЖС-5 185 vs 0; КОПЭ-2000 73 vs 0;
  КОПЭ-80 46 vs 0. The КТЖС-block and КОПЭ-system codes occur almost exclusively inside
  multi-valued design:ref strings (e.g. "КОПЭ-85;КТЖС-2;КТЖС-5") and must not be treated as
  ordinary stand-alone series without a D10 catalogue decision.
- **I-prefix rows are unresolved.** I-515 (#20), I-511 (#32), I-510 (#35), I-410 (#36) are kept
  as separate observed families and are NOT merged into 1-515 / 1-511 / 1-510 / 1-410.
  If D11 later decides they are the digit-1 series, their combined totals would be:
  1-515 2,051 · 1-511 1,967 · 1-510 969 · 1-410 928. Not applied here.
- The top 60 includes only code series. Named designs and descriptors are ranked separately
  (see §7); the highest-scoring named designs (Башня Вулыха 253, Унифицированный каркас 80,
  МЮ 71, И-III-3 54) would otherwise enter the top 60.
- Many series are dominated by one period; see §6.2 and the JSON per-series periods/levels.

### Top 20 exact raw design:ref tokens (full top 60 in JSON top_raw_design_ref_tokens)

| # | exact design:ref raw value | features |
|---|---|---|
| 1 | `II-18-01/12` | 1107 |
| 2 | `II-18-01/МИ вариант «Б»` | 633 |
| 3 | `1-511-4/М` | 533 |
| 4 | `И-209А` | 517 |
| 5 | `П3-2/16` | 427 |
| 6 | `1-511-3/М` | 393 |
| 7 | `II-68-01/16Ю-2/78` | 360 |
| 8 | `П44-1/17 тип 1` | 324 |
| 9 | `II-14` | 314 |
| 10 | `1-515-4/М` | 302 |
| 11 | `II-49-04/Ю вариант «Д»` | 285 |
| 12 | `СМ-6` | 261 |
| 13 | `1-410` | 256 |
| 14 | `Башня Вулыха` | 253 |
| 15 | `II-68-01/16Ю` | 239 |
| 16 | `П43/16` | 228 |
| 17 | `II-14-33` | 225 |
| 18 | `1-515-04/9ЮЛ` | 221 |
| 19 | `1-410-9` | 208 |
| 20 | `1-510-4/М23` | 208 |

## 5. Ambiguous raw tokens — 291 tokens / 1,545 features

Complete list in JSON ambiguous_raw_tokens (291 objects with parsed series + note). Categories
overlap, so category totals do not add up to the union:

| category | tokens | features | meaning / handling |
|---|---:|---:|---|
| multi_series | 142 | 612 | lists several distinct series; counted in each series, EXCLUDED from single-series crosstabs |
| digit_confusable_I_prefix | 90 | 696 | I-... prefix could be digit 1; NOT merged, left unresolved |
| parenthetical_alias_or_note | 78 | 481 | text in (…) ignored for parsing; may name an alias or second series — review |
| manual_anomaly | 3 | 3 | ПЗ, 1I-511-3/М, Ired-410 (тип I, IV) — kept unparsed |

### Top 25 ambiguous raw tokens

| features | raw token | category |
|---|---|---|
| 59 | `КОПЭ-85;КТЖС-2;КТЖС-5` | multi-series |
| 54 | `I-511(I-511/25БИ)` | I-digit-confusable, parenthetical/alias |
| 48 | `1-410 (общежития);Тип IV` | parenthetical/alias |
| 48 | `КОПЭ-85;КТЖС-1` | multi-series |
| 46 | `1-410 (общежития);Тип I` | parenthetical/alias |
| 44 | `I-410(I-410 (САКБ))` | I-digit-confusable, parenthetical/alias |
| 39 | `I-511-4/М` | I-digit-confusable |
| 35 | `I-410 (САКБ)` | I-digit-confusable, parenthetical/alias |
| 32 | `КОПЭ-85;КТЖС-1;КТЖС-2;КТЖС-5` | multi-series |
| 31 | `I-515(I-515/37)` | I-digit-confusable, parenthetical/alias |
| 27 | `I-515-4/М37` | I-digit-confusable |
| 26 | `I-510-4/М23` | I-digit-confusable |
| 26 | `I-515-3/Ю37` | I-digit-confusable |
| 26 | `КОПЭ-2000;КТЖС-1` | multi-series |
| 24 | `I-515(I-515/5)` | I-digit-confusable, parenthetical/alias |
| 23 | `П46-2/12В;П46-3/12;П55-4/12` | multi-series |
| 21 | `КОПЭ-85;КТЖС-1;КТЖС-2` | multi-series |
| 20 | `I-515-5/М37` | I-digit-confusable |
| 19 | `I-510-4/М` | I-digit-confusable |
| 18 | `I-510-3/М23` | I-digit-confusable |
| 18 | `I-515-5/М` | I-digit-confusable |
| 17 | `I-410` | I-digit-confusable |
| 17 | `I-511` | I-digit-confusable |
| 17 | `I-511(I-511/37)` | I-digit-confusable, parenthetical/alias |
| 17 | `I-511-3/М` | I-digit-confusable |

### The 6 digit-confusable families left unresolved

| I-prefix (not merged) | features | counterpart | features | example raw forms |
|---|---|---|---|---|
| I-515 | 265 | 1-515 | 1786 | I-515(I-515/37); I-515-4/М37; I-515-3/Ю37 |
| I-511 | 179 | 1-511 | 1788 | I-511(I-511/25БИ); I-511-4/М; I-511-3/М |
| I-510 | 117 | 1-510 | 852 | I-510-4/М23; I-510-4/М; I-510-3/М23 |
| I-410 | 105 | 1-410 | 823 | I-410(I-410 (САКБ)); I-410 (САКБ); I-410 |
| I-447 | 28 | 1-447 | 3 | I-447(I-447С-5); I-447С-7; I-447С-26 |
| I-335 | 2 | 1-335 | 39 | I-335-1 |

These are 696 features (3.2% of design:ref) and 4 of them are in the top 60. They are NOT safe
to merge automatically: I-447 occurs 28 times while 1-447 occurs only 3 times, so I-447 may be an
older genuine series, not a typo. D10/D11 must decide using a catalogue; D02 leaves both members
visible and flag-linked. Note that MASTER_GOAL_V2 itself uses both spellings: §6A lists
1-515/1-511 while §4 lists I-515 and I-510 — so this cannot be resolved by spelling alone.
D11's current alias map chooses to merge the I-prefix families
(I-511→1-511 etc.) behind a LATIN_I_AS_ONE toggle and reports 35 confusable groups; D02 did not
apply that decision. Also not merged: ПЗ (1, Cyrillic З, likely П3 typo — D11 also leaves it
unresolved), 1I-511-3/М (1), Ired-410 (тип I, IV) (1).

Multi-series highlights: КОПЭ-85;КТЖС-2;КТЖС-5 (59), КОПЭ-85;КТЖС-1 (48),
КОПЭ-85;КТЖС-1;КТЖС-2;КТЖС-5 (32), КОПЭ-2000;КТЖС-1 (26),
П46-2/12В;П46-3/12;П55-4/12 (23). Parenthetical/notes: 1-410 (общежития);Тип IV (48),
1-410 (общежития);Тип I (46), I-511(I-511/25БИ) (54 — also an I-prefix flag),
II-18/12(II-18-01/12) (4), П30(П30/12) (10), 1МГ-601(1МГ-601-Ж) (9),
П44К(П44Т,П44К) (2), П3(П44, П3/16) (1). The parenthetical content was deliberately not
counted; D11 should decide whether aliases become edges in series_alias_map.

## 6. Cross-tabs

All crosstabs in JSON crosstabs, computed on **single-series features only**:
20,835 features (94.6% of design:ref). Excluded: 612 multi-series features, 568 no-code
features (555 named + 13 descriptor). Every row in the series tables sums to its
single-series count. Cross-tabs use missing explicitly; missing != zero.

### 6.1 Levels — top 12 series (single-series features)

| series | single n | 5 | 6-9 | 10-12 | 13-16 | 17-24 | 25+ | mean floors |
|---|---|---|---|---|---|---|---|---|
| II-18 | 2512 | 1 | 966 | 1537 | 7 | 0 | 0 | 10.81 |
| 1-511 | 1787 | 1718 | 69 | 0 | 0 | 0 | 0 | 5.04 |
| 1-515 | 1781 | 1096 | 670 | 13 | 0 | 1 | 0 | 6.54 |
| II-49 | 1319 | 3 | 1273 | 40 | 2 | 0 | 0 | 9.07 |
| П44 | 1008 | 0 | 0 | 25 | 223 | 756 | 0 | 16.46 |
| II-68 | 971 | 0 | 13 | 223 | 693 | 41 | 0 | 15.14 |
| II-29 | 908 | 11 | 867 | 30 | 0 | 0 | 0 | 8.79 |
| 1-510 | 852 | 834 | 17 | 0 | 0 | 0 | 0 | 5.02 |
| 1-410 | 823 | 708 | 23 | 0 | 0 | 0 | 0 | 4.89 |
| II-14 | 782 | 564 | 112 | 3 | 0 | 0 | 0 | 5.17 |
| П3 | 581 | 0 | 0 | 11 | 320 | 249 | 0 | 16.3 |
| П44Т | 554 | 0 | 0 | 33 | 148 | 365 | 7 | 16.1 |

Clear level structure confirms the series signal: 1-511 and 1-510 modal 5 floors; 1-515 modal 5
but with a 6–9 floor tail; II-49 and II-29 modal 6–9; II-18 modal 10–12 (mean 10.81); П44 modal
17–24 (mean 16.46); II-68 modal 13–16 (mean 15.14); П3 modal 13–16 (mean 16.30); П44Т modal
17–24 (mean 16.10). Full distributions for all top-20 series are in
crosstabs.series_x_levels_band (columns: 1-2, 3-4, 5, 6-9, 10-12, 13-16, 17-24, 25+, unparsed,
missing). Values from the raw field: 107 distinct raw values, 92 features non-numeric or ranges
(e.g. "1.5", "3;4", "10-16", "нет") banded as unparsed.

### 6.2 start_date — top 12 series (single-series features)

| series | pre-1918 | 1918-1955 | 1956-1994 | 1995-2010 | 2011+ | missing |
|---|---|---|---|---|---|---|
| II-18 | 0 | 0 | 2501 | 0 | 0 | 11 |
| 1-511 | 0 | 1 | 1767 | 0 | 0 | 19 |
| 1-515 | 0 | 0 | 1756 | 0 | 1 | 24 |
| II-49 | 0 | 0 | 1311 | 1 | 0 | 7 |
| П44 | 0 | 0 | 694 | 299 | 0 | 15 |
| II-68 | 0 | 0 | 936 | 27 | 0 | 8 |
| II-29 | 0 | 0 | 891 | 0 | 0 | 17 |
| 1-510 | 0 | 0 | 843 | 0 | 0 | 9 |
| 1-410 | 0 | 67 | 682 | 0 | 0 | 74 |
| II-14 | 0 | 2 | 760 | 0 | 0 | 20 |
| П3 | 0 | 0 | 521 | 56 | 0 | 4 |
| П44Т | 0 | 0 | 0 | 473 | 77 | 4 |

Periods are derived from the earliest 4-digit year in start_date, or C19/… century notation
(pre-1918). start_date contains ISO dates (e.g. 2020-01-14), ranges (1927..1929), decades
(1930s) and century forms (C19, late C18). Missing means the tag is absent; unknown means the
tag exists but could not be banded. The expected narrative is visible: II-18/1-511/1-515/II-49/
II-68/II-29/1-510/1-410/II-14 mostly 1956–1994; П44 694 in 1956–1994 and 299 in 1995–2010;
П44Т 473 in 1995–2010 and 77 in 2011+; П44К 22 in 2011+; ГМС-2001 37 in 1995–2010.
Raw global bands and the full 20-series cross-tab are in crosstabs.series_x_start_period.

### 6.3 design:ref x building:architecture — the null finding

Top-20 single-series series: only 1-410 (51 stalinist_neoclassicism), II-14 (2),
И-209А (1) have any architecture value. Everything else is (missing). Globally only 90
design:ref features have architecture, 87 of them stalinist_neoclassicism and 1 brutalist
(the remaining 2 sit below the top-15 architecture columns). building:architecture is not a
usable series label and design:ref is not a usable architecture label. Use D15/visual references
for architectural features; do not learn them from this cross-tab.

### 6.4 Global architecture x period and levels x period (sanity checks for the other fields)

- architecture x start period (top values): stalinist_neoclassicism 246 in 1918–1955,
  82 in 1956–1994, 892 missing; neoclassicism 91 pre-1918, 5 in 1918–1955, 572 missing;
  constructivism 98 in 1918–1955, 327 missing; art_nouveau 26 pre-1918 (114 missing);
  neo-gothic 7 pre-1918; baroque 10 pre-1918. The architecture field tracks pre-1918 /
  Stalinist-era attribution, not modern panel series.
- levels x start period: 5-storey 6,978 in 1956–1994 (plus 306 in 1918–1955); 6–9 storey 5,515
  in 1956–1994; 10–12 storey 3,413 in 1956–1994; 17–24 storey 1,239 in 1956–1994, 1,755 in
  1995–2010, 1,180 in 2011+; missing 4,043 for 5-storey and 759 for 17–24. This matches the
  expected Moscow housing timeline and is an independent check that the period banding works.
- All six cross-tab objects and design_ref_presence_by_architecture are in JSON crosstabs.
  Rows/columns are explicit lists (series_order / columns); no matrix is implied sparse.

## 7. Named designs and non-series labels (not in the top-60 code ranking)

555 design:ref features have no code series but a named design; 13 are plain descriptors.
Named designs are ranked separately in JSON named_design_families (top 30). Top 15:

| # | named design family | features |
|---|---|---|
| 1 | БАШНЯ ВУЛЫХА | 253 |
| 2 | УНИФИЦИРОВАННЫЙ КАРКАС | 80 |
| 3 | МЮ | 71 |
| 4 | И-III-3 | 54 |
| 5 | КОПЭ-М "ПАРУС" | 40 |
| 6 | БС 05-17М | 36 |
| 7 | КТЖС 1П-25 | 30 |
| 8 | КТЖС 2П-25 | 18 |
| 9 | КОПЭ | 17 |
| 10 | БС 08-17К | 10 |
| 11 | БС 07-17М | 8 |
| 12 | БС 09-17К | 7 |
| 13 | КОПЭ-БАШНЯ | 7 |
| 14 | БАШНЯ М-1 | 6 |
| 15 | БС 08-17М | 6 |

Descriptors (non-series, 13 features): ТИП IV 48, ТИП I 46, ТИП II 14, ТИП III 4,
ИНДИВИДУАЛЬНЫЙ ПРОЕКТ 7, ПРОЕКТ АРХИТЕКТОРА … 4, ШКОЛА ПРОЕКТА … 1 (feature counts counted
once per distinct part). These are attributes of a design/typology, not series names; they
are excluded from series rankings but kept in JSON non_series_labels.

## 8. Consequences for D10 / D11 / D12 / D15

1. **Canonical display spellings** that the source data supports by majority: II-18, 1-511,
   1-515, II-49, П44, II-68, II-29, 1-510, 1-410, II-14, П3, П44Т, И-209А, 1605АМ, П30,
   СМ-6, П43, 1-447С, П47, П3М, П46М, СМ-3, II-01, II-67, 1МГ-601. Do not "normalise" П44 to
   П-44 (both occur; П44 is the raw majority head).
2. **Never collapse subseries.** П44 / П44Т / П44К / П44М / П44ТМ, П3 vs П3М, П46 vs П46М,
   II-18 vs II-18-… variants, СМ-3 vs СМ-6 are all separately observed with distinct profiles.
3. **Keep I-prefix and ПЗ unresolved.** 696 features in I-515/I-511/I-510/I-410/I-447/I-335
   are candidate digit-1 variants; D11's alias map merges them by a toggle, D02 does not.
   D10/D11 should keep the "proposed/unsafe" class explicit. If merged, top ranks change
   (1-515 → 2,051). D11 also leaves ПЗ unresolved, consistent with D02.
4. **Multi-valued design:ref is real** (612 features, 142 tokens): count memberships, not only
   single-series. For tiles/profiles, D10 should keep the set of series or flag
   "multiple"; our single-series crosstabs deliberately exclude these 612.
5. **Use levels + start_date for series profiles; do not use architecture.** 21,986 and 20,873
   design:ref features have levels / start_date, but only 90 have architecture.
6. **Named designs & КТЖС/КОПЭ combos need a product decision** before generator keys are
   attached: Башня Вулыха (253) is a real building-type label, not a numeric series; КТЖС-1/2/5/9
   never occur alone in this extract.

## 9. Provenance, network evidence and limitations

**Local data (used):** data/raw/Moscow.osm.pbf (sha256 above), plus read-only context from
MASTER_GOAL_V2.md §6A and the existing repo docs. The scan is reproducible: osmium 4.4.0
SimpleHandler, ways+relations, no location index. JSON generated_at_utc is the only
non-deterministic field; all counts are deterministic. Run the rebuild command above and compare
counts; the JSON contains input.sha256 and all denominators.

**Network evidence (review only; no external data was ingested and no external dataset was
downloaded or copied):**

- OSM Wiki RU:Key:design:ref — https://wiki.openstreetmap.org/wiki/RU:Key:design:ref — states
  design:ref is for типовые серии зданий and its values are chosen according to the official
  series names. This supports keeping official spellings and refusing ad-hoc merges.
- OSM Wiki RU:Proposed features/Типовые серии —
  https://wiki.openstreetmap.org/wiki/RU:Proposed_features/Типовые_серии — defines design:ref
  as the typical project number, minimal, without year/leading zeros, and explicitly says
  start_date is the building year, not the design year. This supports the separate handling
  of start_date (period crosstab) and start_date != design:year.
- Russian Wikipedia "Типовые серии жилых домов" —
  https://ru.wikipedia.org/wiki/Типовые_серии_жилых_домов — a general reference list linked
  from the OSM wiki; used only to confirm the series concept/spellings, not to change counts.
- These are reference-only for D02. Licence/attribution decisions belong to D19; nothing from
  these pages was copied into the data.

**Known limitations (honest):**

- Counts are raw tag carriers; 7 open building ways included, relations not reconciled with
  member ways and building:parts excluded. D01/D03 geometry-validated counts will be lower.
- "Series" is a transparent regex/heuristic boundary (prefix + first designation number,
  optional suffix letters), not a catalogue decision. Variant boundaries (e.g. is "1-515-4"
  a series or variant, "1605АМ-04" vs "1605АМ") are heuristic: 1605АМ takes the 4-digit+letters
  prefix; 1-515 takes prefix+first number. D10 must confirm against official series names.
- design:ref is mapped evidence of variable quality: only 1.35% of building features carry
  building:architecture, many carry none; multiple series, aliases, typos and plain Russian
  labels all occur. No inference from proximity or radius was made.
- building:architecture values (43 raw) are reported as mapped after lower/space cleanup;
  near-duplicates (kitch/kitsch, brutalist/brutalism, modern/modernist) were NOT synonym-merged.
- start_date includes ISO dates, ranges, decades and century notation; period uses the earliest
  4-digit year or century. "missing" and "unknown" are separate everywhere.
- No district/geo cross-tab was produced: geometry is out of scope for this tag-only scan.

---

*End of D02 observations. JSON is authoritative for every number quoted here.*
