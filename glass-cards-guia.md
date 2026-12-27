# Glass Cards: biblioteca de cards para Home Assistant

Guia para criar o projeto com o Claude Code (CLI).

- **Parte 1** é para você: o que preparar e o que pedir.
- **Parte 2** é a especificação que o Claude Code vai seguir.

---

# Parte 1: Passo a passo

## 1. Preparar

Você precisa do Node.js (versão LTS atual) e do Claude Code instalados. Confira:

```bash
node --version
claude --version
```

Crie a pasta e coloque este arquivo dentro dela:

```bash
mkdir glass-cards
cd glass-cards
mv ~/Downloads/glass-cards-guia.md .
git init
claude
```

O `git init` é só local, para você poder desfazer mudanças. Não precisa de GitHub.

## 2. Preencher as entidades

Troque os exemplos pelas suas entidades. Elas estão em Ferramentas de desenvolvedor → Estados.

| Uso | Entidade |
|---|---|
| Luz para teste | `light.TROCAR` |
| Ventilador | `fan.TROCAR` |
| Nível da caixa d'água (%) | `sensor.TROCAR` |
| Volume da caixa d'água | `sensor.TROCAR` |
| Bomba | `switch.TROCAR` |
| Clima | `weather.TROCAR` |
| Pessoa | `person.TROCAR` |

## 3. Pedir em etapas

Envie um pedido por vez e teste no Home Assistant antes de passar ao próximo.

**Pedido 1: base e primeiro card**

```
Leia o glass-cards-guia.md. Siga a Parte 2 e faça somente a Etapa 1:
a estrutura do projeto e o card glass-tile. Rode o build e os testes.
No final, diga qual arquivo devo copiar para o Home Assistant.
```

**Pedido 2: caixa d'água**

```
Faça a Etapa 2 do glass-cards-guia.md: o card glass-tank.
Reaproveite os estilos e utilitários existentes. Rode o build e os testes.
```

**Pedido 3: cabeçalho**

```
Faça a Etapa 3 do glass-cards-guia.md: o card glass-header.
Rode o build e os testes.
```

**Quando algo der errado**

```
O card <nome> não funciona no Home Assistant.
Configuração YAML: <cole aqui>
Erro no console do navegador: <cole aqui>
Encontre a causa antes de alterar o código.
```

## 4. Testar no Home Assistant

1. Copie `dist/glass-cards.js` para `<config>/www/`. Se a pasta `www` acabou de ser criada, reinicie o Home Assistant.
2. Em Configurações → Painéis → menu ⋮ → Recursos, adicione `/local/glass-cards.js?v=1` como **módulo JavaScript**. Se "Recursos" não aparecer, ative o modo avançado no seu perfil.
3. Recarregue a página e adicione o card no painel de testes.
4. A cada nova versão, copie o arquivo de novo e aumente o número: `?v=2`, `?v=3`...

## 5. Publicar no HACS (opcional, só no final)

```
Faça a Etapa 4 do glass-cards-guia.md: prepare o repositório para o HACS.
Não publique nem faça push sem me perguntar.
```

---

# Parte 2: Especificação para o Claude Code

## Objetivo

Criar uma biblioteca de cards personalizados para o Home Assistant, com visual de vidro fosco, compilada em um único arquivo: `dist/glass-cards.js`.

## Regras gerais

- Faça somente a etapa pedida.
- Use TypeScript, Lit e Vite. Não adicione outras dependências de produção.
- Declare as propriedades do Lit com `static properties` e `declare`, sem decorators.
- Inclua o Lit no bundle. O arquivo final não pode depender de CDN.
- Textos da interface em português do Brasil.
- Não invente entidades: use as da tabela da Parte 1. Se ainda estiverem como `TROCAR`, use nomes de exemplo só na documentação e avise.
- Não peça nem grave tokens ou senhas do Home Assistant no projeto.
- Não faça push nem publique sem autorização.
- Em caso de dúvida sobre a API, consulte: https://developers.home-assistant.io/docs/frontend/custom-ui/custom-card/

## Estrutura

```
glass-cards/
├── src/
│   ├── index.ts
│   ├── styles.ts
│   ├── types.ts
│   ├── utils.ts
│   └── cards/
│       ├── glass-tile.ts
│       ├── glass-tank.ts
│       └── glass-header.ts
├── test/
├── dist/glass-cards.js
├── package.json
├── tsconfig.json
├── vite.config.js
└── README.md
```

Crie cada card apenas na sua etapa.

- `styles.ts`: estilos compartilhados.
- `types.ts`: tipos do Home Assistant usados pelos cards e a configuração de cada card.
- `utils.ts`: funções comuns (estado indisponível, ações, registro do card).
- `index.ts`: importa os cards e os registra em `window.customCards`.

Scripts do `package.json`: `build` (checa os tipos e compila), `dev` (build com `--watch`), `typecheck` e `test`.

