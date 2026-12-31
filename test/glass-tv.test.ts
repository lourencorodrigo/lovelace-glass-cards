import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/index';
import { GlassTv, HOLD_MS, REPEAT_MS, SWIPE_STEP } from '../src/cards/glass-tv';
import { captureMoreInfo, makeHass, makeState, mount, type MockHass } from './helpers';

const TV = 'media_player.samsung_tv';
const REMOTE = 'remote.samsung_tv';

let moreInfo: ReturnType<typeof captureMoreInfo>;

beforeEach(() => {
  vi.useFakeTimers();
  moreInfo = captureMoreInfo();
});

afterEach(() => {
  moreInfo.stop();
  document.body.innerHTML = '';
  vi.useRealTimers();
});

const root = (el: GlassTv) => el.shadowRoot as ShadowRoot;
const tile = (el: GlassTv) => root(el).querySelector('button.tile') as HTMLButtonElement;
const dialog = (el: GlassTv) => root(el).querySelector('dialog');
const find = (el: GlassTv, selector: string) =>
  root(el).querySelector(selector) as HTMLElement;
const key = (el: GlassTv, name: string) => find(el, `[data-key="${name}"]`);

const hassWith = (state = 'on', remote = REMOTE) =>
  makeHass([
    makeState(TV, state, { friendly_name: 'TV da Sala' }),
    makeState(remote, state === 'on' ? 'on' : 'off'),
  ]);

async function open(config: Record<string, unknown> = {}, hass: MockHass = hassWith()) {
  const el = await mount('glass-tv', { entity: TV, ...config }, hass);
  tile(el).click();
  await el.updateComplete;
  return { el, hass };
}

function pointer(target: HTMLElement, type: string, clientX = 0, clientY = 0) {
  target.dispatchEvent(
    Object.assign(new Event(type, { bubbles: true }), {
      clientX,
      clientY,
      pointerId: 1,
      button: 0,
    }),
  );
}

const sent = (hass: MockHass) =>
  hass.callService.mock.calls
    .filter(([domain, service]) => domain === 'remote' && service === 'send_command')
    .map(([, , data]) => data.command);

describe('configuração', () => {
  it('valida as opções', () => {
    const el = document.createElement('glass-tv');
    expect(() => el.setConfig(undefined)).toThrow(/configuração inválida/);
    expect(() => el.setConfig({})).toThrow(/"entity" é obrigatória/);
    expect(() => el.setConfig({ entity: 'light.sala' })).toThrow(/media_player\.nome/);
    expect(() => el.setConfig({ entity: TV, remote: 'switch.tv' })).toThrow(/"remote"/);
    expect(() => el.setConfig({ entity: TV, mac: '1234' })).toThrow(/"mac"/);
    expect(() => el.setConfig({ entity: TV, mac: '98:4e:8a:0f:ef:3a' })).not.toThrow();
    expect(() => el.setConfig({ entity: TV, apps: 'netflix' })).toThrow(/"apps"/);
    expect(() => el.setConfig({ entity: TV, apps: [{ name: 'Netflix' }] })).toThrow(/"apps"/);
    expect(() => el.setConfig({ entity: TV, apps: false })).not.toThrow();
    expect(() => el.setConfig({ entity: TV, apps: [{ name: 'Globoplay', id: 1 }] })).not.toThrow();
  });

  it('tem o mesmo tamanho do glass-tile e está no seletor', () => {
    const el = document.createElement('glass-tv');
    expect(el.getGridOptions()).toEqual(document.createElement('glass-tile').getGridOptions());
    expect(el.getCardSize()).toBe(document.createElement('glass-tile').getCardSize());
    expect(window.customCards?.some((c) => c.type === 'glass-tv')).toBe(true);
    expect(GlassTv.getStubConfig(undefined, ['light.a', TV]).entity).toBe(TV);
  });
});

