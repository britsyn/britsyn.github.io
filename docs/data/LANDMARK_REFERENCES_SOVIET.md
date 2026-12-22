# LANDMARK REFERENCES — SOVIET & STALINIST MOSCOW

**Task:** `task-29` (`lm02-soviet`) · **Phase:** 0A data research, graphics frozen · **Compiled:** 2026-12-22
**Machine-readable dataset:** [data/enrichment/landmarks_soviet.json](../../data/enrichment/landmarks_soviet.json)
**Scope:** recognisable Moscow landmarks of the Soviet / Stalinist period — the Seven Sisters (including MSU), Ostankino Tower, VDNKh, Luzhniki, Gorky Park's main gate, the House on the Embankment and the Gagarin monument.
**Baseline inspected:** [src/data/landmarks.ts](../../src/data/landmarks.ts) (17 `LANDMARKS` entries), [src/world/landmarks.ts](../../src/world/landmarks.ts) (`LANDMARK_APPROX_HEIGHT`, model builders), [src/types.ts](../../src/types.ts).

---

## 1. Result at a glance

- **15 candidates** — 11 `present`, 4 `missing`. Present candidates map to **10 distinct `LANDMARKS` ids** (the VDNKh arch and Central Pavilion both resolve to the single `vdnkh` entry).
- **All 15** have a Wikidata QID and an OSM object; **13** have a sourced numeric height; **2** heights are `null` (Luzhniki Stadium, House on the Embankment — no figure found in the inspected sources).
- **Missing (4):** Worker and Kolkhoz Woman, Gorky Park Main Entrance Arch, House on the Embankment, Monument to Yuri Gagarin. None has a landmark model today.
- **Main calibration findings:** the shared `sevenSisters` model (base 218 m, scaled per instance) runs 14–36 % taller than the sourced heights for five of the six sister buildings, and the MSU model is 300 m vs a sourced 235 m. Ukraina is within 1 m. Details in §3 and per-candidate notes in §5.
- **VDNKh coverage caveat:** the single `vdnkh` model contains both the entrance arch and the Central Pavilion; there is no separate `LANDMARKS` entry or exclusion circle for the pavilion, and its coded tower (~36 m) is below the sourced 90 m including spire.

## 2. Candidate table

