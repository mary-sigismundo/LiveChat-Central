/* =====================================
   LIVECHAT CENTRAL
   Painel de comentários da Paróquia Espírito Santo
===================================== */


/* =====================================
   ELEMENTOS DO HTML
===================================== */

const listaComentarios = document.getElementById("listaComentarios");
const mensagemVazia = document.getElementById("mensagemVazia");

const comentariosRecebidos = document.getElementById("comentariosRecebidos");
const comentariosExibidos = document.getElementById("comentariosExibidos");

const botaoYoutube = document.getElementById("botaoYoutube");
const botaoFacebook = document.getElementById("botaoFacebook");
const botaoManuais = document.getElementById("botaoManuais");
const botaoSomenteNomes = document.getElementById("botaoSomenteNomes");
const botaoModoNoturno = document.getElementById("botaoModoNoturno");
const logoCabecalho = document.querySelector(".logo-cabecalho");
const logoCabecalhoModoClaro = logoCabecalho.getAttribute("src");
const botaoAjuda = document.getElementById("botaoAjuda");
const janelaAjuda = document.getElementById("janelaAjuda");
const fecharAjuda = document.getElementById("fecharAjuda");

const indicadorYoutube = document.getElementById("indicadorYoutube");
const indicadorFacebook = document.getElementById("indicadorFacebook");
const indicadorManuais = document.getElementById("indicadorManuais");

const diminuirFonte = document.getElementById("diminuirFonte");
const aumentarFonte = document.getElementById("aumentarFonte");

const botaoDesfazer = document.getElementById("botaoDesfazer");
const botaoFontes = document.getElementById("botaoFontes");

const janelaFontes = document.getElementById("janelaFontes");
const tituloJanelaFontes = janelaFontes.querySelector("h2");
const fecharFontes = document.getElementById("fecharFontes");
const listaFontes = document.getElementById("listaFontes");
const fontesVazia = document.getElementById("fontesVazia");

const menuContextoComentario = document.getElementById("menuContextoComentario");
const editarComentarioContexto = document.getElementById("editarComentarioContexto");
const restaurarComentarioContexto = document.getElementById("restaurarComentarioContexto");
const apagarComentarioContexto = document.getElementById("apagarComentarioContexto");
const janelaEdicaoComentario = document.getElementById("janelaEdicaoComentario");
const formEdicaoComentario = document.getElementById("formEdicaoComentario");
const fecharEdicaoComentario = document.getElementById("fecharEdicaoComentario");
const cancelarEdicaoComentario = document.getElementById("cancelarEdicaoComentario");
const salvarEdicaoComentario = document.getElementById("salvarEdicaoComentario");
const edicaoUsuarioComentario = document.getElementById("edicaoUsuarioComentario");
const edicaoTextoComentario = document.getElementById("edicaoTextoComentario");
const edicaoOrigemComentario = document.getElementById("edicaoOrigemComentario");
const edicaoRecebidoComentario = document.getElementById("edicaoRecebidoComentario");
const erroEdicaoComentario = document.getElementById("erroEdicaoComentario");
const adicionarComentarioManual = document.getElementById("adicionarComentarioManual");
const janelaComentarioManual = document.getElementById("janelaComentarioManual");
const formComentarioManual = document.getElementById("formComentarioManual");
const fecharComentarioManual = document.getElementById("fecharComentarioManual");
const cancelarComentarioManual = document.getElementById("cancelarComentarioManual");
const salvarComentarioManual = document.getElementById("salvarComentarioManual");
const nomeComentarioManual = document.getElementById("nomeComentarioManual");
const textoComentarioManual = document.getElementById("textoComentarioManual");
const origemComentarioManual = document.getElementById("origemComentarioManual");
const erroComentarioManual = document.getElementById("erroComentarioManual");

const botaoHistorico = document.getElementById("botaoHistorico");
const janelaHistorico = document.getElementById("janelaHistorico");
const fecharHistorico = document.getElementById("fecharHistorico");
const listaHistorico = document.getElementById("listaHistorico");
const historicoVazio = document.getElementById("historicoVazio");
const mensagemHistorico = document.getElementById("mensagemHistorico");
const quantidadeHistorico = document.getElementById("quantidadeHistorico");
const quantidadeSelecionadaHistorico = document.getElementById("quantidadeSelecionadaHistorico");
const botaoFontesHistorico = document.getElementById("botaoFontesHistorico");
const apagarHistoricoBotao = document.getElementById("apagarHistorico");
const exportarComentariosHistorico = document.getElementById("exportarComentariosHistorico");
const menuContextoHistorico = document.getElementById("menuContextoHistorico");
const selecionarComentarioContexto = document.getElementById("selecionarComentarioContexto");


/* =====================================
   ESTADO DO PAINEL
===================================== */

const CHAVE_HISTORICO_COMENTARIOS = "livechat_historico_comentarios";
const CHAVE_TEMA_NOTURNO = "livechat_tema_noturno";

let comentarios = [];
let historicoExclusao = [];
let historicoComentarios = [];
let erroHistorico = "";
let selecionadosHistorico = new Set();
let apagandoHistorico = false;
let chaveContextoHistorico = "";

const historicoPronto = carregarHistoricoComentarios();

let totalRecebidos = 0;

let youtubeAtivo = true;
let facebookAtivo = true;
let manuaisAtivo = true;
let somenteNomes = false;

let youtubeConectado = false;
let facebookConectado = false;

let tamanhoFonte = 15;

let proximoId = 1;
let comentarioContextoId = null;
let comentarioEmEdicaoId = null;

// Páginas (abas) que já enviaram comentários, indexadas por tabId.
let fontes = new Map();
let modoFontes = "ativas";


/* =====================================
   VERIFICAR PLATAFORMA ATIVA
===================================== */

function plataformaAtiva(origem) {

    if (origem === "manual" || origem === "whatsapp") {
        return manuaisAtivo;
    }

    if (origem === "youtube") {
        return youtubeAtivo;
    }

    if (origem === "facebook") {
        return facebookAtivo;
    }

    return false;
}


function chaveNomeUnico(nome) {

    const nomeNormalizado = typeof nome === "string"
        ? nome.trim().replace(/\s+/g, " ")
        : "";

    if (!nomeNormalizado) return "usuario";

    return nomeNormalizado
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR");
}


function filtrarComentariosVisiveis(comentariosVisiveis) {

    if (!somenteNomes) return comentariosVisiveis;

    const nomesExibidos = new Set();

    return comentariosVisiveis.filter(comentario => {
        const chave = chaveNomeUnico(comentario.nome);
        if (nomesExibidos.has(chave)) return false;
        nomesExibidos.add(chave);
        return true;
    });
}

function rotuloOrigemComentario(origem) {

    switch (origem) {
        case "youtube":
            return "YouTube";
        case "facebook":
            return "Facebook";
        case "whatsapp":
            return "WhatsApp";
        default:
            return "Manual";
    }
}


/* =====================================
   ATUALIZAR INDICADORES
===================================== */

function atualizarIndicador(indicador, botao, conectado, ativo) {

    indicador.classList.remove("desativado", "inativo");
    botao.classList.remove("desativado", "inativo");

    if (!conectado) {

        indicador.classList.add("desativado");
        botao.classList.add("desativado");

        indicador.style.backgroundColor = "#c9c5c0";

    } else if (!ativo) {

        indicador.classList.add("inativo");
        botao.classList.add("inativo");

        indicador.style.backgroundColor = "#d96b6b";

    } else {

        indicador.style.backgroundColor = "#80b99a";

    }
}


function atualizarIndicadores() {

    atualizarIndicador(
        indicadorYoutube,
        botaoYoutube,
        youtubeConectado,
        youtubeAtivo
    );

    atualizarIndicador(
        indicadorFacebook,
        botaoFacebook,
        facebookConectado,
        facebookAtivo
    );

    atualizarIndicador(
        indicadorManuais,
        botaoManuais,
        true,
        manuaisAtivo
    );
}


/* =====================================
   RECEBER ESTADO DAS ABAS
===================================== */

