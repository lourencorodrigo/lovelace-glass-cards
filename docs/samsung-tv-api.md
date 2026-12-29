# API local da Samsung TV (Tizen)

Referência para controlar pela rede a Samsung Mini LED 65" M75H (UN65M75HAGXZD), com foco em uso no Home Assistant.

- **IP da TV:** `192.168.3.75` (reserve esse IP no roteador)
- **Autenticação:** autorização na tela da TV, que gera um token

A Samsung não documenta publicamente esta API de controle remoto. O conteúdo abaixo reflete o comportamento conhecido em TVs Tizen e pode variar com o modelo e o firmware.

## O que já foi testado nesta TV

| Item | Situação |
|---|---|
| Porta 8002 aberta | Confirmado |
| UPnP | Indisponível, segundo o teste do usuário |
| Envio de teclas pelo WebSocket | A confirmar |
| `PowerState` na API REST | A confirmar |
| Abertura de apps | A confirmar |
| Wake-on-LAN | A confirmar |

## Visão geral

| Interface | Endereço | Uso |
|---|---|---|
| REST | `http://192.168.3.75:8001/api/v2/` | Informações, estado e apps |
| WebSocket seguro | `wss://192.168.3.75:8002/api/v2/channels/samsung.remote.control` | Teclas do controle remoto |
| Wake-on-LAN | UDP, porta 9 (broadcast) | Ligar a TV |

## 1. REST (porta 8001)

### Informações e estado

```bash
curl -s -m 3 http://192.168.3.75:8001/api/v2/
```

Exemplo resumido da resposta (valores ilustrativos):

```json
{
  "device": {
    "name": "Samsung TV",
    "modelName": "...",
    "PowerState": "on",
    "TokenAuthSupport": "true",
    "wifiMac": "AA:BB:CC:DD:EE:FF"
  }
}
```

| Campo | Significado |
|---|---|
| `PowerState` | `on` (ligada) ou `standby`. Nem todo modelo informa |
| `TokenAuthSupport` | Indica se a TV usa token |
| `wifiMac` | MAC do Wi-Fi, útil para o Wake-on-LAN |

Interpretação do estado:

| Resultado | Estado provável |
|---|---|
| `on` | Ligada (pode incluir modo Arte ou Ambiente) |
| `standby` | Tela desligada, rede ativa |
| Sem resposta | Desligada, em standby profundo ou fora da rede |

A porta 8002 aberta não prova que a TV está ligada.

### Apps

```bash
# Consultar um app
curl -s http://192.168.3.75:8001/api/v2/applications/APP_ID

# Abrir
curl -s -X POST http://192.168.3.75:8001/api/v2/applications/APP_ID

# Fechar
curl -s -X DELETE http://192.168.3.75:8001/api/v2/applications/APP_ID
```

IDs usados com frequência em TVs Tizen (confirme com a consulta acima):

| App | ID |
|---|---|
| YouTube | `111299001912` |
| Netflix | `3201907018807` |
| Prime Video | `3201910019365` |

## 2. WebSocket (porta 8002)

### Conexão

```
wss://192.168.3.75:8002/api/v2/channels/samsung.remote.control?name=NOME_BASE64&token=TOKEN
```

| Parâmetro | Descrição |
|---|---|
| `name` | Nome do cliente em Base64, exibido na TV. `VGVzdGU=` é "Teste" |
| `token` | Omitido na primeira conexão; enviado nas seguintes |

O certificado é autoassinado, então o cliente precisa aceitá-lo de forma explícita.

```bash
npx wscat -n -c "wss://192.168.3.75:8002/api/v2/channels/samsung.remote.control?name=VGVzdGU="
```

### Autorização

1. Conecte sem token, com a TV ligada.
2. Escolha **Permitir** na TV.
3. Guarde o valor de `data.token` da resposta.
4. Nas próximas conexões, use o mesmo `name` e envie o `token`.

```json
{
  "event": "ms.channel.connect",
  "data": { "token": "SEU_TOKEN" }
}
```

O token dá controle sobre a TV. Não o coloque em repositórios nem no código do frontend.

### Eventos

| Evento | Significado |
|---|---|
| `ms.channel.connect` | Conectado e autorizado |
| `ms.channel.unauthorized` | Acesso negado |
| `ms.channel.timeOut` | O aviso não foi aceito a tempo |

### Enviar uma tecla

