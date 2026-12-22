#!/usr/bin/env python3
"""Unit tests for the conservative Moscow address normalizer.

Run:  .venv/bin/python tools/geo/enrich/test_address_norm.py -v

Every non-synthetic fixture is a value read from the current PBF
(data/raw/Moscow.osm.pbf, sha256 518ee6f0...d293c9).  The OSM object id is
given where the pair (housenumber, street/place) was observed on one object;
the house-only grammar cases are values from the same extract.
"""
from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

from address_norm import (  # noqa: E402
    SCHEMA,
    normalize_address,
    normalize_housenumber,
    normalize_place,
    normalize_record,
    normalize_street,
)


def hn(raw):
    return normalize_housenumber(raw)


def st(raw):
    return normalize_street(raw)


def pl(raw):
    return normalize_place(raw)


class TestHousenumber(unittest.TestCase):
    """addr:housenumber grammar: base, корпус, строение, литера, владение."""

    def test_plain_and_base_letters(self):
        cases = {
            "48А": "48а",
            "48а": "48а",
            "2А": "2а",
            "10 c1": "10 с1",   # Latin c is a homoglyph: node/9177040688
            "1A": "1а",
            "110B c1": "110в с1",
            "48 А": "48а",      # spaced letter folded onto the base
        }
        for raw, expected in cases.items():
            r = hn(raw)
            self.assertEqual(r["housenumber_norm"], expected, raw)
            self.assertTrue(r["ok"], raw)
        self.assertEqual(hn("48А")["base_kind"], "house")
        self.assertEqual(hn("48А")["house_norm"], "48а")

    def test_compound_bases_preserved(self):
        # 2/10 is a corner number, 17-23 is a range; never collapse to a bare number.
        for raw, base in [("2/10", "2/10"), ("17-23", "17-23"), ("3-5", "3-5"),
                          ("2-4/44 с1", "2-4/44"), ("30/1/2 с2", "30/1/2"),
                          ("11-13/1 с2", "11-13/1")]:
            r = hn(raw)
            self.assertEqual(r["base"], base, raw)
            self.assertTrue(r["ok"], raw)
        self.assertEqual(hn("3-5 с1")["structure"], "1")
        self.assertEqual(hn("3-5 с1")["housenumber_norm"], "3-5 с1")

    def test_korpus_variants_collapse(self):
        variants = ["4 к1", "4к1", "4 к. 1", "4 корпус 1", "4 корп. 1"]
        for raw in variants:
            r = hn(raw)
            self.assertEqual(r["housenumber_norm"], "4 к1", raw)
            self.assertEqual(r["corpus"], "1", raw)
            self.assertEqual(r["base"], "4", raw)
        self.assertTrue(hn("4 к1")["ok"])
        # "20корп1" on node/9137355321 (Ельнинская улица)
        self.assertEqual(hn("20корп1")["housenumber_norm"], "20 к1")
        self.assertEqual(hn("114 корп.3")["housenumber_norm"], "114 к3")
        self.assertEqual(hn("д. 141к 12")["housenumber_norm"], "141 к12")
        # the base-letter trap: "52стр11" is house 52 + строение 11, not 52с
        self.assertEqual(hn("52стр11")["housenumber_norm"], "52 с11")
        self.assertEqual(hn("52стр11")["base"], "52")

    def test_stroenie_variants(self):
        for raw in ["52 стр 11", "52стр11", "52 стр. 11", "52 строение 11",
                    "52 строение 11"]:
            r = hn(raw)
            self.assertEqual(r["structure"], "11", raw)
            self.assertEqual(r["housenumber_norm"], "52 с11", raw)
            self.assertTrue(r["ok"], raw)
        self.assertEqual(hn("4 строение 2")["housenumber_norm"], "4 с2")
        # node/9195454938, Профсоюзная улица
        self.assertEqual(hn("61, стр. 1")["housenumber_norm"], "61 с1")
        self.assertIn("comma_joined", hn("61, стр. 1")["flags"])
        self.assertEqual(hn("41, к. 1")["housenumber_norm"], "41 к1")  # node/12254860104
        self.assertEqual(hn("27 с2")["housenumber_norm"], "27 с2")      # node/13619570182
        self.assertEqual(hn("4А с3")["housenumber_norm"], "4а с3")     # node/7696065520

    def test_d_prefix_and_house_prefix_stripped(self):
        # node/8050316886, Рязанский проспект; node/9401865573
        self.assertEqual(hn("д.2 к.2")["housenumber_norm"], "2 к2")
        self.assertEqual(hn("д1к1")["housenumber_norm"], "1 к1")
        self.assertIn("house_prefix_stripped", hn("д.2 к.2")["flags"])
        self.assertEqual(hn("д. 141к 12")["housenumber_norm"], "141 к12")  # node/11027899115

    def test_litera(self):
        r = hn("65 литА")
        self.assertEqual(r["letter"], "а")
        self.assertEqual(r["housenumber_norm"], "65 лита")
        self.assertTrue(r["ok"])
        r = hn("48А литБ")
        self.assertEqual((r["base"], r["letter"]), ("48а", "б"))
        self.assertEqual(r["housenumber_norm"], "48а литб")
        r = hn("1А литБ1")
        self.assertEqual(r["letter"], "б1")
        self.assertEqual(r["housenumber_norm"], "1а литб1")
        # node/11166935101, шоссе Энтузиастов: no spaces between parts
        r = hn("вл1Алит6В")
        self.assertEqual(r["housenumber_norm"], "вл1а лит6в")
        self.assertEqual(r["base_kind"], "ownership")
        self.assertEqual(r["letter"], "6в")

    def test_vladenie_is_not_a_house(self):
        r = hn("вл2")
        self.assertEqual(r["base_kind"], "ownership")
        self.assertEqual(r["house_norm"], "вл2")
        self.assertEqual(r["housenumber_norm"], "вл2")
        self.assertEqual(hn("вл. 4")["housenumber_norm"], "вл4")  # node/10098479024
        self.assertEqual(hn("вл1 с1")["housenumber_norm"], "вл1 с1")
        self.assertEqual(hn("вл9Г с1")["housenumber_norm"], "вл9г с1")
        self.assertEqual(hn("вл15А с11")["housenumber_norm"], "вл15а с11")
        r = hn("вл4 кА")  # node/2984110946, place «22-й км Киевского шоссе»
        self.assertEqual((r["corpus"], r["housenumber_norm"]), ("а", "вл4 ка"))

    def test_sooruzhenie_and_fligel(self):
        r = hn("16 соор1")
        self.assertEqual(r["extras"], [("сооружение", "1")])
        self.assertEqual(r["housenumber_norm"], "16 соор1")
        r = hn("11 с10 фл8")
        self.assertEqual(r["extras"], [("флигель", "8")])
        self.assertEqual(r["housenumber_norm"], "11 с10 фл8")
        r = hn("вл4 соор1")
        self.assertEqual(r["base_kind"], "ownership")
        self.assertEqual(r["housenumber_norm"], "вл4 соор1")

    def test_corpus_only_and_structure_only(self):
        # Zelenograd-style corpus-only address (RU:Адреса): node/245868628, node/7040618983
        r = hn("к4")
        self.assertEqual(r["base_kind"], "corpus_only")
        self.assertEqual(r["house_norm"], "к4")
        self.assertEqual(r["corpus"], "4")
        self.assertTrue(r["ok"])
        self.assertEqual(hn("к. 360")["housenumber_norm"], "к360")
        r = hn("с1")  # structure without a house number (187 occurrences in the PBF)
        self.assertEqual(r["base_kind"], "structure_only")
        self.assertEqual(r["house_norm"], "с1")
        self.assertEqual(r["structure"], "1")
        self.assertTrue(r["ok"])

    def test_suffix_ranges(self):
        self.assertEqual(hn("26 к13-14")["corpus"], "13-14")
        self.assertEqual(hn("15 к1-2")["corpus"], "1-2")
        self.assertEqual(hn("2 с1-4")["structure"], "1-4")
        self.assertTrue(hn("2 с1-4")["ok"])

    def test_latin_homoglyph_flag(self):
        r = hn("10 c1")
        self.assertIn("latin_homoglyph", r["flags"])
        self.assertEqual(r["housenumber_norm"], "10 с1")
        self.assertNotIn("latin_homoglyph", hn("10 с1")["flags"])
        # no Latin survives in a normalized component
        self.assertEqual(hn("3c3 корпус А")["housenumber_norm"], "3 ка с3")

    def test_letter_spaced_is_non_blocking(self):
        r = hn("48 А")
        self.assertEqual(r["housenumber_norm"], "48а")
        self.assertIn("letter_spaced", r["flags"])
        self.assertTrue(r["ok"])

    def test_nonstandard_values_are_not_forced(self):
        bad = ["7 сБ/Н", "71 к4Г-Д", "вл1 помА3", "лит1А", "соор1", "1.3",
               "7A ст1", "1-й", "вл6 с1 кА2", "48/II"]
        for raw in bad:
            r = hn(raw)
            self.assertFalse(r["ok"], raw)
            self.assertIsNotNone(r["unparsed"], raw)
        self.assertIn("no_number", hn("б/н")["flags"])
        self.assertIn("no_number", hn("без номера")["flags"])
        self.assertFalse(hn("б/н")["ok"])
        # partially recognised information is still auditable
        r = hn("71 к4Г-Д")
        self.assertEqual(r["base"], "71")
        self.assertEqual(r["corpus"], "4г")
        self.assertEqual(r["unparsed"], "-д")

    def test_multi_value_housenumbers(self):
        r = hn("39; 41")  # node/4375444393, улица Перерва
        self.assertEqual(r["multi"], ("39", "41"))
        self.assertFalse(r["ok"])
        r = hn("2А; 2В; 2Д")
        self.assertEqual(r["multi"], ("2а", "2в", "2д"))
        # comma list of distinct structures stays multi - never one key
        r = hn("20 с1,2,4,7")  # node/4874565910, улица Красная Сосна
        self.assertEqual(r["multi"], ("20 с1", "2", "4", "7"))
        self.assertFalse(r["ok"])
        # ... but a comma that only separates a suffix is one house
        r = hn("61, стр. 1")
        self.assertEqual(r["housenumber_norm"], "61 с1")
        self.assertTrue(r["ok"])

    def test_idempotent_on_canonical_form(self):
        for raw in ["48а к2 с1", "вл1а лит6в", "52 с11", "к4", "с1", "3-5 с1"]:
            once = hn(raw)["housenumber_norm"]
            twice = hn(once)["housenumber_norm"]
            self.assertEqual(once, twice, raw)


