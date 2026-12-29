import { LitElement, html, css, nothing, type PropertyValues } from 'lit';
import { glassStyles, tileStyles } from '../styles';
import type {
  ConfigForm,
  GlassTvApp,
  GlassTvConfig,
  GridOptions,
  HassEntity,
  HomeAssistant,
} from '../types';
import {
  computeDomain,
  createPressHandlers,
  entityName,
  fireEvent,
  formatState,
  isUnavailable,
  isValidEntityId,
  showMoreInfo,
  type PressHandlers,
} from '../utils';

/** IDs comuns em TVs Tizen; podem ser trocados pela opção `apps`. */
export const DEFAULT_APPS: readonly GlassTvApp[] = [
  { name: 'Netflix', id: '3201907018807', icon: 'mdi:netflix', color: '#e50914' },
  { name: 'Prime Video', id: '3201910019365' },
  { name: 'YouTube', id: '111299001912', icon: 'mdi:youtube', color: '#ff0000' },
];

/** Tempo segurando o botão de volume até ele começar a repetir. */
export const HOLD_MS = 450;
export const REPEAT_MS = 180;
/** Distância em px que o dedo percorre no touchpad para cada tecla de direção. */
export const SWIPE_STEP = 36;

/** Recurso TURN_ON da entidade media_player. */
const FEATURE_TURN_ON = 128;
const MAC_PATTERN = /^[0-9a-f]{2}([:-][0-9a-f]{2}){5}$/i;

const NOTICE_MS = 5_000;
const MORPH_MS = 420;
const MORPH_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/** Mesmo motivo do glass-tile: o Swipe Navigation ignora toques em `#slider`. */
const SWIPE_EXCEPTION_ID = 'slider';

const OFF_STATES: ReadonlySet<string> = new Set(['off', 'standby']);

const FORM_LABELS: Record<string, string> = {
  entity: 'TV',
  remote: 'Controle (entidade remote)',
  name: 'Nome',
  icon: 'Ícone',
};

type PadMode = 'touch' | 'dpad' | 'numbers';

interface Key {
  key: string;
  label: string;
  icon?: string;
  text?: string;
  cls?: string;
  /** Repete enquanto o botão fica pressionado. */
  repeat?: boolean;
}

const VOLUME_KEYS: Key[] = [
  { key: 'KEY_VOLUP', label: 'Aumentar volume', icon: 'mdi:plus', repeat: true },
  { key: 'KEY_MUTE', label: 'Mudo', icon: 'mdi:volume-off', cls: 'flat' },
  { key: 'KEY_VOLDOWN', label: 'Diminuir volume', icon: 'mdi:minus', repeat: true },
];

const CHANNEL_KEYS: Key[] = [
  { key: 'KEY_CHUP', label: 'Próximo canal', icon: 'mdi:chevron-up' },
  { key: 'KEY_GUIDE', label: 'Guia de canais', icon: 'mdi:television-guide', cls: 'flat' },
  { key: 'KEY_CHDOWN', label: 'Canal anterior', icon: 'mdi:chevron-down' },
];

const DPAD_KEYS: Key[] = [
  { key: 'KEY_UP', label: 'Para cima', icon: 'mdi:chevron-up', cls: 'up' },
  { key: 'KEY_LEFT', label: 'Para a esquerda', icon: 'mdi:chevron-left', cls: 'left' },
  { key: 'KEY_ENTER', label: 'OK', text: 'OK', cls: 'ok' },
  { key: 'KEY_RIGHT', label: 'Para a direita', icon: 'mdi:chevron-right', cls: 'right' },
  { key: 'KEY_DOWN', label: 'Para baixo', icon: 'mdi:chevron-down', cls: 'down' },
];

const NUMBER_KEYS: Key[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => ({
  key: `KEY_${n}`,
  label: `Número ${n}`,
  text: String(n),
  cls: n === 0 ? 'zero' : '',
}));

const FOOT_KEYS: Key[] = [
  { key: 'KEY_RETURN', label: 'Voltar', icon: 'mdi:arrow-u-left-top', cls: 'flat' },
  { key: 'KEY_HOME', label: 'Início', icon: 'mdi:home', cls: 'flat' },
  { key: 'KEY_MENU', label: 'Menu', icon: 'mdi:menu', cls: 'flat' },
  { key: 'KEY_SOURCE', label: 'Entrada', icon: 'mdi:import', cls: 'flat' },
];

