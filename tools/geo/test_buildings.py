#!/usr/bin/env python3
"""Unit tests for the geo helper rules. Run: .venv/bin/python tools/geo/test_buildings.py"""
from __future__ import annotations

import math
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

from buildings import classify_style
from heights import estimate_height, fallback_height, parse_length, parse_year
from roads import class_for_highway, is_bridge, is_tunnel, road_width
from tiles import local_line, local_ring, make_polygon, sample_trees
from water import green_class, is_water_polygon


class TestHeights(unittest.TestCase):
    def test_lengths(self):
        self.assertEqual(parse_length("12"), 12)
        self.assertAlmostEqual(parse_length("12.5 m"), 12.5)
        self.assertAlmostEqual(parse_length("12,5"), 12.5)
        self.assertAlmostEqual(parse_length("40 ft"), 40 * 0.3048)
        self.assertAlmostEqual(parse_length("40'"), 40 * 0.3048)
        self.assertIsNone(parse_length(None))
        self.assertIsNone(parse_length("n/a"))

    def test_years(self):
        self.assertEqual(parse_year("1880"), 1880)
        self.assertEqual(parse_year("approx. 2010"), 2010)
        self.assertEqual(parse_year("1990-е"), 1990)
        self.assertIsNone(parse_year("XIX век"))
        self.assertIsNone(parse_year("abc"))

    def test_height_sources(self):
        h, src = estimate_height({"height": "30"}, 3, "k")
        self.assertEqual(src, "height_tag")
        self.assertEqual(h, 30.0)
        h, src = estimate_height({"building:levels": "5"}, 3, "k")
        self.assertEqual(src, "levels")
        self.assertAlmostEqual(h, 17.0)
        h, src = estimate_height({}, 2, "k")
        self.assertEqual(src, "fallback")
        lo, hi = 22.0, 60.0
        self.assertTrue(lo <= h <= hi)

    def test_fallback_deterministic(self):
        a = fallback_height(2, "bld:w:123:0")
        self.assertEqual(a, fallback_height(2, "bld:w:123:0"))
        self.assertNotEqual(fallback_height(2, "a"), fallback_height(3, "a"))
        # must not depend on Python's salted hash
        self.assertEqual(fallback_height(0, "same-seed"), fallback_height(0, "same-seed"))


class TestStyles(unittest.TestCase):
    def test_functional_styles(self):
        self.assertEqual(classify_style({"building": "church"}, 0, 0), 6)
        self.assertEqual(classify_style({"amenity": "place_of_worship"}, 0, 0), 6)
        self.assertEqual(classify_style({"building": "industrial"}, 1000, 1000), 4)
        self.assertEqual(classify_style({"building": "school"}, 1000, 1000), 5)
        self.assertEqual(classify_style({"building": "university"}, 1000, 1000), 5)

    def test_dates(self):
        self.assertEqual(classify_style({"building": "yes", "start_date": "1901"}, 20000, 20000), 0)
        self.assertEqual(classify_style({"building": "yes", "start_date": "1940"}, 20000, 20000), 1)
        self.assertEqual(classify_style({"building": "apartments", "year": "1970"}, 20000, 20000), 2)
        self.assertEqual(classify_style({"building": "yes", "year": "2015"}, 20000, 20000), 3)

    def test_central_default_and_outer(self):
        # central ordinary building defaults to historic
        self.assertEqual(classify_style({"building": "yes"}, 100, 100), 0)
        # outside center, apartments default to soviet panel; offices to modern
        self.assertEqual(classify_style({"building": "apartments"}, 20000, 20000), 2)
        self.assertEqual(classify_style({"building": "office"}, 20000, 20000), 3)

    def test_glass_is_rare(self):
        self.assertEqual(classify_style({"building": "office", "building:levels": "20",
                                         "building:material": "glass"}, 20000, 20000), 7)
        self.assertNotEqual(classify_style({"building": "house", "building:levels": "2",
                                           "building:material": "glass"}, 20000, 20000), 7)


