# SEAM AUDIT V2 — road endpoint mismatches, causes and deterministic fix spec

**Phase:** 0A (data first; renderer/graphics frozen) · **Task:** `task-26` · **Agent:** `seam-audit-v2`
**Date:** 2026-12-22 (Europe/Moscow) · **Status:** COMPLETE — read-only audit
**Deliverables:** this file + [`data/enrichment/seam_audit.json`](../../data/enrichment/seam_audit.json) (sha256 `5baeb77d0276a92868d7370f959c3efaab23c7119b33dcac4ff885b1e49b3240`)
**Source changes:** none. Only the two files listed above were written. No renderer, tile, pipeline or doc outside the assigned scope was touched.

---

## 1. TL;DR

- The QA-076 figure **reproduces exactly** from the current tiles: **451 / 47,766** cross-seam endpoint pairs have direction dot > −0.97 (241 E–W, 210 S–N). QA-045's severity numbers also reproduce exactly: **333** pairs with edge gap >1 m, **90** >3 m, mean **2.13 m**, max **18.50 m**.
- It is **not one phenomenon**. ~68% (307/451) have OSM-way evidence of a **same-way continuation** (189 uncontested single-way + 118 where a way aligns with both tangents at a point also touched by another way). **144/451 (31.9%) are boundary-junction coincidences** — two different ways meet at the boundary and the coordinate-pairing rule mislabels them. The worst four cases (incl. 18.50 m ул. Реутовская) are junctions, not same-way seams.
- Dominant mechanism = **clipping rounding / one-sided end normal**: 359/451 (79.6%) have a clipped terminal segment <1 m, 262/451 (58.1%) <0.2 m. A <0.2 m stub mismatches at **49.6%** vs **0.21%** for ≥1 m stubs (235×). `local_line` rounds to 0.1 m and `clip_by_rect` leaves 0.1–0.2 m residual segments; `addRoadRibbon` takes the endpoint normal from that last segment only.
- **Order**: 12 pairs have dot > 0 (same half-plane) — 10 are junctions, 2 are single-way V-returns. No evidence of a fixable record-reversal; these must never be miter-joined.
- **Gaps**: matched endpoints are coordinate-exact (max gap 0.0 m); no missing-neighbour plane gap. Separately, 35 internal-boundary endpoints have no exact-key partner (21 within 0.5 m — rounding near-misses), 52 unpaired endpoints are at the outer map edge (expected).
- **Fix (proposed, not implemented):** add additive `road.wid` (OSM way id) + a deterministic `seam_joins` table; for same-way pairs compute one shared join normal on the joined polyline `q_b → e → q_a` using the **existing** interior-vertex formula. Simulation: 189/189 uncontested continuation pairs close to **0.0 m** (mean before 1.68 m, max 9.64 m); `multi_with_same_way` 117/118 close to 0 (one unequal-width pair leaves 2.13 m). Interior vertices, widths, colours, lifts, centrelines and all non-joined pairs stay unchanged.

---

## 2. Provenance and reproduction

| item | value |
|---|---|
| tiles | `public/world/tiles/*.json`, 1,404 files, schema v1 |
| tile-set digest | sha256 over sorted `(filename, sha256(file))` = `bd81eb87bc11a50da1d59bc073528e364fd6a37039a1562f73af711075279f79` |
| dist parity | `dist/world/tiles` byte-identical to `public/world/tiles` (same 1,404-file digest) |
| manifest | `public/world/manifest.json` `generated: 2026-12-22T11:59:41Z` |
| raw data (way check) | `data/raw/Moscow.osm.pbf` (86 MB); 431,945 eligible highway ways scanned (tunnel excluded, class filter = `tools/geo/roads.py`) |
| code read | `src/world/tileGeometry.ts:106–138` (`addRoadRibbon`), `tools/geo/tiles.py:151–166` (`local_line`, decimetre rounding), `tools/geo/build_world.py:346–376` (`clip_by_rect` per tile) |
| prior evidence | `docs/agent-reports/076-streaming-audit.md` (451/47,766), `docs/agent-reports/045-road-geometry-and-asphalt.md` (severity, edge-gap metric) |
| machine-readable | `data/enrichment/seam_audit.json` — all counts, worst cases with lat/lon, way ids, fix spec, simulation |

