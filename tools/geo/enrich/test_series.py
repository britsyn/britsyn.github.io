#!/usr/bin/env python3
"""Tests for the D11 series / design:ref alias normalizer.

Run from the repository root:
    .venv/bin/python -m unittest tools/geo/enrich/test_series.py -v
"""
from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parents[2]
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))
import series  # noqa: E402

MAP_PATH = REPO_ROOT / "data" / "enrichment" / "series_alias_map.json"

_MAP = None
_INDEX = None


def setUpModule():
    global _MAP, _INDEX
    _MAP = json.loads(MAP_PATH.read_text(encoding="utf-8"))
    _INDEX = series.load_alias_map(MAP_PATH)


def P(raw):
    """Parse with the delivered map."""
    return series.parse_design_ref(raw, _INDEX)


class IdentityNormalizationTests(unittest.TestCase):
    def test_cyrillic_latin_lookalikes_fold(self):
        self.assertEqual(series.identity_key("П-44"), series.identity_key("P44"))
        self.assertEqual(series.identity_key("П44Т"), series.identity_key("P-44T"))
        self.assertEqual(series.identity_key("И-209А"), series.identity_key("И-209A"))
        self.assertEqual(series.identity_key("СМ-6"), series.identity_key("CM-6"))

    def test_lone_latin_i_is_digit_one_for_lookup(self):
        self.assertEqual(series.identity_key("I-511"), series.identity_key("1-511"))
        self.assertEqual(series.identity_key("І-515"), series.identity_key("1-515"))
        self.assertEqual(series.identity_key("I-410"), series.identity_key("1-410"))

    def test_roman_two_is_not_digit_one(self):
        self.assertNotEqual(series.identity_key("II-18"), series.identity_key("1-18"))

    def test_leading_zeros_are_not_unified(self):
        # Conservative: 1-515-04 and 1-515-4 stay separate designators.
        self.assertNotEqual(series.identity_key("1-515-04"), series.identity_key("1-515-4"))
        self.assertIn("1-515-04", _MAP["designators"])
        self.assertIn("1-515-4", _MAP["designators"])

    def test_hyphen_spacing_and_case_are_irrelevant_for_lookup(self):
        self.assertEqual(series.identity_key("п-44 т"), series.identity_key("P44T"))
        self.assertEqual(series.identity_key(" 1 - 515 - 4 "), series.identity_key("1-515-4"))

    def test_identity_key_is_stable_and_idempotent(self):
        for s in ["П44Т-1", "1-511-4", "И-209А", "К-7-3", "Башня Вулыха"]:
            k = series.identity_key(s)
            self.assertEqual(k, series.identity_key(k))


class MapStatsTests(unittest.TestCase):
    def test_schema_and_provenance(self):
        self.assertEqual(_MAP["schema"], "bike-moscow.series-alias-map.v1")
        src = _MAP["source"]
        self.assertEqual(src["pbf"], "data/raw/Moscow.osm.pbf")
        self.assertEqual(len(src["sha256"]), 64)
        self.assertEqual(src["features_with_design_ref"], 23422)
        self.assertEqual(src["ways_with_design_ref"] + src["relations_with_design_ref"], 23422)
        self.assertEqual(_MAP["counts"]["raw_occurrences"], 23422)
        self.assertEqual(_MAP["counts"]["raw_values"], 1235)

    def test_key_counts(self):
        c = _MAP["counts"]
        self.assertEqual(c["components"], 26801)
        self.assertEqual(c["components_resolved"], 26782)
        self.assertEqual(c["components_unresolved"], 19)
        self.assertEqual(c["designators"], 482)
        self.assertEqual(c["designator_spellings"], 550)
        self.assertEqual(c["families"], 240)
        self.assertEqual(c["named_families"], 18)
        self.assertEqual(c["review_flags"], 1)
        self.assertEqual(c["aliases"], 539)
        self.assertEqual(c["unresolved_values"], 11)
        self.assertEqual(c["unresolved_occurrences"], 19)
        self.assertEqual(c["occurrences_multi_family"], 690)
        self.assertEqual(c["occurrences_resolved"], 22713)
        self.assertEqual(c["components_with_storeys"], 10164)
        self.assertEqual(c["confusable_identity_groups"], 35)

    def test_coverage_thresholds(self):
        c = _MAP["counts"]
        self.assertGreaterEqual(c["component_coverage"], 0.999)
        self.assertGreaterEqual(c["occurrence_coverage_single_family"], 0.96)
        self.assertGreaterEqual(c["occurrence_coverage_all_mapped"], 0.999)

    def test_family_and_designator_sums_match(self):
        # occurrences are per *component* (a raw value can hold several).
        comps = _MAP["counts"]["components"]
        # designators/families only list resolved components, so their
        # occurrence sum equals components_resolved (not components).
        self.assertEqual(sum(f["occurrences"] for f in _MAP["families"]),
                         _MAP["counts"]["components_resolved"])
        self.assertEqual(sum(d["occurrences"] for d in _MAP["designators"].values()),
                         _MAP["counts"]["components_resolved"])
        self.assertEqual(_MAP["counts"]["components_resolved"] + _MAP["counts"]["components_unresolved"], comps)

    def test_family_index_is_consistent(self):
        fams = {f["family"]: f for f in _MAP["families"]}
        for d, rec in _MAP["designators"].items():
            self.assertIn(rec["family"], fams, d)
            self.assertIn(d, fams[rec["family"]]["designators"], d)
            self.assertGreater(rec["occurrences"], 0)
        for f in _MAP["families"]:
            self.assertEqual(sum(_MAP["designators"][d]["occurrences"] for d in f["designators"]),
                             f["occurrences"], f["family"])
            self.assertIn(f["kind"], ("series", "named"))

    def test_aliases_and_identity_index_agree(self):
        for alias, canonical in _MAP["aliases"].items():
            self.assertIn(canonical, _MAP["designators"], alias)
        for key, canonical in _MAP["identity"].items():
            self.assertIn(canonical, _MAP["designators"], key)
            self.assertEqual(series.identity_key(canonical), key)


