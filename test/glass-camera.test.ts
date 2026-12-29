import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/index';
import { GlassCamera, REFRESH_MS, morphFrame } from '../src/cards/glass-camera';
import type { HomeAssistant } from '../src/types';
import { captureMoreInfo, makeHass, makeState, mount } from './helpers';

const CAM = 'camera.porteira';
const PICTURE = `/api/camera_proxy/${CAM}?token=abc`;

class FakePlayer extends HTMLElement {
  hass?: HomeAssistant;
  config?: Record<string, unknown>;
  setConfig(config: Record<string, unknown>) {
    this.config = config;
  }
}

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

const root = (el: GlassCamera) => el.shadowRoot as ShadowRoot;
const images = (el: GlassCamera) => [...root(el).querySelectorAll<HTMLImageElement>('img')];
const tile = (el: GlassCamera) => root(el).querySelector('button.tile') as HTMLButtonElement;
const player = (el: GlassCamera) => root(el).querySelector('webrtc-camera') as FakePlayer | null;
const hassWith = (state = 'idle', overrides: Partial<HomeAssistant> = {}) =>
  makeHass(
    [makeState(CAM, state, { friendly_name: 'Porteira', entity_picture: PICTURE })],
    overrides,
  );

async function finish(el: GlassCamera, type: 'load' | 'error') {
  images(el).at(-1)!.dispatchEvent(new Event(type));
  await el.updateComplete;
}

async function tick(el: GlassCamera, ms = REFRESH_MS) {
  vi.advanceTimersByTime(ms);
  await el.updateComplete;
}

async function openLive(el: GlassCamera) {
  tile(el).click();
  await el.updateComplete;
}

describe('configuração', () => {
  it('valida as opções', () => {
    const el = document.createElement('glass-camera');
    expect(() => el.setConfig(undefined)).toThrow(/configuração inválida/);
    expect(() => el.setConfig({})).toThrow(/"entity" é obrigatória/);
    expect(() => el.setConfig({ entity: 'light.sala' })).toThrow(/camera\.nome/);
    expect(() => el.setConfig({ entity: CAM, live: 'webrtc' })).toThrow(/"live"/);
    expect(() => el.setConfig({ entity: CAM, live: { mode: 1 } })).toThrow(/live\.mode/);
    expect(() => el.setConfig({ entity: CAM, ptz: 'sim' })).toThrow(/"ptz"/);
    expect(() => el.setConfig({ entity: CAM, ptz: { speed: 2 } })).toThrow(/ptz\.speed/);
    expect(() => el.setConfig({ entity: CAM, ptz: false })).not.toThrow();
  });

  it('tem o mesmo tamanho do glass-tile e está no seletor', () => {
    const el = document.createElement('glass-camera');
    expect(el.getGridOptions()).toEqual(document.createElement('glass-tile').getGridOptions());
    expect(window.customCards?.some((c) => c.type === 'glass-camera')).toBe(true);
    expect(GlassCamera.getStubConfig(undefined, ['light.a', CAM]).entity).toBe(CAM);
  });
});