describe('card', () => {
  it('mostra nome e estado, e destaca a TV ligada', async () => {
    const el = await mount('glass-tv', { entity: TV }, hassWith('on'));
    expect(find(el, '.name').textContent).toBe('TV da Sala');
    expect(find(el, '.state').textContent).toBe('fmt:on');
    expect(tile(el).classList.contains('active')).toBe(true);
    el.hass = hassWith('off');
    await el.updateComplete;
    expect(tile(el).classList.contains('active')).toBe(false);
  });

  it('avisa quando a entidade não existe', async () => {
    const el = await mount('glass-tv', { entity: TV }, makeHass());
    expect(find(el, '.warning').textContent).toContain(TV);
  });

  it('toque abre o controle; toque longo abre os detalhes', async () => {
    const el = await mount('glass-tv', { entity: TV }, hassWith());
    expect(dialog(el)).toBeNull();
    tile(el).dispatchEvent(new Event('contextmenu', { cancelable: true }));
    expect(moreInfo.events).toEqual([{ entityId: TV }]);
    tile(el).click();
    await el.updateComplete;
    expect(dialog(el)?.open).toBe(true);
  });
});

describe('controle', () => {
  it('fecha no ✕ e com Esc', async () => {
    const { el } = await open();
    find(el, '.close').click();
    await el.updateComplete;
    expect(dialog(el)).toBeNull();
    tile(el).click();
    await el.updateComplete;
    dialog(el)!.dispatchEvent(new Event('cancel', { cancelable: true }));
    await el.updateComplete;
    expect(dialog(el)).toBeNull();
  });

  it('envia as teclas pela entidade remote', async () => {
    const { el, hass } = await open();
    for (const name of ['KEY_MUTE', 'KEY_CHUP', 'KEY_CHDOWN', 'KEY_GUIDE', 'KEY_HOME']) {
      key(el, name).click();
    }
    expect(sent(hass)).toEqual(['KEY_MUTE', 'KEY_CHUP', 'KEY_CHDOWN', 'KEY_GUIDE', 'KEY_HOME']);
    expect(hass.callService).toHaveBeenCalledWith('remote', 'send_command', {
      entity_id: REMOTE,
      command: 'KEY_HOME',
    });
  });

  it('usa a entidade de "remote" e avisa quando ela não existe', async () => {
    const custom = await open({ remote: 'remote.outra' }, hassWith('on', 'remote.outra'));
    key(custom.el, 'KEY_MENU').click();
    expect(custom.hass.callService.mock.calls[0][2]).toMatchObject({ entity_id: 'remote.outra' });

    const missing = await open({}, makeHass([makeState(TV, 'on')]));
    key(missing.el, 'KEY_MENU').click();
    await missing.el.updateComplete;
    expect(missing.hass.callService).not.toHaveBeenCalled();
    expect(find(missing.el, '.notice').textContent).toContain(REMOTE);
  });

  it('desliga pelo media_player', async () => {
    const { el, hass } = await open();
    find(el, '.power').click();
    expect(hass.callService).toHaveBeenCalledWith('media_player', 'turn_off', { entity_id: TV });
  });

  it('liga pelo media_player quando ele aceita turn_on, mesmo com "mac"', async () => {
    const tvOff = () => [makeState(TV, 'off', { supported_features: 128 }), makeState(REMOTE, 'off')];
    for (const config of [{}, { mac: 'AA:BB:CC:DD:EE:FF' }]) {
      const { el, hass } = await open(config, makeHass(tvOff()));
      find(el, '.power').click();
      expect(hass.callService).toHaveBeenCalledWith('media_player', 'turn_on', { entity_id: TV });
      expect(hass.callService).toHaveBeenCalledTimes(1);
    }
  });

  it('lê supported_features no momento do toque', async () => {
    const { el, hass } = await open({ mac: 'AA:BB:CC:DD:EE:FF' }, hassWith('off'));
    // Mesmo objeto de estado: o card não renderiza de novo, mas deve ver o valor novo.
    hass.states[TV].attributes.supported_features = 128;
    find(el, '.power').click();
    expect(hass.callService).toHaveBeenCalledWith('media_player', 'turn_on', { entity_id: TV });
  });

  it('sem turn_on, liga com Wake-on-LAN quando "mac" está configurado', async () => {
    const { el, hass } = await open({ mac: 'AA:BB:CC:DD:EE:FF' }, hassWith('off'));
    find(el, '.power').click();
    expect(hass.callService).toHaveBeenCalledWith('wake_on_lan', 'send_magic_packet', {
      mac: 'AA:BB:CC:DD:EE:FF',
    });
    expect(hass.callService).toHaveBeenCalledTimes(1);
  });

  it('sem turn_on nem "mac", avisa e não envia KEY_POWER', async () => {
    const { el, hass } = await open({}, hassWith('off'));
    find(el, '.power').click();
    await el.updateComplete;
    expect(hass.callService).not.toHaveBeenCalled();
    expect(find(el, '.notice').textContent).toContain('A TV não ligou');
  });

  it('abre os apps padrão e os configurados', async () => {
    const { el, hass } = await open();
    const apps = [...root(el).querySelectorAll<HTMLElement>('.apps button')];
    expect(apps.map((b) => b.title)).toEqual(['Netflix', 'Prime Video', 'YouTube']);
    apps[0].click();
    expect(hass.callService).toHaveBeenCalledWith('media_player', 'play_media', {
      entity_id: TV,
      media_content_type: 'app',
      media_content_id: '3201907018807',
    });

    const custom = await open({ apps: [{ name: 'Globoplay', id: 123 }] });
    find(custom.el, '.apps button').click();
    expect(custom.hass.callService.mock.calls[0][2]).toMatchObject({ media_content_id: '123' });

    const none = await open({ apps: false });
    expect(find(none.el, '.apps')).toBeNull();
  });

  it('mostra o erro quando a ação falha', async () => {
    const { el, hass } = await open();
    hass.callService.mockRejectedValueOnce({ message: 'TV fora da rede' });
    key(el, 'KEY_HOME').click();
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(find(el, '.notice').textContent).toContain('TV fora da rede');
  });

  it('volume: um toque envia uma vez; segurando, repete', async () => {
    const { el, hass } = await open();
    const up = key(el, 'KEY_VOLUP');
    pointer(up, 'pointerdown');
    pointer(up, 'pointerup');
    up.click();
    expect(sent(hass)).toEqual(['KEY_VOLUP']);

    pointer(up, 'pointerdown');
    vi.advanceTimersByTime(HOLD_MS + REPEAT_MS * 2);
    pointer(up, 'pointerup');
    up.click(); // o click de quando o dedo sai não conta
    expect(sent(hass)).toHaveLength(4);
    vi.advanceTimersByTime(REPEAT_MS * 5);
    expect(sent(hass)).toHaveLength(4);
  });
});