function atualizarEstadoPlataformas(mensagem) {

    if (!mensagem) return;

    youtubeConectado = Boolean(mensagem.youtube);
    facebookConectado = Boolean(mensagem.facebook);

    atualizarIndicadores();
}


/* =====================================
   SOLICITAR ESTADO DAS PLATAFORMAS
===================================== */

function solicitarEstadoPlataformas() {

    chrome.runtime.sendMessage({
        tipo: "SOLICITAR_ESTADO_PLATAFORMAS"
    }, (resposta) => {

        if (chrome.runtime.lastError) {
            return;
        }

        if (resposta) {
            atualizarEstadoPlataformas(resposta);
        }

    });
}


/* =====================================
   ATUALIZAR CONTADORES
===================================== */

function atualizarContadores() {

    const comentariosAtivos = comentarios.filter(comentario => {

        return plataformaAtiva(comentario.origem);

    });
    const quantidadeExibida = filtrarComentariosVisiveis(comentariosAtivos).length;

    comentariosRecebidos.textContent = totalRecebidos;
    comentariosExibidos.textContent = quantidadeExibida;
}


/* =====================================
   ATUALIZAR BOTÃO DE DESFAZER
===================================== */

function atualizarDesfazer() {

    botaoDesfazer.hidden = historicoExclusao.length === 0;
}


/* =====================================
   HISTÓRICO PERSISTENTE DE COMENTÁRIOS
===================================== */

function parteHistoricoValida(parte) {

    if (!parte || typeof parte !== "object") return false;

    if (parte.tipo === "texto") {
        return typeof parte.valor === "string";
    }

    return (
        (parte.tipo === "imagem" ||
            parte.tipo === "gif" ||
            parte.tipo === "video") &&
        typeof parte.src === "string" &&
        /^https:\/\//i.test(parte.src)
    );
}

function normalizarHistorico(registros) {

    if (!Array.isArray(registros)) return [];

    return registros
        .filter(registro => (
            registro &&
            typeof registro.idOriginal === "string" &&
            (registro.origem === "youtube" ||
                registro.origem === "facebook" ||
                registro.origem === "manual" ||
                registro.origem === "whatsapp") &&
            typeof registro.nome === "string" &&
            typeof registro.texto === "string" &&
            typeof registro.recebidoEm === "number"
        ))
        .map(registro => {
            const comentario = { ...registro };
            delete comentario.nomeUsuario;

            return {
                ...comentario,
                id: registro.idOriginal,
                partes: Array.isArray(registro.partes)
                    ? registro.partes.filter(parteHistoricoValida)
                    : [],
                horarioPlataforma:
                    typeof registro.horarioPlataforma === "number"
                        ? registro.horarioPlataforma
                        : null,
                podeExpandir: false,
                expandindo: false,
                lido: false
            };
        })
        .sort((a, b) => a.recebidoEm - b.recebidoEm);
}


function carregarHistoricoComentarios() {

    return chrome.storage.local.get(CHAVE_HISTORICO_COMENTARIOS)
        .then(resultado => {
            historicoComentarios = normalizarHistorico(
                resultado[CHAVE_HISTORICO_COMENTARIOS]
            );
        })
        .catch(erro => {
            erroHistorico = "Não foi possível carregar o histórico.";
            console.error("Erro ao carregar histórico de comentários:", erro);
        });
}


function chaveHistorico(comentario) {

    return JSON.stringify([comentario.origem, comentario.idOriginal]);
}


function fecharMenuContextoHistorico() {

    menuContextoHistorico.hidden = true;
    chaveContextoHistorico = "";
}

function atualizarOpcaoMenuContextoHistorico() {

    const selecionado = selecionadosHistorico.has(chaveContextoHistorico);
    selecionarComentarioContexto.textContent = selecionado
        ? "Desmarcar seleção"
        : "Selecionar para excluir";
}


function abrirMenuContextoHistorico(evento, chave) {

    evento.preventDefault();

    chaveContextoHistorico = chave;
    atualizarOpcaoMenuContextoHistorico();
    menuContextoHistorico.hidden = false;

    const dimensoes = menuContextoHistorico.getBoundingClientRect();
    const margem = 8;
    const esquerda = Math.min(
        evento.clientX,
        window.innerWidth - dimensoes.width - margem
    );
    const topo = Math.min(
        evento.clientY,
        window.innerHeight - dimensoes.height - margem
    );

    menuContextoHistorico.style.left = Math.max(margem, esquerda) + "px";
    menuContextoHistorico.style.top = Math.max(margem, topo) + "px";
}


function atualizarControlesHistorico() {

    const quantidadeSelecionada = selecionadosHistorico.size;

    quantidadeHistorico.textContent = historicoComentarios.length + (
        historicoComentarios.length === 1
            ? " comentário"
            : " comentários"
    );
    botaoFontesHistorico.disabled = historicoComentarios.length === 0;
    exportarComentariosHistorico.disabled =
        historicoComentarios.length === 0;
    apagarHistoricoBotao.disabled =
        historicoComentarios.length === 0 || apagandoHistorico;
    apagarHistoricoBotao.setAttribute(
        "aria-label",
        quantidadeSelecionada > 0
            ? "Apagar comentários selecionados"
            : "Apagar todo o histórico"
    );

    quantidadeSelecionadaHistorico.textContent =
        quantidadeSelecionada > 0
            ? quantidadeSelecionada + (
                quantidadeSelecionada === 1
                    ? " comentário selecionado"
                    : " comentários selecionados"
            )
            : "";
}


function exportarHistoricoComoTexto() {

    if (historicoComentarios.length === 0) return;

    const comentariosOrdenados = [...historicoComentarios].sort(
        (a, b) => a.recebidoEm - b.recebidoEm
    );
    const separador = "\r\n---\r\n";
    const conteudo = "\uFEFFINTENÇÕES DE ORAÇÃO\r\n---\r\n" +
        comentariosOrdenados
            .map(comentario => (
                "Nome: " + comentario.nome + "\r\n" + comentario.texto
            ))
            .join(separador) +
        "\r\n---\r\n";
    const agora = new Date();
    const dataLocal = [
        agora.getFullYear(),
        String(agora.getMonth() + 1).padStart(2, "0"),
        String(agora.getDate()).padStart(2, "0")
    ].join("-");
    const arquivo = new Blob(
        [conteudo],
        { type: "text/plain;charset=utf-8" }
    );
    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");

    link.href = url;
    link.download = "intencoes-de-oracao-" + dataLocal + ".txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}


function enviarExclusaoHistorico(comentariosParaExcluir, apagarTudo = false) {

    return new Promise((resolve, reject) => {

        chrome.runtime.sendMessage(
            {
                tipo: "APAGAR_HISTORICO_COMENTARIOS",
                comentarios: comentariosParaExcluir,
                apagarTudo
            },
            resposta => {

                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }

                if (!resposta || !resposta.ok) {
                    reject(new Error(
                        resposta && resposta.erro
                            ? resposta.erro
                            : "Não foi possível apagar os comentários."
                    ));
                    return;
                }

                resolve();
            }
        );
    });
}


