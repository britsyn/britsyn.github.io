# ADDRESS_NORMALIZATION.md — D05: Moscow OSM address normalization

**Status:** complete (D05, Phase 0A data work; graphics frozen).  **Schema:**
`d05-address-norm-v1`.  **Owner files:** `tools/geo/enrich/address_norm.py`,
`tools/geo/enrich/test_address_norm.py`, `docs/data/ADDRESS_NORMALIZATION.md`.

| artifact | sha256 (frozen at hand-off) |
|---|---|
| `tools/geo/enrich/address_norm.py` | `9b78dfc8a6c7a1fecccc126001505466d51979292db1707a29b3a3170d462c0b` |
| `tools/geo/enrich/test_address_norm.py` | `63bed65a43670eb8eda7fbf9f158b5f4241eb7b74206705306850d81e7aa1dc6` |

Input: `data/raw/Moscow.osm.pbf`, 85,994,364 bytes, sha256
`518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9`
(the same extract D01–D03/D06 use).  Normalizer: Python 3.11 + pyosmium 4.4.0
(only for the scan; the normalizer itself is pure stdlib).

---

## 1. What this deliverable is (and what it is not)

A conservative, deterministic normalizer for the three OSM address fields:
`addr:housenumber`, `addr:street`, `addr:place`.  It splits a house number into
auditable components (base number + letter, корпус, строение, литера, владение,
and the rarer сооружение / флигель), canonicalises street and settlement names
without mixing their namespaces, and emits a `match_key` **only when the whole
address parsed unambiguously**.  Everything else keeps the raw text, whatever
was recognised, and explicit flags, with `match_key=None`.

It does **not** match addresses, choose candidate buildings, use coordinates or
proximity, read external registries, or write tiles.  Those are D06/D09/D18
duties.  This module is the canonical shared normalizer they should call instead
of re-implementing one (D06 currently uses its own `d06-norm-v1` prototype and
has a provisional cross-check against this module).

Design priority: a false join from a merged key is worse than an unresolved row.
Therefore no guess is made for ambiguous abbreviations (`пр` = проспект or
проезд), mixed values, unknown suffixes, or conflicting fields.

---

## 2. Evidence base: what the current PBF actually contains

Ad-hoc pyosmium scan of **all objects** (nodes, ways, relations) that carry an
`addr:*` key of interest (`osmium.filter.KeyFilter`), not only buildings.
Counts are raw tag occurrence counts on the current extract; no threshold,
no clipping, no building filter was applied.

| raw quantity | count |
|---|---:|
| objects with `addr:housenumber` | **137,027** (11,646 nodes · 113,944 ways · 11,437 relations) |
| objects with `addr:street` | 128,276 |
| objects with `addr:place` | 9,471 |
| `addr:housenumber` + `addr:street` | 127,049 |
| `addr:housenumber` + `addr:place` | 9,198 |
| `addr:housenumber` + both street and place | 26 |
| `addr:housenumber` without street or place | **806** |
| distinct `addr:housenumber` values | 19,000 |
| distinct `addr:street` values | 4,194 |
| distinct `addr:place` values | 607 |

For comparison, the D06 building-feature universe (199,889 building features,
`building:part` excluded, nodes excluded) has 123,279 features with
`addr:housenumber` (D06 `address_matching_sample.json`).  The two universes
differ (all OSM objects here vs building features there), so do not subtract them.

Other address keys present in the extract that this module does not use:
`addr:flats` 43,103, `addr:city` 42,585, `addr:postcode` 25,015, `addr:country`
19,800, `addr:floor` 4,506, `addr:region` 2,968, `addr:housenumber2` 582,
`addr:street2` 517, `addr:full` 344.  `addr:housenumber2`/`addr:street2`
secondary addresses are out of scope (D06 treats them as extra candidate keys).

`addr:city` occurs only 42,585 times and is not a safe key component (D06:
city-scoping would only split 1,008 of 3,476 ambiguous groups); it is not used.

---

## 3. Normalized form — field reference

`normalize_address(housenumber=None, street=None, place=None)` returns a
`NormalizedAddress`; call `.as_dict()` for JSON.  `normalize_record(tags)`
accepts an OSM tag mapping (`addr:*` keys) or a plain
`{"housenumber","street","place"}` mapping.  `normalize_housenumber(raw)`,
`normalize_street(raw)` and `normalize_place(raw)` return the component-level
dicts.  All fields below are always present in `as_dict()`.

