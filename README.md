# Glass Cards

Cards com visual de vidro fosco para o Home Assistant, em um único arquivo: `dist/glass-cards.js`.

Cards disponíveis:

- [`glass-tile`](#glass-tile): botão com ícone, nome e estado.

## Instalação

1. Copie `dist/glass-cards.js` para a pasta `<config>/www/` do Home Assistant. Se a pasta `www` acabou de ser criada, reinicie o Home Assistant.
2. Em Configurações → Painéis → menu ⋮ → Recursos, adicione `/local/glass-cards.js?v=1` como **módulo JavaScript**. Se "Recursos" não aparecer, ative o modo avançado no seu perfil.
3. Recarregue a página e adicione o card ao painel.
4. A cada nova versão, copie o arquivo de novo e aumente o número: `?v=2`, `?v=3`...

## glass-tile

Botão com ícone, nome e estado da entidade.

```yaml
type: custom:glass-tile
entity: light.exemplo
name: Sala de TV
icon: mdi:lightbulb
```

`light.exemplo` é um nome de exemplo: troque pela sua entidade.

| Opção | Obrigatória | Descrição |
|---|---|---|
| `entity` | sim | Entidade a mostrar, no formato `dominio.nome`. |
| `name` | não | Nome exibido. Padrão: o nome da entidade. |
| `icon` | não | Ícone, como `mdi:lightbulb`. Padrão: o ícone da entidade. |
| `svg` | não | URL de um arquivo SVG mostrado no lugar do ícone, como `/local/icones/ventilador.svg`. Pode ser animado. |
| `svg_active` | não | URL de um SVG mostrado só com a entidade ligada. Padrão: o mesmo de `svg`. |

Para usar um SVG animado, salve o arquivo em `config/www/` e aponte para ele com `/local/...`. As animações precisam estar no próprio arquivo (CSS ou SMIL); scripts dentro do SVG não rodam. Para animar só quando ligado, use um SVG parado em `svg` e o animado em `svg_active`:

```yaml
type: custom:glass-tile
entity: fan.exemplo
svg: /local/icones/ventilador.svg
svg_active: /local/icones/ventilador-girando.svg
```

O SVG mantém as próprias cores: ele não recebe a cor de ligado/desligado do card.

Comportamento:

- **Toque** em `light`, `switch`, `fan` ou `input_boolean`: liga ou desliga.
- **Toque** em outros domínios: abre os detalhes da entidade.
- **Toque longo** (ou botão direito do mouse): sempre abre os detalhes, sem alternar.
- **Ligado**: ícone colorido. **Desligado**: ícone neutro.
- **Indisponível ou desconhecido**: card esmaecido, com o texto "Indisponível" ou "Desconhecido". O toque abre os detalhes.
- **Entidade inexistente**: o card mostra uma mensagem com o nome da entidade.

O card também pode ser configurado pelo editor visual do painel.

## Aparência

O visual é ajustável por variáveis CSS, no tema ou com card-mod:

| Variável | Padrão (tema claro) | Padrão (tema escuro) |
|---|---|---|
| `--glass-bg` | `rgba(255, 255, 255, 0.55)` | `rgba(24, 26, 32, 0.55)` |
| `--glass-blur` | `16px` | `16px` |
| `--glass-border` | `rgba(255, 255, 255, 0.4)` | `rgba(255, 255, 255, 0.14)` |
| `--glass-radius` | `16px` | `16px` |
| `--glass-active-color` | cor de estado ativo do tema | cor de estado ativo do tema |

Exemplo em um tema:

```yaml
meu_tema:
  glass-bg: "rgba(255, 255, 255, 0.3)"
  glass-blur: "24px"
```

Texto e ícones seguem as cores do tema do Home Assistant.

## Desenvolvimento

Escrito em TypeScript com Lit. Requer Node.js LTS.

```bash
npm install
npm run build      # checa os tipos e gera dist/glass-cards.js
npm run dev        # recompila a cada alteração (sem checar os tipos)
npm run typecheck  # só checa os tipos
npm test           # roda os testes
```