class TestStreet(unittest.TestCase):
    """addr:street: type abbreviation expansion + canonical type-first key."""

    def test_abbreviations_expand_and_order_is_canonical(self):
        for raw in ["ул. Тверская", "Тверская ул.", "улица Тверская", "Тверская улица"]:
            r = st(raw)
            self.assertEqual(r["street_norm"], "улица тверская", raw)
            self.assertEqual(r["street_type"], "улица", raw)
            self.assertTrue(r["ok"], raw)
        self.assertEqual(st("Рязанский пр-т")["street_norm"], "проспект рязанский")
        self.assertEqual(st("Варшавское ш.")["street_norm"], "шоссе варшавское")
        self.assertEqual(st("Ореховый пр-д")["street_norm"], "проезд ореховый")
        self.assertEqual(st("бульвар Строителей")["street_norm"], "бульвар строителей")
        self.assertEqual(
            st("1-я Тверская-Ямская улица")["street_norm"], "улица 1-я тверская-ямская")
        self.assertEqual(
            st("улица 1-я Тверская-Ямская")["street_norm"], "улица 1-я тверская-ямская")

    def test_street_type_stays_part_of_the_key(self):
        self.assertNotEqual(st("улица Мира")["street_key"], st("проспект Мира")["street_key"])
        self.assertEqual(st("улица Мира")["street_name_key"], "мира")
        self.assertEqual(st("проспект Мира")["street_name_key"], "мира")
        # name_key is an auxiliary loose key, NOT a unique street identifier

    def test_yo_and_punctuation_folding(self):
        self.assertEqual(st("Озёрная улица")["street_key"], "улица озерная")
        self.assertEqual(st("Озерная улица")["street_key"], "улица озерная")
        self.assertEqual(st("МКАД, 41-й километр")["street_norm"], "мкад 41-й километр")
        self.assertEqual(
            st("улица Мичуринский Проспект, Олимпийская Деревня")["street_norm"],
            "улица мичуринский проспект олимпийская деревня")
        self.assertEqual(
            st("проектируемый проезд  \u2116 4294")["street_norm"],
            "проектируемый проезд 4294")
        # a comma is part of a Moscow street name, not a multi-value separator
        self.assertTrue(st("МКАД, 41-й километр")["ok"])

    def test_multi_and_ambiguous_streets_are_flagged(self):
        r = st("ул. Шверника;улица Шверника")
        self.assertEqual(r["multi_values"], ["ул. Шверника", "улица Шверника"])
        self.assertIsNone(r["street_key"])
        self.assertFalse(r["ok"])
        r = st("1-й Боткинский пр")  # "пр" may be проспект or проезд - do not guess
        self.assertIn("street_type_ambiguous", r["flags"])
        self.assertIsNone(r["street_key"])
        self.assertFalse(r["ok"])