describe('card', () => {
  it('mostra nome e estado; show_state: false esconde o estado', async () => {
    const el = await mount('glass-camera', { entity: CAM }, hassWith());
    expect(root(el).querySelector('.name')?.textContent).toBe('Porteira');
    expect(root(el).querySelector('.state')?.textContent).toBe('fmt:idle');
    el.setConfig({ entity: CAM, name: 'Entrada', show_state: false });
    await el.updateComplete;
    expect(root(el).querySelector('.name')?.textContent).toBe('Entrada');
    expect(root(el).querySelector('.state')).toBeNull();
  });

  it('troca a imagem a cada 10 s, mantendo a anterior até a nova carregar', async () => {
    const el = await mount('glass-camera', { entity: CAM }, hassWith());
    await el.updateComplete;
    expect(images(el)).toHaveLength(1);
    const first = images(el)[0].getAttribute('src')!;
    expect(first.startsWith(`${PICTURE}&_ts=`)).toBe(true);
    await finish(el, 'load');

    await tick(el);
    expect(images(el)).toHaveLength(2);
    expect(images(el)[0].getAttribute('src')).toBe(first);
    expect(images(el)[1].getAttribute('src')).not.toBe(first);
    expect(images(el)[1].classList.contains('ready')).toBe(false);
    await finish(el, 'error');
    expect(images(el).map((i) => i.getAttribute('src'))).toEqual([first]);
  });

  it('não acumula pedidos com a câmera lenta e para fora da tela', async () => {
    const el = await mount('glass-camera', { entity: CAM }, hassWith());
    const src = images(el)[0].getAttribute('src');
    await tick(el);
    expect(images(el).map((i) => i.getAttribute('src'))).toEqual([src]);
    await finish(el, 'load');
    el.remove();
    await tick(el, REFRESH_MS * 3);
    expect(images(el)).toHaveLength(1);
  });

  it('indisponível: sem imagem, e o toque abre os detalhes', async () => {
    const el = await mount('glass-camera', { entity: CAM }, hassWith('unavailable'));
    expect(images(el)).toHaveLength(0);
    expect(root(el).querySelector('.state')?.textContent).toBe('Indisponível');
    await openLive(el);
    expect(root(el).querySelector('dialog')).toBeNull();
    expect(moreInfo.events).toEqual([{ entityId: CAM }]);
  });

  it('avisa quando a entidade não existe', async () => {
    const el = await mount('glass-camera', { entity: CAM }, makeHass());
    expect(root(el).querySelector('[role="alert"]')?.textContent).toContain(CAM);
  });
});

describe('ao vivo', () => {
  it('sem o WebRTC Camera, explica o que falta', async () => {
    const el = await mount('glass-camera', { entity: CAM }, hassWith());
    await openLive(el);
    expect(root(el).querySelector('.missing')?.textContent).toContain('WebRTC Camera');
  });

  it('abre o player com a configuração, pausa a imagem e o remove ao fechar', async () => {
    customElements.define('webrtc-camera', FakePlayer);
    const hass = hassWith();
    const el = await mount(
      'glass-camera',
      { entity: CAM, live: { mode: 'webrtc', muted: false } },
      hass,
    );
    await finish(el, 'load');
    await openLive(el);
    const live = player(el)!;
    expect(root(el).querySelector('dialog')?.open).toBe(true);
    expect(root(el).activeElement).toBe(root(el).querySelector('dialog'));
    expect(live.config).toMatchObject({ entity: CAM, mode: 'webrtc', muted: false });
    expect(live.hass).toBe(hass);
    await tick(el);
    expect(images(el)).toHaveLength(1);
    expect(player(el)).toBe(live);

    (root(el).querySelector('.close') as HTMLButtonElement).click();
    await el.updateComplete;
    expect(root(el).querySelector('dialog')).toBeNull();
    expect(live.isConnected).toBe(false);
    expect(images(el)).toHaveLength(2);
  });

  it('usa os padrões do contrato', async () => {
    const el = await mount('glass-camera', { entity: CAM }, hassWith());
    await openLive(el);
    expect(player(el)!.config).toMatchObject({ mode: 'webrtc,mse,hls,mjpeg', muted: true });
  });

  it('esconde os ícones do player e põe a tela cheia no cabeçalho', async () => {
    const el = await mount('glass-camera', { entity: CAM }, hassWith());
    await openLive(el);
    const style = String(player(el)!.config!.style);
    for (const cls of ['fullscreen', 'screenshot', 'pictureinpicture']) {
      expect(style).toContain(`.controls > .${cls}`);
    }

    const view = root(el).querySelector('.window') as HTMLElement;
    const request = vi.fn(() => Promise.resolve());
    view.requestFullscreen = request;
    const button = root(el).querySelector('.header .fullscreen-button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Tela cheia');
    button.click();
    expect(request).toHaveBeenCalledOnce();

    Object.defineProperty(root(el), 'fullscreenElement', { value: view, configurable: true });
    view.dispatchEvent(new Event('fullscreenchange'));
    await el.updateComplete;
    expect(button.getAttribute('aria-label')).toBe('Sair da tela cheia');
    expect(button.querySelector('ha-icon')?.getAttribute('icon')).toBe('mdi:fullscreen-exit');
  });

  it('as setas chamam onvif.ptz', async () => {
    const hass = hassWith();
    const el = await mount('glass-camera', { entity: CAM, ptz: { speed: 0.8 } }, hass);
    await openLive(el);
    (root(el).querySelector('.ptz .left') as HTMLButtonElement).click();
    expect(hass.callService).toHaveBeenCalledWith('onvif', 'ptz', {
      entity_id: CAM,
      move_mode: 'ContinuousMove',
      pan: 'LEFT',
      speed: 0.8,
      continuous_duration: 0.5,
    });
  });

  it('esconde as setas com ptz: false ou em câmera que não é ONVIF', async () => {
    const off = await mount('glass-camera', { entity: CAM, ptz: false }, hassWith());
    await openLive(off);
    expect(root(off).querySelector('.ptz')).toBeNull();
    const other = await mount(
      'glass-camera',
      { entity: CAM },
      hassWith('idle', { entities: { [CAM]: { platform: 'generic' } } }),
    );
    await openLive(other);
    expect(root(other).querySelector('.ptz')).toBeNull();
  });
});