async function apagarHistoricoSelecionadoOuTudo() {

    if (apagandoHistorico || historicoComentarios.length === 0) return;

    const apagarTudo = selecionadosHistorico.size === 0;
    const comentariosParaExcluir = apagarTudo
        ? []
        : historicoComentarios
            .filter(comentario => (
                selecionadosHistorico.has(chaveHistorico(comentario))
            ))
            .map(comentario => ({
                origem: comentario.origem,
                idOriginal: comentario.idOriginal
            }));
    const quantidade = apagarTudo
        ? historicoComentarios.length
        : comentariosParaExcluir.length;
    const confirmacao = apagarTudo
        ? "Apagar permanentemente todo o histórico (" +
            quantidade + (quantidade === 1 ? " comentário)?" : " comentários)?")
        : "Apagar permanentemente " + quantidade +
            (quantidade === 1
                ? " comentário selecionado?"
                : " comentários selecionados?");

    if (!window.confirm(confirmacao)) return;

    apagandoHistorico = true;
    mensagemHistorico.textContent = "";
    atualizarControlesHistorico();

    try {
        await enviarExclusaoHistorico(comentariosParaExcluir, apagarTudo);
        if (apagarTudo) {
            comentarios = [];
            totalRecebidos = 0;
            historicoExclusao = [];
        } else {
            const chavesExcluidas = new Set(
                comentariosParaExcluir.map(comentario =>
                    JSON.stringify([comentario.origem, comentario.idOriginal])
                )
            );
            const removidos = comentarios.filter(comentario =>
                chavesExcluidas.has(
                    JSON.stringify([comentario.origem, comentario.idOriginal])
                )
            ).length;
            comentarios = comentarios.filter(comentario =>
                !chavesExcluidas.has(
                    JSON.stringify([comentario.origem, comentario.idOriginal])
                )
            );
            totalRecebidos = Math.max(0, totalRecebidos - removidos);
        }
        selecionadosHistorico.clear();
        erroHistorico = "";
        atualizarPainel();
    } catch (erro) {
        erroHistorico = erro.message;
        console.error("Erro ao apagar comentários do histórico:", erro);
    } finally {
        apagandoHistorico = false;
        renderizarHistorico();
    }
}


function renderizarHistorico() {

    const rolagem = listaHistorico.scrollTop;

    listaHistorico.innerHTML = "";

    const chavesExistentes = new Set(
        historicoComentarios.map(chaveHistorico)
    );

    selecionadosHistorico.forEach(chave => {
        if (!chavesExistentes.has(chave)) {
            selecionadosHistorico.delete(chave);
        }
    });

    [...historicoComentarios]
        .sort((a, b) => a.recebidoEm - b.recebidoEm)
        .forEach(comentario => {

        const chave = chaveHistorico(comentario);
        const selecionado = selecionadosHistorico.has(chave);
        const item = document.createElement("div");
        item.className = "item-historico";
        item.dataset.chave = chave;
        item.classList.toggle("selecionado", selecionado);

        const checkbox = document.createElement("input");
        checkbox.className = "checkbox-historico";
        checkbox.type = "checkbox";
        checkbox.checked = selecionado;
        checkbox.hidden = selecionadosHistorico.size === 0;
        checkbox.setAttribute(
            "aria-label",
            "Selecionar comentário de " + comentario.nome
        );

        checkbox.addEventListener("change", () => {
            const chave = chaveHistorico(comentario);

            if (checkbox.checked) {
                selecionadosHistorico.add(chave);
            } else {
                selecionadosHistorico.delete(chave);
            }

            renderizarHistorico();
        });

        item.addEventListener("contextmenu", evento => {
            abrirMenuContextoHistorico(
                evento,
                chaveHistorico(comentario)
            );
        });

        item.append(checkbox, criarCartao(comentario, true));
        listaHistorico.appendChild(item);
    });

    mensagemHistorico.textContent = erroHistorico;
    historicoVazio.hidden = historicoComentarios.length > 0;
    atualizarControlesHistorico();
    listaHistorico.scrollTop = rolagem;
}


async function abrirHistorico() {

    await historicoPronto;
    renderizarHistorico();
    janelaHistorico.showModal();
}


chrome.storage.onChanged.addListener((alteracoes, area) => {

    if (
        area !== "local" ||
        !alteracoes[CHAVE_HISTORICO_COMENTARIOS]
    ) {
        return;
    }

    historicoComentarios = normalizarHistorico(
        alteracoes[CHAVE_HISTORICO_COMENTARIOS].newValue
    );

    if (janelaHistorico.open) {
        renderizarHistorico();
    }

    if (janelaFontes.open && modoFontes === "historico") {
        renderizarFontes();
    }
});


/* =====================================
   SOLICITAR EXPANSÃO DO FACEBOOK
===================================== */

function solicitarExpansaoFacebook(id) {

    const comentario = comentarios.find(item => item.id === id);

    if (!comentario || comentario.expandindo) return;

    if (
        comentario.origem !== "facebook" ||
        !comentario.podeExpandir
    ) {
        return;
    }

    if (
        typeof comentario.tabId !== "number" ||
        typeof comentario.idOriginal !== "string"
    ) {
        return;
    }

    comentario.expandindo = true;

    atualizarPainel();

    chrome.runtime.sendMessage(
        {
            tipo: "EXPANDIR_COMENTARIO_FACEBOOK",
            tabId: comentario.tabId,
            frameId: comentario.frameId,
            idOriginal: comentario.idOriginal,
            idFacebook: comentario.idFacebook || "",
            nome: comentario.nome,
            texto: comentario.texto
        },
        (resposta) => {

            if (chrome.runtime.lastError) {
                comentario.expandindo = false;
                atualizarPainel();
                return;
            }

            if (!resposta || !resposta.ok) {
                comentario.expandindo = false;
                atualizarPainel();
                return;
            }

            comentario.expandindo = false;
            atualizarPainel();
        }
    );
}


/* =====================================
   CRIAR CARTÃO DE COMENTÁRIO
===================================== */

function criarCartao(comentario, somenteLeitura = false) {

    const cartao = document.createElement("article");

    cartao.className = "cartao-comentario";
    if (comentario.origem === "manual" ||
        comentario.origem === "whatsapp") {
        cartao.classList.add("comentario-manual");
    }

    cartao.dataset.id = comentario.id;

    if (comentario.lido) {
        cartao.classList.add("comentario-lido");
    }


    /* CABEÇALHO */

    const cabecalho = document.createElement("div");

    cabecalho.className = "cabecalho-comentario";


    /* PLATAFORMA */

    const urlOrigem = typeof comentario.urlAba === "string"
        ? comentario.urlAba.trim()
        : "";
    const origem = urlOrigem &&
        /^https?:\/\//i.test(urlOrigem)
        ? document.createElement("a")
        : document.createElement("span");

    origem.className = "origem " + comentario.origem;

    const nomePlataforma = rotuloOrigemComentario(comentario.origem);

    origem.setAttribute("aria-label", nomePlataforma);

    origem.textContent = nomePlataforma;

    if (origem.tagName === "A") {
        origem.href = urlOrigem;
        origem.target = "_blank";
        origem.rel = "noopener noreferrer";
    }


    /* NOME */

    const nome = document.createElement("strong");

    nome.className = "nome-comentario";

    nome.textContent = comentario.nome || "Usuário";

    nome.style.fontSize = tamanhoFonte + "px";

    const identidade = document.createElement("div");
    identidade.className = "identidade-comentario";
    identidade.appendChild(nome);

    let acoes;

    if (!somenteLeitura) {

        /* ÁREA DOS BOTÕES */

        acoes = document.createElement("div");
        acoes.className = "acoes-comentario";

        /* BOTÃO DE EXCLUSÃO */

        const botaoExcluir = document.createElement("button");

        botaoExcluir.className = "botao-remover";
        botaoExcluir.type = "button";
        botaoExcluir.setAttribute("aria-label", "Excluir comentário");
        botaoExcluir.textContent = "×";

        botaoExcluir.addEventListener("click", () => {
            excluirComentario(comentario.id);
        });

        /* BOTÃO DE MARCAR COMO LIDO */

        const botaoLido = document.createElement("button");

        botaoLido.className = "botao-lido";
        botaoLido.type = "button";

        const descricaoBotaoLido = comentario.lido
            ? "Marcar como não lido"
            : "Marcar como lido";

        botaoLido.setAttribute("aria-label", descricaoBotaoLido);
        botaoLido.textContent = comentario.lido ? "✓" : "○";
        botaoLido.classList.toggle("marcado", comentario.lido);

        botaoLido.addEventListener("click", () => {
            alternarLido(comentario.id);
        });

        acoes.append(botaoExcluir, botaoLido);
    }


    /* TEXTO DO COMENTÁRIO */

    const texto = document.createElement("p");

    texto.className = "texto-comentario";

    const partesExibiveis = comentario.partes.filter(parteHistoricoValida);

    if (partesExibiveis.length > 0) {

        partesExibiveis.forEach(parte => {

            if (parte.tipo === "imagem" || parte.tipo === "gif") {

                const imagem = document.createElement("img");

                imagem.className = parte.tipo === "gif"
                    ? "media-animada-comentario"
                    : "emoji-comentario";
                imagem.src = parte.src;
                imagem.alt = parte.tipo === "gif" ? "" : parte.alt || "";
                imagem.referrerPolicy = "no-referrer";

                texto.appendChild(imagem);

            } else if (parte.tipo === "video") {
                const video = document.createElement("video");

                video.className =
                    "media-animada-comentario video-animado-comentario";
                video.src = parte.src;
                video.autoplay = true;
                video.loop = true;
                video.muted = true;
                video.playsInline = true;
                video.setAttribute("aria-label", "GIF animado");
                texto.appendChild(video);

            } else {

                texto.appendChild(document.createTextNode(parte.valor));
            }
        });

    } else {

        texto.textContent = comentario.texto;
    }

    texto.style.fontSize = tamanhoFonte + "px";


    /* MONTAGEM DO CABEÇALHO */

    cabecalho.appendChild(origem);
    cabecalho.appendChild(identidade);

    if (acoes) {
        cabecalho.appendChild(acoes);
    }


    /* MONTAGEM DO CARTÃO */

    cartao.appendChild(cabecalho);
    cartao.appendChild(texto);

    if (!somenteLeitura) {
        cartao.addEventListener("contextmenu", evento => {
            abrirMenuContextoComentario(evento, comentario.id);
        });
    }

    if (comentario.recebidoEm) {

        const horario = document.createElement("time");

        horario.className = "horario-comentario";
        const timestamp = comentario.horarioPlataforma !== null
            ? comentario.horarioPlataforma
            : comentario.recebidoEm;
        const aproximado = comentario.origem === "facebook";

        horario.dateTime = new Date(timestamp).toISOString();
        horario.textContent =
            (aproximado ? "≈ " : "") +
            "Data: " + formatarData(timestamp) +
            " · Horário: " + formatarHora(
                timestamp,
                comentario.horarioPlataforma === null
            );

        cartao.appendChild(horario);
    }


    /* BOTÃO VER MAIS DO FACEBOOK */

    if (
        !somenteLeitura &&
        comentario.origem === "facebook" &&
        !comentario.editadoManualmente &&
        comentario.podeExpandir
    ) {

        const botaoVerMais = document.createElement("button");

        botaoVerMais.type = "button";
        botaoVerMais.className = "botao-ver-mais";

        botaoVerMais.textContent = comentario.expandindo
            ? "Buscando comentário..."
            : "Ver mais";

        botaoVerMais.disabled = Boolean(comentario.expandindo);

        botaoVerMais.addEventListener("click", () => {
            solicitarExpansaoFacebook(comentario.id);
        });

        cartao.appendChild(botaoVerMais);
    }

    return cartao;
}