const KEYBOARD_KEYS: Record<string, string> = {
  ArrowUp: 'KEY_UP',
  ArrowDown: 'KEY_DOWN',
  ArrowLeft: 'KEY_LEFT',
  ArrowRight: 'KEY_RIGHT',
  Enter: 'KEY_ENTER',
  ' ': 'KEY_ENTER',
  Backspace: 'KEY_RETURN',
};

/** TV desenhada à mão: a tela acende, com as cores do card, quando ligada. */
const TV_ICON = html`<svg viewBox="0 0 44 40" aria-hidden="true">
  <defs>
    <linearGradient id="tv-screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="var(--_tv-a)"></stop>
      <stop offset="0.55" stop-color="var(--_tv-b)"></stop>
      <stop offset="1" stop-color="var(--_tv-c)"></stop>
    </linearGradient>
  </defs>
  <rect class="screen" x="3" y="4" width="38" height="25" rx="4.5" fill="url(#tv-screen)"></rect>
  <path class="shine" d="M7.5 4h16L10 29H7.5A4.5 4.5 0 0 1 3 24.5v-16A4.5 4.5 0 0 1 7.5 4Z"></path>
  <rect class="frame" x="3" y="4" width="38" height="25" rx="4.5"></rect>
  <path class="stand" d="M15 36h14M22 29.5V36"></path>
</svg>`;

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

const errorText = (err: unknown): string =>
  (isObject(err) && typeof err.message === 'string' && err.message) || 'erro desconhecido';

const stopPropagation = (ev: Event) => ev.stopPropagation();
const preventDefault = (ev: Event) => ev.preventDefault();

/**
 * TV Samsung (integração Samsung Smart TV): bloco do tamanho do glass-tile
 * que, ao toque, abre um controle remoto. O card nunca fala com a TV: as
 * teclas saem por `remote.send_command` e o resto por `media_player.*`.
 */
