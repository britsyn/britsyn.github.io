import './style.css';
import * as THREE from 'three';
import { COLORS, QUALITY, STREAM_RADIUS, WORLD_ATTRIBUTION } from './config';
import { latLonToWorld, worldToLatLon, haversine } from './geo/coords';
import { START_PLACES, LANDMARKS } from './data/landmarks';
import { loadTerrain, type TerrainSampler } from './world/terrain';
import { CollisionWorld } from './gameplay/collision';
import { WorldStream } from './world/streaming';
import { BicyclePhysics, safeTeleportTarget, type DriveControls } from './gameplay/player';
import { RideCamera } from './gameplay/camera';
import { Input } from './gameplay/input';
import { CoverFlyover } from './gameplay/flyover';
import { LandingTransition } from './gameplay/landing';
import { createBikeRig, type BikeRig } from './world/bikeModel';
import { AtmosphereController, type AtmospherePresetName } from './render/atmosphere';
import { PostFX } from './render/postfx';
import { updateTileGeometryTime } from './world/tileGeometry';
import { setFacadeAnisotropy } from './render/facadeMaterials';
import { CityAudio } from './audio/audio';
import { loadRoutingGraph, findRoute, type RouteResult } from './gameplay/routing';
import { GameUI, type BeginAtRequest } from './ui/ui';
import { MinimapRenderer } from './ui/minimap';
import { attachTouchControls } from './ui/touch';
import { TrafficSystem } from './world/traffic';
import { PedestrianSystem } from './world/pedestrians';
import type { ViewMode } from './types';

declare global { interface Window { __bikeMoscow?: any } }

const canvas = document.getElementById('view') as HTMLCanvasElement;
const uiRoot = document.getElementById('ui') as HTMLElement;
const COARSE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const urlParams = new URLSearchParams(location.search);
const initialView: ViewMode = urlParams.get('view') === 'third' ? 'third' : 'first';
const QUALITY_PARAM = urlParams.get('quality');
const HIGH_QUALITY = QUALITY_PARAM === 'high';
const LOW_QUALITY = QUALITY_PARAM === 'low' || (COARSE && QUALITY_PARAM !== 'default' && QUALITY_PARAM !== 'high');
const ENV_PARAM = urlParams.get('env');
const ENVIRONMENT_ENABLED = ENV_PARAM === '1' ? true : ENV_PARAM === '0' ? false : !LOW_QUALITY;
const POSTFX_PARAM = urlParams.get('postfx');
const POSTFX_ENABLED = POSTFX_PARAM === '1' ? true : POSTFX_PARAM === '0' ? false : !LOW_QUALITY;
const ui = new GameUI(uiRoot, {
  onBeginAt: (req) => { void beginAt(req); },
  onToggleView: () => toggleView(),
  onToggleAudio: () => toggleAudio(),
  onShare: () => { void sharePlace(); },
  onRecover: () => recover(),
  onOpenMap: () => openMap(),
  onRouteTo: (req) => { void buildRouteTo(req); },
  onClearRoute: () => clearRoute(),
  onCycleTime: () => cycleTime(),
  onUserGesture: () => ensureAudio(),
});
ui.showLoader('Загружаем карту Москвы…');

