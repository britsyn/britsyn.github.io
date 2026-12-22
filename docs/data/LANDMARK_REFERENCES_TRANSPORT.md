# Landmark references — railway stations & transport architecture

**Task:** `task-30` (lm03-transport) · **Phase:** 0A data research only — graphics frozen
**Generated:** 2026-12-22 · **Machine-readable data:** [data/enrichment/landmarks_transport.json](../../data/enrichment/landmarks_transport.json)

This is a candidate reference list for the later "Railway stations and transport architecture" landmark layer.
It is desk research, not a survey: every numeric claim below has a linked source, and heights without a
published source are left `null` rather than guessed.

## Result at a glance

| Metric | Value |
|---|---:|
| Primary candidates | **15** |
| — railway terminals | 8 |
| — river terminals | 2 |
| — metro stations (architectural entrance focus) | 5 |
| Reserve candidates (not counted) | 7 |
| Candidates present in curated `src/data/landmarks.ts` | **0** |
| Candidates marked `missing` | **15** |
| Candidates with numeric `approxHeightM` | 9 |
| Candidates with `approxHeightM: null` (reason in `heightNote`) | 6 |
| OSM IDs verified against the local PBF scan | 24 / 24 |
| Wikidata QIDs matched via English Wikipedia pageprops | 15 / 15 |
| Distinct source URLs in `sourceRegister` | 57 |

The current curated list has **17 LANDMARKS** and **13 START_PLACES** in [src/data/landmarks.ts](../../src/data/landmarks.ts);
none is a railway terminal, river terminal or metro station. So every candidate here is **missing** from the
curated landmark layer. OSM base features for all 15 exist (IDs in the JSON), and 10 of 15 names also occur in the
OSM-derived search index [public/world/search.json](../../public/world/search.json) — that is plain base-map data,
not a curated landmark. There is no dedicated metro-entrance module in the current tree
(`src/world/metroMarkers.ts` is absent; a source grep for "metro" matches only `src/ui/ui.ts`).

## How the list was built

1. Read MASTER_GOAL_V2.md §0, §1, §2 and §6 (Phase 0A) plus the current landmark, places, search and data docs.
2. Scanned the local `data/raw/Moscow.osm.pbf` with pyosmium for `railway=station`, `public_transport=station`,
   `railway=subway_entrance`, river-terminal tags, `building=train_station`, and names containing
   вокзал / речной. The scan retained **3,949 records** (2,745 nodes, 591 ways, 613 relations), including
   **1,233 subway-entrance nodes**, **327 railway=station nodes** and **193 building=train_station ways**.
3. Confirmed English Wikipedia titles and Wikidata QIDs through the Wikipedia `pageprops` API, read raw wikitext
   infoboxes, and queried Wikidata for P625 coordinates, P571 inception and P84 architects (2026-12-22).
4. Collected height evidence from Moscow city/heritage sources, an architecture reference, and — only where no
   official figure existed — a volunteer 3DCheck computed model, flagged low confidence.
5. Checked presence against `src/data/landmarks.ts` and checked every OSM relation/node/way ID against the local scan.
   No imagery was copied or ingested; no app/tile file was edited.

## Height convention and evidence grades

`approxHeightM` is the **highest published (or explicitly attributed approximate) architectural point above
ground**, in metres. It is not a uniform extrusion height: a 73 m clock tower and a 15 m station block are not
comparable masses. Use `heightNote` and `heightConfidence` in the JSON before modelling.

| `heightConfidence` | Meaning | Candidates |
|---|---|---:|
| `high` | Published government/Wikipedia figure | Kazansky 73 m, Kiyevsky 51 m, North River Terminal 75 m |
| `medium` | One published figure or heritage-document text | Leningradsky 21.8 m (tower), Kursky 15 m, South River Terminal 14 m (spire) |
| `low` | Only a volunteer 3DCheck model estimate; no official figure | Yaroslavsky 12 m, Belorussky 27 m, Paveletsky 12 m |
| `not_published` | Underground station; no published above-ground vestibule height → `null` | all 5 metro stations (published `depthM` given instead) |
| `not_found` | No height source found → `null` | Rizhsky |