```json
{
  "method": "ms.remote.control",
  "params": {
    "Cmd": "Click",
    "DataOfCmd": "KEY_VOLUP",
    "Option": "false",
    "TypeOfRemote": "SendRemoteKey"
  }
}
```

No `wscat`, envie o JSON em uma única linha.

| `Cmd` | Efeito |
|---|---|
| `Click` | Toque simples |
| `Press` | Pressiona e mantém |
| `Release` | Solta a tecla mantida |

### Teclas

| Grupo | Códigos |
|---|---|
| Energia | `KEY_POWER` |
| Volume | `KEY_VOLUP`, `KEY_VOLDOWN`, `KEY_MUTE` |
| Navegação | `KEY_UP`, `KEY_DOWN`, `KEY_LEFT`, `KEY_RIGHT`, `KEY_ENTER`, `KEY_RETURN` |
| Menus | `KEY_HOME`, `KEY_MENU`, `KEY_SOURCE`, `KEY_GUIDE`, `KEY_INFO` |
| Canais | `KEY_CHUP`, `KEY_CHDOWN`, `KEY_0` a `KEY_9` |
| Mídia | `KEY_PLAY`, `KEY_PAUSE`, `KEY_STOP`, `KEY_FF`, `KEY_REWIND` |
| Entrada | `KEY_HDMI` |

Algumas teclas podem ser ignoradas, dependendo do modelo.

## 3. Ligar a TV (Wake-on-LAN)

Em standby profundo, a TV não responde ao WebSocket. Para ligá-la:

1. Ative **Ligar com celular** nas configurações de rede da TV.
2. Envie o pacote para o MAC da interface em uso (cabo e Wi-Fi têm MACs diferentes).

```bash
wakeonlan AA:BB:CC:DD:EE:FF
```

O cabo de rede costuma ser mais confiável que o Wi-Fi.

## 4. Uso no Home Assistant

Um card não deve acessar a TV diretamente:

- o navegador rejeita o certificado autoassinado;
- com o Home Assistant em HTTPS, chamadas à porta 8001 (HTTP) são bloqueadas;
- o token ficaria exposto no frontend;
- o acesso não funcionaria fora da rede local.

O fluxo recomendado é:

```
Card -> Home Assistant -> integração Samsung Smart TV -> TV
```

A integração cuida da conexão, da autorização e do token. O card só lê estados e chama ações.

| Função | Ação |
|---|---|
| Ligar | `media_player.turn_on` |
| Desligar | `media_player.turn_off` |
| Volume | `media_player.volume_up`, `media_player.volume_down` |
| Mudo | `media_player.volume_mute` |
| Entrada | `media_player.select_source` |
| Qualquer tecla | `remote.send_command` |

Exemplo em YAML (ajuste o nome da entidade):

```yaml
action: remote.send_command
target:
  entity_id: remote.samsung_tv
data:
  command: KEY_HOME
```

Exemplo em um card JavaScript:

```js
hass.callService(
  "remote",
  "send_command",
  { command: "KEY_HOME" },
  { entity_id: "remote.samsung_tv" }
);
```

O estado ligada/desligada vem de `hass.states["media_player.samsung_tv"].state`.

## 5. Limitações

- **Volume:** o WebSocket só aumenta, diminui ou silencia. Sem UPnP, não há leitura do nível nem do estado do mudo.
- **Sem confirmação:** a TV não avisa se a tecla teve efeito.
- **`KEY_POWER` alterna o estado:** consulte `PowerState` antes de usar.
- **Rede:** cliente e TV devem estar na mesma sub-rede.
- **App em uso e conteúdo:** não há informação confiável sobre o que está sendo exibido.

## 6. Problemas comuns

| Sintoma | O que verificar |
|---|---|
| Tempo esgotado | IP, sub-rede, isolamento de Wi-Fi, TV em standby |
| `unauthorized` | Gerenciador de Conexão de Dispositivos da TV |
| Pede autorização sempre | Usar o mesmo `name` e enviar o `token` |
| Erro de certificado | Aceitar o certificado autoassinado (`-n` no `wscat`) |
| `curl` sem resultado | Executar fora do prompt `>` do `wscat` |
| Não liga pela rede | **Ligar com celular**, MAC correto, cabo de rede |

## Referências

- [Integração Samsung Smart TV do Home Assistant](https://www.home-assistant.io/integrations/samsungtv/)
- [samsung-tizen-local](https://github.com/molhamalnasr/samsung-tizen-local)
