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
const botaoSomenteNomes = document.getElementById("botaoSomenteNomes");

const indicadorYoutube = document.getElementById("indicadorYoutube");
const indicadorFacebook = document.getElementById("indicadorFacebook");

const diminuirFonte = document.getElementById("diminuirFonte");
const aumentarFonte = document.getElementById("aumentarFonte");

const botaoPausa = document.getElementById("botaoPausa");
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

let comentarios = [];
let historicoExclusao = [];
let historicoComentarios = [];
let erroHistorico = "";
let selecionadosHistorico = new Set();
let apagandoHistorico = false;
let chaveContextoHistorico = "";

const historicoPronto = carregarHistoricoComentarios();

let totalRecebidos = 0;

let pausado = false;

let youtubeAtivo = true;
let facebookAtivo = true;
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
        return true;
    }

    if (origem === "youtube") {
        return youtubeAtivo;
    }

    if (origem === "facebook") {
        return facebookAtivo;
    }

    return false;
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

    const quantidadeExibida = comentarios.filter(comentario => {

        return plataformaAtiva(comentario.origem);

    }).length;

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
   ATUALIZAR BOTÃO DE PAUSA
===================================== */

function atualizarBotaoPausa() {

    botaoPausa.textContent = pausado ? "Continuar" : "Pausar";

    botaoPausa.classList.toggle("pausado", pausado);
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
    const separador = "\r\n\r\n---\r\n\r\n";
    const conteudo = "\uFEFFINTENÇÕES DE ORAÇÃO\r\n\r\n---\r\n\r\n" +
        comentariosOrdenados
            .map(comentario => (
                "Nome: " + comentario.nome + "\r\n" + comentario.texto
            ))
            .join(separador) +
        "\r\n\r\n---\r\n";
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
        selecionadosHistorico.clear();
        erroHistorico = "";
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

    historicoComentarios.forEach(comentario => {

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

    const origem = document.createElement("span");

    origem.className = "origem " + comentario.origem;

    const nomePlataforma = rotuloOrigemComentario(comentario.origem);

    origem.title = nomePlataforma;
    origem.setAttribute("aria-label", nomePlataforma);

    origem.textContent = nomePlataforma;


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

        if (comentario.horarioPlataforma !== null) {

            const aproximado = comentario.origem === "facebook";

            horario.dateTime =
                new Date(comentario.horarioPlataforma).toISOString();

            horario.textContent =
                (aproximado ? "≈ " : "") +
                formatarDataHora(comentario.horarioPlataforma, false);

            horario.title = aproximado
                ? "Horário aproximado, calculado a partir do tempo relativo do Facebook"
                : "Horário exibido pelo YouTube";

        } else {

            horario.dateTime = new Date(comentario.recebidoEm).toISOString();

            horario.textContent = formatarDataHora(comentario.recebidoEm);

            horario.title = "Horário em que o painel recebeu o comentário";
        }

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
    }
};

function criarLogoPlataforma(origem) {

    const logo = LOGOS_PLATAFORMAS[origem];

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

    historicoComentarios.forEach(comentario => {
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
        ? "Lives no histórico"
        : "Fontes dos comentários";
    fontesVazia.textContent = doHistorico
        ? "Nenhuma live registrada nos comentários do histórico."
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
                ? "Live sem fonte registrada"
                : "(sem título)"
        );

        const url = document.createElement("span");
        url.className = "url-fonte";
        url.textContent = fonte.url || (
            doHistorico ? "URL não registrada" : "(URL indisponível)"
        );
        if (fonte.url) {
            url.setAttribute("role", "link");
            url.setAttribute("tabindex", "0");
            url.title = "Abrir página da fonte";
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

    const comentariosVisiveis = comentarios.filter(comentario => {

        return plataformaAtiva(comentario.origem);

    });

    comentariosVisiveis.forEach(comentario => {

        const cartao = criarCartao(comentario);

        const indice = alturas[0] <= alturas[1] ? 0 : 1;

        colunas[indice].appendChild(cartao);

        alturas[indice] += cartao.offsetHeight;

    });


    /* MENSAGEM DE ESPERA */

    mensagemVazia.hidden = comentariosVisiveis.length > 0;

    if (pausado && comentariosVisiveis.length === 0) {

        mensagemVazia.textContent = "Recebimento pausado.";

    } else {

        mensagemVazia.textContent = "Aguardando novos comentários...";

    }


    listaComentarios.scrollTop = rolagem;

    atualizarContadores();
    atualizarIndicadores();
    atualizarDesfazer();
    atualizarBotaoPausa();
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

    if (pausado && origem !== "manual" && origem !== "whatsapp") {
        atualizarContadores();
        return;
    }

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

    adicionarCartao(novoComentario);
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
   PAUSAR E CONTINUAR
===================================== */

function alternarPausa() {

    pausado = !pausado;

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

botaoSomenteNomes.addEventListener("click", () => {
    somenteNomes = !somenteNomes;
    atualizarPainel();
});

diminuirFonte.addEventListener("click", diminuirTamanhoFonte);

aumentarFonte.addEventListener("click", aumentarTamanhoFonte);

botaoPausa.addEventListener("click", alternarPausa);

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

historicoPronto.then(() => {
    historicoComentarios
        .filter(comentario => (
            comentario.origem === "manual" ||
            comentario.origem === "whatsapp"
        ))
        .forEach(receberComentario);
});

atualizarPainel();

solicitarEstadoPlataformas();

chrome.runtime.sendMessage(
    { tipo: "PAINEL_INICIADO" },
    () => {
        void chrome.runtime.lastError;
    }
);