- **Leningradsky**: Moscow heritage-document text gives main-building parapet **19.83 m** and the bell tower
  with spire **21.81 m**; 3DCheck computes 25 m. Use 21.8 m for the tower silhouette.
- **Kazansky**: the clock tower is **73 m** (mos.ru, 2023); 3DCheck computes 75 m. (Wikipedia gives 1913–1940
  for the present building; the infobox says opened 1864.)
- **Kiyevsky**: the clock tower is **51 m** (Wikipedia; architecture reference). 3DCheck gives ≈20 m for the main block.
- **Kursky**: the **1972** block is 15 m high with a 9 m projecting canopy (vesti.ru); that is not the 1896 volume.
- **Belorussky**: 3DCheck computes 27 m and itself flags a conflict with a 9 m OSM height; treat as low confidence.
- **North River Terminal**: **75 m** with the spire raised; the steel spire itself is **27 m** (um.mos.ru).
- **South River Terminal**: the spire is **14 m** (mos.ru); total building height is not published.
- **Metro stations**: the numbers that are published are **depths** (Mayakovskaya 33 m, Komsomolskaya 37 m,
  Kropotkinskaya 13 m, Novoslobodskaya 40 m, Kiyevskaya 53 m), not heights. No height was invented for their
  entrance pavilions.

## Candidate summary (15)

Coordinates are WGS84 lat/lon representative points from the cited Wikipedia infobox or Wikidata P625; the OSM
feature IDs locate the real geometry. "Present" is `missing` for all 15 (see above). Resolve links in the JSON.

| # | Landmark — RU / EN | Type | lat, lon | approxHeightM | Date | Wikidata | OSM | Present |
|---:|---|---|---|---:|---|---|---|---|---|
| 1 | Ленинградский вокзал — Leningradsky Railway Terminal | railway_terminal | 55.776261, 37.655328 | 21.8 | 1844–1851 | Q1344454 | relation 1736667; node 26999673 | missing |
| 2 | Ярославский вокзал — Yaroslavsky Railway Terminal | railway_terminal | 55.776000, 37.658000 | 12 | 1862; 1902–1904 | Q55658542 | relation 1397947; node 473887668 | missing |
| 3 | Казанский вокзал — Kazansky Railway Terminal | railway_terminal | 55.773333, 37.656389 | 73 | 1864; 1913–1940 | Q1432585 | relation 1309225; node 85698866 | missing |
| 4 | Курский вокзал — Kursky Railway Terminal | railway_terminal | 55.757500, 37.660556 | 15 | 1896; 1938, 1972 | Q577854 | relation 1395483; node 61088523 | missing |
| 5 | Белорусский вокзал — Belorussky Railway Terminal | railway_terminal | 55.776375, 37.581757 | 27 | 1870; 1907–1912 | Q1367269 | relation 1440812; node 2687590616 | missing |
| 6 | Павелецкий вокзал — Paveletsky Railway Terminal | railway_terminal | 55.729830, 37.639590 | 12 | 1900; 1980 | Q1394233 | relation 7253185; node 1705951317 | missing |
| 7 | Киевский вокзал — Kiyevsky Railway Terminal | railway_terminal | 55.743056, 37.567222 | 51 | 1899; 1914–1918 | Q666886 | relation 2261797; node 2687602339 | missing |
| 8 | Рижский вокзал — Rizhsky Railway Terminal | railway_terminal | 55.792778, 37.632500 | null | 1901 | Q1473982 | relation 15686538; node 146573247 | missing |
| 9 | Северный речной вокзал — Northern River Terminal | river_terminal | 55.850676, 37.467392 | 75 | 1937 | Q4412417 | relation 3570365 | missing |
| 10 | Южный речной вокзал — Southern River Terminal | river_terminal | 55.689488, 37.675237 | 14 | 1985 | Q4534176 | node 249719606; way 66587749 | missing |
| 11 | Комсомольская (Кольцевая линия) — Komsomolskaya metro station | metro_station | 55.776486, 37.656169 | null (depth 37 m) | 1952 | Q1200275 | node 297148038 | missing |
| 12 | Маяковская — Mayakovskaya metro station | metro_station | 55.768983, 37.596956 | null (depth 33 m) | 1938 | Q1190921 | node 291687455 | missing |
| 13 | Кропоткинская — Kropotkinskaya metro station | metro_station | 55.745300, 37.603700 | null (depth 13 m) | 1935 | Q1341676 | node 278692957 | missing |
| 14 | Новослободская — Novoslobodskaya metro station | metro_station | 55.779517, 37.601167 | null (depth 40 m) | 1952 | Q1200389 | node 297366493 | missing |
| 15 | Киевская (Кольцевая линия) — Kiyevskaya metro station (Koltsevaya line) | metro_station | 55.743583, 37.566488 | null (depth 53 m) | 1954 | Q205385 | node 309745114 | missing |