### 2.1 Definitions (exact, reproducible)

- **Endpoint** = first or last vertex of a road record `p`; 958,922 endpoints over 479,461 road records.
- **Boundary endpoint** = endpoint with local `x` or `z` in {0, 1024} (1e-6); 95,512 of them. Global coord = `(tx*1024 + x, tz*1024 + z)`.
- **Pair** = two boundary endpoints in 4-adjacent tiles (`|Δtx|+|Δtz| == 1`) whose global coords round to the same 0.01 m key. This is the QA-076 rule; it yields **47,766** pairs (47,598 size-2 groups + 168 cross-pairs at 69 multi-way points).
- **Inward tangent** `t` = unit vector endpoint → adjacent inside-tile vertex (`p[1]` for first, `p[-2]` for last) — same segment `addRoadRibbon` uses for the end normal. **dot** = `tA·tB`; straight continuation ≈ −1. **Mismatch** = dot > −0.97. **angle** = acos(−dot), 0 = straight, 90 = right angle.
- **edge gap (QA-045 metric)** = with each tile's own one-sided normal `n=(t.z, −t.x)` and half-width `w/2`: `gapSum = min(|aL−bL|+|aR−bR|, |aL−bR|+|aR−bL|)`. Reproduces QA-045's 333 / 90 / 2.13 / 18.50 exactly. `gapMax` (larger of the two edge joins) is also in the JSON (`mean 1.07`, `max 9.25`, 163 >1 m).
- **stub** = `min(len(A's terminal segment), len(B's terminal segment))`.
- **OSM way attribution** (approximate — tile records have no way id): eligible way = highway class kept by `roads.py`, non-tunnel, geometry within **0.75 m** of the boundary point (PBF scan). Then: `same_way` = exactly one such way and ≥1 tangent aligns with its local direction (|dot|>0.9); `multi_with_same_way` = ≥2 ways but one aligns with **both** tangents; `junction` = no way aligns with both. `wayClass` in the JSON carries this per case.

### 2.2 Reproduction (tile-only, no PBF needed)

```python
import json, glob, math, collections, itertools
S=1024; T='public/world/tiles'
EP=[]
for f in glob.glob(T+'/*.json'):
    d=json.load(open(f)); tx,tz=d['tx'],d['tz']
    for ri,r in enumerate(d['roads']):
        p=r['p']
        for k in (0,1):
            x,z = p[0] if k==0 else p[-1]
            if x<1e-6 or x>S-1e-6 or z<1e-6 or z>S-1e-6:
                q = p[1] if k==0 else p[-2]
                dx,dz = q[0]-x, q[1]-z; L=math.hypot(dx,dz)
                EP.append(dict(tx=tx,tz=tz,ri=ri,k=k,x=x,z=z,gx=round(tx*S+x,2),gz=round(tz*S+z,2),c=r['c'],w=r.get('w',0),n=r.get('n',''),L=L,ux=dx/L,uz=dz/L))
G=collections.defaultdict(list)
for e in EP: G[(e['gx'],e['gz'])].append(e)
pairs=[(a,b) for v in G.values() for a,b in itertools.combinations(v,2) if abs(a['tx']-b['tx'])+abs(a['tz']-b['tz'])==1]
mism=[(a,b) for a,b in pairs if a['ux']*b['ux']+a['uz']*b['uz'] > -0.97]
print(len(EP), len(pairs), len(mism))           # 95512 47766 451
print(sum(a['L']<1 or b['L']<1 for a,b in mism)) # 359 short-stub pairs
print(sum(a['c']==b['c'] and a.get('n') and a.get('n')==b.get('n') for a,b in mism))  # 36 same name+class
```

