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

declare global {
  interface Window {
    customCards?: CustomCardEntry[];
  }
}