/* =====================================
   LOGOS DAS PLATAFORMAS
===================================== */

const LOGOS_PLATAFORMAS = {
    youtube: {
                caminho:
            "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
    },
    facebook: {
                caminho:
            "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"
    },
    manual: {
        caminho:
            "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.04a1 1 0 0 0 0-1.41l-2.51-2.51a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
    }
};

function criarLogoPlataforma(origem) {

    const logo = LOGOS_PLATAFORMAS[origem] ||
        LOGOS_PLATAFORMAS.manual;

    const ns = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(ns, "svg");

    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "logo-plataforma");
    svg.setAttribute("aria-hidden", "true");

    const caminho = document.createElementNS(ns, "path");

    caminho.setAttribute("d", logo.caminho);
    
    svg.appendChild(caminho);

    return svg;
}


/* =====================================
   FONTES DOS COMENTÁRIOS
===================================== */

function registrarFonte(dados, origem) {

    if (origem === "manual" || origem === "whatsapp") {
        const chaveManual = "manuais";
        const fonte = fontes.get(chaveManual) || {
            origem: "manual",
            titulo: "Comentários Manuais",
            url: "",
            total: 0,
            ultimoEm: 0
        };
        fonte.total++;
        fonte.ultimoEm = Date.now();
        fontes.set(chaveManual, fonte);

        if (janelaFontes.open) {
            renderizarFontes();
        }
        return;
    }

    if (typeof dados.tabId !== "number") return;

    const fonte = fontes.get(dados.tabId) || {
        origem: origem,
        total: 0
    };

    fonte.url = dados.urlAba || fonte.url || "";
    fonte.titulo = dados.tituloAba || fonte.titulo || "";
    fonte.total++;
    fonte.ultimoEm = Date.now();

    fontes.set(dados.tabId, fonte);

    if (janelaFontes.open) {
        renderizarFontes();
    }
}

function coletarFontesHistorico() {

    const fontesHistorico = new Map();
    const comentariosPorChave = new Map();

    [...historicoComentarios, ...comentarios].forEach(comentario => {
        if (
            comentario &&
            typeof comentario.idOriginal === "string"
        ) {
            comentariosPorChave.set(
                JSON.stringify([comentario.origem, comentario.idOriginal]),
                comentario
            );
        }
    });

    const comentariosHistoricos = Array.from(comentariosPorChave.values());

    comentariosHistoricos.forEach(comentario => {
        if (
            comentario.origem === "manual" ||
            comentario.origem === "whatsapp"
        ) {
            const chave = "manuais";
            const fonte = fontesHistorico.get(chave) || {
                origem: "manual",
                url: "",
                titulo: "Comentários Manuais",
                total: 0,
                ultimoEm: 0
            };
            fonte.total++;
            fonte.ultimoEm = Math.max(
                fonte.ultimoEm,
                comentario.recebidoEm || 0
            );
            fontesHistorico.set(chave, fonte);
            return;
        }

        if (
            comentario.origem !== "youtube" &&
            comentario.origem !== "facebook"
        ) {
            return;
        }

        const url = typeof comentario.urlAba === "string"
            ? comentario.urlAba.trim()
            : "";
        const chave = url || "sem-url:" + comentario.origem;
        const fonte = fontesHistorico.get(chave) || {
            origem: comentario.origem,
            url,
            titulo: "",
            total: 0,
            ultimoEm: 0
        };

        fonte.titulo = fonte.titulo || comentario.tituloAba || "";
        fonte.total++;
        fonte.ultimoEm = Math.max(
            fonte.ultimoEm,
            comentario.recebidoEm || 0
        );
        fontesHistorico.set(chave, fonte);
    });

    return fontesHistorico;
}

function renderizarFontes() {

    listaFontes.innerHTML = "";

    const doHistorico = modoFontes === "historico";
    const fontesExibidas = doHistorico
        ? coletarFontesHistorico()
        : fontes;

    tituloJanelaFontes.textContent = doHistorico
        ? "Fontes no histórico"
        : "Fontes dos comentários";
    fontesVazia.textContent = doHistorico
        ? "Nenhuma fonte registrada nos comentários do histórico."
        : "Nenhuma página enviou comentários ainda.";

    fontesExibidas.forEach(fonte => {

        const item = document.createElement("li");
        item.className = "item-fonte";

        const logo = criarLogoPlataforma(fonte.origem);
        logo.classList.add("logo-fonte");

        const dadosFonte = document.createElement("div");
        dadosFonte.className = "dados-fonte";

        const titulo = document.createElement("strong");
        titulo.textContent = fonte.titulo || (
            doHistorico && !fonte.url
                ? "Fonte sem identificação"
                : "(sem título)"
        );

        const url = document.createElement("span");
        url.className = "url-fonte";
        url.textContent = fonte.url || (
            fonte.origem === "manual"
                ? "Criado manualmente na extensão"
                : doHistorico
                    ? "URL não registrada"
                    : "(URL indisponível)"
        );
        if (fonte.url) {
            url.setAttribute("role", "link");
            url.setAttribute("tabindex", "0");
            const abrirUrlFonte = () => {
                window.open(fonte.url, "_blank", "noopener,noreferrer");
            };
            url.addEventListener("click", abrirUrlFonte);
            url.addEventListener("keydown", evento => {
                if (evento.key === "Enter" || evento.key === " ") {
                    evento.preventDefault();
                    abrirUrlFonte();
                }
            });
        }

        const detalhe = document.createElement("small");
        detalhe.textContent = fonte.total +
            (fonte.total === 1 ? " comentário" : " comentários") +
            (fonte.ultimoEm
                ? " · último em " + formatarDataHora(fonte.ultimoEm)
                : "");

        dadosFonte.append(titulo, url, detalhe);
        item.append(logo, dadosFonte);
        listaFontes.appendChild(item);
    });

    fontesVazia.hidden = fontesExibidas.size > 0;
}