class SubtypePreservationTests(unittest.TestCase):
    def test_p44t_is_not_p44(self):
        self.assertEqual(P("П44Т-1/17 тип 1")["family"], "П44Т")
        self.assertEqual(P("П44-1/17 тип 1")["family"], "П44")
        self.assertEqual(P("П-44Т")["family"], "П44Т")
        self.assertEqual(P("П-44")["family"], "П44")
        self.assertNotEqual(P("П44Т-1/17")["family"], P("П44-1/17")["family"])

    def test_i209a_is_not_i209(self):
        self.assertEqual(P("И-209А")["family"], "И-209А")
        self.assertEqual(P("И-209A")["family"], "И-209А")
        self.assertEqual(P("И-209")["family"], "И-209")
        self.assertNotEqual(P("И-209А")["family"], P("И-209")["family"])

    def test_other_lettered_subtypes_stay_apart(self):
        self.assertNotEqual(P("1-447С-7")["family"], P("1-447")["family"])
        self.assertEqual(P("П44К-1/17")["family"], "П44К")
        self.assertEqual(P("П3М-1/17")["family"], "П3М")
        self.assertEqual(P("П3-2/16")["family"], "П3")
        self.assertNotEqual(P("П3М-1/17")["family"], P("П3-2/16")["family"])

    def test_short_codes_resolve(self):
        for raw, fam in [("П3/16", "П3"), ("П-3/17", "П3"), ("К7/16", "К7/16"),
                         ("K-7", "К7/16"), ("К-7-3", "К7"), ("К-7-2-4", "К7"),
                         ("П4/22", "П4"), ("Д-4", "Д-4"), ("V-7", "V-7")]:
            got = P(raw)
            self.assertEqual(got["status"], "resolved", raw)
            self.assertEqual(got["family"], fam, raw)

    def test_kope_and_k7_families_match_d10_keys(self):
        self.assertEqual(P("КОПЭ-85")["family"], "КОПЭ")
        self.assertEqual(P("КОПЭ-2000")["family"], "КОПЭ")
        self.assertEqual(P("K-7")["family"], "К7/16")
        self.assertEqual(P("К-7-3")["family"], "К7")

    def test_k7_collision_is_split_as_reviewed_with_d10(self):
        # D10 + Wikipedia: К7/16 is an unrelated 16-storey tower series and
        # K-7 / K-7(индивидуальный проект) are modern outliers.  Classic
        # 5-storey K-7 is only К-7-3 (x8) + К-7-2-4 (x4) = 12 records.
        self.assertEqual(P("К-7-3")["family"], "К7")
        self.assertEqual(P("К-7-2-4")["family"], "К7")
        self.assertEqual(P("К7/16")["family"], "К7/16")
        self.assertEqual(P("K-7")["family"], "К7/16")
        self.assertEqual(P("K-7(индивидуальный проект)")["family"], "К7/16")
        k7 = next(f for f in _MAP["families"] if f["family"] == "К7")
        self.assertEqual(k7["occurrences"], 12)
        self.assertEqual(k7["designators"], ["К-7-3", "К-7-2-4"])
        k716 = next(f for f in _MAP["families"] if f["family"] == "К7/16")
        self.assertEqual(k716["occurrences"], 6)
        self.assertTrue(any(f["code"] == "k7_identity_collision"
                            for f in _MAP.get("review_flags", [])))
        self.assertEqual(P("K-7")["components"][0]["storeys"], None)
        self.assertEqual(P("К7/16")["components"][0]["storeys"], 16)