| field | type | meaning |
|---|---|---|
| `schema` | str | `d05-address-norm-v1` |
| `raw` | object | exactly the three input strings (or null); never rewritten |
| `status` | str | `ok` \| `nonstandard` \| `multi` \| `missing_group` \| `empty` |
| `flags` | array | ordered, de-duplicated diagnostic flags (§5) |
| `namespace` | `"street"` \| `"place"` \| null | grouping namespace a match_key would use |
| `street_norm` | str \| null | canonical street, lowercase, type first: `улица тверская` |
| `street_key` | str \| null | grouping key; equals `street_norm`; null when unparsed/multi/ambiguous |
| `street_name_key` | str \| null | street name without the type: `тверская` (auxiliary, NOT unique) |
| `street_type` | str \| null | canonical type: `улица`, `проспект`, `шоссе`, `переулок`, … |
| `place_norm` | str \| null | canonical place string: `снт дружба`, `микрорайон 1-й` |
| `place_key` | str \| null | grouping key; equals `place_norm` |
| `place_name_key` | str \| null | place name without type: `дружба` |
| `place_type` | str \| null | `снт`, `деревня`, `микрорайон`, `коттеджный поселок`, … |
| `base_kind` | str \| null | `house` \| `ownership` (вл) \| `corpus_only` (к360) \| `structure_only` (с1) |
| `house_norm` | str \| null | base component only: `48а`, `вл4`, `к4`, `с1` |
| `housenumber_norm` | str \| null | full canonical house string: `48а к2 с1 литб` |
| `corpus` | str \| null | корпус value, lowercase: `2`, `а`, `13-14` |
| `structure` | str \| null | строение value: `1`, `11` |
| `letter` | str \| null | литера value: `а`, `б1`, `6в` |
| `extras` | array of [kind, value] | `[["сооружение","1"]]` / `[["флигель","8"]]` |
| `unparsed` | str \| null | the raw tail that was not understood (audit trail) |
| `multi_field` | str \| null | `housenumber` \| `street` \| `place` when status=multi |
| `multi_values` | array | the separate values; never merged into one key |
| `match_key` | str \| null | canonical join key — non-null **only** for `status == "ok"` |

Example `as_dict()` (node/2633339263 in the PBF):

```json
{
  "schema": "d05-address-norm-v1",
  "raw": {"housenumber": "4 к1", "street": "улица Маршала Бирюзова", "place": null},
  "status": "ok",
  "flags": [],
  "namespace": "street",
  "street_norm": "улица маршала бирюзова",
  "street_key": "улица маршала бирюзова",
  "street_name_key": "маршала бирюзова",
  "street_type": "улица",
  "place_norm": null, "place_key": null, "place_name_key": null, "place_type": null,
  "base_kind": "house",
  "house_norm": "4",
  "housenumber_norm": "4 к1",
  "corpus": "1", "structure": null, "letter": null,
  "extras": [], "unparsed": null, "multi_field": null, "multi_values": [],
  "match_key": "[\"street\",\"улица маршала бирюзова\",\"house\",\"4\",\"1\",null,null,[]]"
}
```

### Status semantics

| status | meaning | match_key |
|---|---|---|
| `ok` | house parsed completely; exactly one grouping namespace (street preferred); no blocking flag | **present** |
| `nonstandard` | has a house number but something did not parse, or no housenumber, or ambiguous street/place type | null |
| `multi` | housenumber (or street/place) lists several distinct values, e.g. `39; 41` | null |
| `missing_group` | valid house number but neither `addr:street` nor `addr:place` (flag `missing_street`) | null |
| `empty` | no address fields at all | null |

`both_street_place` (26 objects with a housenumber) **does not block** a key: the
street is the grouping namespace and the settlement/place is kept for audit.
D06 may still withhold auto-join for these rows by flag, which is its policy
choice; the current D06 provisional recount excludes them from auto-match.

### Canonical `match_key` — exact serialization

`match_key` is `json.dumps([...], ensure_ascii=False, separators=(",", ":"))` of
a fixed 8-slot array:

```
[namespace, group_key, base_kind, house_norm, corpus, structure, letter, extras]
```

* `namespace` — `"street"` or `"place"`; `group_key` — `street_key` or `place_key`.
* `base_kind` — `"house"`, `"ownership"`, `"corpus_only"`, `"structure_only"`.
* `house_norm` — `48а`, `вл1а`, `к4`, `с1`.
* `corpus` / `structure` / `letter` — lower-case strings or `null`.
* `extras` — `[]` or a list of `[kind, value]` pairs, canonically ordered
  (`сооружение` before `флигель`).

Because the tuple is fixed-width and JSON-escaped, equality of the string is
exact equality of the whole address.  Examples (real PBF rows, see §6):

