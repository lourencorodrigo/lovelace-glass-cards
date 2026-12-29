# Glass Cards

Cards com visual de vidro fosco para o Home Assistant, em um único arquivo: `dist/glass-cards.js`.

Cards disponíveis:

- [`glass-tile`](#glass-tile): botão com ícone, nome e estado.
- [`glass-water-tank`](#glass-water-tank): caixa d'água com nível animado, nome e volume em litros.
- [`glass-camera`](#glass-camera): imagem da câmera atualizada a cada 10 s, com vídeo ao vivo ao tocar.
- [`glass-tv`](#glass-tv): TV Samsung, com um controle remoto ao tocar.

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
| `slider` | não | `true` mostra um slider de luminosidade em luzes que aceitam brilho. Padrão: `false`. |
| `slider_style` | não | Estilo do slider: `card` (a luz preenche o card) ou `capsule` (barra arredondada). Padrão: `card`. |

Para usar um SVG animado, salve o arquivo em `config/www/` e aponte para ele com `/local/...`. As animações precisam estar no próprio arquivo (CSS ou SMIL); scripts dentro do SVG não rodam. Para animar só quando ligado, use um SVG parado em `svg` e o animado em `svg_active`:

```yaml
type: custom:glass-tile
entity: fan.exemplo
svg: /local/icones/ventilador.svg
svg_active: /local/icones/ventilador-girando.svg
```

Para ajustar a luminosidade no próprio card, ative o slider:

```yaml
type: custom:glass-tile
entity: light.exemplo
slider: true
slider_style: card # ou capsule
```

- **`card`**: arraste para os lados em qualquer ponto do card; o ajuste parte do brilho atual. Tocar continua ligando e desligando, e o toque longo abre os detalhes. Ocupa 2 linhas no layout de seções.
- **`capsule`**: arraste ou toque na barra para escolher o brilho. Ocupa 3 linhas.

Nos dois, o valor é enviado ao soltar, e 0% desliga a luz. No teclado, use as setas, Page Up/Down, Home e End. Em entidades sem ajuste de brilho, a opção não mostra nada.

O slider usa a cor atual da lâmpada, ou âmbar se ela não informar uma. Para fixar outra cor, defina `--glass-active-color`.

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

## glass-camera

Câmera do mesmo tamanho do `glass-tile`, com a imagem ao fundo. O toque abre o vídeo ao vivo.

**Requisito:** a integração [WebRTC Camera](https://github.com/AlexxIT/WebRTC) instalada, que fornece o player. Sem ela, a imagem de fundo funciona, mas o vídeo ao vivo não.

```yaml
type: custom:glass-camera
entity: camera.exemplo
name: Câmera Porteira
show_state: true
live:
  mode: mse,hls,mjpeg
  muted: true
ptz:
  speed: 0.5
  duration: 0.5
```

| Opção | Obrigatória | Descrição |
|---|---|---|
| `entity` | sim | Entidade do domínio `camera`. |
| `name` | não | Nome exibido. Padrão: o nome da entidade. |
| `show_state` | não | Mostra o estado abaixo do nome. Padrão: `true`. |
| `live.mode` | não | Modos de vídeo permitidos: `webrtc`, `webrtc/tcp`, `mse`, `hls`, `mp4` e `mjpeg`, separados por vírgula. Padrão: `mse,hls,mjpeg`. O `webrtc` tem menos atraso, mas fica de fora do padrão porque congela o vídeo quando conecta sem conseguir entregar imagem. |
| `live.muted` | não | Começa sem som. Padrão: `true`. |
| `ptz` | não | `false` esconde as setas. Padrão: setas visíveis em câmeras da integração ONVIF. |
| `ptz.speed` | não | Velocidade do movimento, de 0 a 1. Padrão: `0.5`. |
| `ptz.duration` | não | Duração de cada movimento em segundos, de 0 a 1. Padrão: `0.5`. |
| `motion` | não | Sensor ou lista de sensores de movimento. Padrão: os do mesmo dispositivo da câmera. `false` desliga o aviso. |
| `privacy` | não | Interruptor do modo privacidade, como `switch.exemplo_privacy`. Sem ele, o botão não aparece. |
| `snapshot` | não | Botão de foto na janela do vídeo. Padrão: `true`. |
| `record` | não | Botão de gravação. `false` esconde. Padrão: 30 segundos. |
| `record.duration` | não | Duração da gravação em segundos, de 1 a 3600. |
| `media_path` | não | Pasta do Home Assistant para fotos e gravações. Padrão: `/media/cameras`. |
| `glow` | não | Luz ambiente: as cores da imagem em volta do card. `false` desliga. Padrão: `true`. |
| `hash` | não | Abre o vídeo sozinho quando a URL termina com `#` + este texto. Com `hash: camera-porteira`, uma notificação que abre `/meu-painel/home#camera-porteira` já mostra a câmera. |
| `tap_action` | não | Ação do toque. Padrão: `action: live` (vídeo ao vivo). |
| `hold_action` | não | Ação do toque longo. Padrão: `action: more-info`. |

As ações seguem o [formato do Home Assistant](https://www.home-assistant.io/dashboards/actions/): `navigate`, `perform-action`, `url`, `more-info`, `none`, além de `toggle` (com a entidade alvo em `entity`) e `live`, próprio deste card. Exemplo: o toque aciona um switch, com confirmação, e o toque longo abre o vídeo.

```yaml
type: custom:glass-camera
entity: camera.exemplo
tap_action:
  action: toggle
  entity: switch.exemplo
  confirmation:
    text: Acionar o portão?
hold_action:
  action: live
```

Para ir a outra página:

```yaml
tap_action:
  action: navigate
  navigation_path: /meu-painel/cameras
```

Comportamento:

- **Toque**: abre o vídeo ao vivo em uma janela, ou executa `tap_action`. O card cresce até virar a janela; enquanto o vídeo conecta, aparece a última imagem, escurecendo e clareando. Feche no ✕, com Esc ou tocando fora dela.
- **Toque longo**: abre os detalhes da entidade, ou executa `hold_action`.
- **Movimento**: um halo pulsa em volta do card, o texto muda para "Movimento detectado" e a imagem é atualizada na hora. A cor vem de `--glass-motion-color` (padrão `#ffb020`).
- **Foto e gravação**: os arquivos ficam em `media_path` e aparecem em Mídia. A pasta precisa estar entre as permitidas pelo Home Assistant (`/media` já costuma estar). Gravar exige uma câmera com suporte a stream.
- **Privacidade**: com o interruptor ligado, o card esconde a imagem, para de buscar novas e encerra o vídeo. Quem corta a imagem de fato é a câmera, pelo interruptor escolhido.
- **Setas**: cada toque move a câmera uma vez, com a ação `onvif.ptz`.
- A imagem só é atualizada com o card visível na tela e o vídeo fechado. Se uma atualização falhar, a imagem anterior continua.
- **Câmera indisponível**: card esmaecido e sem imagem. A ação `live` abre os detalhes; as outras continuam funcionando.

No editor visual ficam `entity`, `name` e `show_state`; as demais opções são editadas em YAML.

Funciona com qualquer entidade `camera`, de qualquer integração. As setas são exclusivas de câmeras ONVIF.

## glass-tv

TV Samsung do mesmo tamanho do `glass-tile`. O toque abre um controle remoto com energia, apps, volume, canais, touchpad e teclado numérico.

**Requisito:** a integração [Samsung Smart TV](https://www.home-assistant.io/integrations/samsungtv/) configurada. É ela que fala com a TV e guarda o token; o card só chama ações do Home Assistant. Os detalhes da API estão em [docs/samsung-tv-api.md](docs/samsung-tv-api.md).

```yaml
type: custom:glass-tv
entity: media_player.samsung_tv
```

`media_player.samsung_tv` é um nome de exemplo: troque pela sua entidade.

| Opção | Obrigatória | Descrição |
|---|---|---|
| `entity` | sim | Entidade `media_player` da TV. |
| `remote` | não | Entidade `remote` que envia as teclas. Padrão: `remote.` + o nome da TV (`remote.samsung_tv` no exemplo). |
| `name` | não | Nome exibido. Padrão: o nome da entidade. |
| `icon` | não | Ícone do card, como `mdi:television`. Padrão: uma TV desenhada, com a tela que acende. |
| `mac` | não | MAC da TV, como `AA:BB:CC:DD:EE:FF`. Com ele, o botão de energia liga a TV pela rede (Wake-on-LAN). |
| `apps` | não | Lista de atalhos de apps. `false` esconde. Padrão: Netflix, Prime Video e YouTube. |

Cada app tem `name` e `id` (o ID do app na TV) e, se quiser, `icon`, `color` ou `image` (URL de um logo, como `/local/logos/globoplay.png`). Sem ícone nem imagem, o botão mostra o nome.

```yaml
type: custom:glass-tv
entity: media_player.samsung_tv
apps:
  - name: Netflix
    id: "3201907018807"
    icon: mdi:netflix
    color: "#e50914"
  - name: YouTube
    id: "111299001912"
    image: /local/logos/youtube.png
```

Comportamento:

- **Ligada**: a tela do ícone acende, uma luz colorida se move devagar pelo vidro e um ponto verde pulsa no canto. O estado mostra também o app ou a entrada em uso, quando a integração informa. As cores vêm de `--glass-tv-color`, `--glass-tv-color-2` e `--glass-tv-color-3` (padrão: azul, violeta e rosa).
- **Desligada**: vidro neutro e ícone só no contorno.
- **Toque**: abre o controle. Feche no ✕, com Esc ou tocando fora dele.
- **Toque longo**: abre os detalhes da entidade.
- **Energia**: desliga com `media_player.turn_off`. Para ligar, usa `media_player.turn_on` quando a entidade aceita essa ação. Se o Home Assistant responder que a entidade "não suporta a ação media_player.turn_on", informe `mac`: o card passa a ligar a TV com `wake_on_lan.send_magic_packet`. Isso exige a integração [Wake on LAN](https://www.home-assistant.io/integrations/wake_on_lan/) (`wake_on_lan:` no `configuration.yaml`) e a opção **Ligar com celular** ativada na TV. Sem `mac`, o card tenta a tecla `KEY_POWER`, que só funciona com a TV em espera e ainda na rede.
- **Apps**: abrem com `media_player.play_media`, usando o ID do app.
- **Volume, canais e demais teclas**: saem por `remote.send_command` (`KEY_VOLUP`, `KEY_CHUP`, `KEY_HOME`...). Segurar o volume repete a tecla.
- **Touchpad**: deslize para mover (um deslize longo anda várias posições) e toque para confirmar. O botão à esquerda troca o touchpad por botões de direção; o `123` abre o teclado numérico. Embaixo ficam Voltar, Início, Menu e Entrada.
- **Erros**: se uma ação falha ou a entidade `remote` não existe, o aviso aparece no topo do controle.
- A TV não confirma se a tecla teve efeito, e o card não mostra o nível do volume.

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