class ParsingTests(unittest.TestCase):
    def test_storey_suffix_is_parsed(self):
        c = P("II-18-01/12")["components"][0]
        self.assertEqual(c["designator"], "II-18-01")
        self.assertEqual(c["family"], "II-18")
        self.assertEqual(c["storeys"], 12)
        self.assertIsNone(c["modifier"])
        self.assertEqual(P("П44Т-1/17 тип 1")["components"][0]["storeys"], 17)
        self.assertEqual(P("П3/16")["components"][0]["storeys"], 16)
        self.assertEqual(P("1-515-04/9ЮЛ")["components"][0]["storeys"], 9)
        self.assertEqual(P("1-515-04/9ЮЛ")["components"][0]["modifier"], "ЮЛ")
        self.assertEqual(P("II-68-01/16Ю-2/78")["components"][0]["storeys"], 16)

    def test_storey_like_numbers_are_not_misread(self):
        c = P("1-511-4/М37")["components"][0]
        self.assertIsNone(c["storeys"])
        self.assertEqual(c["modifier"], "М37")
        c = P("II-29-41/37")["components"][0]
        self.assertIsNone(c["storeys"])
        self.assertEqual(c["modifier"], "37")
        self.assertEqual(P("1-511-4/М")["components"][0]["modifier"], "М")

    def test_variant_and_type_suffixes_are_preserved(self):
        c = P("II-49-04/Ю вариант «Д»")["components"][0]
        self.assertEqual(c["variant"], "Д")
        self.assertEqual(c["modifier"], "Ю")
        self.assertIsNone(c["storeys"])
        c = P("II-18-01/МИ вариант «Б»")["components"][0]
        self.assertEqual(c["variant"], "Б")
        self.assertEqual(c["modifier"], "МИ")
        c = P("П44-1/17 тип 1")["components"][0]
        self.assertEqual(c["block_type"], "тип 1")

    def test_notes_and_continuation_are_attached(self):
        p = P("1-410 (общежития);Тип IV")
        self.assertEqual(p["status"], "resolved")
        self.assertEqual(p["family"], "1-410")
        self.assertEqual(len(p["components"]), 1)
        c = p["components"][0]
        self.assertEqual(c["notes"], ["общежития"])
        self.assertEqual(c["block_type"], "Тип IV")
        self.assertEqual(P("I-410 (САКБ)")["family"], "1-410")
        self.assertEqual(P("1-410 (тип I, IV)")["components"][0]["notes"], ["тип I, IV"])

    def test_semicolon_component_records(self):
        p = P("П44-1/17 тип 1;П44-4/17 тип 2")
        self.assertEqual(p["status"], "resolved")
        self.assertEqual(p["family"], "П44")
        self.assertEqual(len(p["components"]), 2)
        self.assertEqual([c["storeys"] for c in p["components"]], [17, 17])
        self.assertEqual([c["block_type"] for c in p["components"]], ["тип 1", "тип 2"])
        p = P("П3-1/16;П3-2/16")
        self.assertEqual(p["status"], "resolved")
        self.assertEqual(p["family"], "П3")
        self.assertEqual([c["designator"] for c in p["components"]], ["П3-1", "П3-2"])

    def test_mixed_family_record_is_multi_family_not_guessed(self):
        p = P("П46-2/12В;П46-3/12;П55-4/12")
        self.assertEqual(p["status"], "multi_family")
        self.assertIsNone(p["family"])
        self.assertEqual(p["families"], ["П46", "П55"])
        self.assertEqual(len(p["components"]), 3)
        for c in p["components"]:
            self.assertTrue(c["resolved"])

    def test_named_projects(self):
        self.assertEqual(P("Башня Вулыха")["family"], "Башня Вулыха")
        self.assertEqual(P("Унифицированный каркас")["family"], "Унифицированный каркас")
        self.assertEqual(P("КОПЭ-М «Парус»")["family"], "КОПЭ-М")

    def test_unresolved_is_emitted_and_explained(self):
        for raw in ["индивидуальный проект", "Ired-410 (тип I, IV)", "17 (Союзтранспроект)", "ПЗ"]:
            p = P(raw)
            self.assertEqual(p["status"], "unresolved", raw)
            self.assertIsNone(p["family"], raw)
            self.assertEqual(len(p["unresolved_components"]), 1, raw)
            self.assertIn("reason", p["components"][0])
        self.assertEqual(P("ПЗ")["components"][0]["reason"], "no_series_code")
        self.assertEqual(P("17 (Союзтранспроект)")["components"][0]["reason"], "too_short")
        self.assertIn("damaged_spelling", P("Ired-410 (тип I, IV)")["components"][0]["reason"])

    def test_unknown_input_falls_back_conservatively(self):
        # Not present in the map: structural strip only, never a guess by analogy.
        p = P("П44-9/17")
        self.assertEqual(p["status"], "resolved")
        self.assertEqual(p["family"], "П44")
        self.assertEqual(p["components"][0]["storeys"], 17)
        p = P("некая серия")
        self.assertEqual(p["status"], "unresolved")


