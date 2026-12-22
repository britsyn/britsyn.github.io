# WIKIMEDIA REFERENCES — D13 (Wikidata / Wikimedia Commons)

- **Task:** `task-13` — D13 Wikidata/Wikimedia architectural references (Phase 0A).
- **Generated:** 2026-12-22 (UTC; category counts and licences are a query-time snapshot).
- **Deliverables:** `data/reference/wikimedia_refs.json` (machine-readable index) and this document.
- **Authority:** `MASTER_GOAL_V2.md` §6B.4 (Visual references) and §6 Additional source checklist (Wikidata, Wikimedia Commons).
- **Status:** reference-only index. Graphics remain frozen; no renderer, texture, model or asset file was touched. **No image content was downloaded, copied or viewed.**

## 1. Result summary

| Metric | Count |
|---|---:|
| Wikidata entities resolved (QIDs with labels/claims) | 45 |
| Residential series entries | 15 (14 with Wikidata, 1 unresolved: II-14) |
| Series variant entries (II-68 family) | 3 |
| Housing typology entries (Khrushchyovka / Brezhnevka / Stalinka) | 3 |
| Landmark entries | 24 |
| Related institution entity (MSU Q13164) | 1 |
| Commons categories verified via categoryinfo | 49 |
| Commons categories with directly listed files | 44 |
| Commons categories with 0 direct files | 5 |
| Unique sampled Commons files with license metadata | 163 |
| Sampled files with a parsed license / attribution required | 163 / 133 |
| Sampled files with coordinates (GPS) | 77 |
| Images downloaded / copied / visually inspected | 0 / 0 / 0 |

Licence mix among the 163 sampled files (Commons `extmetadata.LicenseShortName`): CC BY-SA 4.0 33, CC BY 2.0 24, CC BY 3.0 24, CC BY 4.0 20, Public domain 17, CC BY-SA 3.0 16, CC0 13, CC BY-SA 2.0 10, CC BY 2.5 2, CC BY-SA 2.5 2, CC BY-SA 1.0 1, FAL 1. Public domain or CC0: 30. Sample licences are not a licence for a whole category.

**Headline per-series Wikidata coverage:** II-18/9, II-18/12, 1-511, I-209(A), P-3, II-68, P-44, P-44T, 1-515/5, 1-515/9, II-49, SM-6, K-7, KOPE each resolve to a QID with claims. **II-14 has no Wikidata entity** (search evidence in the JSON). Khrushchyovka Q1088444, Brezhnevka Q117354785 and Stalinka Q60668773 exist as typologies; the last two have no P373 Commons category.

The MASTER example link is valid and was recorded: **Category:P-44 in Moscow** — size 179: 156 files, 23 subcategories, 0 gallery pages (categoryinfo, 2026-12-22). It is separate from the Wikidata P373 category **Category:P-44** (35 total / 30 files / 5 subcategories). Both are listed under the P-44 entry; use the *in Moscow* category for Moscow-specific review.

## 2. Method and real query evidence

All data came from live public MediaWiki action APIs on 2026-12-22 (UTC), with a descriptive User-Agent (`BIKE-MOSCOW-2.0-Phase0A-DataAudit/1.0`). No authentication, scraping, bulk harvesting or image binary requests were used. Sequence:

1. `wbsearchentities` (ru/en) for series terms (II-18, 1-511, И-209А/I-209A, П-3/P-3, II-68, П-44/P-44, II-14, 1-515, II-49, СМ-6/SM-6, П-44Т/P-44T, К-7/K-7, КОПЕ/KOPE, хрущёвка, брежневка, сталинка) and short landmark queries.
2. `ru.wikipedia.org` `list=search` resolved missing spellings, then `wbgetentities?sites=ruwiki&titles=…&redirects=yes` turned page titles into QIDs (e.g. `И-209(А)` → Q21639854, `КОПЭ` → Q21640500, `Храм Василия Блаженного` → Q129846, `Украина (гостиница, Москва)` → Q2570624, `П-3 (серия домов)` → Q21643687, `К-7 (серия домов)` → Q4206177).
3. `wbgetentities` for 45 QIDs: labels/descriptions/aliases, selected claims (P31, P17, P131, P625, P571, P1619, P84, P1101, P2048, P149, P373, P18, P856) and sitelinks. Claims were normalised to named values; 156 referenced item QIDs were label-resolved.
4. Commons category per entity taken from Wikidata **P373**, plus the MASTER example and parent/subcategory links found with Commons `list=search&srnamespace=14`. **49** categories verified with `prop=categoryinfo`.
5. `list=categorymembers&cmtype=file` (up to 4 titles requested, up to 3 kept per category; plus Wikidata P18) → **163** unique files. `prop=imageinfo` with `iiprop=url|size|mime|timestamp|user|extmetadata` returned license/artist/credit/date/description for **all 163**.
6. No image binaries were requested. One retry round hit Commons **HTTP 429** (Too Many Requests) during late subcategory lookups; after a pause six landmark categories were re-sampled successfully. Remaining gaps are in §5.

Reproducible endpoint shapes (also in `wikidata_query_evidence` in the JSON):

```
https://www.wikidata.org/w/api.php?action=wbsearchentities&search=…&language=ru&uselang=ru&limit=8&type=item&format=json
https://www.wikidata.org/w/api.php?action=wbgetentities&ids=<45 QIDs>&props=labels|descriptions|aliases|claims|sitelinks&languages=ru|en&format=json
https://commons.wikimedia.org/w/api.php?action=query&prop=categoryinfo&titles=Category:P-44%20in%20Moscow&format=json
https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:P-44%20in%20Moscow&cmtype=file&cmlimit=4&format=json
https://commons.wikimedia.org/w/api.php?action=query&titles=<File:…>&prop=imageinfo&iiprop=url|size|mime|timestamp|user|extmetadata&format=json
```

The ad-hoc collector (Python 3 urllib) ran from `/tmp` on 2026-12-22 and was **not committed** — only the two assigned deliverables were written to the repo. Raw API responses were not persisted; per-record derivations, URLs, aliases, statement values and licence fields are in the JSON, so every entry can be re-queried from its `wikidata_url`, `category_url` or `file_page_url`.

## 3. Residential series and typologies