```
["street","улица тверская","house","48а",null,null,null,[]]
["street","шоссе энтузиастов","ownership","вл1а",null,null,"6в",[]]
["place","22-й км киевского шоссе","house","4","а",null,null,[]]
["street","улица маршала бирюзова","house","4","1",null,null,[]]
["street","улица ельнинская","house","20","1",null,null,[]]
["street","переулок газетный","house","3-5",null,"1",null,[]]
```

`street_key`/`place_key` remain available for grouping without JSON parsing.
The pairing `(namespace, group_key)` is the group; the rest of the tuple is
the house identity, so a consumer may group by `match_key` directly.

### How to consume safely

1. Join only on `status == "ok"` and non-null `match_key` (they coincide).
2. Keep `raw`, `flags`, `unparsed` next to the key in the exported profile.
3. Treat `multi`/`nonstandard`/`missing_group` as unresolved — never assign
   a house from proximity to repair them.
4. `both_street_place` rows are matchable but should be reviewable; D06
   currently routes them to review rather than auto-join.
5. Two different `match_key`s are never candidates for the same address.
   Collisions between distinct real addresses remain possible by design
   (same street+house in different cities) — city scoping is not part of the key.

---

## 4. Normalization rules

### 4.1 Text cleanup (all fields)

Unicode NFC; typographic spaces → space; all dash variants (‑ – — − etc.) → `-`;
whitespace collapsed; the raw input is preserved untouched.  Keys are lower-case
and `ё → е`.  No transliteration, no stemming, no fuzzy matching, no spelling
"correction".

### 4.2 Housenumber grammar

Shape: `[дом|д] [вл] <base> [к<corpus>] [с<structure>] [лит<letter>] [соор<n>] [фл<n>]`.

* **Base**: one or more digit groups chained by `-` or `/`: `48`, `48А`, `2/10`,
  `17-23`, `2-4/44`, `30/1/2`, `11-13/1`.  A single trailing letter is the house
  letter (`48А` → `48а`).  Ranges and slashes are preserved verbatim — `2/10`
  is not split into two houses (it is both a corner number and a fraction;
  we never guess which).
* **корпус**: `к`, `к.`, `корп`, `корп.`, `корпус` + value; `4 к1 = 4к1 = 4 к. 1 =
  4 корпус 1 = 20корп1`→`20 к1`.  Value may be `2`, `а`, `1а`, `13-14`.
* **строение**: `с`, `с.`, `стр`, `стр.`, `строение` + value; `52стр11` → `52 с11`,
  `61, стр. 1` → `61 с1`, `4 строение 2` → `4 с2`.
* **литера**: `лит`, `лит.`, `литера` + 1–3 alnum chars: `65 литА` → `65 лита`,
  `1А литБ1` → `1а литб1`, `вл1Алит6В` → `вл1а лит6в`.
* **владение**: leading `вл`, `вл.`, `влад`, `владение` + number.  Ownership is
  its own `base_kind` and is written `вл1а` in the key — it is never equated to
  house `1а`.  `вл. 4` → `вл4`, `вл1 с1` → `вл1 с1`, `вл4 кА` → `вл4 ка`.
* **сооружение / флигель**: `соор`, `сооружение`, `фл`, `флигель` — kept in
  `extras`; e.g. `16 соор1`, `11 с10 фл8`.
* **corpus-only / structure-only**: a value with no house number, `к4` or `с1`,
  is accepted as `base_kind=corpus_only` / `structure_only` (the RU:Адреса wiki
  explicitly prescribes `к360` style for corpus-only addresses).
* **prefixes**: leading `д`/`дом`/`д.` is dropped and flagged
  `house_prefix_stripped`; it is not part of the canonical string.
* **Latin homoglyphs**: `a b c e h k m o p t x y` (both cases) in a housenumber
  map to `а в с е н к м о р т х у` and the row is flagged `latin_homoglyph`
  (`10 c1` → `10 с1`, `1A` → `1а`, `110B c1` → `110в с1`).  This is the same
  table as D06; the flag makes the transformation auditable.
* **spaced letter**: `48 А` is folded to `48а` with flag `letter_spaced`;
  after a suffix a bare letter is a литера (`48 к2 А` → `48 к2 лита`).
* **base-letter trap**: the base letter is not consumed when the letter starts
  a suffix keyword: `52стр11` is 52 + строение 11, not house 52с + `тр11`.
  `20корп1` is 20 + корпус 1.
