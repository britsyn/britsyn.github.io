# Landmark references — bridges, embankments, modern signature buildings & monuments

**Task:** `task-32` — `lm05-bridges-modern` · **Date:** 2026-12-22 · **Phase:** 0A Moscow knowledge base (graphics frozen; data research only)

**Companion data:** [`data/enrichment/landmarks_bridges_modern.json`](../../data/enrichment/landmarks_bridges_modern.json) — 15 candidate records, each with coords, height, date, significance, Wikidata/OSM ids, presence evidence and sources.

---

## 1. Result in one screen

- **15 candidates** = 7 bridges + 2 embankments + 4 Moscow City towers + 2 modern monuments.
- **None** of the 15 has its own entry in the curated `LANDMARKS` array in `src/data/landmarks.ts`.
- **4 present** (as part of the single aggregate `moscow-city` curated landmark / `buildMoscowCity` model): Federation Tower, OKO South Tower, Mercury City Tower, City of Capitals.
- **9 partial** — baseline OSM-derived geometry only (bridge-flagged roads in `public/world/tiles/*.json`, and/or an OSM building extrusion with a real height); a search-index POI exists for Живописный мост and Парящий мост only.
- **2 missing** — Monument to the Conquerors of Space, Peter the Great Statue: no curated model, no search POI, no tile geometry.
- **Counts:** 15 candidates · present 4 · partial 9 · missing 2 · OSM bridge decks found for all 7 bridges (tile probe).
- **Reserve (not counted):** Evolution Tower, Naberezhnaya Tower C, Imperia Tower, Triumph Palace, Luzhniki Metro Bridge, Bogdan Khmelnitsky Bridge, Vorobyovskaya Embankment.

### Presence rubric (applied in the JSON `presence` field)

| Value | Meaning |
|---|---|
| `present` | Modelled by a curated landmark in `src/data/landmarks.ts` — here only inside the aggregate `moscow-city` landmark; not individually addressable. |
| `partial` | Only baseline OSM-derived geometry (bridge flag, building extrusion) and/or a `public/world/search.json` POI exists; no dedicated curated landmark model. |
| `missing` | No curated landmark, no search POI and no tile geometry found. |

---

## 2. Candidate table (all 15)