For edge gap, compute `aL/aR` globally with `n=(uz,−ux)`, `h=w/2`, take the min of the two pairings. A PBF way scan (osmium, 0.75 m tolerance) and the way-alignment classifier are described in §5 and in the JSON `definitions.osmWayClass`; the JSON stores the way ids for all 451 cases.

### 2.3 Prior-figure reconciliation (current tiles)

| metric | QA-076/045 reported | this audit |
|---|---:|---:|
| cross-seam endpoint pairs | 47,766 | **47,766** |
| mismatches (dot > −0.97) | 451 | **451** (241 E–W + 210 S–N) |
| short-stub <1 m | 359 | **359** |
| same name+class | 36 | **36** |
| dot > 0 | 12 | **12** |
| edge gap >1 m / >3 m | 333 / 90 | **333 / 90** |
| edge gap mean / max | 2.13 m / 18.5 m | **2.132 m / 18.498 m** |
| unequal widths | 20 | **20** |

**Verdict: the 451/47,766 baseline is real and unchanged on the current tile set; no regression or drift since the QA reports.**

---

## 3. What the 451 are (tile-only facts)

| slice | count | share |
|---|---:|---:|
| mismatch / all pairs | 451 / 47,766 | 0.944% |
| E–W boundary / S–N boundary | 241 / 210 | 53.4% / 46.6% |
| dot > 0 (same half-plane) | 12 | 2.7% |
| dot range | −0.9698 … 0.7482 (p10 −0.963, median −0.896) | |
| angle ≤30° / 30–45° / 45–60° / >60° | 265 / 100 / 21 / 65 (186 >30°, 86 >45°, 65 >60°); median 26.4°, p90 75.3°, max 138.4° | |
| min stub <0.2 m / 0.2–0.5 / 0.5–1 / ≥1 m | **262 / 91 / 6 / 92** | 58.1% / 20.2% / 1.3% / 20.4% |
| same name & class / same class / same width | 36 / 433 / 431 | 8.0% / 96.0% / 95.6% |
| edge gap sum >0.5 / >1 / >2 / >3 / >5 / >10 m | 448 / 333 / 163 / 90 / 32 / 4 | max 18.50 m |
| mean / median / p90 edge gap sum | **2.132 / 1.484 / 4.014 m** | |

### 3.1 Mismatch rate by clipped-stub length — the smoking gun

| min terminal segment | all pairs | mismatches | rate |
|---|---:|---:|---:|
| <0.2 m | 528 | 262 | **49.6%** |
| 0.2–0.5 m | 1,357 | 91 | 6.7% |
| 0.5–1 m | 2,214 | 6 | 0.27% |
| 1–2 m | 3,986 | 9 | 0.23% |
| 2–5 m | 9,209 | 22 | 0.24% |
| 5–10 m | 9,658 | 30 | 0.31% |
| 10–20 m | 9,804 | 18 | 0.18% |
| ≥20 m | 11,010 | 13 | 0.12% |

The mismatch rate is ~235× higher for <0.2 m stubs than for ≥1 m. This is the signature of a normal computed from a sub-decimetre last segment whose direction is quantised by the 0.1 m tile coordinate grid, not of a missing or mis-ordered road.

---

## 4. Causes (mutually exclusive primary buckets)

### 4.1 Clipping-rounding / stub-quantised endpoint normal — **359 / 451 (79.6%)**