* **comma**: a comma is a suffix separator only if the joined string parses as
  one house (`61, стр. 1`, `41, к. 1`, `95, корпус 1`; flag `comma_joined`).
  Otherwise comma-separated parts are a multi-value list (`20 с1,2,4,7` →
  `multi_values`; no key).
* **semicolon** always means a list: `39; 41` → `multi`, values `("39","41")`.
  Comma lists are canonicalised before storing: `2А; 2В; 2Д` → `("2а","2в","2д")`.
* **unknown tail** → `unparsed` + flag `unparsed_housenumber`, `ok=False`:
  `7 сБ/Н` keeps base `7` and `unparsed="сб/н"`; `71 к4Г-Д` keeps `71`, `к=4г`,
  `unparsed="-д"`; `вл1 помА3` keeps `вл1`, `unparsed="пома3"`; `лит1А` and
  `соор1` (no base) are `unrecognized_housenumber`.
* **б/н / без номера** → flag `no_number`, not a number, not a key.

Canonical spelling order is base → корпус → строение → литера → соор → фл; suffix
words are abbreviated (`к`, `с`, `лит`, `соор`, `фл`) with no space before the
value: `48а к2 с1 литб`, `вл1а лит6в`, `11 с10 фл8`.  That matches D06's
`houseNorm` style (lower-case).

### 4.3 Street canonicalisation

1. Fold text (lower-case, `ё→е`, punctuation `«»"'().,;:№` → spaces; non
   `[0-9a-zа-я-/ ]` dropped; whitespace collapsed).  Commas are **part of a
   Moscow street name** (`МКАД, 41-й километр`), not a multi-value separator;
   only `;` splits a street list.
2. If the first or last token is a known street-type abbreviation/full word,
   that token becomes the canonical type and is moved **in front**:
   `ул. Тверская`, `Тверская ул.`, `Тверская улица` → `улица тверская`.
   `Ленинский проспект` → `проспект ленинский`; `шоссе Энтузиастов` → `шоссе энтузиастов`; `Рязанский пр-т` → `проспект рязанский`.
   The type stays in the key: `улица мира` ≠ `проспект мира`.
3. Street types recognised: `улица` (ул), `проспект` (пр-т, пр-кт, пркт, просп),
   `переулок` (пер), `набережная` (наб), `бульвар` (б-р, бул, бульв),
   `шоссе` (ш), `площадь` (пл), `тупик` (туп), `аллея` (ал), `проезд` (пр-д,
   пр-езд), `микрорайон` (мкр, мкр-н), `квартал` (кв-л).
4. `пр` alone is ambiguous (проспект / проезд) and is not guessed: flag
   `street_type_ambiguous`, `street_key=None`, status nonstandard.  This affects
   1 street value in the current PBF (`1-й Боткинский пр`).
5. A street type that is not at an edge (e.g. `3-й проезд Марьиной Рощи`) is
   left in place: the key is the folded whole string.  This is deliberate —
   scanning for type words inside a name could corrupt names such as
   `улица Мичуринский Проспект, Олимпийская Деревня`.  Consequence: an unusual
   reordering of such a name would not collapse with its canonical form.
6. `street_name_key` (name only) is provided as an auxiliary loose key; it is
   not unique (`мира` exists for both улица and проспект) and must not be used
   alone for a join.

### 4.4 Place canonicalisation

Same fold; then leading/trailing settlement-type words are canonicalised and
moved in front.  Types: `посёлок` (пос), `деревня` (дер), `село`, `СНТ`, `ТСН`,
`ДНП`, `КП`, `ТЛПХ`, `микрорайон` (мкр), `квартал` (кв-л), `район` (р-н),
`город` (г), `поселение`, `территория` (тер), `станица`, `хутор`, `жилой комплекс` (жк),
and phrases `коттеджный посёлок`, `жилой комплекс`, `жилой район`, `военный городок`,
`садовое товарищество`, `дачный посёлок`, `садоводческое товарищество`.
Examples: `СНТ «Дружба»` → `снт дружба`; `Олимпийская деревня` ≡ `деревня Олимпийская` →
`деревня олимпийская`; `Коттеджный посёлок «Резиденция Рублёво»` → `коттеджный поселок резиденция рублево`;
`1-й микрорайон` → `микрорайон 1-й`; `ТЛПХ "Дроздово-2"` → `тлпх дроздово-2`.
Quotes are dropped; `ё→е`.