describe('ações', () => {
  async function gesture(config: Record<string, unknown>, type: 'click' | 'contextmenu') {
    const el = await mount('glass-camera', { entity: CAM, ...config }, hassWith());
    const events: unknown[] = [];
    el.addEventListener('hass-action', (ev) => events.push((ev as CustomEvent).detail));
    tile(el).dispatchEvent(new Event(type, { bubbles: true, cancelable: true }));
    await el.updateComplete;
    return { el, events };
  }

  it('navigate no toque é repassado ao Home Assistant, sem abrir o vídeo', async () => {
    const tap_action = { action: 'navigate', navigation_path: '/painel/cameras' };
    const { el, events } = await gesture({ tap_action }, 'click');
    expect(events).toEqual([{ config: { entity: CAM, tap_action }, action: 'tap' }]);
    expect(root(el).querySelector('dialog')).toBeNull();
  });

  it('toggle usa a entidade da ação, não a câmera', async () => {
    const hold_action = { action: 'toggle', entity: 'switch.portao' };
    const { events } = await gesture({ hold_action }, 'contextmenu');
    expect(events).toEqual([
      { config: { entity: 'switch.portao', hold_action }, action: 'hold' },
    ]);
  });

  it('live no toque longo abre o vídeo; none não faz nada', async () => {
    const { el } = await gesture({ hold_action: { action: 'live' } }, 'contextmenu');
    expect(root(el).querySelector('dialog')).not.toBeNull();
    const none = await gesture({ tap_action: { action: 'none' } }, 'click');
    expect(none.events).toEqual([]);
    expect(root(none.el).querySelector('dialog')).toBeNull();
  });

  it('recusa ações incompletas', () => {
    const el = document.createElement('glass-camera');
    const set = (tap_action: unknown) => () => el.setConfig({ entity: CAM, tap_action });
    expect(set('navigate')).toThrow(/"action"/);
    expect(set({ action: 'toggle' })).toThrow(/precisa de "entity"/);
    expect(set({ action: 'navigate' })).toThrow(/navigation_path/);
  });
});

describe('efeitos', () => {
  it('luz ambiente aparece com a imagem e glow: false desliga', async () => {
    const el = await mount('glass-camera', { entity: CAM }, hassWith());
    expect(root(el).querySelector('.glow')).toBeNull();
    await finish(el, 'load');
    expect(root(el).querySelector('.glow')).not.toBeNull();
    el.setConfig({ entity: CAM, glow: false });
    await el.updateComplete;
    expect(root(el).querySelector('.glow')).toBeNull();
  });

  it('a transformação começa exatamente sobre o card, sem distorcer', () => {
    const rect = (x: number, y: number, w: number, h: number) =>
      ({ left: x, top: y, width: w, height: h, right: x + w, bottom: y + h }) as DOMRect;
    // Card 200x120 em (0,0); janela 800x510 em (100,100), com 60 de cabeçalho.
    const frame = morphFrame(rect(0, 0, 200, 120), rect(100, 100, 800, 510), rect(100, 160, 800, 450), 26);
    const scale = 120 / 450;
    expect(frame.transform).toBe(`translate(-400px, -325px) scale(${scale})`);
    const [top, right, bottom, left] = [...frame.clipPath.matchAll(/(-?[\d.]+)px/g)].map((m) => +m[1]);
    expect((800 - left - right) * scale).toBeCloseTo(200);
    expect((510 - top - bottom) * scale).toBeCloseTo(120);
    expect(top).toBeCloseTo(60);
  });

  it('Esc e ✕ não reabrem a janela', async () => {
    const el = await mount('glass-camera', { entity: CAM }, hassWith());
    await openLive(el);
    root(el).querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true }));
    await el.updateComplete;
    expect(root(el).querySelector('dialog')).toBeNull();
    await openLive(el);
    expect(root(el).querySelector('dialog')?.open).toBe(true);
  });
});

