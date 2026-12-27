import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '../src/index';
import { GlassWaterTank } from '../src/cards/glass-water-tank';
import { captureMoreInfo, makeHass, makeState, mount } from './helpers';

const VOLUME = 'sensor.caixa_volume';
const LEVEL = 'sensor.caixa_nivel';

let moreInfo: ReturnType<typeof captureMoreInfo>;

beforeEach(() => {
  moreInfo = captureMoreInfo();
});

afterEach(() => {
  moreInfo.stop();
  document.body.innerHTML = '';
});

const root = (el: GlassWaterTank) => el.shadowRoot as ShadowRoot;
const water = (el: GlassWaterTank) => root(el).querySelector('.water') as HTMLElement;
const text = (el: GlassWaterTank, selector: string) =>
  root(el).querySelector(selector)?.textContent?.trim();

describe('registro', () => {
  it('define o elemento e o registra em window.customCards', () => {
    expect(customElements.get('glass-water-tank')).toBe(GlassWaterTank);
    expect(window.customCards?.some((card) => card.type === 'glass-water-tank')).toBe(true);
  });
});

describe('configuração', () => {
  it('exige entity válida', () => {
    const el = document.createElement('glass-water-tank');
    expect(() => el.setConfig(undefined)).toThrow(/configuração inválida/);
    expect(() => el.setConfig({ capacity: 1000 })).toThrow(/"entity" é obrigatória/);
    expect(() => el.setConfig({ entity: 'x', capacity: 1000 })).toThrow(/dominio\.nome/);
  });

  it('exige capacity ou percent_entity, e valida os dois', () => {
    const el = document.createElement('glass-water-tank');
    expect(() => el.setConfig({ entity: VOLUME })).toThrow(/"capacity".*"percent_entity"/);
    expect(() => el.setConfig({ entity: VOLUME, capacity: 0 })).toThrow(/maior que zero/);
    expect(() => el.setConfig({ entity: VOLUME, capacity: 'abc' })).toThrow(/maior que zero/);
    expect(() => el.setConfig({ entity: VOLUME, percent_entity: 'x' })).toThrow(/dominio\.nome/);
    expect(() => el.setConfig({ entity: VOLUME, capacity: '500' })).not.toThrow();
    expect(() => el.setConfig({ entity: VOLUME, percent_entity: LEVEL })).not.toThrow();
  });

  it('tem o mesmo tamanho do glass-tile', () => {
    const tank = document.createElement('glass-water-tank');
    const tile = document.createElement('glass-tile');
    expect(tank.getCardSize()).toBe(tile.getCardSize());
    expect(tank.getGridOptions()).toEqual(tile.getGridOptions());
  });

  it('getStubConfig prefere um sensor em litros', () => {
    const hass = makeHass([makeState(VOLUME, '500', { unit_of_measurement: 'L' })]);
    expect(GlassWaterTank.getStubConfig(hass, ['light.a', 'sensor.b', VOLUME])).toEqual({
      entity: VOLUME,
      capacity: 1000,
    });
    expect(GlassWaterTank.getStubConfig(undefined, ['light.a', 'sensor.b']).entity).toBe(
      'sensor.b',
    );
  });
});

describe('renderização', () => {
  it('mostra nome, volume e nível calculado pela capacidade', async () => {
    const hass = makeHass([makeState(VOLUME, '720', { friendly_name: 'Caixa' })]);
    const el = await mount('glass-water-tank', { entity: VOLUME, capacity: 1000 }, hass);
    expect(text(el, '.name')).toBe('Caixa');
    expect(text(el, '.state')).toBe('fmt:720');
    expect(text(el, '.percent')).toBe('72%');
    expect(water(el).getAttribute('style')).toContain('--level: 72');
    expect(water(el).classList.contains('empty')).toBe(false);
    expect(root(el).querySelector('button')?.getAttribute('aria-label')).toBe(
      'Caixa: fmt:720, 72%',
    );
  });

  it('usa percent_entity quando informada', async () => {
    const hass = makeHass([makeState(VOLUME, '720'), makeState(LEVEL, '35.4')]);
    const el = await mount(
      'glass-water-tank',
      { entity: VOLUME, capacity: 1000, percent_entity: LEVEL, name: 'Reservatório' },
      hass,
    );
    expect(text(el, '.name')).toBe('Reservatório');
    expect(text(el, '.percent')).toBe('35%');
    expect(water(el).getAttribute('style')).toContain('--level: 35.4');
  });

  it('limita o nível entre 0 e 100', async () => {
    const hass = makeHass([makeState(VOLUME, '1500')]);
    const el = await mount('glass-water-tank', { entity: VOLUME, capacity: 1000 }, hass);
    expect(text(el, '.percent')).toBe('100%');

    el.hass = makeHass([makeState(VOLUME, '-5')]);
    await el.updateComplete;
    expect(text(el, '.percent')).toBe('0%');
    expect(water(el).classList.contains('empty')).toBe(true);
  });

  it('atualiza quando o volume muda', async () => {
    const el = await mount(
      'glass-water-tank',
      { entity: VOLUME, capacity: 1000 },
      makeHass([makeState(VOLUME, '100')]),
    );
    el.hass = makeHass([makeState(VOLUME, '900')]);
    await el.updateComplete;
    expect(text(el, '.percent')).toBe('90%');
  });

  it('indisponível: sem água nem porcentagem', async () => {
    const hass = makeHass([makeState(VOLUME, 'unavailable')]);
    const el = await mount('glass-water-tank', { entity: VOLUME, capacity: 1000 }, hass);
    expect(text(el, '.state')).toBe('Indisponível');
    expect(text(el, '.percent')).toBe('');
    expect(water(el).classList.contains('empty')).toBe(true);
    expect(root(el).querySelector('button')?.classList.contains('unavailable')).toBe(true);
  });

  it('avisa quando a entidade não existe', async () => {
    const el = await mount('glass-water-tank', { entity: VOLUME, capacity: 1000 }, makeHass());
    expect(text(el, '[role="alert"]')).toContain(VOLUME);
  });
});

describe('interação', () => {
  it('toque abre os detalhes do sensor de volume', async () => {
    const hass = makeHass([makeState(VOLUME, '720')]);
    const el = await mount('glass-water-tank', { entity: VOLUME, capacity: 1000 }, hass);
    root(el).querySelector('button')?.click();
    expect(moreInfo.events).toEqual([{ entityId: VOLUME }]);
    expect(hass.callService).not.toHaveBeenCalled();
  });
});