function abrirFontes() {

    modoFontes = "ativas";
    renderizarFontes();

    janelaFontes.showModal();
}

function abrirFontesHistorico() {

    modoFontes = "historico";
    renderizarFontes();

    janelaFontes.showModal();
}


/* =====================================
   FORMATAR DATA E HORA
===================================== */

function formatarDataHora(timestamp, comSegundos = true) {

    const opcoes = {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    };

    if (comSegundos) opcoes.second = "2-digit";

    return new Date(timestamp).toLocaleString("pt-BR", opcoes);
}


function formatarData(timestamp) {
    return new Date(timestamp).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}


function formatarHora(timestamp, comSegundos = true) {
    const opcoes = {
        hour: "2-digit",
        minute: "2-digit"
    };
    if (comSegundos) opcoes.second = "2-digit";
    return new Date(timestamp).toLocaleTimeString("pt-BR", opcoes);
}


/* =====================================
   COLUNAS INDEPENDENTES
   Cada cartão vai para a coluna mais baixa,
   mantendo o espaçamento uniforme.
===================================== */

function criarColunas() {

    return [0, 1].map(() => {

        const coluna = document.createElement("div");

        coluna.className = "coluna-comentarios";

        listaComentarios.appendChild(coluna);

        return coluna;
    });
}


/* =====================================
   ATUALIZAR PAINEL
===================================== */

function atualizarPainel() {

    // Reconstruir a lista zera a rolagem: guardamos para restaurar.
    const rolagem = listaComentarios.scrollTop;

    listaComentarios.classList.toggle("somente-nomes", somenteNomes);
    botaoSomenteNomes.classList.toggle("ativo", somenteNomes);
    botaoSomenteNomes.classList.toggle("somente-nomes-ativo", somenteNomes);
    botaoSomenteNomes.setAttribute("aria-pressed", String(somenteNomes));

    listaComentarios.innerHTML = "";

    const colunas = criarColunas();
    const alturas = [0, 0];

    const comentariosVisiveis = filtrarComentariosVisiveis(comentarios.filter(comentario => {

        return plataformaAtiva(comentario.origem);

    }));

    comentariosVisiveis.forEach(comentario => {

        const cartao = criarCartao(comentario);

        const indice = alturas[0] <= alturas[1] ? 0 : 1;

        colunas[indice].appendChild(cartao);

        alturas[indice] += cartao.offsetHeight;

    });


    /* MENSAGEM DE ESPERA */

    mensagemVazia.hidden = comentariosVisiveis.length > 0;

    mensagemVazia.textContent = "Aguardando novos comentários...";

    listaComentarios.scrollTop = rolagem;

    atualizarContadores();
    atualizarIndicadores();
    atualizarDesfazer();
}


/* =====================================
   ADICIONAR UM CARTÃO NOVO
   Evita reconstruir a lista inteira a cada
   comentário, preservando a rolagem.
===================================== */

function adicionarCartao(comentario) {

    const colunas = listaComentarios.querySelectorAll(
        ".coluna-comentarios"
    );

    if (colunas.length !== 2) {
        atualizarPainel();
        return;
    }

    const cartao = criarCartao(comentario);

    const indice =
        colunas[0].offsetHeight <= colunas[1].offsetHeight ? 0 : 1;

    colunas[indice].appendChild(cartao);

    mensagemVazia.hidden = true;

    atualizarContadores();
}


function fecharMenuContextoComentario() {

    menuContextoComentario.hidden = true;
    comentarioContextoId = null;
}


function abrirMenuContextoComentario(evento, id) {

    evento.preventDefault();

    comentarioContextoId = id;
    const comentario = comentarios.find(item => item.id === id);
    restaurarComentarioContexto.disabled = !(
        comentario && comentario.conteudoOriginal
    );
    menuContextoComentario.hidden = false;

    const dimensoes = menuContextoComentario.getBoundingClientRect();
    const margem = 8;
    const esquerda = Math.min(
        evento.clientX,
        window.innerWidth - dimensoes.width - margem
    );
    const topo = Math.min(
        evento.clientY,
        window.innerHeight - dimensoes.height - margem
    );

    menuContextoComentario.style.left = Math.max(margem, esquerda) + "px";
    menuContextoComentario.style.top = Math.max(margem, topo) + "px";
}


function abrirEdicaoComentario(id) {

    const comentario = comentarios.find(item => item.id === id);

    if (!comentario) return;

    fecharMenuContextoComentario();
    comentarioEmEdicaoId = comentario.id;
    erroEdicaoComentario.textContent = "";
    edicaoUsuarioComentario.value = comentario.nome || "";
    edicaoTextoComentario.value = comentario.texto || "";
    edicaoOrigemComentario.textContent =
        rotuloOrigemComentario(comentario.origem);
    const horarioOriginal =
        typeof comentario.horarioPlataforma === "number"
            ? comentario.horarioPlataforma
            : comentario.recebidoEm;
    edicaoRecebidoComentario.textContent =
        "Data original: " + formatarDataHora(
            horarioOriginal,
            comentario.horarioPlataforma === null
        );
    salvarEdicaoComentario.disabled = false;
    janelaEdicaoComentario.showModal();
    edicaoUsuarioComentario.focus();
}


function abrirCadastroComentarioManual() {

    erroComentarioManual.textContent = "";
    formComentarioManual.reset();
    salvarComentarioManual.disabled = false;
    janelaComentarioManual.showModal();
    nomeComentarioManual.focus();
}


function salvarComentarioManualmente(evento) {

    evento.preventDefault();

    if (!formComentarioManual.reportValidity()) return;

    const comentario = {
        nome: nomeComentarioManual.value.trim(),
        texto: textoComentarioManual.value.trim(),
        origem: origemComentarioManual.value
    };

    if (!comentario.nome || !comentario.texto) {
        erroComentarioManual.textContent =
            "Preencha o nome e o comentário.";
        return;
    }

    if (
        comentario.origem !== "manual" &&
        comentario.origem !== "whatsapp"
    ) {
        erroComentarioManual.textContent =
            "Selecione uma origem válida.";
        return;
    }

    salvarComentarioManual.disabled = true;
    erroComentarioManual.textContent = "";

    chrome.runtime.sendMessage(
        {
            tipo: "ADICIONAR_COMENTARIO_MANUAL",
            comentario
        },
        resposta => {
            if (chrome.runtime.lastError) {
                erroComentarioManual.textContent =
                    "Não foi possível salvar o comentário.";
                console.error(
                    "Erro ao adicionar comentário manual:",
                    chrome.runtime.lastError.message
                );
                salvarComentarioManual.disabled = false;
                return;
            }

            if (!resposta || !resposta.ok || !resposta.comentario) {
                erroComentarioManual.textContent =
                    resposta && resposta.erro
                        ? resposta.erro
                        : "Não foi possível salvar o comentário.";
                salvarComentarioManual.disabled = false;
                return;
            }

            receberComentario(resposta.comentario);
            janelaComentarioManual.close();
            formComentarioManual.reset();
        }
    );
}