- Mechanism confirmed in code: `local_line` (`tools/geo/tiles.py:159–162`) rounds world coords to 0.1 m decimetres and drops consecutive duplicates; `clip_by_rect` (`build_world.py:356–361`) cuts a long segment at the tile edge, often leaving a terminal segment of 0.1–0.2 m. `addRoadRibbon` (`tileGeometry.ts:113–119`) computes the first/last vertex normal from the single terminal segment only (the miter block runs only for `i>0 && i<n−1`). A 0.1 m stub quantised to one decimetre cell can point up to ~90° away from the road's true direction => dot outlier at the seam.
- 158 of the 359 have uncontested same-way evidence; 114 are <0.2 m. This is the cohort the fix targets.
- **Not** a missing continuation: all 451 points have at least one eligible OSM way within 0.75 m; the clipped geometry is present in both tiles with identical boundary coordinates (max dcoord 0.0 m).

### 4.2 Boundary bend of the same way — long terminal segments — **31 / 451**

- Both terminal segments ≥1 m, single OSM way and it aligns with a tangent (`same_way`). The polyline genuinely turns at the boundary (median angle 23°, e.g. МКАД / long avenue bends). The single-ended normal diverges on the two sides although the centreline is continuous.
- These are true seams to join: closing them = computing the boundary vertex like an interior vertex of the joined polyline.

### 4.3 Boundary-junction coincidence — **144 / 451 (31.9%)**

- No OSM way aligns with both tangents; at least 2 ways are within 0.75 m (262 points overall have ≥2 ways). Two different roads meet the boundary at the same point; the coordinate pairing is not a road continuation.
- Holds **10/12 dot>0** cases and **57/92 long-long** cases. Worst gaps are here: ул. Реутовская (85.7°, 18.50 m) is a 3-way junction (2× Реутовская ways + ул. Дорофеева); Большой vs Малый Харитоньевский (87.7°) are two different streets; Волоколамское шоссе vs улица Свободы (83.3°).
- These should be fixed by a junction-cap / roundabout task, **not** by a shared miter — rotating a road end to the other road's bisector would be wrong. Also note interior junctions have the same one-sided-normal behaviour; this is not seam-specific.

### 4.4 Order (same-direction pairs) — **12 / 451**

- dot > 0 => inward tangents in the same half-plane (angle 90.1°–138.4°). **10 are junction points** (e.g. (−1,−5)/(0,−5) dot 0.748, 138.4°); **2 are single-way V-returns** — (0,−4)/(0,−3) dot 0.008 and (−8,−7)/(−8,−6) dot 0.001, both ≈90°.
- No evidence of a record point-order reversal fixable by flipping a record: none of the 12 is a reversed copy (no dot ≈ +1 pair, no matching name+class pair). They are sharp corners / junctions; miter maths is undefined there (miter factor would cap at 0.35). **Exclude from joins.**

### 4.5 Gaps — **0 among the 451; 35 candidate internal unpaired endpoints**

- All 47,766 matched pairs are coordinate-exact: max `|gA−gB|` = 0.0 m at both global x and z (0.1 m grid values). No plane gap or missing endpoint in the 451.
- 87 boundary endpoints have no exact-key partner at all: **52 on the outer map extent** (expected road ends), **35 on internal seams**. Of the 35, nearest endpoint in the 4-adjacent tile: **21 ≤0.5 m** (decimetre rounding near-miss, e.g. 0.1–0.4 m), 1 in 1–5 m, 13 >5 m. These are candidate gaps/rounding misses, not counted in the 451; they need a way-aware pass. Full list (top 20 + buckets) in JSON `unpaired`.

---

## 5. OSM-way evidence (independent check against the raw PBF)

Method: scan all 431,945 eligible highway ways (highway class in `roads.py` map, tunnel excluded) with osmium; for each of the 451 mismatch points find ways whose geometry is within **0.75 m**; align each way's local segment direction with each inward tangent (|dot|>0.9). No tile record was modified.

