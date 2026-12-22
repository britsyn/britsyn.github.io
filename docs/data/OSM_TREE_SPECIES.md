# OSM tree species and vegetation tags audit

**BIKE MOSCOW 2.0 · Phase 0A · task-36 · `osm-trees`** — 2026-12-22 · data-only (graphics frozen).

| | |
|---|---|
| Raw input | [`data/raw/Moscow.osm.pbf`](../../data/raw/Moscow.osm.pbf) — 85,994,364 bytes · sha256 `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9` · header timestamp `2026-12-19T00:00:00Z` · bbox 37.322–37.881 E, 55.566–55.916 N |
| Structured output | [`data/enrichment/osm_tree_species.json`](../../data/enrichment/osm_tree_species.json) — 139,285 bytes, 5,414 lines of counts, tables and district rows |
| Script | [`tools/geo/enrich/audit_trees.py`](../../tools/geo/enrich/audit_trees.py) — pyosmium 4.4.0, shapely 2.2.0 |
| Rebuild | `.venv/bin/python tools/geo/enrich/audit_trees.py` — 21 s warm (147 s cold), read-only scan |
| Licence | © OpenStreetMap contributors, ODbL 1.0 — <https://www.openstreetmap.org/copyright> |

Everything numeric below is produced by that script from that PBF (one run, 2026-12-22). No tiles, source files or graphics were changed. Design-proposal values are the only non-OSM numbers and are labelled as such.

---

## 0. Verdict in one screen

- **40,673 `natural=tree` nodes** exist in the extract. Attribute coverage is thin: **45.81 %** have `leaf_type`, **8.57 %** have any species/genus/taxon identity, and only **28 nodes (0.069 %)** have a `name`.
- All ten required taxa (Birch, Linden, Maple, Poplar, Oak, Pine, Spruce, Willow, Chestnut, Rowan) have direct OSM genus/species evidence — but only **1,183 nodes** match any of them. OSM alone cannot supply species for the other ~97 % of nodes; use a deterministic fallback.
- **3,076 `natural=tree_row` ways = 268.7 km** (7,979 row nodes). 1,671 ways (54.3 %) carry `leaf_type`, 425 `genus`, 68 `species`, 9 `name`; 301 ways match a required taxon.
- **75,194 green polygons = 549.01 km²**: park 137.26 km², forest/wood 259.52 km², grass/meadow 110.23 km², garden 14.51 km², recreation/pitch 27.49 km². This matches the shipped pipeline (548.66 km² / 75,201 areas) within 0.06 %.
- **Highway verge is not tagged.** A probe of 7,328 ways carrying any of 10 verge/vegetation keys found **0 highway ways** and **0 `verge=*` ways**. Street tree rows are mapped separately as `natural=tree_row`.
- **District deficits** (111 `admin_level=8` districts, 924.7 km²): mapped node density is 42.52 nodes/km² overall and extremely clustered (Останкинский 543.41 and Тверской 529.76 nodes/km² hold 26.2 % of all nodes). **27 districts** fall in the bottom density quartile (≤ 2.64 nodes/km²), **27** in the bottom green-share quartile (≤ 14.62 %), and **15** are mapping priorities (low density despite green share above the 25.84 % median).
- Existing `data/processed/stats.json` counts **276,843 trees** — that is the seeded scatter, not surveyed trees, and its 2-species hash is unrelated to OSM. Compare it against 40,673 real `natural=tree` nodes only with that caveat.

---

## 1. Method

| Pass | Unit | How |
|---|---|---|
| Tree nodes | OSM node, `natural=tree` | `osmium.FileProcessor` + C++ `TagFilter`; all 40,673 node tags read once. |
| Tree rows | OSM way, `natural=tree_row` | `FileProcessor.with_locations()`; projected length from node coordinates. |
| Green/forest | osmium Area (closed way + multipolygon relation) | `osmium.SimpleHandler.area()` with `locations=True, idx='flex_mem'`; class from `tools/geo/water.py::green_class()`: 0 park, 1 forest/wood, 2 grass/meadow, 3 garden, 4 recreation/pitch. |
| Districts | `boundary=administrative` + `admin_level=8` relation | Assembled by the same AreaManager pass; 111 district polygons; planar projected area in metres. |
| District join | points / rows / green | trees & rows: centroid point-in-polygon (`STRtree`); green: exact shapely intersection, split by district. |
| Verge probe | OSM way with any of `verge, tree, trees, tree_row, species, genus, leaf_type, leaf_cycle, plant:source, grass` | `KeyFilter`; test for a `highway` tag. |

