# LANDMARK REFERENCES — HISTORIC CENTRE

**Agent:** `lm01-center` · **Task:** `task-28` · **Phase:** 0A (data only, graphics frozen) · **Date:** 2026-12-22 · **Status:** CANDIDATE list — not field-surveyed.

**Companion data:** [`data/enrichment/landmarks_center.json`](../../data/enrichment/landmarks_center.json) (`bike-moscow.landmark-candidates.v1`, 15 candidates + 10 reserve candidates).
**Also read:** [`MASTER_GOAL_V2.md`](../../MASTER_GOAL_V2.md) §0, §1, §2, §6; [`src/data/landmarks.ts`](../../src/data/landmarks.ts); [`docs/agent-reports/038-landmark-spotcheck.md`](../agent-reports/038-landmark-spotcheck.md); [`data/enrichment/input_integrity.json`](../../data/enrichment/input_integrity.json).

## 1. Result at a glance

| Measure | Count |
|---|---:|
| Candidates in this list | 15 |
| Present in `src/data/landmarks.ts` `LANDMARKS[]` | 6 |
| Missing from `LANDMARKS[]` | 9 |
| Present in `START_PLACES[]` | 4 |
| Missing from `LANDMARKS[]` but present in `START_PLACES[]` | 2 |
| Reserve candidates (not counted in the 15) | 10 |

- **Present in `LANDMARKS[]` (6):** Saint Basil’s (`st-basil`), Moscow Kremlin (`kremlin`), GUM (`gum`), State Historical Museum (`history-museum`), Cathedral of Christ the Saviour (`christ-saviour`), Bolshoi Theatre (`bolshoi`).
- **Missing from `LANDMARKS[]` (9):** Spasskaya Tower, Red Square, Lenin’s Mausoleum, Kazan Cathedral, Resurrection Gate, Zaryadye Park, State Tretyakov Gallery, Pashkov House, Kitay-gorod Wall.
- **Only `START_PLACES[]` (not `LANDMARKS[]`):** `red-square` and `zaryadye`; `bolshoi` and `christ-saviour` also have start-place records.
- **Reserve list:** Ivan the Great Bell Tower, Moscow Manege, Grand Kremlin Palace, TsUM, Hotel Metropol, Dormition Cathedral, Kremlin Armoury, Tretyakovsky Proyezd, Pushkin Museum, Lubyanka Building — see §7.

The 15 candidates are individually identifiable objects/ensembles in the historic centre, weighted toward the Kremlin–Red Square–Zaryadye–Kitay-Gorod core; the three southern entries (Tretyakov Gallery ~1.42 km, Pashkov House ~0.91 km, Christ the Saviour ~1.41 km from the Red Square centroid) are included because they are central-city icons.

## 2. Method and evidence policy

1. **Scope/base read.** Read `MASTER_GOAL_V2.md` §0, §1, §2, §6; inspected `src/data/landmarks.ts` (17 `LANDMARKS`, 13 `START_PLACES`, 16 `EXCLUSION_CIRCLES`, `KREMLIN_HULL`), QA report 038, and the raw-input integrity record for the PBF snapshot.
2. **Wikidata (QIDs, coordinates, dates, heights, OSM links).** Queried the Wikidata Query Service and the `wbgetentities` API on 2026-12-22. Reviewed a geospatial query around Red Square (radius 1.6 km, 481 rows) plus explicit entities for the shortlist. Coordinates are Wikidata `P625` points (WGS84, decimal degrees) — centres/POIs, not entrances.
3. **Wikipedia (facts and cross-checks).** Fetched Russian Wikipedia article text/infoboxes (`action=raw`) and one batch of English Wikipedia texts for the shortlist. Used for heights, architect/date, and competing figures. Wikipedia text is CC BY-SA 4.0 and needs attribution if reused.
4. **OpenStreetMap (object ids, building levels, tag cross-checks).** Scanned `data/raw/Moscow.osm.pbf` locally with pyosmium: name keyword scan (33 keywords, 218 name matches) and a QID/id scan of the shortlist. PBF header timestamp `2026-12-19T00:00:00Z`, 85,994,364 bytes, sha256 `518ee6f0…d293c9` (from `data/enrichment/input_integrity.json`). OSM data © OpenStreetMap contributors, ODbL 1.0.
5. **Current-state check.** Matched candidates to `LANDMARKS[]` / `START_PLACES[]` by identity and compared existing coordinates with Wikidata `P625` using haversine distance.

**Evidence labels.** `reported` = stated by a reviewed source; `range` / `range-conflict` = source range or conflicting figures; `derived` = *not measured*: OSM `building:levels` × 3.3 m + 2 m roof allowance; `not-found` = no reviewed source gave a height; `not-applicable` = open space/park. For derived values the OSM level count is shown. Nothing here is a field survey or a photogrammetric measurement.

**What this is not.** No source file, geometry, or asset was changed. No visual judgement of current landmark models was made here; the only visual evidence cited is the existing QA report 038. “Present” means an identity entry in `src/data/landmarks.ts`, not that the model looks right.

## 3. Candidates — master table