type Phase = 'boot' | 'cover' | 'wait' | 'landing' | 'ride';
let phase: Phase = 'boot';
let view: ViewMode = initialView;
let renderer: THREE.WebGLRenderer; let scene: THREE.Scene; let terrain: TerrainSampler;
let collision: CollisionWorld; let world: WorldStream; let atmosphere: AtmosphereController | null = null;
let bikeRig: BikeRig | null = null; let audio: CityAudio | null = null; let postfx: PostFX | null = null; let audioStarted = false; let audioMuted = false;
let traffic: TrafficSystem | null = null; let pedestrians: PedestrianSystem | null = null; let lastLifeSync = 0;
const input = new Input(canvas);
const rideCamera = new RideCamera(); const camera = rideCamera.camera;
const physics = new BicyclePhysics(); const landing = new LandingTransition(); const flyover = new CoverFlyover();
const minimap = new MinimapRenderer();
let touchHandle: { dispose(): void } | null = null;
let activeRoute: RouteResult | null = null; let activeRouteName = ''; let routeToken = 0;
let currentPlaceName = 'Красная площадь'; let activeLandingName = '';
let landingFocus = { x: 0, z: 0 }; let landingDoneResolve: (() => void) | null = null;
let currentPixelRatio = Math.min(window.devicePixelRatio || 1, LOW_QUALITY ? 1 : HIGH_QUALITY ? 2 : 1.75);
let fps = 60; let framesThisSecond = 0; let fpsMark = performance.now(); let lastQualityDrop = 0; let qualityAdaptAt = 0;
let lastFrameAt = performance.now(); let lastFocusAt = 0; let lastPlaceCheck = 0; let lastUrlWrite = 0; let lastMiniMapAt = 0;
// QA-only aerial/elevated survey camera (MISSION V4). Overrides the ride/cover camera after the
// phase branch; does not alter normal gameplay when null.
let surveyPose: { x: number; z: number; height: number; yaw: number; pitch: number; fov: number } | null = null;
let surveyPrevRadius = STREAM_RADIUS;
let lastPointerHint = -1; let stuckSeconds = 0; let lastStuckToast = 0;
let readyResolve!: () => void; const readyPromise = new Promise<void>(r => { readyResolve = r; });
let atmosphereAppliedTime = 'afternoon'; let debugAdvancing = false;

function ensureAudio(): void {
  if (!audio) { audio = new CityAudio(); audio.setMuted(audioMuted); }
  if (!audioStarted) { audioStarted = true; void audio.start().then(() => audio?.setMuted(audioMuted)); }
}
function toggleAudio(): void {
  audioMuted = !audioMuted; ensureAudio(); audio?.setMuted(audioMuted); ui.setAudioMuted(audioMuted);
  ui.toast(audioMuted ? 'Звук выключен' : 'Звук включён');
}
function toggleView(): void {
  if (phase !== 'ride') return; view = view === 'first' ? 'third' : 'first';
  rideCamera.setView(view); ui.setViewMode(view); bikeRig?.setVisibleRider?.(view === 'third');
  ui.toast(view === 'first' ? 'Вид от первого лица' : 'Вид от третьего лица');
}
function setViewMode(v: ViewMode): void { view = v; rideCamera.setView(view); ui.setViewMode(view); }

function openMap(): void {
  if (phase !== 'ride' || ui.modal === 'map') return; input.exitLock(); ui.openMap();
  const paint = () => { if (ui.modal !== 'map') return; const c = document.getElementById('bigmap-canvas') as HTMLCanvasElement | null; if (c) minimap.drawBig(c, world, physics.state.x, physics.state.z, physics.state.yaw); };
  requestAnimationFrame(paint); window.setTimeout(paint, 900); window.setTimeout(paint, 2400);
}
function openMenu(): void { if (phase === 'ride' && !ui.modal) { input.exitLock(); ui.openMenu(timeLabel(atmosphere?.preset || 'afternoon')); } }
function timeLabel(p: AtmospherePresetName | string): string { return p === 'golden' ? 'Золотой час' : p === 'night' ? 'Ночь' : 'День'; }
function cycleTime(): void {
  if (!atmosphere) return; const p = atmosphere.cycle(); atmosphereAppliedTime = p; ui.setTimeLabel(p); ui.toast('Время суток: ' + timeLabel(p));
  if (ui.modal === 'menu') ui.openMenu(timeLabel(p));
}
function recover(): void {
  if (phase !== 'ride' || ui.isModalOpen()) return;
  if (physics.recover(collision)) { rideCamera.resetLook(); ui.toast('Вернулись на свободное место'); }
  else ui.toast('Свободное место не найдено — попробуйте ещё раз');
}
function clearRoute(): void {
  routeToken++; activeRoute = null; activeRouteName = ''; minimap.setRoute(null); ui.setRoute(null);
}
async function buildRouteTo(req: BeginAtRequest): Promise<void> {
  if (phase !== 'ride') return; const token = ++routeToken;
  ui.toast('Строим маршрут до ' + req.name + '…', 1200);
  try {
    const graph = await loadRoutingGraph();
    if (token !== routeToken || phase !== 'ride') return;
    const [tx, tz] = latLonToWorld(req.lat, req.lon);
    const res = findRoute(graph, physics.state.x, physics.state.z, tx, tz);
    if (!res) { ui.toast('Не удалось построить маршрут до этого места'); return; }
    activeRoute = res; activeRouteName = req.name; minimap.setRoute(res.path);
    ui.setRoute({ name: req.name, distance: res.distance, snap: res.startSnap });
    ui.toast('Маршрут: ' + (res.distance / 1000).toFixed(1) + ' км до «' + req.name + '» · линия на миникарте', 3200);
  } catch (err) { console.warn('route planner', err); if (token === routeToken) ui.toast('Не удалось загрузить дорожный граф'); }
}

