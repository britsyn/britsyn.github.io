# Landmark references — religious architecture

**Task:** task-31 · `lm04-religious` · BIKE MOSCOW 2.0 Phase 0A data research (graphics frozen)  
**Date:** 2026-12-22 · **Scope:** Moscow inside MKAD · **Candidates:** 15  
**Machine-readable data:** [`data/enrichment/landmarks_religious.json`](../../data/enrichment/landmarks_religious.json)

## 1. Headline

15 candidate churches, monasteries and other religious buildings, each with verified Wikidata and OpenStreetMap identifiers, a coordinate, a sourced approximate height (where one exists), a construction date, a short significance note and a checked in-game status.

| Measure | Count |
|---|---:|
| Candidates | 15 |
| Present as dedicated curated landmarks | 2 |
| Present only inside the `kremlin` ensemble model | 4 |
| Missing (no dedicated model or LANDMARKS id) | 9 |
| Wikidata QID | 15 / 15 |
| OSM object id | 15 / 15 (9 relations, 6 ways) |
| Numeric approximate height | 11 / 15 |
| Height intentionally left `null` | 4 / 15 |

**Only two religious landmarks are dedicated curated landmarks today:** Saint Basil's Cathedral and the Cathedral of Christ the Saviour. The three cathedrals and the bell tower on Cathedral Square exist only as part of `buildKremlin` — they have no own `LANDMARKS` id, no exclusion circle, no separate search label. Nothing on this list is present as an individually curated landmark beyond those six objects (2 dedicated + 4 ensemble sub-models).

## 2. Presence status — definitions and evidence

| Status | Meaning | Count |
|---|---|---:|
| `present` | Dedicated `LANDMARKS` entry, builder and `EXCLUSION_CIRCLES` entry in the repo. | 2 |
| `present_ensemble` | Geometry modelled inside `buildKremlin` (`src/world/landmarks.ts:2078`), but no separate `LANDMARKS` id / exclusion circle / searchable name. | 4 |
| `missing` | No dedicated builder or `LANDMARKS` id found in `src/`. A generic OSM footprint may still exist in tile data; that was not assessed here. | 9 |

Evidence inspected on 2026-12-22:

- `src/data/landmarks.ts`: **17** `LANDMARKS` entries (lines 6–24), 13 `START_PLACES`, 16 `EXCLUSION_CIRCLES` (lines 46–63).
- `src/world/landmarks.ts`: 2,335 lines; `buildSaintBasil` at line 444, `buildChristSaviour` at line 815, `buildKremlin` at line 2078. The Kremlin block models `Dormition Cathedral` (line 2167), `Annunciation Cathedral` (2184), `Archangel Cathedral` (2196) and `Ivan the Great Bell Tower (82 m)` (2212).
- Saint Basil's: `LANDMARKS` id `st-basil` (`src/data/landmarks.ts:7`), exclusion circle radius 62 m (line 47); builder `buildSaintBasil` (444).
- Christ the Saviour: `LANDMARKS` id `christ-saviour` (`src/data/landmarks.ts:11`), exclusion circle radius 90 m (line 50); builder `buildChristSaviour` (815).
- The four Kremlin objects are covered only by the single `kremlin` entry (`src/data/landmarks.ts:8`) and the `KREMLIN_HULL` exclusion (line 66), not by individual ids.
- A generic church builder exists (`buildGenericChurch`, `src/world/landmarks.ts:1195`; `genericChurch` kind, switch at 2310) but no `LANDMARKS` entry currently uses it.
- Missing candidates: a case-insensitive grep of `src/` for `kazan|novodevich|donskoy|danilov|kolomensk|fili|khamovnik|immaculate|mosque` returned **no matches**.
- For differing coordinate detail: game coordinates already in `LANDMARKS` are 55.75247, 37.62316 (Saint Basil's) and 55.74452, 37.60551 (Christ the Saviour), i.e. ~8 m and ~9 m from the Wikidata points used here.

## 3. The 15 candidates

`status`: `present` = dedicated landmark; `present_ensemble` = only inside the Kremlin ensemble model; `missing` = no dedicated model. Heights are approximate, source-reported and refer to different things (top of cross, masonry, spire, bell tower) — see §4 before using them.

| # | id | Русское название | English | Type | lat, lon | Height, m | Date | Status |
|---:|---|---|---|---|---|---:|---|---|
| 1 | `st-basil` | Собор Василия Блаженного (Покровский собор) | Saint Basil's Cathedral | Orthodox cathedral | 55.752500, 37.623056 | 65 | 1555–1561 | present |
| 2 | `christ-saviour` | Храм Христа Спасителя | Cathedral of Christ the Saviour | Orthodox cathedral | 55.744444, 37.605556 | 103.4 | 1839–1883; demolished 1931; current building 1995–2000 | present |
| 3 | `dormition` | Успенский собор (Московский Кремль) | Dormition Cathedral (Assumption Cathedral) | Orthodox cathedral | 55.750947, 37.617262 | 49 | 1475–1479 | present (ensemble only) |
| 4 | `annunciation` | Благовещенский собор (Московский Кремль) | Cathedral of the Annunciation | Orthodox cathedral | 55.750028, 37.617018 | — (null) | 1484–1489 | present (ensemble only) |
| 5 | `archangel` | Архангельский собор (Московский Кремль) | Cathedral of the Archangel | Orthodox cathedral | 55.750194, 37.617755 | 21 | 1505–1508 | present (ensemble only) |
| 6 | `ivan-great` | Колокольня Ивана Великого | Ivan the Great Bell Tower | bell tower | 55.750713, 37.618202 | 81 | 1508 | present (ensemble only) |
| 7 | `novodevichy` | Новодевичий монастырь | Novodevichy Convent | Orthodox convent | 55.725972, 37.556583 | 72 | 1524 | missing |
| 8 | `donskoy` | Донской монастырь | Donskoy Monastery | Orthodox monastery | 55.714444, 37.602083 | 47 | 1591; Great Cathedral 1684–1698 | missing |
| 9 | `danilov` | Данилов монастырь | Danilov Monastery | Orthodox monastery | 55.710833, 37.630556 | 45 | 1282 (traditional foundation); katholikon 1561; gate bell tower 1732 | missing |
| 10 | `kazan` | Казанский собор (Москва) | Kazan Cathedral, Moscow | Orthodox cathedral | 55.755406, 37.619253 | — (null) | 1625; rebuilt 1990–1993 | missing |
| 11 | `ascension` | Церковь Вознесения Господня в Коломенском | Church of the Ascension, Kolomenskoye | Orthodox church | 55.667222, 37.670833 | 62 | 1528–1532 | missing |
| 12 | `fili` | Храм Покрова Пресвятой Богородицы в Филях | Church of the Intercession at Fili | Orthodox church | 55.750692, 37.510158 | — (null) | 1690–1694 | missing |
| 13 | `khamovniki` | Храм Николая Чудотворца в Хамовниках | Church of St. Nicholas in Khamovniki | Orthodox church | 55.732058, 37.591498 | — (null) | 1679–1682 | missing |
| 14 | `immaculate` | Собор Непорочного зачатия Пресвятой Девы Марии (Москва) | Cathedral of the Immaculate Conception (Moscow) | Catholic cathedral | 55.767191, 37.571197 | 62 | 1901–1911 | missing |
| 15 | `mosque` | Московская соборная мечеть | Moscow Cathedral Mosque | Sunni mosque | 55.779100, 37.627009 | 78 | 2015 (original 1904, demolished 2011) | missing |

### Significance

- **`st-basil` — Saint Basil's Cathedral.** UNESCO World Heritage (Kremlin and Red Square, 1990). Built for Ivan IV after the capture of Kazan; eight side churches around the central Church of the Intercession; Moscow's most recognisable multi-domed silhouette.
- **`christ-saviour` — Cathedral of Christ the Saviour.** Patriarchal cathedral rebuilt 1995–2000 on the site of Konstantin Thon's 19th-century cathedral (consecrated 1883, demolished 1931); 103.4 m, the tallest Orthodox church in Moscow; stands on the Moskva riverfront by the Patriarchal Bridge.
- **`dormition` — Dormition Cathedral (Assumption Cathedral).** Coronation church of Russian rulers and seat of the Moscow metropolitans and patriarchs; built by Aristotle Fioravanti; part of the UNESCO Kremlin ensemble.
- **`annunciation` — Cathedral of the Annunciation.** Private chapel of the Muscovite grand princes and tsars, built by Pskov architects; one of the three cathedrals on Cathedral Square and part of the UNESCO Kremlin ensemble.
- **`archangel` — Cathedral of the Archangel.** Necropolis of Moscow's grand princes and tsars (46 burials), built by Aleviz the New on the site of a 1333 cathedral; part of the UNESCO Kremlin ensemble.
- **`ivan-great` — Ivan the Great Bell Tower.** Tallest structure of the Kremlin and of Moscow until 1600, built by Bon Fryazin; the ensemble includes the Assumption Belfry. The OSM relation is named for the Church of St John Climacus inside the tower.
- **`novodevichy` — Novodevichy Convent.** UNESCO World Heritage (2004); founded 1524 by Vasili III; Smolensky Cathedral (1524–25); burial place of Tsarevna Sofia; its 72 m bell tower is the ensemble's vertical landmark.
- **`donskoy` — Donskoy Monastery.** Founded 1591; walled monastery with the Great Cathedral (1684–1698, Naryshkin baroque); Georgian royal and Russian noble necropolis; returned to the church in 1992.
- **`danilov` — Danilov Monastery.** Moscow's oldest surviving monastery (founded late 13th century, traditionally 1282 by Prince Daniel); headquarters of the Russian Orthodox Church since 1983; 45 m gate bell tower.
- **`kazan` — Kazan Cathedral, Moscow.** Shrine of the Kazan Icon at the north-west corner of Red Square; rebuilt 1990–1993 to P. Baranovsky's reconstruction; the first church rebuilt after the Soviet era.
- **`ascension` — Church of the Ascension, Kolomenskoye.** UNESCO World Heritage (1994); one of the first tent-roof stone churches in Russia; the 62 m tower church on the Kolomenskoye royal estate was built in honour of the birth of Ivan IV.
- **`fili` — Church of the Intercession at Fili.** Early Naryshkin baroque five-tiered centric church built for the Naryshkin family; now a branch of the Andrei Rublev Museum; a textbook example of Moscow baroque.
- **`khamovniki` — Church of St. Nicholas in Khamovniki.** Five-domed 17th-century posad church with a tall tented bell tower; one of the best surviving examples of Moscow's uzorochye style; near Park Kultury.
- **`immaculate` — Cathedral of the Immaculate Conception (Moscow).** Neo-Gothic cathedral built 1901–1911; the largest Catholic cathedral in Russia and the seat of the Archdiocese of the Mother of God in Moscow; known for its organ.
- **`mosque` — Moscow Cathedral Mosque.** Reopened in 2015 on the site of the 1904 mosque; one of the largest mosques in Europe; six minarets and a 46 m dome; capacity about 10,000.

## 4. Approximate height evidence

Heights are recorded only where a cited source states one. `null` means no reliable published figure was found in the en/ru Wikipedia, Wikidata or OSM tags inspected — no estimate was substituted. Use these as massing cues, not survey data.

| id | approx_height_m | Source / caveat |
|---|---:|---|
| `st-basil` | 65 | Overall height ~65 m is widely cited; the central tent tower is 47.5 m (enWikipedia infobox citing saintbasil.ru); OSM height tag is 67 m; ruWikipedia says 'over 60 m'. Conflict unresolved: use 65–67 m as the silhouette envelope and 47.5 m for the tower itself. |
| `christ-saviour` | 103.4 | 103.4 m to the top of the cross (enWikipedia infobox); the article text also gives 103 m. |
| `dormition` | 49 | 49 m with cross (diocesan publication); other secondary sources give 45 m (m24.ru) and 55 m (RUSSPASS). Range 45–55 m; no primary measurement verified. |
| `annunciation` | null | No reliable published height found in the en/ru Wikipedia, Wikidata or OSM tags inspected; left null rather than guessed. |
| `archangel` | 21 | 21 m per ruWikipedia and azbyka.ru (main volume; likely without cross). No primary measurement verified. |
| `ivan-great` | 81 | 81 m per enWikipedia and Wikidata P2048; ruWikipedia also states 81 m. |
| `novodevichy` | 72 | 72 m bell tower (enWikipedia and ruWikipedia); the complex is otherwise low-rise. |
| `donskoy` | 47 | Bell tower ≈47 m to the cross (22 sazhen ≈ 46.9 m, azbyka.ru; 21 sazhen without cross); a 2025 TV report describes filming from 50 m. Use 47–50 m. |
| `danilov` | 45 | 45 m gate bell tower (official monastery site msdm.ru). |
| `kazan` | null | No reliable published height found in the en/ru Wikipedia, Wikidata or OSM tags inspected; left null rather than guessed. |
| `ascension` | 62 | 62 m (ruWikipedia; Moscow heritage publication on mos.ru). |
| `fili` | null | No reliable published height found in the en/ru Wikipedia, Wikidata or OSM tags inspected; left null rather than guessed. |
| `khamovniki` | null | No reliable published height found in the en/ru Wikipedia, Wikidata or OSM tags inspected; left null rather than guessed. |
| `immaculate` | 62 | ≈62 m spire height per a Moscow tour guide (extraguide.ru); not verified in a primary source — low confidence. |
| `mosque` | 78 | Main minarets 78 m (ruWikipedia; an alternative figure is 72 m); main dome 46 m high and 27 m in diameter. |

Height-source URLs are stored per candidate in `height_source_urls` in the JSON. Key conflicts worth knowing before modelling:

- **Saint Basil's:** 47.5 m is the central tent tower (enWikipedia infobox citing saintbasil.ru); the commonly quoted overall figure is ~65 m, OSM's `height` tag is 67 m, and ruWikipedia says “over 60 m”. The JSON uses 65 m as the silhouette envelope and records the conflict.
- **Dormition Cathedral:** 49 m with cross (diocesan publication), 45 m (m24.ru) and 55 m (RUSSPASS) are all in circulation.
- **Donskoy:** the bell tower is 22 sazhen ≈ 46.9 m to the cross (azbyka.ru); a 2025 TV report speaks of filming from 50 m.
- **Immaculate Conception:** the 62 m spire figure comes from a tour guide, not a primary source — marked low confidence.
- **Moscow Cathedral Mosque:** main minarets 78 m per ruWikipedia (an alternative figure is 72 m); dome 46 m high, 27 m across.

## 5. Identifiers and links

Coordinates come from Wikidata P625 (`coord_source: wikidata`) or from the OSM relation/way centroid (`coord_source: osm-centroid`); each candidate stores its `coord_source_url`. The four Kremlin-centre points were computed as the mean node position of the OSM relation's member ways in the bbox extract; single-building way points are the mean of the way's nodes from the local PBF scan.

| id | Wikidata | OSM | Wikipedia EN | Wikipedia RU |
|---|---|---|---|---|
| `st-basil` | [Q129846](https://www.wikidata.org/wiki/Q129846) | [relation/3030568](https://www.openstreetmap.org/relation/3030568) | [en](https://en.wikipedia.org/wiki/Saint_Basil%27s_Cathedral) | [ru](https://ru.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BC_%D0%92%D0%B0%D1%81%D0%B8%D0%BB%D0%B8%D1%8F_%D0%91%D0%BB%D0%B0%D0%B6%D0%B5%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE) |
| `christ-saviour` | [Q194474](https://www.wikidata.org/wiki/Q194474) | [relation/7314898](https://www.openstreetmap.org/relation/7314898) | [en](https://en.wikipedia.org/wiki/Cathedral_of_Christ_the_Saviour) | [ru](https://ru.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BC_%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%B0_%D0%A1%D0%BF%D0%B0%D1%81%D0%B8%D1%82%D0%B5%D0%BB%D1%8F) |
| `dormition` | [Q748910](https://www.wikidata.org/wiki/Q748910) | [relation/3028585](https://www.openstreetmap.org/relation/3028585) | [en](https://en.wikipedia.org/wiki/Dormition_Cathedral%2C_Moscow) | [ru](https://ru.wikipedia.org/wiki/%D0%A3%D1%81%D0%BF%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%81%D0%BE%D0%B1%D0%BE%D1%80_%28%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%9A%D1%80%D0%B5%D0%BC%D0%BB%D1%8C%29) |
| `annunciation` | [Q1160154](https://www.wikidata.org/wiki/Q1160154) | [relation/1359251](https://www.openstreetmap.org/relation/1359251) | [en](https://en.wikipedia.org/wiki/Cathedral_of_the_Annunciation%2C_Moscow) | [ru](https://ru.wikipedia.org/wiki/%D0%91%D0%BB%D0%B0%D0%B3%D0%BE%D0%B2%D0%B5%D1%89%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%81%D0%BE%D0%B1%D0%BE%D1%80_%28%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%9A%D1%80%D0%B5%D0%BC%D0%BB%D1%8C%29) |
| `archangel` | [Q917830](https://www.wikidata.org/wiki/Q917830) | [relation/1359243](https://www.openstreetmap.org/relation/1359243) | [en](https://en.wikipedia.org/wiki/Cathedral_of_the_Archangel) | [ru](https://ru.wikipedia.org/wiki/%D0%90%D1%80%D1%85%D0%B0%D0%BD%D0%B3%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%81%D0%BE%D0%B1%D0%BE%D1%80_%28%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%9A%D1%80%D0%B5%D0%BC%D0%BB%D1%8C%29) |
| `ivan-great` | [Q957441](https://www.wikidata.org/wiki/Q957441) | [relation/1359281](https://www.openstreetmap.org/relation/1359281) | [en](https://en.wikipedia.org/wiki/Ivan_the_Great_Bell_Tower) | [ru](https://ru.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BB%D0%BE%D0%BA%D0%BE%D0%BB%D1%8C%D0%BD%D1%8F_%D0%98%D0%B2%D0%B0%D0%BD%D0%B0_%D0%92%D0%B5%D0%BB%D0%B8%D0%BA%D0%BE%D0%B3%D0%BE) |
| `novodevichy` | [Q270725](https://www.wikidata.org/wiki/Q270725) | [relation/1543094](https://www.openstreetmap.org/relation/1543094) | [en](https://en.wikipedia.org/wiki/Novodevichy_Convent) | [ru](https://ru.wikipedia.org/wiki/%D0%9D%D0%BE%D0%B2%D0%BE%D0%B4%D0%B5%D0%B2%D0%B8%D1%87%D0%B8%D0%B9_%D0%BC%D0%BE%D0%BD%D0%B0%D1%81%D1%82%D1%8B%D1%80%D1%8C) |
| `donskoy` | [Q1242146](https://www.wikidata.org/wiki/Q1242146) | [way/25056967](https://www.openstreetmap.org/way/25056967) | [en](https://en.wikipedia.org/wiki/Donskoy_Monastery) | [ru](https://ru.wikipedia.org/wiki/%D0%94%D0%BE%D0%BD%D1%81%D0%BA%D0%BE%D0%B9_%D0%BC%D0%BE%D0%BD%D0%B0%D1%81%D1%82%D1%8B%D1%80%D1%8C) |
| `danilov` | [Q658262](https://www.wikidata.org/wiki/Q658262) | [way/355669596](https://www.openstreetmap.org/way/355669596) | [en](https://en.wikipedia.org/wiki/Danilov_Monastery) | [ru](https://ru.wikipedia.org/wiki/%D0%94%D0%B0%D0%BD%D0%B8%D0%BB%D0%BE%D0%B2_%D0%BC%D0%BE%D0%BD%D0%B0%D1%81%D1%82%D1%8B%D1%80%D1%8C) |
| `kazan` | [Q1140402](https://www.wikidata.org/wiki/Q1140402) | [relation/7624254](https://www.openstreetmap.org/relation/7624254) | [en](https://en.wikipedia.org/wiki/Kazan_Cathedral%2C_Moscow) | [ru](https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D0%B7%D0%B0%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%81%D0%BE%D0%B1%D0%BE%D1%80_%28%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%29) |
| `ascension` | [Q220951](https://www.wikidata.org/wiki/Q220951) | [relation/21844010](https://www.openstreetmap.org/relation/21844010) | [en](https://en.wikipedia.org/wiki/Kolomenskoye) | [ru](https://ru.wikipedia.org/wiki/%D0%A6%D0%B5%D1%80%D0%BA%D0%BE%D0%B2%D1%8C_%D0%92%D0%BE%D0%B7%D0%BD%D0%B5%D1%81%D0%B5%D0%BD%D0%B8%D1%8F_%D0%93%D0%BE%D1%81%D0%BF%D0%BE%D0%B4%D0%BD%D1%8F_%D0%B2_%D0%9A%D0%BE%D0%BB%D0%BE%D0%BC%D0%B5%D0%BD%D1%81%D0%BA%D0%BE%D0%BC) |
| `fili` | [Q2154396](https://www.wikidata.org/wiki/Q2154396) | [way/1321433340](https://www.openstreetmap.org/way/1321433340) | [en](https://en.wikipedia.org/wiki/Church_of_the_Intercession_at_Fili) | [ru](https://ru.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BC_%D0%9F%D0%BE%D0%BA%D1%80%D0%BE%D0%B2%D0%B0_%D0%9F%D1%80%D0%B5%D1%81%D0%B2%D1%8F%D1%82%D0%BE%D0%B9_%D0%91%D0%BE%D0%B3%D0%BE%D1%80%D0%BE%D0%B4%D0%B8%D1%86%D1%8B_%D0%B2_%D0%A4%D0%B8%D0%BB%D1%8F%D1%85) |
| `khamovniki` | [Q2247065](https://www.wikidata.org/wiki/Q2247065) | [way/45463107](https://www.openstreetmap.org/way/45463107) | [en](https://en.wikipedia.org/wiki/Church_of_St._Nicholas_in_Khamovniki) | [ru](https://ru.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BC_%D0%9D%D0%B8%D0%BA%D0%BE%D0%BB%D0%B0%D1%8F_%D0%A7%D1%83%D0%B4%D0%BE%D1%82%D0%B2%D0%BE%D1%80%D1%86%D0%B0_%D0%B2_%D0%A5%D0%B0%D0%BC%D0%BE%D0%B2%D0%BD%D0%B8%D0%BA%D0%B0%D1%85) |
| `immaculate` | [Q657306](https://www.wikidata.org/wiki/Q657306) | [way/41220145](https://www.openstreetmap.org/way/41220145) | [en](https://en.wikipedia.org/wiki/Cathedral_of_the_Immaculate_Conception_%28Moscow%29) | [ru](https://ru.wikipedia.org/wiki/%D0%A1%D0%BE%D0%B1%D0%BE%D1%80_%D0%9D%D0%B5%D0%BF%D0%BE%D1%80%D0%BE%D1%87%D0%BD%D0%BE%D0%B3%D0%BE_%D0%B7%D0%B0%D1%87%D0%B0%D1%82%D0%B8%D1%8F_%D0%9F%D1%80%D0%B5%D1%81%D0%B2%D1%8F%D1%82%D0%BE%D0%B9_%D0%94%D0%B5%D0%B2%D1%8B_%D0%9C%D0%B0%D1%80%D0%B8%D0%B8_%28%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%29) |
| `mosque` | [Q3679864](https://www.wikidata.org/wiki/Q3679864) | [way/128264422](https://www.openstreetmap.org/way/128264422) | [en](https://en.wikipedia.org/wiki/Moscow_Cathedral_Mosque) | [ru](https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F_%D1%81%D0%BE%D0%B1%D0%BE%D1%80%D0%BD%D0%B0%D1%8F_%D0%BC%D0%B5%D1%87%D0%B5%D1%82%D1%8C) |

Identifier notes:

- **Saint Basil's** has two OSM relations carrying `wikidata=Q129846`: `relation/3030568` (Собор Василия Блаженного; `building=cathedral`, `height=67`, `start_date=j:1555..1561`) is used as primary; `relation/3224486` (Храм Василия Блаженного) is the value of Wikidata P402 and is recorded as `osm_alt`.
- **Ivan the Great Bell Tower** has no OSM object named “Колокольня Ивана Великого”. Its OSM relation is `relation/1359281` «Церковь Иоанна Лествичника» (wikidata `Q957441`) found in the Kremlin bbox extract. `relation/1359278` «Успенская звонница» is the adjoining Assumption Belfry, not the tower.
- **Ascension** uses the enwiki redirect target `Kolomenskoye` (the church has no standalone English article); the Russian article is dedicated to the church.
- Nine objects are OSM relations (church/monastery/ensemble outlines); six are ways: Donskoy and Danilov are monastery-area ways, and Khamovniki, Fili, the Immaculate Conception cathedral and the mosque are single-building ways. The OSM ids are from the local `data/raw/Moscow.osm.pbf` snapshot and the OSM API bbox call, accessed 2026-12-22.

## 6. Sources and method

All web sources were accessed on **2026-12-22** over HTTPS.

- **Wikidata** — `wbgetentities` for enwiki/ruwiki titles (QIDs, labels, P625 coordinates, P571 inception, P2048 height, P402 OSM id), plus a SPARQL query on `query.wikidata.org` for the same 15 QIDs. Per-candidate links in the table above.
- **OpenStreetMap** — (a) local pyosmium scan of `data/raw/Moscow.osm.pbf` (name patterns, `locations=True`, 384 name hits reviewed) giving OSM type/id, tags, wikidata cross-check, way/relation centroids; (b) OSM API 0.6 bbox extract `https://api.openstreetmap.org/api/0.6/map?bbox=37.6170,55.7500,37.6190,55.7515` for exact Kremlin church geometry; (c) Nominatim search as a cross-check for 8 candidates.
- **Wikipedia** — en and ru article wikitext (`?action=raw`) for dates, names and significance; per-candidate links in the table above. Article text was paraphrased; no article text or images were copied into project assets.
- **UNESCO World Heritage List** — [Kremlin and Red Square (545)](https://whc.unesco.org/en/list/545/), [Novodevichy Convent (1097)](https://whc.unesco.org/en/list/1097/), [Church of the Ascension, Kolomenskoye (634)](https://whc.unesco.org/en/list/634/).
- **Height sources** — files listed in each candidate's `height_source_urls`; main ones: en/ru Wikipedia infoboxes, [structurae (St Basil 47.5 m)](https://structurae.net/en/structures/saint-basil-s-cathedral), [delfin-tour (St Basil 65 m)](https://www.delfin-tour.ru/poi/landmark/sobor_vasiliya_blazhennogo), [RUSSPASS](https://mag.russpass.ru/rubric/moskva/samye-vysokie), [m24.ru](https://www.m24.ru/articles/24122013/33238), [diocesan PDF](https://bsk-eparhia.ru/wp-content/uploads/2025/10/bg_eparchy_2024.pdf), [azbyka — Donskoy](https://azbyka.ru/otechnik/Istorija_Tserkvi/donskoj-monastyr-v-moskve/), [smotrim](https://smotrim.ru/journal/3899901), [msdm.ru — Danilov](https://msdm.ru/arhitekturnyy_kompleks/svyatye_vrata_i_kolokolnya/), [extraguide](https://extraguide.ru/russia/moscow/excursion-166029/).
- **Local repo evidence** — `src/data/landmarks.ts` and `src/world/landmarks.ts` (line numbers quoted in §2).

Method in one paragraph: candidates were chosen for recognisability, silhouette value and spread across the centre and inner districts (Red Square/Kremlin, Khamovniki, Dorogomilovo, Danilovka, Donskoy, Kolomenskoye, Fili, Presnya, Meshchansky). English/Russian Wikipedia sitelinks resolved Wikidata QIDs; OSM ids came from the local PBF scan and the Kremlin bbox extract, cross-checked against Wikidata P402 and Nominatim. Heights were taken only from cited sources, with conflicts kept in `height_note` instead of silently averaging them. Presence was checked against the actual `LANDMARKS`/`EXCLUSION_CIRCLES` arrays and the builders in `src/world/landmarks.ts` — not assumed from OSM or from the landmark filenames.

## 7. Caveats

- Approximate heights are source-reported, not surveyed. Several conflict; see §4. `null` is deliberate for Annunciation, Kazan, Fili and Khamovniki.
- Heights mix reference levels (top of cross vs. masonry vs. spire). Where the source states the reference, `height_note` records it.
- Coordinates are a point for the main church/ensemble (Wikidata P625 or OSM geometry), not a surveyed entrance or a bike viewpoint.
- `present_ensemble` means the object exists only inside the `kremlin` model — it is not individually searchable, labelled or excluded from ordinary tile geometry, and its scale is the Kremlin model's approximate scale (e.g. the code comment says 82 m for Ivan the Great vs. the sourced 81 m).
- `missing` was tested by searching `src/` only. OSM footprints from raw geodata may still appear as generic buildings in tiles; that was not audited here.
- Wikidata/Wikipedia are community sources; this is a Phase 0A candidate shortlist, not an approved build order, and it is not an asset-licence clearance. No images were downloaded or copied; OSM data would require “© OpenStreetMap contributors” attribution (ODbL 1.0) if used.

## 8. Reproduce / validate

```bash
python3 - <<'PY'
import json
d = json.load(open('data/enrichment/landmarks_religious.json'))
c = d['candidates']
assert len(c) == 15 and len({x['id'] for x in c}) == 15
assert sum(x['game_status'] == 'present' for x in c) == 2
assert sum(x['game_status'] == 'present_ensemble' for x in c) == 4
assert sum(x['game_status'] == 'missing' for x in c) == 9
assert all(x['wikidata'].startswith('Q') and x['osm'] for x in c)
print('OK: 15 candidates, 2 present + 4 present_ensemble + 9 missing')
PY
```

Source-data inputs for a rebuild: `data/raw/Moscow.osm.pbf` (OSM snapshot), Wikidata QIDs, the 15 en/ru Wikipedia titles listed in §5, and the height URLs in the JSON. The OSM id selection and the centroid computation are described in §5–§6; no new pipeline script is shipped in this task because the write scope was limited to the two output files.

## 9. Suggested use in Phase 0A

For a later landmark programme the highest-value additions, judged by silhouette and location, are: Novodevichy Convent (72 m bell tower, UNESCO), the Church of the Ascension at Kolomenskoye (62 m, UNESCO), Kazan Cathedral on Red Square (fills the gap between St Basil's and GUM), and the Donskoy and Danilov monasteries (wall + gate-bell-tower ensembles). Any implementation should first check that these are not already covered by later tasks; this file is a reference shortlist only and does not authorise graphics work while the Phase 0A gate is closed.