describe('navegação', () => {
  it('touchpad: deslizar envia direções e tocar confirma', async () => {
    const { el, hass } = await open();
    const pad = find(el, '.surface');
    pointer(pad, 'pointerdown', 100, 100);
    pointer(pad, 'pointermove', 100 + SWIPE_STEP, 100);
    pointer(pad, 'pointermove', 100 + SWIPE_STEP * 2, 100);
    pointer(pad, 'pointermove', 100 + SWIPE_STEP * 2, 100 - SWIPE_STEP);
    pointer(pad, 'pointerup');
    expect(sent(hass)).toEqual(['KEY_RIGHT', 'KEY_RIGHT', 'KEY_UP']);

    pointer(pad, 'pointerdown', 50, 50);
    pointer(pad, 'pointermove', 55, 52);
    pointer(pad, 'pointerup', 55, 52);
    expect(sent(hass).at(-1)).toBe('KEY_ENTER');

    pointer(pad, 'pointerdown', 50, 50);
    pointer(pad, 'pointercancel');
    pointer(pad, 'pointerup');
    expect(sent(hass)).toHaveLength(4);
  });

  it('touchpad aceita o teclado', async () => {
    const { el, hass } = await open();
    const pad = find(el, '.surface');
    for (const name of ['ArrowLeft', 'ArrowDown', 'Enter', 'Backspace', 'a']) {
      pad.dispatchEvent(new KeyboardEvent('keydown', { key: name }));
    }
    expect(sent(hass)).toEqual(['KEY_LEFT', 'KEY_DOWN', 'KEY_ENTER', 'KEY_RETURN']);
  });

  it('alterna entre touchpad, botões de direção e números', async () => {
    const { el, hass } = await open();
    find(el, '.mode').click();
    await el.updateComplete;
    expect(find(el, '.surface')).toBeNull();
    key(el, 'KEY_UP').click();
    key(el, 'KEY_ENTER').click();

    find(el, '.numbers-toggle').click();
    await el.updateComplete;
    expect(find(el, '.dpad')).toBeNull();
    key(el, 'KEY_7').click();
    key(el, 'KEY_0').click();
    expect(sent(hass)).toEqual(['KEY_UP', 'KEY_ENTER', 'KEY_7', 'KEY_0']);

    find(el, '.numbers-toggle').click();
    await el.updateComplete;
    expect(find(el, '.surface')).not.toBeNull();
  });
});
