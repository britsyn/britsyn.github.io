# Housing registries — evaluation (D04, Phase 0A)

**Evaluation date:** 2026-12-22 (Europe/Moscow; server responses observed 13:54–14:02 UTC)  
**Agent / board task:** `d04-housing` / `task-4`  
**Machine-readable register:** [data/enrichment/housing_sources.json](../../data/enrichment/housing_sources.json)  
**Scope:** permitted public building records from `dom.gosuslugi.ru` and `dom.mingkh.ru` for Moscow: construction year, project series, floors, wall material. Public building-level facts only; no personal data.

## 0. Verdict

**NO-GO for ingestion of either source into building profiles in Phase 0A.** No lawfully accessible, documented, bulk machine-readable Moscow dataset carrying the four target attributes was found on 2026-12-22.

| Source | Official? | Target fields exist in principle | Bulk machine-readable access to those fields | Licence basis | Decision |
|---|---|---|---|---|---|
| **ГИС ЖКХ**, [dom.gosuslugi.ru](https://dom.gosuslugi.ru/) | Yes, state information system (209-ФЗ) | Yes: mandated in the house registry (Приказ Минстроя № 79/пр, 3.1.4, 3.1.7, 3.1.8.1, 3.2.3.1) | **No.** Open data contain 123 datasets, none with these attributes; the attribute-rich house card is an interactive SPA. The internal JSON query returned HTTP 403 without a browser session and was not bypassed. | Open data: linked standard open-data conditions (reuse allowed, source link required) | **reference-only** |
| **Дом.МинЖКХ**, [dom.mingkh.ru/moskva/](https://dom.mingkh.ru/moskva/) | No, community project | Indexed page snippets show year / floors / area; series is reported by secondary literature | **No.** Every content URL answers with a human-verification page; sitemap is URL-only. No terms/licence page reachable. | **Unknown / no reuse grant found** | **rejected** |

**Target-field coverage in the official machine-readable layer: 0 of 4 fields.** The interactive registry is rich but is not a bulk source. No rows from either registry were integrated, and no redistribution of unverified material is proposed.

## 1. Method and limits

- Direct HTTPS requests with `curl` and Python `urllib`, descriptive User-Agent. No login, no ЕСИА, no API key, no personal cabinet, no browser session.
- **No authentication, captcha, challenge or other access control was bypassed, forged or solved.** When `dom.mingkh.ru` answered with an anti-bot page, content collection stopped there. When the ГИС ЖКХ internal search endpoint answered HTTP 403, it was not retried with altered headers or cookies.
- `robots.txt` was read for both hosts before content requests. ГИС ЖКХ allows `/` with `Crawl-delay: 60` and disallows admin cabinets, registration and `/filestore/downloadServlet*`; a small set of metadata requests was made, **not a crawl**. МинЖКХ robots.txt permits `/` (except `/search`, `/ureviews`) and advertises its sitemap.
- Only building-level registry/open-data were requested. No owner, payer, applicant, appeal or other personal data was viewed or stored.
- No raw download files were added to the repository. Samples quoted below are single-response excerpts and are labelled as such.

## 2. ГИС ЖКХ — dom.gosuslugi.ru

### 2.1 What it is

- State information system for housing and communal services, created under Federal Law 209-ФЗ of 21.07.2014. Art. 4(1) states the principle of «открытость, прозрачность и общедоступность информации, содержащейся в системе, недискриминационный доступ к такой информации … за исключением информации, доступ к которой ограничен федеральными законами» ([209-ФЗ text](https://sudact.ru/law/print/federalnyi-zakon-ot-21072014-n-209-fz-o/), read 2026-12-22).
- Open-data passports name the dataset owner as **Министерство цифрового развития, связи и массовых коммуникаций Российской Федерации**, contact `support@dom.gosuslugi.ru`.
- Help page for the registry: [Просмотр информации о доме](http://cdn.dom.gosuslugi.ru/webhelp/new/topics/houses/view/c_view-ogv.html) — «Реестр объектов жилищного фонда содержит информацию о домах и помещениях в них».

### 2.2 The attribute-rich registry is interactive, not a bulk dataset

- Registry: <https://dom.gosuslugi.ru/#!/houses> · house card route: <https://dom.gosuslugi.ru/#!/house-view?guid={houseGuid}&typeCode={typeCode}> (route taken from the public AngularJS state definitions). Both are client-rendered; a plain HTML request only returns the ~56 KB SPA shell.
- What the registry is legally required to hold is exactly what we need. Приказ Минстроя России от 07.02.2024 № 79/пр (ред. 30.06.2026), разд. 3.1 / 3.2 ([text](https://sudact.ru/law/print/prikaz-minstroia-rossii-ot-07022024-n-79pr/)):
  - 3.1.4 `Год постройки (при наличии)`
  - 3.1.7 `Серия, тип проекта здания`
  - 3.1.8.1 `Количество этажей`
  - 3.2.3.1 `Тип наружных стен` (фасад)
- These are mandated disclosure fields, **not proof of completeness**; «при наличии» means a value can be absent. Actual completeness could not be sampled — see below.
- The public JS bundle exposes an internal search API, `POST https://dom.gosuslugi.ru/homemanagement/api/rest/services/public/searchByAddress?pageIndex=0&elementsPerPage=2` (base `/homemanagement/api/rest/services`, read from `HOME_MGMT_BACKEND_CONFIG`). A direct unauthenticated probe with `{}` and with `{"address":"Москва"}` returned **HTTP 403 `Access Denied`**. This is the front-end's internal path, not a published contract; it was not probed further and is **not** treated as an available API.
- No documented public bulk export of the house registry was found. Therefore the four attributes exist in the registry in principle but are not obtainable in bulk without a separate official arrangement.

### 2.3 The official open-data layer: 123 datasets, none with the target attributes

Open-data page: <https://dom.gosuslugi.ru/#!/open-data> · registry: <https://dom.gosuslugi.ru/opendata/list.xml> (HTTP 200, 27,388 bytes, `application/xml`) · JSON list: <https://dom.gosuslugi.ru/opendataapi/passport/list> (HTTP 200) · passport example: <https://dom.gosuslugi.ru/opendataapi/passport/7710474375-fiasnewhouses> (HTML table).

**Snapshot 2026-12-22 13:54 UTC: 123 datasets = 121 NSI reference dictionaries + 2 FIAS additions.** All 123 titles were scanned: there is no housing-stock registry dataset (no per-house year, series, floors or wall material). The only house-level dataset is the FIAS addition list, and it carries address identifiers only.

| Dataset | HTTP endpoint | What it actually contains | Target fields |
|---|---|---|---|
| `7710474375-3-fiasnewhouses` — «Добавленные в ФИАС дома» | <https://dom.gosuslugi.ru/opendataapi/fiasnewhouses/v1> (HTTP 200, XML) | **total 557,341** national records: `houseGUID`, `fiasguid`, `aoguid`, `postalCode`, `oktmo`, `houseNum`, `buildNum`, `strucNum`, `estStatus`, `strStatus` | **0 of 4** |
| `7710474375-2-fiasnewobjects` — «Добавленные в ФИАС адресные объекты» | not probed | FIAS address objects (title only) | none |
| 121 NSI dictionaries | e.g. <https://dom.gosuslugi.ru/opendataapi/nsi-28/v1>, `nsi-15`, `nsi-24`, `nsi-26` | enum codebooks, not per-building values | none |

House-relevant dictionaries checked (they are codebooks an official join could validate against, not source values):

| Dictionary | Title | Values / size |
|---|---|---|
| `nsi-28` | Тип проекта здания | 6: Блочный, Деревянные, Каркасно-щитовой, Кирпичный, Монолитный, Панельный |
| `nsi-15` | Конструктивный элемент | 10: Фундаменты, Подвалы, Стены, Перекрытия и покрытия, Колонны и столбы, Балки (ригели), Крыши, Лестницы, Фасады, Перегородки |
| `nsi-24` | Состояние дома | 4: Аварийный, Ветхий, Исправный, Не выбран |
| `nsi-26` | Тип дома | 3: Жилой, Жилой дом блокированной застройки, Многоквартирный |

**Download feasibility of the only house-level open dataset:** paging via `limit` / `offset` works; the server caps `limit` at **100** (`limit=2000` → HTTP 400, errorMessage 500: «Превышен лимит возвращаемых значений. (Максимум 100)»). A full national download would need at least **5,574 requests** for 557,341 records. Adding `region=77` did not change the total (557,341) and no region filter is documented in the passport; there is no Moscow slice. Even a full download would add **zero** of the four attributes.

Sample record (first national record at `offset=0`; not Moscow — shown to document the complete field set):

```json
{"houseGUID":"8df77cc1-f325-4c94-90f0-e5f3f2d3c159","fiasguid":"5a02910c-665c-48e4-b86d-72fd0e5adb2f","aoguid":"5f04aea3-5cbc-441e-a2ce-4522409aa538","postalCode":"357825","oktmo":"07515000001","houseNum":"16","buildNum":"","strucNum":"","estStatus":"2","strStatus":"0"}
```

Passport metadata for `fiasnewhouses`: id `7710474375-3-fiasnewhouses`; format `xml`; owner Минцифры России; first publication 10.06.2016; actuality «Информация обновляется по мере внесения изменений»; last-change date/content fields are blank; methodological recommendations version 3.0. The declared structure URL is `https://dom.gosuslugi.ru/opendata/7710474375-fiasnewhouses/structure-1.xsd`. Observed anomalies: the `list.xml` `<link>` URLs of the form `/opendata/<id>/meta.xml` returned **HTTP 404** for the checked FIAS dataset (the `opendataapi` endpoint worked); `/opendataapi/passport/1-licenses` returned **HTTP 500** and the optional `1-licenses` key is absent from the 123-item list.

### 2.4 Terms and licence

- The open-data page links to the standard conditions: <https://data.gov.ru/information-usage> — «Типовые условия использования общедоступной информации, размещаемой в информационно-телекоммуникационной сети „Интернет“ в форме открытых данных» (the data.gov.ru page itself is a JS shell; the same standard text was read on a government open-data page, e.g. <https://ivanovo.gosuslugi.ru/ofitsialno/statistika/otkrytye-dannye/>, 2026-12-22).
- Standard terms, summarised: reuse (including commercial), copying, publishing, distributing, modifying and combining are allowed free of charge, indefinitely, without territorial restriction; the user must use the data lawfully, not distort it, and **keep a link to the source**.
- No per-dataset licence field exists in the 18-field passports; the optional licence dataset is not currently served. Licence is **not** the blocker. The blocker is that the four target attributes are not in the open data.
- Required attribution for any use: link to the dataset passport and URL on `dom.gosuslugi.ru`; state modifications; do not present inferred values as registry facts.

### 2.5 Availability summary

| State | Result |
|---|---|
| Open data reachable | Yes — list.xml, JSON list, 8 datasets sampled (1 FIAS + 7 NSI), paging verified |
| Target attributes in open data | **0 / 4** |
| Attribute-rich registry reachable unauthenticated | No — interactive SPA; internal search JSON → 403 |
| Documented bulk export / API for registry | None found |
| Legal access to published open data | Yes, under standard terms + attribution |
| Useful for | manual spot checks via house cards; GUID reference (FIAS additions) |

**What would change the verdict:** an official data request / documented API access arranged with the operator (not attempted here); or a human-browser spot check of selected house cards for manual validation only. Do not scrape the SPA or solve its access controls.

## 3. Дом.МинЖКХ — dom.mingkh.ru

### 3.1 Identity, scope and indexed evidence

- Community initiative «МинЖКХ.ру — общественный проект „Дом.МинЖКХ.РУ“»: footer text (from indexed pages) «Сайт общественного инициативного проекта по раскрытию информации о состоянии жилого фонда в Российской Федерации»; footer credits `sprinthost`. It is **not** an official state registry; no operator/legal-entity details could be retrieved.
- Moscow landing page: <https://dom.mingkh.ru/moskva/>. Search-index snippet (not fetched live; the live page is challenge-gated): «Сервис Дом.МинЖКХ содержит информацию о 35 100 домах в Москве общей площадью 330 122 831 м2»; indexed columns `№ | Адрес | Год | Этажей | Площадь м2`.
- Indexed example card <https://dom.mingkh.ru/moskva/moskva/1084837>: «Анкета дома г. Москва, пр-кт Нахимовский, 73 … построен в 2017 году, 28-этажный …». HSE working-paper literature reports ~40 characteristics including «серия и тип постройки здания» and mentions a HouseScore API with a 100-request free tier — **not independently verified and not used**.
- **Measured from the sitemaps** (permitted, no house pages fetched): 22 child sitemaps, **967,145 URLs total**; **35,127** URLs contain `/moskva/`; **35,054** end in a numeric house id. This is consistent with the indexed «35 100 домов» claim; it is a URL count, not a field-completeness measurement.

### 3.2 Access, robots and terms

- Every content URL tried (`/moskva/`, a house card, `/about/`, `/contacts/`, `/terms/`, `/privacy/`, `/api/`, `/api`) returned **HTTP 200 with a 4,999-byte human-verification page titled «МинЖКХ.ру - хотим убедиться, что вы не робот»**. Response headers: `server: openresty`, `Set-Cookie: PHPSESSID=…`, `cache-control: no-store`.
- This is an anti-bot control. **It was not solved or bypassed; no page content was collected.**
- robots.txt (accessible): `User-agent: *`; blank Disallow; `Disallow: /search`; `Disallow: /ureviews`; Clean-param for `__cf_chl_*` tokens; `Host: dom.mingkh.ru`; `Sitemap: https://dom.mingkh.ru/sitemap.xml`. `robots.txt` and `sitemap.xml` are served normally.
- No terms, licence, API or bulk-export page could be read. **No explicit permission to reuse, redistribute or scrape was found**, and no accessible licence statement exists to rely on; default copyright must be assumed until the operator grants permission.

### 3.3 Verdict

**REJECTED for ingestion and automated collection.** Reasons: (1) no licence/permission evidence; (2) anti-bot human verification blocks content; (3) community project, not the official registry, with unclear update/provenance guarantees; (4) no documented bulk export. It may be used only as a human-visible lead for manual spot checks after permission, and never via bypass.

## 4. Field coverage matrix

| Target field | ГИС ЖКХ registry (79/пр) | ГИС ЖКХ open data | Дом.МинЖКХ |
|---|---|---|---|
| Construction year | mandated 3.1.4 «при наличии»; interactive only | absent | indexed list column «Год»; unverified live |
| Project series | mandated 3.1.7; interactive only | absent | reported (secondary literature); unverified live |
| Floors | mandated 3.1.8.1 (и подземных 3.1.8.2); interactive only | absent | indexed list column «Этажей»; unverified live |
| Wall material | mandated 3.2.3.1 «Тип наружных стен»; interactive only | absent | unknown |

**Usable machine-readable coverage of the four target fields: 0 / 4.**

## 5. Implications for the Moscow building profiles

- Do not add registry-derived year/series/floors/walls to building profiles from these sources in Phase 0A. Unknown values stay null; do not backfill them from unverified snippets.
- If a future official data route appears, the join keys to use are the stable `houseGUID` (ГИС ЖКХ) or FIAS GUID and exact normalised address (street, house, корпус, строение, литера, владение kept distinct) plus an independent spatial check. **Never join by proximity alone**; flag ambiguous candidates for review (D05/D06 own this work).
- The only identifiers obtainable from ГИС ЖКХ open data are the FIAS-additions rows (`houseGUID`, `fiasguid`, `aoguid`, `houseNum`, `buildNum`, `strucNum`, `oktmo`, postal code). They carry no coordinates and no target attributes, so they are at most an address/ID reference layer.
- For context only: the current local OSM export has 198,951 buildings (`data/processed/stats.json`); no matching or counts were produced by this task.

## 6. Blockers and next steps

1. **Blocker (ГИС ЖКХ):** no bulk machine-readable path to the four attributes. Next step if worth the effort: an official data/API request to the operator (or a documented registration route), not scraping. A small human-browser spot check of ГИС ЖКХ house cards could be a manual validation sample only, with URL and retrieval date recorded.
2. **Blocker (Дом.МинЖКХ):** anti-bot gate + no licence. Next step: no collection. Seek written permission from the operator if the data are ever needed; until then reference-only / rejected.
3. **D19 (licences):** confirm the attribution wording for ГИС ЖКХ open data and note the absence of a dataset-level licence field and of the `1-licenses` dataset.
4. Keep the established pipeline baseline unchanged; this evaluation adds no data rows and no code.

## 7. Reproduce

```bash
# ГИС ЖКХ metadata (public, no auth)
curl -sS -L -A 'Mozilla/5.0 (research)' https://dom.gosuslugi.ru/robots.txt
curl -sS -L -A 'Mozilla/5.0 (research)' https://dom.gosuslugi.ru/opendata/list.xml
curl -sS -L -A 'Mozilla/5.0 (research)' https://dom.gosuslugi.ru/opendataapi/passport/list
curl -sS -L -A 'Mozilla/5.0 (research)' https://dom.gosuslugi.ru/opendataapi/passport/7710474375-fiasnewhouses
curl -sS -L -A 'Mozilla/5.0 (research)' 'https://dom.gosuslugi.ru/opendataapi/fiasnewhouses/v1?limit=100&offset=0'
curl -sS -L -A 'Mozilla/5.0 (research)' https://dom.gosuslugi.ru/opendataapi/nsi-28/v1
# observed HTTP 403; a negative result, do not retry with bypasses:
curl -sS -L -A 'Mozilla/5.0 (research)' -H 'Content-Type: application/json' -X POST \
  'https://dom.gosuslugi.ru/homemanagement/api/rest/services/public/searchByAddress?pageIndex=0&elementsPerPage=2' --data '{}'

# Дом.МинЖКХ: robots + sitemaps count (URLs only); content URLs give the 4,999-byte human-verification page
curl -sS -L -A 'Mozilla/5.0 (research)' https://dom.mingkh.ru/robots.txt
curl -sS -L -A 'Mozilla/5.0 (research)' https://dom.mingkh.ru/moskva/
curl -sS -L -A 'Mozilla/5.0 (research)' https://dom.mingkh.ru/sitemap.xml
```

Full evidence (URLs, HTTP observations, exact counts, samples, licence notes, limitations) is in [data/enrichment/housing_sources.json](../../data/enrichment/housing_sources.json).