`addr:street` and `addr:place` are **never merged**.  A place-only address gets
`namespace="place"`; a street address `namespace="street"`.  When both exist,
street is the namespace and `both_street_place` is flagged.  Places such as
`22-й км Киевского шоссе` are left as-is (type not at an edge).  Ambiguous
single-letter place abbreviations (`с`, `п`) are not guessed: flag
`place_type_ambiguous`, no key (2 occurrences: `с. т. "Нива"`).

---

## 5. Flags

Flags are diagnostic, ordered and de-duplicated.  Only the following block a
key: `missing_housenumber`, `missing_street`, `unparsed_housenumber`,
`unrecognized_housenumber`, `duplicate_housenumber_suffix`,
`street_type_ambiguous`, `place_type_ambiguous`; `multi` gets status multi.
Other flags are informational (they stay on an `ok` row).

| flag | on | meaning |
|---|---|---|
| `empty` | address | all three inputs empty |
| `missing_housenumber` | address | street/place present, no house number (`nonstandard`) |
| `missing_street` | address | no street and no place (`missing_group`) |
| `both_street_place` | address | both fields set; street is the namespace |
| `multi_value` | address | at least one field is a list; status `multi` |
| `multi_housenumber` / `multi_street` / `multi_place` | field | that field lists several values |
| `no_number` | house | `б/н`, `без номера` … |
| `latin_homoglyph` | house | a Latin letter was mapped to Cyrillic |
| `comma_joined` | house | comma treated as suffix separator for one house |
| `house_prefix_stripped` | house | leading `д`/`дом` removed |
| `letter_spaced` | house | spaced house letter folded to the base |
| `unparsed_housenumber` | house | unknown tail kept in `unparsed`; not matchable |
| `unrecognized_housenumber` | house | no base could be recognised |
| `duplicate_housenumber_suffix` | house | same suffix kind appeared twice |
| `street_type_ambiguous` / `place_type_ambiguous` | name | ambiguous abbreviation (`пр`, `с`, `п`), not guessed |
| `empty_street_name` / `empty_place_name` | name | value became empty after folding |

---

## 6. Real PBF examples (ids are reproducible OSM object ids)

| OSM object | raw housenumber | raw street / place | status | housenumber_norm | street_norm / place_norm | flags |
|---|---|---|---|---|---|---|
| node/2633339263 | `4 к1` | `улица Маршала Бирюзова` | ok | `4 к1` | `улица маршала бирюзова` | — |
| node/4172545240 | `3-5 с1` | `Газетный переулок` | ok | `3-5 с1` | `переулок газетный` | — |
| node/9177040688 | `10 c1` | `Марксистская улица` | ok | `10 с1` | `улица марксистская` | latin_homoglyph |
| node/5584155241 | `52стр11` | `Космодамианская набережная` | ok | `52 с11` | `набережная космодамианская` | — |
| node/9195454938 | `61, стр. 1` | `Профсоюзная улица` | ok | `61 с1` | `улица профсоюзная` | comma_joined |
| node/8050316886 | `д.2 к.2` | `Рязанский проспект` | ok | `2 к2` | `проспект рязанский` | house_prefix_stripped |
| node/11027899115 | `д. 141к 12` | `Варшавское ш.` | ok | `141 к12` | `шоссе варшавское` | house_prefix_stripped |
| node/12254860104 | `41, к. 1` | `Ореховый пр-д` | ok | `41 к1` | `проезд ореховый` | comma_joined |
| node/13619570182 | `27 с2` | `ул. Бойцовая` | ok | `27 с2` | `улица бойцовая` | — |
| node/7696065520 | `4А с3` | `Рязанский пр-т` | ok | `4а с3` | `проспект рязанский` | — |
| node/9137355321 | `20корп1` | `Ельнинская улица` | ok | `20 к1` | `улица ельнинская` | — |
| node/8992894916 | `114 корп.3` | `Волжский бульвар` | ok | `114 к3` | `бульвар волжский` | — |
| node/9401865573 | `д1к1` | `улица Знаменские Садки` | ok | `1 к1` | `улица знаменские садки` | house_prefix_stripped |
| node/10098479024 | `вл. 4` | `улица Академика Янгеля` | ok | `вл4` | `улица академика янгеля` | — |
| node/11166935101 | `вл1Алит6В` | `шоссе Энтузиастов` | ok | `вл1а лит6в` | `шоссе энтузиастов` | — |
| node/11071203633 | `4, корпус А` | place `22-й км Киевского шоссе` | ok | `4 ка` | `22-й км киевского шоссе` | comma_joined |
| node/2984110946 | `вл4 кА` | place `22-й км Киевского шоссе` | ok | `вл4 ка` | `22-й км киевского шоссе` | — |
| node/13026597659 | `вл389 с3` | place `Сосенки` | ok | `вл389 с3` | `сосенки` | — |
| node/245868628 | `к4` | `микрорайон ИКЕА` | ok | `к4` | `микрорайон икеа` | — |
| node/4375444393 | `39; 41` | `улица Перерва` | multi | — | `улица перерва` | multi_housenumber, multi_value |
| node/4874565910 | `20 с1,2,4,7` | `улица Красная Сосна` | multi | — | `улица красная сосна` | multi_housenumber, multi_value |
| way/386798957 | `7 с1` | `3-й проезд Марьиной Рощи` + place `посёлок Дома отдыха "Озёра"` | ok | `7 с1` | `3-й проезд марьиной рощи` | both_street_place |

