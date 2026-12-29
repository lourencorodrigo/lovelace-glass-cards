import { LitElement, html, css, nothing, type PropertyValues } from 'lit';
import { live } from 'lit/directives/live.js';
import '../components/glass-slider';
import type { GlassSlider, GlassSliderDetail, SliderVariant } from '../components/glass-slider';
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
  brightnessPercent,
  computeDomain,
  createPressHandlers,
  entityName,
  formatState,
  isActive,
  isUnavailable,
  isValidEntityId,
  lightColor,
  setBrightness,
  showMoreInfo,
  supportsBrightness,
  toggleEntity,
  type PressHandlers,
} from '../utils';

const FORM_LABELS: Record<string, string> = {
  entity: 'Entidade',
  name: 'Nome',
  icon: 'Ícone',
  svg: 'SVG (URL, pode ser animado)',
  svg_active: 'SVG quando ligado (URL)',
  slider: 'Slider de luminosidade',
  slider_style: 'Estilo do slider',
};

const SLIDER_STYLES: readonly SliderVariant[] = ['card', 'capsule'];

/**
 * O Swipe Navigation escuta os gestos na fase de captura, então não adianta
 * parar a propagação: ele só ignora toques que começam num elemento da sua
 * lista de exceções, e `#slider` (slider do tile nativo) é uma delas.
 */
const SWIPE_EXCEPTION_ID = 'slider';

/** Distância em px para um toque no card virar ajuste de luminosidade. */
const DRAG_THRESHOLD = 8;

/** Espera pelo novo estado da luz antes de o slider voltar ao valor atual. */
const PENDING_TIMEOUT_MS = 3000;

