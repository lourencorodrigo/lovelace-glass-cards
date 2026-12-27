import { css } from 'lit';

/**
 * Estilos compartilhados por todos os cards.
 *
 * As variáveis públicas (--glass-bg, --glass-blur, --glass-border e
 * --glass-radius) podem ser definidas no tema ou via card-mod. Quando não
 * são definidas, o padrão muda conforme o tema (claro ou escuro): o atributo
 * `dark` é aplicado ao elemento a partir de `hass.themes.darkMode`.
 */
export const glassStyles = css`
  :host {
    display: block;
    height: 100%;
    --_glass-bg: var(--glass-bg, rgba(255, 255, 255, 0.55));
    --_glass-blur: var(--glass-blur, 16px);
    --_glass-border: var(--glass-border, rgba(255, 255, 255, 0.4));
    --_glass-radius: var(--glass-radius, 16px);
  }

  :host([dark]) {
    --_glass-bg: var(--glass-bg, rgba(24, 26, 32, 0.55));
    --_glass-border: var(--glass-border, rgba(255, 255, 255, 0.14));
  }

  .glass {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    margin: 0;
    font: inherit;
    text-align: start;
    color: var(--primary-text-color, #212121);
    background: var(--_glass-bg);
    -webkit-backdrop-filter: blur(var(--_glass-blur));
    backdrop-filter: blur(var(--_glass-blur));
    border: 1px solid var(--_glass-border);
    border-radius: var(--_glass-radius);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }

  button.glass {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    transition:
      transform 120ms ease,
      box-shadow 120ms ease,
      background-color 200ms ease;
  }

  button.glass:hover {
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.14);
  }

  button.glass:active {
    transform: scale(0.98);
  }

  button.glass:focus-visible {
    outline: 2px solid var(--primary-color, #03a9f4);
    outline-offset: 2px;
  }

  .unavailable {
    opacity: 0.55;
  }

  .secondary {
    color: var(--secondary-text-color, #727272);
  }

  .warning {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    color: var(--error-color, #db4437);
    overflow-wrap: anywhere;
  }

  @media (prefers-reduced-motion: reduce) {
    button.glass,
    .animated {
      transition: none !important;
      animation: none !important;
    }

    button.glass:active {
      transform: none;
    }
  }
`;

/**
 * Bloco no estilo iOS, comum aos cards do tamanho do glass-tile: tamanho,
 * vidro, reflexo, hover/pressionar e os textos de nome e estado.
 */
export const tileStyles = css`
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
  }

  /* Pressionar: afunda rápido e volta devagar, com a curva do repouso. */
  button.glass.tile:active {
    transform: scale(0.97);
    box-shadow:
      var(--_tile-shadow),
      0 4px 16px rgba(0, 0, 0, 0.1);
    transition-duration: 140ms, 140ms, 400ms, 400ms;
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
    button.glass.tile:active {
      transform: none;
    }

    .tile::before {
      transition: none;
    }
  }
`;