describe('hash na URL', () => {
  const dialog = (el: GlassCamera) => root(el).querySelector('dialog');
  const closeLive = async (el: GlassCamera) => {
    (root(el).querySelector('.close') as HTMLButtonElement).click();
    await el.updateComplete;
  };

  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('abre o vídeo ao carregar, limpa o hash e não reabre ao fechar', async () => {
    window.history.replaceState({ root: true }, '', '/home-chacara/home?edit=0#camera-porteira');
    const el = await mount('glass-camera', { entity: CAM, hash: 'camera-porteira' }, hassWith());
    await el.updateComplete;
    expect(dialog(el)?.open).toBe(true);
    expect(window.location.hash).toBe('');
    expect(window.location.pathname + window.location.search).toBe('/home-chacara/home?edit=0');
    expect(window.history.state).toEqual({ root: true });

    await closeLive(el);
    expect(dialog(el)).toBeNull();
    await openLive(el);
    expect(dialog(el)?.open).toBe(true);
  });

  it('abre com location-changed e hashchange; para de ouvir ao sair da tela', async () => {
    const el = await mount('glass-camera', { entity: CAM, hash: 'camera-porteira' }, hassWith());
    for (const type of ['location-changed', 'hashchange']) {
      window.history.replaceState(null, '', '/home#camera-porteira');
      window.dispatchEvent(new Event(type));
      await el.updateComplete;
      expect(dialog(el)?.open).toBe(true);
      await closeLive(el);
    }
    el.remove();
    window.history.replaceState(null, '', '/home#camera-porteira');
    window.dispatchEvent(new Event('hashchange'));
    expect(window.location.hash).toBe('#camera-porteira');
  });

  it('ignora outro hash, card sem a opção e hass ausente', async () => {
    window.history.replaceState(null, '', '/home#camera-garagem');
    const other = await mount('glass-camera', { entity: CAM, hash: 'camera-porteira' }, hassWith());
    const plain = await mount('glass-camera', { entity: CAM }, hassWith());
    await plain.updateComplete;
    expect(dialog(other)).toBeNull();
    expect(dialog(plain)).toBeNull();
    expect(window.location.hash).toBe('#camera-garagem');

    window.history.replaceState(null, '', '/home#camera-porteira');
    const noHass = document.createElement('glass-camera') as GlassCamera;
    noHass.setConfig({ entity: CAM, hash: 'camera-porteira' });
    document.body.append(noHass);
    await noHass.updateComplete;
    expect(window.location.hash).toBe('#camera-porteira');
  });

  it('valida a opção', () => {
    const el = document.createElement('glass-camera') as GlassCamera;
    expect(() => el.setConfig({ entity: CAM, hash: '#camera' })).toThrow(/hash/);
    expect(() => el.setConfig({ entity: CAM, hash: 5 })).toThrow(/hash/);
  });
});