function salvarAlteracoesComentario(evento) {

    evento.preventDefault();

    if (!formEdicaoComentario.reportValidity()) return;

    const comentario = comentarios.find(
        item => item.id === comentarioEmEdicaoId
    );

    if (!comentario) {
        janelaEdicaoComentario.close();
        return;
    }

    const dadosEditados = {
        origem: comentario.origem,
        idOriginal: comentario.idOriginal,
        nome: edicaoUsuarioComentario.value.trim(),
        texto: edicaoTextoComentario.value.trim(),
        partes: comentario.partes
    };

    const temMidia = comentario.partes.some(parte => (
        parte &&
        ["imagem", "gif", "video"].includes(parte.tipo)
    ));

    if (!dadosEditados.nome || (!dadosEditados.texto && !temMidia)) {
        erroEdicaoComentario.textContent =
            "Preencha o nome e o texto, ou mantenha uma imagem do comentário.";
        return;
    }

    salvarEdicaoComentario.disabled = true;
    erroEdicaoComentario.textContent = "";

    chrome.runtime.sendMessage(
        {
            tipo: "EDITAR_COMENTARIO_PAINEL",
            comentario: dadosEditados
        },
        resposta => {

            if (chrome.runtime.lastError) {
                erroEdicaoComentario.textContent =
                    "Não foi possível salvar as alterações.";
                console.error(
                    "Erro ao editar comentário:",
                    chrome.runtime.lastError.message
                );
                salvarEdicaoComentario.disabled = false;
                return;
            }

            if (!resposta || !resposta.ok) {
                erroEdicaoComentario.textContent =
                    resposta && resposta.erro
                        ? resposta.erro
                        : "Não foi possível salvar as alterações.";
                salvarEdicaoComentario.disabled = false;
                return;
            }

            comentario.nome = resposta.comentario.nome;
            comentario.texto = resposta.comentario.texto;
            comentario.partes = resposta.comentario.partes;
            comentario.conteudoOriginal = resposta.comentario.conteudoOriginal;
            comentario.editadoManualmente = true;
            comentario.conteudoRestaurado = false;
            comentario.expandindo = false;
            comentario.podeExpandir = false;

            atualizarPainel();
            janelaEdicaoComentario.close();
        }
    );
}


function restaurarComentarioOriginalDaLista() {

    const comentario = comentarios.find(
        item => item.id === comentarioContextoId
    );

    fecharMenuContextoComentario();

    if (!comentario || !comentario.conteudoOriginal) return;

    chrome.runtime.sendMessage(
        {
            tipo: "RESTAURAR_COMENTARIO_ORIGINAL",
            comentario: {
                origem: comentario.origem,
                idOriginal: comentario.idOriginal
            }
        },
        resposta => {
            if (chrome.runtime.lastError) {
                console.error(
                    "Erro ao restaurar comentário original:",
                    chrome.runtime.lastError.message
                );
                window.alert("Não foi possível restaurar o comentário original.");
                return;
            }

            if (!resposta || !resposta.ok || !resposta.comentario) {
                console.error(
                    resposta && resposta.erro
                        ? resposta.erro
                        : "Não foi possível restaurar o comentário original."
                );
                window.alert(
                    resposta && resposta.erro
                        ? resposta.erro
                        : "Não foi possível restaurar o comentário original."
                );
                return;
            }

            comentario.nome = resposta.comentario.nome;
            comentario.texto = resposta.comentario.texto;
            comentario.partes = resposta.comentario.partes;
            comentario.conteudoOriginal = null;
            comentario.editadoManualmente = false;
            comentario.conteudoRestaurado = true;
            delete comentario.nomeUsuario;
            atualizarPainel();
        }
    );
}


function excluirComentarioPermanentementeDaLista() {

    const comentario = comentarios.find(
        item => item.id === comentarioContextoId
    );

    if (!comentario) {
        fecharMenuContextoComentario();
        return;
    }

    fecharMenuContextoComentario();

    if (!window.confirm(
        "Excluir permanentemente este comentário? Esta ação não pode ser desfeita."
    )) {
        return;
    }

    chrome.runtime.sendMessage(
        {
            tipo: "EXCLUIR_COMENTARIO_PERMANENTEMENTE",
            comentario: {
                origem: comentario.origem,
                idOriginal: comentario.idOriginal
            }
        },
        resposta => {

            if (chrome.runtime.lastError) {
                console.error(
                    "Erro ao excluir comentário permanentemente:",
                    chrome.runtime.lastError.message
                );
                return;
            }

            if (!resposta || !resposta.ok) {
                console.error(
                    resposta && resposta.erro
                        ? resposta.erro
                        : "Não foi possível excluir o comentário."
                );
                return;
            }

            comentarios = comentarios.filter(
                item => item.id !== comentario.id
            );
            historicoExclusao = historicoExclusao.filter(
                item => item.comentario.id !== comentario.id
            );
            if (totalRecebidos > 0) {
                totalRecebidos--;
            }
            atualizarPainel();
        }
    );
}


/* =====================================
   RECEBER COMENTÁRIO NOVO
===================================== */

function receberComentario(dados) {

    if (!dados || typeof dados.texto !== "string") {
        return;
    }

    const texto = dados.texto.trim();
    const origem = dados.origem;

    if (
        origem !== "youtube" &&
        origem !== "facebook" &&
        origem !== "manual" &&
        origem !== "whatsapp"
    ) {
        return;
    }

    const partes = Array.isArray(dados.partes) ? dados.partes : [];
    if (
        !texto &&
        !partes.some(parte => (
            parte &&
            (parte.tipo === "imagem" ||
                parte.tipo === "gif" ||
                parte.tipo === "video")
        ))
    ) {
        return;
    }

    totalRecebidos++;

    registrarFonte(dados, origem);

    const comentarioRecebido = {
        idOriginal: String(
            dados.idOriginal ||
            dados.id ||
            origem + ":sem-id:" + Date.now() + ":" + proximoId
        ),
        nome: dados.nome || "Usuário",
        texto,
        partes,
        origem,
        recebidoEm:
            typeof dados.recebidoEm === "number"
                ? dados.recebidoEm
                : Date.now(),
        editadoManualmente: Boolean(dados.editadoManualmente),
        conteudoOriginal: dados.conteudoOriginal || null,
        conteudoRestaurado: Boolean(dados.conteudoRestaurado),
        horarioPlataforma:
            typeof dados.horario === "number" ? dados.horario : null
    };

    if (!plataformaAtiva(origem)) {
        atualizarContadores();
        return;
    }


    const novoComentario = {

        id: proximoId++,

        ...comentarioRecebido,

        idFacebook: dados.idFacebook || "",

        tabId: dados.tabId,

        frameId: dados.frameId,

        podeExpandir: Boolean(dados.podeExpandir),

        expandindo: false,

        lido: false

    };


    comentarios.push(novoComentario);

    if (somenteNomes) {
        atualizarPainel();
    } else {
        adicionarCartao(novoComentario);
    }
}


/* =====================================
   ATUALIZAR COMENTÁRIO EXISTENTE
===================================== */

function atualizarComentarioFacebook(dados) {

    if (!dados || !dados.idOriginal) return;

    if (typeof dados.texto !== "string") return;

    const textoNovo = dados.texto.trim();
    const partesNovas = Array.isArray(dados.partes) ? dados.partes : [];
    if (
        !textoNovo &&
        !partesNovas.some(parte => (
            parte &&
            ["imagem", "gif", "video"].includes(parte.tipo)
        ))
    ) return;

    const comentario = comentarios.find(item => {

        return (
            item.origem === "facebook" &&
            item.idOriginal === dados.idOriginal
        );

    });

    if (!comentario) return;

    if (comentario.editadoManualmente || comentario.conteudoRestaurado) {
        if (comentario.expandindo) {
            comentario.expandindo = false;
            atualizarPainel();
        }
        return;
    }

    // Atualiza o mesmo cartão, sem criar outro.
    comentario.texto = textoNovo;
    comentario.partes = partesNovas;

    if (dados.nome) {
        comentario.nome = dados.nome;
    }

    comentario.podeExpandir = Boolean(dados.podeExpandir);

    comentario.expandindo = false;

    atualizarPainel();
}


/* =====================================
   RECEBER MENSAGENS
===================================== */