class TestPlace(unittest.TestCase):
    """addr:place keeps its own namespace and its own settlement-type vocabulary."""

    def test_place_types_and_quotes(self):
        self.assertEqual(pl("СНТ «Дружба»")["place_norm"], "снт дружба")
        self.assertEqual(pl("СНТ «Дружба»")["place_type"], "снт")
        self.assertEqual(pl("квартал Щитниково")["place_norm"], "квартал щитниково")
        self.assertEqual(pl("1-й микрорайон")["place_norm"], "микрорайон 1-й")
        self.assertEqual(pl("микрорайон Северное Чертаново")["place_norm"],
                         "микрорайон северное чертаново")
        self.assertEqual(
            pl("Коттеджный посёлок «Резиденция Рублёво»")["place_norm"],
            "коттеджный поселок резиденция рублево")
        self.assertEqual(pl('ТЛПХ "Дроздово-2"')["place_norm"], "тлпх дроздово-2")

    def test_place_type_word_order_collapses(self):
        self.assertEqual(pl("Олимпийская деревня")["place_norm"], "деревня олимпийская")
        self.assertEqual(pl("Николо-Хованское деревня")["place_norm"],
                         "деревня николо-хованское")
        self.assertEqual(pl("деревня Николо-Хованское")["place_norm"],
                         "деревня николо-хованское")

    def test_ambiguous_place_abbreviation_is_flagged(self):
        r = pl("с. т. \"Нива\"")  # "с" may mean село or садовое товарищество
        self.assertIn("place_type_ambiguous", r["flags"])
        self.assertIsNone(r["place_key"])
        self.assertFalse(r["ok"])

    def test_multi_place(self):
        r = pl("посёлок Совхоза Имени Ленина;посёлок Совхоза имени Ленина")
        self.assertEqual(len(r["multi_values"]), 2)
        self.assertFalse(r["ok"])


