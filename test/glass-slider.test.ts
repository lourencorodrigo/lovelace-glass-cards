import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/index';
import type { GlassTile } from '../src/cards/glass-tile';
import type { GlassSlider } from '../src/components/glass-slider';
import { makeHass, makeState, mount } from './helpers';

const LIGHT = 'light.exemplo';
const DIMMABLE = { supported_color_modes: ['brightness'] };
const on = (brightness: number) => makeState(LIGHT, 'on', { ...DIMMABLE, brightness });
const off = () => makeState(LIGHT, 'off', DIMMABLE);

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
});

const sliderOf = (el: GlassTile) =>
  el.shadowRoot!.querySelector('glass-slider') as GlassSlider;
const track = (el: GlassTile) =>
  sliderOf(el).shadowRoot!.querySelector('.slider') as HTMLElement;
const stateText = (el: GlassTile) =>
  el.shadowRoot!.querySelector('.state')?.textContent?.trim();
const now = (el: GlassTile) => track(el).getAttribute('aria-valuenow');

async function settle(el: GlassTile) {
  await el.updateComplete;
  await sliderOf(el).updateComplete;
}

async function mountSlider(state = on(128), slider_style = 'capsule') {
  const hass = makeHass([state]);
  const el = await mount('glass-tile', { entity: LIGHT, slider: true, slider_style }, hass);
  await settle(el);
  // Descontado o raio da cápsula, o percurso útil vai de 0 a 200.
  track(el).getBoundingClientRect = () => ({ left: -22, width: 244 }) as DOMRect;
  return { el, hass };
}

function pointer(el: GlassTile, type: string, clientX = 0) {
  track(el).dispatchEvent(
    Object.assign(new Event(type, { bubbles: true }), { clientX, pointerId: 1, button: 0 }),
  );
}

const key = (el: GlassTile, type: string, name: string) =>
  track(el).dispatchEvent(new KeyboardEvent(type, { key: name }));

describe('quando aparece', () => {
  it('só com slider: true e em luz com brilho', async () => {
    const plain = await mount('glass-tile', { entity: LIGHT }, makeHass([on(128)]));
    expect(sliderOf(plain)).toBeNull();

    const onoff = makeState(LIGHT, 'on', { supported_color_modes: ['onoff'] });
    const simple = await mount('glass-tile', { entity: LIGHT, slider: true }, makeHass([onoff]));
    expect(sliderOf(simple)).toBeNull();

    const { el } = await mountSlider();
    expect(sliderOf(el)).not.toBeNull();
    expect(el.shadowRoot!.querySelector('button glass-slider')).toBeNull();
    expect(el.getGridOptions()).toMatchObject({ rows: 3, min_rows: 3 });
  });

  it('rejeita slider que não é booleano', () => {
    const el = document.createElement('glass-tile');
    expect(() => el.setConfig({ entity: LIGHT, slider: 'sim' })).toThrow(/"slider"/);
  });
});

describe('valor', () => {
  it('mostra o brilho atual, e zero com a luz desligada', async () => {
    const { el } = await mountSlider();
    expect(now(el)).toBe('50');
    expect(stateText(el)).toBe('fmt:on · 50%');

    el.hass = makeHass([off()]);
    await settle(el);
    expect(now(el)).toBe('0');
    expect(stateText(el)).toBe('fmt:off');
    expect(track(el).classList.contains('lit')).toBe(false);
  });
});

describe('cor', () => {
  it('usa a cor da lâmpada quando ela informa uma', async () => {
    const { el } = await mountSlider();
    expect(sliderOf(el).getAttribute('style')).toBeNull();

    const colored = on(128);
    colored.attributes.rgb_color = [255, 120, 40];
    el.hass = makeHass([colored]);
    await settle(el);
    expect(sliderOf(el).getAttribute('style')).toContain('rgb(255, 120, 40)');
  });
});

describe('arrastar', () => {
  it('envia uma vez, ao soltar, sem alternar a luz', async () => {
    const { el, hass } = await mountSlider();
    pointer(el, 'pointerdown', 100);
    pointer(el, 'pointermove', 120);
    pointer(el, 'pointermove', 150);
    await settle(el);
    expect(stateText(el)).toBe('75%');
    expect(hass.callService).not.toHaveBeenCalled();

    pointer(el, 'pointerup', 150);
    await settle(el);
    expect(hass.callService.mock.calls).toEqual([
      ['light', 'turn_on', { entity_id: LIGHT, brightness_pct: 75 }],
    ]);
    expect(now(el)).toBe('75');
  });

  it('limita às pontas, e 0% desliga', async () => {
    const { el, hass } = await mountSlider();
    pointer(el, 'pointerdown', 100);
    pointer(el, 'pointermove', -50);
    pointer(el, 'pointerup', -50);
    expect(hass.callService.mock.calls).toEqual([['light', 'turn_off', { entity_id: LIGHT }]]);
  });

  it('cancelar (rolagem) volta ao valor atual sem enviar', async () => {
    const { el, hass } = await mountSlider();
    pointer(el, 'pointerdown', 180);
    pointer(el, 'pointercancel');
    await settle(el);
    expect(hass.callService).not.toHaveBeenCalled();
    expect(now(el)).toBe('50');
    expect(stateText(el)).toBe('fmt:on · 50%');
  });

  it('volta ao valor atual se o serviço falhar', async () => {
    const { el, hass } = await mountSlider();
    hass.callService.mockRejectedValueOnce(new Error('falhou'));
    pointer(el, 'pointerdown', 180);
    pointer(el, 'pointerup', 180);
    await Promise.resolve();
    await Promise.resolve();
    await settle(el);
    expect(now(el)).toBe('50');
  });

  it('volta ao valor atual se a luz não responder', async () => {
    const { el } = await mountSlider();
    vi.useFakeTimers();
    pointer(el, 'pointerdown', 180);
    pointer(el, 'pointerup', 180);
    await settle(el);
    expect(now(el)).toBe('90');
    vi.advanceTimersByTime(3000);
    await settle(el);
    expect(now(el)).toBe('50');
  });

  it('ignora o ponteiro com a luz indisponível', async () => {
    const { el, hass } = await mountSlider(makeState(LIGHT, 'unavailable', DIMMABLE));
    pointer(el, 'pointerdown', 100);
    pointer(el, 'pointerup', 100);
    expect(hass.callService).not.toHaveBeenCalled();
    expect(track(el).getAttribute('aria-disabled')).toBe('true');
  });
});