export class GlassTv extends LitElement {
  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
    _open: { state: true },
    _mode: { state: true },
    _notice: { state: true },
  };

  // `declare` evita que o campo de classe substitua o acessor reativo do Lit.
  declare hass?: HomeAssistant;
  private declare _config?: GlassTvConfig;
  private declare _open: boolean;
  private declare _mode: PadMode;
  private declare _notice?: string;

  private readonly _press: PressHandlers;
  private _closing = false;
  private _noticeTimer?: ReturnType<typeof setTimeout>;
  /** Botão de repetição pressionado; `fired` indica que já repetiu. */
  private _hold?: { timer: ReturnType<typeof setTimeout>; fired: boolean };
  /** Gesto em andamento no touchpad. */
  private _swipe?: { id: number; x: number; y: number; moved: boolean };

  static override styles = [
    glassStyles,
    tileStyles,
    css`
      :host {
        --_tv-a: var(--glass-tv-color, #4f8dff);
        --_tv-b: var(--glass-tv-color-2, #a66bff);
        --_tv-c: var(--glass-tv-color-3, #ff6fb5);
      }

      .tile.active {
        background: color-mix(in srgb, var(--_glass-bg), #fff 30%);
      }

      :host([dark]) .tile.active {
        background: color-mix(in srgb, var(--_glass-bg), #fff 12%);
      }

      /* TV ligada: a luz da tela vaza pelo vidro, em manchas que se movem
         devagar. Ficam no alto e à direita, longe do nome e do estado. */
      .ambient {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        overflow: hidden;
        pointer-events: none;
        opacity: 0;
        transition: opacity 900ms ease;
      }

      .tile.active .ambient {
        opacity: 1;
      }

      .ambient::before,
      .ambient::after {
        content: '';
        position: absolute;
        aspect-ratio: 1;
        border-radius: 50%;
        filter: blur(26px);
      }

      .ambient::before {
        top: -45%;
        right: -12%;
        width: 62%;
        background: var(--_tv-a);
        opacity: 0.5;
        animation: tv-drift-a 16s ease-in-out infinite alternate;
      }

      .ambient::after {
        top: -5%;
        right: 26%;
        width: 40%;
        background: linear-gradient(135deg, var(--_tv-b), var(--_tv-c));
        opacity: 0.38;
        animation: tv-drift-b 21s ease-in-out infinite alternate;
      }

      @keyframes tv-drift-a {
        to {
          transform: translate(-22%, 18%) scale(1.15);
        }
      }

      @keyframes tv-drift-b {
        to {
          transform: translate(38%, -12%) scale(0.85);
        }
      }

      .icon {
        position: relative;
        display: flex;
        width: 44px;
        height: 40px;
        color: var(--secondary-text-color, #727272);
        transition:
          color 500ms ease,
          filter 500ms ease,
          transform 450ms var(--_tile-ease);
        --mdc-icon-size: 40px;
      }

      .icon svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }

      .icon .frame,
      .icon .stand {
        fill: none;
        stroke: currentColor;
        stroke-width: 2.2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      /* A imagem na tela só existe com a TV ligada. */
      .icon .screen {
        opacity: 0;
        transition: opacity 600ms ease;
      }

      .icon .shine {
        fill: #fff;
        opacity: 0;
        transition: opacity 600ms ease;
      }

      .tile.active .icon {
        color: var(--primary-text-color, #212121);
        filter: drop-shadow(0 3px 10px color-mix(in srgb, var(--_tv-a) 60%, transparent));
      }

      .tile.active .icon .screen {
        opacity: 1;
      }

      .tile.active .icon .shine {
        opacity: 0.28;
      }

      /* Com ícone escolhido na configuração, ele só muda de cor. */
      .tile.active .icon.custom {
        color: var(--_tv-a);
      }

      /* Ponto de "ligada", pulsando de leve no canto. */
      .live {
        position: absolute;
        top: 20px;
        right: 20px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #34d17a;
        box-shadow: 0 0 0 4px color-mix(in srgb, #34d17a 22%, transparent);
        animation: tv-live 2400ms ease-in-out infinite alternate;
      }

      @keyframes tv-live {
        to {
          box-shadow: 0 0 0 7px color-mix(in srgb, #34d17a 0%, transparent);
        }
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

      dialog {
        box-sizing: border-box;
        width: min(94vw, 400px);
        max-width: none;
        max-height: calc(100vh - 24px);
        max-height: calc(100dvh - 24px);
        margin: auto;
        padding: 0;
        overflow: hidden auto;
        --_remote-color: #15171c;
        --_remote-bg: #f2f3f5;
        --_remote-border: rgba(0, 0, 0, 0.1);
        --_panel-bg: rgba(0, 0, 0, 0.06);
        --_key-bg: linear-gradient(#fff, #e6e8ec);
        --_key-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
        --_flat-bg: rgba(0, 0, 0, 0.07);
        --_press-bg: rgba(0, 0, 0, 0.18);
        color: var(--_remote-color);
        background: var(--_remote-bg);
        border: 1px solid var(--_remote-border);
        border-radius: 32px;
        box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5);
      }

      :host([dark]) dialog {
        --_remote-color: #f2f2f4;
        --_remote-bg: #0a0a0c;
        --_remote-border: rgba(255, 255, 255, 0.12);
        --_panel-bg: #1c1c1f;
        --_key-bg: linear-gradient(#2c2c30, #141416);
        --_key-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
        --_flat-bg: rgba(255, 255, 255, 0.07);
        --_press-bg: rgba(255, 255, 255, 0.28);
      }

      dialog:focus {
        outline: none;
      }

      dialog::backdrop {
        background: rgba(0, 0, 0, 0.6);
        -webkit-backdrop-filter: blur(12px);
        backdrop-filter: blur(12px);
      }

      .remote {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: 14px;
        min-height: min(640px, calc(100vh - 26px));
        min-height: min(640px, calc(100dvh - 26px));
        padding: 14px;
      }

      dialog button {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 56px;
        height: 56px;
        margin: 0;
        padding: 0;
        font: inherit;
        font-size: 20px;
        font-weight: 600;
        color: inherit;
        background: var(--_key-bg);
        border: 0;
        border-radius: 50%;
        box-shadow: var(--_key-shadow);
        cursor: pointer;
        touch-action: manipulation;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        -webkit-tap-highlight-color: transparent;
        transition: transform 120ms ease;
      }

      dialog button.flat {
        background: var(--_flat-bg);
        box-shadow: none;
      }

      dialog button.bare {
        background: none;
        box-shadow: none;
      }

      dialog button:active {
        background: var(--_press-bg);
        transform: scale(0.94);
      }

      dialog button:focus-visible {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: 2px;
      }

      dialog button[aria-pressed='true'] {
        color: var(--_remote-bg);
        background: var(--_remote-color);
      }

      .top {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .top button {
        width: 48px;
        height: 48px;
      }

      .top .title {
        flex: 1;
        min-width: 0;
        text-align: center;
        line-height: 1.25;
      }

      .top .name,
      .top .state {
        display: block;
      }

      .power {
        color: #e5484d;
        --mdc-icon-size: 32px;
      }

      .apps {
        display: flex;
        justify-content: space-around;
        gap: 10px;
        overflow-x: auto;
        scrollbar-width: none;
      }

      .apps button {
        width: 60px;
        height: 60px;
        overflow: hidden;
        font-size: 11px;
        font-weight: 700;
        line-height: 1.1;
        text-align: center;
        --mdc-icon-size: 30px;
      }

      .apps img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        pointer-events: none;
      }

      .panels {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .panel {
        display: grid;
        grid-template-columns: 1fr 1fr;
        place-items: center;
        gap: 12px;
        padding: 12px;
        background: var(--_panel-bg);
        border-radius: 24px;
      }

      .panel .label {
        font-size: 20px;
        font-weight: 700;
        letter-spacing: 0.06em;
        opacity: 0.45;
      }

      .pad {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-height: 300px;
        background: var(--_panel-bg);
        border-radius: 24px;
      }

      .pad-head,
      .pad-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 12px;
      }

      .pad-foot {
        justify-content: space-around;
      }

      .pad-head button {
        width: 44px;
        height: 44px;
        font-size: 15px;
        --mdc-icon-size: 22px;
      }

      .surface {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 150px;
        padding: 0 16px;
        font-size: 13px;
        text-align: center;
        cursor: grab;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        -webkit-tap-highlight-color: transparent;
      }

      .surface span {
        opacity: 0.4;
        pointer-events: none;
      }

      .surface:focus-visible {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: -4px;
        border-radius: 16px;
      }

      .dpad,
      .numbers {
        flex: 1;
        display: grid;
        place-content: center;
        gap: 10px;
      }

      .dpad {
        grid-template: repeat(3, 56px) / repeat(3, 56px);
        grid-template-areas: '. up .' 'left ok right' '. down .';
      }

      .numbers {
        grid-template-columns: repeat(3, 56px);
        gap: 8px 20px;
      }

      .numbers button {
        height: 46px;
        border-radius: 23px;
      }

      .up {
        grid-area: up;
      }

      .left {
        grid-area: left;
      }

      .ok {
        grid-area: ok;
        font-size: 16px;
      }

      .right {
        grid-area: right;
      }

      .down {
        grid-area: down;
      }

      .zero {
        grid-column: 2;
      }

      .notice {
        margin: 0;
        padding: 8px 12px;
        font-size: 13px;
        font-weight: 600;
        text-align: center;
        color: #fff;
        background: #b3261e;
        border-radius: 16px;
      }

      .notice:empty {
        display: none;
      }

      @media (prefers-reduced-motion: reduce) {
        .icon,
        dialog button {
          transition: none;
        }

        .ambient::before,
        .ambient::after,
        .live {
          animation: none;
        }

        button.glass.tile .icon,
        dialog button:active {
          transform: none;
        }
      }
    `,
  ];

  static getStubConfig(
    _hass?: unknown,
    entities: string[] = [],
    entitiesFallback: string[] = [],
  ): GlassTvConfig {
    const all = [...entities, ...entitiesFallback];
    return { entity: all.find((id) => computeDomain(id) === 'media_player') ?? '' };
  }

  static getConfigForm(): ConfigForm {
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { domain: 'media_player' } } },
        { name: 'remote', selector: { entity: { domain: 'remote' } } },
        { name: 'name', selector: { text: {} } },
        { name: 'icon', selector: { icon: {} }, context: { icon_entity: 'entity' } },
      ],
      computeLabel: (field) => FORM_LABELS[field.name],
    };
  }

  constructor() {
    super();
    this._open = false;
    this._mode = 'touch';
    this._press = createPressHandlers({
      onTap: () => this._openRemote(),
      onHold: () => this._openMoreInfo(),
    });
  }

  /** Recebe a configuração do YAML, que pode ter qualquer formato. */
  setConfig(config: unknown): void {
    if (!isObject(config)) {
      throw new Error('glass-tv: configuração inválida.');
    }
    const { entity, remote, apps, mac } = config;
    if (!entity) {
      throw new Error('glass-tv: a opção "entity" é obrigatória.');
    }
    if (!isValidEntityId(entity) || computeDomain(entity) !== 'media_player') {
      throw new Error(
        `glass-tv: "entity" deve ter o formato media_player.nome (recebido: ${String(entity)}).`,
      );
    }
    if (remote !== undefined && remote !== null) {
      if (!isValidEntityId(remote) || computeDomain(remote) !== 'remote') {
        throw new Error('glass-tv: "remote" deve ter o formato remote.nome.');
      }
    }
    if (mac !== undefined && mac !== null) {
      if (typeof mac !== 'string' || !MAC_PATTERN.test(mac)) {
        throw new Error('glass-tv: "mac" deve ter o formato AA:BB:CC:DD:EE:FF.');
      }
    }
    if (apps !== undefined && apps !== null && apps !== false) {
      const valid =
        Array.isArray(apps) &&
        apps.every(
          (app) =>
            isObject(app) &&
            typeof app.name === 'string' &&
            !!app.name &&
            (typeof app.id === 'string' || typeof app.id === 'number') &&
            app.id !== '',
        );
      if (!valid) {
        throw new Error('glass-tv: "apps" deve ser false ou uma lista com "name" e "id".');
      }
    }
    this._closeRemote();
    this._config = { ...(config as unknown as GlassTvConfig) };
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
    this._closeRemote();
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if ([...changed.keys()].some((key) => key !== 'hass')) return true;
    const oldHass = changed.get('hass') as HomeAssistant | undefined;
    if (!oldHass || !this._config) return true;
    return (
      [this._config.entity, this._remoteId].some(
        (id) => oldHass.states?.[id] !== this.hass?.states?.[id],
      ) ||
      oldHass.themes?.darkMode !== this.hass?.themes?.darkMode ||
      oldHass.locale !== this.hass?.locale
    );
  }

  protected override willUpdate(): void {
    this.toggleAttribute('dark', !!this.hass?.themes?.darkMode);
  }

  protected override updated(): void {
    const dialog = this.renderRoot.querySelector('dialog');
    if (dialog && !dialog.open && !this._closing) {
      dialog.showModal();
      // Sem isto, o navegador destaca o primeiro botão ao abrir.
      dialog.focus();
      this._morph(dialog, 'open');
    }
  }

  private get _stateObj(): HassEntity | undefined {
    const id = this._config?.entity;
    return id ? this.hass?.states?.[id] : undefined;
  }

  /** A integração cria `remote.x` junto com `media_player.x`. */
  private get _remoteId(): string {
    const { remote, entity } = this._config!;
    return remote ?? `remote.${entity.split('.')[1]}`;
  }

  private get _isOn(): boolean {
    const stateObj = this._stateObj;
    return !isUnavailable(stateObj) && !OFF_STATES.has(stateObj!.state);
  }

  private get _apps(): readonly GlassTvApp[] {
    const apps = this._config?.apps;
    if (apps === false) return [];
    return apps ?? DEFAULT_APPS;
  }

  private _openRemote(): void {
    if (!this._stateObj) return;
    this._closing = false;
    this._mode = 'touch';
    this._open = true;
  }

  private _openMoreInfo(): void {
    if (!this._stateObj || !this._config) return;
    showMoreInfo(this, this._config.entity);
  }

  private _closeRemote(): void {
    this._holdStop();
    this._swipe = undefined;
    clearTimeout(this._noticeTimer);
    this._notice = undefined;
    this._open = false;
  }

  private _notify(text: string): void {
    clearTimeout(this._noticeTimer);
    this._notice = text;
    this._noticeTimer = setTimeout(() => (this._notice = undefined), NOTICE_MS);
  }

  private _call(
    domain: string,
    service: string,
    data: Record<string, unknown>,
    failure: string,
  ): void {
    if (!this.hass) return;
    fireEvent(this, 'haptic', 'light');
    this.hass
      .callService(domain, service, data)
      .catch((err: unknown) => this._notify(`${failure}: ${errorText(err)}`));
  }

  private _send(key: string): void {
    if (!this.hass || !this._config) return;
    const remote = this._remoteId;
    if (!this.hass.states?.[remote]) {
      this._notify(`Entidade não encontrada: ${remote}`);
      return;
    }
    this._call(
      'remote',
      'send_command',
      { entity_id: remote, command: key },
      'O comando não foi enviado',
    );
  }

  /**
   * Desligar é sempre `media_player.turn_off`. Para ligar, a integração só
   * oferece `turn_on` quando conhece o MAC da TV; sem isso, o card manda o
   * pacote Wake-on-LAN (opção `mac`) ou, em último caso, a tecla de energia.
   */
  private _togglePower(): void {
    if (!this._config) return;
    const { entity, mac } = this._config;
    if (this._isOn) {
      this._call('media_player', 'turn_off', { entity_id: entity }, 'A TV não desligou');
      return;
    }
    const failure = 'A TV não ligou';
    const features = Number(this._stateObj?.attributes?.supported_features ?? 0);
    if (mac) {
      this._call('wake_on_lan', 'send_magic_packet', { mac }, failure);
    } else if (features & FEATURE_TURN_ON) {
      this._call('media_player', 'turn_on', { entity_id: entity }, failure);
    } else if (this.hass?.states?.[this._remoteId]) {
      this._call(
        'remote',
        'send_command',
        { entity_id: this._remoteId, command: 'KEY_POWER' },
        `${failure} (configure a opção "mac" para ligar pela rede)`,
      );
    } else {
      this._notify(`${failure}: configure a opção "mac" para ligar pela rede.`);
    }
  }

  private _launch(app: GlassTvApp): void {
    if (!this._config) return;
    this._call(
      'media_player',
      'play_media',
      {
        entity_id: this._config.entity,
        media_content_type: 'app',
        media_content_id: String(app.id),
      },
      `${app.name} não abriu`,
    );
  }

  /*
   * Botões de repetição: o toque envia a tecla no `click`; segurando, ela
   * passa a repetir e o `click` de quando o dedo sai é ignorado.
   */
  private _holdStart(key: string, ev: PointerEvent): void {
    if (ev.button) return;
    this._holdStop();
    const hold = {
      fired: false,
      timer: setTimeout(() => {
        hold.fired = true;
        this._send(key);
        hold.timer = setInterval(() => this._send(key), REPEAT_MS);
      }, HOLD_MS),
    };
    this._hold = hold;
  }

  private _holdStop(keepForClick = false): void {
    if (!this._hold) return;
    clearTimeout(this._hold.timer);
    clearInterval(this._hold.timer);
    if (!keepForClick) this._hold = undefined;
  }

  private _holdClick(key: string): void {
    const fired = this._hold?.fired;
    this._holdStop();
    if (!fired) this._send(key);
  }

  /*
   * Touchpad: cada trecho percorrido envia uma tecla de direção, então um
   * deslize longo anda várias posições. Tocar sem deslizar é o OK.
   */
  private _padDown(ev: PointerEvent): void {
    if (ev.button || this._swipe) return;
    this._swipe = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, moved: false };
    (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
  }

  private _padMove(ev: PointerEvent): void {
    const swipe = this._swipe;
    if (!swipe || swipe.id !== ev.pointerId) return;
    const dx = ev.clientX - swipe.x;
    const dy = ev.clientY - swipe.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_STEP) return;
    const horizontal = Math.abs(dx) > Math.abs(dy);
    swipe.x = ev.clientX;
    swipe.y = ev.clientY;
    swipe.moved = true;
    if (horizontal) this._send(dx > 0 ? 'KEY_RIGHT' : 'KEY_LEFT');
    else this._send(dy > 0 ? 'KEY_DOWN' : 'KEY_UP');
  }

  private _padUp(ev: PointerEvent): void {
    const swipe = this._swipe;
    if (!swipe || swipe.id !== ev.pointerId) return;
    this._swipe = undefined;
    if (!swipe.moved) this._send('KEY_ENTER');
  }

  private _padCancel(ev: PointerEvent): void {
    if (this._swipe?.id === ev.pointerId) this._swipe = undefined;
  }

  private _padKey(ev: KeyboardEvent): void {
    const key = KEYBOARD_KEYS[ev.key];
    if (!key) return;
    ev.preventDefault();
    this._send(key);
  }

  /** Cresce a partir do card, ou volta para ele. */
  private _morph(dialog: HTMLDialogElement, direction: 'open' | 'close'): Animation | undefined {
    if (
      typeof dialog.animate !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }
    dialog.getAnimations().forEach((animation) => animation.cancel());
    const card = this.getBoundingClientRect();
    const box = dialog.getBoundingClientRect();
    if (!card.width || !box.width || !box.height) return undefined;
    const x = card.left + card.width / 2 - (box.left + box.width / 2);
    const y = card.top + card.height / 2 - (box.top + box.height / 2);
    const small = {
      transform: `translate(${x}px, ${y}px) scale(${card.width / box.width}, ${card.height / box.height})`,
      opacity: 0,
    };
    const full = { transform: 'none', opacity: 1 };
    const opening = direction === 'open';
    const options: KeyframeAnimationOptions = {
      duration: opening ? MORPH_MS : MORPH_MS * 0.7,
      easing: MORPH_EASE,
      fill: opening ? 'none' : 'forwards',
    };
    dialog.animate([{ opacity: 0 }, { opacity: 1 }], {
      ...options,
      direction: opening ? 'normal' : 'reverse',
      pseudoElement: '::backdrop',
    });
    return dialog.animate(opening ? [small, full] : [full, small], options);
  }

  private readonly _requestClose = (ev?: Event): void => {
    const dialog = this.renderRoot.querySelector('dialog');
    if (!dialog?.open) return;
    // Esc: segura o fechamento imediato para a janela voltar ao card.
    ev?.preventDefault();
    if (this._closing) return;
    this._closing = true;
    const animation = this._morph(dialog, 'close');
    if (animation) animation.onfinish = () => dialog.close();
    else dialog.close();
  };

  private _handleDialogClick(ev: Event): void {
    // O conteúdo cobre toda a janela: clique no próprio <dialog> é no fundo.
    if (ev.target === ev.currentTarget) this._requestClose();
  }

  private _setMode(mode: PadMode): void {
    this._mode = mode;
  }

  private _renderKey({ key, label, icon, text, cls, repeat }: Key) {
    const content = icon ? html`<ha-icon icon=${icon}></ha-icon>` : text;
    if (!repeat) {
      return html`<button
        type="button"
        class=${cls ?? ''}
        data-key=${key}
        aria-label=${label}
        title=${label}
        @click=${() => this._send(key)}
      >
        ${content}
      </button>`;
    }
    return html`<button
      type="button"
      class=${cls ?? ''}
      data-key=${key}
      aria-label=${label}
      title=${label}
      @click=${() => this._holdClick(key)}
      @pointerdown=${(ev: PointerEvent) => this._holdStart(key, ev)}
      @pointerup=${() => this._holdStop(true)}
      @pointercancel=${() => this._holdStop()}
      @pointerleave=${() => this._holdStop()}
      @contextmenu=${preventDefault}
    >
      ${content}
    </button>`;
  }

  private _renderApp(app: GlassTvApp) {
    let content: unknown = app.name;
    if (app.image) content = html`<img src=${app.image} alt="" draggable="false" />`;
    else if (app.icon) content = html`<ha-icon icon=${app.icon}></ha-icon>`;
    return html`<button
      type="button"
      class="flat"
      style=${app.color ? `color: ${app.color}` : nothing}
      aria-label="Abrir ${app.name}"
      title=${app.name}
      @click=${() => this._launch(app)}
    >
      ${content}
    </button>`;
  }

  private _renderPad() {
    if (this._mode === 'numbers') {
      return html`<div class="numbers" role="group" aria-label="Números">
        ${NUMBER_KEYS.map((key) => this._renderKey(key))}
      </div>`;
    }
    if (this._mode === 'dpad') {
      return html`<div class="dpad" role="group" aria-label="Navegação">
        ${DPAD_KEYS.map((key) => this._renderKey(key))}
      </div>`;
    }
    return html`<div
      id=${SWIPE_EXCEPTION_ID}
      class="surface"
      tabindex="0"
      role="application"
      aria-label="Touchpad: setas navegam, Enter confirma, Backspace volta"
      @pointerdown=${this._padDown}
      @pointermove=${this._padMove}
      @pointerup=${this._padUp}
      @pointercancel=${this._padCancel}
      @keydown=${this._padKey}
      @contextmenu=${preventDefault}
    >
      <span>Deslize para navegar, toque para confirmar</span>
    </div>`;
  }

  private _renderRemote(name: string, state: string) {
    const on = this._isOn;
    const mode = this._mode;
    const buttons = mode === 'dpad';
    const padLabel = buttons ? 'Usar touchpad' : 'Usar botões de direção';
    const apps = this._apps;
    // Os toques não saem da janela, para não trocar de aba em painéis com
    // navegação por gestos.
    return html`
      <dialog
        tabindex="-1"
        aria-label="${name}: controle remoto"
        @close=${() => this._closeRemote()}
        @cancel=${this._requestClose}
        @click=${this._handleDialogClick}
        @touchstart=${stopPropagation}
        @pointerdown=${stopPropagation}
        @mousedown=${stopPropagation}
      >
        <div class="remote">
          <div class="top">
            <button
              type="button"
              class="power bare"
              aria-label=${on ? 'Desligar a TV' : 'Ligar a TV'}
              title=${on ? 'Desligar' : 'Ligar'}
              @click=${this._togglePower}
            >
              <ha-icon icon="mdi:power"></ha-icon>
            </button>
            <span class="title">
              <span class="name">${name}</span>
              <span class="state secondary">${state}</span>
            </span>
            <button
              type="button"
              class="close bare"
              aria-label="Fechar"
              @click=${() => this._requestClose()}
            >
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
          <p class="notice" role="alert">${this._notice ?? ''}</p>
          ${apps.length
            ? html`<div class="apps" role="group" aria-label="Apps">
                ${apps.map((app) => this._renderApp(app))}
              </div>`
            : nothing}
          <div class="panels">
            <div class="panel" role="group" aria-label="Volume">
              <span class="label" aria-hidden="true">VOL</span>
              ${VOLUME_KEYS.map((key) => this._renderKey(key))}
            </div>
            <div class="panel" role="group" aria-label="Canal">
              <span class="label" aria-hidden="true">CH</span>
              ${CHANNEL_KEYS.map((key) => this._renderKey(key))}
            </div>
          </div>
          <div class="pad">
            <div class="pad-head">
              <button
                type="button"
                class="mode flat"
                aria-label=${padLabel}
                title=${padLabel}
                @click=${() => this._setMode(buttons ? 'touch' : 'dpad')}
              >
                <ha-icon
                  icon=${buttons ? 'mdi:gesture-swipe' : 'mdi:gamepad-circle-outline'}
                ></ha-icon>
              </button>
              <button
                type="button"
                class="numbers-toggle flat"
                aria-label="Teclado numérico"
                aria-pressed=${String(mode === 'numbers')}
                @click=${() => this._setMode(mode === 'numbers' ? 'touch' : 'numbers')}
              >
                123
              </button>
            </div>
            ${this._renderPad()}
            <div class="pad-foot">${FOOT_KEYS.map((key) => this._renderKey(key))}</div>
          </div>
        </div>
      </dialog>
    `;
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
    const name = entityName(stateObj, this._config);
    const state = formatState(this.hass, stateObj);
    const press = this._press;
    const on = this._isOn;
    // O que está passando, quando a integração informa.
    const { app_name, source } = stateObj.attributes;
    const playing = [app_name, source].find((v) => typeof v === 'string' && v);
    const detail = on && typeof playing === 'string' && playing !== 'TV' ? playing : '';

    return html`
      <button
        type="button"
        class="glass tile ${on ? 'active' : ''} ${unavailable ? 'unavailable' : ''}"
        aria-label="${name}: ${detail ? `${state}, ${detail}` : state}"
        aria-haspopup="dialog"
        @click=${press.click}
        @pointerdown=${press.pointerdown}
        @pointermove=${press.pointermove}
        @pointerup=${press.pointerup}
        @pointercancel=${press.pointercancel}
        @pointerleave=${press.pointerleave}
        @contextmenu=${press.contextmenu}
      >
        <span class="ambient"></span>
        ${on ? html`<span class="live"></span>` : nothing}
        <span class="icon ${this._config.icon ? 'custom' : ''}">
          ${this._config.icon
            ? html`<ha-icon icon=${this._config.icon}></ha-icon>`
            : TV_ICON}
        </span>
        <span class="text">
          <span class="name">${name}</span>
          <span class="state secondary">${detail ? `${state} · ${detail}` : state}</span>
        </span>
      </button>
      ${this._open ? this._renderRemote(name, state) : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'glass-tv': GlassTv;
  }
}
