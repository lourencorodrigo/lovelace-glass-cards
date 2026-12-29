/**
 * Tipos mínimos do Home Assistant usados pelos cards.
 * Não há pacote oficial de tipos; aqui fica só o que o projeto usa.
 */

export interface HassEntityAttributes {
  friendly_name?: string;
  unit_of_measurement?: string;
  icon?: string;
  [key: string]: unknown;
}

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: HassEntityAttributes;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  themes?: { darkMode?: boolean };
  /** Registro de entidades; `platform` é a integração de origem. */
  entities?: Record<string, { platform?: string; device_id?: string } | undefined>;
  locale?: unknown;
  callService(
    domain: string,
    service: string,
    data?: Record<string, unknown>,
  ): Promise<unknown>;
  /** Existe nas versões atuais do Home Assistant; ausente nas antigas. */
  formatEntityState?(stateObj: HassEntity, state?: string): string;
}

/** Tamanho do card no layout de seções. */
export interface GridOptions {
  columns?: number | 'full';
  rows?: number | 'auto';
  min_columns?: number;
  max_columns?: number;
  min_rows?: number;
  max_rows?: number;
}

export interface ConfigFormField {
  name: string;
  required?: boolean;
  selector: Record<string, unknown>;
  context?: Record<string, string>;
}

/** Descrição do editor visual nativo, devolvida por `getConfigForm()`. */
export interface ConfigForm {
  schema: ConfigFormField[];
  computeLabel?: (field: ConfigFormField) => string | undefined;
}

/** Entrada do seletor de cards em `window.customCards`. */
export interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
}

export interface GlassTileConfig {
  type?: string;
  entity: string;
  name?: string;
  icon?: string;
  /** URL de um SVG (pode ser animado) mostrado no lugar do ícone. */
  svg?: string;
  /** URL de um SVG mostrado só com a entidade ligada. Padrão: `svg`. */
  svg_active?: string;
  /** Mostra o slider de luminosidade em luzes que aceitam brilho. */
  slider?: boolean;
  /** `card`: a luz preenche o card (padrão). `capsule`: barra arredondada. */
  slider_style?: 'card' | 'capsule';
}

export interface GlassWaterTankConfig {
  type?: string;
  /** Sensor com o volume de água, em litros. */
  entity: string;
  name?: string;
  /** Capacidade da caixa em litros; o nível é volume / capacidade. */
  capacity?: number;
  /** Sensor com o nível em % (0 a 100). Tem prioridade sobre `capacity`. */
  percent_entity?: string;
}

/**
 * Ação no formato padrão do Home Assistant (navigate, toggle, perform-action,
 * url, more-info, none...), mais `live`, que abre o vídeo ao vivo.
 */
export interface CardAction {
  action: string;
  /** Entidade alvo de `toggle` e `more-info`. */
  entity?: string;
  [key: string]: unknown;
}

export interface GlassCameraConfig {
  type?: string;
  /** Entidade do domínio `camera`. */
  entity: string;
  name?: string;
  /** Mostra o estado abaixo do nome. Padrão: `true`. */
  show_state?: boolean;
  live?: {
    /** Modos tentados pelo player, separados por vírgula. */
    mode?: string;
    /** Começa sem som. Padrão: `true`. */
    muted?: boolean;
  };
  /** Setas de movimento (ONVIF); `false` esconde. */
  ptz?: boolean | { speed?: number; duration?: number };
  /**
   * Sensores de movimento. Padrão: os do mesmo dispositivo da câmera;
   * `false` desliga o aviso.
   */
  motion?: false | string | string[];
  /** Interruptor do modo privacidade; sem ele, o botão não aparece. */
  privacy?: string;
  /** Botão de foto. Padrão: `true`. */
  snapshot?: boolean;
  /** Botão de gravação. Padrão: 30 segundos. */
  record?: boolean | { duration?: number };
  /** Pasta do Home Assistant para fotos e gravações. Padrão: `/media/cameras`. */
  media_path?: string;
  /** Luz ambiente com as cores da imagem em volta do card. Padrão: `true`. */
  glow?: boolean;
  /** Abre o vídeo quando a URL termina com `#` + este texto. */
  hash?: string;
  /** Padrão: `live`. */
  tap_action?: CardAction;
  /** Padrão: `more-info`. */
  hold_action?: CardAction;
}

export interface GlassTvApp {
  name: string;
  /** ID do app na TV, como `3201907018807` (Netflix). */
  id: string | number;
  icon?: string;
  /** URL de uma imagem (logo) mostrada no lugar do ícone. */
  image?: string;
  /** Cor do ícone, em CSS. */
  color?: string;
}

export interface GlassTvConfig {
  type?: string;
  /** Entidade `media_player` da TV. */
  entity: string;
  /** Entidade `remote` que envia as teclas. Padrão: `remote.` + nome da TV. */
  remote?: string;
  name?: string;
  icon?: string;
  /** MAC da TV: liga pela rede com `wake_on_lan.send_magic_packet`. */
  mac?: string;
  /** Atalhos de apps no controle. `false` esconde. */
  apps?: false | GlassTvApp[];
}

declare global {
  interface Window {
    customCards?: CustomCardEntry[];
  }
}
