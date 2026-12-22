import type { ViewMode } from '../types';

export type InputAction = 'toggleView' | 'toggleMap' | 'recover' | 'menu' | 'bell';

/** Codes whose browser default (page scroll) must not fire while riding. */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

export class Input {
  keys = new Set<string>();
  enabled = false;
  lookX = 0; lookY = 0;
  pointerLocked = false;
  touchSteer = 0; touchThrottle = 0; touchBrake = false; touchLookX = 0; touchLookY = 0;
  private actionHandlers: ((a: InputAction) => void)[] = [];
  onFirstInteraction?: () => void;
  private hadLock = false;
  /** Set while we exit pointer lock ourselves, so the resulting change does not open the menu. */
  private suppressLockLossMenu = false;
  private modalEl: HTMLElement | null = null;
  private readonly canvas: HTMLCanvasElement;
  private readonly touchMode: boolean;
  private readonly onPointerLockChange = () => {
    const locked = document.pointerLockElement === this.canvas;
    const wasLocked = this.pointerLocked;
    this.pointerLocked = locked;
    if (locked) { this.hadLock = true; this.onFirstInteraction?.(); return; }
    // Losing the lock must not leave a held key / look delta applied to the bike.
    this.clearHeld();
    if (!wasLocked) return;
    if (this.suppressLockLossMenu) { this.suppressLockLossMenu = false; this.hadLock = false; return; }
    // Esc while pointer-locked is swallowed by the browser in most engines: lock loss means "open menu".
    if (this.hadLock && this.enabled && !this.isModalOpen()) { this.hadLock = false; this.emit('menu'); }
  };
  private readonly onMouseMove = (e: MouseEvent) => {
    if (!this.pointerLocked || !this.enabled) return;
    this.lookX += e.movementX || 0; this.lookY += e.movementY || 0;
  };
  private readonly onKeyDown = (e: KeyboardEvent) => {
    if (isTyping(e.target)) return;
    if (e.code === 'Escape') { this.onEscapeKey(); return; }
    if (!this.enabled) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return; // leave browser shortcuts (Cmd+R etc.) alone
    // While a GameUI modal is visible (menu/map/place search), gameplay keys must do nothing.
    if (this.isModalOpen()) {
      // M is the map's own toggle: let it close the map it opened. Everything else stays blocked.
      if (e.code === 'KeyM' && !e.repeat && this.isMapModalOpen()) this.emit('toggleMap');
      return;
    }
    if (SCROLL_KEYS.has(e.code)) e.preventDefault();
    if (e.repeat) return; // key auto-repeat must not re-fire one-shot actions (F/M/R/B)
    this.keys.add(e.code);
    if (e.code === 'KeyF') this.emit('toggleView');
    if (e.code === 'KeyM') this.emit('toggleMap');
    if (e.code === 'KeyR') this.emit('recover');
    if (e.code === 'KeyB') this.emit('bell');
  };
  private readonly onKeyUp = (e: KeyboardEvent) => { this.keys.delete(e.code); };
  private readonly onBlur = () => { this.clearHeld(); };
  private readonly onClick = () => {
    if (!this.enabled || this.touchMode || this.isModalOpen()) return;
    if (document.activeElement && (document.activeElement as HTMLElement).closest?.('#ui')) return;
    this.requestLock();
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas; this.touchMode = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    window.addEventListener('keydown', this.onKeyDown); window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur); document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('pointerlockchange', this.onPointerLockChange); canvas.addEventListener('click', this.onClick);
  }

  onAction(handler: (a: InputAction) => void): void { this.actionHandlers.push(handler); }
  private emit(a: InputAction) { for (const h of this.actionHandlers) h(a); }

  /** True while GameUI's modal root (menu, map or place search) is visible. */
  isModalOpen(): boolean {
    if (!this.modalEl) this.modalEl = document.getElementById('ui-modal');
    return !!this.modalEl && !this.modalEl.hidden;
  }
  private isMapModalOpen(): boolean { return this.isModalOpen() && !!this.modalEl?.querySelector('.map-modal'); }
  private isActive(): boolean { return this.enabled && !this.isModalOpen(); }
  private clearHeld(): void {
    this.keys.clear(); this.touchSteer = 0; this.touchThrottle = 0; this.touchBrake = false;
    this.lookX = 0; this.lookY = 0; this.touchLookX = 0; this.touchLookY = 0;
  }
  private onEscapeKey(): void {
    // Let GameUI's own Escape listener close an open dialog instead of re-opening the menu.
    if (this.isModalOpen() || !this.enabled) return;
    this.emit('menu');
    this.exitLock(); // suppress the pointerlockchange-driven second 'menu' emit
  }
  requestLock(): void {
    if (this.touchMode || document.pointerLockElement === this.canvas) return;
    try { const p = this.canvas.requestPointerLock() as unknown as Promise<void> | undefined; p?.catch?.(() => {}); } catch { /* browser denied pointer lock; drag fallback still works */ }
  }
  exitLock(): void {
    if (document.pointerLockElement !== this.canvas) return;
    this.suppressLockLossMenu = true; // programmatic unlock (map/menu open) must not trigger another menu
    document.exitPointerLock();
  }

  get throttle(): number {
    if (!this.isActive()) return 0;
    let v = this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0;
    if (this.touchThrottle > 0) v = Math.max(v, Math.min(1, this.touchThrottle));
    return v;
  }
  get reverseOrBrake(): boolean { return this.isActive() && (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.touchBrake); }
  get brake(): boolean { return this.isActive() && (this.keys.has('Space') || this.touchBrake); }
  get sprint(): boolean { return this.isActive() && (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')); }
  /** +1 = left turn, -1 = right turn. */
  get steer(): number {
    if (!this.isActive()) return 0;
    let s = 0; if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) s += 1; if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) s -= 1;
    return Math.max(-1, Math.min(1, s + this.touchSteer));
  }
  consumeLook(): [number, number] {
    if (this.isModalOpen()) { this.reset(); return [0, 0]; }
    const x = this.lookX + this.touchLookX, y = this.lookY + this.touchLookY;
    this.lookX = 0; this.lookY = 0; this.touchLookX = 0; this.touchLookY = 0; return [x, y];
  }
  reset(): void { this.lookX = 0; this.lookY = 0; this.touchLookX = 0; this.touchLookY = 0; }
  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown); window.removeEventListener('keyup', this.onKeyUp); window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('mousemove', this.onMouseMove); document.removeEventListener('pointerlockchange', this.onPointerLockChange); this.canvas.removeEventListener('click', this.onClick);
  }
}

function isTyping(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null; if (!el || !el.tagName) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return !!(el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="textbox"]'));
}

export type { ViewMode };