| # | Candidate | Type | lat, lon | Height (m) | Date | Status | Wikidata | OSM |
|---:|---|---|---|---:|---|---|---|---|
| 1 | Main Building of Moscow State University / Главное здание МГУ | stalinist_skyscraper | 55.70306, 37.53056 | 235 | 1949–1953 | present (`msu`) | [Q2387534](https://www.wikidata.org/wiki/Q2387534) | [relation/3433571](https://www.openstreetmap.org/relation/3433571) |
| 2 | Ostankino Tower / Останкинская телебашня | tv_tower | 55.81972, 37.61167 | 540.1 | 1960–1967 | present (`ostankino`) | [Q181324](https://www.wikidata.org/wiki/Q181324) | [relation/3440930](https://www.openstreetmap.org/relation/3440930) |
| 3 | Hotel Ukraina (Radisson Collection Hotel, Moscow) / Гостиница «Украина» | stalinist_skyscraper | 55.75164, 37.56615 | 206 | 1953–1957 | present (`seven-ukraina`) | [Q2570624](https://www.wikidata.org/wiki/Q2570624) | [relation/3889572](https://www.openstreetmap.org/relation/3889572) |
| 4 | Kotelnicheskaya Embankment Building / Жилой дом на Котельнической набережной | stalinist_skyscraper | 55.74722, 37.64278 | 176 | 1938–1940, 1948–1952 | present (`seven-kotelnicheskaya`) | [Q2022067](https://www.wikidata.org/wiki/Q2022067) | [way/136389429](https://www.openstreetmap.org/way/136389429) |
| 5 | Kudrinskaya Square Building / Жилой дом на Кудринской площади | stalinist_skyscraper | 55.75889, 37.58056 | 152 | 1948–1954 | present (`seven-kudrinskaya`) | [Q2388422](https://www.wikidata.org/wiki/Q2388422) | [relation/3556055](https://www.openstreetmap.org/relation/3556055) |
| 6 | Hotel Leningradskaya (Hilton Moscow Leningradskaya) / Гостиница «Ленинградская» | stalinist_skyscraper | 55.77389, 37.65111 | 136 | 1949–1954 | present (`seven-leningradskaya`) | [Q2269257](https://www.wikidata.org/wiki/Q2269257) | [way/130850433](https://www.openstreetmap.org/way/130850433) |
| 7 | Ministry of Foreign Affairs Headquarters / Здание Министерства иностранных дел России | stalinist_skyscraper | 55.74583, 37.58417 | 172 | 1948–1953 | present (`seven-mid`) | [Q3954120](https://www.wikidata.org/wiki/Q3954120) | [relation/10952288](https://www.openstreetmap.org/relation/10952288) |
| 8 | Red Gate Building / Высотное здание у Красных Ворот | stalinist_skyscraper | 55.769393, 37.649534 | 138 | 1947–1953 | present (`seven-redgates`) | [Q1992056](https://www.wikidata.org/wiki/Q1992056) | [way/32545680](https://www.openstreetmap.org/way/32545680) |
| 9 | VDNKh Main Entrance Arch / Главный вход ВДНХ (арка) | exhibition_gate | 55.826276, 37.637609 | 32 | 1954 | present (`vdnkh`) | [Q50808667](https://www.wikidata.org/wiki/Q50808667) | [relation/1391529](https://www.openstreetmap.org/relation/1391529) |
| 10 | VDNKh Central Pavilion (Pavilion No. 1) / Главный (Центральный) павильон ВДНХ | exhibition_pavilion | 55.82858, 37.633939 | 90 | 1951–1954 | present (`vdnkh`) | [Q4139210](https://www.wikidata.org/wiki/Q4139210) | [relation/12859332](https://www.openstreetmap.org/relation/12859332) |
| 11 | Worker and Kolkhoz Woman / Рабочий и колхозница | monumental_sculpture | 55.828228, 37.646689 | 24.5 | 1937 (Paris); at VDNKh since 1939; restored 2003–2009 | **missing** | [Q627114](https://www.wikidata.org/wiki/Q627114) | [node/614438912](https://www.openstreetmap.org/node/614438912) |
| 12 | Luzhniki Stadium (Grand Sports Arena) / Большая спортивная арена «Лужники» | stadium | 55.71574, 37.55377 | — | 1955–1956; opened 31 July 1956; rebuilt 2013–2017 | present (`luzhniki`) | [Q202163](https://www.wikidata.org/wiki/Q202163) | [relation/162802](https://www.openstreetmap.org/relation/162802) |
| 13 | Gorky Park Main Entrance Arch / Арка главного входа Парка Горького | park_gate | 55.731362, 37.603344 | 18 | 1955 | **missing** | [Q117209431](https://www.wikidata.org/wiki/Q117209431) | [relation/6913335](https://www.openstreetmap.org/relation/6913335) |
| 14 | House on the Embankment / Дом на набережной (Дом правительства) | constructivist_residential_complex | 55.744316, 37.612635 | — | 1927–1931 | **missing** | [Q1504212](https://www.wikidata.org/wiki/Q1504212) | [way/42766224](https://www.openstreetmap.org/way/42766224) |
| 15 | Monument to Yuri Gagarin / Памятник Юрию Гагарину | monument | 55.7083, 37.5825 | 42.5 | 1980 | **missing** | [Q1100798](https://www.wikidata.org/wiki/Q1100798) | [relation/2427997](https://www.openstreetmap.org/relation/2427997) |

`lat, lon` is the recommended reference point: for present candidates it is the current curated point from [src/data/landmarks.ts](../../src/data/landmarks.ts); for missing candidates it is the Wikidata point of the object (see per-candidate coordinate notes). For every candidate the OSM centroid and its distance from `lat, lon` are in the JSON (`osm_centroid`, `osm_centroid_delta_m`).

## 3. Height calibration — sourced height vs current model

Sourced heights come from the cited Wikipedia/Wikidata/OSM tags (see per-candidate notes). "Current model" is the present model manifest: `LANDMARK_APPROX_HEIGHT` in [src/world/landmarks.ts](../../src/world/landmarks.ts), scaled where `scale` is applied in [src/data/landmarks.ts](../../src/data/landmarks.ts) (`sevenSisters` = 218 m × scale).

| Candidate | Sourced height, m | Current model, m | Delta | Flag |
|---|---:|---:|---:|---|
| Main Building of Moscow State University | 235 (235 incl. spire) | 300 | +65 (+28%) | over |
| Ostankino Tower | 540.1 | 541 | +0.9 | ok |
| Hotel Ukraina (Radisson Collection Hotel, Moscow) | 206 | 207.1 | +1.1 | ok |
| Kotelnicheskaya Embankment Building | 176 | 200.56 | +24.56 (+14%) | over |
| Kudrinskaya Square Building | 152 | 187.48 | +35.48 (+23%) | over |
| Hotel Leningradskaya (Hilton Moscow Leningradskaya) | 136 | 183.12 | +47.12 (+35%) | over |
| Ministry of Foreign Affairs Headquarters | 172 | 207.1 | +35.1 (+20%) | over |
| Red Gate Building | 138 (138 overall; 133 roof) | 187.48 | +49.48 (+36%) | over |
| VDNKh Main Entrance Arch | 32 (OSM tag) | 38 (whole vdnh composition) | n/a | composition figure |
| VDNKh Central Pavilion (Pavilion No. 1) | 90 | no separate model (vdnkh composition 38; coded tower ~36) | n/a | under-modelled |
| Luzhniki Stadium (Grand Sports Arena) | null (not found) | 70 | n/a | unsourced model figure |
| Worker and Kolkhoz Woman | 24.5 (+34.5 m pedestal) | missing | n/a | missing |
| Gorky Park Main Entrance Arch | 18 (ru.wikipedia; OSM tag 21.6) | missing | n/a | missing |
| House on the Embankment | null (not found) | missing | n/a | missing |
| Monument to Yuri Gagarin | 42.5 | missing | n/a | missing |

Reading: the five over-height sister models are driven by one shared `sevenSisters` base height; fixing them means per-instance calibration rather than a single constant. MSU is a separate `LANDMARK_APPROX_HEIGHT.msu` entry (300) and is also 65 m above source. These are data flags only — no graphics change was made in this task.

## 4. Coordinate and discrepancy notes

- Curated point vs OSM footprint centroid differs for the large-footprint buildings (all deltas in JSON): largest are Red Gate Building **65 m** (OSM centroid sits over the podium/wings; curated point matches Wikidata/ru.wikipedia), MFA **47 m**, Hotel Ukraina **46 m**, Hotel Leningradskaya **40 m**, Kudrinskaya **36 m**. Ostankino is within 1 m; Luzhniki within 1 m; VDNKh arch 0 m.
- **VDNKh Main Gate:** Wikidata Q50808667 point (55.82664491, 37.63901515) is ~97 m from the curated vdnh point / OSM relation 1391529 centroid (55.826276, 37.637609). The current model and OSM relation agree, so the curated/OSM point is retained as `lat, lon`.
- **Red Gate Building:** ru.wikipedia text says 138 m; the en.wikipedia infobox gives 133 m roof. Both recorded in `height_note`.
- **Hotel Leningradskaya:** ru.wikipedia says 136 m; OSM way 130850433 tags height=139 (recorded).
- **Gorky Park arch:** ru.wikipedia says 18 m; OSM relation 6913335 tags height=21.6 (recorded).
- **VDNKh arch height:** OSM relation 1391529 tags height=32; Wikidata has no height value. 32 m is used.
- **Red Gate date:** the current `LANDMARKS` era string says 1952, while the sources give 1947–1953. Flagged, not edited (out of scope).
- **VDNKh Central Pavilion:** only inside the single `vdnkh` model (`buildVDNKH`, [src/world/landmarks.ts](../../src/world/landmarks.ts) around line 1381; pavilion block around line 1399). No standalone LANDMARKS entry, exclusion circle or seed.
- **Height gaps:** no sourced height was found for Luzhniki Stadium or House on the Embankment; the current Luzhniki 70 m is a model approximation, not a sourced figure.
- **Name variants / current names:** Hotel Ukraina is now Radisson Collection Hotel, Moscow; Hotel Leningradskaya is Hilton Moscow Leningradskaya; the VDNKh Central Pavilion is officially Pavilion No. 1 "Central".

## 5. Candidate notes

### 1. Главное здание МГУ — Main Building of Moscow State University

- **Type / family:** `stalinist_skyscraper` · seven_sisters · Stalinist Empire (socialist classicism)
- **Status:** present — `current_id: msu`
- **Coordinates:** 55.70306, 37.53056 — src/data/landmarks.ts LANDMARKS id=msu (matches Wikidata Q2387534 point); OSM centroid 55.70291, 37.530756 (21 m away)
- **Height:** 235 m — 235 m including spire, 183.2 m to the roof (ru.wikipedia; Wikidata P2048 = 235 m).
- **Date:** 1949–1953 — Built 1949–1953; opened 1 September 1953 (Wikidata P1619).
- **Architect / author:** Lev Rudnev; with P. Abrosimov, A. Khryakov, S. Chernyshov, V. Nasonov (Wikidata P84).
- **Significance:** The tallest of the seven completed Stalinist skyscrapers and the centrepiece of the Moscow State University campus on Vorobyovy Gory. Its tiered central tower, spire and vast symmetrical wings are the archetypal Stalinist Empire silhouette and the city's principal university landmark.
- **Coverage:** Present as the dedicated 'msu' landmark model (buildMSU, src/world/landmarks.ts:1007).
- **IDs:** Wikidata [Q2387534](https://www.wikidata.org/wiki/Q2387534) · OSM [relation/3433571](https://www.openstreetmap.org/relation/3433571)
- **Notes:** Current model height 300 m is about 65 m (28%) above the sourced 235 m; check against LANDMARK_APPROX_HEIGHT.msu. Current curated coordinate is 21 m from the OSM footprint centroid (tower point vs polygon centroid), consistent with Wikidata.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q2387534) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Главное_здание_МГУ) · [en.wikipedia](https://en.wikipedia.org/wiki/Main_building_of_Moscow_State_University) · [OSM](https://www.openstreetmap.org/relation/3433571)

### 2. Останкинская телебашня — Ostankino Tower

- **Type / family:** `tv_tower` · ostankino · Soviet modernism
- **Status:** present — `current_id: ostankino`
- **Coordinates:** 55.81972, 37.61167 — src/data/landmarks.ts LANDMARKS id=ostankino (matches OSM relation centroid to ~1 m)
- **Height:** 540.1 m — 540.1 m to the tip; 385.4 m roof height (ru.wikipedia infobox; Wikidata P2048 = 540.1 m; OSM tag height=540).
- **Date:** 1960–1967 — Designed 1960; opened 5 November 1967 (Wikidata P571/P1619).
- **Architect / author:** Nikolai Nikitin (chief engineer), Dmitry Burdin, Lev Shchipakin, Leonid Batalov (Wikidata P84).
- **Significance:** At 540 m the tallest free-standing structure in Europe and Moscow's most recognisable broadcast silhouette. The tapering pre-stressed concrete shaft, observation deck and needle spire dominate the northern skyline and make the tower a key global identifier of the city.
- **Coverage:** Present as the dedicated 'ostankino' landmark model (buildOstankino, src/world/landmarks.ts:1137).
- **IDs:** Wikidata [Q181324](https://www.wikidata.org/wiki/Q181324) · OSM [relation/3440930](https://www.openstreetmap.org/relation/3440930)
- **Notes:** Current model height 541 m agrees with the source (540.1 m). Coordinate and OSM centroid agree within 1 m.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q181324) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Останкинская_телебашня) · [en.wikipedia](https://en.wikipedia.org/wiki/Ostankino_Tower) · [OSM](https://www.openstreetmap.org/relation/3440930)

### 3. Гостиница «Украина» — Hotel Ukraina (Radisson Collection Hotel, Moscow)

- **Type / family:** `stalinist_skyscraper` · seven_sisters · Stalinist Empire
- **Status:** present — `current_id: seven-ukraina`
- **Coordinates:** 55.75164, 37.56615 — src/data/landmarks.ts LANDMARKS id=seven-ukraina (matches ru.wikipedia/Wikidata point); OSM centroid 55.751456, 37.565489 (46 m away)
- **Height:** 206 m — 206 m including a 73 m spire; 34 storeys in the central block (ru.wikipedia; Wikidata P2048 = 206 m).
- **Date:** 1953–1957 — Built 1953–1957; opened 1957 (Wikidata P1619 = 1957-05-01).
- **Architect / author:** Arkady Mordvinov, Vyacheslav Oltarzhevsky, Pavel Krasilnikov (ru.wikipedia); Wikidata P84 lists Mordvinov.
- **Significance:** The last of the seven completed Stalinist skyscrapers and the second-tallest (206 m). Its spire and curved side wings anchor the western end of Kutuzovsky Prospekt at the Moskva River and frame the approach to the city centre from the west.
- **Coverage:** Present via the shared sevenSisters model with seed 21 and scale 0.95 (src/data/landmarks.ts id=seven-ukraina); current scaled height 218 × 0.95 = 207.1 m.
- **IDs:** Wikidata [Q2570624](https://www.wikidata.org/wiki/Q2570624) · OSM [relation/3889572](https://www.openstreetmap.org/relation/3889572)
- **Notes:** Current model height 207.1 m is within 1 m of the sourced 206 m. Coordinate is 46 m from the OSM building-polygon centroid (point on the tower vs polygon centre); Wikidata and ru.wikipedia agree with the curated point.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q2570624) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Украина_(гостиница,_Москва)) · [en.wikipedia](https://en.wikipedia.org/wiki/Hotel_Ukraina,_Moscow) · [OSM](https://www.openstreetmap.org/relation/3889572)

### 4. Жилой дом на Котельнической набережной — Kotelnicheskaya Embankment Building

- **Type / family:** `stalinist_skyscraper` · seven_sisters · Stalinist Empire
- **Status:** present — `current_id: seven-kotelnicheskaya`
- **Coordinates:** 55.74722, 37.64278 — src/data/landmarks.ts LANDMARKS id=seven-kotelnicheskaya (matches Wikidata Q2022067 point); OSM centroid 55.74712, 37.642808 (11 m away)
- **Height:** 176 m — 176 m including the spire, 32-storey central block (ru.wikipedia; Wikidata P2048 = 176 m).
- **Date:** 1938–1940, 1948–1952 — Designed 1938; first stage 1938–1940, resumed and completed 1948–1952 (ru.wikipedia).
- **Architect / author:** Dmitry Chechulin, Andrey Rostkovsky (ru.wikipedia); Wikidata P84 lists Chechulin.
- **Significance:** One of the Seven Sisters and a 'city within a city' residential high-rise at the fork of the Moskva and Yauza rivers. Its 32-storey central tower with a 176 m spire and long embankment wings is a defining silhouette of the eastern Garden Ring.
- **Coverage:** Present via the shared sevenSisters model with seed 22 and scale 0.92 (src/data/landmarks.ts id=seven-kotelnicheskaya); current scaled height 218 × 0.92 = 200.56 m.
- **IDs:** Wikidata [Q2022067](https://www.wikidata.org/wiki/Q2022067) · OSM [way/136389429](https://www.openstreetmap.org/way/136389429)
- **Notes:** Current model height 200.56 m is ~14% above the sourced 176 m. OSM way 136389429 is the main tower block (корпус Б) of the multi-building complex; other OSM ways cover the wings. The OSM centroid is 11 m from the curated point.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q2022067) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Жилой_дом_на_Котельнической_набережной) · [en.wikipedia](https://en.wikipedia.org/wiki/Kotelnicheskaya_Embankment_Building) · [OSM](https://www.openstreetmap.org/way/136389429)

### 5. Жилой дом на Кудринской площади — Kudrinskaya Square Building

- **Type / family:** `stalinist_skyscraper` · seven_sisters · Stalinist Empire
- **Status:** present — `current_id: seven-kudrinskaya`
- **Coordinates:** 55.75889, 37.58056 — src/data/landmarks.ts LANDMARKS id=seven-kudrinskaya (matches Wikidata Q2388422 point); OSM centroid 55.759155, 37.580877 (36 m away)
- **Height:** 152 m — 152 m (ru.wikipedia: «Высота здания — 152 м»); Wikidata P2048 has no value.
- **Date:** 1948–1954 — Built 1948–1954 (ru.wikipedia infobox).
- **Architect / author:** Mikhail Posokhin, Ashot Mndoyants; structural engineer Mikhail Vokhomsky (ru.wikipedia; Wikidata P84).
- **Significance:** A residential skyscraper on the Garden Ring west of the centre and one of the Seven Sisters. Its 152 m stepped tower and spire close the vista from the Moscow Zoo and Barrikadnaya and rise above Kudrinskaya Square.
- **Coverage:** Present via the shared sevenSisters model with seed 23 and scale 0.86 (src/data/landmarks.ts id=seven-kudrinskaya); current scaled height 218 × 0.86 = 187.48 m.
- **IDs:** Wikidata [Q2388422](https://www.wikidata.org/wiki/Q2388422) · OSM [relation/3556055](https://www.openstreetmap.org/relation/3556055)
- **Notes:** Current model height 187.48 m is ~23% above the sourced 152 m. Coordinate is 36 m from the OSM polygon centroid.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q2388422) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Жилой_дом_на_Кудринской_площади) · [en.wikipedia](https://en.wikipedia.org/wiki/Kudrinskaya_Square_Building) · [OSM](https://www.openstreetmap.org/relation/3556055)

### 6. Гостиница «Ленинградская» — Hotel Leningradskaya (Hilton Moscow Leningradskaya)

- **Type / family:** `stalinist_skyscraper` · seven_sisters · Stalinist Empire
- **Status:** present — `current_id: seven-leningradskaya`
- **Coordinates:** 55.77389, 37.65111 — src/data/landmarks.ts LANDMARKS id=seven-leningradskaya (Wikidata Q2269257 point is ~55 m away); OSM centroid 55.773983, 37.651736 (40 m away)
- **Height:** 136 m — 136 m to the spire, 21 storeys; the lowest of the Seven Sisters (ru.wikipedia; Wikidata P2048 has no value). The OSM way 130850433 tags height=139 — a 3 m difference from ru.wikipedia; treat 136 m as the cited figure and note the OSM tag.
- **Date:** 1949–1954 — Built 1949–1954; Wikidata P571 = 1954 (P1619 = 2008 is the Hilton reopening).
- **Architect / author:** Leonid Polyakov, Alexander Boretsky; engineer Evgeny Myatlyuk (ru.wikipedia); Wikidata P84 lists Polyakov.
- **Significance:** The lowest of the seven completed Stalinist skyscrapers (136 m) and one of the two built as hotels (with Hotel Ukraina). Its tiered tower on Komsomolskaya Square marks one of Moscow's principal railway gateways and remains a skyline landmark of the north-east centre.
- **Coverage:** Present via the shared sevenSisters model with seed 24 and scale 0.84 (src/data/landmarks.ts id=seven-leningradskaya); current scaled height 218 × 0.84 = 183.12 m.
- **IDs:** Wikidata [Q2269257](https://www.wikidata.org/wiki/Q2269257) · OSM [way/130850433](https://www.openstreetmap.org/way/130850433)
- **Notes:** Current model height 183.12 m is ~35% above the sourced 136 m — the largest relative overshoot among the present sisters. Coordinate is 40 m from the OSM building centroid; Wikidata point is 55.773983, 37.651736 (about 50 m from the curated point).
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q2269257) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Ленинградская_(гостиница)) · [en.wikipedia](https://en.wikipedia.org/wiki/Hilton_Moscow_Leningradskaya) · [OSM](https://www.openstreetmap.org/way/130850433)

### 7. Здание Министерства иностранных дел России — Ministry of Foreign Affairs Headquarters

- **Type / family:** `stalinist_skyscraper` · seven_sisters · Stalinist Empire
- **Status:** present — `current_id: seven-mid`
- **Coordinates:** 55.74583, 37.58417 — src/data/landmarks.ts LANDMARKS id=seven-mid (matches Wikidata Q3954120 point to 1 m); OSM centroid 55.745654, 37.584859 (47 m away)
- **Height:** 172 m — 172 m, 27 storeys in the central volume (ru.wikipedia «Сталинские высотки»; Wikidata Q3954120 P2048 = 172 m).
- **Date:** 1948–1953 — Built 1948–1953 (ru.wikipedia «Сталинские высотки»).
- **Architect / author:** Vladimir Gelfreikh, Mikhail Minkus (ru.wikipedia).
- **Significance:** The 172 m Stalinist high-rise on Smolenskaya-Sennaya Square that houses the Russian Ministry of Foreign Affairs. Its stepped tower and spire terminate the Garden Ring's western reach and form the backdrop to the Borodinsky Bridge panorama.
- **Coverage:** Present via the shared sevenSisters model with seed 25 and scale 0.95 (src/data/landmarks.ts id=seven-mid); current scaled height 218 × 0.95 = 207.1 m.
- **IDs:** Wikidata [Q3954120](https://www.wikidata.org/wiki/Q3954120) · OSM [relation/10952288](https://www.openstreetmap.org/relation/10952288)
- **Notes:** Current model height 207.1 m is ~20% above the sourced 172 m. Coordinate is 46 m from the OSM polygon centroid. Note the ministry itself is Wikidata Q789889; the building is Q3954120.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q3954120) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Сталинские_высотки) · [en.wikipedia](https://en.wikipedia.org/wiki/Ministry_of_Foreign_Affairs_of_Russia_headquarters) · [OSM](https://www.openstreetmap.org/relation/10952288)

### 8. Высотное здание у Красных Ворот — Red Gate Building

- **Type / family:** `stalinist_skyscraper` · seven_sisters · Stalinist Empire
- **Status:** present — `current_id: seven-redgates`
- **Coordinates:** 55.769393, 37.649534 — src/data/landmarks.ts LANDMARKS id=seven-redgates (matches Wikidata Q1992056 point); OSM centroid 55.769839, 37.648857 (65 m away)
- **Height:** 138 m — 138 m including spire (ru.wikipedia); the en.wikipedia infobox gives a 133 m roof height. Both figures are recorded here: 138 m overall / 133 m roof.
- **Date:** 1947–1953 — Built 1947–1953 (ru.wikipedia infobox and text; Wikidata P571 = 1953). The current LANDMARKS era string says '1952' — a minor inconsistency.
- **Architect / author:** Alexey Dushkin (ru.wikipedia; Wikidata P84); the ru.wikipedia caption also names A. Mezentsev.
- **Significance:** One of the Seven Sisters: a 138 m administrative-residential block on Sadovaya-Spasskaya Street at the Red Gate metro station. Its ground floor incorporates the metro vestibule — a distinctive hybrid of skyscraper and transport architecture.
- **Coverage:** Present via the shared sevenSisters model with seed 26 and scale 0.86 (src/data/landmarks.ts id=seven-redgates); current scaled height 218 × 0.86 = 187.48 m.
- **IDs:** Wikidata [Q1992056](https://www.wikidata.org/wiki/Q1992056) · OSM [way/32545680](https://www.openstreetmap.org/way/32545680)
- **Notes:** Current model height 187.48 m is ~36% above the sourced 138 m. The curated point is 65 m from the OSM footprint centroid (the OSM centroid sits over the wider podium/wings; Wikidata and ru.wikipedia match the curated point). Current era '1952' conflicts with sources (1947–1953).
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q1992056) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Высотное_здание_у_Красных_Ворот) · [en.wikipedia](https://en.wikipedia.org/wiki/Red_Gate_Building) · [OSM](https://www.openstreetmap.org/way/32545680)

### 9. Главный вход ВДНХ (арка) — VDNKh Main Entrance Arch

- **Type / family:** `exhibition_gate` · vdnkh · Stalinist Empire
- **Status:** present — `current_id: vdnkh`
- **Coordinates:** 55.826276, 37.637609 — src/data/landmarks.ts LANDMARKS id=vdnkh (matches OSM relation 1391529 centroid)
- **Height:** 32 m — 32 m per the OSM relation 1391529 tag height=32; Wikidata Q50808667 has no height value. The current vdnkh model is 38 m for the whole arch+pavilion composition (not a measured figure).
- **Date:** 1954 — The present main entrance was built in 1954 (Wikidata Q50808667 P571 = 1954; VDNKh ensemble).
- **Architect / author:** not recorded in the inspected sources
- **Significance:** The monumental northern gateway to the Exhibition of Achievements of the National Economy (VDNKh), built in 1954: a central triumphal arch with side colonnades opens the axial vista towards the Central Pavilion. It is the signature landmark of the VDNKh district.
- **Coverage:** Present inside the single 'vdnkh' landmark model (buildVDNKH, src/world/landmarks.ts:1381), which builds both the arch and the Central Pavilion.
- **IDs:** Wikidata [Q50808667](https://www.wikidata.org/wiki/Q50808667) · OSM [relation/1391529](https://www.openstreetmap.org/relation/1391529)
- **Notes:** OSM relation 1391529 (name 'Главный вход ВДНХ', wikidata=Q50808667, height=32) was confirmed in the local PBF scan and its centroid equals the curated vdnh point. Wikidata Q50808667 places the Main Gate at 55.82664491, 37.63901515 — about 97 m from the curated point; treat the curated/OSM point as the arch centre. The current LANDMARKS entry vdnkh represents the whole entrance ensemble.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q50808667) · [OSM](https://www.openstreetmap.org/relation/1391529) · [en.wikipedia](https://en.wikipedia.org/wiki/Exhibition_of_Achievements_of_National_Economy)

### 10. Главный (Центральный) павильон ВДНХ — VDNKh Central Pavilion (Pavilion No. 1)

- **Type / family:** `exhibition_pavilion` · vdnkh · Stalinist Empire
- **Status:** present — `current_id: vdnkh`
- **Coordinates:** 55.82858, 37.633939 — Wikidata Q4139210 point; OSM centroid 55.828721, 37.633638 (24 m away)
- **Height:** 90 m — 90 m including the spire (ru.wikipedia: «Высота павильона со шпилем — 90 метров»); Wikidata P2048 has no value.
- **Date:** 1951–1954 — Built 1951–1954 as the replacement Main Pavilion; opened 1954 (Wikidata P571/P1619 = 1939/1954; ru.wikipedia).
- **Architect / author:** Georgy Shchyuko, Yevgeny Stolyarov (ru.wikipedia; Wikidata P84).
- **Significance:** Pavilion No. 1 'Central' (1954), the 90 m spire-topped centrepiece of VDNKh's axial ensemble. Its stepped tower, gilded dome and spire echo the Admiralty in St Petersburg and form the focal point of the exhibition grounds.
- **Coverage:** Covered only inside the single 'vdnkh' landmark model (buildVDNKH, src/world/landmarks.ts:1381–1518 includes the central pavilion at ~line 1399); there is no separate LANDMARKS entry or exclusion circle. Present=true at the vdnkh entry level.
- **IDs:** Wikidata [Q4139210](https://www.wikidata.org/wiki/Q4139210) · OSM [relation/12859332](https://www.openstreetmap.org/relation/12859332)
- **Notes:** The model's central pavilion tower is described in code as 'top ~36 m', far below the sourced 90 m including spire; the shared vdnkh LANDMARK_APPROX_HEIGHT is 38 m. Current coordinate is 24 m from the OSM polygon centroid. Wikidata coordinate is the pavilion point; OSM relation 12859332 is the building footprint.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q4139210) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Главный_павильон_ВДНХ) · [OSM](https://www.openstreetmap.org/relation/12859332)

### 11. Рабочий и колхозница — Worker and Kolkhoz Woman

- **Type / family:** `monumental_sculpture` · vdnkh · Socialist realism / Art Deco
- **Status:** missing — no landmark model
- **Coordinates:** 55.828228, 37.646689 — Wikidata Q627114 point; OSM centroid 55.828177, 37.646748 (7 m away)
- **Height:** 24.5 m — Sculpture 24.5 m; on a 34.5 m pavilion-pedestal (total ~59 m) after the 2003–2009 restoration (ru.wikipedia; Wikidata P2048 = 25 m).
- **Date:** 1937 (Paris); at VDNKh since 1939; restored 2003–2009 — Created for the USSR pavilion at the 1937 Paris World's Fair; moved to VDNKh in 1939; restored and reinstalled on a new pavilion in 2009 (ru.wikipedia).
- **Architect / author:** Vera Mukhina (sculptor), Boris Iofan (architect) (ru.wikipedia; Wikidata P84 = Iofan).
- **Significance:** Vera Mukhina's stainless-steel sculpture of a worker and a kolkhoz woman raising hammer and sickle, created for the USSR pavilion at the 1937 Paris World's Fair. Since 1939 it has stood at the northern gateway of VDNKh; it is one of the defining symbols of Soviet monumental art.
- **Coverage:** Missing: no LANDMARKS entry and no model for this monument (grep of src/data/landmarks.ts and src/world/landmarks.ts returns no match).
- **IDs:** Wikidata [Q627114](https://www.wikidata.org/wiki/Q627114) · OSM [node/614438912](https://www.openstreetmap.org/node/614438912)
- **Notes:** OSM node 614438912 was confirmed in the local PBF scan (wikidata=Q627114). Candidate for a new 24.5 m sculpture + 34.5 m pavilion model facing the VDNKh arch from the south.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q627114) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Рабочий_и_колхозница) · [en.wikipedia](https://en.wikipedia.org/wiki/Worker_and_Kolkhoz_Woman) · [OSM](https://www.openstreetmap.org/node/614438912)

### 12. Большая спортивная арена «Лужники» — Luzhniki Stadium (Grand Sports Arena)

- **Type / family:** `stadium` · luzhniki · Soviet modernism / neo-classical
- **Status:** present — `current_id: luzhniki`
- **Coordinates:** 55.71574, 37.55377 — src/data/landmarks.ts LANDMARKS id=luzhniki (matches OSM relation 162802 centroid within 1 m)
- **Height:** not established — No verified overall height was found in the sources inspected; ru.wikipedia infobox and en.wikipedia give no height. The current model is 70 m (not a source measurement).
- **Date:** 1955–1956; opened 31 July 1956; rebuilt 2013–2017 — Laid down 1955, built in 450 days and opened 31 July 1956; reconstructed 2013–2017 for the 2018 FIFA World Cup (ru.wikipedia infobox).
- **Architect / author:** not recorded in the inspected sources
- **Significance:** The main arena of the Luzhniki Olympic complex, opened on 31 July 1956 and rebuilt for the 2018 FIFA World Cup. Its oval bowl in the bend of the Moskva River hosted the 1980 Olympic Games and the 2018 World Cup final, and is Moscow's largest stadium.
- **Coverage:** Present as the dedicated 'luzhniki' landmark model (buildLuzhniki, src/world/landmarks.ts:1520).
- **IDs:** Wikidata [Q202163](https://www.wikidata.org/wiki/Q202163) · OSM [relation/162802](https://www.openstreetmap.org/relation/162802)
- **Notes:** Current 70 m model height is not backed by a cited source; leave as a modelling approximation until a height figure is verified. Coordinate and OSM centroid agree within 1 m.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q202163) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Лужники_(стадион)) · [en.wikipedia](https://en.wikipedia.org/wiki/Luzhniki_Stadium) · [OSM](https://www.openstreetmap.org/relation/162802)

### 13. Арка главного входа Парка Горького — Gorky Park Main Entrance Arch

- **Type / family:** `park_gate` · gorky_park · Stalinist Empire
- **Status:** missing — no landmark model
- **Coordinates:** 55.731362, 37.603344 — Wikidata Q117209431 point; OSM centroid 55.731438, 37.603425 (10 m away)
- **Height:** 18 m — 18 m high, on 24 columns with side pylons (ru.wikipedia, Парк Горького). The OSM relation 6913335 carries height=21.6 and the local PBF scan confirms it; the 18 m figure is the description in the park's own history and is used here, with the OSM tag recorded as competing evidence.
- **Date:** 1955 — Erected in 1955 to a design by Georgy Shchuko (ru.wikipedia; Wikidata Q117209431 P571 = 1955).
- **Architect / author:** Georgy Shchuko (ru.wikipedia).
- **Significance:** The 18 m colonnaded gateway to Gorky Park, erected in 1955: 24 columns and side pylons frame the main approach from Krymsky Val. It is the best-known Stalinist entrance arch in Moscow's park system and the front door to the city's most famous park.
- **Coverage:** Missing: no LANDMARKS entry and no model (Gorky Park is represented separately by park/vegetation systems, not a landmark model).
- **IDs:** Wikidata [Q117209431](https://www.wikidata.org/wiki/Q117209431) · OSM [relation/6913335](https://www.openstreetmap.org/relation/6913335)
- **Notes:** OSM relation 6913335 ('Арка главного входа в ЦПКиО им. Горького', height=21.6) was confirmed in the local PBF scan; its centroid is 10 m from the Wikidata Q117209431 point. A single arch model (18 m, 24 columns) would be a cheap, high-recognition addition at the park entrance.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q117209431) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Парк_Горького_(Москва)) · [OSM](https://www.openstreetmap.org/relation/6913335)

### 14. Дом на набережной (Дом правительства) — House on the Embankment

- **Type / family:** `constructivist_residential_complex` · early_soviet · Constructivism / early Stalinist
- **Status:** missing — no landmark model
- **Coordinates:** 55.744316, 37.612635 — Wikidata Q1504212 point; OSM centroid 55.744353, 37.612039 (38 m away)
- **Height:** not established — No sourced overall height was found. ru.wikipedia describes 8 blocks of 9–11 storeys with 505 flats; do not infer metres without a source.
- **Date:** 1927–1931 — Built 1927–1931 (ru.wikipedia infobox); Wikidata P571 = 1931.
- **Architect / author:** Boris Iofan (Wikidata P84; ru.wikipedia).
- **Significance:** Boris Iofan's vast Constructivist government residential complex on Bersenevskaya Embankment, opposite the Kremlin. Built 1927–1931 with 505 flats for Soviet elites, it is the canonical 'House on the Embankment' of Russian literature and one of Moscow's most recognisable early-Soviet residential ensembles.
- **Coverage:** Missing: no LANDMARKS entry and no model.
- **IDs:** Wikidata [Q1504212](https://www.wikidata.org/wiki/Q1504212) · OSM [way/42766224](https://www.openstreetmap.org/way/42766224)
- **Notes:** Coordinate differs from the OSM footprint centroid by 38 m (Wikidata point vs large 8-block footprint). Choose the river-facing centre block as the model anchor; candidate type: long constructivist residential block, not a spire high-rise.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q1504212) · [ru.wikipedia](https://ru.wikipedia.org/wiki/Дом_на_набережной) · [en.wikipedia](https://en.wikipedia.org/wiki/House_on_the_Embankment) · [OSM](https://www.openstreetmap.org/way/42766224)

### 15. Памятник Юрию Гагарину — Monument to Yuri Gagarin

- **Type / family:** `monument` · soviet_monuments · Soviet modernism / monumental sculpture
- **Status:** missing — no landmark model
- **Coordinates:** 55.7083, 37.5825 — Wikidata Q1100798 point; OSM centroid 55.7082128, 37.5825156 (10 m away)
- **Height:** 42.5 m — 42.5 m total (en.wikipedia infobox and text; Wikidata P2048 has component values 30 m and 12.5 m); the titanium statue stands on a ribbed pedestal.
- **Date:** 1980 — Unveiled 4 July 1980 on Gagarin Square for the Moscow Olympics (Wikidata P571 = 1980-07-04).
- **Architect / author:** Pavel Bondarenko (sculptor); Yakov Belopolsky, F.M. Gazhevsky (architects); A.F. Sudakov (designer) (en.wikipedia).
- **Significance:** The 42.5 m titanium statue of the first cosmonaut, standing on a ribbed pedestal at Gagarin Square on Leninsky Prospekt. Unveiled on 4 July 1980 for the Moscow Olympics, it is one of the most recognisable Soviet-era monuments in Moscow and a landmark of the city's south-west.
- **Coverage:** Missing: no LANDMARKS entry and no model.
- **IDs:** Wikidata [Q1100798](https://www.wikidata.org/wiki/Q1100798) · OSM [relation/2427997](https://www.openstreetmap.org/relation/2427997)
- **Notes:** OSM relation 2427997 is tagged 'Ю. А. Гагарину' (historic=monument, height=42.5) and its centroid is 10 m from the Wikidata point; the local PBF scan confirms it. A tall titanium figure on a ribbed pedestal is a strong candidate for a new landmark model.
- **Sources:** [Wikidata](https://www.wikidata.org/wiki/Q1100798) · [en.wikipedia](https://en.wikipedia.org/wiki/Monument_to_Yuri_Gagarin) · [OSM](https://www.openstreetmap.org/relation/2427997)

## 6. Method, evidence and validation

### Sources consulted (accessed 2026-12-22)

- **Wikidata Query Service** — https://query.wikidata.org/sparql. Batch query over the 15 candidate QIDs for P625 (coordinates), P2048 (height), P571 (inception), P1619 (opening date), P84 (architect) and labels; two `wikibase:box` queries for nearby items around Gagarin Square and the VDNKh entrance. QIDs are listed per candidate above.
- **Wikidata entities** — https://www.wikidata.org/wiki/<QID>; item descriptions and claims are the basis of the Wikidata id column.
- **Russian Wikipedia** (raw wikitext via `?action=raw`): Главное здание МГУ; Останкинская телебашня; Украина (гостиница, Москва); Жилой дом на Котельнической набережной; Жилой дом на Кудринской площади; Ленинградская (гостиница); Сталинские высотки; Рабочий и колхозница; Дом на набережной; Главный павильон ВДНХ; Парк Горького (Москва); Лужники (стадион).
- **English Wikipedia**: Main building of Moscow State University; Ostankino Tower; Hotel Ukraina, Moscow; Kotelnicheskaya Embankment Building; Kudrinskaya Square Building; Hilton Moscow Leningradskaya; Ministry of Foreign Affairs of Russia headquarters; Red Gate Building; Worker and Kolkhoz Woman; Luzhniki Stadium; Gorky Park (Moscow); House on the Embankment; Monument to Yuri Gagarin; Exhibition of Achievements of National Economy.
- **OpenStreetMap**: object ids and centroids via Photon geocoder (https://photon.komoot.io, OSM-derived index), the OSM API 0.6 for way 32545680, and a local scan of [data/raw/Moscow.osm.pbf](../../data/raw/Moscow.osm.pbf) (6,412,005 objects scanned; 3,571 name-regex matches; 14 of the 15 referenced OSM ids found directly, way 32545680 confirmed via API 0.6). Local PBF tags recorded: VDNKh arch height=32, Gorky arch height=21.6, Leningradskaya height=139, Kudrinskaya height=152, Gagarin height=42.5, VDNKh Central Pavilion wikidata=Q4139210.
- **Baseline**: [src/data/landmarks.ts](../../src/data/landmarks.ts) — 17 `LANDMARKS` entries; 10 distinct ids are referenced by this list. [src/world/landmarks.ts](../../src/world/landmarks.ts) — `LANDMARK_APPROX_HEIGHT`, `buildMSU`, `buildOstankino`, `buildSevenSisters`, `buildVDNKH`, `buildLuzhniki`.

### Licensing / use

- Wikidata: CC0 1.0. Wikipedia text: CC BY-SA 4.0 (read as reference only; no article text is copied into the JSON beyond short factual fields and paraphrased significance). OSM data: © OpenStreetMap contributors, ODbL 1.0 — https://www.openstreetmap.org/copyright.
- No images, Wikimedia Commons files, Mapillary/KartaView frames or other media were downloaded, copied or embedded. No field photos or surveys were performed.
- This is a candidate reference list only. It does not change building/tile data, landmark models, exclusion circles, or rendering.

### Validation performed

- JSON parses; 15 entries; 15 unique `id`s; `candidate_count` = present(11) + missing(4) = 15; distinct `current_id`s = 10; every `current_id` exists in the current 17-entry `LANDMARKS` array; all 15 coords fall inside the Moscow bounding box (55.5–56.0 N, 37.3–37.9 E); every entry has `wikidata` and `osm`; every non-null `approx_height_m` is numeric; 13 numeric / 2 null.
- Report written only to the two assigned files: [data/enrichment/landmarks_soviet.json](../../data/enrichment/landmarks_soviet.json) and [docs/data/LANDMARK_REFERENCES_SOVIET.md](LANDMARK_REFERENCES_SOVIET.md).
- Reproduce: re-run the Wikidata QID batch query (QIDs in JSON), fetch the listed ru/en Wikipedia raw pages, and re-query Photon / local PBF for the OSM ids. Do not re-run inside Phase 0A without a new timestamp.