describe('movimento, foto, gravação e privacidade', () => {
  const MOTION = 'binary_sensor.porteira_motion';
  const PRIVACY = 'switch.porteira_privacy';
  const full = (motion = 'off', privacy = 'off') =>
    makeHass(
      [
        makeState(CAM, 'idle', { entity_picture: PICTURE, supported_features: 2 }),
        makeState(MOTION, motion, { device_class: 'motion' }),
        makeState('binary_sensor.outro', 'on', { device_class: 'motion' }),
        makeState(PRIVACY, privacy),
      ],
      {
        entities: {
          [CAM]: { platform: 'onvif', device_id: 'd1' },
          [MOTION]: { device_id: 'd1' },
          'binary_sensor.outro': { device_id: 'd2' },
        },
      },
    );
  const button = (el: GlassCamera, cls: string) =>
    root(el).querySelector(`.${cls}`) as HTMLButtonElement | null;
  const settle = async (el: GlassCamera) => {
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
  };

  it('acha o sensor do mesmo dispositivo e atualiza a imagem na hora', async () => {
    const el = await mount('glass-camera', { entity: CAM, show_state: false }, full());
    await finish(el, 'load');
    expect(root(el).querySelector('.alert')).toBeNull();
    vi.advanceTimersByTime(2000);
    el.hass = full('on');
    await el.updateComplete;
    expect(root(el).querySelector('.alert')).not.toBeNull();
    expect(root(el).querySelector('.state')?.textContent).toBe('Movimento detectado');
    expect(images(el)).toHaveLength(2);
    el.setConfig({ entity: CAM, motion: false });
    await el.updateComplete;
    expect(root(el).querySelector('.alert')).toBeNull();
  });

  it('foto: salva na pasta e avisa; erro também aparece', async () => {
    vi.setSystemTime(new Date(2026, 11, 27, 9, 5, 3));
    const hass = full();
    const el = await mount('glass-camera', { entity: CAM }, hass);
    await openLive(el);
    button(el, 'snapshot-button')!.click();
    await settle(el);
    expect(hass.callService).toHaveBeenCalledWith('camera', 'snapshot', {
      entity_id: CAM,
      filename: '/media/cameras/porteira_20261227_090503.jpg',
    });
    expect(root(el).querySelector('.notice')?.textContent).toContain('Foto salva');
    hass.callService.mockRejectedValueOnce(new Error('sem permissão'));
    button(el, 'snapshot-button')!.click();
    await settle(el);
    expect(root(el).querySelector('.notice.error')?.textContent).toContain('sem permissão');
  });

  it('gravação: fica ativa até a ação responder', async () => {
    const hass = full();
    let done = () => {};
    hass.callService.mockReturnValueOnce(new Promise<void>((resolve) => (done = resolve)));
    const el = await mount('glass-camera', { entity: CAM, record: { duration: 12 } }, hass);
    await openLive(el);
    button(el, 'record-button')!.click();
    await settle(el);
    expect(hass.callService.mock.calls[0][2]).toMatchObject({ duration: 12 });
    expect(button(el, 'record-button')!.disabled).toBe(true);
    done();
    await settle(el);
    expect(button(el, 'record-button')!.disabled).toBe(false);
    expect(root(el).querySelector('.notice')?.textContent).toContain('Vídeo salvo');
  });

  it('esconde os botões desligados ou sem suporte', async () => {
    const el = await mount('glass-camera', { entity: CAM, snapshot: false }, hassWith());
    await openLive(el);
    for (const cls of ['snapshot-button', 'record-button', 'privacy-button']) {
      expect(button(el, cls)).toBeNull();
    }
  });

  it('privacidade: esconde a imagem, encerra o vídeo e volta depois', async () => {
    const hass = full();
    const el = await mount('glass-camera', { entity: CAM, privacy: PRIVACY }, hass);
    await finish(el, 'load');
    await openLive(el);
    const live = player(el)!;
    button(el, 'privacy-button')!.click();
    expect(hass.callService).toHaveBeenCalledWith('homeassistant', 'toggle', {
      entity_id: PRIVACY,
    });
    el.hass = full('off', 'on');
    await el.updateComplete;
    expect(live.isConnected).toBe(false);
    expect(images(el)).toHaveLength(0);
    expect(root(el).querySelector('.glow')).toBeNull();
    expect(root(el).querySelector('.state')?.textContent).toBe('Privacidade ativada');
    expect(root(el).querySelector('.private ha-icon')).not.toBeNull();
    expect(root(el).querySelector('.private')?.textContent?.trim()).toBe('');
    await tick(el, REFRESH_MS * 2);
    expect(images(el)).toHaveLength(0);
    el.hass = full();
    await el.updateComplete;
    expect(player(el)).not.toBeNull();
  });

  it('valida as opções novas', () => {
    const el = document.createElement('glass-camera');
    const set = (extra: object) => () => el.setConfig({ entity: CAM, ...extra });
    expect(set({ motion: 'x' })).toThrow(/"motion"/);
    expect(set({ privacy: 'sensor.a' })).toThrow(/"privacy"/);
    expect(set({ record: { duration: 0 } })).toThrow(/record\.duration/);
    expect(set({ media_path: 'fotos' })).toThrow(/"media_path"/);
  });
});
