import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/index';
import { GlassTile } from '../src/cards/glass-tile';
import { LONG_PRESS_MS, registerCard } from '../src/utils';
import { captureMoreInfo, makeHass, makeState, mount } from './helpers';

const LIGHT = 'light.exemplo';
const SENSOR = 'sensor.exemplo';

let moreInfo: ReturnType<typeof captureMoreInfo>;

beforeEach(() => {
  moreInfo = captureMoreInfo();
});

afterEach(() => {
  moreInfo.stop();
  document.body.innerHTML = '';
  vi.useRealTimers();
});

const root = (el: GlassTile) => el.shadowRoot as ShadowRoot;
const button = (el: GlassTile) => root(el).querySelector('button') as HTMLButtonElement;
const text = (el: GlassTile, selector: string) =>
  root(el).querySelector(selector)?.textContent?.trim();

describe('registro', () => {
  it('define o elemento e o registra em window.customCards', () => {
    expect(customElements.get('glass-tile')).toBe(GlassTile);
    const entry = window.customCards?.find((card) => card.type === 'glass-tile');
    expect(entry).toMatchObject({ type: 'glass-tile', preview: true });
    expect(entry?.name).toBeTruthy();
    expect(entry?.description).toBeTruthy();
  });

  it('não duplica nem quebra ao registrar duas vezes', () => {
    expect(() =>
      registerCard('glass-tile', GlassTile, { name: 'x', description: 'y' }),
    ).not.toThrow();
    expect(window.customCards?.filter((card) => card.type === 'glass-tile')).toHaveLength(1);
  });
});

describe('configuração', () => {
  it('lança erro claro sem entity', () => {
    const el = document.createElement('glass-tile');
    expect(() => el.setConfig({})).toThrow(/"entity" é obrigatória/);
    expect(() => el.setConfig(undefined)).toThrow(/configuração inválida/);
  });

  it('lança erro com entity em formato inválido', () => {
    const el = document.createElement('glass-tile');
    expect(() => el.setConfig({ entity: 'sem-dominio' })).toThrow(/dominio\.nome/);
    expect(() => el.setConfig({ entity: 42 })).toThrow(/dominio\.nome/);
  });

  it('informa tamanhos para masonry e seções', () => {
    const el = document.createElement('glass-tile');
    expect(el.getCardSize()).toBe(2);
    expect(el.getGridOptions()).toMatchObject({ columns: 6, rows: 2 });
  });

  it('getStubConfig prefere uma entidade que alterna e não inventa nomes', () => {
    expect(GlassTile.getStubConfig({}, ['sensor.a', 'switch.b'], [])).toEqual({
      entity: 'switch.b',
    });
    expect(GlassTile.getStubConfig({}, [], ['sensor.a'])).toEqual({ entity: 'sensor.a' });
    expect(GlassTile.getStubConfig({}, [], [])).toEqual({ entity: '' });
  });

  it('getConfigForm descreve o editor com rótulos em português', () => {
    const form = GlassTile.getConfigForm();
    expect(form.schema.map((field) => field.name)).toEqual([
      'entity',
      'name',
      'icon',
      'svg',
      'svg_active',
      'slider',
      'slider_style',
    ]);
    expect(form.schema[0].required).toBe(true);
    expect(form.computeLabel?.(form.schema[0])).toBe('Entidade');
  });
});

