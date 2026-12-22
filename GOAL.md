# BIKE MOSCOW — goal

Build the most detailed, geographically accurate, beautiful, performant browser 3D recreation of Moscow that one person can explore freely on a bicycle. The shipped experience must let a visitor fly over Moscow, choose a place, land on a bicycle and ride — no install, no sign-up.

## North-star
A Muscovite should recognise their neighbourhood, find their apartment block and retrace a familiar route. The first release is judged on the central vertical slice; coverage, data and tests must remain truthful about what is measured and what is procedural.

## Definition of done (current release gate)
- Working public URL, production build, no console errors on load.
- Real OSM geometry inside the delivered coverage boundary; data provenance and licence registry.
- Recognisable central landmarks, real streets, river and connected bicycle navigation.
- Flyover → place choice → landing → free riding, look, views, minimap, search, URL sharing.
- Collision, streaming, deterministic reconstruction and automated robot tests.
- Measured benchmarks with hardware, browser and limitations stated.
