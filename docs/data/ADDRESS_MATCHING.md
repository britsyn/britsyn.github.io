# Address matching feasibility — D06 (Phase 0A)

**Task:** D06 Address matching feasibility — BIKE MOSCOW 2.0, Phase 0A (data first).  
**Agent / board task:** d06-address-match / task-6  
**Run date:** 2026-12-22 (Europe/Moscow)  
**Deliverables:**
[address_match_probe.py](../../tools/geo/enrich/address_match_probe.py) ·
[address_matching_sample.json](../../data/enrichment/address_matching_sample.json) ·
this document.

## 0. Verdict

**Exact normalized-address matching to OSM buildings is feasible and becomes the primary address spine; proximity joins are not needed and are explicitly rejected.**

On the current PBF (SHA-256 <code>518ee6f0…d293c9</code>):

- **199,889** OSM building features (ways + multipolygon relations; <code>building:part</code> excluded), **201,048** outer rings.
- **123,279** features (61.67%) carry <code>addr:housenumber</code>; **122,131** (99.07% of them) normalize to a usable exact key.
- **113,994** address keys are unique → one candidate feature each → **high-confidence auto-join** for **105,678** features (52.87% of all buildings) after excluding 25 conflict/multi-value features. Another **8,297** features match through a unique <code>addr:place</code> key → **medium confidence**.
- **3,476 keys are ambiguous**: 8,137 features (4.07% of all; 6.60% of housenumber features) share a normalized key with other distinct building features. **Review only — never auto-pick by distance.**
- **25** features are conflicts / multi-value addresses; **638** have a usable housenumber but no street/place; **504** have a nonstandard housenumber. **76,610** features have no <code>addr:housenumber</code>.
- **No housing-registry join exists**: D04 found 0 of 4 target fields in lawful bulk source and no permitted ГИС ЖКХ / Дом.МинЖКХ access ([HOUSING_REGISTRIES_V2.md](HOUSING_REGISTRIES_V2.md)). Address matching is therefore an **OSM-internal** layer.

The numbers above are reproduced from the PBF by the probe, not copied from prior audit hints.

## 1. Inputs, counting units, preconditions

| Item | Value |
|---|---|
| PBF | <code>data/raw/Moscow.osm.pbf</code> — 85,994,364 bytes |
| PBF SHA-256 | <code>518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9</code> |
| Extract bbox | lon 37.322–37.881, lat 55.566–55.916 (same as <code>build_world.py</code> scope) |
| Scan | pyosmium <code>AreaManager</code> (way + multipolygon relation areas), <code>locations=True</code>, <code>idx="flex_mem"</code>; 113 s wall clock for probe + analysis (machine-dependent) |
| Output | <code>data/enrichment/address_matching_sample.json</code>, 47,521 bytes, 17 real examples |

**Counting units.** A **building feature** is one osmium area object with a <code>building</code> tag and <code>building != no</code> — either a closed way or a multipolygon relation. A **record** is one exported outer ring. D03 proposes the stable record id <code>osm:&lt;way|relation&gt;/&lt;osm_id&gt;#&lt;outer_ring_index&gt;</code> (see [extract_probe.json](../../data/enrichment/extract_probe.json) and its probe). **201,048** outer rings exist over **199,889** features: 373 features have 2 outers, 124 have 3, 56 have 4, 41 have 5, … max 18. All outer rings of one feature share its address; they are record ids of the **same candidate**, not an ambiguity.

**Excluded from candidates.** 30,427 areas carry a <code>building:part</code> tag; 505 of them have <code>addr:housenumber</code> (523 have any core address field). They are not independent address targets — they would duplicate the parent building's address. 5 <code>building=no</code> areas are skipped.