| attribution | n | share | dot>0 | stub<0.2 | stub<1 | long≥1 | gapSum>1 | gapSum>3 | mean gap | median angle |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `same_way` (1 way, aligns) | 189 | 41.9% | 2 | 114 | 158 | 31 | 124 | 22 | 1.68 m | 23.2° |
| `multi_with_same_way` (a way aligns both tangents) | 118 | 26.2% | 0 | 66 | 114 | 4 | 66 | 5 | 1.32 m | 17.7° |
| `junction` (no way aligns both) | 144 | 31.9% | 10 | 82 | 87 | 57 | 143 | 63 | 3.39 m | 43.7° |

- **Same-way continuation evidence: 307/451 (68.1%)** = 189 uncontested + 118 (a way aligns with both tangents, another way also touches the point). **Junction: 144 (31.9%)**.
- Points with exactly one eligible way within 0.75 m: **189**; with ≥2: **262**; with none: **0**. So every flagged point has an OSM source and there is no orphan/missing continuation among them.
- Caveats: tile records carry **no OSM way id**, so attribution is inferred (0.75 m radius, tangent alignment). At 0.1 m stubs one tangent is quantised, so a same-way continuation with a bad stub can be pushed into `junction`; the 307 is a lower-bound-ish estimate, 189 is the conservative one. This is why the fix requires adding `road.wid` (below), not heuristics.

---

## 6. Worst cases (by edge-gap sum; full data incl. all way ids in JSON `worstCases`)

| # | gapSum m | angle° | tile A ↔ tile B | local A / local B | world (x,z) | lat, lon | w | class | name A ↔ name B | stub A / B | ways | class |
|---:|---:|---:|---|---|---|---|---:|---:|---|---:|---:|---|
| 1 | **18.50** | 85.7 | 14,−3 ↔ 13,−3 | (0,19) / (1024,19) | 14336, −3053 | 55.783256, 37.846413 | 13.6 | 5 | ул. Реутовская ↔ ул. Реутовская | 18.0 / 19.96 | 3 | junction |
| 2 | 16.84 | 76.5 | 14,−3 ↔ 13,−3 | (0,19) / (1024,19) | 14336, −3053 | 55.783256, 37.846413 | 13.6 | 5 | ул. Реутовская ↔ ул. Дорофеева | 18.0 / 0.1 | 3 | junction |
| 3 | 10.80 | 37.1 | −13,6 ↔ −14,6 | (0,286.4) / (1024,286.4) | −13312, 6430.4 | 55.697970, 37.404553 | 17.0 | 1 | МКАД, 52-й км ↔ МКАД, 52-й км | 81.82 / 0.1 | 2 | junction |
| 4 | 10.52 | 71.6 | −16,−5 ↔ −16,−4 | (144.1,1024) / (144.1,0) | −16239.9, −4096 | 55.792636, 37.357760 | 9.0 | 4 | — ↔ ул. Василия Ботылёва | 0.1 / 30.04 | 3 | junction |
| 5 | 9.64 | 32.9 | −18,4 ↔ −18,3 | (29.6,0) / (29.6,1024) | −18402.4, 4096 | 55.718964, 37.323200 | 17.0 | 1 | Северный обход Одинцова ↔ то же | 54.45 / 0.1 | 1 | **same_way** |
| 6 | 9.19 | 89.9 | 9,17 ↔ 9,18 | (355.9,1024) / (355.9,0) | 9571.9, 18432 | 55.590037, 37.770275 | 6.5 | 5 | — ↔ Сиреневая улица | 38.53 / 351.66 | 2 | junction |
| 7 | 8.81 | 37.8 | 5,1 ↔ 6,1 | (1024,896.5) / (0,896.5) | 6144, 1920.5 | 55.738529, 37.715491 | 13.6 | 5 | 5-я Кабельная улица ↔ то же | 0.14 / 14.31 | 2 | junction |
| 8 | 8.55 | 56.7 | −12,−10 ↔ −13,−10 | (0,370.3) / (1024,370.3) | −12288, −9869.7 | 55.844560, 37.420918 | 9.0 | 4 | — ↔ — | 0.1 / 8.38 | 1 | **same_way** |
| 9 | 8.14 | 27.7 | 4,19 ↔ 3,19 | (0,767.6) / (1024,767.6) | 4096, 20223.6 | 55.573925, 37.682761 | 17.0 | 1 | МКАД, 28-й км ↔ то же | 0.1 / 40.66 | 2 | junction |
| 10 | 7.48 | 87.7 | 1,−1 ↔ 1,−2 | (769.7,0) / (769.7,1024) | 1793.7, −1024 | 55.765009, 37.645966 | 6.8 | 5 | Большой Харитоньевский пер. ↔ Малый Харитоньевский пер. | 8.2 / 6.66 | 3 | junction |
| 11 | 7.24 | 83.3 | −11,−7 ↔ −11,−8 | (732.2,0) / (732.2,1024) | −10531.8, −7168 | 55.820263, 37.448985 | 3.4 | 2 | Волоколамское шоссе ↔ ул. Свободы | 9.79 / 62.96 | 2 | junction |
| 12 | 7.23 | 83.2 | −11,−7 ↔ −11,−8 | same point as #11 | same | same | 6.8 | 3 | ул. Свободы ↔ Волоколамское шоссе | 28.65 / 44.98 | 2 | junction |
| 13 | 6.36 | 90.1 | −8,−7 ↔ −8,−6 | (563.4,1024) / (563.4,0) | −7628.6, −6144 | 55.811054, 37.495383 | 4.5 | 6 | — ↔ — | 33.62 / 11.07 | 1 | **same_way** |
| 14 | 6.36 | 90.1 | 3,−12 ↔ 2,−12 | (0,206.5) / (1024,206.5) | 3072, −12081.5 | 55.864451, 37.666396 | 4.5 | 6 | — ↔ — | 7.38 / 33.34 | 3 | junction |
| 15 | 6.34 | 90.5 | 0,−4 ↔ 0,−3 | (785.8,1024) / (785.8,0) | 785.8, −3072 | 55.783427, 37.629858 | 4.5 | 6 | — ↔ — | 11.12 / 3.95 | 1 | **same_way** |