## Candidate notes — why each is recognisable, and sources

Source URLs below are the per-candidate lists from the JSON. The full 57-URL register with type and notes is
`sourceRegister` in the JSON.

### Railway terminals

1. **Ленинградский вокзал / Leningradsky Railway Terminal** — Moscow's oldest railway terminus (1844–1851,
   Konstantin Thon); its Italianate facade and clock tower anchor the western side of Komsomolskaya Square.
   Height 21.8 m = bell tower with spire per the Moscow heritage-document text. Sources:
   [Wikipedia](https://en.wikipedia.org/wiki/Moscow_Leningradsky_railway_station) ·
   [Wikidata](https://www.wikidata.org/wiki/Q1344454) ·
   [OSM relation](https://www.openstreetmap.org/relation/1736667) ·
   [mos.ru DKN document](https://www.mos.ru/dkn/documents/view/23475221/) ·
   [3DCheck](https://3dcheck.zkir.ru/regions/RU-MOW/R1736667).
2. **Ярославский вокзал / Yaroslavsky Railway Terminal** — Fyodor Shekhtel's Russian Revival terminal
   (1902–1904, with a 1910 Kekushev expansion) whose tent roofs and "fairy-tale" facade are one of the three
   landmarks framing Komsomolskaya Square. Height 12 m is a low-confidence 3DCheck main-hall estimate only.
   Sources: [Wikipedia](https://en.wikipedia.org/wiki/Moscow_Yaroslavsky_railway_station) ·
   [Wikidata](https://www.wikidata.org/wiki/Q55658542) ·
   [OSM relation](https://www.openstreetmap.org/relation/1397947) ·
   [3DCheck](https://3dcheck.zkir.ru/regions/train_station/R1397947).
3. **Казанский вокзал / Kazansky Railway Terminal** — Alexey Shchusev's Byzantine/Art Nouveau palace
   (1864 station; present building 1913–1940) with a 73 m tiered clock tower modelled on the Söyembikä Tower.
   Sources: [Wikipedia](https://en.wikipedia.org/wiki/Moscow_Kazansky_railway_station) ·
   [Wikidata](https://www.wikidata.org/wiki/Q1432585) ·
   [OSM relation](https://www.openstreetmap.org/relation/1309225) ·
   [mos.ru tower article](https://www.mos.ru/news/item/118454073/) ·
   [3DCheck](https://3dcheck.zkir.ru/regions/RU-MOW/R1309225).
4. **Курский вокзал / Kursky Railway Terminal** — 1896 terminal, rebuilt 1938 and expanded in 1972 with a
   glass facade and folded roof; the 1972 block is 15 m high with a 9 m canopy. Major hub beside three metro lines.
   Sources: [Wikipedia](https://en.wikipedia.org/wiki/Moscow_Kursky_railway_station) ·
   [Wikidata](https://www.wikidata.org/wiki/Q577854) ·
   [OSM relation](https://www.openstreetmap.org/relation/1395483) ·
   [vesti.ru](https://www.vesti.ru/article/2188066).
5. **Белорусский вокзал / Belorussky Railway Terminal** — 1870 Neoclassical terminal rebuilt 1907–1912 to
   Ivan Strukov's design; Aeroexpress gateway to Sheremetyevo on Tverskaya Zastava Square. Height 27 m is a
   low-confidence 3DCheck estimate (the same model flags a 9 m OSM conflict).
   Sources: [Wikipedia](https://en.wikipedia.org/wiki/Moscow_Belorussky_railway_station) ·
   [Wikidata](https://www.wikidata.org/wiki/Q1367269) ·
   [OSM relation](https://www.openstreetmap.org/relation/1440812) ·
   [3DCheck](http://www.3dcheck.zkir.ru/regions/train_station/R1440812).
6. **Павелецкий вокзал / Paveletsky Railway Terminal** — Alexander Krasovsky's 1900 building on Paveletskaya
   Square, rebuilt in 1980; Domodedovo Aeroexpress and the Lenin funeral-train exhibit. Height 12 m is a
   low-confidence 3DCheck estimate.
   Sources: [Wikipedia](https://en.wikipedia.org/wiki/Moscow_Paveletsky_railway_station) ·
   [Wikidata](https://www.wikidata.org/wiki/Q1394233) ·
   [OSM relation](https://www.openstreetmap.org/relation/7253185) ·
   [3DCheck](https://3dcheck.zkir.ru/regions/train_station/R7253185).
7. **Киевский вокзал / Kiyevsky Railway Terminal** — the only Moscow terminal with a Moskva River frontage;
   Ivan Rerberg's Byzantine Revival building (1914–1918) with a 51 m clock tower (Shukhov engineer). Sources:
   [Wikipedia](https://en.wikipedia.org/wiki/Moscow_Kiyevsky_railway_station) ·
   [Wikidata](https://www.wikidata.org/wiki/Q666886) ·
   [OSM relation](https://www.openstreetmap.org/relation/2261797) ·
   [forma.spb.ru](https://www.forma.spb.ru/architect_gallery/displayimage-topn--583-3709.html) ·
   [3DCheck](http://www.3dcheck.zkir.ru/regions/neoclassicism/R2261797).
8. **Рижский вокзал / Rizhsky Railway Terminal** — 1901 terminal on Rizhskaya Square by Stanislav Brzhozovsky
   (Wikidata P84) and home of the Moscow Railway Museum; no reliable height source was found (left `null`).
   Sources: [Wikipedia](https://en.wikipedia.org/wiki/Moscow_Rizhsky_railway_station) ·
   [Wikidata](https://www.wikidata.org/wiki/Q1473982) ·
   [OSM relation](https://www.openstreetmap.org/relation/15686538).

### River terminals

9. **Северный речной вокзал / Northern River Terminal** — the Stalinist "ship" building on the Khimki Reservoir
   (1937, Alexei Rukhlyadev and Vladimir Krinsky), 75 m with its raised 27 m steel spire; the northern gateway
   to the Moscow Canal. Sources: [Wikipedia](https://en.wikipedia.org/wiki/North_River_Terminal) ·
   [Wikidata](https://www.wikidata.org/wiki/Q4412417) ·
   [OSM relation](https://www.openstreetmap.org/relation/3570365) ·
   [um.mos.ru](https://um.mos.ru/houses/severnyy-rechnoy-vokzal/).
10. **Южный речной вокзал / Southern River Terminal** — Soviet Modernist terminal (1985) on Prospekt Andropova
    with a 14 m spire and five sculptures representing the seas. Sources:
    [Wikipedia](https://en.wikipedia.org/wiki/South_River_Terminal) ·
    [Wikidata](https://www.wikidata.org/wiki/Q4534176) ·
    [OSM node](https://www.openstreetmap.org/node/249719606) ·
    [mos.ru](https://www.mos.ru/news/item/117435073/).

### Metro stations chosen for their architectural entrances

11. **Комсомольская / Komsomolskaya (Koltsevaya line)** — 1952, Alexey Shchusev's only metro station: a palace-like
    hall with 68 octagonal marble-clad columns and mosaics (Pavel Korin), 37 m deep. Its large vestibule among the
    railway terminals has an octagonal dome, cupola and spire (no published height → `null`).
    Sources: [Wikipedia](https://en.wikipedia.org/wiki/Komsomolskaya_(Koltsevaya_line)) ·
    [Wikidata](https://www.wikidata.org/wiki/Q1200275) ·
    [OSM node](https://www.openstreetmap.org/node/297148038).
12. **Маяковская / Mayakovskaya** — 1938, Alexey Dushkin's Art Deco deep-column station, 33 m deep: stainless-steel
    columns, 35 ceiling mosaics by Alexander Deyneka, and a life-size replica at the 1939 New York World's Fair.
    The northern surface vestibule (2005) is built into an office building.
    Sources: [Wikipedia](https://en.wikipedia.org/wiki/Mayakovskaya_(Moscow_Metro)) ·
    [Wikidata](https://www.wikidata.org/wiki/Q1190921) ·
    [OSM node](https://www.openstreetmap.org/node/291687455).
13. **Кропоткинская / Kropotkinskaya** — 1935, Dushkin with Kravets and Likhtenberg, 13 m deep: flared white-marble
    columns said to echo the Temple of Amun at Karnak. Its U-shaped entrance ensemble at Gogolevsky Boulevard has
    two pavilions joined by a central arch (no published height → `null`).
    Sources: [Wikipedia](https://en.wikipedia.org/wiki/Kropotkinskaya) ·
    [Wikidata](https://www.wikidata.org/wiki/Q1341676) ·
    [OSM node](https://www.openstreetmap.org/node/278692957).
14. **Новослободская / Novoslobodskaya** — 1952, Dushkin and Strelkov, 40 m deep: stained-glass panels and a
    massive three-storey temple-like vestibule on Novoslobodskaya Street with a six-column portico.
    Sources: [Wikipedia](https://en.wikipedia.org/wiki/Novoslobodskaya) ·
    [Wikidata](https://www.wikidata.org/wiki/Q1200389) ·
    [OSM node](https://www.openstreetmap.org/node/297366493).
15. **Киевская / Kiyevskaya (Koltsevaya line)** — 1954, Katonin and Skugarev, 53 m deep: white-marble pylons and
    mosaics by A. V. Myzin. Its shared entrance is built into Kiyevsky railway station; one exit carries a 2006
    Hector Guimard-style Paris Métro entrance.
    Sources: [Wikipedia](https://en.wikipedia.org/wiki/Kiyevskaya_(Koltsevaya_line)) ·
    [Wikidata](https://www.wikidata.org/wiki/Q205385) ·
    [OSM node](https://www.openstreetmap.org/node/309745114).

## Reserve candidates (7, not counted in the 15)

These were verified at the same level (QID, OSM ID from the scan, coordinate, type) but not developed into full
records. They are listed in `reserveCandidates` in the JSON with RU/EN, type, lat/lon, Wikidata, OSM and a note:
Arbatskaya (Arbatsko-Pokrovskaya line, [Q2604365](https://www.wikidata.org/wiki/Q2604365)), Kiyevskaya (Arbatsko-Pokrovskaya line, [Q3196497](https://www.wikidata.org/wiki/Q3196497)),
Elektrozavodskaya ([Q1327563](https://www.wikidata.org/wiki/Q1327563)), Sokolniki ([Q1190787](https://www.wikidata.org/wiki/Q1190787)), Komsomolskaya (Sokolnicheskaya line, [Q1147948](https://www.wikidata.org/wiki/Q1147948)),
Vostochny Railway Terminal ([Q105494916](https://www.wikidata.org/wiki/Q105494916)) and Savyolovsky Railway Terminal ([Q1850497](https://www.wikidata.org/wiki/Q1850497)).

## Presence in the current app (evidence)

- [src/data/landmarks.ts](../../src/data/landmarks.ts) contains **17** entries in `LANDMARKS` and **13** in
  `START_PLACES`. None is any of the 15 candidates; all existing entries are Kremlin/Red Square, cathedral,
  theatre, stadium, VDNKh, Ostankino, MSU, City and Seven Sisters kinds.
- [public/world/search.json](../../public/world/search.json) is OSM-derived search data. A literal substring check
  found 10 of 15 candidate names there (e.g. Ленинградский вокзал, Казанский вокзал, Комсомольская, Маяковская,
  Речной вокзал, Киевский вокзал). This is base-map/search coverage only, **not** a modelled landmark.
- All 15 OSM feature groups (24 relation/node/way IDs) exist in the local PBF scan; the JSON `osm` object records
  the relation/node IDs and a public OSM URL.
- Presence verdict in the JSON: `"present": "missing"` for all 15, with `presenceNote`.

## Limitations and things to re-check before modelling

- No field survey, photogrammetry or image-rights assessment. This is desk research only; no imagery was copied.
- Representative coordinates from Wikipedia/Wikidata can sit tens to a few hundred metres from a particular
  entrance (e.g. OSM station node vs Wikidata point). Verify the facade-facing entrance point and building
  footprint from the OSM relation/node before placing geometry. OSM station-node coordinates are in the PBF scan
  but are not duplicated as `lat/lon`.
- Six heights are `null` by design (5 underground stations, Rizhsky); do not substitute a guessed number.
- The low-confidence heights (Yaroslavsky, Belorussky, Paveletsky) come from a volunteer 3DCheck model; 3DCheck
  itself flags an OSM-height conflict for Belorussky. Re-measure from licensed imagery or a heritage passport
  before using them in a model contract.
- Dates are chiefly English Wikipedia: "opening; present building" is kept where they differ (e.g. Kazansky 1864;
  1913–1940; Kiyevsky 1899; 1914–1918). Russian heritage records may give different restoration years.
- The Leningradsky parapet/spire figures come from a JS-rendered mos.ru DKN document whose numeric text was matched
  through the search index; re-open it in a browser before turning it into an exact model contract.
- Every figure and its basis is in the JSON `heightNote`; `heightConfidence` is one of `high`, `medium`, `low`,
  `not_published`, `not_found`.

## Verification (run 2026-12-22, local)

Commands used: a pyosmium scan of `data/raw/Moscow.osm.pbf` to `/tmp/lm03_transport_scan.jsonl`, then Python
checks reading `data/enrichment/landmarks_transport.json`.

Observed:

- `json.load` succeeds; 15 primary candidates, 7 reserve candidates, 57 source-register URLs.
- Required fields present for all 15; ids unique; lat within 55.5–56.0, lon within 37.3–37.9.
- 24 / 24 OSM relation/node/way IDs were found in the PBF scan (15 / 15 candidates).
- 15 / 15 primary Wikidata QIDs matched via English Wikipedia `pageprops`; 15 article titles resolved/redirected.
- `src/data/landmarks.ts`: 17 LANDMARKS, 13 START_PLACES, 0 transport candidates present → 15 / 15 missing.
- 9 numeric heights / 6 null; type counts 8 / 2 / 5.
- Scan counts: 3,949 records (2,745 nodes, 591 ways, 613 relations); 1,233 subway_entrance nodes; 327
  railway=station nodes; 193 building=train_station ways.

No files outside the two assigned paths were written:
`data/enrichment/landmarks_transport.json` and `docs/data/LANDMARK_REFERENCES_TRANSPORT.md`.