Selected match keys for the rows above:

```
node/2633339263 -> ["street","улица маршала бирюзова","house","4","1",null,null,[]]
node/11166935101 -> ["street","шоссе энтузиастов","ownership","вл1а",null,null,"6в",[]]
node/11071203633 -> ["place","22-й км киевского шоссе","house","4","а",null,null,[]]
node/245868628 -> ["street","микрорайон икеа","corpus_only","к4","4",null,null,[]]
node/13026597659 -> ["place","сосенки","ownership","вл389",null,"3",null,[]]
```

House-only values from the same extract (street pairing not recorded here):
`65 литА`→`65 лита` (letter `а`), `1А литБ1`→`1а литб1` (letter `б1`),
`48А литБ`→`48а литб`, `16 соор1`→`16 соор1`, `11 с10 фл8`→`11 с10 фл8`,
`вл9Г с1`→`вл9г с1`, `вл15А с11`→`вл15а с11`, `26 к13-14`→`26 к13-14`,
`с1`→`с1` (structure_only), `к. 360`→`к360`.

---

## 7. Controlled collapse: real variants that intentionally become one key

House values (raw value → canonical, occurrence count in PBF):

| canonical | raw variants (count) |
|---|---|
| `1а` | `1А` 416, `1A` 9, `1а` 3 |
| `4 к1` | `4 к1` 365, `4к1` 5 |
| `3 с1` | `3 с1` 351, `3 c1` 7, `3 C1` 1, `3c1` 1 |
| `3 с2` | `3 с2` 323, `3c2` 2, `3с2` 2, `3 c2` 9, `д 3, стр. 2` 1 |
| `4 с2` | `4 с2` 310, `4 стр. 2` 1, `4 c2` 10, `4с2` 4 |
| `7 к1` | `7 к1` 305, `7, к 1` 1, `7к1` 5, `7 корпус 1` 1, `7 к.1` 1 |
| `3 к1` | `3 к1` 307, `3, к1` 1, `3 к.1` 3, `3к1` 2 |
| `5 к1` | `5 к1` 332, `5 k1` 1, `5, корпус 1` 1 |

Streets (canonical type-first key ← raw variants):

| canonical street_key | raw variants (count) |
|---|---|
| `улица планерная` | `Планерная улица` 138, `улица Планерная` 6 |
| `проспект ленинский` | `Ленинский проспект` 822, ZWSP-prefixed 1, double-space 1 |
| `шоссе каширское` | `Каширское шоссе` 587, `шоссе Каширское` 1 |
| `шоссе энтузиастов` | `шоссе Энтузиастов` 513, `Шоссе Энтузиастов` 27 |
| `проспект рязанский` | `Рязанский проспект` 411, `Рязанский пр-т` 2 |
| `шоссе варшавское` | `Варшавское шоссе` 813, `Варшавское ш.` 1 |
| `улица 2-я пугачевская` | `2-я Пугачёвская улица` 40, `2-я Пугачевская улица` 1 |
| `улица озерная` | `Озёрная улица` 149, `Озерная улица` … |
| `микрорайон 1-й` (place) | `1-й микрорайон` 91, ZWSP-prefixed 1 |
| `снт дружба` (place) | `СНТ «Дружба»` 390, `СНТ Дружба` 9 |
| `снт выбор` (place) | `СНТ «Выбор»` 125, `СНТ "Выбор"` 4, `СНТ Выбор` 2, `СНТ ''Выбор''` 1 |
| `коттеджный поселок резиденция рублево` (place) | `Коттеджный посёлок «Резиденция Рублёво»` 133, straight-quote variant 4 |

Volumes: house values collapsed from 18,549 `ok` unique values to 17,378
distinct `housenumber_norm` (967 groups merging 2,138 raw values); streets from
4,190 ok values to 4,015 street keys (167 groups, 346 raw values, 18,993
occurrences); places from 605 ok values to 530 place keys (64 groups).