Coordinates: local (x,z) are tile-local metres (tile A / tile B); world (x,z) east/south from `lat0=55.7558, lon0=37.6173`; lat/lon computed with `tools/geo/crs.py` constants. All way ids for each row are in JSON (`worstCases.byEdgeGapTop15[i].osmWays`).

### 6.1 Case study — worst gap: ул. Реутовская, tiles (14,−3) ↔ (13,−3)

- Shared boundary point: local (0, 19) in tile 14 and (1024, 19) in tile 13 → world (14336, −3053), **55.783256, 37.846413**. Width 13.6 m, class 5, both named `улица Реутовская`.
- Tile 14 record `[ [0,19], [17.5,14.8], [64.5,4.6] ]` heads east (inward tangent 0.972, −0.233); tile 13 record `[ [1024,19], [1017.9,0.0] ]` heads north (−0.306, −0.952): dot **−0.075**, angle **85.7°**, gapSum **18.50 m**.
- OSM: **three** ways within 0.75 m at this point: `785927379` ул. Реутовская (aligns tile-14 side), `822091481` ул. Реутовская (aligns tile-13 side), `1212598344` ул. Дорофеева. A second pair at the same point (tile-13 stub `[1024,19.1]→[1024,19]`, ул. Дорофеева) gives dot −0.233, 76.5°, gap 16.84 m.
- **Conclusion:** this is a 3-way junction at the boundary, not a same-way seam. It is the worst *visual* wedge and needs a junction treatment; applying the same-way miter here would rotate the two ribbon ends to the wrong bisector. A `same_way` example of comparable size is #5 Северный обход Одинцова (9.64 m, one way, 0.1 m stub).

---

## 7. Deterministic fix specification (proposed; not implemented — graphics frozen)

### 7.1 Principle

