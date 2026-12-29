import { LitElement, html, css, nothing, type PropertyValues } from 'lit';

/** Raio da cápsula: o preenchimento nunca é menor que o círculo do ícone. */
const CAPSULE_RADIUS = 22;
const PAGE_STEP = 10;

export type SliderVariant = 'card' | 'capsule';

/** `value` ausente em `slider-moved` indica que o ajuste foi cancelado. */
export interface GlassSliderDetail {
  value?: number;
}

/**
 * Slider de luz, de 0 a 100, em dois formatos (`variant`):
 * - `capsule`: barra arredondada, que trata o ponteiro sozinha.
 * - `card`: a luz preenche o elemento pai. Não recebe o ponteiro; quem o usa
 *   chama `adjust()`, `commit()` e `cancel()`. O teclado funciona nos dois.
 *
 * A cor vem de `--glass-slider-color`.
 *
 * Eventos (não sobem na árvore):
 * - `slider-moved`: a cada mudança durante o ajuste.
 * - `slider-changed`: uma vez, ao soltar o ponteiro ou a tecla.
 */
export class GlassSlider extends LitElement {
  static override properties = {
    value: { type: Number },
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
    variant: { type: String, reflect: true },
    _draft: { state: true },
    _dragging: { state: true },
  };

  declare value: number;
  declare label: string;
  declare disabled: boolean;
  declare variant: SliderVariant;
  /** Valor em ajuste; enquanto existe, tem prioridade sobre `value`. */
  private declare _draft?: number;

  private declare _dragging: boolean;

  private _pointerId?: number;

  static override styles = css`
    :host {
      display: block;
      width: 100%;
      --_slider-color: var(--glass-slider-color, #ffb52e);
      --_slider-ease: cubic-bezier(0.22, 1, 0.36, 1);
    }

    .slider {
      position: relative;
      box-sizing: border-box;
      overflow: hidden;
      direction: ltr;
      color: var(--primary-text-color, #212121);
      -webkit-tap-highlight-color: transparent;
    }

    .slider:focus {
      outline: none;
    }

    .slider:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 2px;
    }

    .fill {
      position: absolute;
      inset: 0 auto 0 0;
      pointer-events: none;
      transition:
        width 520ms var(--_slider-ease),
        opacity 400ms ease;
    }

    /* Durante o ajuste, a luz segue o dedo sem atraso. */
    .dragging .fill {
      transition: opacity 200ms ease;
    }

    /* Card: a luz preenche o bloco inteiro, atrás do conteúdo. */
    :host([variant='card']) {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
    }

    :host([variant='card']) .slider {
      height: 100%;
      border-radius: inherit;
    }

    :host([variant='card']) .slider:focus-visible {
      outline-offset: -3px;
    }

    :host([variant='card']) .fill {
      width: calc(100% * var(--_level));
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--_slider-color) 10%, transparent),
        color-mix(in srgb, var(--_slider-color) var(--glass-slider-fill, 40%), transparent)
      );
      opacity: 0;
    }

    :host([variant='card']) .lit .fill {
      opacity: 1;
    }

    /* Clarão que vaza da borda para a parte ainda apagada. */
    :host([variant='card']) .fill::before {
      content: '';
      position: absolute;
      inset: 0 auto 0 100%;
      width: 56px;
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--_slider-color) 26%, transparent),
        transparent
      );
    }

    /* Fio de luz: some nas pontas, para não cortar os textos. */
    :host([variant='card']) .fill::after {
      content: '';
      position: absolute;
      inset: 0 -1px 0 auto;
      width: 2px;
      background: color-mix(in srgb, var(--_slider-color), #fff 70%);
      box-shadow: 0 0 10px 1px var(--_slider-color);
      -webkit-mask-image: linear-gradient(transparent 4%, #000 46%, transparent 78%);
      mask-image: linear-gradient(transparent 4%, #000 46%, transparent 78%);
      -webkit-mask-clip: no-clip;
      mask-clip: no-clip;
      opacity: 0.8;
      transition: opacity 200ms ease;
    }

    :host([variant='card']) .dragging .fill::after {
      opacity: 1;
    }

    /* Cápsula: um sulco no vidro, com a luz macia dentro. */
    :host([variant='capsule']) .slider {
      height: 44px;
      border-radius: 22px;
      background: color-mix(in srgb, currentColor 11%, transparent);
      box-shadow:
        inset 0 1px 3px rgba(0, 0, 0, 0.2),
        0 1px 0 rgba(255, 255, 255, 0.12);
      cursor: pointer;
      /* A rolagem vertical da página continua funcionando sobre o slider. */
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }

    :host([variant='capsule'][disabled]) .slider {
      cursor: default;
      touch-action: auto;
    }

    :host([variant='capsule']) .fill {
      width: calc(44px + (100% - 44px) * var(--_level));
      border-radius: 22px;
      background: color-mix(in srgb, currentColor 14%, transparent);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
    }

    :host([variant='capsule']) .lit .fill {
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--_slider-color) 74%, transparent),
        var(--_slider-color) 60%,
        color-mix(in srgb, var(--_slider-color), #fff 55%)
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.55),
        0 0 22px color-mix(in srgb, var(--_slider-color) 40%, transparent);
    }

    .sun {
      position: absolute;
      top: 12px;
      left: 12px;
      width: 20px;
      height: 20px;
      opacity: 0.75;
    }

    .lit .sun {
      color: color-mix(in srgb, var(--_slider-color), #000 74%);
      opacity: 1;
    }

    .grip {
      position: absolute;
      top: 13px;
      right: 9px;
      width: 4px;
      height: 18px;
      border-radius: 2px;
      background: #fff;
      box-shadow: 0 0 3px rgba(0, 0, 0, 0.25);
      opacity: 0;
      transition:
        opacity 200ms ease,
        transform 240ms var(--_slider-ease);
    }

    /* Perto de 0% a alça ficaria em cima do ícone. */
    .lit.roomy .grip {
      opacity: 1;
    }

    .dragging .grip {
      transform: scaleY(1.3);
    }

    @media (prefers-reduced-motion: reduce) {
      .slider .fill,
      .slider .fill::after,
      .slider .grip {
        transition: none;
      }
    }
  `;

