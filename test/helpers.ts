import { vi, type Mock } from 'vitest';
import type { HassEntity, HassEntityAttributes, HomeAssistant } from '../src/types';

export type MockHass = HomeAssistant & {
  callService: Mock;
  formatEntityState: Mock;
};

/** Cria um objeto de estado como o do Home Assistant. */
export function makeState(
  entityId: string,
  state: string,
  attributes: HassEntityAttributes = {},
): HassEntity {
  return { entity_id: entityId, state, attributes };
}

/** Cria um `hass` falso com os estados informados. */
export function makeHass(
  states: HassEntity[] = [],
  overrides: Partial<HomeAssistant> = {},
): MockHass {
  return {
    states: Object.fromEntries(states.map((s) => [s.entity_id, s])),
    themes: { darkMode: false },
    locale: { language: 'pt-BR' },
    callService: vi.fn(() => Promise.resolve()),
    formatEntityState: vi.fn((stateObj: HassEntity) => `fmt:${stateObj.state}`),
    ...overrides,
  } as MockHass;
}

/** Monta um card no documento e espera a primeira renderização. */
export async function mount<K extends 'glass-tile' | 'glass-water-tank' | 'glass-camera' | 'glass-tv'>(
  tag: K,
  config: unknown,
  hass: HomeAssistant,
): Promise<HTMLElementTagNameMap[K]> {
  const el = document.createElement(tag);
  el.setConfig(config);
  el.hass = hass;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

/** Registra os eventos `hass-more-info` que chegam ao documento. */
export function captureMoreInfo() {
  const events: unknown[] = [];
  const listener = (ev: Event) => events.push((ev as CustomEvent).detail);
  document.addEventListener('hass-more-info', listener);
  return {
    events,
    stop: () => document.removeEventListener('hass-more-info', listener),
  };
}