---

## 8. Coverage and residual non-standard rows

Value-level results over the 19,000 / 4,194 / 607 distinct raw values, weighted
by the number of PBF objects that use them:

| field | unique values | unique ok | unique nonstandard | unique multi | occurrences | occ. ok | occ. nonstandard | occ. multi |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `addr:housenumber` | 19,000 | 18,549 (97.63%) | 441 (2.32%) | 10 (0.05%) | 137,027 | 136,554 (99.65%) | 463 (0.34%) | 10 (0.01%) |
| `addr:street` | 4,194 | 4,190 (99.90%) | 1 (0.02%) | 3 (0.07%) | 128,276 | 128,272 (99.997%) | 1 (0.0008%) | 3 (0.002%) |
| `addr:place` | 607 | 605 (99.67%) | 1 (0.16%) | 1 (0.16%) | 9,471 | 9,468 (99.97%) | 2 (0.02%) | 1 (0.01%) |

Suffix components among the 136,554 `ok` housenumber occurrences (overlapping,
not additive): корпус 31,845 (5,397 distinct values), строение 46,555 (11,634),
литера 30 (30), владение 1,284 (668), сооружение/флигель 79 (73), corpus-only
147 (65), structure-only 189 (88).  Latin-homoglyph mapping was applied to 1,346
occurrences (821 values).  806 housenumber objects have neither street nor place
and are `missing_group`; 26 have both.  `comma_joined` 39, `letter_spaced` 29,
`house_prefix_stripped` 15, duplicate suffix 1.

**D06 provisional cross-check** (same 199,889 building features, D05 module,
D06 `ADDRESS_MATCHING.md` §2 — labelled provisional there until D06 re-runs after
freeze): status ok 122,214 (113,418 street namespace, 8,796 place),
missing_group 659, nonstandard 399, multi 7; 7 keys are excluded from D06
auto-match because both street and place are set (21 features) and multi (7).
D06 will re-run its probe with the frozen module; the value-level counts above
are independent of that re-run.

Residual failure classes (housenumber occurrences): `unparsed_housenumber` 422,
`unrecognized_housenumber` 41, `multi_housenumber` 10.  Largest recurring
patterns and the deliberate decision:

| pattern | occurrences (approx.) | example | decision |
|---|---:|---|---|
| structure value contains `Б/Н` (`сБ/Н`) | ~150 | `7 сБ/Н`, `12 сБ/Н` | unparsed tail; no guess — value is a range/list in structure field |
| dash-letter corpus end | 5 | `71 к4Г-Д` | unparsed `-д`; keep `71 к4г` |
| corpus range with letter | several | `28 к1-Б`, `60 к41-А` | unparsed |
| no base, letter/сооружение only | 2 + 2 | `лит1А`, `соор1` | unrecognized; needs a different base_kind if ever repeated |
| `ст` abbreviation | 2 | `7A ст1` | unparsed (`ст` could be станция/строение) |
| prefix-like numbers in base | 2 | `1.3` | unparsed tail `3` |
| leading Latin / letters | 62 | `D16`, `Z 15/9` | unrecognized |
| premises / blocks / offices | ~30 | `3 пом4`, `9 оф108`, `2 бл19` | unparsed; not a building address |
| double-slash legacy forms with non-numeric tail | ~ | `48/II` | unparsed; Roman numeral not parsed |
| multi addresses | 10 | `39; 41`, `20 с1,2,4,7` | status multi, no key |

Unparsed values stay fully auditable: `base`, `corpus`, `structure`, `unparsed`
and `flags` are kept even when `ok=False`.

---

## 9. Explicit limitations / decisions for the gate

1. **No fuzzy matching and no coordinate evidence.**  Exact normalized equality
   only; proximity must never author a join (MASTER_GOAL §6.B.1).
2. **No city scoping.**  The extract includes outer settlements (Химки, Балашиха,
   Мытищи…).  `addr:city` is missing for most features; identical street+house
   in different towns can share a `match_key`.  This is why D06 sees 3,476
   ambiguous keys (2,832 of them "city missing or partial"); D05 does not
   silently add city to the key because city is incomplete.
3. **Street types in the middle of a name are not moved** (`3-й проезд Марьиной
   Рощи` stays verbatim).  This is conservative; it may leave a rare reordered
   variant unmerged.
4. **No transliteration** of Latin-script street names; only house-number
   homoglyphs are mapped (flagged).  Six street values contain Latin letters;
   they remain distinct (one has a Latin `C` inside Ивана Cусанина — not folded).