Close **only true same-way joins**, at the boundary cross-section, with **one shared join normal** computed from both fragments. Do not touch interior vertices, widths, class, colour, lift, centreline `p`, dashes or any non-joined pair. This preserves the current visual output everywhere except the seam wedge that is being closed. No new caps, no overlap, no z-fighting, no redesign.

### 7.2 Step 0 — add OSM way identity (Phase 0A, data only, no visual change)

- In `build_world.py` road emission (`rec = {"p":…,"c":…,"w":…}` at ~line 370–374) add **`w`-sibling field `wid`: int(w.id)`** (or parallel `roadWayIds` array) to every road record, tile schema v1.1 additive field. Renderer ignores unknown fields => backward compatible, zero visual change.
- Why: coordinate equality alone is unsafe — 262/451 points have ≥2 ways within 0.75 m. With `wid`, continuation = same `wid` on both sides. Deterministic: same PBF + same code => same ids. Measure JSON size delta before accepting.
- Optional: also record whether the way is split at the boundary (same wid appears as endpoint on both sides) at export; QA assertion below.

### 7.3 Step 1 — generate `seam_joins` deterministically (new data artefact, next phase)

Input: all 1,404 tiles **with `wid`**. Output: `data/enrichment/seam_joins.json` keyed by `tx_tz` → road index → endpoint `k` → `{nx,nz,wid}` (unit normal, not a scaled offset). Algorithm:

1. Collect boundary endpoints, pair by exact global coordinate across 4-adjacent tiles (same 47,766 pairs as this audit).
2. **Keep only pairs with equal `wid`** (both fragments of the same OSM way meeting at this boundary point). Everything else (junctions, 144 evidence cases, dot>0) gets **no** join entry and keeps today's one-sided normal.
3. Build the joined traversal `q_b → e → q_a`, where `e` is the boundary point, `q_a` = adjacent interior vertex of A's endpoint and `q_b` = adjacent interior vertex of B's endpoint (the polyline the two records form when concatenated: `…q_b, e, q_a…`).
4. Evaluate the **existing** interior-vertex formula from `addRoadRibbon` (`tileGeometry.ts:113–119`) on that triple to get one unit normal `n_join`: `n_prev = perp(q_a − q_b)` (chord), `n_next = perp(q_a − e)`, `m = normalize(n_prev+n_next)`, `n_join = m / max(0.35, m·n_prev)`. Using the same formula as interior vertices makes the boundary vertex look like any other interior vertex; both tiles compute the same vector.
5. Write the same `(nx,nz)` to both endpoints' join entries.
6. Guards: no entry when `|q−e| < 0.05 m` (degenerate) or when `max(0.35, …)` cap was hit (too sharp; fall back to current one-sided normal); width mismatch allowed (shared normal, per-tile half-widths — expected residual = |wA−wB|).
7. Determinism: rebuild twice → identical sha256; sort output by tile/road/endpoint.

### 7.4 Step 2 — renderer change (deferred until graphics unfreeze)

`src/world/tileGeometry.ts` `addRoadRibbon` (`108–124`): for `i==0` or `i==pts.length−1`, if a seam-join normal for `(tile, roadIndex, i)` exists, use it in place of the one-sided `nx,nz` (and skip the other endpoint's one-sided normal). Everything else unchanged: interior miter formula, widths, `ROAD_LIFT`, `SIDEWALK_LIFT`, colours, dashes. At a same-way boundary both ribbons then share the identical cross-section => edge gap 0. At junctions behaviour is exactly as today.

### 7.5 Simulation (arithmetic, not a render)

For each same-way-evidence pair: compute `n_join` from `q_b,e,q_a` with the code's interior formula; offset both endpoints by ±`n_join`·(w/2); measure gapSum:

| group | n | widths equal | gap before mean | gap before max | gap after mean | gap after max |
|---|---:|---:|---:|---:|---:|---:|
| `same_way` (uncontested) | 189 | 189 | 1.68 m | 9.64 m | **0.00 m** | **0.00 m** |
| `multi_with_same_way` (align both) | 118 | 117 | 1.32 m | 5.69 m | **0.02 m** | 2.13 m (1 unequal-width pair) |
| `junction` | 144 | — | 3.39 m | 18.50 m | not joined (unchanged) | — |

So the minimal, conservative fix (189) closes **all 189** flagged same-way seams to 0.0 m; with the 118 additional multi-way-but-aligned cases 306/307 reach 0.0 m. It does not touch the 144 junctions. `gapAfter` is 0 by construction when widths match; the 2.13 m residual is exactly the width difference of one pair (shared centre normal, different half-widths) and is expected, not a seam wedge.

### 7.6 Acceptance tests for the follow-up implementation

1. **Recount unchanged**: 47,766 pairs, 451 dot>−0.97 on unchanged tiles; with `wid`, every joined pair has equal `wid`; no join between different `wid`s.
2. **Gap residual**: joined pairs gapSum ≤ 0.05 m (currently 333 pairs >1 m, 90 >3 m, max 18.50 m); all 189 `same_way` gapSum = 0 (simulation).
3. **No collateral change**: tile road counts/vertex counts unchanged; all interior vertices byte-identical; only boundary endpoint normal offsets of joined pairs differ; no change to centreline `p`, width, lift, class, colour, dashes, counts.
4. **Determinism**: same inputs → identical `seam_joins` sha256 (run twice); tile build still deterministic.
5. **Regression**: existing `npm run verify`, `npx tsc --noEmit`, routing/collision tests pass.
6. **Visual (only after unfreeze)**: before/after aerial screenshots at the top 10 coordinates + Реутовская; wedge closed for same-way joins, no spikes (miter cap 0.35 kept), no z-fighting; junction cases visually unchanged (separate task).

### 7.7 Explicitly out of scope for this fix

- 144 junction mismatch pairs (incl. the 18.50 m Реутовская): need a junction-cap / roundabout-quality decision, not a shared miter.
- 12 dot>0 pairs: miter undefined; never join.
- Removing 0.1 m stubs from centrelines: **do not** — it would change the current polyline. The shared join uses the joined triple `q_b,e,q_a` and is consistent on both sides, so a stub no longer creates a one-sided-only deviation.

---

## 8. Blockers, limits and what is *not* claimed

- **No fix implemented, no renderer change, no screenshots.** Phase 0A / graphics frozen. The simulation is arithmetic only; no pixel-level proof.
- **Way attribution is inferred**, because tile records have no `wid`. 0.75 m tolerance + tangent alignment; 189 uncontested vs 307 broad is an evidence range, not a ground truth. Adding `road.wid` is step 0 of the fix.
- **Worst-gap case is a junction**, not a same-way seam (§6.1). Any claim that 'the fix closes the 18.5 m Reutovskaya seam' would be wrong.
- **35 internal unpaired boundary endpoints** (21 within 0.5 m) are candidate rounding gaps excluded from the 451 count; they were not way-attributed in this pass.
- No change was made to `KNOWN_ISSUES.md` (out of assigned files). It still carries K-009's 451/47,766; this audit refines its cause reading: keep the count, add the 189/307 vs 144 split and the fix spec.

---

## 9. Deliverable map

| file | content |
|---|---|
| `docs/data/SEAM_AUDIT_V2.md` | this report |
| `data/enrichment/seam_audit.json` | provenance + tile-set hash, definitions, counts, mismatch profile, stub-rate table, cause cross-tabs, 15 worst cases + Реутовская with lat/lon and way ids, unpaired list, fixSpec + simulation, blockers, verification commands |

Reproduce tile-side numbers with the snippet in §2.2; JSON `verificationCommands` lists the commands and tile digest. No source/tile file was modified; `git status` shows only the assigned new files under `docs/data/` and `data/enrichment/` (plus other agents' concurrent outputs).
