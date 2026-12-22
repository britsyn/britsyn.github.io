import type { Input } from '../gameplay/input';

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** Wires the on-screen joystick, brake button and canvas touch-look to an Input. */
export function attachTouchControls(input: Input, canvas: HTMLCanvasElement, options: { onRecover?: () => void } = {}): { dispose(): void } {
  const root = document.querySelector<HTMLElement>('#ui #touch-root');
  if (!root) return { dispose() {} };

  const wrap = document.createElement('div');
  wrap.className = 'touch-controls';
  wrap.innerHTML =
    '<div class="touch-pad" role="group" tabindex="0" aria-describedby="touch-hint" aria-label="Руль и газ"><span class="touch-knob"></span></div>' +
    '<button class="touch-brake" type="button" aria-label="Тормоз">Тормоз</button>' +
    '<button class="touch-recover" type="button" aria-label="Вернуться на свободное место">R · с места</button>' +
    '<div class="touch-hint" id="touch-hint">Веди пальцем — руль и газ · свайп по городу — осмотр</div>';
  root.replaceChildren(wrap);

  const pad = wrap.querySelector<HTMLElement>('.touch-pad')!;
  const knob = wrap.querySelector<HTMLElement>('.touch-knob')!;
  const brake = wrap.querySelector<HTMLButtonElement>('.touch-brake')!;
  const recoverBtn = wrap.querySelector<HTMLButtonElement>('.touch-recover')!;

  let padPointer: number | null = null;
  let brakePointer: number | null = null;
  let lookPointer: number | null = null;
  let lastX = 0;
  let lastY = 0;

  const setPad = (dx: number, dy: number): void => {
    const rect = pad.getBoundingClientRect();
    const radius = Math.max(1, Math.min(rect.width, rect.height) / 2);
    input.touchSteer = clamp(-dx / radius, -1, 1);
    input.touchThrottle = clamp(-dy / radius, 0, 1);
    const dist = Math.hypot(dx, dy);
    const scale = dist > radius ? radius / dist : 1;
    knob.style.transform = 'translate(' + (dx * scale).toFixed(1) + 'px, ' + (dy * scale).toFixed(1) + 'px)';
  };

  const onPadDown = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse' || padPointer !== null) return;
    e.preventDefault();
    padPointer = e.pointerId;
    try { pad.setPointerCapture(e.pointerId); } catch { /* capture unavailable */ }
    const rect = pad.getBoundingClientRect();
    setPad(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2));
  };
  const onPadMove = (e: PointerEvent): void => {
    if (e.pointerId !== padPointer) return;
    const rect = pad.getBoundingClientRect();
    setPad(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2));
  };
  const endPad = (e: PointerEvent): void => {
    if (e.pointerId !== padPointer) return;
    padPointer = null;
    input.touchSteer = 0;
    input.touchThrottle = 0;
    knob.style.transform = '';
  };

  const onBrakeDown = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse' || brakePointer !== null) return;
    e.preventDefault();
    brakePointer = e.pointerId;
    try { brake.setPointerCapture(e.pointerId); } catch { /* capture unavailable */ }
    input.touchBrake = true;
  };
  const endBrake = (e: PointerEvent): void => {
    if (e.pointerId !== brakePointer) return;
    brakePointer = null;
    input.touchBrake = false;
  };

  const onCanvasDown = (e: PointerEvent): void => {
    if (e.pointerType !== 'touch' || e.target !== canvas || lookPointer !== null) return;
    lookPointer = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* capture unavailable */ }
  };
  const onCanvasMove = (e: PointerEvent): void => {
    if (e.pointerId !== lookPointer) return;
    input.touchLookX += e.clientX - lastX;
    input.touchLookY += e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const endLook = (e: PointerEvent): void => {
    if (e.pointerId === lookPointer) lookPointer = null;
  };

  const resetAll = (): void => {
    padPointer = null;
    brakePointer = null;
    lookPointer = null;
    input.touchSteer = 0;
    input.touchThrottle = 0;
    input.touchBrake = false;
    input.touchLookX = 0;
    input.touchLookY = 0;
    knob.style.transform = '';
  };

  const ac = new AbortController();
  const opts = { signal: ac.signal };
  pad.addEventListener('pointerdown', onPadDown, opts);
  pad.addEventListener('pointermove', onPadMove, opts);
  pad.addEventListener('pointerup', endPad, opts);
  pad.addEventListener('pointercancel', endPad, opts);
  pad.addEventListener('lostpointercapture', endPad, opts);
  brake.addEventListener('pointerdown', onBrakeDown, opts);
  brake.addEventListener('pointerup', endBrake, opts);
  brake.addEventListener('pointercancel', endBrake, opts);
  brake.addEventListener('lostpointercapture', endBrake, opts);
  recoverBtn.addEventListener('click', (e) => { e.preventDefault(); options.onRecover?.(); }, opts);
  canvas.addEventListener('pointerdown', onCanvasDown, opts);
  canvas.addEventListener('pointermove', onCanvasMove, opts);
  canvas.addEventListener('pointerup', endLook, opts);
  canvas.addEventListener('pointercancel', endLook, opts);
  canvas.addEventListener('lostpointercapture', endLook, opts);
  window.addEventListener('blur', resetAll, opts);

  return {
    dispose(): void {
      ac.abort();
      resetAll();
      wrap.remove();
    },
  };
}
