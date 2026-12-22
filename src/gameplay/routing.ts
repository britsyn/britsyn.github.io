import type { Vec2 } from '../types';

export interface RoutingGraph { nodeCount: number; nodes: Int32Array; offsets: Uint32Array; to: Uint32Array; cost: Float32Array; }
export interface RouteResult { path: Vec2[]; distance: number; cost: number; startNode: number; endNode: number; startSnap: number; endSnap: number; target: Vec2; }

let graphPromise: Promise<RoutingGraph> | null = null;

/** Decode the compact CSR graph produced by tools/geo/build_routing.py. Coordinates are decimetres. */
export function decodeRoutingGraph(json: any): RoutingGraph {
  return { nodeCount: json.nodeCount | 0, nodes: Int32Array.from(json.nodes), offsets: Uint32Array.from(json.offsets), to: Uint32Array.from(json.to), cost: Float32Array.from(json.cost) };
}

export function loadRoutingGraph(url = '/world/routing.json'): Promise<RoutingGraph> {
  if (!graphPromise) graphPromise = fetch(url).then(r => { if (!r.ok) throw new Error('routing graph HTTP ' + r.status); return r.json(); }).then(decodeRoutingGraph).catch(e => { graphPromise = null; throw e; });
  return graphPromise;
}

function nearestNode(graph: RoutingGraph, x: number, z: number): { index: number; distance: number } {
  const n = graph.nodes; let best = Infinity, bi = 0;
  for (let i = 0; i < graph.nodeCount; i++) { const dx = n[i * 2] / 10 - x, dz = n[i * 2 + 1] / 10 - z; const d = dx * dx + dz * dz; if (d < best) { best = d; bi = i; } }
  return { index: bi, distance: Math.sqrt(best) };
}

/** A* over the bike-weighted city graph. Returns world-metre polyline or null if unreachable. */
export function findRoute(graph: RoutingGraph, fx: number, fz: number, tx: number, tz: number): RouteResult | null {
  const start = nearestNode(graph, fx, fz), end = nearestNode(graph, tx, tz);
  if (start.index === end.index) return { path: [[graph.nodes[start.index * 2] / 10, graph.nodes[start.index * 2 + 1] / 10]], distance: 0, cost: 0, startNode: start.index, endNode: end.index, startSnap: start.distance, endSnap: end.distance, target: [tx, tz] };
  const n = graph.nodeCount; const gScore = new Float32Array(n); gScore.fill(Infinity); const came = new Int32Array(n); came.fill(-1); const closed = new Uint8Array(n);
  const heapF: number[] = [], heapN: number[] = [];
  const push = (f: number, node: number) => { let i = heapF.length; heapF.push(f); heapN.push(node); while (i > 0) { const p = (i - 1) >> 1; if (heapF[p] <= f) break; heapF[i] = heapF[p]; heapN[i] = heapN[p]; i = p; } heapF[i] = f; heapN[i] = node; };
  const pop = (): number => { const node = heapN[0]; const lf = heapF.pop()!, ln = heapN.pop()!; if (heapF.length) { let i = 0; while (true) { let c = i * 2 + 1; if (c >= heapF.length) break; if (c + 1 < heapF.length && heapF[c + 1] < heapF[c]) c++; if (heapF[c] >= lf) break; heapF[i] = heapF[c]; heapN[i] = heapN[c]; i = c; } heapF[i] = lf; heapN[i] = ln; } return node; };
  const ex = graph.nodes[end.index * 2] / 10, ez = graph.nodes[end.index * 2 + 1] / 10;
  const h = (i: number): number => { const dx = graph.nodes[i * 2] / 10 - ex, dz = graph.nodes[i * 2 + 1] / 10 - ez; return Math.hypot(dx, dz); };
  gScore[start.index] = 0; push(h(start.index), start.index);
  let found = false;
  while (heapN.length) {
    const u = pop(); if (closed[u]) continue; if (u === end.index) { found = true; break; } closed[u] = 1;
    const gu = gScore[u], o0 = graph.offsets[u], o1 = graph.offsets[u + 1];
    for (let k = o0; k < o1; k++) { const v = graph.to[k]; if (closed[v]) continue; const ng = gu + graph.cost[k]; if (ng < gScore[v]) { gScore[v] = ng; came[v] = u; push(ng + h(v), v); } }
  }
  if (!found) return null;
  const ids: number[] = []; for (let u = end.index; u !== -1; u = came[u]) ids.push(u); ids.reverse();
  const path: Vec2[] = ids.map(i => [graph.nodes[i * 2] / 10, graph.nodes[i * 2 + 1] / 10]); let distance = 0;
  for (let i = 1; i < path.length; i++) distance += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  return { path, distance, cost: gScore[end.index], startNode: start.index, endNode: end.index, startSnap: start.distance, endSnap: end.distance, target: [tx, tz] };
}

export function routeDistanceTo(path: Vec2[], x: number, z: number): number {
  let best = Infinity; for (const p of path) { const d = Math.hypot(p[0] - x, p[1] - z); if (d < best) best = d; } return best;
}