describe('teclado e botão', () => {
  it('segurar a seta envia só ao soltar', async () => {
    const { el, hass } = await mountSlider();
    key(el, 'keydown', 'ArrowRight');
    key(el, 'keydown', 'ArrowRight');
    key(el, 'keydown', 'PageUp');
    expect(hass.callService).not.toHaveBeenCalled();
    key(el, 'keyup', 'PageUp');
    expect(hass.callService.mock.calls).toEqual([
      ['light', 'turn_on', { entity_id: LIGHT, brightness_pct: 62 }],
    ]);
  });

  it('o resto do card continua alternando', async () => {
    const { el, hass } = await mountSlider();
    el.shadowRoot!.querySelector('button')!.click();
    expect(hass.callService).toHaveBeenCalledWith('homeassistant', 'toggle', {
      entity_id: LIGHT,
    });
  });
});

describe('estilo card', () => {
  const button = (el: GlassTile) => el.shadowRoot!.querySelector('button')!;
  const send = (el: GlassTile, type: string, clientX = 0, clientY = 0) =>
    button(el).dispatchEvent(
      Object.assign(new Event(type, { bubbles: true }), {
        clientX,
        clientY,
        pointerId: 1,
        button: 0,
      }),
    );

  async function mountCard(state = on(128)) {
    const mounted = await mountSlider(state, 'card');
    mounted.el.getBoundingClientRect = () => ({ left: 0, width: 200 }) as DOMRect;
    return mounted;
  }

  it('é o padrão, ocupa 2 linhas e mostra a porcentagem', async () => {
    const el = await mount('glass-tile', { entity: LIGHT, slider: true }, makeHass([on(128)]));
    expect(sliderOf(el).variant).toBe('card');
    expect(el.getGridOptions()).toMatchObject({ rows: 2, min_rows: 2 });
    expect(el.shadowRoot!.querySelector('.percent')?.textContent).toBe('50%');
    expect(stateText(el)).toBe('fmt:on');
  });

  it('rejeita um estilo desconhecido', () => {
    const el = document.createElement('glass-tile');
    expect(() => el.setConfig({ entity: LIGHT, slider_style: 'anel' })).toThrow(/slider_style/);
  });

  it('arrastar para o lado ajusta a partir do valor atual, sem alternar', async () => {
    const { el, hass } = await mountCard();
    send(el, 'pointerdown', 20);
    send(el, 'pointermove', 30);
    send(el, 'pointermove', 80);
    await settle(el);
    expect(el.shadowRoot!.querySelector('.percent')?.textContent).toBe('75%');
    send(el, 'pointerup', 80);
    button(el).click(); // o click que o navegador dispara ao soltar
    expect(hass.callService.mock.calls).toEqual([
      ['light', 'turn_on', { entity_id: LIGHT, brightness_pct: 75 }],
    ]);
  });

  it('toque com pequeno tremor continua alternando', async () => {
    const { el, hass } = await mountCard();
    send(el, 'pointerdown', 20);
    send(el, 'pointermove', 24);
    send(el, 'pointerup', 24);
    button(el).click();
    expect(hass.callService.mock.calls).toEqual([
      ['homeassistant', 'toggle', { entity_id: LIGHT }],
    ]);
  });

  it('movimento vertical é rolagem e não ajusta', async () => {
    const { el, hass } = await mountCard();
    send(el, 'pointerdown', 20, 0);
    send(el, 'pointermove', 22, 30);
    send(el, 'pointermove', 120, 30);
    send(el, 'pointercancel');
    expect(hass.callService).not.toHaveBeenCalled();
    expect(now(el)).toBe('50');
  });

  it('cancelar no meio do arrasto volta ao valor atual', async () => {
    const { el, hass } = await mountCard();
    send(el, 'pointerdown', 20);
    send(el, 'pointermove', 30);
    send(el, 'pointermove', 80);
    send(el, 'pointercancel');
    await settle(el);
    expect(hass.callService).not.toHaveBeenCalled();
    expect(now(el)).toBe('50');
  });

  it('arrastar depois do toque longo não ajusta', async () => {
    const { el, hass } = await mountCard();
    vi.useFakeTimers();
    send(el, 'pointerdown', 20);
    vi.advanceTimersByTime(500);
    send(el, 'pointermove', 30);
    send(el, 'pointermove', 120);
    send(el, 'pointerup', 120);
    expect(hass.callService).not.toHaveBeenCalled();
  });
});
