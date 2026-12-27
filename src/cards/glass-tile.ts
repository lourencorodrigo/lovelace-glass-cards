import { LitElement, html, css, nothing, type PropertyValues } from 'lit';
import { glassStyles, tileStyles } from '../styles';
import type {
  ConfigForm,
  GlassTileConfig,
  GridOptions,
  HassEntity,
  HomeAssistant,
} from '../types';
import {
  TOGGLE_DOMAINS,
  computeDomain,
  createPressHandlers,
  entityName,
  formatState,
  isActive,
  isUnavailable,
  isValidEntityId,
  showMoreInfo,
  toggleEntity,
  type PressHandlers,
} from '../utils';

const FORM_LABELS: Record<string, string> = {
  entity: 'Entidade',
  name: 'Nome',
  icon: 'Ícone',
  svg: 'SVG (URL, pode ser animado)',
  svg_active: 'SVG quando ligado (URL)',
};

export class GlassTile extends LitElement {
  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  // `declare` evita que o campo de classe substitua o acessor reativo do Lit.
  declare hass?: HomeAssistant;
  private declare _config?: GlassTileConfig;

  private readonly _press: PressHandlers;

  static override styles = [
    glassStyles,
    tileStyles,
    css`
      /* Ligado: o vidro fica mais claro e opaco, como nos blocos do iOS. */
      .tile.active {
        background: color-mix(in srgb, var(--_glass-bg), #fff 38%);
      }

      :host([dark]) .tile.active {
        background: color-mix(in srgb, var(--_glass-bg), #fff 20%);
      }

      .icon {
        position: relative;
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        color: var(--primary-text-color, #212121);
        transition:
          color 400ms ease,
          transform 450ms var(--_tile-ease);
        --mdc-icon-size: 40px;
      }

      .tile.active .icon {
        color: var(
          --glass-active-color,
          var(--tile-active-color, var(--state-active-color, #ffc107))
        );
      }

      /* SVG externo: as animações do próprio arquivo rodam normalmente. */
      .icon img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
        pointer-events: none;
        -webkit-user-drag: none;
      }

      @media (hover: hover) {
        button.glass.tile:hover .icon {
          transform: scale(1.06);
        }
      }

      button.glass.tile:active .icon {
        transform: scale(0.94);
        transition-duration: 140ms;
      }

      @media (prefers-reduced-motion: reduce) {
        button.glass.tile .icon {
          transform: none;
        }

        .icon {
          transition: none;
        }
      }
    `,
  ];

  static getStubConfig(
    _hass?: unknown,
    entities: string[] = [],
    entitiesFallback: string[] = [],
  ): GlassTileConfig {
    const all = [...entities, ...entitiesFallback];
    const entity = all.find((id) => TOGGLE_DOMAINS.has(computeDomain(id))) ?? all[0] ?? '';
    return { entity };
  }

  static getConfigForm(): ConfigForm {
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: {} } },
        { name: 'name', selector: { text: {} } },
        { name: 'icon', selector: { icon: {} }, context: { icon_entity: 'entity' } },
        { name: 'svg', selector: { text: {} } },
        { name: 'svg_active', selector: { text: {} } },
      ],
      computeLabel: (field) => FORM_LABELS[field.name],
    };
  }

  constructor() {
    super();
    this._press = createPressHandlers({
      onTap: () => this._handleTap(),
      onHold: () => this._handleHold(),
    });
  }

  /** Recebe a configuração do YAML, que pode ter qualquer formato. */
  setConfig(config: unknown): void {
    if (!config || typeof config !== 'object') {
      throw new Error('glass-tile: configuração inválida.');
    }
    const { entity, svg, svg_active } = config as Partial<GlassTileConfig>;
    if (!entity) {
      throw new Error('glass-tile: a opção "entity" é obrigatória.');
    }
    if (!isValidEntityId(entity)) {
      throw new Error(
        `glass-tile: "entity" deve ter o formato dominio.nome (recebido: ${String(entity)}).`,
      );
    }
    for (const [key, value] of Object.entries({ svg, svg_active })) {
      if (value !== undefined && value !== null && typeof value !== 'string') {
        throw new Error(`glass-tile: "${key}" deve ser a URL de um arquivo SVG.`);
      }
    }
    this._config = { ...(config as GlassTileConfig) };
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
    const id = this._config.entity;
    return (
      oldHass.states?.[id] !== this.hass?.states?.[id] ||
      oldHass.themes?.darkMode !== this.hass?.themes?.darkMode ||
      oldHass.locale !== this.hass?.locale
    );
  }

  protected override willUpdate(): void {
    this.toggleAttribute('dark', !!this.hass?.themes?.darkMode);
  }

  private get _stateObj(): HassEntity | undefined {
    const id = this._config?.entity;
    return id ? this.hass?.states?.[id] : undefined;
  }

  private _handleTap(): void {
    const stateObj = this._stateObj;
    if (!stateObj || !this.hass || !this._config) return;
    const entityId = this._config.entity;
    if (!isUnavailable(stateObj) && TOGGLE_DOMAINS.has(computeDomain(entityId))) {
      void toggleEntity(this.hass, entityId);
    } else {
      showMoreInfo(this, entityId);
    }
  }

  private _handleHold(): void {
    if (!this._stateObj || !this._config) return;
    showMoreInfo(this, this._config.entity);
  }

  protected override render() {
    if (!this._config || !this.hass) return nothing;

    const stateObj = this._stateObj;
    if (!stateObj) {
      return html`
        <div class="glass warning" role="alert">
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>Entidade não encontrada: ${this._config.entity}</span>
        </div>
      `;
    }

    const unavailable = isUnavailable(stateObj);
    const active = !unavailable && isActive(stateObj);
    const name = entityName(stateObj, this._config);
    const state = formatState(this.hass, stateObj);
    const toggles = !unavailable && TOGGLE_DOMAINS.has(computeDomain(this._config.entity));
    const press = this._press;
    const svg = (active && this._config.svg_active?.trim()) || this._config.svg?.trim();

    return html`
      <button
        type="button"
        class="glass tile ${active ? 'active' : ''} ${unavailable ? 'unavailable' : ''}"
        aria-label="${name}: ${state}"
        aria-pressed=${toggles ? String(active) : nothing}
        @click=${press.click}
        @pointerdown=${press.pointerdown}
        @pointermove=${press.pointermove}
        @pointerup=${press.pointerup}
        @pointercancel=${press.pointercancel}
        @pointerleave=${press.pointerleave}
        @contextmenu=${press.contextmenu}
      >
        <span class="icon">
          ${svg
            ? html`<img src=${svg} alt="" draggable="false" />`
            : html`<ha-state-icon
                .hass=${this.hass}
                .stateObj=${stateObj}
                .icon=${this._config.icon}
              ></ha-state-icon>`}
        </span>
        <span class="text">
          <span class="name">${name}</span>
          <span class="state secondary">${state}</span>
        </span>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'glass-tile': GlassTile;
  }
}
