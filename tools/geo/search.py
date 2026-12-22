"""Deduplicated search index builder for public/world/search.json.

Items use the SearchFile contract {v:1, items:[{n,k,lat,lon,t?}]}. Kinds:
street, park, water, metro, building, poi. 't' (optional) is an alternate /
English name. Russian names are the primary entries; name:en variants are
added as separate items when the 5000 cap leaves room.
"""
from __future__ import annotations

from collections import defaultdict

MAX_SEARCH_ITEMS = 5000
# Russian-name quotas by kind before filling the remaining slots by score.
KIND_QUOTAS = {
    "metro": 100000,   # all metro stations
    "water": 250,
    "park": 450,
    "building": 550,
    "poi": 800,
    "street": 2400,
}
KIND_ORDER = ("metro", "water", "park", "building", "poi", "street")


def _clean(name: str) -> str:
    return " ".join(str(name).split()).strip()


class SearchIndex:
    def __init__(self, cap: int = MAX_SEARCH_ITEMS):
        self.cap = cap
        self.cand = {}  # (kind, casefold name) -> item dict + _alt, _score

    def add(self, name, kind, lat, lon, alt=None, score=0.0):
        n = _clean(name)
        if not n or len(n) > 140:
            return
        key = (kind, n.casefold())
        alt = _clean(alt) if alt else None
        if alt and alt.casefold() == n.casefold():
            alt = None
        it = self.cand.get(key)
        if it is None:
            it = {"n": n, "k": kind, "lat": round(float(lat), 6),
                  "lon": round(float(lon), 6), "score": float(score),
                  "_alt": alt}
            self.cand[key] = it
        else:
            if score > it["score"]:
                it["score"] = float(score)
            if alt and not it.get("_alt"):
                it["_alt"] = alt
            # keep first spelling (Russian source names are added first)

    def add_ru_en(self, name, name_en, kind, lat, lon, score=0.0):
        self.add(name, kind, lat, lon, alt=name_en, score=score)

    def count(self):
        return len(self.cand)

    def finalize(self, accept=None):
        candidates = [it for it in self.cand.values() if accept is None or accept(float(it["lat"]), float(it["lon"]))]
        groups = defaultdict(list)
        for it in candidates:
            groups[it["k"]].append(it)
        for g in groups.values():
            g.sort(key=lambda it: (-it["score"], it["n"].casefold()))

        chosen = []
        chosen_keys = set()
        # quota selection
        for kind in KIND_ORDER:
            quota = KIND_QUOTAS.get(kind, 0)
            for it in groups.get(kind, [])[:quota]:
                key = (kind, it["n"].casefold())
                if key in chosen_keys:
                    continue
                chosen.append(it)
                chosen_keys.add(key)
            if len(chosen) >= self.cap - 500:
                break

        # fill remaining Russian-name slots by score
        target_ru = self.cap - 500
        leftovers = sorted((it for it in candidates
                            if (it["k"], it["n"].casefold()) not in chosen_keys),
                           key=lambda it: (-it["score"], it["n"].casefold()))
        for it in leftovers:
            if len(chosen) >= target_ru:
                break
            key = (it["k"], it["n"].casefold())
            chosen.append(it)
            chosen_keys.add(key)

        # English name variants (optional) until the hard cap
        out = []
        score_map = {}
        for it in chosen:
            rec = {"n": it["n"], "k": it["k"], "lat": it["lat"], "lon": it["lon"]}
            if it.get("_alt"):
                rec["t"] = it["_alt"]
            out.append(rec)
            score_map[(it["k"], it["n"].casefold())] = it["score"]

        by_score = sorted(chosen, key=lambda it: (-it["score"], it["n"].casefold()))
        en_added = 0
        taken = {r["n"].casefold() for r in out}
        for it in by_score:
            if len(out) >= self.cap:
                break
            alt = it.get("_alt")
            if not alt:
                continue
            key = (it["k"], alt.casefold())
            if key in chosen_keys or alt.casefold() in taken:
                continue
            out.append({"n": alt, "k": it["k"], "lat": it["lat"], "lon": it["lon"], "t": it["n"]})
            chosen_keys.add(key)
            taken.add(alt.casefold())
            score_map[(it["k"], alt.casefold())] = it["score"]
            en_added += 1

        out.sort(key=lambda r: (-score_map.get((r["k"], r["n"].casefold()), 0.0),
                                r["n"].casefold(), r["k"]))
        return {"v": 1, "items": out[:self.cap]}

    def kind_counts(self, doc=None):
        doc = doc or self.finalize()
        c = defaultdict(int)
        for it in doc["items"]:
            c[it["k"]] += 1
        return dict(c)