function nearestStartName(lat: number, lon: number, maxM: number): string | null {
  let best = maxM, name: string | null = null;
  for (const p of START_PLACES) { const d = haversine(lat, lon, p.lat, p.lon); if (d < best) { best = d; name = p.ru; } }
  return name;
}
function initialRequestFromUrl(): BeginAtRequest | null {
  const lat = Number(urlParams.get('lat')), lon = Number(urlParams.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < 55.2 || lat > 56.3 || lon < 36.8 || lon > 38.5) return null;
  const hRaw = urlParams.get('h'); const h = hRaw === null ? NaN : Number(hRaw);
  let name = nearestStartName(lat, lon, 600);
  if (!name) { let best = 400; for (const l of LANDMARKS) { const d = haversine(lat, lon, l.lat, l.lon); if (d < best) { best = d; name = l.ru; } } }
  return { lat, lon, name: name || 'Ваше место', heading: Number.isFinite(h) ? h : undefined };
}
function headingDegFromYaw(yaw: number): number { return ((-yaw * 180 / Math.PI) % 360 + 360) % 360; }
function writeShareUrl(): void {
  if (phase !== 'ride') return; const p = worldToLatLon(physics.state.x, physics.state.z); const u = new URL(location.href);
  u.searchParams.set('lat', p.lat.toFixed(5)); u.searchParams.set('lon', p.lon.toFixed(5));
  u.searchParams.set('h', headingDegFromYaw(physics.state.yaw).toFixed(1)); u.searchParams.set('view', view);
  try { history.replaceState(null, '', u.toString()); } catch { /* file protocol still works without URL sync */ }
}
async function sharePlace(): Promise<void> {
  writeShareUrl(); const url = location.href;
  try { await navigator.clipboard.writeText(url); ui.toast('Ссылка на это место скопирована'); }
  catch { ui.toast('Скопируйте адрес из строки браузера'); }
}

function roadDistanceSq(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax, dz = bz - az; const l2 = dx * dx + dz * dz; if (l2 < 1e-9) return (px - ax) ** 2 + (pz - az) ** 2;
  let t = ((px - ax) * dx + (pz - az) * dz) / l2; t = Math.max(0, Math.min(1, t)); const qx = ax + dx * t, qz = az + dz * t; return (px - qx) ** 2 + (pz - qz) ** 2;
}
function nearestRoadLabel(x: number, z: number): string | null {
  let best = 45 * 45, name: string | null = null;
  for (const t of world.tiles.values()) { const ox = t.tx * 1024, oz = t.tz * 1024; if (ox > x + 330 || ox + 1024 < x - 330 || oz > z + 330 || oz + 1024 < z - 330) continue;
    for (const r of t.data.roads) { if (!r.n || r.p.length < 2) continue; for (let i = 0; i < r.p.length - 1; i++) { const d = roadDistanceSq(x, z, r.p[i][0] + ox, r.p[i][1] + oz, r.p[i + 1][0] + ox, r.p[i + 1][1] + oz); if (d < best) { best = d; name = r.n; } } }
  }
  return name;
}
function locationLabelAt(x: number, z: number): string {
  const ll = worldToLatLon(x, z); const start = nearestStartName(ll.lat, ll.lon, 360); if (start) return start;
  const road = nearestRoadLabel(x, z); if (road) return road;
  let best = 260, name: string | null = null; for (const l of LANDMARKS) { const d = haversine(ll.lat, ll.lon, l.lat, l.lon); if (d < best) { best = d; name = l.ru; } }
  return name || 'Москва';
}