| # | English name | Русское название | Type / family | lat, lon | Height (m) | In `LANDMARKS` |
|---:|---|---|---|---|---|---|
| 1 | Saint Basil's Cathedral | Собор Василия Блаженного (Храм Василия Блаженного, Покровский собор) | cathedral / religious | 55.752500, 37.623056 | 47.5–67 (conflict) | yes — `st-basil` |
| 2 | Moscow Kremlin | Московский Кремль | fortress ensemble / kremlin-ensemble | 55.751667, 37.617778 | range — see note | yes — `kremlin` |
| 3 | Spasskaya Tower | Спасская башня | kremlin gate tower / kremlin-tower | 55.752500, 37.621400 | 71 (reported) | missing |
| 4 | Red Square | Красная площадь | public square / ensemble / red-square-ensemble | 55.754167, 37.620000 | n/a | missing |
| 5 | GUM | ГУМ (Главный универсальный магазин) | department store / shopping arcade / commerce | 55.754722, 37.621500 | 15 (derived) | yes — `gum` |
| 6 | State Historical Museum | Государственный исторический музей | museum / museum | 55.755000, 37.618056 | 12 (derived) | yes — `history-museum` |
| 7 | Lenin’s Mausoleum | Мавзолей В. И. Ленина | mausoleum / monument | 55.753611, 37.619722 | 12 (reported) | missing |
| 8 | Kazan Cathedral, Moscow | Казанский собор (Казанский собор на Красной площади) | church / religious | 55.755406, 37.619253 | 9 (derived) | missing |
| 9 | Resurrection Gate (Iberian Gate and Chapel) | Воскресенские (Иверские) ворота | city gate / fortification | 55.755639, 37.617972 | — | missing |
| 10 | Cathedral of Christ the Saviour | Храм Христа Спасителя | cathedral / religious | 55.744444, 37.605556 | 103.4 (reported) | yes — `christ-saviour` |
| 11 | Bolshoi Theatre | Большой театр | theatre (opera and ballet) / theatre | 55.760278, 37.618611 | 37 (reported) | yes — `bolshoi` |
| 12 | Zaryadye Park | Парк «Зарядье» | public park / landscape ensemble / park | 55.751000, 37.629000 | n/a | missing |
| 13 | State Tretyakov Gallery | Государственная Третьяковская галерея | art museum / museum | 55.741389, 37.620864 | 15 (derived) | missing |
| 14 | Pashkov House | Дом Пашкова (Пашков дом) | historic mansion / library / historic-mansion | 55.749562, 37.607969 | 12 (derived) | missing |
| 15 | Kitay-gorod Wall (Zaryadye fragment) | Китайгородская стена (фрагмент в Зарядье) | fortification wall (fragment) / fortification | 55.751301, 37.632544 | 6 (reported) | missing |

`family` is a proposed grouping label for future renderer/asset work — it is not an existing code key. `type` is the object class.

## 4. Per-candidate evidence and recognition basis

### 1. Saint Basil's Cathedral — present (`st-basil`) · `center-01-st-basil`

