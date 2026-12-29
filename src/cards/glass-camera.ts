import { LitElement, html, css, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { glassStyles, tileStyles } from '../styles';
import type {
  CardAction,
  ConfigForm,
  GlassCameraConfig,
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
  toggleEntity,
  TOGGLE_DOMAINS,
  type PressHandlers,
} from '../utils';

export const REFRESH_MS = 10_000;
/** Depois disso, uma imagem que não carregou é abandonada. */
const LOAD_TIMEOUT_MS = 30_000;

// Sem `webrtc`: quando ele conecta sem entregar imagem, o vídeo congela.
const DEFAULT_MODE = 'mse,hls,mjpeg';
const DEFAULT_PTZ = { speed: 0.5, duration: 0.5 };

const DEFAULT_MEDIA_PATH = '/media/cameras';
const DEFAULT_RECORD_SECONDS = 30;
const NOTICE_MS = 5_000;
/** Recurso STREAM da entidade de câmera, exigido por `camera.record`. */
const FEATURE_STREAM = 2;

/** Player da integração WebRTC Camera (AlexxIT). */
const PLAYER_TAG = 'webrtc-camera';

type PlayerElement = HTMLElement & {
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void;
};

interface Frame {
  url: string;
  startedAt: number;
  ready: boolean;
}

const FORM_LABELS: Record<string, string> = {
  entity: 'Câmera',
  name: 'Nome',
  show_state: 'Mostrar estado',
};

function drawImage(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  width: number,
  height: number,
): void {
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')?.drawImage(img, 0, 0, width, height);
}

const PTZ_BUTTONS: { cls: string; label: string; data: Record<string, string> }[] = [
  { cls: 'up', label: 'Mover para cima', data: { tilt: 'UP' } },
  { cls: 'left', label: 'Mover para a esquerda', data: { pan: 'LEFT' } },
  { cls: 'right', label: 'Mover para a direita', data: { pan: 'RIGHT' } },
  { cls: 'down', label: 'Mover para baixo', data: { tilt: 'DOWN' } },
];

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** Ação de cada gesto quando a configuração não define outra. */
const DEFAULT_ACTIONS = {
  tap: { action: 'live' },
  hold: { action: 'more-info' },
} satisfies Record<string, CardAction>;

type Gesture = keyof typeof DEFAULT_ACTIONS;

function validateAction(key: string, value: unknown): void {
  if (value === undefined || value === null) return;
  if (!isObject(value) || typeof value.action !== 'string' || !value.action) {
    throw new Error(`glass-camera: "${key}" deve conter "action", como "navigate".`);
  }
  if (value.entity !== undefined && !isValidEntityId(value.entity)) {
    throw new Error(`glass-camera: "${key}.entity" deve ter o formato dominio.nome.`);
  }
  // Sem alvo, o toggle cairia na própria câmera e a desligaria.
  if (value.action === 'toggle' && !value.entity) {
    throw new Error(
      `glass-camera: "${key}" com "toggle" precisa de "entity", como switch.portao.`,
    );
  }
  if (value.action === 'navigate' && typeof value.navigation_path !== 'string') {
    throw new Error(`glass-camera: "${key}" com "navigate" precisa de "navigation_path".`);
  }
}

const MORPH_MS = 520;
const MORPH_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Quadro da animação em que a janela coincide com o card: a área do vídeo é
 * reduzida e recortada como a imagem do card (object-fit: cover), sem distorcer.
 */
export function morphFrame(card: DOMRect, dialog: DOMRect, stage: DOMRect, radius: number) {
  const scale = Math.max(card.width / stage.width, card.height / stage.height);
  const centerX = stage.left + stage.width / 2;
  const centerY = stage.top + stage.height / 2;
  const halfW = card.width / scale / 2;
  const halfH = card.height / scale / 2;
  const x = card.left + card.width / 2 - centerX;
  const y = card.top + card.height / 2 - centerY;
  const inset = [
    centerY - halfH - dialog.top,
    dialog.right - centerX - halfW,
    dialog.bottom - centerY - halfH,
    centerX - halfW - dialog.left,
  ];
  return {
    transformOrigin: `${centerX - dialog.left}px ${centerY - dialog.top}px`,
    transform: `translate(${x}px, ${y}px) scale(${scale})`,
    clipPath: `inset(${inset.map((v) => `${v}px`).join(' ')} round ${radius / scale}px)`,
  };
}

/** `porteira_20261227_213005`: nome de arquivo com o horário local. */
function mediaName(entityId: string, date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `${entityId.split('.')[1]}_${day}_${time}`;
}

const errorText = (err: unknown): string =>
  (isObject(err) && typeof err.message === 'string' && err.message) || 'erro desconhecido';

const stopPropagation = (ev: Event) => ev.stopPropagation();

export class GlassCamera extends LitElement {
  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
    _frames: { state: true },
    _open: { state: true },
    _busy: { state: true },
    _recording: { state: true },
    _notice: { state: true },
    _fullscreen: { state: true },
  };

  // `declare` evita que o campo de classe substitua o acessor reativo do Lit.
  declare hass?: HomeAssistant;
  private declare _config?: GlassCameraConfig;
  /** Última imagem pronta e, durante a troca, a próxima. */
  private declare _frames: Frame[];
  private declare _open: boolean;
  /** Foto sendo salva. */
  private declare _busy: boolean;
  private declare _recording: boolean;
  private declare _notice?: { text: string; error?: boolean };
  private declare _fullscreen: boolean;

  private readonly _press: PressHandlers;
  private _player?: PlayerElement;
  /** Cópia da última imagem, mostrada atrás do player enquanto ele conecta. */
  private _still?: HTMLCanvasElement;
  /** Miniatura da imagem, desfocada em volta do card. */
  private _glow?: HTMLCanvasElement;
  private _closing = false;
  private _noticeTimer?: ReturnType<typeof setTimeout>;
  private _hadMotion = false;
  private _autoMotion?: { entities: unknown; entity: string; ids: string[] };
  private _timer?: ReturnType<typeof setInterval>;
  private _observer?: IntersectionObserver;
  private _inView = true;
  private _lastRefresh = 0;

  static override styles = [
    glassStyles,
    tileStyles,
    css`
      :host {
        position: relative;
        isolation: isolate;
      }

      /* Luz ambiente: as cores da imagem vazam em volta do card. */
      .glow {
        position: absolute;
        inset: 6px 0 -8px;
        z-index: -1;
        width: 100%;
        height: calc(100% + 2px);
        border-radius: var(--glass-radius, 26px);
        filter: blur(18px) saturate(190%);
        opacity: 0.7;
        pointer-events: none;
        animation: glow-in 1200ms ease;
      }

      @keyframes glow-in {
        from {
          opacity: 0;
        }
      }

      /* Movimento na câmera: um halo que pulsa em volta do card. */
      .alert {
        --_motion: var(--glass-motion-color, #ffb020);
        position: absolute;
        inset: 0;
        z-index: -1;
        border-radius: var(--glass-radius, 26px);
        box-shadow:
          0 0 0 2px var(--_motion),
          0 0 18px 3px var(--_motion);
        pointer-events: none;
        animation: alert 1400ms ease-in-out infinite alternate;
      }

      @keyframes alert {
        from {
          opacity: 0.25;
        }
      }

      /* Movimento lento de câmera sobre a imagem; o hover usa a propriedade
         scale, que soma com a animação sem interrompê-la. */
      .media {
        position: absolute;
        inset: 0;
        pointer-events: none;
        animation: drift 24s ease-in-out infinite alternate;
        transition: scale 900ms var(--_tile-ease);
      }

      @keyframes drift {
        from {
          transform: scale(1.02);
        }
        to {
          transform: scale(1.1) translate(-1.5%, 1.5%);
        }
      }

      @media (hover: hover) {
        button.tile:hover .media {
          scale: 1.05;
        }
      }

      .snapshot {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        pointer-events: none;
        opacity: 0;
        transition: opacity 600ms ease;
      }

      .snapshot.ready {
        opacity: 1;
      }

      /* Vidro fosco que nasce aos poucos na base, atrás do texto. */
      .frost {
        position: absolute;
        inset: 40% 0 0;
        pointer-events: none;
        -webkit-backdrop-filter: blur(10px) saturate(160%);
        backdrop-filter: blur(10px) saturate(160%);
        -webkit-mask-image: linear-gradient(to bottom, transparent, #000 60%);
        mask-image: linear-gradient(to bottom, transparent, #000 60%);
      }

      /* Escurece a imagem para o texto ficar legível em qualquer cena. */
      .shade {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: linear-gradient(
          to bottom,
          rgba(0, 0, 0, 0.12),
          transparent 40%,
          rgba(0, 0, 0, 0.6)
        );
      }

      .tile.has-image,
      .tile.has-image .secondary {
        color: #fff;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
      }

      .icon {
        position: relative;
        display: flex;
        width: 40px;
        height: 40px;
        --mdc-icon-size: 40px;
      }

      /* Com imagem, o ícone vira uma pastilha de vidro. */
      .has-image .icon {
        box-sizing: border-box;
        align-items: center;
        justify-content: center;
        background: rgba(20, 22, 28, 0.32);
        -webkit-backdrop-filter: blur(12px) saturate(180%);
        backdrop-filter: blur(12px) saturate(180%);
        border: 1px solid rgba(255, 255, 255, 0.28);
        border-radius: 50%;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3);
        --mdc-icon-size: 22px;
      }

      /* A borda de luz fica sobre a imagem, que cobriria a do bloco. */
      .has-image::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        box-shadow: var(--_tile-shadow);
        pointer-events: none;
      }

      @media (prefers-reduced-motion: reduce) {
        button.tile:hover .media {
          scale: none;
        }
      }

      dialog {
        box-sizing: border-box;
        width: min(96vw, 1200px, calc((100vh - 90px) * 16 / 9));
        max-width: none;
        max-height: none;
        margin: auto;
        padding: 0;
        overflow: hidden;
        --_live-color: #15171c;
        --_live-bg: #f7f8fa;
        --_live-border: rgba(0, 0, 0, 0.1);
        --_button-color: var(--_live-color);
        --_button-bg: rgba(0, 0, 0, 0.08);
        --_button-active-bg: rgba(0, 0, 0, 0.2);
        color: var(--_live-color);
        background: var(--_live-bg);
        border: 1px solid var(--_live-border);
        border-radius: var(--glass-radius, 26px);
        box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5);
      }

      :host([dark]) dialog {
        --_live-color: #fff;
        --_live-bg: #15171c;
        --_live-border: rgba(255, 255, 255, 0.14);
        --_button-bg: rgba(255, 255, 255, 0.14);
        --_button-active-bg: rgba(255, 255, 255, 0.35);
      }

      dialog:focus {
        outline: none;
      }

      dialog::backdrop {
        background: rgba(0, 0, 0, 0.6);
        -webkit-backdrop-filter: blur(12px);
        backdrop-filter: blur(12px);
      }

      /* Um <dialog> não pode ir para tela cheia: quem vai é o conteúdo. */
      .window:fullscreen {
        display: flex;
        flex-direction: column;
        color: var(--_live-color);
        background: var(--_live-bg);
      }

      .window:fullscreen .body {
        flex: 1;
        min-height: 0;
      }

      .window:fullscreen .stage {
        height: 100%;
        aspect-ratio: auto;
      }

      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 8px 8px 20px;
      }

      .header .name {
        flex: 1;
        min-width: 0;
      }

      .header button {
        flex: none;
      }

      dialog button:disabled {
        cursor: default;
        opacity: 0.4;
      }

      dialog .privacy-button.on {
        color: var(--_live-bg);
        background: var(--_live-color);
      }

      dialog .record-button.recording {
        color: #fff;
        background: #d93636;
        opacity: 1;
      }

      .badge,
      .notice {
        position: absolute;
        z-index: 1;
        padding: 6px 12px;
        font-size: 13px;
        font-weight: 600;
        border-radius: 999px;
        pointer-events: none;
      }

      .badge {
        top: 12px;
        left: 12px;
        color: #15171c;
        background: var(--glass-motion-color, #ffb020);
      }

      .notice {
        bottom: 52px;
        left: 50%;
        box-sizing: border-box;
        width: max-content;
        max-width: calc(100% - 24px);
        text-align: center;
        background: rgba(0, 0, 0, 0.75);
        border-radius: 16px;
        transform: translateX(-50%);
      }

      .notice:empty {
        display: none;
      }

      .notice.error {
        background: #b3261e;
      }

      .missing.private {
        opacity: 0.6;
        --mdc-icon-size: 72px;
      }

      dialog button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        margin: 0;
        padding: 0;
        color: var(--_button-color);
        background: var(--_button-bg);
        border: 0;
        border-radius: 50%;
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }

      dialog button:active {
        background: var(--_button-active-bg);
      }

      dialog button:focus-visible {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: 2px;
      }

      /* A área do vídeo é escura nos dois temas. */
      .stage {
        position: relative;
        aspect-ratio: 16 / 9;
        color: #fff;
        background: #000;
      }

      /* Escurece e clareia enquanto conecta, para não passar por ao vivo. */
      .still {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: brightness(0.55);
        animation: waiting 1400ms ease-in-out infinite alternate;
      }

      @keyframes waiting {
        from {
          filter: brightness(1);
        }
      }

      .stage > webrtc-camera {
        position: relative;
        display: block;
        width: 100%;
        height: 100%;
      }

      .missing {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        margin: 0;
        padding: 24px;
        text-align: center;
      }

      .body {
        position: relative;
      }

      .ptz {
        position: absolute;
        right: 16px;
        top: 50%;
        display: grid;
        grid-template: repeat(3, 44px) / repeat(3, 44px);
        grid-template-areas: '. up .' 'left . right' '. down .';
        transform: translateY(-50%);
        /* Sobre o vídeo, as cores não dependem do tema. */
        --_button-color: #fff;
        --_button-bg: rgba(0, 0, 0, 0.45);
        --_button-active-bg: rgba(255, 255, 255, 0.35);
        /* Só aparece quando a janela já está quase no tamanho final. */
        animation: ptz-in 300ms ease 260ms backwards;
      }

      @keyframes ptz-in {
        from {
          opacity: 0;
        }
      }

      .up {
        grid-area: up;
      }

      .left {
        grid-area: left;
      }

      .right {
        grid-area: right;
      }

      .down {
        grid-area: down;
      }

      /* No celular em pé, as setas ficam abaixo do vídeo para não cobri-lo. */
      @media (max-width: 700px) and (orientation: portrait) {
        .ptz {
          position: static;
          justify-content: center;
          padding: 16px;
          transform: none;
          /* Fora do vídeo, voltam às cores da janela. */
          --_button-color: inherit;
          --_button-bg: inherit;
          --_button-active-bg: inherit;
        }
      }
    `,
  ];

  static getStubConfig(
    _hass?: unknown,
    entities: string[] = [],
    entitiesFallback: string[] = [],
  ): GlassCameraConfig {
    const all = [...entities, ...entitiesFallback];
    return {
      entity: all.find((id) => computeDomain(id) === 'camera') ?? '',
      show_state: true,
    };
  }

  static getConfigForm(): ConfigForm {
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { domain: 'camera' } } },
        { name: 'name', selector: { text: {} } },
        { name: 'show_state', selector: { boolean: {} } },
      ],
      computeLabel: (field) => FORM_LABELS[field.name],
    };
  }

  constructor() {
    super();
    this._frames = [];
    this._open = false;
    this._busy = false;
    this._recording = false;
    this._fullscreen = false;
    this._press = createPressHandlers({
      onTap: () => this._runAction('tap'),
      onHold: () => this._runAction('hold'),
    });
  }

  /** Recebe a configuração do YAML, que pode ter qualquer formato. */
  setConfig(config: unknown): void {
    if (!isObject(config)) {
      throw new Error('glass-camera: configuração inválida.');
    }
    const { entity, live, ptz } = config;
    if (!entity) {
      throw new Error('glass-camera: a opção "entity" é obrigatória.');
    }
    if (!isValidEntityId(entity) || computeDomain(entity) !== 'camera') {
      throw new Error(
        `glass-camera: "entity" deve ter o formato camera.nome (recebido: ${String(entity)}).`,
      );
    }
    if (live !== undefined && live !== null) {
      if (!isObject(live)) {
        throw new Error('glass-camera: "live" deve conter as opções "mode" e "muted".');
      }
      if (live.mode !== undefined && (typeof live.mode !== 'string' || !live.mode.trim())) {
        throw new Error('glass-camera: "live.mode" deve ser um texto, como "webrtc,mse".');
      }
    }
    if (ptz !== undefined && ptz !== null && typeof ptz !== 'boolean') {
      if (!isObject(ptz)) {
        throw new Error('glass-camera: "ptz" deve ser false ou conter "speed" e "duration".');
      }
      for (const key of ['speed', 'duration']) {
        const value = ptz[key];
        if (value === undefined) continue;
        if (typeof value !== 'number' || !(value > 0 && value <= 1)) {
          throw new Error(
            `glass-camera: "ptz.${key}" deve ser um número maior que 0 e até 1.`,
          );
        }
      }
    }
    const { motion, privacy, record, media_path } = config;
    if (motion !== undefined && motion !== null && motion !== false) {
      const ids = Array.isArray(motion) ? motion : [motion];
      if (!ids.every(isValidEntityId)) {
        throw new Error('glass-camera: "motion" deve ser false, um sensor ou uma lista de sensores.');
      }
    }
    if (privacy !== undefined && privacy !== null) {
      if (!isValidEntityId(privacy) || !TOGGLE_DOMAINS.has(computeDomain(privacy))) {
        throw new Error('glass-camera: "privacy" deve ser um interruptor, como switch.nome.');
      }
    }
    if (isObject(record) && record.duration !== undefined) {
      const { duration } = record;
      if (typeof duration !== 'number' || !(duration >= 1 && duration <= 3600)) {
        throw new Error('glass-camera: "record.duration" deve ser de 1 a 3600 segundos.');
      }
    }
    if (media_path !== undefined && media_path !== null) {
      if (typeof media_path !== 'string' || !/^\/[\w\-./ ]+$/.test(media_path)) {
        throw new Error('glass-camera: "media_path" deve ser uma pasta, como /media/cameras.');
      }
    }
    const { hash } = config;
    if (hash !== undefined && hash !== null) {
      if (typeof hash !== 'string' || !hash || hash.startsWith('#')) {
        throw new Error('glass-camera: "hash" deve ser um texto sem "#", como camera-porteira.');
      }
    }
    validateAction('tap_action', config.tap_action);
    validateAction('hold_action', config.hold_action);
    if (this._config && this._config.entity !== entity) {
      this._frames = [];
      this._lastRefresh = 0;
    }
    this._closeLive();
    this._config = { ...(config as unknown as GlassCameraConfig) };
  }

  getCardSize(): number {
    return 2;
  }

  getGridOptions(): GridOptions {
    return { columns: 6, rows: 2, min_columns: 3, min_rows: 2 };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._timer = setInterval(() => this._refresh(), REFRESH_MS);
    document.addEventListener('visibilitychange', this._refreshIfStale);
    window.addEventListener('location-changed', this._checkHash);
    window.addEventListener('hashchange', this._checkHash);
    if (typeof IntersectionObserver !== 'undefined') {
      this._observer = new IntersectionObserver((entries) => {
        this._inView = entries[entries.length - 1].isIntersecting;
        this._refreshIfStale();
      });
      this._observer.observe(this);
    }
    this._refreshIfStale();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this._timer);
    clearTimeout(this._noticeTimer);
    this._notice = undefined;
    document.removeEventListener('visibilitychange', this._refreshIfStale);
    window.removeEventListener('location-changed', this._checkHash);
    window.removeEventListener('hashchange', this._checkHash);
    this._observer?.disconnect();
    this._observer = undefined;
    this._inView = true;
    this._press.cancel();
    this._closeLive();
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if ([...changed.keys()].some((key) => key !== 'hass')) return true;
    const oldHass = changed.get('hass') as HomeAssistant | undefined;
    if (!oldHass || !this._config || this._open) return true;
    const watched = [this._config.entity, this._config.privacy, ...this._motionIds];
    return (
      watched.some((id) => !!id && oldHass.states?.[id] !== this.hass?.states?.[id]) ||
      oldHass.themes?.darkMode !== this.hass?.themes?.darkMode ||
      oldHass.locale !== this.hass?.locale
    );
  }

  protected override willUpdate(): void {
    this.toggleAttribute('dark', !!this.hass?.themes?.darkMode);
    const motion = this._motion;
    // Movimento que acabou de começar: mostra logo a cena nova.
    if (!this._lastRefresh || (motion && !this._hadMotion)) this._refresh();
    this._hadMotion = motion;
    if (this._private) {
      // A imagem de antes não pode continuar à mostra.
      this._frames = [];
      this._glow = undefined;
      this._lastRefresh = 0;
      if (this._player) this._dropPlayer();
    } else if (this._open && !this._player) {
      this._player = this._createPlayer();
    }
    if (this._player) this._player.hass = this.hass;
  }

  protected override updated(): void {
    const dialog = this.renderRoot.querySelector('dialog');
    if (dialog && !dialog.open && !this._closing) {
      dialog.showModal();
      // Sem isto, o navegador destaca o primeiro botão ao abrir.
      dialog.focus();
      this._morph(dialog, 'open');
    }
    // App aberto do zero pela notificação: o hash já está na URL.
    this._checkHash();
  }

  private get _stateObj(): HassEntity | undefined {
    const id = this._config?.entity;
    return id ? this.hass?.states?.[id] : undefined;
  }

  private get _private(): boolean {
    const id = this._config?.privacy;
    return !!id && this.hass?.states?.[id]?.state === 'on';
  }

  /** Sensores configurados ou, por padrão, os do dispositivo da câmera. */
  private get _motionIds(): string[] {
    const { motion, entity } = this._config ?? {};
    if (motion === false || !entity) return [];
    if (motion) return Array.isArray(motion) ? motion : [motion];
    const entities = this.hass?.entities;
    const device = entities?.[entity]?.device_id;
    if (!entities || !device) return [];
    // O registro é grande e raramente muda: só procura de novo quando muda.
    if (this._autoMotion?.entities !== entities || this._autoMotion.entity !== entity) {
      const ids = Object.keys(entities).filter(
        (id) => id.startsWith('binary_sensor.') && entities[id]?.device_id === device,
      );
      this._autoMotion = { entities, entity, ids };
    }
    return this._autoMotion.ids.filter(
      (id) => this.hass?.states?.[id]?.attributes?.device_class === 'motion',
    );
  }

  private get _motion(): boolean {
    return this._motionIds.some((id) => this.hass?.states?.[id]?.state === 'on');
  }

  /** `entity_picture` já traz o token de acesso, que o HA troca de tempos em tempos. */
  private _snapshotUrl(): string | undefined {
    const picture = this._stateObj?.attributes?.entity_picture;
    if (typeof picture !== 'string' || !picture) return undefined;
    return `${picture}${picture.includes('?') ? '&' : '?'}_ts=${Date.now()}`;
  }

  private readonly _refreshIfStale = (): void => {
    if (Date.now() - this._lastRefresh >= REFRESH_MS) this._refresh();
  };

  private _refresh(): void {
    if (this._open || document.hidden || !this._inView || this._private) return;
    if (isUnavailable(this._stateObj)) return;
    const now = Date.now();
    // Câmera lenta: espera a imagem anterior em vez de acumular pedidos.
    if (this._frames.some((f) => !f.ready && now - f.startedAt < LOAD_TIMEOUT_MS)) return;
    const url = this._snapshotUrl();
    if (!url) return;
    this._lastRefresh = now;
    // Só a última imagem pronta fica por baixo da que está carregando.
    const current = this._frames.filter((f) => f.ready).slice(-1);
    this._frames = [...current, { url, startedAt: now, ready: false }];
  }

  private _frameLoaded(url: string, img: HTMLImageElement): void {
    if (this._private) return;
    // 32x18 basta para a luz ambiente e deixa o desfoque leve.
    this._glow ??= document.createElement('canvas');
    drawImage(this._glow, img, 32, 18);
    this._frames = this._frames.map((f) => (f.url === url ? { ...f, ready: true } : f));
  }

  private _frameFailed(url: string): void {
    this._frames = this._frames.filter((f) => f.url !== url);
  }

  private _action(gesture: Gesture): CardAction {
    return this._config?.[`${gesture}_action`] ?? DEFAULT_ACTIONS[gesture];
  }

  private _runAction(gesture: Gesture): void {
    if (!this._config || !this._stateObj) return;
    const action = this._action(gesture);
    if (action.action === 'none') return;
    if (action.action === 'live') {
      this._openLive();
      return;
    }
    const entity = action.entity ?? this._config.entity;
    if (action.action === 'more-info') {
      showMoreInfo(this, entity);
      return;
    }
    // O Home Assistant executa as demais, inclusive `confirmation`.
    fireEvent(this, 'hass-action', {
      config: { entity, [`${gesture}_action`]: action },
      action: gesture,
    });
  }

  private _openLive(): void {
    if (isUnavailable(this._stateObj)) {
      this._openMoreInfo();
      return;
    }
    this._player = this._private ? undefined : this._createPlayer();
    this._still = this._createStill();
    this._closing = false;
    this._open = true;
  }

  /** Abre o vídeo quando a URL traz `#` + `hash`, como ao tocar numa notificação. */
  private readonly _checkHash = (): void => {
    const hash = this._config?.hash;
    if (!hash || !this.hass || this._open) return;
    if (window.location.hash !== `#${hash}`) return;
    // Sem o hash na URL, fechar a janela não a reabre.
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, '', pathname + search);
    this._openLive();
  };

  private _openMoreInfo(): void {
    if (!this._stateObj || !this._config) return;
    showMoreInfo(this, this._config.entity);
  }

  private _createPlayer(): PlayerElement | undefined {
    if (!customElements.get(PLAYER_TAG)) return undefined;
    const { entity, live } = this._config!;
    const player = document.createElement(PLAYER_TAG) as PlayerElement;
    player.setConfig({
      entity,
      mode: live?.mode ?? DEFAULT_MODE,
      muted: live?.muted ?? true,
      ui: true,
      intersection: 0,
      // Transparente até ter vídeo: a última imagem aparece por trás.
      style:
        'ha-card { display: block; border: 0; border-radius: 0; box-shadow: none; background: none; }' +
        ' .player { background: none; }' +
        // A tela cheia fica no cabeçalho da janela; foto já tem botão próprio.
        ' .controls > .fullscreen, .controls > .screenshot, .controls > .pictureinpicture' +
        ' { display: none !important; }',
    });
    player.hass = this.hass;
    return player;
  }

  /** Copia a imagem já carregada, sem pedir outra à câmera. */
  private _createStill(): HTMLCanvasElement | undefined {
    const img = [...this.renderRoot.querySelectorAll<HTMLImageElement>('.snapshot.ready')].at(-1);
    if (!img?.naturalWidth) return undefined;
    const canvas = document.createElement('canvas');
    canvas.className = 'still animated';
    drawImage(canvas, img, img.naturalWidth, img.naturalHeight);
    return canvas;
  }

  /**
   * Transforma o card na janela, ou o contrário. Devolve `undefined` quando
   * não deve animar (movimento reduzido ou card fora da tela).
   */
  private _morph(dialog: HTMLDialogElement, direction: 'open' | 'close'): Animation | undefined {
    if (
      typeof dialog.animate !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }
    const card = this.getBoundingClientRect();
    const stage = dialog.querySelector('.stage')!;
    const onScreen =
      card.width > 0 &&
      card.bottom > 0 &&
      card.right > 0 &&
      card.top < window.innerHeight &&
      card.left < window.innerWidth;
    if (!onScreen) return undefined;

    // Mede a janela no lugar final, sem uma abertura ainda em andamento.
    dialog.getAnimations().forEach((animation) => animation.cancel());
    const tile = this.renderRoot.querySelector('.tile');
    const cardRadius = tile ? Number.parseFloat(getComputedStyle(tile).borderRadius) || 0 : 0;
    const small = morphFrame(
      card,
      dialog.getBoundingClientRect(),
      stage.getBoundingClientRect(),
      cardRadius,
    );
    const full = {
      transformOrigin: small.transformOrigin,
      transform: 'none',
      // Folga negativa para não cortar a sombra da janela.
      clipPath: 'inset(-104px round 26px)',
    };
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
    // Em tela cheia não há card visível para onde voltar.
    const animation = this._fullscreen ? undefined : this._morph(dialog, 'close');
    if (animation) animation.onfinish = () => dialog.close();
    else dialog.close();
  };

  /** Remover o player do documento encerra a conexão com a câmera. */
  private _dropPlayer(): void {
    this._player?.remove();
    this._player = undefined;
    this._still = undefined;
  }

  private _closeLive(): void {
    this._dropPlayer();
    this._open = false;
    this._fullscreen = false;
  }

  private get _fullscreenElement(): Element | null {
    return (this.renderRoot as ShadowRoot).fullscreenElement ?? null;
  }

  private readonly _handleFullscreenChange = (ev: Event): void => {
    this._fullscreen = this._fullscreenElement === ev.currentTarget;
  };

  private _toggleFullscreen(): void {
    const view = this.renderRoot.querySelector<HTMLElement>('.window');
    if (!view) return;
    const warn = (err: unknown) => console.warn('glass-camera: falha na tela cheia', err);
    if (this._fullscreenElement === view) {
      document.exitFullscreen().catch(warn);
    } else if (typeof view.requestFullscreen === 'function') {
      view.requestFullscreen().catch(warn);
    } else {
      // iPhone: só o próprio vídeo pode ir para tela cheia.
      const video = this._player?.shadowRoot?.querySelector('video') as
        | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
        | null
        | undefined;
      try {
        video?.webkitEnterFullscreen?.();
      } catch (err) {
        warn(err);
      }
    }
  }

  private readonly _handleDialogClose = (): void => {
    this._closeLive();
    this._refreshIfStale();
  };

  private _handleDialogClick(ev: Event): void {
    // O conteúdo cobre toda a janela: clique no próprio <dialog> é no fundo.
    if (ev.target === ev.currentTarget) this._requestClose();
  }

  private get _showPtz(): boolean {
    if (this._config?.ptz === false) return false;
    const platform = this.hass?.entities?.[this._config!.entity]?.platform;
    return !platform || platform === 'onvif';
  }

  private _move(direction: Record<string, string>): void {
    if (!this.hass || !this._config) return;
    const { entity, ptz } = this._config;
    const { speed, duration } = { ...DEFAULT_PTZ, ...(isObject(ptz) ? ptz : {}) };
    this.hass
      .callService('onvif', 'ptz', {
        entity_id: entity,
        move_mode: 'ContinuousMove',
        ...direction,
        speed,
        continuous_duration: duration,
      })
      // O próprio Home Assistant já mostra o erro na tela.
      .catch((err: unknown) => console.warn('glass-camera: falha no PTZ', err));
  }

  private _notify(text: string, error = false): void {
    clearTimeout(this._noticeTimer);
    this._notice = { text, error };
    this._noticeTimer = setTimeout(() => (this._notice = undefined), NOTICE_MS);
  }

  private _mediaFile(extension: string): { folder: string; filename: string } {
    const folder = (this._config!.media_path ?? DEFAULT_MEDIA_PATH).replace(/\/+$/, '');
    return { folder, filename: `${folder}/${mediaName(this._config!.entity)}.${extension}` };
  }

  private async _takeSnapshot(): Promise<void> {
    if (!this.hass || !this._config || this._busy) return;
    const { folder, filename } = this._mediaFile('jpg');
    this._busy = true;
    try {
      await this.hass.callService('camera', 'snapshot', {
        entity_id: this._config.entity,
        filename,
      });
      this._notify(`Foto salva em ${folder}`);
    } catch (err) {
      this._notify(`A foto não foi salva: ${errorText(err)}`, true);
    } finally {
      this._busy = false;
    }
  }

  private async _record(): Promise<void> {
    if (!this.hass || !this._config || this._recording) return;
    const { entity, record } = this._config;
    const duration = (isObject(record) && record.duration) || DEFAULT_RECORD_SECONDS;
    const { folder, filename } = this._mediaFile('mp4');
    this._recording = true;
    this._notify(`Gravando ${duration} segundos`);
    try {
      // A ação só responde quando o arquivo está pronto.
      await this.hass.callService('camera', 'record', { entity_id: entity, filename, duration });
      this._notify(`Vídeo salvo em ${folder}`);
    } catch (err) {
      this._notify(`A gravação falhou: ${errorText(err)}`, true);
    } finally {
      this._recording = false;
    }
  }

  private async _togglePrivacy(): Promise<void> {
    const id = this._config?.privacy;
    if (!this.hass || !id) return;
    try {
      await toggleEntity(this.hass, id);
    } catch (err) {
      this._notify(`A privacidade não mudou: ${errorText(err)}`, true);
    }
  }

  private _renderTools() {
    const { snapshot, record, privacy } = this._config!;
    const hidden = this._private;
    const features = Number(this._stateObj?.attributes?.supported_features ?? 0);
    const canRecord = record !== false && (features & FEATURE_STREAM) !== 0;
    const privacyState = privacy ? this.hass?.states?.[privacy] : undefined;
    const recordLabel = this._recording ? 'Gravando' : 'Gravar vídeo';
    const privacyLabel = privacyState
      ? 'Modo privacidade'
      : `Modo privacidade: ${privacy} não encontrado`;
    return html`
      ${snapshot !== false
        ? html`<button
            type="button"
            class="snapshot-button"
            aria-label="Tirar foto"
            title="Tirar foto"
            ?disabled=${hidden || this._busy}
            @click=${this._takeSnapshot}
          >
            <ha-icon icon="mdi:camera"></ha-icon>
          </button>`
        : nothing}
      ${canRecord
        ? html`<button
            type="button"
            class="record-button ${this._recording ? 'recording' : ''}"
            aria-label=${recordLabel}
            title=${recordLabel}
            ?disabled=${hidden || this._recording}
            @click=${this._record}
          >
            <ha-icon icon="mdi:record-circle-outline"></ha-icon>
          </button>`
        : nothing}
      ${privacy
        ? html`<button
            type="button"
            class="privacy-button ${hidden ? 'on' : ''}"
            aria-label=${privacyLabel}
            aria-pressed=${String(hidden)}
            title=${privacyLabel}
            ?disabled=${isUnavailable(privacyState)}
            @click=${this._togglePrivacy}
          >
            <ha-icon icon=${hidden ? 'mdi:eye-off' : 'mdi:eye'}></ha-icon>
          </button>`
        : nothing}
    `;
  }

  private _renderStage() {
    if (this._private) {
      return html`<div class="missing private" role="img" aria-label="Modo privacidade ativado">
        <ha-icon icon="mdi:eye-off"></ha-icon>
      </div>`;
    }
    if (!this._player) {
      return html`<p class="missing" role="alert">
        O vídeo ao vivo precisa da integração WebRTC Camera (AlexxIT/WebRTC), que não foi
        encontrada.
      </p>`;
    }
    return html`${this._still ?? nothing}${this._player}`;
  }

  private _renderLive(name: string) {
    // Os toques não saem da janela, para não trocar de aba em painéis com
    // navegação por gestos.
    const fullscreenLabel = this._fullscreen ? 'Sair da tela cheia' : 'Tela cheia';
    return html`
      <dialog
        tabindex="-1"
        aria-label="${name}: ao vivo"
        @close=${this._handleDialogClose}
        @cancel=${this._requestClose}
        @click=${this._handleDialogClick}
        @touchstart=${stopPropagation}
        @pointerdown=${stopPropagation}
        @mousedown=${stopPropagation}
      >
        <div class="window" @fullscreenchange=${this._handleFullscreenChange}>
        <div class="header">
          <span class="name">${name}</span>
          ${this._renderTools()}
          <button
            type="button"
            class="fullscreen-button"
            aria-label=${fullscreenLabel}
            title=${fullscreenLabel}
            @click=${this._toggleFullscreen}
          >
            <ha-icon icon=${this._fullscreen ? 'mdi:fullscreen-exit' : 'mdi:fullscreen'}></ha-icon>
          </button>
          <button
            type="button"
            class="close"
            aria-label="Fechar"
            @click=${() => this._requestClose()}
          >
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        <div class="body">
          <div class="stage">
            ${this._renderStage()}
            ${this._motion && !this._private
              ? html`<span class="badge">Movimento</span>`
              : nothing}
            <span class="notice ${this._notice?.error ? 'error' : ''}" role="status"
              >${this._notice?.text ?? ''}</span
            >
          </div>
          ${this._showPtz && !this._private
            ? html`<div class="ptz animated" role="group" aria-label="Mover câmera">
                ${PTZ_BUTTONS.map(
                  ({ cls, label, data }) => html`
                    <button
                      type="button"
                      class=${cls}
                      aria-label=${label}
                      @click=${() => this._move(data)}
                    >
                      <ha-icon icon="mdi:chevron-${cls}"></ha-icon>
                    </button>
                  `,
                )}
              </div>`
            : nothing}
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
    const hidden = !unavailable && this._private;
    const motion = !unavailable && !hidden && this._motion;
    let state = formatState(this.hass, stateObj);
    if (hidden) state = 'Privacidade ativada';
    else if (motion) state = 'Movimento detectado';
    // Avisos aparecem sempre; `show_state` só esconde o estado normal.
    const showState =
      unavailable || hidden || motion || (this._config.show_state ?? true);
    const frames = unavailable || hidden ? [] : this._frames;
    const hasImage = frames.some((f) => f.ready);
    const press = this._press;

    const glow = hasImage && this._config.glow !== false ? this._glow : undefined;
    glow?.classList.add('glow', 'animated');

    return html`
      ${glow ?? nothing}
      ${motion ? html`<span class="alert animated"></span>` : nothing}
      <button
        type="button"
        class="glass tile ${hasImage ? 'has-image' : ''} ${unavailable ? 'unavailable' : ''}"
        aria-label=${showState ? `${name}: ${state}` : name}
        aria-haspopup=${this._action('tap').action === 'live' ? 'dialog' : nothing}
        @click=${press.click}
        @pointerdown=${press.pointerdown}
        @pointermove=${press.pointermove}
        @pointerup=${press.pointerup}
        @pointercancel=${press.pointercancel}
        @pointerleave=${press.pointerleave}
        @contextmenu=${press.contextmenu}
      >
        <span class="media animated">
          ${repeat(
            frames,
            (f) => f.url,
            (f) => html`<img
              class="snapshot animated ${f.ready ? 'ready' : ''}"
              src=${f.url}
              alt=""
              draggable="false"
              @load=${(ev: Event) =>
                this._frameLoaded(f.url, ev.currentTarget as HTMLImageElement)}
              @error=${() => this._frameFailed(f.url)}
            />`,
          )}
        </span>
        ${hasImage
          ? html`<span class="frost"></span><span class="shade"></span>`
          : nothing}
        <span class="icon">
          ${hidden
            ? html`<ha-icon icon="mdi:eye-off"></ha-icon>`
            : html`<ha-state-icon .hass=${this.hass} .stateObj=${stateObj}></ha-state-icon>`}
        </span>
        <span class="text">
          <span class="name">${name}</span>
          ${showState ? html`<span class="state secondary">${state}</span>` : nothing}
        </span>
      </button>
      ${this._open ? this._renderLive(name) : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'glass-camera': GlassCamera;
  }
}