class TestWholeAddress(unittest.TestCase):
    """normalize_address(): status, flags, namespace and canonical match_key."""

    def test_ok_match_key_shape(self):
        r = normalize_address("48А", "ул. Тверская")
        self.assertEqual(r.status, "ok")
        self.assertEqual(r.schema, SCHEMA)
        self.assertEqual(json.loads(r.match_key),
                         ["street", "улица тверская", "house", "48а", None, None, None, []])
        d = r.as_dict()
        for k in ("raw", "status", "flags", "street_norm", "place_norm",
                  "housenumber_norm", "house_norm", "match_key"):
            self.assertIn(k, d)
        self.assertEqual(d["raw"]["housenumber"], "48А")
        self.assertEqual(d["raw"]["street"], "ул. Тверская")

    def test_real_pairs_from_the_pbf(self):
        # node/3558587441
        r = normalize_address("3-5 с1", "Газетный переулок")
        self.assertEqual(r.status, "ok")
        self.assertEqual(r.housenumber_norm, "3-5 с1")
        self.assertEqual(r.street_norm, "переулок газетный")
        self.assertEqual(json.loads(r.match_key)[3:7], ["3-5", None, "1", None])
        # node/11071203633: place-only address in the Novomoskovsky sector
        r = normalize_address("4, корпус А", None, "22-й км Киевского шоссе")
        self.assertEqual(r.status, "ok")
        self.assertEqual(r.namespace, "place")
        self.assertEqual(r.place_norm, "22-й км киевского шоссе")
        self.assertEqual(r.housenumber_norm, "4 ка")
        self.assertEqual(json.loads(r.match_key)[:5],
                         ["place", "22-й км киевского шоссе", "house", "4", "а"])
        # node/5584155241 (52стр11, Космодамианская набережная)
        r = normalize_address("52стр11", "Космодамианская набережная")
        self.assertEqual((r.status, r.housenumber_norm), ("ok", "52 с11"))
        self.assertEqual(r.street_norm, "набережная космодамианская")
        # node/9177040688 (10 c1, Марксистская улица)
        r = normalize_address("10 c1", "Марксистская улица")
        self.assertEqual((r.status, r.housenumber_norm), ("ok", "10 с1"))
        self.assertIn("latin_homoglyph", r.flags)
        # node/245868628 (к4, микрорайон ИКЕА) - corpus-only base kind
        r = normalize_address("к4", "микрорайон ИКЕА")
        self.assertEqual(r.status, "ok")
        self.assertEqual(r.base_kind, "corpus_only")
        self.assertEqual(json.loads(r.match_key)[:4],
                         ["street", "микрорайон икеа", "corpus_only", "к4"])
        # node/11166935101 (вл1Алит6В, шоссе Энтузиастов) - ownership
        r = normalize_address("вл1Алит6В", "шоссе Энтузиастов")
        self.assertEqual(r.status, "ok")
        self.assertEqual(r.base_kind, "ownership")
        self.assertEqual(json.loads(r.match_key),
                         ["street", "шоссе энтузиастов", "ownership", "вл1а",
                          None, None, "6в", []])

    def test_both_street_and_place(self):
        # way/386798957 raw tags from D06 conflict examples
        r = normalize_address("7 с1", "3-й проезд Марьиной Рощи",
                              'посёлок Дома отдыха "Озёра"')
        self.assertEqual(r.status, "ok")
        self.assertEqual(r.namespace, "street")
        self.assertIn("both_street_place", r.flags)
        self.assertEqual(r.place_norm, "поселок дома отдыха озера")
        self.assertEqual(json.loads(r.match_key)[0], "street")
        self.assertEqual(json.loads(r.match_key)[1], r.street_key)

    def test_missing_group(self):
        r = normalize_address("48А", None, None)
        self.assertEqual(r.status, "missing_group")
        self.assertIn("missing_street", r.flags)
        self.assertIsNone(r.match_key)
        self.assertEqual(r.housenumber_norm, "48а")

    def test_missing_housenumber(self):
        r = normalize_address(None, "ул. Тверская", None)
        self.assertEqual(r.status, "nonstandard")
        self.assertIn("missing_housenumber", r.flags)
        self.assertIsNone(r.match_key)
        self.assertEqual(r.street_norm, "улица тверская")

    def test_multi_address_has_no_match_key(self):
        r = normalize_address("39; 41", "улица Перерва")
        self.assertEqual(r.status, "multi")
        self.assertIn("multi_value", r.flags)
        self.assertEqual(r.multi_field, "housenumber")
        self.assertEqual(r.multi_values, ("39", "41"))
        self.assertIsNone(r.match_key)
        r = normalize_address("1", "ул. Шверника;улица Шверника")
        self.assertEqual(r.status, "multi")
        self.assertEqual(r.multi_field, "street")
        self.assertIsNone(r.match_key)

    def test_empty_address(self):
        r = normalize_address(None, None, None)
        self.assertEqual(r.status, "empty")
        self.assertEqual(r.flags, ("empty",))
        self.assertIsNone(r.match_key)
        self.assertEqual(r.raw, {"housenumber": None, "street": None, "place": None})
        self.assertEqual(normalize_address("", "  ", None).status, "empty")

    def test_nonstandard_house_blocks_key_but_keeps_evidence(self):
        r = normalize_address("7 сБ/Н", "улица ...")
        self.assertEqual(r.status, "nonstandard")
        self.assertIsNone(r.match_key)
        self.assertEqual(r.house_norm, "7")
        self.assertIsNotNone(r.unparsed)

    def test_truthful_namespace_separation(self):
        a = normalize_address("1", None, "Сосенки")
        b = normalize_address("1", "Сосенки", None)
        self.assertEqual((a.namespace, b.namespace), ("place", "street"))
        self.assertNotEqual(a.match_key, b.match_key)
        # place-only uses place_key; street is never synthesised from place
        self.assertIsNone(a.street_norm)
        self.assertIsNone(b.place_norm)

    def test_no_conflation_between_components(self):
        street = "улица Мира"
        raws = ["1", "1 к1", "1 с1", "1 ка", "1 лит1", "вл1", "к1", "с1",
                "2/10", "2 к10"]
        keys = [normalize_address(h, street).match_key for h in raws]
        self.assertEqual(len(set(keys)), len(raws), dict(zip(raws, keys)))
        self.assertTrue(all(k is not None for k in keys))
        # same house on a different street or namespace is a different key
        self.assertNotEqual(
            normalize_address("1", "улица Мира").match_key,
            normalize_address("1", "проспект Мира").match_key)
        self.assertNotEqual(
            normalize_address("1", "улица Мира").match_key,
            normalize_address("1", None, "улица Мира").match_key)

    def test_case_and_yo_collapse_to_same_key(self):
        self.assertEqual(
            normalize_address("1", "Улица Мира").match_key,
            normalize_address("1", "улица мира").match_key)
        self.assertEqual(
            normalize_address("1", "Озёрная улица").match_key,
            normalize_address("1", "Озерная улица").match_key)

    def test_match_key_is_stable_and_json_serialisable(self):
        r = normalize_address("48А к2 с1 литБ", "ул. Тверская")
        self.assertEqual(r.status, "ok")
        d1 = json.dumps(r.as_dict(), ensure_ascii=False, sort_keys=True)
        r2 = normalize_address("48А к2 с1 литБ", "ул. Тверская")
        d2 = json.dumps(r2.as_dict(), ensure_ascii=False, sort_keys=True)
        self.assertEqual(d1, d2)
        self.assertEqual(r.match_key, r2.match_key)
        self.assertEqual(json.loads(r.match_key),
                         ["street", "улица тверская", "house", "48а", "2", "1", "б", []])
        self.assertIn("Тверская", d1)  # raw preserved, not transliterated

    def test_normalize_record_osm_tags_and_plain_dict(self):
        tags = {"addr:housenumber": "4 к1", "addr:street": "улица Маршала Бирюзова",
                "addr:city": "Москва", "building": "apartments"}
        r = normalize_record(tags)
        self.assertEqual(r.status, "ok")
        self.assertEqual(r.housenumber_norm, "4 к1")
        self.assertEqual(r.street_norm, "улица маршала бирюзова")
        r2 = normalize_record({"housenumber": "4 к1",
                               "street": "улица Маршала Бирюзова"})
        self.assertEqual(r.match_key, r2.match_key)

    def test_jsonl_cli_roundtrip(self):
        rows = [
            {"addr:housenumber": "48А", "addr:street": "ул. Тверская"},
            {"tags": {"addr:housenumber": "1", "addr:place": "Сосенки"}},
        ]
        proc = subprocess.run(
            [sys.executable, str(HERE / "address_norm.py"), "--jsonl"],
            input="\n".join(json.dumps(x, ensure_ascii=False) for x in rows) + "\n",
            text=True, capture_output=True, check=True)
        out = [json.loads(line) for line in proc.stdout.splitlines() if line.strip()]
        self.assertEqual(len(out), 2)
        self.assertEqual(out[0]["status"], "ok")
        self.assertEqual(out[0]["street_norm"], "улица тверская")
        self.assertEqual(out[1]["namespace"], "place")
        self.assertEqual(out[1]["place_norm"], "сосенки")
        self.assertIsNotNone(out[1]["match_key"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