5. **Complex legends**: `48/II`, `71 к4Г-Д`, `7 сБ/Н`, premises (`пом`, `оф`),
   block numbers (`бл`), `ст` abbreviations, and letter-only suffix building
   addresses remain nonstandard rather than guessed.
6. **СНТ/посёлки / микрорайоны** are canonicalised as place type+name; place
   types are not a closed vocabulary (unknown words just stay in the name).
7. **No `addr:housenumber2` / `addr:street2` / entrance addresses.**  Only the
   three primary fields; D06 handles secondary addresses separately.
8. **No changes to existing pipeline, tiles, renderer or other agents' files.**
   These three files are the whole deliverable; data outputs are D06/D18/D20.
9. `street_name_key`/`place_name_key` are auxiliary, non-unique.
10. **`0`** is accepted by the grammar as a house number (no such value occurs in
    the current extract); the wiki flags `addr:housenumber=0` as a possible
    mistake, so a consumer may discount it; no special flag was added.

---

## 10. Reproduce

```bash
# 37 unit tests (grammar, real PBF examples, match_key injectivity, CLI)
.venv/bin/python tools/geo/enrich/test_address_norm.py -v

# one-shot normalizer CLI (JSON lines in -> JSON lines out)
printf '%s\n' '{"addr:housenumber":"48А","addr:street":"ул. Тверская"}' \
  | .venv/bin/python tools/geo/enrich/address_norm.py --jsonl
```

Pipeline use:

```python
import sys; sys.path.insert(0, "tools/geo/enrich")
from address_norm import normalize_record
r = normalize_record(tags)          # or normalize_address(hn, street, place)
if r.status == "ok":
    key = r.match_key               # canonical, stable join key
    d = r.as_dict()                 # raw + components + flags for the export
```

Scan counts in §2/§8 were produced with pyosmium 4.4.0, `osmium.apply` +
`SimpleHandler` + `osmium.filter.KeyFilter` over these addr keys:
`addr:housenumber, addr:street, addr:place, addr:city, addr:postcode,
addr:housenumber2, addr:street2, addr:unit, addr:flats, addr:short_name,
addr:conscriptionnumber, addr:streetnumber`; then the house/street/place value
counters were passed through `normalize_housenumber` / `normalize_street` /
`normalize_place` and summed by occurrence.  A minimal re-count skeleton:

```python
import collections, osmium
from osmium.filter import KeyFilter
KEYS = ("addr:housenumber","addr:street","addr:place","addr:city","addr:postcode",
        "addr:housenumber2","addr:street2","addr:unit","addr:flats","addr:short_name",
        "addr:conscriptionnumber","addr:streetnumber")
hn = collections.Counter()
class H(osmium.SimpleHandler):
    def way(self, o): self.take(o)
    def node(self, o): self.take(o)
    def relation(self, o): self.take(o)
    def take(self, o):
        t = dict(o.tags)
        if "addr:housenumber" in t: hn[t["addr:housenumber"]] += 1
osmium.apply("data/raw/Moscow.osm.pbf", H(), KeyFilter(*KEYS))
# hn -> {value: occurrences}; run normalize_housenumber(value) per key,
# sum occurrences per status; same for addr:street / addr:place counters.
```

(The full ad-hoc scan also counted the type split n/w/r and street/place
combinations listed in §2; the delivered module and unit tests are the durable,
reproducible part.  A scan takes ~7 minutes on this machine.)

---

### Sources (network evidence used for the grammar)

* OSM Wiki, RU:Адреса (redirect from RU:Key:addr:housenumber) — "48А к2 с1 соор3
  фл1" format, `вл48А`, `литБ`, `2/10`, `17-23`, corpus-only `к360` in
  Zelenograd: https://wiki.openstreetmap.org/wiki/RU:Адреса
* OSM Wiki, Key:addr:housenumber — letters/dashes allowed, comma-separated
  multiple numbers, `addr:street` or `addr:place` required:
  https://wiki.openstreetmap.org/wiki/Key:addr:housenumber
* OSM Wiki, Key:addr:place — settlement grouping name, not a street:
  https://wiki.openstreetmap.org/wiki/Key:addr:place
* OSM Wiki, Key:addr:street — street name should match the road; corner cases:
  https://wiki.openstreetmap.org/wiki/Key:addr:street
* Local evidence: `data/raw/Moscow.osm.pbf` scan (§2), D06
  `docs/data/ADDRESS_MATCHING.md` / `data/enrichment/address_matching_sample.json`
  (building-feature counts, provisional D05 cross-check), D01–D03 audits.