| id | ru / en | type | lat, lon | approx height, m | date | presence | Wikidata | OSM |
|---|---|---|---|---:|---|---|---|---|
| `krymsky-bridge` | Крымский мост / Krymsky Bridge | bridge — road suspension | 55.733888888, 37.598888888 | 28.7 | 1938 | **partial** | [Q2361244](https://www.wikidata.org/wiki/Q2361244) | [relation/1777043](https://www.openstreetmap.org/relation/1777043) |
| `bolshoy-moskvoretsky-bridge` | Большой Москворецкий мост / Bolshoy Moskvoretsky Bridge | bridge — road concrete arch | 55.749166666, 37.624444444 | — | 1936–1938 | **partial** | [Q4092754](https://www.wikidata.org/wiki/Q4092754) | [way/161280389](https://www.openstreetmap.org/way/161280389) |
| `bolshoy-kamenny-bridge` | Большой Каменный мост / Bolshoy Kamenny Bridge | bridge — road steel arch | 55.746666666, 37.612222222 | — | 1938 | **partial** | [Q916741](https://www.wikidata.org/wiki/Q916741) | [relation/1794442](https://www.openstreetmap.org/relation/1794442) |
| `patriarchal-bridge` | Патриарший мост / Patriarshy Bridge | bridge — pedestrian box girder | 55.743333333, 37.608888888 | — | 2004 | **partial** | [Q4347018](https://www.wikidata.org/wiki/Q4347018) | [relation/1790163](https://www.openstreetmap.org/relation/1790163) |
| `zhivopisny-bridge` | Живописный мост / Zhivopisny Bridge | bridge — road cable-stayed | 55.776388888, 37.443055555 | 105 | 2007 | **partial** | [Q834287](https://www.wikidata.org/wiki/Q834287) | [relation/7712053](https://www.openstreetmap.org/relation/7712053) |
| `bagration-bridge` | Мост Багратион / Bagration Bridge | bridge — pedestrian | 55.747225, 37.545065 | — | 1997 | **partial** | [Q800135](https://www.wikidata.org/wiki/Q800135) | [way/135629310](https://www.openstreetmap.org/way/135629310) |
| `zaryadye-floating-bridge` | Парящий мост / Zaryadye Floating Bridge | bridge — pedestrian cantilever viewing bridge | 55.74946, 37.629368 | — | 2017 | **partial** | [Q109837859](https://www.wikidata.org/wiki/Q109837859) | [relation/7840854](https://www.openstreetmap.org/relation/7840854) |
| `krymskaya-embankment` | Крымская набережная / Krymskaya Embankment | embankment — pedestrian | 55.73675, 37.606138888 | — | 2013 | **partial** | [Q4242913](https://www.wikidata.org/wiki/Q4242913) | [way/160191346](https://www.openstreetmap.org/way/160191346) |
| `presnenskaya-embankment` | Пресненская набережная / Presnenskaya Embankment | embankment — road | 55.746861111, 37.541388888 | — | 2007 | **partial** | [Q4377434](https://www.wikidata.org/wiki/Q4377434) | [way/420108418](https://www.openstreetmap.org/way/420108418) |
| `federation-tower` | Башня Федерация / Federation Tower | skyscraper — mixed-use twin towers | 55.749475, 37.537235 | 374 | 2017 | **present** | [Q94193](https://www.wikidata.org/wiki/Q94193) | [relation/14060559](https://www.openstreetmap.org/relation/14060559) |
| `oko-south-tower` | ОКО, Южная башня / OKO South Tower | skyscraper — mixed-use | 55.749361111, 37.534083333 | 354.1 | 2015 | **present** | [Q2790931](https://www.wikidata.org/wiki/Q2790931) | [way/336763322](https://www.openstreetmap.org/way/336763322) |
| `mercury-city-tower` | Меркурий Сити Тауэр / Mercury City Tower | skyscraper — mixed-use | 55.750555555, 37.539444444 | 338.8 | 2013 | **present** | [Q59483](https://www.wikidata.org/wiki/Q59483) | [way/52929368](https://www.openstreetmap.org/way/52929368) |
| `city-of-capitals` | Город Столиц / City of Capitals | skyscraper — mixed-use twin towers | 55.747222222, 37.538888888 | 301.6 | 2009 | **present** | [Q1034657](https://www.wikidata.org/wiki/Q1034657) | [way/1579820848](https://www.openstreetmap.org/way/1579820848) |
| `monument-conquerors-of-space` | Монумент «Покорителям космоса» / Monument to the Conquerors of Space | monument — obelisk | 55.822777777, 37.639722222 | 107 | 1964 | **missing** | [Q2299609](https://www.wikidata.org/wiki/Q2299609) | [node/250525422](https://www.openstreetmap.org/node/250525422) |
| `peter-the-great-statue` | Памятник Петру I / Peter the Great Statue | monument — statue | 55.73861111, 37.60833333 | 98 | 1997 | **missing** | [Q1188019](https://www.wikidata.org/wiki/Q1188019) | [way/191679568](https://www.openstreetmap.org/way/191679568) |

`—` = no verified numeric value / no OSM link. Coordinates are Wikidata P625. Height is a source-reported value, not a field measurement; conflicts are recorded in the JSON `height_note` and in §5.

---

## 3. What the shipped game already contains (measured 2026-12-22)

### 3.1 Curated models

- `src/data/landmarks.ts` has **no** bridge, embankment, monument or individual-tower entry for any of these 15 candidates.
- The single `moscow-city` entry (`55.74950, 37.53899`, `kind: 'moscowCity'`) is an **aggregate** model. `src/world/landmarks.ts` → `buildMoscowCity()` includes labelled towers whose comments give: **Federation — Tower A 380 m**, **Mercury — 338 m**, **City of Capitals — 295 m**, **OKO — 352 m** (plus Eurasia, Moscow Towers, Naberezhnaya, Imperia). So the four City towers are represented, but only inside this aggregate; they cannot be searched, selected or positioned individually.
- `EXCLUSION_CIRCLES` contains one circle for the whole cluster (`lat 55.7495, lon 37.53899, r 270 m`) — it is not a per-tower exclusion.

### 3.2 Search index (`public/world/search.json`, 5,000 items)

- POI hits within 250 m: **Живописный мост** (21 m) and **Парящий мост** (5 m) only. No other candidate has a POI entry.
- Names are matched only as POIs; the two entries confirm these bridges are findable today, but there is no bridge model attached.

### 3.3 Tile geometry probe (`public/world/tiles/*.json`, 1,404 tiles)

Rule: bridge-flagged road (`b: 1`) within 160 m of the candidate centre; OSM buildings within 90 m (130 m for City towers).

| candidate | tile | bridge-flagged roads ≤160 m | OSM building evidence |
|---|---|---:|---|
| `krymsky-bridge` | -2_2 | 4 | — |
| `bolshoy-moskvoretsky-bridge` | 0_0 | 6 | — |
| `bolshoy-kamenny-bridge` | -1_0 | 9 | — |
| `patriarchal-bridge` | -1_1 | 1 | — |
| `zhivopisny-bridge` | -11_-3 | 5 | — |
| `bagration-bridge` | -5_0 | 1 | — |
| `zaryadye-floating-bridge` | 0_0 | 1 (footway, class 9, 0.9 m from centre) | — |
| `krymskaya-embankment` | -1_2 | 0 | 41 road segments ≤160 m; OSM named ways present |
| `presnenskaya-embankment` | -5_0 | 2 (adjacent bridges) | 48 road segments ≤160 m; OSM named ways present |
| `federation-tower` | -5_0 | 0 | no tall footprint: nearest h=41.2 m at 27 m |
| `oko-south-tower` | -6_0 | 6 (adjacent) | **h=354.0 m at 5 m** (+ h=309, h=245 nearby) |
| `mercury-city-tower` | -5_0 | 0 | **h=338.0 m at 9 m** |
| `city-of-capitals` | -5_0 | 0 | **h=302.0 m at 12 m** |
| `monument-conquerors-of-space` | 1_-8 | 0 | no 107 m structure within 90 m |
| `peter-the-great-statue` | -1_1 | 4 (adjacent) | no 98 m structure within 90 m |

Baseline totals: **5,683** bridge-flagged road features out of **479,461** road features across 1,404 tiles. Counts come from a direct read of the shipped tile JSON, not from pipeline docs.

**Integration note for Phase 2 (not a task order):** `oko-south-tower`, `mercury-city-tower` and `city-of-capitals` currently have **both** an OSM building extrusion in the tile and an aggregate `moscow-city` model at the cluster centre. Any later per-tower model must resolve that double representation; Federation Tower has no tall OSM extrusion in the tile and relies only on the aggregate model.

---

## 4. Candidate notes (why each is on the list)

### Bridges (7)

- **Крымский мост / Krymsky Bridge (Q2361244 · relation 1777043)** — steel suspension bridge on the Garden Ring; Wikipedia calls it the only suspension bridge in Moscow; opened 1 May 1938. 28.7 m (Wikidata P2048), 668 m long (P2043). Regional heritage object (P1435) — a top visual candidate because the suspension silhouette is unique in the city.
- **Большой Москворецкий мост / Bolshoy Moskvoretsky Bridge (Q4092754 · way 161280389)** — concrete arch bridge beside the Kremlin, Red Square → Bolshaya Ordynka; built 1936–1937, architect Alexey Shchusev. 554 m long (P2043). Regional heritage object. Primary river crossing at the historic core.
- **Большой Каменный мост / Bolshoy Kamenny Bridge (Q916741 · relation 1794442)** — steel arch bridge at the western end of the Kremlin, completed 1938 (engineer Nikolai Kalmykov). 487 m long. Regional heritage object.
- **Патриарший мост / Patriarshy Bridge (Q4347018 · relation 1790163)** — pedestrian box-girder bridge from the Cathedral of Christ the Saviour to Bersenevka; 2004, canal section September 2007; architect Mikhail Posokhin. Key pedestrian/cycle link across the river.
- **Живописный мост / Zhivopisny Bridge (Q834287 · relation 7712053, way 157471733)** — first cable-stayed bridge in Moscow, opened 27 December 2007; Wikipedia describes it as the highest cable-stayed bridge in Europe; 105 m (P2048), 1,460 m long (P2043); OSM tags `tourism=attraction`. One of two bridge candidates with a search POI (the other is Парящий мост).
- **Мост Багратион / Bagration Bridge (Q800135 · way 135629310)** — pedestrian bridge from Tower 2000 into the Moscow International Business Centre, opened September 1997 for Moscow's 850th anniversary; 214 m long (P2043).
- **Парящий мост / Zaryadye Floating Bridge (Q109837859 · relation 7840854)** — cantilevered viewing bridge in Zaryadye Park over the Moskva; OSM `start_date=2017`, park inaugurated 9 September 2017. Search POI and bridge-flagged footway exist in tile 0_0. No verified numeric height — left null.

### Embankments (2)

- **Крымская набережная / Krymskaya Embankment (Q4242913 · 4 OSM ways)** — pedestrian embankment on the right bank (Yakimanka), 3rd Golutvinsky Lane → Krymsky Val; 0.9 km (P2043). Rebuilt in 2013 (Wowhaus + Architects As) with cycle lanes, linden alley, dry fountain, pond and amphitheatre (ru.wikipedia). Since the cycling route is part of the game's subject, this is the highest-value embankment candidate.
- **Пресненская набережная / Presnenskaya Embankment (Q4377434 · 15 OSM ways)** — left-bank embankment along Moscow City, between Krasnopresnenskaya and Shelepikhinskaya embankments; renamed in 2007 (previously part of Krasnopresnenskaya Embankment); 0.55 km (P2043). Embankment geometry exists only as ordinary OSM road/footway lines (15 `highway=secondary` ways in the extract).

### Moscow City towers (4 — the most recognisable 'modern signature buildings')

- **Башня Федерация / Federation Tower (Q94193 · relation 14060559)** — plot 13 MIBC, twin towers; Vostok/East 374 m, completed 7 December 2017; Zapad/West 242 m, completed 2008. Present only in the aggregate model (comment says 380 m).
- **ОКО, Южная башня / OKO South Tower (Q2790931 · way 336763322)** — 90 storeys, 354.1 m; OKO complex completed and put into operation 28 November 2015. Tallest in Russia/Europe when completed. Also has an OSM building extrusion h=354 in tile -6_0. North Tower: 245 m (OSM).
- **Меркурий Сити Тауэр / Mercury City Tower (Q59483 · way 52929368)** — 75 storeys, 338.8 m, completed 2013; tallest building in Europe 2012–2014. OSM building h=338 in tile -5_0.
- **Город Столиц / City of Capitals (Q1034657 · way 1579820848)** — plot 9 MIBC, twin towers; Moscow Tower 301.6 m, 73 storeys, completed 2009 (both skyscrapers 2009); briefly tallest in Europe. OSM building h=302 in tile -5_0.

### Modern monuments (2)

- **Монумент «Покорителям космоса» / Monument to the Conquerors of Space (Q2299609 · node 250525422)** — 107 m titanium obelisk with a rocket and exhaust plume, built 1964; Memorial Museum of Cosmonautics in its base; federal heritage. Height conflict: Wikipedia 107 m, Wikidata P2048 110 m.
- **Памятник Петру I / Peter the Great Statue (Q1188019 · way 191679568)** — 98 m statue by Zurab Tsereteli, erected 1997, at the western confluence of the Moskva River and Vodootvodny Canal; commemorates 300 years of the Russian Navy. OSM way 191679568 is named «В ознаменование 300-летия российского флота».

---

## 5. Conflicts and uncertainties (kept explicit)

| Item | Evidence A | Evidence B | Handling |
|---|---|---|---|
| Conquerors of Space height | 107 m — en.wikipedia | 110 m — Wikidata P2048 | `approx_height_m: 107`, both recorded in `height_note`; do not average. |
| Federation Tower date | Vostok completed 7 Dec 2017 — en.wikipedia; Wikidata inception 2017-12-07 | Wikidata `P1619` opening 2016 | `date: 2017`, noted. |
| Federation Tower model height | real 374 m | `buildMoscowCity` comment 380 m | Model is stylised; JSON uses the real 374 m. |
| City of Capitals height | 301.6 m — en.wikipedia | no P2048; OSM 302 m | `301.6`, noted. Model comment says 295 m. |
| OKO South date | completed/commissioned 28 Nov 2015 — en.wikipedia; Wikidata 2015 | OSM `start_date=2016`; complex Wikidata opening 2014 | `date: 2015`. |
| OKO height | 354.1 m — en.wikipedia | P2048 354 m; OSM 354 m | `354.1`, noted. |
| Krymsky Bridge | opened 1 May 1938 — en.wikipedia; Wikidata opening 1938 | Wikidata inception 1936 | `date: 1938`, noted. |
| Bolshoy Moskvoretsky Bridge | built 1936–1937 — en.wikipedia | Wikidata opening 1938 | `date: 1936–1938`, noted. |
| Evolution Tower (reserve) | 246 m, completed late 2014 — en.wikipedia | Wikidata P2048 255 m, inception 2014-10-06 | Not in the 15; discrepancy logged in reserve list only. |
| Zaryadye Floating Bridge height | no numeric value found | — | `null`; not guessed. |
| Embankment dates | 2013 rebuild — ru.wikipedia (Krymskaya); 2007 rename — ru.wikipedia (Presnenskaya) | no Wikidata inception | `date` is the documented event, stated in `date_note`. |

Also: Wikidata contains no numeric height for `Bolshoy Moskvoretsky Bridge`, `Bolshoy Kamenny Bridge`, `Patriarshy Bridge`; those are left `null`. Wikidata P2046 (area) was excluded from height: no width claims were used. OSM ids refer to the **2026-12-22 PBF snapshot** (`data/raw/Moscow.osm.pbf`, SHA-256 `518ee6f0…d293c9`); live OSM may have changed since.

---

## 6. Sources and licences

- **Wikidata** — QIDs above; coordinates/heights/dates from P625 and other claims via SPARQL (`https://query.wikidata.org/sparql`) and `wbsearchentities`/`wbgetentities` (`https://www.wikidata.org/w/api.php`), read 2026-12-22. Wikidata data is CC0 1.0. Item pages: `https://www.wikidata.org/wiki/<QID>`.
- **Wikipedia** — `https://en.wikipedia.org/wiki/<article>` and `https://ru.wikipedia.org/wiki/<article>` (CC BY-SA 4.0; attribution to Wikipedia contributors). Articles used: Krymsky Bridge, Bolshoy Moskvoretsky Bridge, Bolshoy Kamenny Bridge, Patriarshy Bridge, Zhivopisny Bridge, Bagration Bridge, Zaryadye Park, Federation Tower, OKO, Mercury City Tower, City of Capitals, Monument to the Conquerors of Space, Peter the Great Statue; Крымская набережная, Пресненская набережная.
- **OpenStreetMap** — ids from `data/raw/Moscow.osm.pbf`; © OpenStreetMap contributors, ODbL 1.0, `https://www.openstreetmap.org/copyright`; object URLs `https://www.openstreetmap.org/<type>/<id>`. Nominatim was used for reverse lookup of the Peter the Great way only (result recorded; not bulk-ingested).
- **Shipped repo evidence** — `src/data/landmarks.ts`, `src/world/landmarks.ts`, `public/world/search.json`, `public/world/tiles/*.json` (1,404 files), read 2026-12-22.
- **No imagery** was copied, downloaded or redistributed for this task; no Wikimedia Commons files are included.

### Reproducibility

- QIDs queried: Q2361244, Q4092754, Q916741, Q4347018, Q834287, Q800135, Q109837859, Q4242913, Q4377434, Q94193, Q2790931, Q59483, Q1034657, Q2299609, Q1188019.
- OSM ids came from a pyosmium pass over the PBF with name matching, plus a node scan for the two monuments and one Nominatim reverse lookup for the Peter the Great way.
- Tile probe: convert lat/lon to the game's tangent-plane metres (`ORIGIN 55.7558, 37.6173`, `TILE_SIZE 1024`), load the tile and its 8 neighbours, test `b: 1` roads within 160 m and building centroids within 90 m (130 m for City towers).
- `data/enrichment/landmarks_bridges_modern.json` is the machine-readable source of truth; this document is a readable summary of the same evidence.

---

## 7. What remains unverified

- No field survey, no independent measurement: heights and dates are source-reported.
- `present` means *present in shipped code/tile data*, not visually verified in a running build (graphics are frozen in Phase 0A).
- Exact embankment extents and bridge deck geometry were not compared against the high-res OSM ways; the probe is a proximity count, not a geometry match.
- The Zaryadye bridge's height and the exact status of its 'floating' cantilever are not sourced here.
- OSM completeness/date of the extract: ids are snapshot-bound (2026-12-22 PBF).