export class GlassTile extends LitElement {
  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
    _pending: { state: true },
  };

  // `declare` evita que o campo de classe substitua o acessor reativo do Lit.
  declare hass?: HomeAssistant;
  private declare _config?: GlassTileConfig;
  /** Luminosidade escolhida no slider e ainda não refletida no estado. */
  private declare _pending?: number;

  private _pendingTimer?: ReturnType<typeof setTimeout>;

  /** Gesto em andamento no estilo `card`; `from` só existe depois do limiar. */
  private _drag?: { id: number; x: number; y: number; width: number; from?: number };
  private _justDragged = false;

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

      /* Com slider, o bloco é uma <div>: o botão cobre todo o card pelo
         ::after e o slider fica por cima dele. */
      .main {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: space-between;
        gap: 14px;
        width: 100%;
        min-width: 0;
        margin: 0;
        padding: 0;
        font: inherit;
        text-align: start;
        color: inherit;
        background: none;
        border: 0;
        outline: none;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
      }

      .main::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: var(--glass-radius, 26px);
      }

      .main:focus-visible::after {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: -3px;
      }

      glass-slider {
        flex: none;
        --glass-slider-color: var(--glass-active-color, var(--_light-color, #ffb52e));
      }

      glass-slider[variant='capsule'] {
        position: relative;
        z-index: 1;
      }

      /* No vidro claro, a cor escurece um pouco para manter o contraste. */
      :host(:not([dark])) glass-slider {
        --glass-slider-color: var(
          --glass-active-color,
          color-mix(in srgb, var(--_light-color, #ffab0f), #000 5%)
        );
      }

      .main.draggable {
        touch-action: pan-y;
      }

      .percent {
        position: absolute;
        top: 16px;
        right: 18px;
        display: flex;
        align-items: center;
        height: 40px;
        font-size: 30px;
        font-weight: 600;
        letter-spacing: -0.02em;
        line-height: 1;
        font-variant-numeric: tabular-nums;
        transition: opacity 400ms ease;
      }

      .percent small {
        margin-inline-start: 2px;
        font-size: 16px;
        font-weight: 600;
        opacity: 0.7;
      }

      .percent.off {
        opacity: 0.35;
      }

      /* Sobre a luz, o texto precisa de contraste em qualquer cor. */
      .tile.active .draggable .secondary {
        color: inherit;
        opacity: 0.8;
      }

      :host([dark]) .tile.active .draggable {
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
      }

      @media (hover: hover) {
        .tile:has(> .main:hover) {
          transform: translateY(-2px);
          box-shadow:
            var(--_tile-shadow),
            0 14px 40px rgba(0, 0, 0, 0.16);
        }

        .main:hover .icon {
          transform: scale(1.06);
        }
      }

      .tile:has(> .main:active) {
        transform: scale(0.97);
        box-shadow:
          var(--_tile-shadow),
          0 4px 16px rgba(0, 0, 0, 0.1);
        transition-duration: 140ms, 140ms, 400ms, 400ms;
      }

      .main:active .icon {
        transform: scale(0.94);
        transition-duration: 140ms;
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
        .tile:has(> .main:hover),
        .tile:has(> .main:active) {
          transform: none;
          transition: none;
        }

        .main .icon,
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
        { name: 'slider', selector: { boolean: {} } },
        {
          name: 'slider_style',
          selector: {
            select: {
              mode: 'dropdown',
              options: [
                { value: 'card', label: 'Card de luz' },
                { value: 'capsule', label: 'Cápsula' },
              ],
            },
          },
        },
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
    const { entity, svg, svg_active, slider, slider_style } = config as Partial<GlassTileConfig>;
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
    if (slider !== undefined && slider !== null && typeof slider !== 'boolean') {
      throw new Error('glass-tile: "slider" deve ser true ou false.');
    }
    if (slider_style !== undefined && slider_style !== null) {
      if (!SLIDER_STYLES.includes(slider_style)) {
        throw new Error('glass-tile: "slider_style" deve ser "card" ou "capsule".');
      }
    }
    this._clearPending();
    this._config = { ...(config as GlassTileConfig) };
  }

  private get _sliderStyle(): SliderVariant {
    return this._config?.slider_style ?? 'card';
  }

  /** Só a cápsula precisa de uma linha a mais. */
  private get _rows(): number {
    return this._config?.slider && this._sliderStyle === 'capsule' ? 3 : 2;
  }

  getCardSize(): number {
    return this._rows;
  }

  getGridOptions(): GridOptions {
    const rows = this._rows;
    return { columns: 6, rows, min_columns: 3, min_rows: rows };
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._press.cancel();
    this._drag = undefined;
    this._clearPending();
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (changed.has('_config') || changed.has('_pending')) return true;
    const oldHass = changed.get('hass') as HomeAssistant | undefined;
    if (!oldHass || !this._config) return true;
    const id = this._config.entity;
    return (
      oldHass.states?.[id] !== this.hass?.states?.[id] ||
      oldHass.themes?.darkMode !== this.hass?.themes?.darkMode ||
      oldHass.locale !== this.hass?.locale
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    const oldHass = changed.get('hass') as HomeAssistant | undefined;
    const id = this._config?.entity;
    if (oldHass && id && oldHass.states?.[id] !== this.hass?.states?.[id]) {
      this._clearPending();
    }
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
    this._drag = undefined;
    if (!this._stateObj || !this._config) return;
    showMoreInfo(this, this._config.entity);
  }

  private get _slider(): GlassSlider | null {
    return this.renderRoot.querySelector('glass-slider');
  }

  /*
   * Estilo `card`: o botão cobre o bloco e recebe todos os gestos. Um arrasto
   * horizontal ajusta a luz a partir do valor atual; o resto (toque, toque
   * longo e rolagem) segue como no card sem slider.
   */
  private _dragStart(ev: PointerEvent): void {
    this._press.pointerdown(ev);
    this._justDragged = false;
    if (ev.button || this._drag || isUnavailable(this._stateObj)) return;
    const { width } = this.getBoundingClientRect();
    if (width > 0) this._drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, width };
  }

  private _dragMove(ev: PointerEvent): void {
    const drag = this._drag;
    if (!drag || drag.id !== ev.pointerId) {
      this._press.pointermove(ev);
      return;
    }
    const dx = ev.clientX - drag.x;
    if (drag.from === undefined) {
      this._press.pointermove(ev);
      const dy = Math.abs(ev.clientY - drag.y);
      if (Math.max(Math.abs(dx), dy) < DRAG_THRESHOLD) return;
      if (dy > Math.abs(dx)) {
        this._drag = undefined;
        return;
      }
      this._press.cancel();
      (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
      drag.from = this._pending ?? brightnessPercent(this._stateObj);
      drag.x = ev.clientX; // sem salto ao passar do limiar
      return;
    }
    this._slider?.adjust(drag.from + (dx / drag.width) * 100);
  }

  private _dragEnd(ev: PointerEvent): void {
    this._press.pointerup();
    const drag = this._drag;
    if (!drag || drag.id !== ev.pointerId) return;
    this._drag = undefined;
    if (drag.from === undefined) return;
    this._slider?.commit();
    // O navegador pode disparar um click logo após soltar; ele não é um toque.
    this._justDragged = true;
    setTimeout(() => (this._justDragged = false));
  }

  private _dragCancel(ev: PointerEvent): void {
    this._press.pointercancel();
    if (this._drag?.id !== ev.pointerId) return;
    this._drag = undefined;
    this._slider?.cancel();
  }

  private _dragClick(ev: Event): void {
    if (this._justDragged) this._justDragged = false;
    else this._press.click(ev);
  }

  private _clearPending(): void {
    clearTimeout(this._pendingTimer);
    this._pendingTimer = undefined;
    this._pending = undefined;
  }

  private _handleSliderMoved(ev: CustomEvent<GlassSliderDetail>): void {
    clearTimeout(this._pendingTimer);
    this._pending = ev.detail.value;
  }

  private _handleSliderChanged(ev: CustomEvent<GlassSliderDetail>): void {
    const { value } = ev.detail;
    if (value === undefined || !this.hass || !this._config) return;
    clearTimeout(this._pendingTimer);
    this._pending = value;
    const timer = setTimeout(() => this._clearPending(), PENDING_TIMEOUT_MS);
    this._pendingTimer = timer;
    setBrightness(this.hass, this._config.entity, value).catch(() => {
      // O Home Assistant já avisa do erro; aqui só volta ao valor real.
      if (this._pendingTimer === timer) this._clearPending();
    });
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
    const slider = !!this._config.slider && supportsBrightness(stateObj);
    const percent = brightnessPercent(stateObj);
    let state = formatState(this.hass, stateObj);
    const cardStyle = slider && this._sliderStyle === 'card';
    const level = this._pending ?? percent;
    const label = cardStyle && level > 0 ? `${state}, ${level}%` : undefined;
    if (slider && !cardStyle && !unavailable) {
      if (this._pending !== undefined) state = `${this._pending}%`;
      else if (percent > 0) state = `${state} · ${percent}%`;
    }
    const toggles = !unavailable && TOGGLE_DOMAINS.has(computeDomain(this._config.entity));
    const press = this._press;
    const svg = (active && this._config.svg_active?.trim()) || this._config.svg?.trim();

    const tileClass = `glass tile ${active ? 'active' : ''} ${unavailable ? 'unavailable' : ''}`;

    const button = html`
      <button
        type="button"
        id=${cardStyle && !unavailable ? SWIPE_EXCEPTION_ID : nothing}
        class=${slider ? `main ${cardStyle ? 'draggable' : ''}` : tileClass}
        aria-label="${name}: ${label ?? state}"
        aria-pressed=${toggles ? String(active) : nothing}
        @click=${cardStyle ? this._dragClick : press.click}
        @pointerdown=${cardStyle ? this._dragStart : press.pointerdown}
        @pointermove=${cardStyle ? this._dragMove : press.pointermove}
        @pointerup=${cardStyle ? this._dragEnd : press.pointerup}
        @pointercancel=${cardStyle ? this._dragCancel : press.pointercancel}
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
        ${cardStyle && !unavailable
          ? html`<span class="percent ${level > 0 ? '' : 'off'}">${level}<small>%</small></span>`
          : nothing}
        <span class="text">
          <span class="name">${name}</span>
          <span class="state secondary">${state}</span>
        </span>
      </button>
    `;
    if (!slider) return button;

    const color = lightColor(stateObj);

    const sliderElement = html`
      <glass-slider
        style=${color ? `--_light-color: ${color}` : nothing}
        .variant=${this._sliderStyle}
        .value=${live(level)}
        .label=${`Luminosidade: ${name}`}
        .disabled=${unavailable}
        @slider-moved=${this._handleSliderMoved}
        @slider-changed=${this._handleSliderChanged}
      ></glass-slider>
    `;

    // No estilo `card` a luz vem antes, para ficar atrás do ícone e dos textos.
    return html`
      <div class=${tileClass}>
        ${cardStyle ? sliderElement : nothing} ${button} ${cardStyle ? nothing : sliderElement}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'glass-tile': GlassTile;
  }
}
