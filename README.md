# Comentários da Live – PES

Extensão para Chrome (Manifest V3) da PASCOM da Paróquia Espírito Santo. PES significa Paróquia Espírito Santo. Reúne em um único painel os comentários de transmissões ao vivo do **YouTube** e do **Facebook**.

## Funcionalidades

- Captura comentários do chat ao vivo do YouTube e do Facebook.
- Exibe tudo em um painel único (`dashboard.html`), identificando a origem de cada comentário.
- Evita comentários duplicados, com histórico persistido em `chrome.storage`.
- Permite ativar ou desativar cada plataforma, com indicador de conexão.
- Permite alternar entre a exibição completa dos comentários e somente os nomes dos usuários.
- Permite marcar comentários como lidos, excluir e desfazer a exclusão.
- Permite cadastrar manualmente comentários e intenções, integrados à lista
  principal e ao histórico persistente, com origem Manual ou WhatsApp.
- Permite editar comentários ou excluí-los permanentemente pelo menu do botão direito; edições também atualizam o histórico sem alterar a data original.
- Guarda o conteúdo anterior à primeira edição e permite restaurá-lo pelo menu
  do botão direito.
- Exibe imagens animadas e GIFs das mensagens quando a origem fornece uma URL
  de mídia acessível.
- Mantém um histórico local em `chrome.storage.local`, acessível pelo cabeçalho
  mesmo após fechar o painel ou atualizar a extensão.
- Exibe a quantidade de comentários do histórico e permite consultar as lives
  das quais eles vieram.
- Permite exportar todos os comentários do histórico em um arquivo TXT,
  organizado do mais antigo para o mais recente.
- Exibe o histórico em ordem cronológica, preservando a posição de rolagem durante novas chegadas.
- Permite selecionar comentários do histórico para apagá-los permanentemente,
  individualmente ou todos de uma vez, inclusive pelo menu do botão direito.
- Permite pausar o recebimento de comentários.
- Permite ajustar o tamanho da fonte.
- Expande automaticamente os comentários do Facebook, a partir do painel.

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