class TestRoadsWater(unittest.TestCase):
    def test_classes(self):
        self.assertEqual(class_for_highway("motorway"), 0)
        self.assertEqual(class_for_highway("trunk_link"), 1)
        self.assertEqual(class_for_highway("primary"), 2)
        self.assertEqual(class_for_highway("secondary_link"), 3)
        self.assertEqual(class_for_highway("tertiary"), 4)
        self.assertEqual(class_for_highway("residential"), 5)
        self.assertEqual(class_for_highway("service"), 6)
        self.assertEqual(class_for_highway("living_street"), 7)
        self.assertEqual(class_for_highway("pedestrian"), 8)
        self.assertEqual(class_for_highway("footway"), 9)
        self.assertEqual(class_for_highway("cycleway"), 10)
        self.assertEqual(class_for_highway("path"), 11)
        self.assertEqual(class_for_highway("steps"), 12)
        self.assertIsNone(class_for_highway("construction"))
        self.assertIsNone(class_for_highway("proposed"))

    def test_width_bridge_tunnel(self):
        self.assertGreater(road_width({}, 2), road_width({}, 9))
        self.assertEqual(road_width({"width": "7"}, 5), 7.0)
        self.assertTrue(is_bridge({"bridge": "viaduct"}))
        self.assertFalse(is_bridge({"bridge": "no"}))
        self.assertTrue(is_tunnel({"tunnel": "yes"}))
        self.assertFalse(is_tunnel({"tunnel": "no"}))

    def test_water_green(self):
        self.assertTrue(is_water_polygon({"natural": "water"}))
        self.assertTrue(is_water_polygon({"waterway": "riverbank"}))
        self.assertTrue(is_water_polygon({"landuse": "reservoir"}))
        self.assertEqual(green_class({"leisure": "park"}), 0)
        self.assertEqual(green_class({"natural": "wood"}), 1)
        self.assertEqual(green_class({"landuse": "grass"}), 2)
        self.assertEqual(green_class({"leisure": "garden"}), 3)
        self.assertEqual(green_class({"leisure": "pitch"}), 4)
        self.assertIsNone(green_class({"natural": "water"}))
        self.assertIsNone(green_class({"landuse": "residential"}))


class TestGeometryRules(unittest.TestCase):
    def test_invalid_ring_dropped(self):
        bowtie = [(0, 0), (10, 10), (10, 0), (0, 10)]
        self.assertIsNone(make_polygon(bowtie))
        self.assertIsNone(make_polygon([(0, 0), (1, 1), (2, 2), (0, 0)]))

    def test_valid_polygon_and_area(self):
        sq = [(0, 0), (4, 0), (4, 4), (0, 4)]
        p = make_polygon(sq)
        self.assertIsNotNone(p)
        self.assertAlmostEqual(p.area, 16.0)
        ring = local_ring(sq, 0, 0, min_area_m2=12)
        self.assertIsNotNone(ring)
        self.assertEqual(ring[0], ring[-1])
        self.assertIsNone(local_ring(sq, 0, 0, min_area_m2=17))
        self.assertIsNone(local_ring([(0, 0), (1, 0), (2, 0)], 0, 0))

    def test_local_line(self):
        line = local_line([(0, 0), (10, 0), (20, 0)], 0, 0)
        self.assertEqual(len(line), 3)
        self.assertEqual(line[0], [0.0, 0.0])
        self.assertIsNone(local_line([(0, 0), (0, 0)], 0, 0))


class TestTrees(unittest.TestCase):
    def _sq(self):
        return {"p": [[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]], "h": 10, "s": 2}

    def test_deterministic_and_capped(self):
        green = [{"o": [[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]], "k": 1}]
        t1 = sample_trees(green, [], [], 3, 4)
        t2 = sample_trees(green, [], [], 3, 4)
        self.assertEqual(t1, t2)
        self.assertLessEqual(len(t1), 250)
        self.assertGreater(len(t1), 0)
        for x, z, s in t1:
            self.assertTrue(0 <= x <= 100 and 0 <= z <= 100)

    def test_forest_denser_than_park(self):
        g1 = [{"o": [[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]], "k": 1}]
        g0 = [{"o": [[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]], "k": 0}]
        self.assertGreater(len(sample_trees(g1, [], [], 1, 1)),
                           len(sample_trees(g0, [], [], 1, 1)))

    def test_no_trees_in_building_or_water(self):
        green = [{"o": [[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]], "k": 1}]
        building = [{"p": [[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]],
                     "h": 10, "s": 2}]
        self.assertEqual(sample_trees(green, building, [], 1, 1), [])
        water = [{"o": [[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]]}]
        self.assertEqual(sample_trees(green, [], water, 1, 1), [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