| key | Wikidata | ru / en label | Commons category (files) | sample imgs |
|---|---|---|---|---:|
| II-18/9 | [Q4041028](https://www.wikidata.org/wiki/Q4041028) | II-18/9 | [II-18/9](https://commons.wikimedia.org/wiki/Category:II-18/9) (1 files)<br>[II-18](https://commons.wikimedia.org/wiki/Category:II-18) (11 files) | 5 |
| II-18/12 | [Q21634930](https://www.wikidata.org/wiki/Q21634930) | II-18/12 | [II-18/12](https://commons.wikimedia.org/wiki/Category:II-18/12) (7 files)<br>[II-18](https://commons.wikimedia.org/wiki/Category:II-18) (11 files) | 7 |
| 1-511 | [Q4027936](https://www.wikidata.org/wiki/Q4027936) | 1-511 | [1-511](https://commons.wikimedia.org/wiki/Category:1-511) (0 files) | 1 |
| I-209(A) | [Q21639854](https://www.wikidata.org/wiki/Q21639854) | И-209(А) | [I-209(A)](https://commons.wikimedia.org/wiki/Category:I-209(A)) (16 files)<br>[I-209](https://commons.wikimedia.org/wiki/Category:I-209) (6 files) | 7 |
| P-3 | [Q21643687](https://www.wikidata.org/wiki/Q21643687) | П-3 | [P3](https://commons.wikimedia.org/wiki/Category:P3) (41 files) | 4 |
| II-68 | [Q21634933](https://www.wikidata.org/wiki/Q21634933) | II-68 | [II-68](https://commons.wikimedia.org/wiki/Category:II-68) (40 files) | 4 |
| P-44 | [Q16684149](https://www.wikidata.org/wiki/Q16684149) | П-44 | [P-44](https://commons.wikimedia.org/wiki/Category:P-44) (30 files)<br>[P-44 in Moscow](https://commons.wikimedia.org/wiki/Category:P-44_in_Moscow) (156 files) | 7 |
| P-44T | [Q21643693](https://www.wikidata.org/wiki/Q21643693) | П-44т | [P-44T](https://commons.wikimedia.org/wiki/Category:P-44T) (20 files) | 4 |
| 1-515/5 | [Q4027935](https://www.wikidata.org/wiki/Q4027935) | 1-515/5 | [1-515/5](https://commons.wikimedia.org/wiki/Category:1-515/5) (2 files) | 3 |
| 1-515/9 | [Q4027939](https://www.wikidata.org/wiki/Q4027939) | 1-515/9ш | [1-515/9](https://commons.wikimedia.org/wiki/Category:1-515/9) (2 files) | 2 |
| II-49 | [Q4041030](https://www.wikidata.org/wiki/Q4041030) | II-49 | [II-49](https://commons.wikimedia.org/wiki/Category:II-49) (50 files) | 4 |
| SM-6 | [Q133800609](https://www.wikidata.org/wiki/Q133800609) | СМ-6 | [SM-6](https://commons.wikimedia.org/wiki/Category:SM-6) (0 files)<br>[SM-6 in Moscow](https://commons.wikimedia.org/wiki/Category:SM-6_in_Moscow) (40 files) | 4 |
| K-7 | [Q4206177](https://www.wikidata.org/wiki/Q4206177) | К-7 | [K-7](https://commons.wikimedia.org/wiki/Category:K-7) (0 files)<br>[K-7 in Moscow](https://commons.wikimedia.org/wiki/Category:K-7_in_Moscow) (87 files) | 4 |
| KOPE | [Q21640500](https://www.wikidata.org/wiki/Q21640500) | КОПЭ | [KOPE](https://commons.wikimedia.org/wiki/Category:KOPE) (18 files) | 4 |
| II-14 | — | II-14 | [II-14](https://commons.wikimedia.org/wiki/Category:II-14) (0 files) | 0 |
| II-68-01 | [Q131940283](https://www.wikidata.org/wiki/Q131940283) | II-68-01 | [II-68-01](https://commons.wikimedia.org/wiki/Category:II-68-01) (9 files) | 3 |
| II-68-03 | [Q4041032](https://www.wikidata.org/wiki/Q4041032) | II-68-03 | [II-68-03](https://commons.wikimedia.org/wiki/Category:II-68-03) (1 files) | 1 |
| II-68-04 | [Q131702244](https://www.wikidata.org/wiki/Q131702244) | II-68-04 | [II-68-04](https://commons.wikimedia.org/wiki/Category:II-68-04) (1 files) | 1 |
| Khrushchyovka | [Q1088444](https://www.wikidata.org/wiki/Q1088444) | хрущёвка | [Khrushchev houses](https://commons.wikimedia.org/wiki/Category:Khrushchev_houses) (18 files) | 4 |
| Brezhnevka | [Q117354785](https://www.wikidata.org/wiki/Q117354785) | брежневка | — | 1 |
| Stalinka | [Q60668773](https://www.wikidata.org/wiki/Q60668773) | сталинка | — | 1 |

Notes: `II-18/9` and `II-18/12` are distinct QIDs (Q4041028, Q21634930); `1-515/5` and `1-515/9` are distinct QIDs (Q4027935, Q4027939). `P-44T` is kept separate from `P-44` and has its own category. `II-68-01/03/04` are variant entries (Q131940283, Q4041032, Q131702244); `II-68-01` has no ru/en label in Wikidata but has P373 category `II-68-01`. Typologies are not series QIDs: Khrushchyovka Q1088444, Brezhnevka Q117354785, Stalinka Q60668773. **II-14 is unresolved** — no Wikidata item or ruwiki article found; Commons `Category:II-14` exists with 0 files and one subcategory `Category:II-14 in Russia` (not sampled).

## 4. Landmarks (curated `src/data/landmarks.ts` + parks/bridges)

| key | Wikidata | ru / en label | Commons category (files) | sample imgs |
|---|---|---|---|---:|
| st-basil | [Q129846](https://www.wikidata.org/wiki/Q129846) | Храм Василия Блаженного | [Saint Basil's Cathedral](https://commons.wikimedia.org/wiki/Category:Saint_Basil's_Cathedral) (25 files) | 4 |
| kremlin | [Q133274](https://www.wikidata.org/wiki/Q133274) | Московский Кремль | [Moscow Kremlin](https://commons.wikimedia.org/wiki/Category:Moscow_Kremlin) (69 files) | 4 |
| gum | [Q549498](https://www.wikidata.org/wiki/Q549498) | ГУМ | [GUM shopping mall](https://commons.wikimedia.org/wiki/Category:GUM_shopping_mall) (41 files) | 4 |
| history-museum | [Q1140429](https://www.wikidata.org/wiki/Q1140429) | Государственный исторический музей | [Moscow State Historical Museum](https://commons.wikimedia.org/wiki/Category:Moscow_State_Historical_Museum) (1326 files) | 4 |
| christ-saviour | [Q194474](https://www.wikidata.org/wiki/Q194474) | Храм Христа Спасителя | [Cathedral of Christ the Saviour](https://commons.wikimedia.org/wiki/Category:Cathedral_of_Christ_the_Saviour) (6 files) | 4 |
| bolshoi | [Q138908](https://www.wikidata.org/wiki/Q138908) | Большой театр | [Bolshoi Theatre](https://commons.wikimedia.org/wiki/Category:Bolshoi_Theatre) (0 files) | 1 |
| msu | [Q2387534](https://www.wikidata.org/wiki/Q2387534) | Главное здание МГУ | [Main building of Moscow State University](https://commons.wikimedia.org/wiki/Category:Main_building_of_Moscow_State_University) (521 files) | 4 |
| moscow-city | [Q211560](https://www.wikidata.org/wiki/Q211560) | Московский международный деловой центр | [Moscow International Business Center](https://commons.wikimedia.org/wiki/Category:Moscow_International_Business_Center) (236 files) | 4 |
| vdnkh | [Q855493](https://www.wikidata.org/wiki/Q855493) | Выставка достижений народного хозяйства | [VDNKh (All-Russian Exhibition Center)](https://commons.wikimedia.org/wiki/Category:VDNKh_(All-Russian_Exhibition_Center)) (331 files) | 4 |
| ostankino | [Q181324](https://www.wikidata.org/wiki/Q181324) | Останкинская телебашня | [Ostankino Tower](https://commons.wikimedia.org/wiki/Category:Ostankino_Tower) (37 files) | 4 |
| luzhniki | [Q202163](https://www.wikidata.org/wiki/Q202163) | Лужники | [Luzhniki Stadium](https://commons.wikimedia.org/wiki/Category:Luzhniki_Stadium) (232 files) | 4 |
| seven-sisters | [Q521935](https://www.wikidata.org/wiki/Q521935) | сталинские высотки | [Stalinist Towers in Moscow](https://commons.wikimedia.org/wiki/Category:Stalinist_Towers_in_Moscow) (3 files) | 3 |
| seven-ukraina | [Q2570624](https://www.wikidata.org/wiki/Q2570624) | Украина | [Hotel Ukraina](https://commons.wikimedia.org/wiki/Category:Hotel_Ukraina) (122 files) | 4 |
| seven-kotelnicheskaya | [Q2022067](https://www.wikidata.org/wiki/Q2022067) | Жилой дом на Котельнической набережной | [Skyscraper on Kotelnicheskaya Embankment](https://commons.wikimedia.org/wiki/Category:Skyscraper_on_Kotelnicheskaya_Embankment) (389 files) | 3 |
| seven-kudrinskaya | [Q2388422](https://www.wikidata.org/wiki/Q2388422) | Жилой дом на Кудринской площади | [Kudrinskaya Square Building](https://commons.wikimedia.org/wiki/Category:Kudrinskaya_Square_Building) (113 files) | 4 |
| seven-leningradskaya | [Q2269257](https://www.wikidata.org/wiki/Q2269257) | Hilton Moscow Leningradskaya | [Hilton Moscow Leningradskaya Hotel](https://commons.wikimedia.org/wiki/Category:Hilton_Moscow_Leningradskaya_Hotel) (64 files) | 4 |
| seven-mid | [Q3954120](https://www.wikidata.org/wiki/Q3954120) | Здание Министерства иностранных дел России | [Ministry of Foreign Affairs of Russia building](https://commons.wikimedia.org/wiki/Category:Ministry_of_Foreign_Affairs_of_Russia_building) (144 files) | 4 |
| seven-redgates | [Q1992056](https://www.wikidata.org/wiki/Q1992056) | Высотное здание на площади Красных Ворот | [Red Gate building](https://commons.wikimedia.org/wiki/Category:Red_Gate_building) (62 files) | 4 |
| zaryadye | [Q19908995](https://www.wikidata.org/wiki/Q19908995) | парк «Зарядье» | [Zaryadye Park](https://commons.wikimedia.org/wiki/Category:Zaryadye_Park) (698 files) | 4 |
| gorky | [Q126877](https://www.wikidata.org/wiki/Q126877) | Центральный парк культуры и отдыха им. Горького | [Gorky Park (Moscow)](https://commons.wikimedia.org/wiki/Category:Gorky_Park_(Moscow)) (84 files) | 4 |
| sokolniki | [Q2375145](https://www.wikidata.org/wiki/Q2375145) | Сокольники | [Sokolniki Park](https://commons.wikimedia.org/wiki/Category:Sokolniki_Park) (494 files) | 4 |
| bridge-moskvoretsky | [Q4092754](https://www.wikidata.org/wiki/Q4092754) | Большой Москворецкий мост | [Bolshoy Moskvoretsky Bridge](https://commons.wikimedia.org/wiki/Category:Bolshoy_Moskvoretsky_Bridge) (259 files) | 4 |
| bridge-kamenny | [Q916741](https://www.wikidata.org/wiki/Q916741) | Большой Каменный мост | [Bolshoy Kamenny Bridge](https://commons.wikimedia.org/wiki/Category:Bolshoy_Kamenny_Bridge) (192 files) | 4 |
| bridge-patriarshy | [Q4347018](https://www.wikidata.org/wiki/Q4347018) | Патриарший мост | [Patriarshy Bridge](https://commons.wikimedia.org/wiki/Category:Patriarshy_Bridge) (67 files) | 4 |
| msu-institution | [Q13164](https://www.wikidata.org/wiki/Q13164) | Московский государственный университет | [Moscow State University](https://commons.wikimedia.org/wiki/Category:Moscow_State_University) (243 files) | 4 |

`seven-*` keys cover the Seven Sisters group (Q521935, `Category:Stalinist Towers in Moscow`) and its six component entries: Hotel Ukraina Q2570624, Kotelnicheskaya Q2022067, Kudrinskaya Q2388422, Leningradskaya Q2269257, Ministry of Foreign Affairs Q3954120, Red Gate building Q1992056. MSU uses the main-building QID Q2387534 (`Category:Main building of Moscow State University`); the institution Q13164 and its `Category:Moscow State University` are in `related_entities`.

## 5. Unresolved items, gaps and limitations

- **II-14** — no Wikidata entity found: wbsearchentities ru/en and ruwiki list=search returned no dedicated item/article; only list-article mentions. Commons Category:II-14 exists with 0 files and 1 subcategory (Category:II-14 in Russia). Evidence: https://commons.wikimedia.org/wiki/Category:II-14
- **Brezhnevka (Q117354785) / Stalinka (Q60668773)** — Wikidata items exist but carry no P373 Commons category; Commons namespace-14 search for Brezhnevka/Stalinka returned no matching category (only Khrushchev houses / Soviet-era apartment categories).
- **Category:1-511, Category:K-7, Category:SM-6, Category:Bolshoi Theatre** — category exists but holds 0 directly listed files at query time (files live in subcategories). Subcategory links are recorded in `observed_subcategory_links`; samples come from Wikidata P18 and/or discovered subcategories (K-7 in Moscow, SM-6 in Moscow; 1-511 in Russia was not sampled).
- **SM-6 in Moscow / II-68-04 samples** — Commons API returned HTTP 429 during late subcategory retries; only first results retained. Samples from these categories are not visually verified and may be miscategorised.
- **All sample images** — not visually inspected in this task. Category membership and metadata only. D15 must review a few examples per series before treating a feature as typical.

Other limitations:

- Wikidata statements are community-maintained and may be incomplete or outdated; this task records them verbatim with QIDs, not as verified physical measurements.
- Category files/subcategory counts are a query-time snapshot (2026-12-22) and change over time.
- Commons categories are not curated per series: members may be mislabelled or non-Moscow (e.g. Category:P-44 is broader than Category:P-44 in Moscow).
- Sample selection is mechanical (first categorymembers + P18), **not curated**; some members may be non-Moscow, historical or loosely categorised (e.g. commemorative coins, archive photos). `visually_inspected=false` for all 163 files.
- Sample licences describe only the sampled files; do not generalise to the whole category.
- Some categories contain historical images, other cities or unrelated files; `date_original` is only present where the API supplied it.

## 6. Licence / attribution policy for reuse

- **Wikidata data:** CC0 1.0 — QIDs, labels and claims are freely reusable; attribution is good practice (cite `wikidata_url`).
- **Wikimedia Commons category pages:** site text is CC BY-SA 4.0; the category page is a navigation aid, not an image licence.
- **Commons files:** each file has its own licence. All 163 sampled files expose `license_short_name`; 133 require attribution; 30 are public domain or CC0; the rest are CC BY / CC BY-SA / FAL. See `sample_images[].license_short_name`, `license_url`, `artist`, `credit`, `attribution_required`.
- **No image rights are granted here.** This index is a pointer. Do not copy any image into textures, atlases, docs or the app without re-checking the file page and satisfying its licence (attribution, licence link, share-alike) or obtaining permission. Per §6B.4: “Do not copy imagery into textures or redistribute images without rights.”
- Reference citations should carry the Commons file page URL (not the raw upload URL), creator/artist and licence short name. `original_file_url` is recorded only so the source is retrievable; it was never requested.
- For D19 (source register): describe Wikimedia as **reference-only**, not ingested — 0 images, 0 bytes of image content, statements not bulk-loaded into gameplay data.

## 7. JSON structure (quick map)

```
schema, generated_at_utc, phase, authority, scope, reference_only, image_content_copied
policy{what_was_collected, what_was_not_done, licensing, attribution_when_citing, usage_for_d15}
summary{…counts…}  method{…}  unresolved_and_gaps[]  limitations[]
series[]  series_variants[]  typologies[]  landmarks[]  related_entities[]
  entry: key, family, level, reference_only, content_copied,
         wikidata{qid, wikidata_url, label_ru, label_en, aliases, statements, sitelinks},
         commons_categories[], sample_images[]
commons_categories[]  observed_subcategory_links{}  sampling_notes  wikidata_query_evidence[]
```

Every `sample_images[]` item carries `file_title`, `file_page_url`, `original_file_url`, `width`, `height`, `mime`, `uploaded_at`, `uploader`, `date_original`, `artist`, `credit`, `description`, `license_short_name`, `license_url`, `usage_terms`, `attribution_required`, `copyrighted`, optional `gps`, `source` (`commons_category_sample` | `wikidata_P18`), and the flags `content_copied: false`, `visually_inspected: false`.

## 8. Suggested use by D15 / D10

- For a series, read `wikidata.statements` (instance_of, inception, floors, architect, commons_category) and then compare ≥2 sample file pages from `sample_images` (prefer `source: wikidata_P18` and `Category:* in Moscow` members).
- Check `date_original` and description: separate period-typical appearance from renovations and address-specific facts. Never generalise one photo to all buildings of a series.
- Record findings as “reference-only, not inspected” until a vision-capable reviewer confirms; do not cite sample count as frequency evidence.
- The JSON is an **index only** — no building-level join to OSM yet. Joining a design:ref series clue to a QID is D11/D12 territory; this file only associates series names → QID → Commons category.
