/** Funções comuns a todos os cards. */

import type { HassEntity, HomeAssistant } from './types';

export const UNAVAILABLE = 'unavailable';
export const UNKNOWN = 'unknown';

/** Domínios que alternam com um toque. */
export const TOGGLE_DOMAINS: ReadonlySet<string> = new Set([
  'light',
  'switch',
  'fan',
  'input_boolean',
]);

/** Estados tratados como "ligado" para colorir o ícone. */
const ACTIVE_STATES: ReadonlySet<string> = new Set([
  'on',
  'open',
  'opening',
  'unlocked',
  'home',
  'playing',
  'heating',
  'cooling',
  'cleaning',
  'active',
]);

const ENTITY_ID_PATTERN = /^[a-z0-9_]+\.[a-z0-9_]+$/;

export const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE_TOLERANCE = 10;

export function isValidEntityId(value: unknown): value is string {
  return typeof value === 'string' && ENTITY_ID_PATTERN.test(value);
}

export function computeDomain(entityId: string): string {
  return entityId.split('.', 1)[0];
}

/** Verdadeiro quando o estado é `unavailable` ou `unknown`. */
export function isUnavailable(stateObj: HassEntity | undefined): boolean {
  return !stateObj || stateObj.state === UNAVAILABLE || stateObj.state === UNKNOWN;
}

export function isActive(stateObj: HassEntity | undefined): boolean {
  return !!stateObj && ACTIVE_STATES.has(stateObj.state);
}

/** Verdadeiro para luzes que aceitam ajuste de brilho. */
export function supportsBrightness(stateObj: HassEntity | undefined): boolean {
  if (!stateObj || computeDomain(stateObj.entity_id) !== 'light') return false;
  const modes = stateObj.attributes?.supported_color_modes;
  return Array.isArray(modes) && modes.some((mode) => mode !== 'onoff' && mode !== 'unknown');
}

/** Brilho da luz de 0 a 100; uma luz acesa nunca aparece como 0. */
export function brightnessPercent(stateObj: HassEntity | undefined): number {
  const brightness = Number(stateObj?.attributes?.brightness);
  if (stateObj?.state !== 'on' || !(brightness > 0)) return 0;
  return Math.min(100, Math.max(1, Math.round((brightness / 255) * 100)));
}

/** Cor atual da lâmpada em CSS, quando ela informa uma. */
export function lightColor(stateObj: HassEntity | undefined): string | undefined {
  const rgb = stateObj?.attributes?.rgb_color;
  if (!Array.isArray(rgb) || rgb.length !== 3 || !rgb.every(Number.isFinite)) return undefined;
  return `rgb(${rgb.join(', ')})`;
}

export function setBrightness(
  hass: HomeAssistant,
  entityId: string,
  percent: number,
): Promise<unknown> {
  return percent > 0
    ? hass.callService('light', 'turn_on', { entity_id: entityId, brightness_pct: percent })
    : hass.callService('light', 'turn_off', { entity_id: entityId });
}

/**
 * Texto do estado: "Indisponível", "Desconhecido" ou o estado formatado
 * pelo Home Assistant (traduzido e com unidade).
 */
export function formatState(
  hass: HomeAssistant | undefined,
  stateObj: HassEntity | undefined,
): string {
  if (!stateObj) return '';
  if (stateObj.state === UNAVAILABLE) return 'Indisponível';
  if (stateObj.state === UNKNOWN) return 'Desconhecido';
  if (typeof hass?.formatEntityState === 'function') {
    return hass.formatEntityState(stateObj);
  }
  const unit = stateObj.attributes?.unit_of_measurement;
  return unit ? `${stateObj.state} ${unit}` : stateObj.state;
}

export function entityName(
  stateObj: HassEntity | undefined,
  config: { name?: string; entity?: string } | undefined,
): string {
  return config?.name || stateObj?.attributes?.friendly_name || config?.entity || '';
}

export function fireEvent(node: EventTarget, type: string, detail: unknown = {}): void {
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

/** Abre a janela de detalhes da entidade. */
export function showMoreInfo(node: EventTarget, entityId: string): void {
  fireEvent(node, 'hass-more-info', { entityId });
}

export function toggleEntity(hass: HomeAssistant, entityId: string): Promise<unknown> {
  return hass.callService('homeassistant', 'toggle', { entity_id: entityId });
}

export interface PressCallbacks {
  onTap: (ev: Event) => void;
  onHold: (ev: Event) => void;
}

export interface PressHandlers {
  cancel: () => void;
  pointerdown: (ev: PointerEvent) => void;
  pointermove: (ev: PointerEvent) => void;
  pointerup: () => void;
  pointercancel: () => void;
  pointerleave: () => void;
  contextmenu: (ev: Event) => void;
  click: (ev: Event) => void;
}

/**
 * Diferencia toque de toque longo em um elemento.
 *
 * Devolve os handlers para ligar no template. O toque usa o evento `click`,
 * que também cobre Enter e Espaço em um <button>. Depois de um toque longo,
 * o `click` seguinte é ignorado, para a ação de toque não disparar junto.
 * O menu de contexto (botão direito, ou Shift+F10 no teclado) equivale ao
 * toque longo.
 */
export function createPressHandlers({ onTap, onHold }: PressCallbacks): PressHandlers {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let held = false;
  let startX = 0;
  let startY = 0;

  const cancel = () => {
    clearTimeout(timer);
    timer = undefined;
  };

  return {
    cancel,
    pointerdown(ev) {
      if (ev.button) return; // somente botão principal ou toque
      held = false;
      startX = ev.clientX ?? 0;
      startY = ev.clientY ?? 0;
      cancel();
      timer = setTimeout(() => {
        timer = undefined;
        held = true;
        onHold(ev);
      }, LONG_PRESS_MS);
    },
    pointermove(ev) {
      if (timer === undefined) return;
      const dx = (ev.clientX ?? 0) - startX;
      const dy = (ev.clientY ?? 0) - startY;
      if (Math.hypot(dx, dy) > LONG_PRESS_MOVE_TOLERANCE) cancel();
    },
    pointerup: cancel,
    pointercancel() {
      cancel();
      held = false;
    },
    pointerleave: cancel,
    contextmenu(ev) {
      ev.preventDefault();
      cancel();
      if (!held) {
        // Em mouse/teclado não há `click` depois; no toque, o timer já tratou.
        onHold(ev);
      }
    },
    click(ev) {
      cancel();
      if (held) {
        held = false;
        return;
      }
      onTap(ev);
    },
  };
}

/**
 * Define o elemento (se ainda não existir) e o registra em
 * `window.customCards`, sem duplicar.
 */
export function registerCard(
  tag: string,
  klass: CustomElementConstructor,
  { name, description }: { name: string; description: string },
): void {
  if (!customElements.get(tag)) {
    customElements.define(tag, klass);
  }
  const cards = (window.customCards ??= []);
  if (!cards.some((card) => card.type === tag)) {
    cards.push({ type: tag, name, description, preview: true });
  }
}