**Tiles are not address-bearing today.** <code>public/world/tiles/*.json</code> v1 buildings store only <code>p,h,s[,n]</code>; there is no address and no source id. This probe measures the PBF-level feasibility; it does **not** claim a join to the exported tile records (baseline <code>stats.json</code>: 198,951; D03's independent accounting reports 198,940). That join needs D03's stable id adopted in the pipeline (see §7).

## 2. Method

1. **Scan** the PBF with osmium area assembly; for every building feature collect address tags, outer-ring count, area-weighted centroid and shoelace area of outer rings (holes ignored in the sample area; diagnostic only).
2. **Normalize** housenumber, street and place conservatively (§3). A key is produced **only when the housenumber fully parses**.
3. **Key** = <code>s:&lt;street_norm&gt;|&lt;house_norm&gt;</code> or <code>p:&lt;place_norm&gt;|&lt;house_norm&gt;</code>. Street keys are tried when <code>addr:street</code> normalizes; place keys only when there is no usable street.
4. **Group** features by exact key. One feature → unique; 2+ distinct features → ambiguous.
5. **Diagnose** ambiguous groups with geometry and <code>addr:city</code> — diagnosis only, never a join rule.
6. **Partition** every building feature into exactly one confidence/outcome tier (sum asserted = 199,889).

### No proximity-only joins

A candidate link requires **equality of the normalized key**. Distance between centroids is computed only to describe ambiguity (are candidates the same footprint? the same settlement?); it never creates, breaks or chooses a link. An ambiguous key stays unresolved and is emitted as a candidate set for review.

### Relation to D05

D05's canonical <code>tools/geo/enrich/address_norm.py</code> was **not present when the probe ran**. It landed at 17:10 and is now frozen at SHA-256 <code>9b78dfc8a6c7a1fecccc126001505466d51979292db1707a29b3a3170d462c0b</code> (unchanged since the recount), with [ADDRESS_NORMALIZATION.md](ADDRESS_NORMALIZATION.md) (sha <code>9f605fad…</code>) and 37 passing tests (<code>test_address_norm.py</code>, sha <code>63bed65a…</code>). The probe itself still reports <code>d06-norm-v1</code>. D05's module exposes <code>normalize_address(housenumber, street, place)</code> / <code>normalize_record(tags)</code> with status + flags and <code>match_key</code> only for <code>status=ok</code>. Its key is a compact JSON array <code>[namespace, group_key, base_kind, house_norm, corpus, structure, letter, extras]</code>; street keys are type-first canonical (<code>ул. Тверская</code> and <code>Тверская ул.</code> → <code>улица тверская</code>); both street+place rows get namespace street + flag <code>both_street_place</code>. Before production export, **replace the prototype with D05's <code>match_key</code> and re-run this probe**; the key serialization and both-street-place treatment must be reconciled.

### D05 canonical cross-check (frozen D05 hash, post-run)

With the frozen D05 module (SHA-256 <code>9b78dfc8…</code>, verified identical before and after the recount; 37 tests OK), the same 199,889-feature set (from this probe's feature list) was re-normalized with D05's <code>normalize_record</code> and grouped by <code>match_key</code>, excluding <code>both_street_place</code> rows from auto-match. Result:

| Tier | d06-norm-v1 probe (JSON) | D05 canonical recount |
|---|---:|---:|
| high unique street | 105,678 | 105,660 |
| medium unique place | 8,297 | 8,354 |
| review ambiguous | 8,137 | 8,179 |
| review conflict/multi | 25 (19 street/place + 6 multi) | 28 (21 both_street_place + 7 multi) |
| unmatched missing street | 638 | 659 |
| unmatched nonstandard housenumber | 504 | 399 |
| no housenumber | 76,610 | 76,610 |
| address keys | 117,470 | 117,530 |
| ambiguous keys / features | 3,476 / 8,137 | 3,495 / 8,179 |

D05 status counts: ok 122,214; missing_group 659; nonstandard 399; multi 7. Namespace among ok: street 113,418; place 8,796. The differences come from parser coverage (D05 accepts a few more forms, e.g. structure-only/comma compounds), street word-order canonicalisation and the softer both-street-place handling. These are a post-run cross-check on this probe's feature set (D05 recount confirmed unchanged against the frozen hash; 37 tests OK), not a re-run of the probe itself: the probe's primary numbers/JSON remain <code>d06-norm-v1</code>. Re-run the probe with D05's <code>match_key</code> before production export.

## 3. Normalization rules (d06-norm-v1)

### Housenumber → <code>house_norm</code>

- NFC, lower-case, <code>ё → е</code>, typographic dashes unified; punctuation removed.
- **Latin lookalikes** in house numbers map to Cyrillic: <code>16 c1 → 16 с1</code>, <code>1A → 1а</code>, <code>25A → 25а</code>.
- Suffix words become tagged components in a fixed order: <code>корпус/корп/кор → к</code>, <code>строение/стр → с</code>, <code>литера/лит → лит</code>, <code>сооружение/соор → соор</code>; bare <code>к/с/л</code> is accepted only when followed by a valid value. Canonical examples: <code>15 к1</code>, <code>119 с70</code>, <code>15 к1 с2</code>.
- <code>владение/влд/вл → prefix "вл"</code> (kept distinct: <code>вл5</code> ≠ <code>5</code>); leading <code>д</code>/<code>дом</code> dropped; <code>/</code> and <code>-</code> compounds preserved (<code>10/12</code>, <code>44-46-46а</code>); letter suffix attached (<code>165б</code>).
- Comma as suffix separator (<code>10, стр. 1</code>) parses as one house; semicolon/comma lists of distinct houses become status **multi** and are never one key. Suffix keyword in a wrong context (e.g. <code>квартал4</code>) is not consumed.
- Anything outside this grammar is **nonstandard** (not forced into a key).

### Street / place → <code>street_norm</code> / <code>place_norm</code>

- NFC, lower-case, <code>ё → е</code>, quotes/punctuation/<code>№</code> removed, whitespace collapsed, common abbreviations expanded: <code>ул→улица</code>, <code>пр-т/пр-кт→проспект</code>, <code>пер→переулок</code>, <code>наб→набережная</code>, <code>б-р/бул→бульвар</code>, <code>пл→площадь</code>, <code>туп→тупик</code>, <code>мкр→микрорайон</code>, <code>кв-л→квартал</code>.
- Word order and street type are preserved: <code>улица Мира</code> ≠ <code>проспект Мира</code>. Place and city names get the same punctuation/case cleanup without abbreviation expansion.

**Measured normalization merges:** 13 keys collapse >1 raw street spelling and 56 keys collapse >1 raw housenumber spelling. Evidence: <code>81 c2</code> + <code>81 с2</code> → <code>81 с2</code>; <code>Большая Черёмушкинская улица</code> + <code>Большая черемушкинская улица</code> → same street; <code>7 корпус 1</code>, <code>7 к.1</code>, <code>7к1</code>, <code>7 к1</code> → <code>7 к1</code>. Full list is not exported; the probe exposes representative <code>normalization_merge</code> cases.

## 4. Coverage (current PBF)

| Measure | Features | % of all 199,889 | % of 123,279 housenumber features |
|---|---:|---:|---:|
| Building features (candidates) | 199,889 | 100.00 | — |
| Has <code>addr:housenumber</code> | 123,279 | 61.67 | 100.00 |
| Housenumber parses (<code>ok</code>) | 122,769 | 61.42 | 99.59 |
| → has usable street key | 113,390 | — | — |
| → place-only usable key | 8,741 | — | — |
| → usable key (street + place) | 122,131 | 61.10 | 99.07 |
| → unique key → high/medium match | 113,994 | 57.03 | 92.47 |
| → ambiguous key (2+ features) | 8,137 | 4.07 | 6.60 |
| Housenumber nonstandard | 504 | 0.25 | 0.41 |
| Housenumber multi-value | 6 | 0.003 | 0.005 |
| Housenumber ok but no street/place | 638 | 0.32 | 0.52 |
| No <code>addr:housenumber</code> | 76,610 | 38.33 | — |

No-housenumber breakdown: 661 street-only, 256 place-only, 1 both, 75,692 neither. Any core address field present: 124,197 features (62.13%).

**Key-level result** (<code>addressKeys</code> = 117,470; street 108,962, place 8,508):

| Candidates per key | Keys | Features |
|---:|---:|---:|
| 1 | 113,994 | 113,994 |
| 2 | 2,778 | 5,556 |
| 3 | 445 | 1,335 |
| 4 | 135 | 540 |
| 5 | 57 | 285 |
| 6 | 32 | 192 |
| 7 | 13 | 91 |
| 8 | 9 | 72 |
| 9 | 4 | 36 |
| 10 | 3 | 30 |
| **ambig total** | **3,476** | **8,137** |

There are 113,994 unique keys; every unique key is exactly one feature (by construction). 656 buildings have <code>addr:housenumber2</code> or <code>addr:street2</code> (576 / 513) — see §6.4.

## 5. Confidence rules (proposed)

Weights are **proposed ordinal confidences, not calibrated probabilities**; review = no automatic assignment.

| Tier | Proposed confidence | Auto-join | Rule | Building features |
|---|---:|---|---|---:|
| <code>high</code> | 0.95 | yes | unique feature for exact normalized **street+house** key; house parsed; street/place agree (or place absent); not multi-value | **105,678** |
| <code>medium</code> | 0.75 | yes | unique feature for exact normalized **place+house** key (<code>addr:place</code>, no street); place is a weaker scope | **8,297** |
| <code>review_ambiguous</code> | — | no | exact key maps to 2+ distinct features; return candidate set for review | **8,137** |
| <code>review_conflict</code> | — | no | <code>addr:street</code> and <code>addr:place</code> disagree after normalization, or housenumber lists distinct houses | **25** |
| <code>unmatched_missing_street</code> | — | no | usable housenumber, neither street nor place | **638** |
| <code>unmatched_nonstandard_house</code> | — | no | housenumber outside grammar | **504** |
| <code>no_housenumber</code> | — | no | no <code>addr:housenumber</code> | **76,610** |
| **total** | | | | **199,889** |

High tier = 52.87% of all building features; high+medium = 56.99%. Suggestion for the export: <code>addr_tier</code> + <code>addr_confidence</code> + <code>addr_method="exact_normalized_key"</code>; for ambiguous keys emit <code>addr_candidates</code> (feature ids) separately, never a single chosen id. Do **not** merge ambiguous candidates; do not use their centroid mean.

## 6. Ambiguity, duplicates, conflicts, missing street

### 6.1 Ambiguous keys (3,476 keys / 8,137 features)

Spatial diagnosis (minimum pairwise centroid distance in a group):

| Min pair distance | Groups |
|---|---:|
| &lt; 5 m | 30 |
| 5–15 m | 130 |
| 15–50 m | 775 |
| 50–200 m | 741 |
| ≥ 200 m | 1,800 |

- **&lt; 15 m (160 groups): probable duplicate/split OSM footprints or same-site outbuildings.** Example <code>s:амурская улица|9/6 с16а</code>: <code>way/1191430563</code> and <code>way/1193090986</code>, both area 673.6 m², identical centroid (0.0 m distance) — a duplicated footprint. Example <code>s:родниковая улица|5 с2</code>: <code>way/129537882</code> and <code>relation/18271757</code>, both 13,683.4 m², same centroid, city Москва — a way/relation duplicate pair. **Do not auto-pick.**
- **Far groups (≥ 200 m: 1,800): likely the same street name in different settlements, or a shared address among several buildings.** Example <code>s:лесная улица|3</code> has 10 candidates, max distance 40,119.8 m, with cities Дзержинский / Реутов / Зимёнки / Сосенки. Example <code>s:центральная улица|60</code> has 6 candidates in Красногорск / Румянцево.
- **City scoping:** 275 ambiguous groups have ≥2 different <code>addr:city</code> values; 369 groups are same-city on every candidate; 2,832 have a missing/partial city. Only **129** groups have a city on **every** candidate and would split into singletons by city. City is absent for most features, so it cannot be a required key component; it is a review aid. Do not add city heuristically.
- Ambiguity also mixes feature types: some groups include a multipolygon relation among ways (e.g. <code>s:центральная улица|3</code> includes <code>relation/7364988</code>). Relation outer-ring records must be grouped under the same feature candidate.

**Duplicate summary:** (a) 3,476 ambiguous keys are "one address, several distinct features"; (b) 160 groups are spatially co-located (<15 m, likely duplicate geometry); (c) 56 keys have multiple raw housenumber spellings and 13 keys multiple raw street spellings (normalization merges — not conflicts); (d) 4 features have a secondary <code>addr:housenumber2</code> that equals the primary normalized key. No OSM geometry deduplication was applied here.

### 6.2 Conflicts (25 features)

- **19 street/place conflicts** where <code>addr:street</code> and <code>addr:place</code> differ after normalization. Examples: <code>way/1281162212</code>: street <code>12-й просек</code> vs place <code>Немчиновка</code>; <code>way/111461779</code>: street <code>микрорайон Эдальго</code> vs place <code>ЖК «Эдальго»</code>; <code>way/1468721973</code>: <code>Большой Трёхгорный переулок</code> vs <code>Землино</code>. Some may be a settlement plus a street; the normalizer cannot decide — **review, no auto-match**.
- **6 multi-value housenumbers**: <code>32;3</code>, <code>24;4</code>, <code>2А; 2В; 2Д</code>, <code>вл20 к1,2,3</code>, <code>7А с3,4</code>, <code>85А, 85Б</code>. Example <code>relation/17568703</code> has <code>addr:housenumber=32;3</code> and a multi-valued street too. Never collapse to one key.
- 3 buildings with both street and place that normalize to the same value are treated as agreeing, not conflicting.

### 6.3 Missing street / nonstandard housenumber

- **638** usable housenumbers have neither street nor place: e.g. <code>way/31519796</code>, <code>addr:housenumber=1</code>, <code>addr:city=Королев</code>. A bare number is not matchable — no scope.
- **504** nonstandard housenumbers: e.g. <code>way/37375045</code> — <code>116-й квартал, к12</code> (quarter-based, street <code>улица Кирова</code>, Люберцы); also suffix-without-base (<code>к5</code>, <code>с3</code>, <code>ст4</code>), <code>проспект Андропова</code> in the housenumber field (likely a tagging error), etc. They stay unresolved.
- **661** street-only and **256** place-only features (no housenumber) cannot be matched to a house number at all.

### 6.4 Secondary addresses (multi-address buildings)

576 features have <code>addr:housenumber2</code>, 513 have <code>addr:street2</code> (656 either). 647 secondary links parse; 4 equal the primary key; 643 are distinct links → 609 distinct secondary keys, 598 of them unique, 11 collide with a primary key. Merging them as extra candidate keys for the same feature: **114,570 unique keys = +587 new / −11 lost = net +576** over the 113,994 primary unique keys. Example <code>way/61157806</code>: primary <code>1-й Амбулаторный проезд|2</code>, secondary <code>1-й Амбулаторный проезд|2/6</code>. Proposal: index both as **medium** (<code>addr:source=secondary</code>), do not include in the primary coverage figure until reviewed.

## 7. Integration proposal (for D18 / tile export)

1. **Adopt D03 stable ids first.** Without <code>id</code> on tile records, an address layer cannot be joined back reliably (centroid/ring-hash fallback is ambiguous). D03's format: <code>osm:&lt;way|relation&gt;/&lt;id&gt;#&lt;outerIndex&gt;</code>, constructed for all 201,048 outer rings; D03 reports 198,940 records exported after its filters (the baseline stats.json says 198,951 — a small accounting difference outside D06's scope).
2. **Use D05's canonical normalizer** to build the same <code>s:</code>/<code>p:</code> keys; re-run this probe and reconcile counts. Keep the raw fields for audit.
3. **Export per building record** (proposal, to agree with D18 schema): <code>addrKey</code>, <code>addrTier</code>, <code>addrConfidence</code>, <code>addrMethod="exact_normalized_key"</code>, <code>addrSource="osm"</code>, <code>addrPbfSha256</code>. For ambiguous keys: no auto <code>addrKey</code>; instead <code>addrCandidates=[{osm, stableId, key}]</code> + <code>addrTier="review_ambiguous"</code>.
4. **Propagate feature-level result to all its outer records.** One address candidate = one feature; all its <code>#i</code> record ids share the tier.
5. **Never** use centroid distance to supplement or choose links. If a future source (e.g. FIAS via a lawful route) supplies addresses, still require exact normalized key plus an independent spatial check; flag ambiguous candidates for review.
6. **Review queue:** 8,137 ambiguous features (3,476 keys, top 15 exposed in the JSON), 25 conflict/multi-value, 638 missing street, 504 nonstandard. Manual or secondary-source review only.
7. **Optional safe gains:** 129 city-resolvable ambiguous groups (only when every candidate has city and cities are distinct), 576 net secondary-address links; both need a documented rule before use.

**Blocker/status:** all three deliverables are complete; integration into exported tiles is **not** done here and is blocked on (a) D03 stable ids being added to tile export, (b) D05 canonical normalizer being published, (c) D18 schema owner adopting fields and re-running the probe.

## 8. Reproduce and verification

Run from the repository root (needs the existing <code>.venv</code> with pyosmium; current runtime 113 s):

    .venv/bin/python tools/geo/enrich/address_match_probe.py \
        --pbf data/raw/Moscow.osm.pbf \
        --out data/enrichment/address_matching_sample.json

The probe asserts that the tier partition equals 199,889 and derives every count from the scan. JSON includes <code>generated</code> and <code>runtimeSeconds</code> (the only non-deterministic fields); the PBF SHA-256 and <code>normVersion</code> identify the input and method. Sample JSON is 47.5 KB and contains <code>counts</code>, <code>keyStats</code>, <code>coverage</code>, <code>confidence</code>, <code>ambiguity</code>, <code>conflicts</code>, <code>multiAddress</code>, <code>findings</code>, <code>limitations</code> and 17 real <code>samples</code>.

**17 sample categories** (all real OSM ids, coordinates and areas in the JSON): unique street normalized (Latin c lookalike, way/23170575), unique street (way/22882470), unique relation with 2 outer rings (relation/7574874, stable ids <code>#0</code> and <code>#1</code>), unique владение (way/22942529), unique place (way/26804104), ambiguous co-located duplicate (2 ways, 0.0 m), ambiguous different cities (6 candidates), ambiguous largest group (10 candidates), ambiguous same city (way+relation duplicate), ambiguous with relation (10 candidates), conflict street/place (way/111461779), missing street (way/31519796), nonstandard housenumber (way/37375045), multiple housenumbers (relation/17568703), secondary-address unlock (way/61157806), normalization merge (3 features), normalization merge street (2 features).

Quick check after regeneration:

    .venv/bin/python -c "import json; d=json.load(open('data/enrichment/address_matching_sample.json')); print(sum(d['confidence']['tierCounts'].values()), d['counts']['buildingFeatures']); print(d['coverage'])"

## 9. Limitations

- Counts are **raw PBF building features**, before <code>build_world.py</code>'s 12 m² filter, tiling/clipping and ring simplification. The baseline <code>stats.json</code> has 198,951 exported records (D03: 198,940); per-record numbers must be recomputed after the D03 stable-id join. No per-tile counts claimed.
- Sample <code>areaM2</code> is outer-ring shoelace area (holes ignored), diagnostic only; not the exported record area.
- The normalizer is the self-contained <code>d06-norm-v1</code> prototype, not D05's canonical implementation; key serialization must be reconciled. D05 is now frozen (address_norm.py sha256 <code>9b78dfc8…</code>, 37 tests OK); the D05 recount in §2 is a post-run cross-check, not a full probe re-run.
- <code>addr:city</code> is absent for most features (28,963 Москва plus suburbs out of 123,279), so city cannot be required in the key; city scoping is a review diagnostic.
- Address-tagged nodes / POIs without a building tag are not in this target set; linking them to buildings is explicitly out of scope (would risk proximity-only joins).
- No external dataset (Moscow Open Data addresses, FIAS, etc.) was used; D04 found no usable housing-registry join.
- Confidence values (0.95 / 0.75) are proposed ordinal weights; they are **not calibrated** and no ground-truth precision estimate was measured. "High" means "one exact normalized-key candidate exists", not "verified correct".

## 10. Handoff / next steps

1. D05: publish <code>address_norm.py</code> + ADDRESS_NORMALIZATION.md; D06 re-run with canonical keys.
2. D03/D16 pipeline: add stable <code>id</code> to building tile records; then D18 export address fields from this index and re-run the probe against exported records (report per-tile coverage).
3. D18: include <code>addrKey</code>/<code>addrTier</code>/<code>addrConfidence</code>/<code>addrCandidates</code> and provenance; keep ambiguous/conflicts out of auto-join.
4. D20 gate: use the 17 sample cases and tier partition as a reproducibility check; confirm the counts from the PBF hash above.
5. Do not use proximity-only joins. Do not auto-resolve the 3,476 ambiguous keys, the 19 street/place conflicts or the 6 multi-value houses.