chrome.runtime.onMessage.addListener(
    (mensagem, remetente, responder) => {

        if (!mensagem) return;

        if (
            mensagem.tipo === "NOVO_COMENTARIO" &&
            mensagem.comentario
        ) {

            receberComentario(mensagem.comentario);

            responder({ recebido: true });

            return;
        }

        if (
            mensagem.tipo === "ATUALIZAR_COMENTARIO_FACEBOOK" &&
            mensagem.comentario
        ) {

            atualizarComentarioFacebook(mensagem.comentario);

            responder({ recebido: true });

            return;
        }

        if (mensagem.tipo === "ESTADO_PLATAFORMAS") {

            atualizarEstadoPlataformas(mensagem);

        }

    }
);


/* =====================================
   EXCLUIR COMENTÁRIO
===================================== */

function excluirComentario(id) {

    const indice = comentarios.findIndex(comentario => {

        return comentario.id === id;

    });

    if (indice === -1) return;

    const comentarioRemovido = comentarios.splice(indice, 1)[0];

    historicoExclusao.push({

        comentario: comentarioRemovido,

        indice: indice

    });

    atualizarPainel();
}


/* =====================================
   DESFAZER EXCLUSÃO
===================================== */

function desfazerExclusao() {

    if (historicoExclusao.length === 0) return;

    const ultimo = historicoExclusao.pop();

    comentarios.splice(
        ultimo.indice,
        0,
        ultimo.comentario
    );

    atualizarPainel();
}


/* =====================================
   MARCAR COMO LIDO
===================================== */

function alternarLido(id) {

    const comentario = comentarios.find(item => {

        return item.id === id;

    });

    if (!comentario) return;

    comentario.lido = !comentario.lido;

    atualizarPainel();
}


/* =====================================
   FILTRO DO YOUTUBE
===================================== */

function alternarYoutube() {

    youtubeAtivo = !youtubeAtivo;

    atualizarPainel();
}


/* =====================================
   FILTRO DO FACEBOOK
===================================== */

function alternarFacebook() {

    facebookAtivo = !facebookAtivo;

    atualizarPainel();
}


/* =====================================
   FILTRO DOS COMENTÁRIOS MANUAIS
===================================== */

function alternarManuais() {

    manuaisAtivo = !manuaisAtivo;

    atualizarPainel();
}


/* =====================================
   ALTERAR TAMANHO DA FONTE
===================================== */

function atualizarFonte() {

    document.querySelectorAll(
        ".nome-comentario, .texto-comentario"
    ).forEach(elemento => {

        elemento.style.fontSize = tamanhoFonte + "px";

    });
}


function aumentarTamanhoFonte() {

    tamanhoFonte = Math.min(25, tamanhoFonte + 1);

    atualizarFonte();
}


function diminuirTamanhoFonte() {

    tamanhoFonte = Math.max(10, tamanhoFonte - 1);

    atualizarFonte();
}


/* =====================================
   CONECTAR BOTÕES
===================================== */

botaoYoutube.addEventListener("click", alternarYoutube);

botaoFacebook.addEventListener("click", alternarFacebook);

botaoManuais.addEventListener("click", alternarManuais);

function sincronizarControlesAjuda() {
    janelaAjuda.querySelectorAll("[data-ajuda-alvo]").forEach(exemplo => {
        const idAlvo = exemplo.dataset.ajudaAlvo;
        const alvo = document.getElementById(idAlvo);

        if (!(alvo instanceof HTMLButtonElement)) {
            console.error("Controle de ajuda não encontrado:", idAlvo);
            return;
        }

        exemplo.disabled = alvo.disabled || alvo.hidden;

        if (
            idAlvo === "botaoYoutube" ||
            idAlvo === "botaoFacebook" ||
            idAlvo === "botaoManuais"
        ) {
            exemplo.classList.toggle("inativo", alvo.classList.contains("inativo"));
            exemplo.classList.toggle("desativado", alvo.classList.contains("desativado"));

            const indicadorExemplo = exemplo.querySelector(".indicador");
            const indicadorAlvo = alvo.querySelector(".indicador");

            if (indicadorExemplo && indicadorAlvo) {
                indicadorExemplo.className = indicadorAlvo.className;
                indicadorExemplo.style.cssText = indicadorAlvo.style.cssText;
            }
        } else if (idAlvo === "botaoSomenteNomes") {
            exemplo.classList.toggle("ativo", alvo.classList.contains("ativo"));
            exemplo.classList.toggle(
                "somente-nomes-ativo",
                alvo.classList.contains("somente-nomes-ativo")
            );
            exemplo.setAttribute(
                "aria-pressed",
                alvo.getAttribute("aria-pressed") || "false"
            );
        } else if (idAlvo === "botaoModoNoturno") {
            exemplo.classList.toggle("ativo", alvo.classList.contains("ativo"));
            exemplo.setAttribute(
                "aria-pressed",
                alvo.getAttribute("aria-pressed") || "false"
            );
        }
    });
}

botaoAjuda.addEventListener("click", () => {
    sincronizarControlesAjuda();
    janelaAjuda.showModal();
});

fecharAjuda.addEventListener("click", () => janelaAjuda.close());

janelaAjuda.addEventListener("click", evento => {
    if (evento.target === janelaAjuda) {
        janelaAjuda.close();
        return;
    }

    if (!(evento.target instanceof Element)) return;

    const botaoAlvo = evento.target.closest("[data-ajuda-alvo]");

    if (botaoAlvo) {
        const alvo = document.getElementById(botaoAlvo.dataset.ajudaAlvo);

        if (!(alvo instanceof HTMLButtonElement)) {
            console.error(
                "Controle de ajuda não encontrado:",
                botaoAlvo.dataset.ajudaAlvo
            );
            return;
        }

        if (!alvo.disabled && !alvo.hidden) alvo.click();
        sincronizarControlesAjuda();
        return;
    }

    const botaoDemo = evento.target.closest("[data-ajuda-demo]");
    if (!botaoDemo) return;

    const cartao = document.getElementById("comentarioExemploAjuda");
    const texto = document.getElementById("textoExemploAjuda");
    const nome = document.getElementById("nomeExemploAjuda");
    const botaoLido = document.getElementById("marcarLidoExemploAjuda");
    const botaoVerMais = document.getElementById("verMaisExemploAjuda");
    const status = document.getElementById("statusExemploAjuda");
    const formulario = document.getElementById("formEdicaoExemploAjuda");
    const botaoRestaurar = document.getElementById("restaurarExemploAjuda");

    switch (botaoDemo.dataset.ajudaDemo) {
        case "fechar-ajuda":
            janelaAjuda.close();
            break;
        case "fechar-fontes":
            janelaFontes.close();
            break;
        case "fechar-historico":
            janelaHistorico.close();
            break;
        case "lido": {
            const lido = cartao.classList.toggle("comentario-lido");
            botaoLido.textContent = lido ? "✓" : "○";
            botaoLido.classList.toggle("marcado", lido);
            botaoLido.setAttribute(
                "aria-label",
                lido ? "Marcar como não lido" : "Marcar como lido"
            );
            status.textContent = lido
                ? "Comentário de demonstração marcado como lido."
                : "Comentário de demonstração marcado como não lido.";
            break;
        }
        case "ver-mais": {
            const expandido = botaoVerMais.dataset.expandido !== "true";
            botaoVerMais.dataset.expandido = String(expandido);
            texto.textContent = expandido
                ? "Este comentário de demonstração mostra que o botão Ver mais expande uma mensagem comprida para leitura."
                : "Este comentário é apenas uma demonstração.";
            botaoVerMais.textContent = expandido ? "Ver menos" : "Ver mais";
            break;
        }
        case "remover":
        case "excluir-permanente":
            cartao.hidden = true;
            botaoRestaurar.hidden = false;
            status.textContent = botaoDemo.dataset.ajudaDemo === "remover"
                ? "Comentário de demonstração removido. Use Restaurar exemplo para recuperá-lo."
                : "Exclusão permanente simulada somente no comentário de demonstração.";
            break;
        case "restaurar-exemplo":
            cartao.hidden = false;
            botaoRestaurar.hidden = true;
            status.textContent = "Comentário de demonstração restaurado.";
            break;
        case "editar":
            document.getElementById("nomeFormularioExemploAjuda").value =
                nome.textContent;
            document.getElementById("textoFormularioExemploAjuda").value =
                texto.textContent;
            formulario.hidden = false;
            break;
        case "cancelar-edicao":
            formulario.hidden = true;
            status.textContent = "Edição de demonstração cancelada.";
            break;
        case "restaurar-original":
            nome.textContent = "Maria (exemplo)";
            texto.textContent = "Este comentário é apenas uma demonstração.";
            botaoVerMais.dataset.expandido = "false";
            botaoVerMais.textContent = "Ver mais";
            cartao.classList.remove("comentario-lido");
            botaoLido.textContent = "○";
            botaoLido.classList.remove("marcado");
            botaoLido.setAttribute("aria-label", "Marcar como lido");
            cartao.hidden = false;
            botaoRestaurar.hidden = true;
            formulario.hidden = true;
            status.textContent = "Exemplo restaurado ao conteúdo original.";
            break;
        case "selecionar-historico": {
            const checkbox = document.getElementById(
                "checkboxHistoricoExemploAjuda"
            );
            const item = document.getElementById("itemHistoricoExemploAjuda");
            checkbox.checked = !checkbox.checked;
            item.classList.toggle("selecionado", checkbox.checked);
            botaoDemo.textContent = checkbox.checked
                ? "Desmarcar comentário"
                : "Selecionar para excluir";
            break;
        }
        default:
            console.error("Ação de demonstração desconhecida:", botaoDemo.dataset.ajudaDemo);
    }
});

