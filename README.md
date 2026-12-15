# Comentários da Live – PES

Extensão para Chrome (Manifest V3) da PASCOM da Paróquia Espírito Santo. PES significa Paróquia Espírito Santo. Reúne em um único painel os comentários de transmissões ao vivo do **YouTube** e do **Facebook**.

## Funcionalidades

- Captura comentários do chat ao vivo do YouTube e do Facebook.
- Exibe tudo em um painel único (`dashboard.html`), identificando a origem de cada comentário.
- Evita comentários duplicados, com histórico persistido em `chrome.storage`.
- Permite ativar ou desativar YouTube, Facebook e comentários manuais independentemente.
- Mantém os comentários manuais separados dos comentários importados pelas fontes originais.
- Remove automaticamente os comentários manuais ao fechar o painel.
- Permite alternar entre a exibição completa dos comentários e somente os nomes dos usuários.
- Permite marcar comentários como lidos, excluir e desfazer a exclusão.
- Atualiza a contagem ao excluir comentários permanentemente.
- Permite cadastrar manualmente comentários e intenções, integrados à lista
  principal e ao histórico persistente, com origem Manual ou WhatsApp.
- Permite editar comentários ou excluí-los permanentemente pelo menu do botão direito; edições também atualizam o histórico sem alterar a data original.
- Guarda o conteúdo anterior à primeira edição e permite restaurá-lo pelo menu
  do botão direito.
- Exibe imagens animadas e GIFs das mensagens quando a origem fornece uma URL
  de mídia acessível.
- Mantém um histórico local em `chrome.storage.local`, acessível pelo cabeçalho
  mesmo após fechar o painel ou atualizar a extensão.
- Exibe todos os comentários do histórico em uma única lista cronológica.
- Mostra a data e o horário de cada comentário no histórico.
- Identifica a origem de cada comentário e abre a transmissão ou publicação
  original quando uma URL está disponível.
- Exibe YouTube, Facebook e comentários Manuais na opção **Fontes**, tanto no
  painel principal quanto no histórico.
- Permite exportar todos os comentários do histórico em um arquivo TXT,
  organizado do mais antigo para o mais recente.
- Exibe o histórico em ordem cronológica, preservando a posição de rolagem durante novas chegadas.
- Permite selecionar comentários do histórico para apagá-los permanentemente,
  individualmente ou todos de uma vez, inclusive pelo menu do botão direito.
- Permite pausar o recebimento de comentários.
- Permite ajustar o tamanho da fonte.
- Permite ajustar manualmente a altura do cabeçalho e salva essa preferência
  no navegador deste computador.
- Expande automaticamente os comentários do Facebook, a partir do painel.

## Guia dos botões

### Cabeçalho

| Botão ou controle | Função |
|---|---|
| `Histórico` | Abre o histórico persistente de comentários em uma única lista cronológica. |
| Região inferior do cabeçalho | Passe o mouse sobre a borda inferior do cabeçalho e arraste para cima ou para baixo para ajustar sua altura. A preferência fica salva localmente neste dispositivo. |

### Barra superior

| Botão | Função |
|---|---|
| `YouTube` | Ativa ou desativa a exibição dos comentários recebidos do YouTube. O indicador verde significa conectado e ativo, cinza significa sem aba conectada e vermelho significa conectado, mas desativado. |
| `Facebook` | Ativa ou desativa a exibição dos comentários recebidos do Facebook. O indicador funciona da mesma forma que no botão do YouTube. |
| `Manuais` | Ativa ou desativa a exibição dos comentários criados manualmente ou selecionados com origem WhatsApp. |
| `Nomes` | Alterna entre o conteúdo completo dos cartões e a exibição exclusiva dos nomes dos usuários. |
| `−` | Diminui o tamanho da fonte dos nomes e textos dos comentários, até o limite configurado pela extensão. |
| `+` | Aumenta o tamanho da fonte dos nomes e textos dos comentários, até o limite configurado pela extensão. |
| Botão de comentário (balão com lápis) | Abre o formulário para cadastrar um comentário manual e escolher a origem entre Manual ou WhatsApp. |

### Menu de um comentário

Passe o cursor sobre o comentário ou clique com o botão direito dele para acessar as ações individuais:

