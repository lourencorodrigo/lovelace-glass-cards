# Glass Cards

Cards com visual de vidro fosco para o Home Assistant, em um único arquivo: `dist/glass-cards.js`.

Cards disponíveis:

- [`glass-tile`](#glass-tile): botão com ícone, nome e estado.
- [`glass-water-tank`](#glass-water-tank): caixa d'água com nível animado, nome e volume em litros.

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

## glass-water-tank

Caixa d'água do mesmo tamanho do `glass-tile`: a água sobe e desce, com ondas, conforme o nível. Mostra o nível em %, o nome e o volume em litros.

```yaml
type: custom:glass-water-tank
entity: sensor.caixa_dagua_volume
name: Caixa d'água
capacity: 1000
```

Se você já tem um sensor com o nível em %, use-o no lugar da capacidade:

```yaml
type: custom:glass-water-tank
entity: sensor.caixa_dagua_volume
percent_entity: sensor.caixa_dagua_nivel
```

| Opção | Obrigatória | Descrição |
|---|---|---|
| `entity` | sim | Sensor com o volume de água, em litros. |
| `name` | não | Nome exibido. Padrão: o nome da entidade. |
| `capacity` | uma das duas | Capacidade da caixa em litros. O nível é `volume / capacity`. |
| `percent_entity` | uma das duas | Sensor com o nível em % (0 a 100). Tem prioridade sobre `capacity`. |

Comportamento:

- **Toque** ou **toque longo**: abre os detalhes do sensor de volume.
- O nível é limitado entre 0 e 100%. Sem valor numérico (sensor indisponível), a água some e o card fica esmaecido.
- A cor da água vem de `--glass-water-color` (padrão `#2f9bff`).

## Aparência

O visual é ajustável por variáveis CSS, no tema ou com card-mod:

| Variável | Padrão (tema claro) | Padrão (tema escuro) |
|---|---|---|
| `--glass-bg` | `rgba(255, 255, 255, 0.55)` | `rgba(24, 26, 32, 0.55)` |
| `--glass-blur` | `16px` | `16px` |
| `--glass-border` | `rgba(255, 255, 255, 0.4)` | `rgba(255, 255, 255, 0.14)` |
| `--glass-radius` | `16px` | `16px` |
| `--glass-active-color` | cor de estado ativo do tema | cor de estado ativo do tema |
| `--glass-water-color` | `#2f9bff` | `#2f9bff` |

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