- **RU / EN:** Собор Василия Блаженного (Храм Василия Блаженного, Покровский собор) / Saint Basil's Cathedral
- **Type / family:** cathedral / religious
- **Coordinates (lat, lon):** 55.7525, 37.6230556 — Wikidata P625
- **Approx. height:** 47.5 m (official saintbasil.ru figure cited by en.wikipedia infobox) vs >60 m (ru.wikipedia prose) vs 67 m (OSM height tag) — unresolved 47.5–67 m range; review before modelling
- **Architect / date:** Postnik Yakovlev (17th-c. attribution, disputed; Barma also named in tradition). 1555–1561.
- **Why recognisable:** Nine chapels crowned by patterned, multicoloured onion domes around a central tent tower — the most distinctive silhouette on Red Square and a symbol of Moscow.
- **IDs:** [Wikidata Q129846](https://www.wikidata.org/wiki/Q129846) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Храм_Василия_Блаженного) · [en.wikipedia](https://en.wikipedia.org/wiki/Saint_Basil's_Cathedral) · [OSM relation/3224486](https://www.openstreetmap.org/relation/3224486)
- **Current state:** in `LANDMARKS[]` as `st-basil` (kind `saintBasil`); coordinate delta vs Wikidata 7.3 m. 
- **Notes:** Present in LANDMARKS and in EXCLUSION_CIRCLES (r=62 m). Two OSM relations in the extract carry Q129846 (3224486 and 3030568); 3224486 is used. Height conflict is the main open question.

### 2. Moscow Kremlin — present (`kremlin`) · `center-02-kremlin`

- **RU / EN:** Московский Кремль / Moscow Kremlin
- **Type / family:** fortress ensemble / kremlin-ensemble
- **Coordinates (lat, lon):** 55.7516667, 37.6177778 — Wikidata P625
- **Approx. height:** walls 5–19 m; towers up to 80 m (ru.wikipedia infobox). Tower examples in OSM: Troitskaya 80 m, Spasskaya 71 m, Nikolskaya 70.4 m, Vodovzvodnaya 61.25 m, Borovitskaya 54 m, Taynitskaya 38.4 m, Kutafya 13.5 m
- **Architect / date:** Walls and towers 1485–1495 (Pietro Antonio Solari, Aloisio da Milano, Antonio Gilardi and others); ensemble developed 14th–19th c.. current walls/towers 1485–1495; ensemble 14th–19th c..
- **Why recognisable:** Red-brick crenellated walls with swallowtail merlons, 20 towers, cathedrals and palaces on Borovitsky Hill; the Spasskaya clock tower and the Kremlin wall define Moscow’s skyline.
- **IDs:** [Wikidata Q133274](https://www.wikidata.org/wiki/Q133274) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Московский_Кремль) · [en.wikipedia](https://en.wikipedia.org/wiki/Kremlin) · [OSM relation/1360641](https://www.openstreetmap.org/relation/1360641)
- **Current state:** in `LANDMARKS[]` as `kremlin` (kind `kremlin`); coordinate delta vs Wikidata 22 m. 
- **Notes:** Present as “kremlin”; KREMLIN_HULL in src/data/landmarks.ts is the convex hull of OSM relation 1360641. Existing coordinate is the ensemble centre (~22 m from the Wikidata point). Exclusion is by hull, not by a circle.

### 3. Spasskaya Tower — missing · `center-03-spasskaya`

- **RU / EN:** Спасская башня / Spasskaya Tower
- **Type / family:** kremlin gate tower / kremlin-tower
- **Coordinates (lat, lon):** 55.7525, 37.6214 — Wikidata P625
- **Approx. height:** 71 m with the star; 67.3 m masonry height (ru.wikipedia infobox); OSM height=71 m; Wikidata P2048=71 m
- **Architect / date:** Pietro Antonio Solari (1491); upper tiers and clock by Christopher Galloway (1624–1625). 1491; upper tiers 1624–1625.
- **Why recognisable:** Red-brick gate tower with white clock face, green tented roof and ruby star — the ceremonial gate to the Kremlin and the tower that anchors the Red Square vista.
- **IDs:** [Wikidata Q2416732](https://www.wikidata.org/wiki/Q2416732) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Спасская_башня) · [en.wikipedia](https://en.wikipedia.org/wiki/Spasskaya_Tower) · [OSM relation/1360656](https://www.openstreetmap.org/relation/1360656) · [OSM node/2203001685](https://www.openstreetmap.org/node/2203001685)
- **Current state:** not in `LANDMARKS[]`. 
- **Notes:** No standalone LANDMARKS entry. The kremlin model already includes a Spasskaya-like clock tower (QA report 038-landmark-spotcheck; research/qa/landmarks/kremlin.png), so adding it is only for a distinct tower/clock target. OSM has both relation 1360656 and a gate node 2203001685.

### 4. Red Square — missing · `center-04-red-square`

- **RU / EN:** Красная площадь / Red Square
- **Type / family:** public square / ensemble / red-square-ensemble
- **Coordinates (lat, lon):** 55.7541667, 37.62 — Wikidata P625
- **Approx. height:** n/a — open public space
- **Architect / date:** n/a — public space; emerged in the late 15th c. (Wikidata inception 1500). late 15th c. onward; UNESCO ensemble (with the Kremlin) since 1990.
- **Why recognisable:** The cobbled central square enclosed by the Kremlin wall, Saint Basil’s, GUM, the Historical Museum and Lenin’s Mausoleum; the primary orientation space of historic Moscow.
- **IDs:** [Wikidata Q41116](https://www.wikidata.org/wiki/Q41116) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Красная_площадь) · [en.wikipedia](https://en.wikipedia.org/wiki/Red_Square) · [OSM relation/1577673](https://www.openstreetmap.org/relation/1577673)
- **Current state:** not in `LANDMARKS[]`. Also in `START_PLACES[]` as `red-square`; coordinate delta 68 m.
- **Notes:** Not a LANDMARK; exists only as START_PLACES “red-square”. Its start coordinate is 68.0 m from the Wikidata centroid — the largest delta in this candidate set; expected for a large area. Consider it as an ensemble/place anchor rather than a mesh target.

### 5. GUM — present (`gum`) · `center-05-gum`

- **RU / EN:** ГУМ (Главный универсальный магазин) / GUM
- **Type / family:** department store / shopping arcade / commerce
- **Coordinates (lat, lon):** 55.7547222, 37.6215 — Wikidata P625
- **Approx. height:** ≈15 m derived from OSM building:levels=4 (4 × 3.3 m + 2 m roof allowance); no published overall height found
- **Architect / date:** Alexander Pomerantsev (architect); 1890–1893. built 1890–1893; opened 2 December 1893.
- **Why recognisable:** Long Russian-revival shopping arcade occupying the whole east side of Red Square, with repeated arched bays, ornate parapets and three parallel glass-roofed galleries.
- **IDs:** [Wikidata Q549498](https://www.wikidata.org/wiki/Q549498) · [ru.wikipedia](https://ru.wikipedia.org/wiki/ГУМ) · [en.wikipedia](https://en.wikipedia.org/wiki/GUM_%28department_store%29) · [OSM relation/3330565](https://www.openstreetmap.org/relation/3330565)
- **Current state:** in `LANDMARKS[]` as `gum` (kind `gum`); coordinate delta vs Wikidata 4.5 m. 
- **Notes:** Present as “gum”. QA report 038 recorded the v1 facade heading rotated by 180°; that is a rendering issue, not a data issue. OSM building:levels=4 (4 rows of shop windows + glazed roof).

### 6. State Historical Museum — present (`history-museum`) · `center-06-historical-museum`

- **RU / EN:** Государственный исторический музей / State Historical Museum
- **Type / family:** museum / museum
- **Coordinates (lat, lon):** 55.755, 37.6180556 — Wikidata P625
- **Approx. height:** ≈12 m derived from OSM building:levels=3 (3 × 3.3 m + 2 m roof allowance); does not include the twin tent towers; no published overall height found
- **Architect / date:** Vladimir Sherwood (architect) and Anatoly Semyonov (engineer). built 1875–1883; opened 1883; museum founded 1872.
- **Why recognisable:** Red-brick Russian-revival palace with two tented towers and stepped gables; terminates Red Square on the north and frames the approach from Manezhnaya Square.
- **IDs:** [Wikidata Q1140429](https://www.wikidata.org/wiki/Q1140429) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Государственный_исторический_музей) · [en.wikipedia](https://en.wikipedia.org/wiki/State_Historical_Museum) · [OSM relation/5963922](https://www.openstreetmap.org/relation/5963922)
- **Current state:** in `LANDMARKS[]` as `history-museum` (kind `historicalMuseum`); coordinate delta vs Wikidata 37.2 m. 
- **Notes:** Present as “history-museum”. Existing coordinate is 37.2 m from the Wikidata point — the largest delta among present landmarks, still consistent with a point on a large building, but not geometry-verified. OSM building:levels=3.

### 7. Lenin’s Mausoleum — missing · `center-07-lenin-mausoleum`

- **RU / EN:** Мавзолей В. И. Ленина / Lenin’s Mausoleum
- **Type / family:** mausoleum / monument
- **Coordinates (lat, lon):** 55.7536111, 37.6197222 — Wikidata P625
- **Approx. height:** 12 m (ru.wikipedia infobox); Wikidata P2048=12 m
- **Architect / date:** Alexey Shchusev, with Isidor Frantsuz (per ru.wikipedia); stone mausoleum 1929–1930. first wooden mausoleum 1924; stone version 1929–1930.
- **Why recognisable:** Low stepped pyramid of dark labradorite and red granite against the Kremlin wall, with a black inscription band and the glass sarcophagus chamber; instantly recognisable on Red Square.
- **IDs:** [Wikidata Q191414](https://www.wikidata.org/wiki/Q191414) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Мавзолей_Ленина) · [en.wikipedia](https://en.wikipedia.org/wiki/Lenin's_Mausoleum) · [OSM relation/3272726](https://www.openstreetmap.org/relation/3272726)
- **Current state:** not in `LANDMARKS[]`. 
- **Notes:** Missing. Compare also the reserve list (Kremlin wall / Grand Kremlin Palace context). OSM relation 3272726; building:architecture=constructivism.

### 8. Kazan Cathedral, Moscow — missing · `center-08-kazan-cathedral`

- **RU / EN:** Казанский собор (Казанский собор на Красной площади) / Kazan Cathedral, Moscow
- **Type / family:** church / religious
- **Coordinates (lat, lon):** 55.7554056, 37.6192528 — Wikidata P625
- **Approx. height:** ≈9 m derived from OSM building:levels=2 (2 × 3.3 m + 2 m roof allowance); tent roofs and cross not included; no published overall height found
- **Architect / date:** Original stone church by Abrosim Maximov (1630s, after the 1625 wooden church); rebuilt 1990–1993 by Oleg Zhurin and Gennady Mokeev. wooden 1625; stone 1630s (consecrated 1636); demolished 1936; rebuilt 1990–1993.
- **Why recognisable:** Small red-and-white Russian-pattern church with kokoshnik gables and one green onion dome; sits at the north end of Red Square beside the Historical Museum.
- **IDs:** [Wikidata Q1140402](https://www.wikidata.org/wiki/Q1140402) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Казанский_собор_%28Москва%29) · [en.wikipedia](https://en.wikipedia.org/wiki/Kazan_Cathedral,_Moscow) · [OSM relation/7624254](https://www.openstreetmap.org/relation/7624254)
- **Current state:** not in `LANDMARKS[]`. 
- **Notes:** Missing. OSM building:levels=2. Often missed because it is small and set back beside the Historical Museum.

### 9. Resurrection Gate (Iberian Gate and Chapel) — missing · `center-09-resurrection-gate`

- **RU / EN:** Воскресенские (Иверские) ворота / Resurrection Gate (Iberian Gate and Chapel)
- **Type / family:** city gate / fortification
- **Coordinates (lat, lon):** 55.7556389, 37.6179722 — Wikidata P625
- **Approx. height:** no height found in reviewed sources (Wikidata, ru.wikipedia infobox, OSM object has no height tag)
- **Architect / date:** Petrok Maly (1535); rebuilt 1680; recreated 1994–1995 by Oleg Zhurin. 1535; rebuilt 1680; demolished 1931; recreated 1994–1995.
- **Why recognisable:** Two-arched red gate with tented roofs and the adjoining Iberian Chapel, marking the main pedestrian gateway from Manezhnaya Square onto Red Square.
- **IDs:** [Wikidata Q200705](https://www.wikidata.org/wiki/Q200705) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Воскресенские_ворота) · [en.wikipedia](https://en.wikipedia.org/wiki/Iberian_Gate_and_Chapel) · [OSM relation/1932724](https://www.openstreetmap.org/relation/1932724)
- **Current state:** not in `LANDMARKS[]`. 
- **Notes:** Missing. English Wikipedia title is “Iberian Gate and Chapel” (Resurrection Gate redirects there); OSM relation 1932724. Start of Tverskaya Street.

### 10. Cathedral of Christ the Saviour — present (`christ-saviour`) · `center-10-christ-saviour`

- **RU / EN:** Храм Христа Спасителя / Cathedral of Christ the Saviour
- **Type / family:** cathedral / religious
- **Coordinates (lat, lon):** 55.7444444, 37.6055556 — Wikidata P625
- **Approx. height:** 103.4 m to the top of the cross (en.wikipedia infobox); 103.5 m (ru.wikipedia prose and infobox)
- **Architect / date:** Konstantin Thon (original 1839–1883; demolished 1931); rebuilt 1994–1999 to his design by Alexey Denisov, Zurab Tsereteli, Mikhail Posokhin and others; consecrated 2000. original 1839–1883; demolished 1931; rebuilt 1994–1999; consecrated 2000.
- **Why recognisable:** Monumental white Russian–Byzantine cathedral with a 103 m gilded central dome and four gold onion domes; dominates the Volkhonka embankment and the Patriarshy Bridge view.
- **IDs:** [Wikidata Q194474](https://www.wikidata.org/wiki/Q194474) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Храм_Христа_Спасителя) · [en.wikipedia](https://en.wikipedia.org/wiki/Cathedral_of_Christ_the_Saviour) · [OSM relation/7314898](https://www.openstreetmap.org/relation/7314898)
- **Current state:** in `LANDMARKS[]` as `christ-saviour` (kind `christSaviour`); coordinate delta vs Wikidata 8.9 m. Also in `START_PLACES[]` as `christ-saviour`.
- **Notes:** Present as LANDMARKS “christ-saviour” and START_PLACES “christ-saviour”. Note Wikidata Q135271 is a different (older/other) Christ the Saviour item abroad — use Q194474 for the Moscow cathedral. QA report 038 says the viewpoint crops the dome.

### 11. Bolshoi Theatre — present (`bolshoi`) · `center-11-bolshoi`

- **RU / EN:** Большой театр / Bolshoi Theatre
- **Type / family:** theatre (opera and ballet) / theatre
- **Coordinates (lat, lon):** 55.7602778, 37.6186111 — Wikidata P625
- **Approx. height:** ≈37 m (ru.wikipedia prose: the mid-19th-c. rebuild reduced the height from 41 m to 37 m)
- **Architect / date:** Osip Bove (1821–1825); after the 1853 fire Albert Kavos rebuilt it 1853–1856. founded 1776; Bove building opened 1825; Kavos rebuild 1856; restoration 2005–2011.
- **Why recognisable:** White classical theatre with an eight-column Corinthian portico, triangular pediment and Apollo’s quadriga over the roof, facing Theatre Square.
- **IDs:** [Wikidata Q138908](https://www.wikidata.org/wiki/Q138908) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Большой_театр) · [en.wikipedia](https://en.wikipedia.org/wiki/Bolshoi_Theatre) · [OSM node/6061084593](https://www.openstreetmap.org/node/6061084593)
- **Current state:** in `LANDMARKS[]` as `bolshoi` (kind `bolshoi`); coordinate delta vs Wikidata 16.4 m. Also in `START_PLACES[]` as `bolshoi`.
- **Notes:** Present as LANDMARKS “bolshoi” and START_PLACES “bolshoi”. Only a theatre POI node carries Q138908 in the extract — the building polygon was not matched by QID; verify before using OSM footprint. QA report 038 records the model facade heading inverted (render-only issue).

### 12. Zaryadye Park — missing · `center-12-zaryadye`

- **RU / EN:** Парк «Зарядье» / Zaryadye Park
- **Type / family:** public park / landscape ensemble / park
- **Coordinates (lat, lon):** 55.751, 37.629 — Wikidata P625
- **Approx. height:** n/a — park; no overall building height. Concert Hall (2018) and the cantilevered “floating bridge” are the key built structures
- **Architect / date:** Diller Scofidio + Renfro (lead) with Hargreaves Associates and Citymakers; built 2014–2017. 2014–2017; opened 2017; Concert Hall 2018.
- **Why recognisable:** 13 ha contemporary park on the old Zaryadye slope, with four landscape zones, the glass Concert Hall and a cantilevered “floating bridge” over the Moskva River — the newest large-scale landmark of the centre.
- **IDs:** [Wikidata Q19908995](https://www.wikidata.org/wiki/Q19908995) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Зарядье_%28парк%29) · [en.wikipedia](https://en.wikipedia.org/wiki/Zaryadye_Park) · [OSM relation/1555621](https://www.openstreetmap.org/relation/1555621)
- **Current state:** not in `LANDMARKS[]`. Also in `START_PLACES[]` as `zaryadye`; coordinate delta 23.6 m.
- **Notes:** Not in LANDMARKS; only START_PLACES “zaryadye” (23.6 m from the Wikidata point). Per AGENTS.md, v1 ownership of Zaryadye Park is in src/world/parks.ts (not audited here); a separate landmark record would need coordination to avoid double geometry.

### 13. State Tretyakov Gallery — missing · `center-13-tretyakov`

- **RU / EN:** Государственная Третьяковская галерея / State Tretyakov Gallery
- **Type / family:** art museum / museum
- **Coordinates (lat, lon):** 55.741389, 37.620864 — Wikidata P625
- **Approx. height:** ≈15 m derived from OSM building:levels=4 (4 × 3.3 m + 2 m roof allowance); facade gables not included; no published overall height found
- **Architect / date:** Viktor Vasnetsov (facade design, 1902–1904); museum founded 1856. founded 1856; facade 1902–1904; building 1906.
- **Why recognisable:** The ornate Russian-revival “terem” façade by Viktor Vasnetsov on Lavrushinsky Lane, the public face of Russia’s best-known art gallery.
- **IDs:** [Wikidata Q183334](https://www.wikidata.org/wiki/Q183334) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Третьяковская_галерея) · [en.wikipedia](https://en.wikipedia.org/wiki/Tretyakov_Gallery) · [OSM relation/1907261](https://www.openstreetmap.org/relation/1907261)
- **Current state:** not in `LANDMARKS[]`. 
- **Notes:** Missing. OSM building:levels=4; building:architecture=pseudo-russian. Sits in Zamoskvorechye, ~1.2 km south of Red Square — at the edge of the “historic centre” scope.

### 14. Pashkov House — missing · `center-14-pashkov-house`

- **RU / EN:** Дом Пашкова (Пашков дом) / Pashkov House
- **Type / family:** historic mansion / library / historic-mansion
- **Coordinates (lat, lon):** 55.74956207, 37.60796937 — Wikidata P625
- **Approx. height:** ≈12 m derived from OSM building:levels=3 (3 × 3.3 m + 2 m roof allowance); rotunda/belvedere not included; no published overall height found
- **Architect / date:** Vasily Bazhenov. 1784–1786.
- **Why recognisable:** Crisp white neoclassical mansion on a hill above the Kremlin with columned porticoes and a belvedere; one of Moscow’s best-loved Enlightenment silhouettes.
- **IDs:** [Wikidata Q949402](https://www.wikidata.org/wiki/Q949402) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Дом_Пашкова) · [en.wikipedia](https://en.wikipedia.org/wiki/Pashkov_House) · [OSM relation/5969167](https://www.openstreetmap.org/relation/5969167)
- **Current state:** not in `LANDMARKS[]`. 
- **Notes:** Missing. OSM building:levels=3. Now part of the Russian State Library complex (Q1048694); do not confuse the two entries.

### 15. Kitay-gorod Wall (Zaryadye fragment) — missing · `center-15-kitay-gorod-wall`

- **RU / EN:** Китайгородская стена (фрагмент в Зарядье) / Kitay-gorod Wall (Zaryadye fragment)
- **Type / family:** fortification wall (fragment) / fortification
- **Coordinates (lat, lon):** 55.751301, 37.632544 — Wikidata P625
- **Approx. height:** original wall >6 m (ru.wikipedia), length 2,567 m; surviving fragments vary. Point is the Zaryadye fragment (Wikidata Q117462694)
- **Architect / date:** Petrok Maly (leader of construction), under Elena Glinskaya. 1535–1538; mostly demolished in the 1930s; fragments and reconstructions remain.
- **Why recognisable:** Low red-brick remnants of the 16th-century Kitay-gorod defensive wall, notably the free-standing fragment in Zaryadye; they anchor the name and outline of the Kitay-Gorod district east of Red Square.
- **IDs:** [Wikidata Q117462694](https://www.wikidata.org/wiki/Q117462694) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Китайгородская_стена) · [OSM way/35552032](https://www.openstreetmap.org/way/35552032)
- **Current state:** not in `LANDMARKS[]`. 
- **Notes:** Missing. Wikidata item is specifically the Zaryadye fragment (Q117462694); the PBF has 11 “Китайгородская стена” ways (35552032, 397241272, 397241273, 417600982, 417607473, 417611411, 417612928, 417884566, 615173812, 668757934, 1426481065) plus a separate round-tower reconstruction. Use the Zaryadye fragment as the point anchor; treat the whole wall as a linear feature.

## 5. Current-state check against `src/data/landmarks.ts`

Snapshot of the file on 2026-12-22: **17 `LANDMARKS`**, **13 `START_PLACES`**, **16 `EXCLUSION_CIRCLES`**, plus the `KREMLIN_HULL` polygon. Of 15 candidates, **6 match** existing `LANDMARKS` ids and **9 do not**.

| Candidate | Existing record | Source array | Existing lat, lon | Wikidata lat, lon | Δ (m) |
|---|---|---|---|---|---:|
| Saint Basil's Cathedral | `st-basil` | LANDMARKS | 55.75247, 37.62316 | 55.7525, 37.6230556 | 7.3 |
| Moscow Kremlin | `kremlin` | LANDMARKS | 55.75162, 37.61812 | 55.7516667, 37.6177778 | 22.0 |
| Red Square | `red-square` | START_PLACES | 55.75373, 37.62076 | 55.7541667, 37.62 | 68.0 |
| GUM | `gum` | LANDMARKS | 55.7547, 37.62144 | 55.7547222, 37.6215 | 4.5 |
| State Historical Museum | `history-museum` | LANDMARKS | 55.75532, 37.61788 | 55.755, 37.6180556 | 37.2 |
| Cathedral of Christ the Saviour | `christ-saviour` | LANDMARKS | 55.74452, 37.60551 | 55.7444444, 37.6055556 | 8.9 |
| Bolshoi Theatre | `bolshoi` | LANDMARKS | 55.76013, 37.61861 | 55.7602778, 37.6186111 | 16.4 |
| Zaryadye Park | `zaryadye` | START_PLACES | 55.75121, 37.62895 | 55.751, 37.629 | 23.6 |

Observations:

- The six existing `LANDMARKS` coordinates for these candidates differ from the Wikidata points by **4.5–37.2 m** (largest: State Historical Museum, 37.2 m; then Kremlin 22.0 m, Bolshoi 16.4 m, Christ the Saviour 8.9 m, Saint Basil’s 7.3 m, GUM 4.5 m). These are different definitions of a centre for large buildings, not evidence of an error.
- `START_PLACES` Red Square is 68.0 m from the Wikidata square centroid, as expected for a large open space. Zaryadye is 23.6 m off.
- `KREMLIN_HULL` is documented in the source as the convex hull of OSM relation 1360641, which matches the OSM id retrieved from the local extract. Kremlin exclusion is polygon-based, not a circle.
- **Spasskaya Tower** has no standalone `LANDMARKS` entry but is already modelled inside the `kremlin` landmark (QA report 038: “Spasskaya clock tower with star”). Record it as a separate candidate only if the Kremlin model is not reused.
- **Bolshoi**: only an OSM POI node (6061084593) carries Q138908 in the extract; no QID-tagged building polygon was matched. QA report 038 also records a heading bug for the Bolshoi model facade (render-only; not checked here).
- The 9 missing candidates are, in order: Spasskaya Tower; Red Square; Lenin’s Mausoleum; Kazan Cathedral; Resurrection Gate; Zaryadye Park; State Tretyakov Gallery; Pashkov House; Kitay-gorod Wall.

## 6. Height evidence and conflicts

| # | Candidate | approx_m | evidence | basis / caveat |
|---:|---|---:|---|---|
| 1 | Saint Basil's Cathedral | — | range-conflict | 47.5 m (official saintbasil.ru figure cited by en.wikipedia infobox) vs >60 m (ru.wikipedia prose) vs 67 m (OSM height tag) — unresolved 47.5–67 m range; review before modelling |
| 2 | Moscow Kremlin | — | range | walls 5–19 m; towers up to 80 m (ru.wikipedia infobox). Tower examples in OSM: Troitskaya 80 m, Spasskaya 71 m, Nikolskaya 70.4 m, Vodovzvodnaya 61.25 m, Borovitskaya 54 m, Taynitskaya 38.4 m, Kutafya 13.5 m |
| 3 | Spasskaya Tower | 71 | reported | 71 m with the star; 67.3 m masonry height (ru.wikipedia infobox); OSM height=71 m; Wikidata P2048=71 m |
| 4 | Red Square | — | not-applicable | n/a — open public space |
| 5 | GUM | 15 | derived | ≈15 m derived from OSM building:levels=4 (4 × 3.3 m + 2 m roof allowance); no published overall height found |
| 6 | State Historical Museum | 12 | derived | ≈12 m derived from OSM building:levels=3 (3 × 3.3 m + 2 m roof allowance); does not include the twin tent towers; no published overall height found |
| 7 | Lenin’s Mausoleum | 12 | reported | 12 m (ru.wikipedia infobox); Wikidata P2048=12 m |
| 8 | Kazan Cathedral, Moscow | 9 | derived | ≈9 m derived from OSM building:levels=2 (2 × 3.3 m + 2 m roof allowance); tent roofs and cross not included; no published overall height found |
| 9 | Resurrection Gate (Iberian Gate and Chapel) | — | not-found | no height found in reviewed sources (Wikidata, ru.wikipedia infobox, OSM object has no height tag) |
| 10 | Cathedral of Christ the Saviour | 103.4 | reported | 103.4 m to the top of the cross (en.wikipedia infobox); 103.5 m (ru.wikipedia prose and infobox) |
| 11 | Bolshoi Theatre | 37 | reported | ≈37 m (ru.wikipedia prose: the mid-19th-c. rebuild reduced the height from 41 m to 37 m) |
| 12 | Zaryadye Park | — | not-applicable | n/a — park; no overall building height. Concert Hall (2018) and the cantilevered “floating bridge” are the key built structures |
| 13 | State Tretyakov Gallery | 15 | derived | ≈15 m derived from OSM building:levels=4 (4 × 3.3 m + 2 m roof allowance); facade gables not included; no published overall height found |
| 14 | Pashkov House | 12 | derived | ≈12 m derived from OSM building:levels=3 (3 × 3.3 m + 2 m roof allowance); rotunda/belvedere not included; no published overall height found |
| 15 | Kitay-gorod Wall (Zaryadye fragment) | 6 | reported | original wall >6 m (ru.wikipedia), length 2,567 m; surviving fragments vary. Point is the Zaryadye fragment (Wikidata Q117462694) |

**Conflict requiring review — Saint Basil’s Cathedral.** English Wikipedia’s infobox gives `height_max = 47.5 m`, citing saintbasil.ru; Russian Wikipedia prose says the building is “more than 60 m”; the OSM relation 3030568 has `height=67`; Wikidata `P2048 = 47.5`. The JSON keeps `height_m_approx: null` and records the 47.5–67 m range as unresolved. Do not treat any single figure as measured without checking the official source.

**Derived estimates (not measured).** GUM 15 m (OSM `building:levels=4`), Historical Museum 12 m (3), Kazan Cathedral 9 m (2), Tretyakov Gallery 15 m (4), Pashkov House 12 m (3) use the uniform formula `levels × 3.3 m + 2 m roof allowance`. They exclude tent towers, gables, rotundas and other roof structures and must not be treated as survey data. For comparison, the OSM filename-level height tags are absent for all five.

**Reported figures.** Spasskaya 71 m (with star; 67.3 m masonry); Lenin’s Mausoleum 12 m; Christ the Saviour 103.4 m to the cross (en) / 103.5 m (ru); Bolshoi ≈37 m; Kitay-gorod original wall >6 m (length 2,567 m) — not a survey of the surviving Zaryadye fragment.

**No height found:** Resurrection Gate (no height in the reviewed sources). **Not applicable:** Red Square (open space), Zaryadye Park (park). **Ensemble range:** Moscow Kremlin — walls 5–19 m, towers up to 80 m (ru.wikipedia infobox; OSM tower tags include Troitskaya 80 m, Spasskaya 71 m, Nikolskaya 70.4 m, Vodovzvodnaya 61.25 m, Borovitskaya 54 m, Taynitskaya 38.4 m, Kutafya 13.5 m).

## 7. Reserve candidates (not counted in the 15)

These are also individually recognisable centre landmarks, but the 12–15 slot cap kept them out of the main list. They are useful if the shortlist is expanded or if one of the 15 is dropped.

| Candidate | Height (m) | IDs | Note |
|---|---:|---|---|
| Ivan the Great Bell Tower (Колокольня Ивана Великого) | 81 | [Wikidata Q957441](https://www.wikidata.org/wiki/Q957441) · [OSM relation/1359281](https://www.openstreetmap.org/relation/1359281) | 81 m white bell tower inside the Kremlin (ru.wikipedia; Wikidata P2048=81 m); tallest Kremlin structure, visible above the walls. 1505–1508, Bon Fryazin; upper tier 1600. |
| Moscow Manege (Манеж) | 20 | [Wikidata Q1889165](https://www.wikidata.org/wiki/Q1889165) · [OSM relation/3062892](https://www.openstreetmap.org/relation/3062892) | 1817, Osip Bove / Augustin de Betancourt; 166 × 44 m hall; ru.wikipedia says 20 m high, OSM height=24 m; OSM relation 3062892. Adjacent to the Kremlin and Alexander Garden. |
| Grand Kremlin Palace (Большой Кремлёвский дворец) | 47 | [Wikidata Q1370087](https://www.wikidata.org/wiki/Q1370087) · [OSM relation/225033](https://www.openstreetmap.org/relation/225033) | 1838–1849, Konstantin Thon; 47 m, 125 m long (ru.wikipedia); OSM relation 225033; within the Kremlin hull. |
| TsUM (ЦУМ) | — | [Wikidata Q2020019](https://www.wikidata.org/wiki/Q2020019) · [OSM relation/2669485](https://www.openstreetmap.org/relation/2669485) | 1908, Roman Klein; neo-gothic department store at Petrovka/Teatralnaya Ploshchad; OSM building:levels=7 (height derived only); OSM relation 2669485. |
| Hotel Metropol (Метрополь) | — | [Wikidata Q2034313](https://www.wikidata.org/wiki/Q2034313) · [OSM relation/85761](https://www.openstreetmap.org/relation/85761) | 1899–1905; William Walcot, Lev Kekushev, Nikolai Shevyakov and others; Art Nouveau hotel facing Teatralny Proyezd; OSM building:levels=5 (height derived only); OSM relation 85761. Wikidata lists two coordinate values (55.758333,37.621389 and 55.758768,37.621203) — use the former for now. |
| Dormition Cathedral (Успенский собор) | — | [Wikidata Q748910](https://www.wikidata.org/wiki/Q748910) · [OSM relation/3028585](https://www.openstreetmap.org/relation/3028585) | 1475–1479, Aristotile Fioravanti; the Kremlin’s principal cathedral; OSM relation 3028585, Wikidata Q748910. |
| Kremlin Armoury (Оружейная палата) | — | [Wikidata Q1304121](https://www.wikidata.org/wiki/Q1304121) · [OSM relation/1359335](https://www.openstreetmap.org/relation/1359335) | 1806 / 1851, Konstantin Thon; museum on the Kremlin’s southwestern side; OSM relation 1359335; Wikidata Q1304121. |
| Tretyakovsky Proyezd (Третьяковский проезд) | — | [Wikidata Q4462722](https://www.wikidata.org/wiki/Q4462722) · [OSM way/30639327](https://www.openstreetmap.org/way/30639327) | Drawn by Alexander Kaminsky for the Tretyakov brothers (1870s); short ornate lane between Kitay-Gorod and Theatre Square; OSM way 30639327 and Wikidata Q4462722. |
| Pushkin Museum of Fine Arts (Государственный музей изобразительных искусств имени А. С. Пушкина) | — | [Wikidata Q4872](https://www.wikidata.org/wiki/Q4872) · [OSM relation/2421978](https://www.openstreetmap.org/relation/2421978) | 1898–1912, Roman Klein; Volkhonka; OSM relation 2421978; Wikidata Q4872. |
| Lubyanka Building (Здание органов госбезопасности на Лубянке) | — | [Wikidata Q646334](https://www.wikidata.org/wiki/Q646334) | Historic Lubyanka Square building (former insurance society; rebuilt for the Soviet security services). Wikidata P84 lists Alexander Ivanov and Alexey Shchusev; Q646334; no OSM object matched by QID in the local extract. |

## 8. Gaps, conflicts and recommended next steps

1. **Decide the 9 missing items one by one.** Do not add all 9 blindly: Red Square and Zaryadye are large-area anchors already present as `START_PLACES`; Spasskaya is already inside the kremlin model; Zaryadye has separate park ownership (see `AGENTS.md` v1 role 61, `src/world/parks.ts`, not audited here). The clearest pure additions are Lenin’s Mausoleum, Kazan Cathedral, Resurrection Gate and the Kitay-gorod wall fragment.
2. **Resolve Saint Basil’s height conflict first** (47.5 vs >60 vs 67 m) before using a height for modelling; cite the official saintbasil.ru page or a measured survey.
3. **Treat derived heights as placeholders only.** If the renderer needs more accurate heights for GUM, Historical Museum, Kazan Cathedral, Tretyakov Gallery or Pashkov House, run a dedicated measurement or source check. Do not silently promote the derived numbers to “measured”.
4. **Verify OSM object ids against a fresh extract** before ingestion: the snapshot is 2026-12-19; duplicate QID objects exist for Saint Basil (3224486, 3030568) and Spasskaya (relation 1360656, node 2203001685); Bolshoi lacks a matched building polygon.
5. **Check the 68 m Red Square coordinate delta** if the start point is ever re-surveyed; the candidate point is the Wikidata square centroid, while the current `START_PLACES` point is a viewpoint.
6. **No field survey and no visual audit** was performed here. QA report 038 remains the only visual evidence cited (GUM/Bolshoi heading issues); this task did not re-capture screenshots.

## 9. Source register and licences

| Source | Use | Access / version | Licence |
|---|---|---|---|
| [Wikidata](https://query.wikidata.org/) + `wbgetentities` | QIDs, P625 coordinates, P2048 heights, P571 inception, P84 architect, P402 OSM ids, P856 sites | queried 2026-12-22 | CC0 1.0 (structured data) |
| [Russian Wikipedia](https://ru.wikipedia.org/) (`action=raw` infoboxes/text) | heights, architect/date, description | 2026-12-22 | CC BY-SA 4.0 (text; attribution required for reuse) |
| [English Wikipedia](https://en.wikipedia.org/) (API batch) | cross-checks: Saint Basil 47.5 m, Christ the Saviour 103.4 m; article identity | 2026-12-22 | CC BY-SA 4.0 (text) |
| [OpenStreetMap](https://www.openstreetmap.org/) — `data/raw/Moscow.osm.pbf` (BBBike) | OSM object ids, `building:levels`, height and tag checks | header `2026-12-19T00:00:00Z`; 85,994,364 bytes; sha256 `518ee6f0…d293c9` (see `input_integrity.json`) | ODbL 1.0, © OpenStreetMap contributors |
| `src/data/landmarks.ts` | present/missing state, existing ids, coordinate comparison | repo snapshot 2026-12-22 (17 LANDMARKS / 13 START_PLACES) | project source |
| QA report 038 (`docs/agent-reports/038-landmark-spotcheck.md`) | only visual evidence quoted (Spasskaya inside kremlin; GUM/Bolshoi heading; Christ crop) | 2026-12-22 | project document |

Per-candidate URLs (Wikidata, Russian/English Wikipedia, OSM object) are in the JSON `source_urls` arrays; the displayed links in §4 are the same set. Licence hygiene: ODbL attribution and Wikipedia attribution must be preserved if this material is copied into an integrated data layer; this file is a research reference, not an ingest manifest.

## 10. Reproduction pointers

- Find OSM objects by `wikidata` tag or name in `data/raw/Moscow.osm.pbf` via pyosmium (`SimpleHandler`; note `Node`/`Way`/`Relation` objects expose `.tags`, `.id` but not `.type`).
- Wikidata: `SERVICE wikibase:around` around `Point(37.6208 55.7539)` with radius 1.6 km returned 481 rows; entity details via `wbgetentities`; per-item `P625` coordinates are stored in the JSON.
- Wikipedia raw text: `https://ru.wikipedia.org/w/index.php?title=<TITLE>&action=raw` (follow `#перенаправление` redirects, e.g. “Государственная Третьяковская галерея” → “Третьяковская галерея”, “Пашков дом” → “Дом Пашкова”).
- Coordinate delta: haversine, R = 6,371,008.8 m, rounded to 0.1 m; see `coordinate_check_existing` in the JSON.

_Data-only research for Phase 0A. Graphics frozen; no changes to `src/`, public assets, tiles, or the build._