class RoundTripTests(unittest.TestCase):
    def test_every_designator_parses_back_to_its_family(self):
        for d, rec in _MAP["designators"].items():
            p = P(d)
            self.assertEqual(p["status"], "resolved", d)
            self.assertEqual(p["family"], rec["family"], d)

    def test_every_alias_parses_to_its_canonical_designator(self):
        for alias, canonical in _MAP["aliases"].items():
            p = P(alias)
            self.assertEqual(p["status"], "resolved", alias)
            self.assertEqual(len(p["components"]), 1, alias)
            self.assertEqual(p["components"][0]["designator"], canonical, alias)


class ConfusableTests(unittest.TestCase):
    def test_confusables_are_flagged(self):
        by_identity = {c["identity"]: c for c in _MAP["confusables"]}
        self.assertIn("1511", by_identity)
        self.assertIn("1515", by_identity)
        self.assertEqual(by_identity["1511"]["canonical_designator"], "1-511")
        self.assertEqual(by_identity["1511"]["decision"], "merged")
        self.assertIn("I-511", by_identity["1511"]["spellings"])
        self.assertIn("1-511", by_identity["1511"]["spellings"])
        self.assertEqual(len(_MAP["confusables"]), 35)

    def test_i_forms_are_aliases_of_digit_one_forms(self):
        self.assertEqual(_MAP["aliases"].get("I-511"), "1-511")
        self.assertEqual(_MAP["aliases"].get("I-515"), "1-515")
        self.assertEqual(_MAP["aliases"].get("I-511-4"), "1-511-4")
        # conservative non-merge that D02 requested stays visible
        self.assertEqual(P("ПЗ")["status"], "unresolved")


class DeterministicBuildTests(unittest.TestCase):
    def test_build_is_deterministic(self):
        counts = {"П44-1/17": 5, "П-44-1/17": 2, "П44Т-1/17": 3,
                  "I-511-4": 4, "1-511-4": 6,
                  "1-515-04/9ЮЛ": 2, "1-515-4/М37": 1}
        a = series.build_alias_map(counts)
        b = series.build_alias_map(counts)
        self.assertEqual(json.dumps(a, ensure_ascii=False, sort_keys=True),
                         json.dumps(b, ensure_ascii=False, sort_keys=True))

    def test_build_keeps_subtypes_separate_and_prefers_canonical_spelling(self):
        counts = {"П44-1/17": 5, "П-44-1/17": 2, "П44Т-1/17": 3,
                  "I-511-4": 4, "1-511-4": 6, "1-515-04/9ЮЛ": 2, "1-515-4/М37": 1}
        doc = series.build_alias_map(counts)
        self.assertEqual(doc["aliases"].get("П-44-1"), "П44-1")
        self.assertEqual(doc["aliases"].get("I-511-4"), "1-511-4")
        self.assertEqual(doc["designators"]["П44-1"]["family"], "П44")
        self.assertEqual(doc["designators"]["П44Т-1"]["family"], "П44Т")
        self.assertEqual(doc["designators"]["1-511-4"]["family"], "1-511")
        self.assertNotEqual(doc["designators"]["П44-1"]["family"],
                            doc["designators"]["П44Т-1"]["family"])
        self.assertEqual(doc["counts"]["raw_occurrences"], 23)


if __name__ == "__main__":
    unittest.main(verbosity=2)
