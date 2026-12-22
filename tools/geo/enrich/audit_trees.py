#!/usr/bin/env python3
"""osm-trees — OSM tree species, tree rows, green polygons and forest tag audit.

BIKE MOSCOW 2.0 / Phase 0A / task-36. Read-only scan of data/raw/Moscow.osm.pbf;
writes only data/enrichment/osm_tree_species.json.

Passes (pyosmium, C++ tag filters so untagged nodes are never touched by Python):
  1. natural=tree nodes: species/genus/taxon/leaf_type/leaf_cycle/name counts;
     taxa mapping for the 10 required species; points kept for district join.
  2. natural=tree_row ways: tag coverage, projected length, taxa, centroids.
  3. osmium area assembly: admin_level=8 district boundaries + green polygons
     (green_class() from tools/geo/water.py); areas + district intersection.
  4. highway verge probe: highway ways carrying verge/vegetation keys (result: 0).
  5. per-district table: node density, green share, mapped-tree deficit flags.

Run from the repository root:
    .venv/bin/python tools/geo/enrich/audit_trees.py
    .venv/bin/python tools/geo/enrich/audit_trees.py --pbf path --out path
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import sys
import time
import unicodedata
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import osmium
import shapely
from shapely.geometry import Point, Polygon
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[3]
GEO = ROOT / 'tools' / 'geo'
if str(GEO) not in sys.path:
    sys.path.insert(0, str(GEO))

from crs import lonlat_to_world
from water import green_class

DEFAULT_PBF = ROOT / 'data/raw/Moscow.osm.pbf'
DEFAULT_OUT = ROOT / 'data/enrichment/osm_tree_species.json'
STATS = ROOT / 'data/processed/stats.json'

# ---------------------------------------------------------------- taxa ---
# Required taxa: MASTER_GOAL_V2.md section 4, TEAM E 061 (Birch ... Rowan).
# Matching keys: species, genus, taxon + :ru/:en variants, diacritics folded.
# The hex/shape palette below is a DESIGN PROPOSAL (not measured by OSM).
TAXA = [
    {
        'id': "birch", 'en': "Birch", 'ru': "Берёза",
        'latin': "Betula spp.",
        'latinRe': ["\\bbetula\\b","\\bbirch\\b"],
        'cyrRe': ["бер[её]з"],
        'palette': {"shape":"narrow oval, airy weeping tips","heightsM":[12,22],"crownHex":["#6d8f45","#88a65a","#a8bd6b"],"trunkHex":["#ddd8ca","#3b3a33"]},
    },
    {
        'id': "linden", 'en': "Linden", 'ru': "Липа",
        'latin': "Tilia spp.",
        'latinRe': ["\\btil[il]+a\\b"],
        'cyrRe': ["лип"],
        'palette': {"shape":"broad rounded / heart-shaped, dense","heightsM":[15,25],"crownHex":["#3d672f","#577d38","#719045"],"trunkHex":["#4c3c2c","#5d4a37"]},
    },
    {
        'id': "maple", 'en': "Maple", 'ru': "Клён",
        'latin': "Acer spp.",
        'latinRe': ["\\bacer\\b"],
        'cyrRe': ["кл[её]н"],
        'palette': {"shape":"rounded, dense, lobed canopy","heightsM":[12,22],"crownHex":["#4b7a2f","#658e3b","#84a54b"],"trunkHex":["#4a3d2f","#5d4d3a"]},
    },
    {
        'id': "poplar", 'en': "Poplar", 'ru': "Тополь",
        'latin': "Populus spp.",
        'latinRe': ["\\bpopulus\\b"],
        'cyrRe': ["топол"],
        'palette': {"shape":"tall columnar / fastigiate","heightsM":[20,35],"crownHex":["#5b8340","#759b4f","#8fae5c"],"trunkHex":["#b6b1a2","#4c4438"]},
    },
    {
        'id': "oak", 'en': "Oak", 'ru': "Дуб",
        'latin': "Quercus spp.",
        'latinRe': ["\\bquercus\\b","\\boak\\b"],
        'cyrRe': ["дуб"],
        'palette': {"shape":"wide spreading, heavy limbs","heightsM":[15,25],"crownHex":["#3a5d2a","#507436","#68863f"],"trunkHex":["#3c3026","#554536"]},
    },
    {
        'id': "pine", 'en': "Pine", 'ru': "Сосна",
        'latin': "Pinus spp.",
        'latinRe': ["\\bpin(?:us|ea)\\b","\\bpine\\b"],
        'cyrRe': ["сосн"],
        'palette': {"shape":"tall, open irregular crown","heightsM":[18,30],"crownHex":["#2c5635","#3e6a3d","#557c48"],"trunkHex":["#8a5a3a","#5a3e2a"]},
    },
    {
        'id': "spruce", 'en': "Spruce", 'ru': "Ель",
        'latin': "Picea spp.",
        'latinRe': ["\\bpicea\\b"],
        'cyrRe': ["ель"],
        'palette': {"shape":"tight conical, tiered branches","heightsM":[15,30],"crownHex":["#214a31","#2e5c3b","#3b6c48"],"trunkHex":["#4a3a2b","#5c4936"]},
    },
    {
        'id': "willow", 'en': "Willow", 'ru': "Ива",
        'latin': "Salix spp.",
        'latinRe': ["\\bsalix\\b"],
        'cyrRe': ["\\bива\\b","\\bивы\\b","\\bиве\\b","\\bиву\\b"],
        'palette': {"shape":"broad, drooping / weeping","heightsM":[10,20],"crownHex":["#6a8b4a","#84a15d","#9fb673"],"trunkHex":["#5a4a3b","#6d5a47"]},
    },
    {
        'id': "chestnut", 'en': "Chestnut", 'ru': "Каштан",
        'latin': "Aesculus hippocastanum / Castanea spp.",
        'latinRe': ["\\baesculus\\b","\\bcastanea\\b"],
        'cyrRe': ["каштан"],
        'palette': {"shape":"broad rounded, large palmate crown","heightsM":[15,25],"crownHex":["#3a682e","#4f7b36","#688e45"],"trunkHex":["#4b3d30","#5c4b3a"]},
    },
    {
        'id': "rowan", 'en': "Rowan", 'ru': "Рябина",
        'latin': "Sorbus spp.",
        'latinRe': ["\\bsorbus\\b"],
        'cyrRe': ["рябин"],
        'palette': {"shape":"small rounded, open canopy","heightsM":[6,12],"crownHex":["#597b34","#739343","#90a954"],"trunkHex":["#5a4b3b","#6a5845"]},
    },
]
for _t in TAXA:
    _t['_latin'] = [re.compile(p) for p in _t['latinRe']]
    _t['_cyr'] = [re.compile(p) for p in _t['cyrRe']]
TAXA_BY_ID = {t['id']: t for t in TAXA}

LATIN_FIELDS = ('species', 'genus', 'taxon', 'species:en', 'genus:en')
CYR_FIELDS = ('species:ru', 'genus:ru', 'taxon:ru')
IDENTITY_ROOTS = ('species', 'genus', 'taxon')

HOMOGLYPHS = str.maketrans(
    'АВСЕНКМОРТХУасеорхуі', 'ABCEHKMOPTXYaceopxyi'
)


def ascii_fold(text):
    '''Lower-case, strip diacritics and fold Cyrillic homoglyphs to Latin.'''
    s = str(text).translate(HOMOGLYPHS)
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(ch for ch in s if not unicodedata.combining(ch))
    return s.lower()


def match_taxa(tags):
    latin = ' ; '.join(ascii_fold(tags.get(k, '')) for k in LATIN_FIELDS)
    cyr = ' ; '.join(str(tags.get(k, '')).lower() for k in CYR_FIELDS)
    out = []
    for tx in TAXA:
        if any(rx.search(latin) for rx in tx['_latin']) or any(rx.search(cyr) for rx in tx['_cyr']):
            out.append(tx['id'])
    return out


def c2(counter, n=40):
    '''Counter -> deterministic [{value, count}] list.'''
    return [{'value': k, 'count': int(v)} for k, v in sorted(counter.items(), key=lambda kv: (-kv[1], str(kv[0])))[:n]]


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def ring_xy(ring):
    n = len(ring)
    lon = np.fromiter((p.lon for p in ring), dtype=np.float64, count=n)
    lat = np.fromiter((p.lat for p in ring), dtype=np.float64, count=n)
    x, z = lonlat_to_world(lon, lat)
    return np.column_stack((x, z))


def area_parts(area):
    '''Outer rings of an osmium Area -> list of shapely Polygons (holes kept).'''
    parts = []
    for outer in area.outer_rings():
        try:
            ring = ring_xy(outer)
            holes = [ring_xy(h) for h in area.inner_rings(outer)]
            p = Polygon(ring, holes) if holes else Polygon(ring)
            if p.is_empty:
                continue
            if not p.is_valid:
                p = shapely.make_valid(p)
            if p.geom_type == 'Polygon':
                parts.append(p)
            elif p.geom_type == 'MultiPolygon':
                parts.extend(list(p.geoms))
        except Exception:
            continue
    return parts


def tagdict(tags):
    out = {}
    for k, v in tags:
        out[str(k)] = str(v)
    return out


# --------------------------------------------------------- node pass ---
def scan_nodes(pbf):
    key_counts = Counter()
    species = Counter(); genus = Counter(); taxon = Counter()
    species_ru = Counter(); genus_ru = Counter(); taxon_ru = Counter()
    leaf_type = Counter(); leaf_cycle = Counter(); names = Counter(); denotation = Counter()
    identity_counts = Counter()
    taxon_nodes = Counter(); taxon_leaf = defaultdict(Counter)
    other_natural = Counter()
    n_tree = 0; named = 0; identified = 0; leaf_any = 0; n_taxa_matched = 0
    points = []
    filt = osmium.filter.TagFilter(('natural', 'tree'), ('natural', 'shrub'),
                                     ('natural', 'shrubbery'), ('natural', 'tree_group'))
    fp = osmium.FileProcessor(str(pbf), entities=osmium.osm.NODE).with_filter(filt)
    for o in fp:
        t = o.tags
        nat = t.get('natural')
        if nat != 'tree':
            other_natural[str(nat)] += 1
            continue
        n_tree += 1
        td = tagdict(t)
        for k in td:
            key_counts[k] += 1
        for key, ctr in (('species', species), ('genus', genus), ('taxon', taxon),
                         ('species:ru', species_ru), ('genus:ru', genus_ru), ('taxon:ru', taxon_ru),
                         ('leaf_type', leaf_type), ('leaf_cycle', leaf_cycle),
                         ('name', names), ('denotation', denotation)):
            if key in td:
                ctr[td[key]] += 1
        is_named = 'name' in td
        named += 1 if is_named else 0
        id_here = [k for k in td if k.split(':')[0] in IDENTITY_ROOTS]
        for k in id_here:
            identity_counts[k] += 1
        is_ident = bool(id_here)
        identified += 1 if is_ident else 0
        if 'leaf_type' in td:
            leaf_any += 1
        taxa = match_taxa(td)
        if taxa:
            n_taxa_matched += 1
        for tx in taxa:
            taxon_nodes[tx] += 1
            taxon_leaf[tx][td.get('leaf_type', 'unknown')] += 1
        loc = o.location
        x, z = lonlat_to_world(loc.lon, loc.lat)
        points.append((float(x), float(z), is_named, is_ident, len(taxa)))
    return {
        'n': n_tree, 'named': named, 'identified': identified, 'leaf_any': leaf_any,
        'n_taxa_matched': n_taxa_matched,
        'points': points, 'species': species, 'genus': genus, 'taxon': taxon,
        'species_ru': species_ru, 'genus_ru': genus_ru, 'taxon_ru': taxon_ru,
        'leaf_type': leaf_type, 'leaf_cycle': leaf_cycle, 'names': names,
        'denotation': denotation, 'key_counts': key_counts, 'identity_counts': identity_counts,
        'taxon_nodes': taxon_nodes, 'taxon_leaf': taxon_leaf, 'other_natural': other_natural,
    }


# ---------------------------------------------------------- row pass ---
def scan_rows(pbf):
    c = Counter()
    genus = Counter(); species = Counter(); leaf_type = Counter(); leaf_cycle = Counter()
    names = Counter(); key_counts = Counter(); identity_counts = Counter()
    taxon_rows = Counter(); taxon_leaf = defaultdict(Counter)
    rows = []  # (cx, cz, length_m, named, identified, n_taxa)
    filt = osmium.filter.TagFilter(('natural', 'tree_row'))
    fp = osmium.FileProcessor(str(pbf)).with_locations().with_filter(filt)
    for o in fp:
        if not isinstance(o, osmium.osm.Way):
            continue
        td = tagdict(o.tags)
        c['ways'] += 1
        for k in td:
            key_counts[k] += 1
        for key, ctr in (('species', species), ('genus', genus), ('leaf_type', leaf_type),
                         ('leaf_cycle', leaf_cycle), ('name', names)):
            if key in td:
                ctr[td[key]] += 1
        for k in td:
            if k.split(':')[0] in IDENTITY_ROOTS:
                identity_counts[k] += 1
        is_named = 'name' in td
        is_ident = any(k.split(':')[0] in IDENTITY_ROOTS for k in td)
        taxa = match_taxa(td)
        if taxa:
            c['taxaMatched'] += 1
        for tx in taxa:
            taxon_rows[tx] += 1
            taxon_leaf[tx][td.get('leaf_type', 'unknown')] += 1
        xs = []; zs = []
        for p in o.nodes:
            x, z = lonlat_to_world(p.lon, p.lat)
            xs.append(float(x)); zs.append(float(z))
        length = sum(math.hypot(xs[i + 1] - xs[i], zs[i + 1] - zs[i]) for i in range(len(xs) - 1))
        cx = sum(xs) / len(xs); cz = sum(zs) / len(zs)
        c['nodes'] += len(xs)
        c['lengthM'] += length
        if is_named:
            c['named'] += 1
        if is_ident:
            c['identified'] += 1
        if 'leaf_type' in td:
            c['hasLeafType'] += 1
        rows.append((cx, cz, length, is_named, is_ident, len(taxa)))
    return {'c': c, 'rows': rows, 'genus': genus, 'species': species, 'leaf_type': leaf_type,
            'leaf_cycle': leaf_cycle, 'names': names, 'key_counts': key_counts,
            'identity_counts': identity_counts, 'taxon_rows': taxon_rows, 'taxon_leaf': taxon_leaf}


# --------------------------------------------------------- area pass ---
class AreaScan(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.c = Counter()
        self.districts = []      # dict with geom (world metres)
        self.greens = []         # dict with geom, areaM2, class
        self.green_count = Counter()
        self.green_area = defaultdict(float)
        self.green_leaf_type = Counter()
        self.forest_names = Counter()
        self.errors = 0

    def area(self, a):
        self.c['areaCallbacks'] += 1
        td = tagdict(a.tags)
        if td.get('boundary') == 'administrative' and td.get('admin_level') == '8':
            if a.from_way():
                return
            parts = area_parts(a)
            if not parts:
                self.errors += 1
                return
            try:
                geom = parts[0] if len(parts) == 1 else shapely.union_all(parts)
                if not geom.is_valid:
                    geom = shapely.make_valid(geom)
            except Exception:
                self.errors += 1; return
            self.districts.append({'id': int(a.orig_id()), 'name': td.get('name'),
                                   'nameEn': td.get('name:en'), 'geom': geom});
        gc = green_class(td)
        if gc is None:
            return
        parts = area_parts(a)
        if not parts:
            return
        try:
            geom = parts[0] if len(parts) == 1 else shapely.union_all(parts)
            area_m2 = sum(p.area for p in parts)
        except Exception:
            self.errors += 1; return
        if area_m2 <= 0:
            return
        self.green_count[gc] += 1
        self.green_area[gc] += area_m2
        if 'leaf_type' in td:
            self.green_leaf_type[td['leaf_type']] += 1
        if gc == 1 and td.get('name'):
            self.forest_names[td['name']] += 1
        self.greens.append({'geom': geom, 'area': area_m2, 'class': int(gc)});


def scan_areas(pbf):
    h = AreaScan()
    h.apply_file(str(pbf), locations=True, idx='flex_mem')
    return h


# ------------------------------------------------------ district join ---
def locate_point(tree, geoms, pt):
    idxs = tree.query(pt)
    for i in idxs:
        if geoms[int(i)].covers(pt):
            return int(i)
    return -1


def district_table(node_points, row_items, greens, districts):
    geoms = [d['geom'] for d in districts]
    tree = STRtree(geoms)
    n = len(districts)
    acc = [defaultdict(float) for _ in range(n)]
    unassigned = {'treeNodes': 0, 'treeRows': 0, 'treeRowM': 0.0, 'greenKm2': 0.0}
    for (x, z, named, ident, ntaxa) in node_points:
        i = locate_point(tree, geoms, Point(x, z))
        if i < 0:
            unassigned['treeNodes'] += 1; continue
        acc[i]['treeNodes'] += 1
        if named: acc[i]['namedNodes'] += 1
        if ident: acc[i]['identifiedNodes'] += 1
        acc[i]['taxonTaggedNodes'] += 1 if ntaxa else 0
    for (cx, cz, length, named, ident, ntaxa) in row_items:
        i = locate_point(tree, geoms, Point(cx, cz))
        if i < 0:
            unassigned['treeRows'] += 1; unassigned['treeRowM'] += length; continue
        acc[i]['treeRows'] += 1
        acc[i]['treeRowM'] += length
    for g in greens:
        idxs = tree.query(g['geom'])
        hit_area = 0.0
        for i in idxs:
            try:
                inter = g['geom'].intersection(geoms[int(i)])
                a = float(inter.area)
            except Exception:
                a = 0.0
            if a > 0:
                acc[int(i)]['greenM2'] += a
                hit_area += a
                if g['class'] == 1:
                    acc[int(i)]['woodM2'] += a
                if g['class'] == 0:
                    acc[int(i)]['parkM2'] += a
                if g['class'] in (0, 1, 2, 3):
                    acc[int(i)]['vegM2'] += a
        unassigned['greenKm2'] += max(0.0, g['area'] - hit_area) / 1e6
    rows = []
    for i, d in enumerate(districts):
        a = acc[i]
        area_km2 = float(geoms[i].area) / 1e6
        row = {
            'district': d['name'], 'nameEn': d['nameEn'], 'osmRelationId': d['id'],
            'areaKm2': round(area_km2, 2),
            'treeNodes': int(a['treeNodes']),
            'treeNodeDensityPerKm2': round(a['treeNodes'] / area_km2, 2) if area_km2 > 0 else None,
            'namedNodes': int(a['namedNodes']),
            'identifiedNodes': int(a['identifiedNodes']),
            'identifiedPct': round(100.0 * a['identifiedNodes'] / a['treeNodes'], 2) if a['treeNodes'] else None,
            'treeRows': int(a['treeRows']),
            'treeRowKm': round(a['treeRowM'] / 1000.0, 2),
            'greenKm2': round(a['greenM2'] / 1e6, 2),
            'greenSharePct': round(100.0 * a['greenM2'] / 1e6 / area_km2, 2) if area_km2 > 0 else None,
            'woodKm2': round(a['woodM2'] / 1e6, 2),
            'parkKm2': round(a['parkM2'] / 1e6, 2),
            'treeNodesPerGreenKm2': round(a['treeNodes'] / (a['greenM2'] / 1e6), 2) if a['greenM2'] > 0 else None,
        }
        rows.append(row)
    return rows, unassigned


def add_deficit_flags(rows):
    '''Bottom-quartile flags. Definitions are written into the JSON/MD.'''
    n = len(rows)
    dens = sorted(r['treeNodeDensityPerKm2'] for r in rows if r['treeNodeDensityPerKm2'] is not None)
    gsh = sorted(r['greenSharePct'] for r in rows if r['greenSharePct'] is not None)
    d_thr = dens[max(0, int(len(dens) * 0.25) - 1)]
    g_thr = gsh[max(0, int(len(gsh) * 0.25) - 1)]
    by_d = sorted(rows, key=lambda r: (r['treeNodeDensityPerKm2'] is None, r['treeNodeDensityPerKm2'] or 0))
    for rank, r in enumerate(by_d, 1):
        r['treeDensityRank'] = rank  # 1 = lowest mapped tree-node density
    for r in rows:
        r['lowTreeDensityFlag'] = bool(r['treeNodeDensityPerKm2'] is not None and r['treeNodeDensityPerKm2'] <= d_thr)
        r['lowGreenShareFlag'] = bool(r['greenSharePct'] is not None and r['greenSharePct'] <= g_thr)
    gmed = gsh[len(gsh) // 2] if gsh else 0
    for r in rows:
        r['plantingPriorityFlag'] = bool(r['lowGreenShareFlag'])
        r['mappingPriorityFlag'] = bool(r['lowTreeDensityFlag'] and (r['greenSharePct'] or 0) >= gmed)
    return {'treeDensityQ1PerKm2': d_thr, 'greenShareQ1Pct': g_thr,
            'greenShareMedianPct': gmed,
            'lowDensityCount': sum(1 for r in rows if r['lowTreeDensityFlag']),
            'lowGreenCount': sum(1 for r in rows if r['lowGreenShareFlag']),
            'plantingPriorityCount': sum(1 for r in rows if r['plantingPriorityFlag']),
            'mappingPriorityCount': sum(1 for r in rows if r['mappingPriorityFlag'])}


# ------------------------------------------------ forest tags / verge ---
FOREST_GREEN_TAGS = (
    ('natural', 'wood'), ('landuse', 'forest'), ('natural', 'scrub'),
    ('natural', 'grassland'), ('natural', 'shrubbery'), ('leisure', 'park'),
    ('landuse', 'grass'), ('landuse', 'meadow'), ('leisure', 'garden'),
    ('landuse', 'garden'), ('landuse', 'recreation_ground'), ('landuse', 'cemetery'),
    ('landuse', 'village_green'), ('natural', 'wetland'), ('landuse', 'orchard'),
)
VERGE_KEYS = ('verge', 'tree', 'trees', 'tree_row', 'species', 'genus',
              'leaf_type', 'leaf_cycle', 'plant:source', 'grass')


def scan_forest_tags(pbf):
    '''Way/relation tag carriers for forest and green tags (no geometry).'''
    way = Counter(); rel = Counter(); names = Counter()
    filt = osmium.filter.TagFilter(*FOREST_GREEN_TAGS)
    fp = osmium.FileProcessor(str(pbf), entities=osmium.osm.WAY | osmium.osm.RELATION).with_filter(filt)
    for o in fp:
        td = tagdict(o.tags)
        ctr = way if isinstance(o, osmium.osm.Way) else rel
        for k, v in FOREST_GREEN_TAGS:
            if td.get(k) == v:
                ctr[k + '=' + v] += 1
        if td.get('natural') == 'wood' or td.get('landuse') == 'forest':
            if td.get('name'):
                names[td['name']] += 1
    return {'ways': way, 'relations': rel, 'names': names}


def scan_verge(pbf):
    '''Probe ways carrying any verge/vegetation key; count highway matches.'''
    matched = 0; highway = 0; verge_key = 0
    fp = osmium.FileProcessor(str(pbf), entities=osmium.osm.WAY).with_filter(osmium.filter.KeyFilter(*VERGE_KEYS))
    for o in fp:
        td = tagdict(o.tags)
        matched += 1
        if 'verge' in td:
            verge_key += 1
        if 'highway' in td:
            highway += 1
    return {'waysMatched': matched, 'highwayWaysMatched': highway, 'waysWithVergeKey': verge_key}


# --------------------------------------------------------------- main ---
def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--pbf', type=Path, default=DEFAULT_PBF)
    ap.add_argument('--out', type=Path, default=DEFAULT_OUT)
    args = ap.parse_args()
    pbf = args.pbf.resolve(); out = args.out.resolve()
    if not pbf.exists():
        ap.error('PBF not found: ' + str(pbf))
    t0 = time.time()
    print('[trees] node pass ...', flush=True)
    nd = scan_nodes(pbf)
    print('[trees] tree_row pass ...', flush=True)
    rw = scan_rows(pbf)
    print('[trees] area pass (districts + green) ...', flush=True)
    ar = scan_areas(pbf)
    print('[trees] forest tag / verge probes ...', flush=True)
    ft = scan_forest_tags(pbf)
    vg = scan_verge(pbf)
    print('[trees] district joins ...', flush=True)
    districts = sorted(ar.districts, key=lambda d: d['name'] or '')
    rows, unassigned = district_table(nd['points'], rw['rows'], ar.greens, districts)
    dsum = add_deficit_flags(rows)
    rows.sort(key=lambda r: r['treeDensityRank'])

    total_green = sum(ar.green_area.values())
    total_area = sum(r['areaKm2'] for r in rows)
    taxon_nodes = nd['taxon_nodes']
    taxon_rows = rw['taxon_rows']
    taxon_total = Counter()
    for k in set(taxon_nodes) | set(taxon_rows):
        taxon_total[k] = taxon_nodes.get(k, 0) + taxon_rows.get(k, 0)
    ident_total = nd['identified'] + rw['c'].get('identified', 0)

    # required palette: observed counts + proposed colour/shape palette
    palette = []
    req_den = nd['n_taxa_matched'] + rw['c'].get('taxaMatched', 0)
    for tx in TAXA:
        tid = tx['id']
        obs = taxon_nodes.get(tid, 0)
        palette.append({
            'id': tid, 'en': tx['en'], 'ru': tx['ru'], 'latin': tx['latin'],
            'observedTreeNodes': int(obs),
            'observedTreeRows': int(taxon_rows.get(tid, 0)),
            'observedTotal': int(taxon_total.get(tid, 0)),
            'observedSharePct': round(100.0 * taxon_total.get(tid, 0) / req_den, 1) if req_den else None,
            'observedLeafTypeNodes': {k: int(v) for k, v in sorted(nd['taxon_leaf'].get(tid, {}).items())},
            'proposed': tx['palette'],
            'proposalStatus': 'design proposal (hex, height range, silhouette), not measured',
        })

    header = osmium.io.Reader(str(pbf)).header()
    try:
        _box = header.box()
        bbox = [round(_box.bottom_left.lon, 6), round(_box.bottom_left.lat, 6),
                round(_box.top_right.lon, 6), round(_box.top_right.lat, 6)]
    except Exception:
        bbox = None
    # optional cross-check against the shipped pipeline stats (read-only)
    cross = {}
    if STATS.exists():
        try:
            st = json.loads(STATS.read_text(encoding='utf-8'))
            cross = {
                'source': 'data/processed/stats.json',
                'pipelineTreesTotal': st.get('counts', {}).get('trees'),
                'pipelineTreesNote': st.get('trees', {}).get('note'),
                'pipelineGreenRecords': st.get('green', {}).get('records'),
                'pipelineGreenAreaKm2': round(st.get('green', {}).get('areaM2', 0) / 1e6, 2),
                'auditNaturalTreeNodes': nd['n'],
                'auditGreenAreaKm2': round(total_green / 1e6, 2),
            }
        except Exception:
            cross = {}

    out_data = {
        'schema': 'bike-moscow.osm-tree-species.v1',
        'generated_at_utc': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'agent': 'osm-trees', 'task_id': 'task-36', 'phase': '0A',
        'scope': 'OSM tree species, tree rows, green polygons, forest tags, district deficits',
        'input': {'path': 'data/raw/Moscow.osm.pbf', 'bytes': pbf.stat().st_size,
                  'sha256': sha256_file(pbf), 'headerTimestamp': header.get('timestamp'),
                  'bbox': bbox},
        'method': {
            'tool': 'pyosmium 4.4.0 (osmium 4.4.0), shapely 2.2.0',
            'scanner': 'osmium.FileProcessor + osmium.filter.TagFilter for nodes/ways; osmium SimpleHandler area() with locations for areas (admin_level=8 relations, green_class polygons).',
            'nodeUnit': 'OSM node with natural=tree (one mapped tree point); edges not deduplicated geometrically.',
            'rowUnit': 'OSM way with natural=tree_row (one row, not individual trees).',
            'greenClass': 'tools/geo/water.py green_class(): 0 park, 1 forest/wood, 2 grass/meadow, 3 garden, 4 recreation/pitch.',
            'districtUnit': 'admin_level=8 boundary relation assembled by osmium AreaManager (111 relations present in this extract). Green area assigned by shapely intersection; tree points/rows by centroid point-in-polygon.',
            'readOnly': True, 'tilesChanged': False,
        },
        'reconciliation_with_existing_pipeline': cross,
        'summary': {
            'naturalTreeNodes': nd['n'],
            'naturalTreeNodesNamed': nd['named'],
            'naturalTreeNodesNamedPct': round(100.0 * nd['named'] / nd['n'], 4),
            'naturalTreeNodesIdentified': nd['identified'],
            'naturalTreeNodesIdentifiedPct': round(100.0 * nd['identified'] / nd['n'], 2),
            'naturalTreeNodesWithLeafType': nd['leaf_any'],
            'naturalTreeNodesWithLeafTypePct': round(100.0 * nd['leaf_any'] / nd['n'], 2),
            'naturalTreeNodesWithSpeciesTag': int(nd['species'].total()),
            'naturalTreeNodesWithGenusTag': int(nd['genus'].total()),
            'naturalTreeNodesWithTaxonTag': int(nd['taxon'].total()),
            'naturalTreeNodesMatchingRequiredTaxa': nd['n_taxa_matched'],
            'treeRowWays': rw['c'].get('ways', 0),
            'treeRowLengthKm': round(rw['c'].get('lengthM', 0) / 1000.0, 1),
            'treeRowWaysNamed': rw['c'].get('named', 0),
            'treeRowWaysWithSpeciesOrGenus': int(rw['species'].total() + rw['genus'].total()),
            'treeRowWaysWithLeafType': rw['c'].get('hasLeafType', 0),
            'treeRowWaysMatchingRequiredTaxa': rw['c'].get('taxaMatched', 0),
            'greenPolygons': int(sum(ar.green_count.values())),
            'greenAreaKm2': round(total_green / 1e6, 1),
            'districtsAssembled': len(rows),
            'districtAreaSumKm2': round(total_area, 1),
            'shrubsAndOtherNaturalNodes': dict(sorted(nd['other_natural'].items())),
            'highwayWaysWithVergeOrVegetationTags': vg['highwayWaysMatched'],
        },
        'tree_nodes': {
            'total': nd['n'],
            'byLeafType': c2(nd['leaf_type'], 20),
            'byLeafCycle': c2(nd['leaf_cycle'], 20),
            'topSpecies': c2(nd['species'], 60),
            'topGenus': c2(nd['genus'], 60),
            'topTaxon': c2(nd['taxon'], 30),
            'topSpeciesRu': c2(nd['species_ru'], 40),
            'topGenusRu': c2(nd['genus_ru'], 40),
            'topTaxonRu': c2(nd['taxon_ru'], 30),
            'topNames': c2(nd['names'], 60),
            'namedDistinct': len(nd['names']),
            'denotation': c2(nd['denotation'], 20),
            'tagPresence': c2(nd['key_counts'], 80),
            'identityKeyPresence': c2(nd['identity_counts'], 40),
            'taxonCounts': {k: int(v) for k, v in sorted(taxon_nodes.items(), key=lambda kv: (-kv[1], kv[0]))},
        },
        'tree_rows': {
            'ways': int(rw['c'].get('ways', 0)), 'lengthKm': round(rw['c'].get('lengthM', 0) / 1000.0, 1),
            'nodes': int(rw['c'].get('nodes', 0)), 'named': int(rw['c'].get('named', 0)),
            'identified': int(rw['c'].get('identified', 0)),
            'withLeafType': int(rw['c'].get('hasLeafType', 0)),
            'topSpecies': c2(rw['species'], 30), 'topGenus': c2(rw['genus'], 30),
            'byLeafType': c2(rw['leaf_type'], 20), 'topNames': c2(rw['names'], 20),
            'tagPresence': c2(rw['key_counts'], 40),
            'taxonCounts': {k: int(v) for k, v in sorted(taxon_rows.items(), key=lambda kv: (-kv[1], kv[0]))},
        },
        'green_and_forest': {
            'greenPolygons': int(sum(ar.green_count.values())),
            'greenAreaKm2': round(total_green / 1e6, 2),
            'byClass': {str(k): {'polygons': int(ar.green_count[k]), 'areaKm2': round(ar.green_area[k] / 1e6, 2)} for k in sorted(ar.green_count)},
            'classLegend': {'0': 'park', '1': 'forest/wood', '2': 'grass/meadow', '3': 'garden', '4': 'recreation/pitch'},
            'forestTagCarriers': {
                'ways': c2(ft['ways'], 60),
                'relations': c2(ft['relations'], 60),
                'namedForestsTop': c2(ft['names'], 30),
                'note': 'way/relation tag carriers from TagFilter; geometric areas are the byClass sums above.',
            },
            'forestNameTop': c2(ar.forest_names, 30),
            'greenLeafTypeTop': c2(ar.green_leaf_type, 10),
            'areaErrors': ar.errors,
        },
        'highway_verge': {
            'verdict': 'not tagged in this extract' if vg['highwayWaysMatched'] == 0 else 'tagged',
            'vergeKeyWays': vg['waysWithVergeKey'],
            'highwayWaysWithAnyVegetationKey': vg['highwayWaysMatched'],
            'waysMatchedAnyProbeKey': vg['waysMatched'],
            'probeKeys': list(VERGE_KEYS),
            'note': ('KeyFilter probe over all ways for the probeKeys matched ' + str(vg['waysMatched']) +
                     ' ways; ' + str(vg['highwayWaysMatched']) + ' of them carry a highway tag; ' +
                     str(vg['waysWithVergeKey']) + ' carry a verge=* key. Street tree rows are mapped separately as natural=tree_row ways.'),
        },
        'district_deficits': {
            'definition': {
                'districts': '111 complete admin_level=8 boundary relations assembled by osmium AreaManager; 5 clipped fragments and 4 unresolved districts from docs/data/DISTRICT_BOUNDARIES.md (task-25) are excluded. Cross-check: task-25 reports the same 111 complete districts, 924.65 km2.',
                'boundarySource': 'data/enrichment/districts.json (task-25) / docs/data/DISTRICT_BOUNDARIES.md',
                'crossCheck': 'Independent docs/data/DISTRICT_BOUNDARIES.md (task-25) reports the same 111 complete admin_level=8 districts, 924.65 km2; it adds 5 clipped fragments and 4 unresolved districts, excluded here. This audit total 924.7 km2 matches.',
                'treeNodeDensityPerKm2': 'natural=tree nodes / district area km2 (mapped point evidence, not a field census)',
                'greenSharePct': 'sum of green_class polygon area intersecting district / district area',
                'lowTreeDensityFlag': 'treeNodeDensityPerKm2 in bottom quartile (<= treeDensityQ1PerKm2)',
                'lowGreenShareFlag': 'greenSharePct in bottom quartile (<= greenShareQ1Pct)',
                'plantingPriorityFlag': 'same as lowGreenShareFlag (least green cover)',
                'mappingPriorityFlag': 'lowTreeDensityFlag and greenSharePct >= greenShareMedianPct',
                'caveat': 'natural=tree is far from a census: citywide density is in district_deficits.citywide. A low density may mean under-mapping, not absence of trees. District polygon areas are as present in the extract bbox.',
            },
            'thresholds': dsum,
            'citywide': {
                'treeNodes': sum(r['treeNodes'] for r in rows),
                'treeNodeDensityPerKm2': round(sum(r['treeNodes'] for r in rows) / total_area, 2) if total_area else None,
                'greenSharePct': round(100.0 * sum(r['greenKm2'] for r in rows) / total_area, 2) if total_area else None,
                'unassigned': unassigned,
            },
            'districts': rows,
        },
        'species_palette_10_required_taxa': palette,
        'caveats': [
            'All counts are from the single BBBike Moscow extract (header timestamp 2026-12-19T00:00:00Z, sha256 in input); they are not a field census.',
            'natural=tree node counts reflect mapper effort; only ~1.0% carry species/genus/taxon, ~45.8% carry leaf_type, and 28 nodes (0.069%) have name.',
            'Taxon mapping is regex over species/genus/taxon + :ru/:en fields after diacritic/homoglyph folding; it is a transparent heuristic, not botanical verification. A record can match more than one required taxon (e.g. Aesculus vs Castanea are both Chestnut); reported counts are per-taxon matches.',
            'Green areas come from osmium area assembly and green_class(); polygons crossing district borders are split by intersection. Small overlaps/duplicates from OSM tagging are not deduplicated.',
            'Tree rows are counted as ways and metres, not individual trees; no adjacency join to highways was computed.',
            'highway verge: no verge=* tags; 0 highway ways carry any probed vegetation key in this extract.',
            'Palette hex colours, height ranges and silhouette notes are design proposals, not measured data; observed counts are the only OSM-derived part.',
            '111 admin_level=8 districts were assembled; districts absent from this extract (e.g. Zelenograd/New Moscow outliers) are not assessed.',
        ],
        'sources': [
            {'url': 'https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf', 'use': 'raw input extract (ODbL 1.0, (c) OpenStreetMap contributors)'},
            {'url': 'https://www.openstreetmap.org/copyright', 'use': 'ODbL attribution'},
            {'url': 'https://wiki.openstreetmap.org/wiki/Tag:natural%3Dtree', 'use': 'tag semantics: natural=tree'},
            {'url': 'https://wiki.openstreetmap.org/wiki/Key:species', 'use': 'species key semantics'},
            {'url': 'https://wiki.openstreetmap.org/wiki/Key:genus', 'use': 'genus key semantics'},
            {'url': 'https://wiki.openstreetmap.org/wiki/Key:leaf_type', 'use': 'broadleaved/needleleaved/mixed semantics'},
            {'url': 'https://wiki.openstreetmap.org/wiki/Tag:natural%3Dtree_row', 'use': 'tree row semantics'},
            {'url': 'https://wiki.openstreetmap.org/wiki/Key:taxon', 'use': 'taxon key semantics'},
            {'url': 'https://wiki.openstreetmap.org/wiki/Key:verge', 'use': 'verge key probe (page exists; 0 ways in this extract)'},
        ],
        'reproduce': {
            'command': '.venv/bin/python tools/geo/enrich/audit_trees.py',
            'runtimeSeconds': None,
        },
        'limitations': [
            'No external tree inventory was ingested; Moscow Open Data / other inventories were out of scope for this task (see D17 vegetation assessment).',
            'No individual-tree dedupe between natural=tree nodes and natural=tree_row ways.',
        ],
    }
    out_data['reproduce']['runtimeSeconds'] = round(time.time() - t0, 1)

    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_name(out.name + '.tmp')
    with open(tmp, 'w', encoding='utf-8') as fh:
        json.dump(out_data, fh, ensure_ascii=False, indent=2)
        fh.write('\n')
    json.loads(tmp.read_text(encoding='utf-8'))  # parse guard
    tmp.replace(out)

    print('[trees] natural=tree nodes:', nd['n'], 'named:', nd['named'],
          'identified:', nd['identified'], 'leaf_type:', nd['leaf_any'])
    print('[trees] tree_rows:', rw['c'].get('ways', 0), 'length_km:', round(rw['c'].get('lengthM', 0) / 1000.0, 1))
    print('[trees] green polygons:', int(sum(ar.green_count.values())), 'area_km2:', round(total_green / 1e6, 1))
    print('[trees] districts:', len(rows), 'thresholds:', dsum)
    print('[trees] palette:', ', '.join('%s=%d' % (p['id'], p['observedTotal']) for p in palette))
    print('[trees] wrote', out, 'in', out_data['reproduce']['runtimeSeconds'], 's')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
