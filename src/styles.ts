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
