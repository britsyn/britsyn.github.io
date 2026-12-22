import type { SearchItem, ViewMode } from '../types';
import { LANDMARKS, START_PLACES } from '../data/landmarks';

export interface BeginAtRequest { lat: number; lon: number; name: string; heading?: number; placeId?: string; blurb?: string }
export interface UIHandlers {
  onBeginAt(req: BeginAtRequest): void;
  onToggleView(): void;
  onToggleAudio(): void;
  onShare(): void;
  onRecover(): void;
  onOpenMap(): void;
  onRouteTo?(req: BeginAtRequest): void;
  onClearRoute?(): void;
  onCycleTime?(): void;
  onUserGesture?(): void;
}

const BIKE_ICON = '<svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="22" r="5.2"/><circle cx="24" cy="22" r="5.2"/><path d="M8 22l5-9h6l5 9M13 13h7M11.5 13l-3.5 9M15 11.8l3 0"/></svg>';
const ICONS: Record<string, string> = {
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.7 6a8.6 8.6 0 0 1 0 12"/></svg>',
  view: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h4l1.5-2h7L17 8h4v11H3z"/><circle cx="12" cy="13" r="3.4"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.9 7.6-4.4M8.2 13.1l7.6 4.4"/></svg>',
};

function esc(s: string): string { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function norm(s: string): string { return s.toLowerCase().replace(/ё/g, 'е').replace(/[\s\-_.,'"«»()]+/g, ' ').trim(); }
function weatherLine(): string { return 'ЛЕТО · 17:30 · +24°'; }
function brand(compact = false): string { return '<div class="brand' + (compact ? ' brand-compact' : '') + '"><span class="brand-mark">' + BIKE_ICON + '</span><span class="brand-word">BIKE <b>MOSCOW</b></span></div>'; }
function parseHeading(h: number | undefined): number | undefined { return h; }

interface Result { n: string; sub: string; kind: string; lat: number; lon: number; heading?: number; blurb?: string; placeId?: string }
const KIND_LABEL: Record<string, string> = { place: 'место', landmark: 'ориентир', street: 'улица', road: 'дорога', park: 'парк', water: 'вода', metro: 'метро', building: 'здание', poi: 'место', poi_shop: 'магазин', railway: 'станция', bridge: 'мост', district: 'район' };

export class GameUI {
  private root: HTMLElement; private shell: HTMLElement; private modalRoot: HTMLElement; private toastRoot: HTMLElement;
  private handlers: UIHandlers;
  private mode: 'loader' | 'cover' | 'landing' | 'hud' = 'loader';
  modal: 'places' | 'menu' | 'map' | null = null;
  private placeMode: 'go' | 'route' = 'go';
  private searchItems: SearchItem[] = [];
  private lastResults: Result[] = [];
  private query = '';
  private audioMuted = false; private currentView: ViewMode = 'first'; private currentPlace = 'Красная площадь'; private currentTime = 'afternoon';
  private hud: { speed: HTMLElement | null; fill: HTMLElement | null; place: HTMLElement | null; pointer: HTMLElement | null } = { speed: null, fill: null, place: null, pointer: null };
  private lastSpeed = -1; private lastPlace = '';
  private toastTimer: number | null = null;
  private lastFocus: HTMLElement | null = null;
  private staticDedupe = new Set<string>();
  private touchMode = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

  constructor(root: HTMLElement, handlers: UIHandlers) {
    this.root = root; this.handlers = handlers;
    this.root.innerHTML = '<div id="ui-shell"></div><div id="ui-modal" hidden></div><div id="ui-toasts" aria-live="polite"></div>';
    this.shell = document.getElementById('ui-shell')!; this.modalRoot = document.getElementById('ui-modal')!; this.toastRoot = document.getElementById('ui-toasts')!;
    document.documentElement.classList.toggle('is-touch', this.touchMode);
    this.root.addEventListener('click', this.onClick);
    this.root.addEventListener('input', this.onInput);
    this.root.addEventListener('submit', this.onSubmit);
    window.addEventListener('keydown', this.onWindowKeyDown);
  }

  private captureOpener(): void { if (!this.modal) { const a = document.activeElement as HTMLElement | null; this.lastFocus = a && a !== document.body ? a : null; } }
  private beginModal(kind: 'places' | 'menu' | 'map'): void {
    this.shell.inert = true; this.modalRoot.hidden = false;
    window.setTimeout(() => {
      if (!this.modal) return; let target: HTMLElement | null = null;
      if (kind === 'places' && !this.touchMode) target = document.getElementById('place-search');
      if (!target) target = this.modalRoot.querySelector<HTMLElement>('.modal-close');
      if (!target) target = this.modalRoot.querySelector<HTMLElement>('.modal');
      target?.focus();
    }, 0);
  }

  isModalOpen(): boolean { return this.modal !== null; }
  isTouch(): boolean { return this.touchMode; }
  isHud(): boolean { return this.mode === 'hud'; }
  setSearchItems(items: SearchItem[]): void { this.searchItems = items; if (this.modal === 'places') this.refreshPlaceResults(); }
  setAudioMuted(m: boolean): void { this.audioMuted = m; this.root.querySelectorAll<HTMLElement>('[data-action="toggle-audio"]').forEach(b => { b.classList.toggle('is-off', m); b.setAttribute('aria-pressed', String(m)); }); }
  setViewMode(v: ViewMode): void { this.currentView = v; const b = this.root.querySelector<HTMLElement>('[data-action="toggle-view"]'); if (b) b.title = v === 'first' ? 'Вид от первого лица — F' : 'Вид от третьего лица — F'; }
  setTimeLabel(t: string): void { this.currentTime = t; }
  setPointerHint(visible: boolean): void { if (this.hud.pointer) this.hud.pointer.hidden = !visible; }
  setRoute(route: { name: string; distance: number; snap?: number } | null): void {
    const chip = document.getElementById('route-chip'); if (!chip) return;
    document.documentElement.classList.toggle('has-route', !!route);
    if (!route) { chip.hidden = true; return; }
    chip.hidden = false;
    const de = document.getElementById('route-distance'); const te = document.getElementById('route-target');
    const km = route.distance / 1000; if (de) de.textContent = 'Маршрут ' + (km >= 10 ? km.toFixed(0) : km.toFixed(1)) + ' км';
    if (te) te.textContent = 'до ' + route.name + (route.snap && route.snap > 30 ? ' · старт в ' + Math.round(route.snap) + ' м' : '');
  }

  showLoader(text = 'Соединяем кварталы…'): void {
    this.mode = 'loader'; this.closeModal();
    this.shell.innerHTML = '<div class="loader-screen"><div class="loader-kicker">' + brand() + '</div><div class="loader-title">Москва<br><em>загружается</em></div><div class="loader-track"><i></i></div><div class="loader-text" id="loader-text">' + esc(text) + '</div><div class="loader-credit">OpenStreetMap · SRTM · Three.js</div></div>';
  }
  setLoaderText(text: string): void { const e = document.getElementById('loader-text'); if (e) e.textContent = text; }

  showCover(): void {
    this.mode = 'cover'; this.closeModal();
    const quick = ['zaryadye', 'bolshoi', 'moscow-city', 'gorky', 'vdnkh'].map(id => START_PLACES.find(p => p.id === id)!).filter(Boolean);
    const quickHtml = quick.map(p => '<button class="quick-place" data-action="quick-place" data-place-id="' + esc(p.id) + '"><span>' + esc(p.ru) + '</span><i>↗</i></button>').join('');
    this.shell.innerHTML = '<div class="cover"><div class="cover-top">' + brand() + '<div class="cover-meta"><span class="pulse-dot"></span>' + weatherLine() + '</div></div>' +
      '<div class="cover-main"><p class="eyebrow">МОСКВА · 55.75° N · 37.62° E</p><h1>Город<br><em>под колёсами.</em></h1>' +
      '<p class="cover-sub">Пролетите над Кремлём, выберите улицу — и окажитесь на велосипеде. Без установки и регистрации.</p>' +
      '<div class="cta-row"><button class="btn primary" data-action="go-start">Начать на Красной площади <span>→</span></button><button class="btn ghost" data-action="open-places">Выбрать место</button></div></div>' +
      '<div class="cover-bottom"><div class="cover-places-wrap"><span class="cover-places-label">СТАРТЫ РЯДОМ С СЕРДЦЕМ ГОРОДА</span><div class="quick-places">' + quickHtml + '</div></div>' +
      '<div class="cover-note">Лучше всего — с мышью и клавиатурой.<br>На телефоне тоже можно.</div></div>' +
      '<div class="cover-credit">3D-Москва по открытым данным <span>·</span> © OpenStreetMap contributors · SRTM/NASA</div></div>';
  }

  showLanding(name: string): void {
    this.mode = 'landing'; this.closeModal(); this.currentPlace = name;
    this.shell.innerHTML = '<div class="landing-reveal"><span class="landing-kicker">ПРИЗЕМЛЯЕМСЯ</span><strong>' + esc(name) + '</strong><span class="landing-line"></span></div>';
  }

  showHud(placeName: string): void {
    this.mode = 'hud'; this.closeModal(); this.currentPlace = placeName;
    this.shell.innerHTML = '<div class="hud"><div class="hud-top">' + brand(true) + '<div class="hud-place"><span class="pulse-dot"></span><span id="hud-place-name">' + esc(placeName) + '</span></div>' +
      '<div class="hud-actions"><button class="icon-btn" data-action="toggle-audio" aria-label="Звук" aria-pressed="false" title="Звук">' + ICONS.sound + '</button><button class="icon-btn" data-action="toggle-view" aria-label="Сменить вид — F" title="Сменить вид — F">' + ICONS.view + '</button><button class="icon-btn" data-action="open-map" aria-label="Карта — M" title="Карта — M">' + ICONS.map + '</button><button class="icon-btn" data-action="open-menu" aria-label="Меню — Esc" title="Меню — Esc">' + ICONS.menu + '</button></div></div>' +
      '<div class="route-chip" id="route-chip" hidden><span class="route-glyph">↗</span><span class="route-copy"><b id="route-distance"></b><small id="route-target"></small></span><button class="route-clear" type="button" data-action="clear-route" aria-label="Убрать маршрут">×</button></div>' +
      '<div class="speedo"><div class="speedo-top"><span id="speedo-value">0</span><span class="speedo-unit">км/ч</span></div><div class="speedo-bar"><i id="speedo-fill"></i></div><div class="speedo-caption">BIKE MOSCOW · ЛЕТО</div></div>' +
      '<div class="minimap-card"><canvas id="minimap-canvas" aria-label="Миникарта"></canvas><span class="minimap-n">С</span></div>' +
      '<div class="ride-hints"><span><kbd>W A S D</kbd> ехать</span><span><kbd>Shift</kbd> быстрее</span><span><kbd>Пробел</kbd> тормоз</span><span><kbd>Мышь</kbd> осмотреться</span><span><kbd>F</kbd> вид</span><span><kbd>M</kbd> карта</span><span><kbd>R</kbd> с места</span></div>' +
      '<div class="pointer-hint" id="pointer-hint">Кликните по городу, чтобы осмотреться</div><div id="touch-root"></div></div>';
    this.hud.speed = document.getElementById('speedo-value'); this.hud.fill = document.getElementById('speedo-fill'); this.hud.place = document.getElementById('hud-place-name'); this.hud.pointer = document.getElementById('pointer-hint');
    this.lastSpeed = -1; this.lastPlace = ''; this.setAudioMuted(this.audioMuted); this.setViewMode(this.currentView);
  }

  updateHud(speedKmh: number, placeName?: string): void {
    if (this.mode !== 'hud' || !this.hud.speed) return;
    const sp = Math.max(0, Math.round(speedKmh));
    if (sp !== this.lastSpeed) { this.lastSpeed = sp; this.hud.speed.textContent = String(sp); if (this.hud.fill) this.hud.fill.style.transform = 'scaleX(' + Math.max(0.015, Math.min(1, sp / 36)).toFixed(3) + ')'; }
    if (placeName && placeName !== this.lastPlace) { this.lastPlace = placeName; this.currentPlace = placeName; if (this.hud.place) this.hud.place.textContent = placeName; }
  }

  toast(text: string, ms = 2600): void {
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastRoot.innerHTML = '<div class="toast">' + esc(text) + '</div>';
    const el = this.toastRoot.firstElementChild as HTMLElement | null; if (el) requestAnimationFrame(() => el.classList.add('show'));
    this.toastTimer = window.setTimeout(() => { this.toastRoot.innerHTML = ''; this.toastTimer = null; }, ms);
  }

  openPlaces(mode: 'go' | 'route' = 'go'): void {
    this.captureOpener(); this.modal = 'places'; this.placeMode = mode; this.query = ''; this.beginModal('places');
    const route = mode === 'route';
    const title = route ? 'Маршрут по Москве' : 'Выберите место';
    const placeholder = route ? 'Куда построить маршрут?' : 'Улица, площадь, парк, адрес…';
    const footer = route ? 'Велосипедный маршрут по дорожному графу Москвы · выберите точку назначения' : 'OSM-поиск по улицам, зданиям, станциям и паркам · нажмите на результат, чтобы полететь';
    this.modalRoot.innerHTML = '<div class="modal-backdrop"><section class="modal places-modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '" tabindex="-1"><div class="modal-head"><div><p class="eyebrow">КУДА ПОЕДЕМ?</p><h2>' + esc(title) + '</h2></div><button class="modal-close" data-action="close-modal" aria-label="Закрыть">' + ICONS.close + '</button></div>' +
      '<form class="searchbox" data-search-form role="search"><span class="search-ico">⌕</span><input id="place-search" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="' + esc(placeholder) + '" aria-label="Поиск места"><kbd>Enter</kbd></form>' +
      '<div id="place-results" class="place-results" aria-live="polite" aria-atomic="true"></div><div class="modal-foot">' + esc(footer) + '</div></section></div>';
    this.refreshPlaceResults();
  }

  openMenu(timeLabel?: string): void {
    this.captureOpener(); this.modal = 'menu'; this.beginModal('menu');
    const tLabel = timeLabel || ({ afternoon: 'День', golden: 'Золотой час', night: 'Ночь' } as Record<string,string>)[this.currentTime] || 'День';
    this.modalRoot.innerHTML = '<div class="modal-backdrop"><section class="modal menu-modal" role="dialog" aria-modal="true" aria-label="Меню" tabindex="-1"><div class="modal-head"><div><p class="eyebrow">ПАУЗА</p><h2>Можно осмотреться</h2></div><button class="modal-close" data-action="close-modal" aria-label="Закрыть">' + ICONS.close + '</button></div>' +
      '<div class="menu-actions"><button class="btn primary ink" data-action="close-modal">Продолжить поездку <span>→</span></button><button class="btn line" data-action="open-places">Выбрать другое место</button><button class="btn line" data-action="open-route">Построить маршрут</button><button class="btn line" data-action="share">' + ICONS.share + ' Поделиться этим местом</button>' + (this.handlers.onCycleTime ? '<button class="btn line" data-action="cycle-time">Время суток: ' + esc(tLabel) + ' ↻</button>' : '') + '</div>' +
      '<div class="menu-grid"><section><h3>Как управлять</h3><dl class="keys-list"><dt><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> / стрелки</dt><dd>ехать и поворачивать</dd><dt><kbd>Shift</kbd></dt><dd>быстрее крутить педали</dd><dt><kbd>Пробел</kbd></dt><dd>тормозить</dd><dt><kbd>Мышь</kbd></dt><dd>смотреть по сторонам</dd><dt><kbd>F</kbd></dt><dd>первый / третий взгляд</dd><dt><kbd>M</kbd></dt><dd>карта</dd><dt><kbd>R</kbd></dt><dd>вернуться на свободное место</dd><dt><kbd>Esc</kbd></dt><dd>это меню</dd></dl></section>' +
      '<section><h3>О городе</h3><p>Геометрия улиц, домов, воды и парков — из открытых данных OpenStreetMap. Высоты — SRTM/NASA. Детали и модели ориентиров процедурные и авторские, а не обмерная реконструкция.</p><p class="fine">© OpenStreetMap contributors · ODbL · SRTM/NASA<br>BIKE MOSCOW — независимый проект о Москве, которую хочется объехать.</p></section></div></section></div>';
  }

  openMap(): void {
    this.captureOpener(); this.modal = 'map'; this.beginModal('map');
    this.modalRoot.innerHTML = '<div class="modal-backdrop"><section class="modal map-modal" role="dialog" aria-modal="true" aria-label="Карта Москвы" tabindex="-1"><div class="modal-head"><div><p class="eyebrow">ВЕСЬ ГОРОД НА ОДНОЙ КАРТЕ</p><h2>Москва и её улицы</h2></div><button class="modal-close" data-action="close-modal" aria-label="Закрыть">' + ICONS.close + '</button></div>' +
      '<div class="bigmap-wrap"><canvas id="bigmap-canvas" aria-label="Обзорная карта Москвы"></canvas></div><div class="map-foot"><span><i class="legend-dot landmark"></i>ориентиры</span><span><i class="legend-dot water"></i>вода</span><span><i class="legend-dot park"></i>зелень</span><span>Вы — светлый указатель</span><span class="map-credit">© OpenStreetMap contributors · ODbL</span></div></section></div>';
  }

  closeModal(): void {
    if (!this.modal) return; this.modal = null; this.modalRoot.hidden = true; this.modalRoot.innerHTML = ''; this.query = ''; this.placeMode = 'go';
    this.shell.inert = false; const f = this.lastFocus; this.lastFocus = null; if (f && f.isConnected) f.focus();
  }

  private onWindowKeyDown = (e: KeyboardEvent): void => {
    if (!this.modal) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); this.closeModal(); return; }
    if (e.key !== 'Tab') return;
    const list = Array.from(this.modalRoot.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(el => el.offsetParent !== null);
    if (!list.length) return; const active = document.activeElement as HTMLElement | null;
    if (!active || !list.includes(active)) { e.preventDefault(); list[0].focus(); return; }
    const idx = list.indexOf(active);
    if (e.shiftKey && idx === 0) { e.preventDefault(); list[list.length - 1].focus(); }
    else if (!e.shiftKey && idx === list.length - 1) { e.preventDefault(); list[0].focus(); }
  };

  private choosePlace(req: BeginAtRequest): void {
    const route = this.placeMode === 'route'; this.closeModal();
    if (route) this.handlers.onRouteTo?.(req); else this.handlers.onBeginAt(req);
  }

  private onSubmit = (e: Event): void => {
    if (this.modal !== 'places') return; e.preventDefault();
    if (!this.lastResults.length) return;
    const r = this.lastResults[0]; this.handlers.onUserGesture?.();
    this.choosePlace({ lat: r.lat, lon: r.lon, name: r.n, heading: r.heading, blurb: r.blurb });
  };

  private onClick = (e: Event): void => {
    const target = e.target as HTMLElement; const backdrop = target.classList?.contains('modal-backdrop') ? target : null; if (backdrop) { this.closeModal(); return; }
    const el = target.closest<HTMLElement>('[data-action]'); if (!el) return;
    this.handlers.onUserGesture?.();
    const action = el.dataset.action || '';
    if (action === 'go-start') { this.handlers.onBeginAt({ ...START_PLACES[0], name: START_PLACES[0].ru, heading: START_PLACES[0].heading }); return; }
    if (action === 'quick-place') { const p = START_PLACES.find(x => x.id === el.dataset.placeId); if (p) this.choosePlace({ lat: p.lat, lon: p.lon, name: p.ru, heading: p.heading, placeId: p.id, blurb: p.blurb }); return; }
    if (action === 'open-places') { this.openPlaces(); return; }
    if (action === 'open-route') { this.openPlaces('route'); return; }
    if (action === 'close-modal') { this.closeModal(); return; }
    if (action === 'go-result') { const r = this.lastResults[Number(el.dataset.i || 0)]; if (r) this.choosePlace({ lat: r.lat, lon: r.lon, name: r.n, heading: r.heading, blurb: r.blurb }); return; }
    if (action === 'toggle-audio') { this.handlers.onToggleAudio(); return; }
    if (action === 'toggle-view') { this.handlers.onToggleView(); return; }
    if (action === 'open-map') { this.handlers.onOpenMap(); return; }
    if (action === 'open-menu') { this.openMenu(); return; }
    if (action === 'share') { this.handlers.onShare(); return; }
    if (action === 'cycle-time') { this.handlers.onCycleTime?.(); return; }
    if (action === 'recover') { this.handlers.onRecover(); return; }
    if (action === 'clear-route') { this.handlers.onClearRoute?.(); return; }
  };

  private onInput = (e: Event): void => {
    const t = e.target as HTMLInputElement | null; if (!t || t.id !== 'place-search') return;
    this.query = t.value || ''; this.refreshPlaceResults();
  };

  private refreshPlaceResults(): void {
    const box = document.getElementById('place-results'); if (!box) return;
    if (this.query.trim().length < 2) { this.lastResults = []; box.innerHTML = this.placeCards(); return; }
    this.lastResults = this.searchPlaces(this.query);
    if (!this.lastResults.length) { box.innerHTML = '<div class="empty-results"><strong>Ничего не нашлось</strong><span>Попробуйте «Тверская», «Зарядье» или «Арбат».</span></div>'; return; }
    box.innerHTML = '<div class="result-list">' + this.lastResults.map((r, i) => '<button class="result-row" data-action="go-result" data-i="' + i + '"><span class="result-kind">' + esc(KIND_LABEL[r.kind] || r.kind) + '</span><span class="result-name">' + esc(r.n) + '</span><span class="result-arrow">→</span></button>').join('') + '</div>';
  }

  private placeCards(): string {
    return '<div class="place-grid">' + START_PLACES.map((p, i) => '<button class="place-card" data-action="quick-place" data-place-id="' + esc(p.id) + '"><span class="place-card-index">' + String(i + 1).padStart(2, '0') + '</span><strong>' + esc(p.ru) + '</strong><em>' + esc(p.en) + '</em><span class="place-card-blurb">' + esc(p.blurb) + '</span><span class="place-card-go">Лететь сюда <i>↗</i></span></button>').join('') + '</div>';
  }

  private searchPlaces(q: string): Result[] {
    const tokens = norm(q).split(' ').filter(Boolean); if (!tokens.length) return [];
    const rows: { r: Result; score: number }[] = []; const seen = new Set<string>();
    const nq = norm(q);
    const add = (r: Result, base: number) => {
      const n = norm(r.n); const joined = n + ' ' + norm(r.sub || ''); if (!tokens.every(t => joined.includes(t))) return;
      const key = n + '|' + r.lat.toFixed(3) + '|' + r.lon.toFixed(3); if (seen.has(key)) return; seen.add(key);
      const score = n === nq ? 0 : n.startsWith(nq) ? 10 : n.includes(nq) ? 20 : 100 + base;
      rows.push({ r, score });
    };
    for (const p of START_PLACES) add({ n: p.ru, sub: p.en + ' ' + p.blurb, kind: 'place', lat: p.lat, lon: p.lon, heading: p.heading, blurb: p.blurb, placeId: p.id }, 1);
    for (const l of LANDMARKS) add({ n: l.ru, sub: l.en + ' ' + l.blurb, kind: 'landmark', lat: l.lat, lon: l.lon, heading: 0, blurb: l.blurb }, 1);
    for (const it of this.searchItems) add({ n: it.n, sub: (it.t || '') + ' ' + (KIND_LABEL[it.k] || it.k || ''), kind: it.k || 'place', lat: it.lat, lon: it.lon }, 4);
    rows.sort((a, b) => a.score - b.score || a.r.n.length - b.r.n.length);
    return rows.slice(0, 40).map(x => x.r);
  }
}
