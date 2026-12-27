import { LitElement, html, css, nothing, svg, type PropertyValues } from 'lit';
import { glassStyles, tileStyles } from '../styles';
import type {
  ConfigForm,
  GlassWaterTankConfig,
  GridOptions,
  HassEntity,
  HomeAssistant,
} from '../types';
import {
  createPressHandlers,
  entityName,
  formatState,
  isUnavailable,
  isValidEntityId,
  showMoreInfo,
  type PressHandlers,
} from '../utils';

const FORM_LABELS: Record<string, string> = {
  entity: 'Entidade do volume (L)',
  name: 'Nome',
  capacity: 'Capacidade da caixa (L)',
  percent_entity: 'Entidade do nível (%)',
};

/** Onda com período de 100 unidades: deslocar 50% da largura fecha o ciclo. */
const WAVE_PATH = 'M0 5 Q25 0 50 5 T100 5 T150 5 T200 5 V10 H0 Z';

const wave = (cls: string) => svg`
  <svg class="wave ${cls} animated" viewBox="0 0 200 10" preserveAspectRatio="none">
    <path d=${WAVE_PATH}></path>
  </svg>
`;

function isUnset(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

function toNumber(stateObj: HassEntity | undefined): number | undefined {
  if (isUnavailable(stateObj)) return undefined;
  const value = Number.parseFloat(stateObj!.state);
  return Number.isFinite(value) ? value : undefined;
}

export class GlassWaterTank extends LitElement {
  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  // `declare` evita que o campo de classe substitua o acessor reativo do Lit.
  declare hass?: HomeAssistant;
  private declare _config?: GlassWaterTankConfig;

  private readonly _press: PressHandlers;

  static override styles = [
    glassStyles,
    tileStyles,
    css`
      :host {
        --_water: var(--glass-water-color, #2f9bff);
      }

      /* A camada tem a altura do bloco e desce conforme o nível; as ondas
         ficam logo acima dela, na linha d'água. */
      .water {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: linear-gradient(
          to bottom,
          color-mix(in srgb, var(--_water) 50%, transparent),
          color-mix(in srgb, var(--_water) 72%, transparent)
        );
        transform: translateY(calc((100 - var(--level, 0)) * 1%));
        transition:
          transform 1400ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 400ms ease;
      }

      .water.empty {
        opacity: 0;
      }

      .wave {
        position: absolute;
        bottom: 100%;
        left: 0;
        display: block;
        width: 200%;
        height: 10px;
        fill: color-mix(in srgb, var(--_water) 50%, transparent);
        animation: wave 5s linear infinite;
      }

      .wave.back {
        height: 13px;
        fill: color-mix(in srgb, var(--_water) 28%, transparent);
        animation-duration: 8s;
        animation-direction: reverse;
      }

      @keyframes wave {
        to {
          transform: translateX(-50%);
        }
      }

      .percent {
        position: relative;
        display: flex;
        align-items: center;
        height: 40px;
        font-size: 30px;
        font-weight: 600;
        letter-spacing: -0.02em;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      .percent small {
        margin-inline-start: 2px;
        font-size: 16px;
        font-weight: 600;
        opacity: 0.7;
      }
    `,
  ];

  static getStubConfig(
    hass?: HomeAssistant,
    entities: string[] = [],
    entitiesFallback: string[] = [],
  ): GlassWaterTankConfig {
    const all = [...entities, ...entitiesFallback];
    const entity =
      all.find((id) => hass?.states?.[id]?.attributes?.unit_of_measurement === 'L') ??
      all.find((id) => id.startsWith('sensor.')) ??
      all[0] ??
      '';
    return { entity, capacity: 1000 };
  }

  static getConfigForm(): ConfigForm {
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: {} } },
        { name: 'name', selector: { text: {} } },
        {
          name: 'capacity',
          selector: { number: { min: 1, mode: 'box', unit_of_measurement: 'L' } },
        },
        { name: 'percent_entity', selector: { entity: {} } },
      ],
      computeLabel: (field) => FORM_LABELS[field.name],
    };
  }

  constructor() {
    super();
    const open = () => this._openMoreInfo();
    this._press = createPressHandlers({ onTap: open, onHold: open });
  }

  /** Recebe a configuração do YAML, que pode ter qualquer formato. */
  setConfig(config: unknown): void {
    if (!config || typeof config !== 'object') {
      throw new Error('glass-water-tank: configuração inválida.');
    }
    const { entity, capacity, percent_entity } = config as Partial<GlassWaterTankConfig>;
    if (!entity) {
      throw new Error('glass-water-tank: a opção "entity" é obrigatória.');
    }
    if (!isValidEntityId(entity)) {
      throw new Error(
        `glass-water-tank: "entity" deve ter o formato dominio.nome (recebido: ${String(entity)}).`,
      );
    }
    const hasCapacity = !isUnset(capacity);
    const hasPercent = !isUnset(percent_entity);
    if (!hasCapacity && !hasPercent) {
      throw new Error(
        'glass-water-tank: informe "capacity" (capacidade em litros) ou "percent_entity" (sensor de nível em %).',
      );
    }
    if (hasCapacity && !(Number(capacity) > 0 && Number.isFinite(Number(capacity)))) {
      throw new Error('glass-water-tank: "capacity" deve ser um número maior que zero.');
    }
    if (hasPercent && !isValidEntityId(percent_entity)) {
      throw new Error(
        `glass-water-tank: "percent_entity" deve ter o formato dominio.nome (recebido: ${String(percent_entity)}).`,
      );
    }
    this._config = {
      ...(config as GlassWaterTankConfig),
      capacity: hasCapacity ? Number(capacity) : undefined,
      percent_entity: hasPercent ? percent_entity : undefined,
    };
  }

  getCardSize(): number {
    return 2;
  }

  getGridOptions(): GridOptions {
    return { columns: 6, rows: 2, min_columns: 3, min_rows: 2 };
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._press.cancel();
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (changed.has('_config')) return true;
    const oldHass = changed.get('hass') as HomeAssistant | undefined;
    if (!oldHass || !this._config) return true;
    const { entity, percent_entity } = this._config;
    return (
      oldHass.states?.[entity] !== this.hass?.states?.[entity] ||
      (!!percent_entity &&
        oldHass.states?.[percent_entity] !== this.hass?.states?.[percent_entity]) ||
      oldHass.themes?.darkMode !== this.hass?.themes?.darkMode ||
      oldHass.locale !== this.hass?.locale
    );
  }

  protected override willUpdate(): void {
    this.toggleAttribute('dark', !!this.hass?.themes?.darkMode);
  }

  /** Nível de 0 a 100, ou `undefined` quando não dá para calcular. */
  private _percent(stateObj: HassEntity): number | undefined {
    const { percent_entity, capacity } = this._config!;
    let percent: number | undefined;
    if (percent_entity) {
      percent = toNumber(this.hass?.states?.[percent_entity]);
    } else if (capacity) {
      const volume = toNumber(stateObj);
      percent = volume === undefined ? undefined : (volume / capacity) * 100;
    }
    return percent === undefined ? undefined : Math.min(100, Math.max(0, percent));
  }

  private _openMoreInfo(): void {
    if (!this._config || !this.hass?.states?.[this._config.entity]) return;
    showMoreInfo(this, this._config.entity);
  }

  protected override render() {
    if (!this._config || !this.hass) return nothing;

    const stateObj = this.hass.states?.[this._config.entity];
    if (!stateObj) {
      return html`
        <div class="glass warning" role="alert">
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>Entidade não encontrada: ${this._config.entity}</span>
        </div>
      `;
    }

    const unavailable = isUnavailable(stateObj);
    const name = entityName(stateObj, this._config);
    const volume = formatState(this.hass, stateObj);
    const percent = this._percent(stateObj);
    const rounded = percent === undefined ? undefined : Math.round(percent);
    const press = this._press;

    return html`
      <button
        type="button"
        class="glass tile ${unavailable ? 'unavailable' : ''}"
        aria-label="${name}: ${volume}${rounded === undefined ? '' : `, ${rounded}%`}"
        @click=${press.click}
        @pointerdown=${press.pointerdown}
        @pointermove=${press.pointermove}
        @pointerup=${press.pointerup}
        @pointercancel=${press.pointercancel}
        @pointerleave=${press.pointerleave}
        @contextmenu=${press.contextmenu}
      >
        <span
          class="water animated ${percent ? '' : 'empty'}"
          style="--level: ${percent ?? 0}"
          aria-hidden="true"
        >
          ${wave('back')}${wave('front')}
        </span>
        <span class="percent">
          ${rounded === undefined ? nothing : html`${rounded}<small>%</small>`}
        </span>
        <span class="text">
          <span class="name">${name}</span>
          <span class="state secondary">${volume}</span>
        </span>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'glass-water-tank': GlassWaterTank;
  }
}