Tag semantics: [natural=tree](https://wiki.openstreetmap.org/wiki/Tag:natural%3Dtree), [species](https://wiki.openstreetmap.org/wiki/Key:species), [genus](https://wiki.openstreetmap.org/wiki/Key:genus), [leaf_type](https://wiki.openstreetmap.org/wiki/Key:leaf_type), [natural=tree_row](https://wiki.openstreetmap.org/wiki/Tag:natural%3Dtree_row), [taxon](https://wiki.openstreetmap.org/wiki/Key:taxon), [verge](https://wiki.openstreetmap.org/wiki/Key:verge).

**Taxon matching** for the 10 required taxa: regex over `species`, `genus`, `taxon`, `species:en`, `genus:en` after lower-casing, diacritic stripping and Cyrillic-homoglyph folding (e.g. `Bétula`/`Bétula`, `Pínus`, `Рadus`), plus `species:ru`, `genus:ru`, `taxon:ru` for Russian names. This is a transparent heuristic; it is not a botanical verification. A record can match more than one required taxon (Chestnut = Aesculus + Castanea).

---

## 2. `natural=tree` nodes — what is actually tagged

### 2.1 Coverage

| Tag / evidence | Nodes | % of 40,673 |
|---|---:|---:|
| `natural=tree` | 40,673 | 100.00 |
| `leaf_type` | 18,633 | 45.81 |
| `leaf_cycle` | 15,604 | 38.36 |
| `genus` | 3,273 | 8.05 |
| `species` | 417 | 1.03 |
| `taxon` | 379 | 0.93 |
| `name` | 28 | 0.069 |
| any species/genus/taxon field (union) | **3,487** | **8.57** |
| `height` | 553 | 1.36 |
| `denotation` | 2,008 | 4.94 |
| `start_date` | 285 | 0.70 |

Read as: **named-tree coverage is 28 / 40,673 = 0.0688 %** (27 distinct names). These are mostly individual historic/landmark trees — e.g. `Дуб черешчатый` ×2, `500-летний дуб`, `600-летний дуб`, `Пушкинский дуб`, `Тополь-патриарх`, `Букетная липа` — not a species labelling convention. A `name` value is not a taxa field and must never be used as one.

### 2.2 `leaf_type` / `leaf_cycle` (the only broad-coverage class evidence)

| `leaf_type` | Nodes | share of leaf-typed |
|---|---:|---:|
| broadleaved | 16,781 | 90.06 % |
| needleleaved | 1,840 | 9.87 % |
| mixed | 6 | 0.03 % |
| leafless | 6 | 0.03 % |

`leaf_cycle`: deciduous 14,384 · evergreen 1,218 · semi_deciduous 1 · semi_evergreen 1 (15,604 total).

### 2.3 Species and genus distribution (raw values, top of head)

| `species` (raw, as mapped) | n | | `genus` (raw) | n |
|---|---:|---|---|---:|
| Quercus robur | 60 | | Malus | 1,634 |
| Prunus cerasus | 59 | | Betula | 235 |
| Tilia cordata | 49 | | Prunus | 214 |
| Betula pendula | 44 | | Picea | 125 |
| domestica | 21 | | Pyrus | 123 |
| Рadus maackii (Rupr.) | 17 | | Tilia | 113 |
| cerasus | 14 | | Quercus | 111 |
| Aesculus hippocastanum | 12 | | Pinus | 92 |
| Picea pungens | 10 | | Acer | 91 |
| Acer platanoides | 9 | | Populus | 59 |
| Pyrus communis | 9 | | Salix | 53 |
| Larix decidua | 8 | | Thuja | 43 |
| Pinus sylvestris | 7 | | Larix | 42 |
| Fraxinus excelsior | 6 | | Aesculus | 30 |
| Picea obovata | 6 | | Padus | 26 |
| Thuja occidentalis | 6 | | Pínus | 25 |
| Tilia × europaea | 6 | | Prúnus | 24 |
| Acer negundo | 4 | | Syringa | 23 |
| Quercus rubra | 4 | | Populus Tremula | 20 |
| Cerasus | 4 | | Sorbus | 20 |

The raw distribution is not normalised: diacritic variants (`Pínus` 25, `Prúnus` 24, `Quércus` 13, `Bétula` 2), a typo (`Tilla` 8), mixed Latin/Cyrillic homoglyphs (`Рadus`), bare epithets (`domestica`, `cerasus`) and free text all occur. **Malus (apple, 1,634) alone is 50 % of all genus-tagged nodes** — orchard/yard trees, not one of the 10 required taxa. `Prunus` 214 and `Pyrus` 123 are next; neither is required. Any per-species count used downstream should go through the same normalisation step as the script, not raw `value` strings.

Full top-60 lists, Russian fields (`species:ru`, `genus:ru`, `taxon:ru`) and the complete tag-presence counter are in `tree_nodes` of the JSON.

`denotation` (2,008 nodes): urban 1,564 · avenue 219 · street 89 · single 65 · natural_monument 32 · landmark 29 · park 10. Only 0.76 % of nodes are explicitly avenue/street trees; therefore the point layer cannot be read as a street-tree census.

Other `natural=*` point vegetation found in the same node pass: `shrub` 290 nodes. No `shrubbery`/`tree_group` nodes.

---

## 3. `natural=tree_row` ways

| Metric | Value |
|---|---:|
| Ways | 3,076 |
| Projected length | 268.7 km |
| Row nodes | 7,979 |
| With `leaf_type` | 1,671 (54.3 %) |
| With `genus` | 425 (13.8 %) |
| With `species` | 68 (2.2 %) |
| Identified by any species/genus/taxon field | 496 (16.1 %) |
| With `name` | 9 (0.29 %) |
| Matching a required taxon | 301 (9.8 %) |

`leaf_type` on rows: broadleaved 1,360 · needleleaved 258 · mixed 53. Top row genera: Tilia 55, Betula 44, Populus 40, Larix 35, Picea 31, Tilla 31, Malus 25, Lárix 23, Abies 22, Thuja 20, Crataégus 15, Sorbus 15, Acer 12, Bétula 12, Fraxinus 6, Tília 6, Salix 5, Pinus 4. Top row species: Larix decidua 15, `Populus alba, f. 'Raket'` 9, `petula` 7, Acer platanoides 6, Betula pendula 6, Cerasus 5, Aesculus hippocastanum 3+2, Pinus sylvestris 2, Quercus rubra 2.

Only four row names exist: `Восточный тополиный ряд` ×4, `Северная тополино-еловая обсадка` ×2, `Туи с Кавказа` ×2, `Аллея энергетиков` ×1. Rows are linear ways; they are counted as ways and metres, **not** individual trees (no node-count inference is made here).

---

## 4. Green polygons and forest tags

| green_class | Meaning | Polygons | Area, km² | Share |
|---|---|---:|---:|---:|
| 0 | park | 1,303 | 137.26 | 25.0 % |
| 1 | forest / wood | 15,396 | 259.52 | 47.3 % |
| 2 | grass / meadow | 32,336 | 110.23 | 20.1 % |
| 3 | garden | 400 | 14.51 | 2.6 % |
| 4 | recreation / pitch | 25,759 | 27.49 | 5.0 % |
| **total** | | **75,194** | **549.01** | 100 % |

Forest/wood alone is 259.52 km² = 47.3 % of all green polygon area. `natural=wood` dominates the forest class, not `landuse=forest`.

**Forest/green tag carriers** (way / relation counts from a `TagFilter` pass — a way and its enclosing multipolygon can both be counted, so these are tag-carrier counts, not unique features):

| Tag | Ways | Relations |
|---|---:|---:|
| `natural=wood` | 13,103 | 2,231 |
| `landuse=forest` | 99 | 16 |
| `natural=scrub` | 837 | 288 |
| `natural=grassland` | 765 | 577 |
| `natural=shrubbery` | 400 | 0 |
| `natural=wetland` | 313 | 100 |
| `leisure=park` | 793 | 536 |
| `landuse=grass` | 21,398 | 7,508 |
| `leisure=garden` | 154 | 48 |
| `landuse=recreation_ground` | 165 | 7 |
| `landuse=cemetery` | 30 | 53 |
| `landuse=orchard` | 49 | 14 |

Named forest/wood polygons are sparse: `Бутовский лесопарк` 3, `Яблоневый сад` 3, `Лианозовский парк` 2, `Салтыковский лесопарк` 2, then singles such as `Битцевский лес`, `Алтуфьевский лесопарк`, `Берёзовая роща`. Green polygons with `leaf_type`: broadleaved 4,721 · mixed 737 · needleleaved 328 (5,786 areas).

**Cross-check with the shipped pipeline** (`data/processed/stats.json`): pipeline green = 86,566 records / 75,201 area objects / 548.66 km². This audit's independent area pass gives 75,194 polygons / 549.01 km² — difference 7 areas / +0.35 km² (0.06 %), consistent (the pipeline applies clipping/minimum-area rules). The pipeline's `counts.trees` = **276,843** is a seeded scatter inside green polygons (its own note says so) and does not use any `natural=tree` node, species or genus field. Treat 40,673 as the surveyed-point layer and 276,843 as a procedural layer; never present the latter as measured trees.

---

## 5. Highway verge probe — a negative result

A `KeyFilter` over all ways for the keys `verge, tree, trees, tree_row, species, genus, leaf_type, leaf_cycle, plant:source, grass`:

- **7,328 ways** carry any of these keys;
- **0** of those ways have a `highway=*` tag;
- **0** ways carry a `verge=*` key (the top hits are `leaf_type` on wood polygons and `genus` on tree rows).

Conclusion: **there is no highway-verge vegetation tagging in this extract**. Do not invent a verge width from OSM. The usable street-tree evidence is the separate `natural=tree_row` layer (268.7 km) and green polygons. If a verge layer is needed later it must be derived spatially (e.g. green polygon ↔ road adjacency), not from a tag that does not exist here.

---

## 6. Per-district deficits

111 `admin_level=8` boundary relations present in the extract were assembled (names include `район ...`, English names where tagged). Their total area is **924.7 km²**. Of 40,673 tree nodes, **39,319 (96.7 %) fall inside a district**; 1,354 (3.3 %) do not. 2,768 / 3,076 tree rows (90.0 %) are inside a district (30.6 km of rows outside). Green: 370.1 km² assigned (40.03 % of district area), 178.9 km² (32.6 %) outside any district. Districts absent from the extract bbox are not assessed.

**Cross-check:** the independent [district boundaries audit](DISTRICT_BOUNDARIES.md) (task-25) reports the same **111 complete** `admin_level=8` districts totalling 924.65 km²; it additionally found 5 clipped fragments and 4 unresolved districts (excluded here because the AreaManager could not assemble a complete polygon). This audit's set matches: 111 districts, 924.7 km².

### 6.1 Definitions (also in JSON `district_deficits.definition`)

- `treeNodeDensityPerKm2` = `natural=tree` nodes / district area km². **Mapped point evidence, not a field census.**
- `greenSharePct` = green_class polygon area intersecting the district / district area. It is **gross** intersection area; overlapping OSM green polygons (e.g. park + wood) can push a share above 100 % (Останкинский 107.82 %, Измайлово 142.68 %). Do not read those as physical coverage — the districts' forest/park areas are real and large.
- `lowTreeDensityFlag` = bottom quartile of density (≤ **2.64** nodes/km²; 27 districts).
- `lowGreenShareFlag` = bottom quartile of green share (≤ **14.62 %**; 27 districts); `plantingPriorityFlag` is the same set.
- `mappingPriorityFlag` = low tree density **and** green share ≥ median **25.84 %** (15 districts): mapped green space exists, but almost no point trees are recorded there.
- `treeDensityRank` 1 = lowest density. Full 111-row table is in JSON `district_deficits.districts`.

**Citywide:** 42.52 nodes/km² over the 111 districts; green share 40.03 %. Bottom density quartile ≤ 2.64 nodes/km²; green-share median 25.84 %.

### 6.2 Lowest 15 districts by mapped tree-node density

| District | tree nodes | nodes/km² | green % | tree rows | row km |
|---|---:|---:|---:|---:|---:|
| район Бирюлёво Западное | 0 | 0 | 16.72 | 0 | 0 |
| район Ховрино | 0 | 0 | 31.87 | 2 | 0.05 |
| Нижегородский район | 2 | 0.27 | 7.3 | 20 | 1.72 |
| Обручевский район | 2 | 0.33 | 31.96 | 0 | 0 |
| район Восточное Измайлово | 2 | 0.53 | 66.27 | 3 | 0.57 |
| район Чертаново Южное | 6 | 0.66 | 27.62 | 2 | 0.14 |
| район Перово | 7 | 0.71 | 10.96 | 5 | 0.91 |
| район Чертаново Центральное | 5 | 0.73 | 16.21 | 0 | 0 |
| район Куркино | 6 | 0.78 | 45.65 | 22 | 1.65 |
| район Тёплый Стан | 7 | 0.84 | 78.07 | 0 | 0 |
| район Капотня | 7 | 0.87 | 16.53 | 0 | 0 |
| район Текстильщики | 5 | 1.04 | 18.86 | 1 | 0.04 |
| район Метрогородок | 36 | 1.31 | 84.46 | 27 | 5.24 |
| район Коптево | 7 | 1.46 | 6.93 | 4 | 0.38 |
| район Кузьминки | 12 | 1.51 | 71.58 | 2 | 0.14 |

### 6.3 Mapping priorities — low density but green share above the 25.84 % median (15)

| District | tree nodes | nodes/km² | green % |
|---|---:|---:|---:|
| район Ховрино | 0 | 0 | 31.87 |
| Обручевский район | 2 | 0.33 | 31.96 |
| район Восточное Измайлово | 2 | 0.53 | 66.27 |
| район Чертаново Южное | 6 | 0.66 | 27.62 |
| район Куркино | 6 | 0.78 | 45.65 |
| район Тёплый Стан | 7 | 0.84 | 78.07 |
| район Метрогородок | 36 | 1.31 | 84.46 |
| район Кузьминки | 12 | 1.51 | 71.58 |
| район Братеево | 14 | 1.86 | 48.49 |
| район Щукино | 15 | 1.89 | 32.5 |
| район Чертаново Северное | 12 | 1.95 | 25.84 |
| район Котловка | 8 | 2.04 | 39.72 |
| район Ново-Переделкино | 26 | 2.23 | 43.2 |
| район Левобережный | 16 | 2.5 | 39.52 |
| район Митино | 33 | 2.64 | 40.86 |

This is the clearest deficit signal: Восточное Измайлово (66.27 % green) has 2 tree nodes; Тёплый Стан (78.07 %) has 7; Метрогородок (84.46 %, mostly forest) has 36. The district polygons contain the trees, but point mapping stops at the district edge. These are **under-mapped**, not treeless.

### 6.4 Planting priority — lowest 15 districts by green share

| District | green % | nodes/km² | green km² |
|---|---:|---:|---:|
| Южнопортовый район | 4.26 | 2.42 | 0.19 |
| район Замоскворечье | 5.15 | 103.91 | 0.22 |
| район Арбат | 5.74 | 145.19 | 0.12 |
| Красносельский район | 5.77 | 79.03 | 0.29 |
| район Соколиная Гора | 6.16 | 7.37 | 0.48 |
| район Коптево | 6.93 | 1.46 | 0.33 |
| Нижегородский район | 7.3 | 0.27 | 0.54 |
| Бутырский район | 7.85 | 62.01 | 0.39 |
| Рязанский район | 8.02 | 6.29 | 0.51 |
| Алтуфьевский район | 9.08 | 106.09 | 0.3 |
| район Печатники | 9.53 | 3.16 | 1.75 |
| Нагорный район | 9.78 | 32.72 | 0.52 |
| район Марьина Роща | 10.05 | 31.48 | 0.47 |
| Савёловский район | 10.44 | 8.72 | 0.28 |
| район Черёмушки | 10.47 | 5.7 | 0.57 |

Note the contrast: Замоскворечье and Арбат have low green share but the highest mapped node density (103.91 and 145.19 nodes/km²) — central point mapping is good even where green cover is small. Five districts are in both bottom quartiles.

### 6.5 Where the mapped trees actually are — top 6 districts by density

| District | tree nodes | nodes/km² | green % | tree rows |
|---|---:|---:|---:|---:|
| Останкинский район | 6792 | 543.41 | 107.82 | 36 |
| Тверской район | 3854 | 529.76 | 20.33 | 21 |
| Хорошёвский район | 2122 | 249.03 | 23.75 | 24 |
| район Якиманка | 1073 | 224.65 | 45.98 | 84 |
| Мещанский район | 925 | 205.68 | 18.49 | 20 |
| район Марфино | 418 | 199.28 | 17.27 | 2 |

Останкинский (6,792) + Тверской (3,854) = **10,646 nodes = 26.2 % of all 40,673**. Останкинский's 107.82 % green share is a gross-area artefact of overlapping green polygons, not a physical 108 % cover. Distribution is clearly mapping-effort driven; use the district table as a prioritisation hint, not as a canopy statistic.

Identified (species/genus/taxon) share among assigned nodes is 8.69 %; several districts with hundreds of nodes have 0 % identification (Алтуфьевский 0/349, Бескудниковский 0/599, Даниловский 0/672, Арбат 0/301, Нагорный 0/174). Species assignment will be fallback-heavy nearly everywhere.

---

## 7. Species palette for the 10 required taxa

Required taxa are exactly those in MASTER_GOAL_V2 §4 TEAM E 061: Birch, Linden, Maple, Poplar, Oak, Pine, Spruce, Willow, Chestnut, Rowan. `observedTreeNodes` + `observedTreeRows` are regex matches over the fields listed in §1; `share` = share of the 1,484 entities matching any required taxon. **Rows are not trees** — the total is an evidence indicator, not a population. Counts overlap only if a record names two required genera.

### 7.1 Observed evidence

| Taxon | RU | Latin (matching) | tree nodes | row ways | total | share | leaf_type on matched nodes |
|---|---|---|---:|---:|---:|---:|---|
| birch | Берёза | Betula spp. | 260 | 58 | 318 | 21.4 % | broadleaved 251 · unknown 9 |
| linden | Липа | Tilia spp. | 138 | 100 | 238 | 16.0 % | broadleaved 99 · unknown 39 |
| spruce | Ель | Picea spp. | 168 | 32 | 200 | 13.5 % | needleleaved 160 · unknown 8 |
| oak | Дуб | Quercus spp. | 152 | 3 | 155 | 10.4 % | broadleaved 141 · unknown 11 |
| pine | Сосна | Pinus spp. | 134 | 8 | 142 | 9.6 % | needleleaved 132 · unknown 2 |
| poplar | Тополь | Populus spp. | 87 | 41 | 128 | 8.6 % | broadleaved 81 · unknown 6 |
| maple | Клён | Acer spp. | 103 | 18 | 121 | 8.2 % | broadleaved 78 · unknown 25 |
| willow | Ива | Salix spp. | 66 | 10 | 76 | 5.1 % | broadleaved 56 · unknown 10 |
| chestnut | Каштан | Aesculus hippocastanum / Castanea spp. | 53 | 16 | 69 | 4.6 % | broadleaved 48 · unknown 5 |
| rowan | Рябина | Sorbus spp. | 22 | 15 | 37 | 2.5 % | broadleaved 22 |

Chestnut = Aesculus (30 genus nodes) + Castanea (12); both observed genera are kept under the required English label. The observed ordering is **not** a planting recommendation: it reflects which trees mappers chose to identify (Malus 1,634 — not required — would top any raw list). Use it only as evidence weighting.

### 7.2 Proposed visual palette — DESIGN PROPOSAL, not measured

Hex values, height ranges and silhouettes are proposals for the future tree generator, grounded in the usual appearance of each genus; **they are not derived from OSM**. Observed counts above are the only OSM-derived part.

| Taxon | crown hexes (3) | trunk hexes (2) | silhouette | height, m |
|---|---|---|---|---|
| Birch | `#6d8f45` `#88a65a` `#a8bd6b` | `#ddd8ca` `#3b3a33` | narrow oval, airy weeping tips | 12–22 |
| Linden | `#3d672f` `#577d38` `#719045` | `#4c3c2c` `#5d4a37` | broad rounded / heart-shaped, dense | 15–25 |
| Maple | `#4b7a2f` `#658e3b` `#84a54b` | `#4a3d2f` `#5d4d3a` | rounded, dense, lobed canopy | 12–22 |
| Poplar | `#5b8340` `#759b4f` `#8fae5c` | `#b6b1a2` `#4c4438` | tall columnar / fastigiate | 20–35 |
| Oak | `#3a5d2a` `#507436` `#68863f` | `#3c3026` `#554536` | wide spreading, heavy limbs | 15–25 |
| Pine | `#2c5635` `#3e6a3d` `#557c48` | `#8a5a3a` `#5a3e2a` | tall, open irregular crown | 18–30 |
| Spruce | `#214a31` `#2e5c3b` `#3b6c48` | `#4a3a2b` `#5c4936` | tight conical, tiered branches | 15–30 |
| Willow | `#6a8b4a` `#84a15d` `#9fb673` | `#5a4a3b` `#6d5a47` | broad, drooping / weeping | 10–20 |
| Chestnut | `#3a682e` `#4f7b36` `#688e45` | `#4b3d30` `#5c4b3a` | broad rounded, large palmate crown | 15–25 |
| Rowan | `#597b34` `#739343` `#90a954` | `#5a4b3b` `#6a5845` | small rounded, open canopy | 6–12 |

The JSON `species_palette_10_required_taxa[]` also carries `observedLeafTypeNodes` and the same `proposed` object per taxon.

### 7.3 Proposed fallback mix (design proposal)

For trees with no species/genus/taxon the OSM evidence can still guide the mix. Of 18,633 leaf-typed nodes, 90.06 % are broadleaved and 9.87 % needleleaved. A defensible deterministic fallback (not an OSM measurement):

- **broadleaved** → Linden 26 %, Birch 22 %, Maple 16 %, Poplar 12 %, Oak 10 %, Willow 6 %, Rowan 5 %, Chestnut 3 %;
- **needleleaved** → Spruce 55 %, Pine 45 %;
- **leaf_type missing** → choose broadleaved/needleleaved with 90 / 10 weights from the observed split, then the above.

Then: (1) exact OSM species/genus/taxon where present (3,487 nodes, 496 rows); (2) `leaf_type` only; (3) this fallback. Do not turn `name` into a species. Keep the source of each assignment in the export so measured vs inferred stays separable (MASTER_GOAL_V2 §6C).

---

## 8. What this means for the downstream implementation

- **Anchor layer exists:** 40,673 mapped tree points and 268.7 km of tree rows are real OSM geometry, independent of the current 276,843 seeded scatter. Use them as anchors; use the scatter only to fill where no point/row exists.
- **Species is mostly inferred, not mapped.** With 8.57 % identification, the generator must expose provenance per tree (`osm_species` / `osm_genus` / `leaf_type` / `fallback`) and never present fallback species as surveyed.
- **10 taxa are all supportable:** every required taxon has ≥ 37 evidence entities; conifers are 9.88 % of leaf-typed nodes, so do not over-represent spruce/pine. Chestnut is the thinnest required broadleaf (4.6 % of required-taxon evidence); rowan the smallest (2.5 %).
- **Deficit priorities:** start species/placement enrichment in the 15 `mappingPriorityFlag` districts and vegetation planning in the 27 `plantingPriorityFlag` districts; the full 111-row table carries every per-district metric needed.
- **Verge:** no OSM highway-verge tags — any roadside planting must be derived spatially from green polygons / tree rows, and labelled inferred.
- **Do not touch the renderer under the Phase 0A gate.** This is data research only; tiles were not modified.

---

## 9. Caveats and limits

- Single BBBike Moscow extract, header timestamp 2026-12-19; OSM is continuously edited. Counts are a snapshot, not a field census.
- `natural=tree` node counts reflect mapper effort: a district can be genuinely green and still show 0 nodes (see §6.3).
- Taxon matching is regex on raw strings (Latin after diacritic/homoglyph folding, Russian lowercase). It does not resolve synonyms beyond the listed patterns, and a mixed Cyrillic-Latin string can be missed or double-matched. Counts are evidence indicators, not an authoritative flora.
- Green polygon areas come from osmium AreaManager `green_class()` and are **not deduplicated** where OSM polygons overlap; gross green share can exceed 100 %. The overall green total nevertheless matches the shipped pipeline to 0.06 %.
- District geometry: 111 `admin_level=8` relations present in the extract; polygon area is clipped by the extract bbox and total 924.7 km² (the extract bbox area is larger). Districts outside the extract are not counted. Green split by exact intersection; point/row assignment by centroid point-in-polygon (1,354 nodes, 308 rows, 178.9 km² green outside districts).
- No individual-tree dedupe between `natural=tree` nodes and `natural=tree_row` ways; no adjacency join of tree rows to highways was computed.
- No external tree inventory was ingested here (out of this task's scope; see the D17 vegetation assessment). No external colour/height palette source was used — those are labelled design proposals.

---

## 10. Sources

- Raw extract: [BBBike Moscow `Moscow.osm.pbf`](https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf) — retrieved 2026-12-22; © OpenStreetMap contributors, ODbL 1.0.
- [OpenStreetMap copyright / ODbL](https://www.openstreetmap.org/copyright)
- OSM Wiki: [Tag:natural=tree](https://wiki.openstreetmap.org/wiki/Tag:natural%3Dtree) · [Key:species](https://wiki.openstreetmap.org/wiki/Key:species) · [Key:genus](https://wiki.openstreetmap.org/wiki/Key:genus) · [Key:leaf_type](https://wiki.openstreetmap.org/wiki/Key:leaf_type) · [Key:leaf_cycle](https://wiki.openstreetmap.org/wiki/Key:leaf_cycle) · [Tag:natural=tree_row](https://wiki.openstreetmap.org/wiki/Tag:natural%3Dtree_row) · [Key:taxon](https://wiki.openstreetmap.org/wiki/Key:taxon) · [Key:verge](https://wiki.openstreetmap.org/wiki/Key:verge)
- Local evidence: `data/processed/stats.json` (pipeline cross-check), `tools/geo/water.py` (`green_class`), `data/raw/Moscow.osm.pbf`.
- Requirement: `MASTER_GOAL_V2.md` §4 TEAM E 061 (10 required tree species) and §6 Phase 0A.

## 11. Reproduce

```bash
.venv/bin/python tools/geo/enrich/audit_trees.py
# optional: --pbf path/to/Moscow.osm.pbf --out path/to/osm_tree_species.json
```

Read-only against the PBF; writes only the JSON. Runtime 21.2 s in the final 2026-12-22 run (147 s on the first cold run; node pass 3 s, row pass 12 s, area pass 8 s — the rest is district intersection work). The script validates the written JSON by parsing it back before replacing the output file. Determinism: all counters sorted by count then value; counts do not depend on dict iteration order.

| Deliverable | Path |
|---|---|
| Structured evidence | [`data/enrichment/osm_tree_species.json`](../../data/enrichment/osm_tree_species.json) |
| This report | `docs/data/OSM_TREE_SPECIES.md` |
| Reproducible scanner | [`tools/geo/enrich/audit_trees.py`](../../tools/geo/enrich/audit_trees.py) |

