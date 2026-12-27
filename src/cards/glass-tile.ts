import { LitElement, html, css, nothing, type PropertyValues } from 'lit';
import { glassStyles } from '../styles';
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
    css`
      /* Vidro no estilo iOS: mais desfoque e saturação, cantos contínuos e
         um brilho especular na borda superior. */
      .tile {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: space-between;
        gap: 14px;
        min-height: 120px;
        padding: 16px;
        overflow: hidden;
        border-radius: var(--glass-radius, 26px);
        -webkit-backdrop-filter: blur(var(--glass-blur, 28px)) saturate(180%);
        backdrop-filter: blur(var(--glass-blur, 28px)) saturate(180%);
        --_tile-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 -1px 0 rgba(255, 255, 255, 0.1),
          inset 0 0 0 0.5px rgba(255, 255, 255, 0.18);
        box-shadow:
          var(--_tile-shadow),
          0 8px 32px rgba(0, 0, 0, 0.12);
        --_tile-ease: cubic-bezier(0.22, 1, 0.36, 1);
        transition:
          transform 450ms var(--_tile-ease),
          box-shadow 450ms var(--_tile-ease),
          background-color 400ms ease,
          opacity 400ms ease;
        will-change: transform;
      }

      :host([dark]) .tile {
        --_tile-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(255, 255, 255, 0.04),
          inset 0 0 0 0.5px rgba(255, 255, 255, 0.08);
      }

      /* Reflexo diagonal suave sobre o vidro. */
      .tile::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: linear-gradient(
          135deg,
          rgba(255, 255, 255, 0.28) 0%,
          rgba(255, 255, 255, 0.06) 38%,
          transparent 60%
        );
        pointer-events: none;
        opacity: 0.8;
        transition: opacity 450ms var(--_tile-ease);
      }

      :host([dark]) .tile::before {
        opacity: 0.35;
      }

      /* Hover só onde existe mouse: no toque ele ficaria "preso" após o tap. */
      button.glass.tile:hover {
        box-shadow:
          var(--_tile-shadow),
          0 8px 32px rgba(0, 0, 0, 0.12);
      }

      @media (hover: hover) {
        button.glass.tile:hover {
          transform: translateY(-2px);
          box-shadow:
            var(--_tile-shadow),
            0 14px 40px rgba(0, 0, 0, 0.16);
        }

        button.glass.tile:hover::before {
          opacity: 1;
        }

        :host([dark]) button.glass.tile:hover::before {
          opacity: 0.5;
        }

        button.glass.tile:hover .icon {
          transform: scale(1.06);
        }
      }

      /* Pressionar: afunda rápido e volta devagar, com a curva do repouso. */
      button.glass.tile:active {
        transform: scale(0.97);
        box-shadow:
          var(--_tile-shadow),
          0 4px 16px rgba(0, 0, 0, 0.1);
        transition-duration: 140ms, 140ms, 400ms, 400ms;
      }

      button.glass.tile:active .icon {
        transform: scale(0.94);
        transition-duration: 140ms;
      }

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

      .text {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 2px;
        width: 100%;
        min-width: 0;
        line-height: 1.25;
      }

      .name,
      .state {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .name {
        font-size: 16px;
        font-weight: 600;
        letter-spacing: -0.01em;
      }

      .state {
        font-size: 13px;
        font-weight: 500;
      }

      @media (prefers-reduced-motion: reduce) {
        button.glass.tile:hover,
        button.glass.tile:active,
        button.glass.tile .icon {
          transform: none;
        }

        .tile::before,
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
