# 038 — Landmark placement spotcheck (final build B7Td6Qks)

**Status: COMPLETE — 9/9 preferred landmarks captured. Completed 2026-12-22 ~16:20 MSK.**

## Build and method
- Live preview `http://127.0.0.1:4173/?quality=low` served `/assets/index-B7Td6Qks.js` (curl-verified) while capturing.
- Headless Chrome (Playwright core), SwiftShader args per brief; viewport **1024×640**, deviceScaleFactor 1. All nine PNGs verified 1024×640 with `sips`.
- For each point: `__bikeMoscow.teleport(lat, lon, heading)` → awaited → `phase === 'ride'` → awaited exactly two `requestAnimationFrame` callbacks → `page.screenshot()`. Screenshots in `research/qa/landmarks/<id>.png`.
- All 9 post-shot states: `phase: ride`, `modal: null`; no console errors or pageerrors.
- Batch `node /tmp/landmark-spotcheck2.mjs`: shots 9/9, total 256,305 ms after ~12 s load. State metadata: `/tmp/landmark-results.json`.
- **View-mode caveat (mine, not a product defect):** st-basil (shot 1) is first-person. I pressed **F** on the kremlin shot → `viewMode: 'third'`; the view persists, so shots 2–9 are all third-person. I did not toggle F back. Need 2 s to redo any in first person.

## Position verification (final `src/data/landmarks.ts`, unchanged from prior review)
| shot | viewpoint lat, lon | heading° | dist | view | state landed at requested point? |
|---|---|---|---:|---|---|
| st-basil | 55.75355, 37.62240 | 158.4 | 129 m | first | yes |
| kremlin | 55.75355, 37.62240 | 205 | 343 m | third (F) | yes |
| gum | 55.75430, 37.61910 | 73.1 | 153 m | third | yes |
| christ-saviour | 55.74600, 37.60550 | 179.8 | 165 m | third | yes |
| bolshoi | 55.75900, 37.61860 | 0.3 | 126 m | third | yes |
| msu | 55.70500, 37.53500 | 232.2 | 352 m | third | yes |
| moscow-city | requested 55.74520, 37.53850 → landed 55.74572, 37.53794 | 3.7 | 426 m | third | **shifted ~68 m** (requested point blocked; `safeTeleportTarget` moved to bank) |
| vdnkh | 55.82450, 37.63760 | 0.2 | 197 m | third | yes |
| luzhniki | 55.71480, 37.55800 | 291.5 | 285 m | third | yes |

Headings were computed to the landmark centre. HUD place labels matched: Красная площадь, Храм Христа Спасителя, Театральная площадь, МГУ, Пресненская набережная, ВДНХ, Лужники. No teleport landed at a wrong place.

## Per-shot judgement (read back with read_image)
1. **st-basil.png — readable ✓.** Striped tent tower + red walls + several onion domes centred; GUM wing left and Spasskaya tower right. Small at 129 m; a low beige block occludes the plinth and only ~4 domes are distinct. No floats.
2. **kremlin.png — readable ✓.** Continuous red crenellated wall, Spasskaya clock tower with star, green dome, brick towers. Best shot; bike gives scale.
3. **gum.png — model present, facade rotated ✗.** Correct long north–south mass, pale wall, blue glass-vault strip, but we see the plain two-row back (no 22-bay arcade). Source: arcade is built at local +Z (lines 616–630); `heading: Math.PI/2` turns it to **east (away from Red Square)**. Long axis is right; flip facade to west: use **-Math.PI/2**.
4. **christ-saviour.png — readable ✓.** White massing with tall arched windows and gold domes, but **top cropped** at 165 m (head fills frame). Pull viewpoint to ~250–300 m.
5. **bolshoi.png — rotated 180° ✗.** From Theatre Square the facade is the blank rear — no eight-column portico, pediment or quadriga. Source builds the portico at local +Z (lines 956–1002); `heading: Math.PI` sends it **north, away from the square**. Use **heading 0**.
6. **msu.png — readable ✓.** Tiered Stalinist massing, central tower and spire (spire top clipped at frame edge); lake/fence foreground. Back to ~450 m to fit the spire.
7. **moscow-city.png — readable ✓.** Dense glass-tower cluster across the river; recognisable. Landed shifted ~68 m to a free spot after the requested point was blocked; heading still framed the cluster. Edge towers clipped.
8. **vdnkh.png — readable ✓.** Central triumphal arch pavilion, columns/portals and gold ornament, reads as VDNKh main gate; sparse wing detail.
9. **luzhniki.png — weak.** From 285 m ENE it is a giant plain grey slab: oval ring/floodlight rim not readable. Needs a higher/farther or diagonal view (or stronger rim colour).

**Floating/roof check:** no floating roofs, rooftop units or detached geometry seen in any of the 9 frames. No z-fighting artefacts noticed.

## Issues ranked / suggested fixes
- **HIGH — Bolshoi heading inverted** (`src/data/landmarks.ts` bolshoi `heading: Math.PI` → 0). Column portico currently faces the rear.
- **HIGH — GUM rotated 180°** (`heading: Math.PI / 2` → `-Math.PI / 2`): front arcade faces east instead of Red Square (long axis was already correct).
- **MEDIUM — close viewpoints crop spires** (Christ the Saviour domes, MSU spire). Move viewpoints ~1.5–2× farther back or tilt up.
- **MEDIUM — Luzhniki reads as a grey slab from 285 m**; choose an elevated river-side view and/or brighten the floodlight rim.
- **LOW — St Basil small at 129 m** and partially blocked by a low block; stand nearer on Red Square (~90 m).
- **PROCESS — F view persists**; press F again (or `setView('first')`) after the one intended third-person shot. Restore first person for shots after kremlin when re-running.

## Files written (screenshots/report only)
- `research/qa/landmarks/{st-basil,kremlin,gum,christ-saviour,bolshoi,msu,moscow-city,vdnkh,luzhniki}.png` (9 files, 1024×640).
- this report. Temp scripts `/tmp/landmark-spotcheck2.mjs`, metadata `/tmp/landmark-results.json` (not in repo).

## Evidence line
`curl http://127.0.0.1:4173/ → assets/index-B7Td6Qks.js`; `node /tmp/landmark-spotcheck2.mjs → 9/9 shots, 0 errors, 256,305 ms`; `sips` → all nine PNGs 1024×640. PASS capture; FAIL placement: Bolshoi, GUM facade (2 of 9).
