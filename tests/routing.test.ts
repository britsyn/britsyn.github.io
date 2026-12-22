import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { decodeRoutingGraph, findRoute } from '../src/gameplay/routing.ts';
import { latLonToWorld } from '../src/geo/coords.ts';

const raw = JSON.parse(fs.readFileSync('public/world/routing.json','utf8'));
const graph = decodeRoutingGraph(raw);
const [sx, sz] = latLonToWorld(55.75373, 37.62076);

test('routing graph is a valid compact connected component', () => {
  assert.equal(graph.nodeCount, raw.nodeCount); assert.ok(graph.nodeCount > 200000);
  assert.equal(graph.nodes.length, graph.nodeCount * 2);
  assert.equal(graph.offsets.length, graph.nodeCount + 1);
  assert.equal(graph.offsets[0], 0); assert.equal(graph.offsets[graph.nodeCount], graph.to.length);
  assert.equal(graph.to.length, graph.cost.length); assert.equal(raw.stats.droppedDisconnectedNodes >= 0, true);
});

test('A* finds plausible bike routes across Moscow from Red Square', () => {
  const targets = [['VDNKh',55.82628,37.63761,7000,12000],['Gorky',55.7292,37.6008,2000,5000],['MSU',55.70306,37.53056,7000,12000],['Luzhniki',55.71574,37.55377,5000,10000],['Ostankino',55.81972,37.61167,6000,12000]];
  for (const [name, lat, lon, lo, hi] of targets as [string,number,number,number,number][]) {
    const [tx, tz] = latLonToWorld(lat, lon);
    const r = findRoute(graph, sx, sz, tx, tz);
    assert.ok(r, name + ' reachable'); assert.ok(r!.path.length > 20, name + ' has path geometry');
    assert.ok(r!.distance >= lo && r!.distance <= hi, name + ' distance ' + Math.round(r!.distance));
    assert.ok(Number.isFinite(r!.distance) && r!.distance > 0); assert.ok(r!.startSnap < 300 && r!.endSnap < 600, name + ' endpoints snap near');
    for (const p of r!.path) assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]));
  }
});
