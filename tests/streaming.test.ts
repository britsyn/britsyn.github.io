import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { WorldStream } from '../src/world/streaming.ts';
import { CollisionWorld } from '../src/gameplay/collision.ts';
import { TerrainSampler } from '../src/world/terrain.ts';

const terrain = new TerrainSampler({ v:1, width:2, height:2, minX:-100, maxX:100, minZ:-100, maxZ:100, heights:[0,0,0,0], base:0, source:'test' });

test('WorldStream.dispose aborts an in-flight fetch and settles the pending request', async () => {
  const realFetch = globalThis.fetch; let aborted = false;
  globalThis.fetch = (_input: any, init?: any) => new Promise<Response>((_resolve, reject) => {
    const signal = init?.signal as AbortSignal | undefined;
    signal?.addEventListener('abort', () => { aborted = true; reject(new DOMException('Aborted', 'AbortError')); });
  });
  try {
    const world = new WorldStream(new THREE.Scene(), terrain, new CollisionWorld());
    const pending = world.requestTile(0, 0);
    await Promise.resolve(); assert.equal(aborted, false);
    world.dispose();
    assert.equal(await pending, null); assert.equal(aborted, true);
    assert.equal(world.tiles.size, 0); assert.equal(world.getStats().pending, 0);
    world.dispose(); // idempotent second call must not throw
    assert.equal(await world.requestTile(0, 0), null);
  } finally { globalThis.fetch = realFetch; }
});

test('WorldStream.prune radius follows viewRadius (low quality no longer keeps a radius-3 keep ring)', () => {
  const world = new WorldStream(new THREE.Scene(), terrain, new CollisionWorld());
  world.setViewRadius(1); // @ts-expect-error private field intentionally inspected by this regression test
  assert.equal(world.keepRadius, 2);
  world.setViewRadius(2); // @ts-expect-error private field intentionally inspected by this regression test
  assert.equal(world.keepRadius, 3);
  world.dispose();
});