## Requisitos de todos os cards

- `setConfig(config)`: valida a configuração e lança um erro claro se faltar algo obrigatório.
- Propriedade `hass`: atualiza o card quando o estado muda.
- `getCardSize()`: tamanho no layout masonry.
- `getGridOptions()`: tamanho no layout de seções (grade de 12 colunas).
- `static getStubConfig()`: configuração inicial no seletor de cards.
- `static getConfigForm()`: editor visual nativo.
- Registro em `window.customCards` com `type`, `name`, `description` e `preview: true`.
- Proteção contra registro duplicado: verificar `customElements.get()` antes de `define()`.
- Estados `unavailable` e `unknown`: card esmaecido, com o texto "Indisponível" ou "Desconhecido", sem quebrar.
- Entidade inexistente: mensagem com o nome da entidade.
- Estados formatados com `hass.formatEntityState()`.
- Elementos clicáveis usam `<button>`, com foco visível e uso por teclado.
- Funcionar em tema claro e escuro, no celular e no desktop.
- Respeitar `prefers-reduced-motion` nas animações.

## Visual

Fundo translúcido, desfoque, borda clara fina e cantos arredondados. Tudo ajustável por variáveis CSS:

| Variável | Padrão |
|---|---|
| `--glass-bg` | `rgba(255, 255, 255, 0.55)` |
| `--glass-blur` | `16px` |
| `--glass-border` | `rgba(255, 255, 255, 0.4)` |
| `--glass-radius` | `16px` |

Texto e ícones usam as variáveis do tema do Home Assistant, como `--primary-text-color`. No tema escuro, use um fundo translúcido escuro como padrão, para manter o contraste.

## Etapa 1: base e `glass-tile`

Botão com ícone, nome e estado.

```yaml
type: custom:glass-tile
entity: light.exemplo   # obrigatório
name: Sala de TV        # opcional
icon: mdi:lightbulb     # opcional
```

- Toque em `light`, `switch`, `fan` ou `input_boolean`: alterna com `homeassistant.toggle`.
- Toque em outros domínios: abre os detalhes com o evento `hass-more-info`.
- Toque longo: sempre abre os detalhes, sem também alternar a entidade.
- Ligado: ícone colorido. Desligado: ícone neutro.
- Indisponível: o toque abre os detalhes, sem chamar serviço.

## Etapa 2: `glass-tank`

Reservatório com nível de água.

```yaml
type: custom:glass-tank
entity: sensor.exemplo_nivel     # obrigatório, de 0 a 100
name: Caixa d'água               # opcional
volume: sensor.exemplo_volume    # opcional
pump: switch.exemplo_bomba       # opcional
low: 25                          # opcional, limite de nível baixo
```

- Desenho do reservatório preenchido conforme a porcentagem, limitado entre 0 e 100.
- Abaixo de `low`: cor de alerta e o texto "Nível baixo", para não depender só da cor.
- Volume com a unidade do próprio sensor.
- Bomba: mostrar o estado. Pedir confirmação antes de ligar ou desligar.
- Nível indisponível: não mostrar 0%, e sim "Indisponível".

## Etapa 3: `glass-header`

Saudação, data e clima.

```yaml
type: custom:glass-header
person: person.exemplo       # opcional
weather: weather.exemplo     # opcional
image: /local/casa.png       # opcional
sensors:                     # opcional, sobre a imagem
  - entity: sensor.exemplo
    x: 20                    # posição horizontal em %
    y: 30                    # posição vertical em %
```

- "Bom dia" das 5h às 11h59, "Boa tarde" das 12h às 17h59 e "Boa noite" no restante.
- Nome e foto vindos de `person`. Sem `person`, usar o nome do usuário conectado.
- Data em português, no fuso configurado no Home Assistant.
- Atualizar a saudação com o passar do tempo e limpar o timer em `disconnectedCallback`.

## Etapa 4: HACS

- Nome do repositório igual ao do arquivo: `glass-cards` e `glass-cards.js`.
- Manter `dist/glass-cards.js` no repositório.
- Criar `hacs.json` com `{ "name": "Glass Cards" }`.
- README com instalação, opções de cada card e exemplos YAML.
- Explicar como instalar pelo HACS como repositório personalizado do tipo **Dashboard**.
- Preparar a versão `0.1.0`, sem publicar.

## Critérios de conclusão de cada etapa

- [ ] `npm run build` termina sem erros, inclusive de tipos, e gera um único `.js` em `dist/`.
- [ ] `npm test` passa e cobre: configuração inválida, estado normal, indisponível, entidade inexistente e ações de toque.
- [ ] O README traz as opções e um exemplo YAML do card novo.
- [ ] O resumo final diz o que foi feito, o que copiar para o Home Assistant e o que não pôde ser testado sem ele.