  constructor() {
    super();
    this.value = 0;
    this.label = '';
    this.disabled = false;
    this.variant = 'capsule';
    this._dragging = false;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.cancel();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('disabled') && this.disabled) this.cancel();
  }

  private get _current(): number {
    return clamp(this._draft ?? this.value);
  }

  private _emit(type: 'slider-moved' | 'slider-changed', value?: number): void {
    this.dispatchEvent(new CustomEvent<GlassSliderDetail>(type, { detail: { value } }));
  }

  private _move(value: number): void {
    const next = clamp(value);
    if (next === this._draft) return;
    this._draft = next;
    this._emit('slider-moved', next);
  }

  /** Ajusta sem confirmar, durante um arrasto controlado de fora. */
  adjust(value: number): void {
    if (this.disabled) return;
    this._dragging = true;
    this._move(value);
  }

  commit(): void {
    const value = this._draft;
    this._pointerId = undefined;
    this._dragging = false;
    if (value === undefined) return;
    // Mantém o valor na tela até o dono do componente atualizar `value`.
    this.value = value;
    this._draft = undefined;
    this._emit('slider-changed', value);
  }

  cancel(): void {
    this._pointerId = undefined;
    this._dragging = false;
    if (this._draft === undefined) return;
    this._draft = undefined;
    this._emit('slider-moved');
  }

  private _valueAt(ev: PointerEvent): number {
    const rect = (ev.currentTarget as HTMLElement).getBoundingClientRect();
    const length = rect.width - CAPSULE_RADIUS * 2;
    if (length <= 0) return this._current;
    return ((ev.clientX - rect.left - CAPSULE_RADIUS) / length) * 100;
  }

  private _onPointerDown(ev: PointerEvent): void {
    if (this.disabled || ev.button || this._pointerId !== undefined) return;
    this._pointerId = ev.pointerId;
    (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
    this._dragging = true;
    this._move(this._valueAt(ev));
  }

  private _onPointerMove(ev: PointerEvent): void {
    if (this._pointerId === undefined || ev.pointerId !== this._pointerId) return;
    this._move(this._valueAt(ev));
  }

  private _onPointerUp(ev: PointerEvent): void {
    if (this._pointerId === undefined || ev.pointerId !== this._pointerId) return;
    this.commit();
  }

  /** O navegador assumiu o gesto (rolagem, por exemplo): nada é alterado. */
  private _onPointerCancel(ev: PointerEvent): void {
    if (ev.pointerId === this._pointerId) this.cancel();
  }

  private _onKeyDown(ev: KeyboardEvent): void {
    if (this.disabled || this._dragging) return;
    if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
    const current = this._current;
    const targets: Record<string, number> = {
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      ArrowLeft: current - 1,
      ArrowDown: current - 1,
      PageUp: current + PAGE_STEP,
      PageDown: current - PAGE_STEP,
      Home: 0,
      End: 100,
    };
    const target = targets[ev.key];
    if (target === undefined) return;
    ev.preventDefault();
    this._move(target);
  }

  /** Confirma só ao soltar a tecla, para segurar a seta não gerar vários envios. */
  private _onKeyEnd(): void {
    if (!this._dragging) this.commit();
  }

  protected override render() {
    const value = this._current;
    const lit = value > 0;
    return html`
      <div
        id="slider"
        class="slider ${lit ? 'lit' : ''} ${value >= 8 ? 'roomy' : ''} ${this._dragging ? 'dragging' : ''}"
        style="--_level: ${value / 100}"
        role="slider"
        tabindex=${this.disabled ? -1 : 0}
        aria-label=${this.label || nothing}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${value}
        aria-valuetext="${value}%"
        aria-disabled=${String(this.disabled)}
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerCancel}
        @keydown=${this._onKeyDown}
        @keyup=${this._onKeyEnd}
        @blur=${this._onKeyEnd}
        @contextmenu=${(ev: Event) => ev.preventDefault()}
      >
        <span class="fill">
          ${this.variant === 'capsule'
            ? html`<svg
                  class="sun"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" fill="currentColor"></circle>
                  <path
                    d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
                  ></path>
                </svg>
                <span class="grip"></span>`
            : nothing}
        </span>
      </div>
    `;
  }
}

function clamp(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value) || 0));
}

if (!customElements.get('glass-slider')) {
  customElements.define('glass-slider', GlassSlider);
}

declare global {
  interface HTMLElementTagNameMap {
    'glass-slider': GlassSlider;
  }
}