| Botão ou ação | Função |
|---|---|
| `×` | Remove o comentário da lista atual. Pode ser desfeito pelo botão `Desfazer exclusão`, quando disponível. |
| `○` / `✓` | Marca o comentário como não lido ou lido. |
| `Editar comentário` | Permite alterar o nome e o texto do comentário. |
| `Restaurar comentário original` | Recupera o conteúdo existente antes da primeira edição manual. |
| `Excluir permanentemente` | Remove o comentário do painel e do histórico persistente. Essa ação não pode ser desfeita e atualiza a contagem. |

O horário exibido no cartão usa o horário informado pela plataforma quando disponível. Para comentários do Facebook, o horário pode ser aproximado. Quando não há horário da plataforma, é usado o horário em que o painel recebeu o comentário.

### Rodapé

| Botão | Função |
|---|---|
| `Fontes` | Abre as fontes enviando comentários no painel ativo. Inclui YouTube, Facebook e a fonte `Comentários Manuais`. |
| `Desfazer exclusão` | Restaura o comentário excluído recentemente da lista principal. |
| `Pausar` | Interrompe o recebimento de novos comentários externos. Ao retomar, o botão passa a mostrar `Continuar`. Comentários manuais não são afetados pela pausa. |

### Histórico

| Botão ou controle | Função |
|---|---|
| `Fontes` | Lista as fontes presentes no histórico: transmissões do YouTube, publicações do Facebook e comentários Manuais/WhatsApp. |
| Exportar comentários | Salva os comentários do histórico em um arquivo TXT em ordem cronológica. |
| Ícone de lixeira | Quando nenhum comentário está selecionado, apaga todo o histórico após confirmação. Quando há seleções, apaga somente os comentários selecionados. |
| Caixa de seleção | Seleciona um comentário individual para exclusão. |
| Menu do botão direito no histórico | Permite selecionar ou desmarcar um comentário para exclusão. |
| Identificação YouTube/Facebook | Link clicável que abre a transmissão ou publicação original, desde que uma URL esteja disponível. |

O histórico não usa abas: todos os comentários permanecem juntos em uma única lista. Cada cartão mostra nome, texto, data, horário e origem. Comentários manuais não reaparecem após fechar e reabrir o painel.

## Estrutura

| Arquivo | Função |
|---|---|
| `manifest.json` | Configuração da extensão (permissões, scripts e service worker) |
| `background.js` | Service worker: comunicação entre abas e painel, controle de duplicados |
| `youtube.js` | Content script que captura os comentários do YouTube |
| `facebook.js` | Content script que captura os comentários do Facebook |
| `dashboard.html` / `dashboard.css` / `dashboard.js` | Painel que exibe os comentários |

## Instalação (modo desenvolvedor)

1. Abra `chrome://extensions`.
2. Ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a pasta do projeto.

## Uso

1. Abra a transmissão ao vivo no YouTube e/ou no Facebook.
2. Clique no ícone da extensão para abrir o painel.
3. Os comentários aparecem no painel conforme chegam.
4. O painel reconhece abas dessas plataformas que já estão abertas e também as
   que forem abertas depois, sem precisar atualizar a página.

## Permissões

- `storage`: guarda o histórico de comentários processados.
- `unlimitedStorage`: permite manter o histórico de comentários sem o limite padrão de armazenamento da extensão.
- `tabs`: comunica-se com as abas das transmissões.
- Acesso a `youtube.com` e `facebook.com`: leitura dos comentários.

## Limites de tamanho

- Não há limite artificial de caracteres para o texto no formulário, na edição,
  no histórico ou na exportação.
- A captura do Facebook não descarta mais mensagens acima de 10.000 caracteres.
- O limite de 6.000 em `background.js` se aplica apenas aos identificadores
  temporários usados para evitar duplicados, não ao tamanho do texto.
- A permissão `unlimitedStorage` remove a cota padrão de armazenamento da
  extensão, mas espaço em disco e a disponibilidade das URLs de mídia continuam
  sendo limites práticos do navegador e das plataformas.

## Observações

- O header do painel exibe a logo da paróquia, carregada de `paroquiaespiritosanto.com.br`. Sem internet, a imagem não aparece.
- Os seletores de captura dependem do HTML do YouTube e do Facebook. Mudanças nessas plataformas podem exigir ajustes em `youtube.js` e `facebook.js`.