document.getElementById("formEdicaoExemploAjuda").addEventListener(
    "submit",
    evento => {
        evento.preventDefault();
        document.getElementById("nomeExemploAjuda").textContent =
            document.getElementById("nomeFormularioExemploAjuda").value.trim() ||
            "Maria (exemplo)";
        document.getElementById("textoExemploAjuda").textContent =
            document.getElementById("textoFormularioExemploAjuda").value.trim();
        document.getElementById("formEdicaoExemploAjuda").hidden = true;
        document.getElementById("statusExemploAjuda").textContent =
            "Alterações aplicadas somente ao comentário de demonstração.";
    }
);

function aplicarModoNoturno(ativado) {

    document.body.classList.toggle("tema-noturno", ativado);
    logoCabecalho.src = ativado
        ? "icons/image.png"
        : logoCabecalhoModoClaro;
    botaoModoNoturno.classList.toggle("ativo", ativado);
    botaoModoNoturno.setAttribute("aria-pressed", String(ativado));
    botaoModoNoturno.setAttribute(
        "aria-label",
        ativado ? "Desativar modo noturno" : "Ativar modo noturno"
    );
}

botaoModoNoturno.addEventListener("click", () => {

    const ativado = !document.body.classList.contains("tema-noturno");
    aplicarModoNoturno(ativado);

    try {
        localStorage.setItem(CHAVE_TEMA_NOTURNO, String(ativado));
    } catch (erro) {}
});

botaoSomenteNomes.addEventListener("click", () => {
    somenteNomes = !somenteNomes;
    atualizarPainel();
});

diminuirFonte.addEventListener("click", diminuirTamanhoFonte);

aumentarFonte.addEventListener("click", aumentarTamanhoFonte);

botaoFontes.addEventListener("click", abrirFontes);

fecharFontes.addEventListener("click", () => janelaFontes.close());

janelaFontes.addEventListener("click", (evento) => {
    // Clique fora da janela fecha.
    if (evento.target === janelaFontes) janelaFontes.close();
});

botaoHistorico.addEventListener("click", abrirHistorico);

botaoFontesHistorico.addEventListener("click", abrirFontesHistorico);

adicionarComentarioManual.addEventListener(
    "click",
    abrirCadastroComentarioManual
);

formComentarioManual.addEventListener(
    "submit",
    salvarComentarioManualmente
);

cancelarComentarioManual.addEventListener("click", () => {
    janelaComentarioManual.close();
});

fecharComentarioManual.addEventListener("click", () => {
    janelaComentarioManual.close();
});

janelaComentarioManual.addEventListener("click", evento => {
    if (evento.target === janelaComentarioManual) {
        janelaComentarioManual.close();
    }
});

janelaComentarioManual.addEventListener("close", () => {
    erroComentarioManual.textContent = "";
    salvarComentarioManual.disabled = false;
});

editarComentarioContexto.addEventListener("click", () => {
    const id = comentarioContextoId;
    fecharMenuContextoComentario();
    abrirEdicaoComentario(id);
});

restaurarComentarioContexto.addEventListener(
    "click",
    restaurarComentarioOriginalDaLista
);

apagarComentarioContexto.addEventListener(
    "click",
    excluirComentarioPermanentementeDaLista
);

document.addEventListener("click", evento => {
    if (!menuContextoComentario.contains(evento.target)) {
        fecharMenuContextoComentario();
    }
});

document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
        fecharMenuContextoComentario();
    }
});

formEdicaoComentario.addEventListener(
    "submit",
    salvarAlteracoesComentario
);

cancelarEdicaoComentario.addEventListener("click", () => {
    janelaEdicaoComentario.close();
});

fecharEdicaoComentario.addEventListener("click", () => {
    janelaEdicaoComentario.close();
});

janelaEdicaoComentario.addEventListener("click", evento => {
    if (evento.target === janelaEdicaoComentario) {
        janelaEdicaoComentario.close();
    }
});

janelaEdicaoComentario.addEventListener("close", () => {
    comentarioEmEdicaoId = null;
});

fecharHistorico.addEventListener("click", () => janelaHistorico.close());

janelaHistorico.addEventListener("close", fecharMenuContextoHistorico);

janelaHistorico.addEventListener("click", (evento) => {
    if (evento.target === janelaHistorico) {
        janelaHistorico.close();
        return;
    }

    if (!menuContextoHistorico.contains(evento.target)) {
        fecharMenuContextoHistorico();
    }
});

selecionarComentarioContexto.addEventListener("click", () => {

    const chave = chaveContextoHistorico;
    fecharMenuContextoHistorico();

    if (!chave) return;

    if (selecionadosHistorico.has(chave)) {
        selecionadosHistorico.delete(chave);
    } else {
        selecionadosHistorico.add(chave);
    }

    renderizarHistorico();
});

document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
        fecharMenuContextoHistorico();
    }
});

apagarHistoricoBotao.addEventListener(
    "click",
    apagarHistoricoSelecionadoOuTudo
);

exportarComentariosHistorico.addEventListener(
    "click",
    exportarHistoricoComoTexto
);

botaoDesfazer.addEventListener("click", desfazerExclusao);


/* =====================================
   INICIALIZAÇÃO
===================================== */

async function removerComentariosManuaisAoFechar() {

    try {
        const resultado = await chrome.storage.local.get(
            CHAVE_HISTORICO_COMENTARIOS
        );
        const historico = resultado[CHAVE_HISTORICO_COMENTARIOS];

        if (!Array.isArray(historico)) return;

        await chrome.storage.local.set({
            [CHAVE_HISTORICO_COMENTARIOS]: historico.filter(comentario => (
                comentario &&
                comentario.origem !== "manual" &&
                comentario.origem !== "whatsapp"
            ))
        });
    } catch (erro) {
        console.error("Erro ao remover comentários manuais:", erro);
    }
}

window.addEventListener("pagehide", removerComentariosManuaisAoFechar);

historicoPronto.then(removerComentariosManuaisAoFechar);

try {
    localStorage.removeItem("livechat_altura_cabecalho");
    aplicarModoNoturno(
        localStorage.getItem(CHAVE_TEMA_NOTURNO) === "true"
    );
} catch (erro) {}

atualizarPainel();

solicitarEstadoPlataformas();

chrome.runtime.sendMessage(
    { tipo: "PAINEL_INICIADO" },
    () => {
        void chrome.runtime.lastError;
    }
);