function updateBikeRig(): void {
  if (!bikeRig) return; const s = physics.state; const visible = phase === 'landing' || phase === 'ride'; bikeRig.root.visible = visible; if (!visible) return;
  const gy = terrain.heightAt(s.x, s.z); bikeRig.root.position.set(s.x, gy + 0.012, s.z);
  bikeRig.root.rotation.order = 'YXZ'; bikeRig.root.rotation.set(0, s.yaw, s.lean);
  bikeRig.setSteer(s.steer * 0.62); bikeRig.setWheelSpin(s.distance); bikeRig.setPedaling(phase === 'ride' ? input.throttle : 0, Math.abs(s.speed));
  bikeRig.setVisibleRider?.(view === 'third');
}

function completeLanding(): void {
  phase = 'ride'; input.enabled = true; currentPlaceName = activeLandingName || currentPlaceName; ui.showHud(currentPlaceName); minimap.preloadOverview();
  { const mc = document.getElementById('minimap-canvas') as HTMLCanvasElement | null; if (mc) minimap.drawLocal(mc, world, physics.state.x, physics.state.z, physics.state.yaw, 430); }
  if (ui.isTouch()) { try { touchHandle?.dispose(); touchHandle = attachTouchControls(input, canvas, { onRecover: () => recover() }); } catch (err) { console.warn('touch controls', err); } }
  bikeRig?.setVisibleRider?.(view === 'third'); writeShareUrl(); lastPlaceCheck = 0; lastUrlWrite = performance.now();
  const r = landingDoneResolve; landingDoneResolve = null; r?.();
}

async function beginAt(req: BeginAtRequest): Promise<void> {
  if (phase === 'wait' || phase === 'landing' || phase === 'boot') return;
  const prevPhase = phase; const prevName = currentPlaceName; phase = 'wait'; input.enabled = false; input.exitLock(); ui.closeModal(); clearRoute();
  landing.cancel(); ui.showLoader('Летим: ' + req.name + '…');
  const [wx, wz] = latLonToWorld(req.lat, req.lon); landingFocus = { x: wx, z: wz };
  await world.ensureLoadedAround(wx, wz, 1);
  if (phase !== 'wait') return;
  if (!world.getTileAt(wx, wz)) {
    phase = prevPhase; if (prevPhase === 'cover') ui.showCover(); else { ui.showHud(prevName); input.enabled = true; }
    ui.toast('Для этого места пока нет данных карты — попробуйте другое'); return;
  }
  const [fx, fz] = safeTeleportTarget(collision, wx, wz, 350); let yaw = req.heading !== undefined ? -(req.heading * Math.PI / 180) : 0;
  if (req.heading === undefined && Math.hypot(fx - wx, fz - wz) > 18) { const dx = wx - fx, dz = wz - fz; yaw = Math.atan2(-dx, -dz); }
  physics.teleport(fx, fz, yaw); landingFocus = { x: fx, z: fz }; activeLandingName = req.name; currentPlaceName = req.name;
  // A local aerial approach: show the destination from above, then descend to eye height without flying across unloaded tiles.
  const gy = terrain.heightAt(wx, wz); camera.position.set(wx - 310, gy + 245, wz + 325); camera.up.set(0, 1, 0); camera.lookAt(wx, gy + 24, wz); camera.fov = 51; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const fromPos = camera.position.clone(), fromQuat = camera.quaternion.clone(), fromFov = camera.fov;
  setViewMode(view); rideCamera.update(0.016, physics.state, terrain, collision, false);
  const toPos = camera.position.clone(), toQuat = camera.quaternion.clone(), toFov = camera.fov;
  camera.position.copy(fromPos); camera.quaternion.copy(fromQuat); camera.fov = fromFov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  ui.showLanding(req.name); landing.begin(camera, toPos, toQuat, toFov, prevPhase === 'cover' ? 2.75 : 2.3); phase = 'landing';
  world.updateFocus(fx, fz);
  await new Promise<void>((resolve) => { landingDoneResolve = resolve; });
}