describe('renderização', () => {
  it('mostra nome e estado formatado pelo Home Assistant', async () => {
    const state = makeState(LIGHT, 'on', { friendly_name: 'Luz da sala' });
    const hass = makeHass([state]);
    const el = await mount('glass-tile', { entity: LIGHT }, hass);

    expect(text(el, '.name')).toBe('Luz da sala');
    expect(text(el, '.state')).toBe('fmt:on');
    expect(hass.formatEntityState).toHaveBeenCalledWith(state);
    expect(button(el).classList.contains('active')).toBe(true);
    expect(button(el).getAttribute('aria-pressed')).toBe('true');
  });

  it('mostra o svg no lugar do ícone e troca para svg_active quando ligado', async () => {
    const config = { entity: LIGHT, svg: '/local/off.svg', svg_active: '/local/on.svg' };
    const off = await mount('glass-tile', config, makeHass([makeState(LIGHT, 'off')]));
    expect(root(off).querySelector('ha-state-icon')).toBeNull();
    expect(root(off).querySelector('.icon img')?.getAttribute('src')).toBe('/local/off.svg');

    const on = await mount('glass-tile', config, makeHass([makeState(LIGHT, 'on')]));
    expect(root(on).querySelector('.icon img')?.getAttribute('src')).toBe('/local/on.svg');

    const only = await mount(
      'glass-tile',
      { entity: LIGHT, svg: '/local/off.svg' },
      makeHass([makeState(LIGHT, 'on')]),
    );
    expect(root(only).querySelector('.icon img')?.getAttribute('src')).toBe('/local/off.svg');
  });

  it('lança erro com svg que não é texto', () => {
    const el = document.createElement('glass-tile');
    expect(() => el.setConfig({ entity: LIGHT, svg: 42 })).toThrow(/"svg" deve ser a URL/);
  });

  it('usa name e icon da configuração', async () => {
    const hass = makeHass([makeState(LIGHT, 'off', { friendly_name: 'Luz' })]);
    const el = await mount(
      'glass-tile',
      { entity: LIGHT, name: 'Sala de TV', icon: 'mdi:lightbulb' },
      hass,
    );

    expect(text(el, '.name')).toBe('Sala de TV');
    const icon = root(el).querySelector('ha-state-icon') as HTMLElement & { icon?: string };
    expect(icon.icon).toBe('mdi:lightbulb');
    expect(button(el).classList.contains('active')).toBe(false);
    expect(button(el).getAttribute('aria-pressed')).toBe('false');
  });

  it('atualiza quando o estado muda', async () => {
    const el = await mount('glass-tile', { entity: LIGHT }, makeHass([makeState(LIGHT, 'off')]));
    expect(text(el, '.state')).toBe('fmt:off');

    el.hass = makeHass([makeState(LIGHT, 'on')]);
    await el.updateComplete;
    expect(text(el, '.state')).toBe('fmt:on');
    expect(button(el).classList.contains('active')).toBe(true);
  });

  it('esmaece e mostra "Indisponível"', async () => {
    const hass = makeHass([makeState(LIGHT, 'unavailable')]);
    const el = await mount('glass-tile', { entity: LIGHT }, hass);

    expect(text(el, '.state')).toBe('Indisponível');
    expect(button(el).classList.contains('unavailable')).toBe(true);
    expect(button(el).classList.contains('active')).toBe(false);
  });

  it('esmaece e mostra "Desconhecido"', async () => {
    const hass = makeHass([makeState(SENSOR, 'unknown')]);
    const el = await mount('glass-tile', { entity: SENSOR }, hass);

    expect(text(el, '.state')).toBe('Desconhecido');
    expect(button(el).classList.contains('unavailable')).toBe(true);
  });

  it('mostra mensagem com o nome da entidade inexistente', async () => {
    const hass = makeHass([]);
    const el = await mount('glass-tile', { entity: 'light.nao_existe' }, hass);

    expect(root(el).querySelector('button')).toBeNull();
    expect(text(el, '.warning')).toContain('light.nao_existe');
  });

  it('aplica o atributo dark no tema escuro', async () => {
    const hass = makeHass([makeState(LIGHT, 'on')], { themes: { darkMode: true } });
    const el = await mount('glass-tile', { entity: LIGHT }, hass);
    expect(el.hasAttribute('dark')).toBe(true);
  });
});

describe('ações de toque', () => {
  it.each(['light.a', 'switch.a', 'fan.a', 'input_boolean.a'])(
    'toque em %s alterna com homeassistant.toggle',
    async (entity) => {
      const hass = makeHass([makeState(entity, 'off')]);
      const el = await mount('glass-tile', { entity }, hass);

      button(el).click();

      expect(hass.callService).toHaveBeenCalledWith('homeassistant', 'toggle', {
        entity_id: entity,
      });
      expect(moreInfo.events).toHaveLength(0);
    },
  );

  it('toque em outros domínios abre os detalhes', async () => {
    const hass = makeHass([makeState(SENSOR, '21')]);
    const el = await mount('glass-tile', { entity: SENSOR }, hass);

    button(el).click();

    expect(hass.callService).not.toHaveBeenCalled();
    expect(moreInfo.events).toEqual([{ entityId: SENSOR }]);
  });

  it('toque em entidade indisponível abre os detalhes sem chamar serviço', async () => {
    const hass = makeHass([makeState(LIGHT, 'unavailable')]);
    const el = await mount('glass-tile', { entity: LIGHT }, hass);

    button(el).click();

    expect(hass.callService).not.toHaveBeenCalled();
    expect(moreInfo.events).toEqual([{ entityId: LIGHT }]);
  });

  it('toque longo abre os detalhes sem alternar', async () => {
    const hass = makeHass([makeState(LIGHT, 'on')]);
    const el = await mount('glass-tile', { entity: LIGHT }, hass);
    vi.useFakeTimers();

    button(el).dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(LONG_PRESS_MS);
    expect(moreInfo.events).toEqual([{ entityId: LIGHT }]);

    // O navegador ainda dispara pointerup e click ao soltar.
    button(el).dispatchEvent(new Event('pointerup'));
    button(el).click();

    expect(hass.callService).not.toHaveBeenCalled();
    expect(moreInfo.events).toHaveLength(1);

    // O toque seguinte volta a alternar.
    button(el).click();
    expect(hass.callService).toHaveBeenCalledTimes(1);
  });

  it('soltar antes do tempo conta como toque normal', async () => {
    const hass = makeHass([makeState(LIGHT, 'on')]);
    const el = await mount('glass-tile', { entity: LIGHT }, hass);
    vi.useFakeTimers();

    button(el).dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(LONG_PRESS_MS - 100);
    button(el).dispatchEvent(new Event('pointerup'));
    button(el).click();
    vi.advanceTimersByTime(LONG_PRESS_MS);

    expect(hass.callService).toHaveBeenCalledTimes(1);
    expect(moreInfo.events).toHaveLength(0);
  });

  it('menu de contexto abre os detalhes sem alternar', async () => {
    const hass = makeHass([makeState(LIGHT, 'on')]);
    const el = await mount('glass-tile', { entity: LIGHT }, hass);

    const ev = new Event('contextmenu', { cancelable: true });
    button(el).dispatchEvent(ev);

    expect(ev.defaultPrevented).toBe(true);
    expect(hass.callService).not.toHaveBeenCalled();
    expect(moreInfo.events).toEqual([{ entityId: LIGHT }]);
  });
});