function maybeAdaptQuality(now: number): void {
  if (now < qualityAdaptAt) return;
  if (fps < 28 && now - lastQualityDrop > 6000 && currentPixelRatio > 0.8) { currentPixelRatio = Math.max(0.8, currentPixelRatio - 0.22); lastQualityDrop = now; resize(); }
}
function resize(): void {
  renderer.setPixelRatio(currentPixelRatio); renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  postfx?.setSize(window.innerWidth, window.innerHeight, currentPixelRatio);
}

function frame(now: number): void {
  requestAnimationFrame(frame);
  const rawDt = Math.max(0.001, (now - lastFrameAt) / 1000); const dt = Math.min(0.05, rawDt); const animDt = Math.min(2, rawDt); lastFrameAt = now;
  if (phase === 'cover') {
    flyover.update(animDt, camera, terrain); input.enabled = false; if (bikeRig) bikeRig.root.visible = false;
    atmosphere?.setShadowFocus(flyover.centerX, flyover.centerZ, terrain.heightAt(flyover.centerX, flyover.centerZ));
    if (now - lastFocusAt > 500) { world.updateFocus(flyover.centerX, flyover.centerZ); lastFocusAt = now; }
  } else if (phase === 'landing') {
    input.enabled = false; const done = landing.update(animDt, camera); updateBikeRig();
    if (now - lastFocusAt > 500) { world.updateFocus(landingFocus.x, landingFocus.z); lastFocusAt = now; }
    if (done) completeLanding();
  } else if (phase === 'ride') {
    const modal = ui.isModalOpen(); input.enabled = true; const [ldx, ldy] = input.consumeLook(); if (ldx || ldy) rideCamera.addLook(ldx, ldy);
    const controls: DriveControls = modal ? { throttle: 0, brake: true, back: false, steer: 0, sprint: false } : { throttle: input.throttle, brake: input.brake, back: input.reverseOrBrake, steer: input.steer, sprint: input.sprint };
    const upd = debugAdvancing ? { collided: false, speedKmh: Math.abs(physics.state.speed) * 3.6, slope: 0, moved: 0 } : physics.update(dt, controls, collision, terrain, world.bounds); rideCamera.update(dt, physics.state, terrain, collision, !modal); updateBikeRig();
    atmosphere?.setShadowFocus(physics.state.x, physics.state.z, terrain.heightAt(physics.state.x, physics.state.z));
    audio?.setRiding(Math.abs(physics.state.speed), input.sprint);
    if (now - lastPlaceCheck > 650) { lastPlaceCheck = now; const nm = locationLabelAt(physics.state.x, physics.state.z); if (nm !== currentPlaceName) currentPlaceName = nm; }
    ui.updateHud(upd.speedKmh, currentPlaceName);
    if (now - lastMiniMapAt > 110) { lastMiniMapAt = now; const mc = document.getElementById('minimap-canvas') as HTMLCanvasElement | null; if (mc) minimap.drawLocal(mc, world, physics.state.x, physics.state.z, physics.state.yaw, 430); }
    if (now - lastUrlWrite > 900) { lastUrlWrite = now; writeShareUrl(); }
    if (upd.collided && Math.abs(physics.state.speed) < 0.6) stuckSeconds += dt; else stuckSeconds = Math.max(0, stuckSeconds - dt * 2);
    if (stuckSeconds > 1.4 && now - lastStuckToast > 8000) { lastStuckToast = now; ui.toast('Застряли? Нажмите R — вернуться на свободное место', 3200); }
    if (now - lastFocusAt > 350) { lastFocusAt = now; world.updateFocus(physics.state.x, physics.state.z); }
    const wantHint = !input.pointerLocked && !ui.isTouch() && !modal ? 1 : 0; if (wantHint !== lastPointerHint) { lastPointerHint = wantHint; ui.setPointerHint(!!wantHint); }
    if (input.brake && Math.abs(physics.state.speed) > 3) audio?.setRiding(0, false);
  } else if (phase === 'wait') {
    input.enabled = false; if (now - lastFocusAt > 500) { lastFocusAt = now; world.updateFocus(landingFocus.x, landingFocus.z); }
  }
  if (surveyPose) {
    // QA-only survey camera: aerial / elevated stills for the V4 Red Square review. The world keeps
    // streaming around the survey centre; shadows are focused there too.
    if (now - lastFocusAt > 350) { lastFocusAt = now; world.updateFocus(surveyPose.x, surveyPose.z); }
    const sy = terrain.heightAt(surveyPose.x, surveyPose.z);
    camera.position.set(surveyPose.x, sy + surveyPose.height, surveyPose.z);
    camera.up.set(0, 1, 0);
    const hp = surveyPose.pitch * Math.PI / 180;
    const hdx = Math.sin(surveyPose.yaw), hdz = -Math.cos(surveyPose.yaw);
    camera.lookAt(surveyPose.x + hdx * Math.cos(hp) * 100, sy + surveyPose.height - Math.sin(hp) * 100, surveyPose.z + hdz * Math.cos(hp) * 100);
    if (Math.abs(camera.fov - surveyPose.fov) > 0.01) { camera.fov = surveyPose.fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
    atmosphere?.setShadowFocus(surveyPose.x, surveyPose.z, sy);
  }
  if (traffic) traffic.update(dt); if (pedestrians) { pedestrians.setViewer(camera.position.x, camera.position.z); pedestrians.update(dt); }
  if (now - lastLifeSync > 650) { lastLifeSync = now; const ts = [...world.tiles.values()]; traffic?.syncTiles(ts); pedestrians?.syncTiles(ts); }
  if (atmosphere) atmosphere.update(dt, camera);
  updateTileGeometryTime(now / 1000);
  if (postfx) postfx.render(); else renderer.render(scene, camera);
  framesThisSecond++; if (now - fpsMark >= 1000) { fps = framesThisSecond * 1000 / (now - fpsMark); framesThisSecond = 0; fpsMark = now; maybeAdaptQuality(now); }
}

function installDebugApi(): void {
  window.__bikeMoscow = {
    ready: readyPromise,
    getState: () => { const s = physics.state; const ll = worldToLatLon(s.x, s.z); return { phase, view, x: s.x, z: s.z, lat: ll.lat, lon: ll.lon, yaw: s.yaw, heading: headingDegFromYaw(s.yaw), speed: s.speed, speedKmh: Math.abs(s.speed) * 3.6, place: currentPlaceName, modal: ui.modal, viewMode: view, fps, audioMuted, loadedTiles: world.tiles.size }; },
    worldFingerprint: () => world.fingerprint(),
    getStats: () => ({ ...world.getStats(), fps, rendererCalls: renderer.info.render.calls, rendererTriangles: renderer.info.render.triangles, pixelRatio: renderer.getPixelRatio(), phase, view, modal: ui.modal, cars: traffic?.getStats().cars || 0, pedestrians: pedestrians?.getStats().people || 0 }),
    teleport: async (lat: number, lon: number, heading?: number) => { await beginAt({ lat, lon, name: 'BIKE MOSCOW QA', heading }); },
    go: async (id: string) => { const p = START_PLACES.find(x => x.id === id); if (p) await beginAt({ lat: p.lat, lon: p.lon, name: p.ru, heading: p.heading, placeId: p.id, blurb: p.blurb }); },
    setView: (v: ViewMode) => { setViewMode(v === 'third' ? 'third' : 'first'); },
    setTimePreset: (p: AtmospherePresetName) => { atmosphere?.applyPreset(p); atmosphereAppliedTime = p; ui.setTimeLabel(p); },
    isBlockedAt: (lat: number, lon: number, r = 0.45) => { const [x, z] = latLonToWorld(lat, lon); return collision.isBlocked(x, z, r); },
    recover: () => recover(),
    openMap: () => openMap(),
    routeTo: async (lat: number, lon: number, name = 'QA route') => { await buildRouteTo({ lat, lon, name }); return window.__bikeMoscow.getRoute(); },
    clearRoute: () => clearRoute(),
    getRoute: () => activeRoute ? { name: activeRouteName, distance: activeRoute.distance, cost: activeRoute.cost, points: activeRoute.path.length, startSnap: activeRoute.startSnap, endSnap: activeRoute.endSnap, path: activeRoute.path } : null,
    advance: async (seconds = 5, ctrl: { throttle?: number; brake?: boolean; back?: boolean; steer?: number; sprint?: boolean } = {}) => {
      if (phase !== 'ride') return window.__bikeMoscow.getState();
      debugAdvancing = true;
      try {
        const c: DriveControls = { throttle: ctrl.throttle ?? 1, brake: !!ctrl.brake, back: !!ctrl.back, steer: ctrl.steer ?? 0, sprint: !!ctrl.sprint };
        let left = Math.max(0, Math.min(300, Number(seconds) || 0));
        while (left > 0.005) {
          await world.ensureLoadedAround(physics.state.x, physics.state.z, 1);
          const chunk = Math.min(2, left); const n = Math.max(1, Math.round(chunk * 60));
          for (let i = 0; i < n; i++) physics.update(1 / 60, c, collision, terrain, world.bounds);
          left -= chunk; world.updateFocus(physics.state.x, physics.state.z);
        }
        rideCamera.update(0.016, physics.state, terrain, collision, false); updateBikeRig();
        currentPlaceName = locationLabelAt(physics.state.x, physics.state.z); ui.updateHud(Math.abs(physics.state.speed) * 3.6, currentPlaceName); writeShareUrl();
      } finally { debugAdvancing = false; }
      return window.__bikeMoscow.getState();
    },
    survey: async (opts: { lat: number; lon: number; height?: number; heading?: number; pitch?: number; fov?: number; radius?: number }) => {
      const [x, z] = latLonToWorld(opts.lat, opts.lon);
      if (!surveyPose) surveyPrevRadius = LOW_QUALITY ? 1 : STREAM_RADIUS;
      const r = Math.max(0, Math.min(4, Math.round(opts.radius ?? 3)));
      world.setViewRadius(r);
      await world.ensureLoadedAround(x, z, r);
      world.updateFocus(x, z);
      surveyPose = { x, z, height: opts.height ?? 190, yaw: -((opts.heading ?? 0) * Math.PI / 180), pitch: opts.pitch ?? 28, fov: opts.fov ?? 55 };
      atmosphere?.setShadowFocus(x, z, terrain.heightAt(x, z));
      await new Promise<void>(resolve => { let n = 0; const tick = () => { if (++n >= 3) resolve(); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
      return { ok: true, loadedTiles: world.tiles.size };
    },
    endSurvey: () => { surveyPose = null; world.setViewRadius(surveyPrevRadius); },
    shareUrl: () => location.href,
    constants: { origin: { lat: 55.7558, lon: 37.6173 }, tileSize: 1024, attribution: WORLD_ATTRIBUTION },
  };
}

async function init(): Promise<void> {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !COARSE, powerPreference: 'high-performance' });
    renderer.setPixelRatio(currentPixelRatio); renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = !LOW_QUALITY; renderer.shadowMap.type = THREE.PCFShadowMap;
    scene = new THREE.Scene(); scene.background = new THREE.Color(COLORS.skyTop);
    setFacadeAnisotropy(renderer.capabilities.getMaxAnisotropy());
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    installDebugApi();
    terrain = await loadTerrain();
    collision = new CollisionWorld(); world = new WorldStream(scene, terrain, collision); if (LOW_QUALITY) world.setViewRadius(1); await world.init();
    await world.ensureLoadedAround(flyover.centerX, flyover.centerZ, 1);
    ui.setLoaderText('Расставляем свет и облака…');
    atmosphere = new AtmosphereController(scene, renderer, { environment: ENVIRONMENT_ENABLED, highShadow: HIGH_QUALITY });
    if (LOW_QUALITY) { renderer.shadowMap.enabled = false; atmosphere.sun.castShadow = false; }
    const t = urlParams.get('time') as AtmospherePresetName | null; if (t === 'golden' || t === 'night') { atmosphere.applyPreset(t); atmosphereAppliedTime = t; ui.setTimeLabel(t); }
    if (POSTFX_ENABLED) { try { postfx = new PostFX(renderer, scene, camera, { bloomStrength: HIGH_QUALITY ? 0.24 : 0.16 }); postfx.setSize(window.innerWidth, window.innerHeight, currentPixelRatio); } catch (err) { console.warn('postfx init', err); postfx = null; } }
    bikeRig = createBikeRig(); bikeRig.root.visible = false; scene.add(bikeRig.root);
    try { traffic = new TrafficSystem(scene, terrain, { maxCars: LOW_QUALITY ? 42 : 90 }); pedestrians = new PedestrianSystem(scene, terrain); } catch (err) { console.warn('ambient life init', err); }
    input.onFirstInteraction = () => ensureAudio();
    input.onAction(handleAction);
    window.addEventListener('resize', resize); document.addEventListener('visibilitychange', () => { if (!document.hidden) lastFrameAt = performance.now(); });
    window.addEventListener('pagehide', () => { audio?.dispose(); postfx?.dispose(); });
    flyover.update(0, camera, terrain);
    ui.showCover(); phase = 'cover';
    fpsMark = performance.now(); framesThisSecond = 0; qualityAdaptAt = performance.now() + 6000;
    requestAnimationFrame(frame);
    void world.loadSearch().then(sf => ui.setSearchItems(sf.items.filter(it => { const tx = Math.floor(latLonToWorld(it.lat, it.lon)[0] / 1024), tz = Math.floor(latLonToWorld(it.lat, it.lon)[1] / 1024); return world.manifestTiles.has(tx + '_' + tz); }))).catch(() => {});
    const req = initialRequestFromUrl(); if (req) window.setTimeout(() => { void beginAt(req); }, 650);
    readyResolve();
  } catch (err) {
    console.error('BIKE MOSCOW boot failed', err);
    const message = err instanceof Error ? err.message : String(err);
    const shell = document.getElementById('ui-shell');
    if (shell) shell.innerHTML = '<div class="loader-screen"><div class="loader-title">Москва<br><em>не открылась</em></div><div class="loader-text">' + message.replace(/[<>&]/g, '') + '</div><button class="btn primary" onclick="location.reload()">Попробовать снова</button></div>';
    readyResolve();
  }
}

function handleAction(a: string): void {
  if (phase !== 'ride') return;
  if (ui.isModalOpen()) { if (a === 'toggleMap' && ui.modal === 'map') ui.closeModal(); return; }
  if (a === 'toggleView') toggleView(); else if (a === 'toggleMap') openMap(); else if (a === 'menu') openMenu(); else if (a === 'recover') recover(); else if (a === 'bell') { ensureAudio(); audio?.bell(); }
}

void init();