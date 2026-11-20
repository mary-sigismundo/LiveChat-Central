/*
 * LIVECHAT CENTRAL
 * Gerencia a comunicação entre as abas
 * do YouTube, Facebook e o painel.
 * Controla comentários duplicados.
 * Encaminha pedidos de expansão de comentários.
 */

const CHAVE_COMENTARIOS = "livechat_comentarios_processados";
const CHAVE_HISTORICO_COMENTARIOS = "livechat_historico_comentarios";
const CHAVE_HISTORICO_APAGADOS = "livechat_historico_comentarios_apagados";
const LIMITE_COMENTARIOS = 6000;
const VALIDADE_COMENTARIOS = 30 * 24 * 60 * 60 * 1000;

let filaDeProcessamento = Promise.resolve();


/* =====================================
   IDENTIFICAR PLATAFORMA
===================================== */

function identificarPlataforma(url) {
    if (!url) return null;

    try {
        const host = new URL(url).hostname.toLowerCase();

        if (host === "youtube.com" || host.endsWith(".youtube.com")) {
            return "youtube";
        }

        if (host === "facebook.com" || host.endsWith(".facebook.com")) {
            return "facebook";
        }
    } catch (erro) {
        return null;
    }

    return null;
}


/* =====================================
   CONSULTAR ESTADO DAS PLATAFORMAS
===================================== */

async function consultarEstadoPlataformas() {
    const abas = await chrome.tabs.query({});

    const estado = {
        youtube: false,
        facebook: false
    };

    for (const aba of abas) {
        const plataforma = identificarPlataforma(aba.url);

        if (plataforma) {
            estado[plataforma] = true;
        }
    }

    return estado;
}


/* =====================================
   ENVIAR AO PAINEL
===================================== */

function enviarAoPainel(mensagem) {
    return new Promise((resolve) => {
        chrome.runtime.sendMessage(mensagem, (resposta) => {
            if (chrome.runtime.lastError) {
                resolve(false);
                return;
            }

            resolve(Boolean(resposta && resposta.recebido));
        });
    });
}


/* =====================================
   ATUALIZAR ESTADO DO PAINEL
===================================== */

async function atualizarEstadoPainel() {
    try {
        const estado = await consultarEstadoPlataformas();

        enviarAoPainel({
            tipo: "ESTADO_PLATAFORMAS",
            youtube: estado.youtube,
            facebook: estado.facebook
        });
    } catch (erro) {
        // Evita interrupções durante alterações nas abas.
    }
}

function solicitarReleituraComentarios(aba) {
    if (
        !aba ||
        typeof aba.id !== "number" ||
        !identificarPlataforma(aba.url)
    ) {
        return;
    }

    chrome.tabs.sendMessage(
        aba.id,
        { tipo: "RELER_COMENTARIOS" },
        () => {
            if (chrome.runtime.lastError) {
                console.warn(
                    "Não foi possível solicitar releitura dos comentários:",
                    chrome.runtime.lastError.message
                );
            }
        }
    );
}


/* =====================================
   IDENTIFICADOR ALTERNATIVO
===================================== */

function gerarIdentificadorAlternativo(plataforma, nome, texto) {
    const conteudo = [
        plataforma,
        (nome || "").trim().toLowerCase(),
        (texto || "").trim().toLowerCase()
    ].join("|");

    let hash = 2166136261;

    for (let i = 0; i < conteudo.length; i++) {
        hash ^= conteudo.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return plataforma + ":fallback:" + (hash >>> 0).toString(16);
}


/* =====================================
   VALIDAR HORÁRIO DA PLATAFORMA
===================================== */

function validarHorario(valor) {
    if (typeof valor !== "number" || !Number.isFinite(valor)) {
        return null;
    }

    const agora = Date.now();

    // Rejeita horários no futuro (além de 5 min) ou com mais de 1 ano.
    if (valor > agora + 5 * 60 * 1000) return null;
    if (valor < agora - 365 * 24 * 60 * 60 * 1000) return null;

    return valor;
}


/* =====================================
   VALIDAR PARTES DA MENSAGEM
===================================== */

function validarPartes(valor) {
    if (!Array.isArray(valor)) return [];

    const partes = [];

    for (const parte of valor) {
        if (!parte || typeof parte !== "object") continue;

        if (parte.tipo === "texto" && typeof parte.valor === "string") {
            partes.push({ tipo: "texto", valor: parte.valor });
        } else if (
            (parte.tipo === "imagem" ||
                parte.tipo === "gif" ||
                parte.tipo === "video") &&
            typeof parte.src === "string" &&
            /^https:\/\//i.test(parte.src)
        ) {
            partes.push(
                parte.tipo === "video"
                    ? { tipo: "video", src: parte.src }
                    : {
                        tipo: parte.tipo,
                        src: parte.src,
                        alt: typeof parte.alt === "string" ? parte.alt : ""
                    }
            );
        }
    }

    return partes;
}


/* =====================================
   REGISTRAR COMENTÁRIO
===================================== */

async function registrarComentario(id) {
    const agora = Date.now();

    const resultado = await chrome.storage.local.get(
        CHAVE_COMENTARIOS
    );

    const registros = resultado[CHAVE_COMENTARIOS] || {};

    for (const [chave, horario] of Object.entries(registros)) {
        if (
            typeof horario !== "number" ||
            agora - horario > VALIDADE_COMENTARIOS
        ) {
            delete registros[chave];
        }
    }

    if (registros[id]) {
        await chrome.storage.local.set({
            [CHAVE_COMENTARIOS]: registros
        });

        return false;
    }

    registros[id] = agora;

    const entradas = Object.entries(registros)
        .sort((a, b) => b[1] - a[1]);

    const limitadas = Object.fromEntries(
        entradas.slice(0, LIMITE_COMENTARIOS)
    );

    await chrome.storage.local.set({
        [CHAVE_COMENTARIOS]: limitadas
    });

    return true;
}


/* =====================================
   HISTÓRICO PERSISTENTE DE COMENTÁRIOS
===================================== */

async function registrarNoHistorico(comentario) {

    const resultado = await chrome.storage.local.get(
        [CHAVE_HISTORICO_COMENTARIOS, CHAVE_HISTORICO_APAGADOS]
    );

    const historico = Array.isArray(
        resultado[CHAVE_HISTORICO_COMENTARIOS]
    )
        ? resultado[CHAVE_HISTORICO_COMENTARIOS]
        : [];
    const apagados = Array.isArray(
        resultado[CHAVE_HISTORICO_APAGADOS]
    )
        ? resultado[CHAVE_HISTORICO_APAGADOS]
        : [];
    const chaveComentario = JSON.stringify([
        comentario.origem,
        comentario.idOriginal
    ]);

    if (apagados.some(registro => (
        registro &&
        JSON.stringify([registro.origem, registro.idOriginal]) ===
            chaveComentario
    ))) return;

    const existente = historico.find(registro => (
        registro &&
        registro.origem === comentario.origem &&
        registro.idOriginal === comentario.idOriginal
    ));

    if (existente) {
        let registroAtualizado = existente;
        const possuiNovaFonte = (
            (!existente.urlAba && comentario.urlAba) ||
            (!existente.tituloAba && comentario.tituloAba)
        );

        if (possuiNovaFonte) {
            registroAtualizado = {
                ...existente,
                urlAba: existente.urlAba || comentario.urlAba || "",
                tituloAba: existente.tituloAba || comentario.tituloAba || ""
            };
            historico[historico.indexOf(existente)] = registroAtualizado;

            await chrome.storage.local.set({
                [CHAVE_HISTORICO_COMENTARIOS]: historico
            });
        }

        const comentarioComFonte = {
            ...comentario,
            urlAba: registroAtualizado.urlAba || comentario.urlAba || "",
            tituloAba: registroAtualizado.tituloAba || comentario.tituloAba || ""
        };

        return existente.editadoManualmente || existente.conteudoRestaurado
            ? {
                ...comentarioComFonte,
                nome: existente.nome,
                texto: existente.texto,
                partes: existente.partes,
                recebidoEm: existente.recebidoEm,
                podeExpandir: false,
                conteudoOriginal: existente.conteudoOriginal || null,
                conteudoRestaurado: Boolean(existente.conteudoRestaurado),
                editadoManualmente: Boolean(existente.editadoManualmente)
            }
            : comentarioComFonte;
    }

    historico.push(comentario);

    await chrome.storage.local.set({
        [CHAVE_HISTORICO_COMENTARIOS]: historico
    });

    return comentario;
}


async function comentarioFoiExcluidoPermanentemente(origem, idOriginal) {

    const resultado = await chrome.storage.local.get(
        CHAVE_HISTORICO_APAGADOS
    );
    const apagados = resultado[CHAVE_HISTORICO_APAGADOS];

    return Array.isArray(apagados) && apagados.some(registro => (
        registro &&
        registro.origem === origem &&
        registro.idOriginal === idOriginal
    ));
}


async function atualizarHistoricoFacebook(comentario) {

    const resultado = await chrome.storage.local.get(
        CHAVE_HISTORICO_COMENTARIOS
    );

    const historico = resultado[CHAVE_HISTORICO_COMENTARIOS];

    if (!Array.isArray(historico)) return;

    const registro = historico.find(item => (
        item &&
        item.origem === "facebook" &&
        item.idOriginal === comentario.idOriginal
    ));

    if (
        !registro ||
        registro.editadoManualmente ||
        registro.conteudoRestaurado
    ) return;

    registro.nome = comentario.nome || registro.nome;
    registro.texto = comentario.texto;
    registro.partes = comentario.partes;

    await chrome.storage.local.set({
        [CHAVE_HISTORICO_COMENTARIOS]: historico
    });
}


function editarComentarioPainel(mensagem, remetente, responder) {

    if (!mensagemVeioDoPainel(remetente)) {
        responder({ ok: false, erro: "Solicitação não autorizada." });
        return;
    }

    const dados = mensagem.comentario;

    if (
        !dados ||
        !["youtube", "facebook", "manual", "whatsapp"].includes(dados.origem) ||
        typeof dados.idOriginal !== "string" ||
        !dados.idOriginal ||
        typeof dados.nome !== "string" ||
        !dados.nome.trim() ||
        typeof dados.texto !== "string" ||
        (
            !dados.texto.trim() &&
            !validarPartes(dados.partes).some(parte => (
                parte.tipo === "imagem" ||
                parte.tipo === "gif" ||
                parte.tipo === "video"
            ))
        )
    ) {
        responder({ ok: false, erro: "Os dados editados são inválidos." });
        return;
    }

    const comentarioEditado = {
        origem: dados.origem,
        idOriginal: dados.idOriginal,
        nome: dados.nome.trim().slice(0, 200),
        texto: dados.texto.trim(),
        partes: [
            ...(dados.texto.trim()
                ? [{ tipo: "texto", valor: dados.texto.trim() }]
                : []),
            ...validarPartes(dados.partes).filter(parte => (
                parte.tipo !== "texto"
            ))
        ],
        editadoManualmente: true
    };

    filaDeProcessamento = filaDeProcessamento
        .then(async () => {

            if (await comentarioFoiExcluidoPermanentemente(
                comentarioEditado.origem,
                comentarioEditado.idOriginal
            )) {
                responder({
                    ok: false,
                    erro: "Este comentário já foi excluído permanentemente."
                });
                return;
            }

            const resultado = await chrome.storage.local.get(
                CHAVE_HISTORICO_COMENTARIOS
            );
            const historico = resultado[CHAVE_HISTORICO_COMENTARIOS];
            const registro = Array.isArray(historico)
                ? historico.find(item => (
                    item &&
                    item.origem === comentarioEditado.origem &&
                    item.idOriginal === comentarioEditado.idOriginal
                ))
                : null;

            if (!registro) {
                responder({
                    ok: false,
                    erro: "O comentário não foi encontrado no histórico."
                });
                return;
            }

            if (!registro.conteudoOriginal && !registro.editadoManualmente) {
                registro.conteudoOriginal = {
                    nome: registro.nome || "",
                    texto: typeof registro.texto === "string"
                        ? registro.texto
                        : "",
                    partes: validarPartes(registro.partes)
                };
            }

            if (registro) {
                registro.nome = comentarioEditado.nome;
                registro.texto = comentarioEditado.texto;
                registro.partes = comentarioEditado.partes;
                registro.editadoManualmente = true;
                registro.conteudoRestaurado = false;
                delete registro.nomeUsuario;

                await chrome.storage.local.set({
                    [CHAVE_HISTORICO_COMENTARIOS]: historico
                });
            }

            responder({
                ok: true,
                comentario: {
                    ...comentarioEditado,
                    conteudoOriginal: registro.conteudoOriginal || null
                },
                historicoAtualizado: true
            });
        })
        .catch(erro => {
            console.error("Erro ao editar comentário:", erro);
            responder({
                ok: false,
                erro: "Não foi possível salvar as alterações."
            });
        });
}


function restaurarComentarioOriginalPainel(mensagem, remetente, responder) {

    if (!mensagemVeioDoPainel(remetente)) {
        responder({ ok: false, erro: "Solicitação não autorizada." });
        return;
    }

    const dados = mensagem.comentario;

    if (
        !dados ||
        !["youtube", "facebook", "manual", "whatsapp"].includes(dados.origem) ||
        typeof dados.idOriginal !== "string" ||
        !dados.idOriginal
    ) {
        responder({ ok: false, erro: "Comentário inválido." });
        return;
    }

    filaDeProcessamento = filaDeProcessamento
        .then(async () => {
            const resultado = await chrome.storage.local.get(
                CHAVE_HISTORICO_COMENTARIOS
            );
            const historico = resultado[CHAVE_HISTORICO_COMENTARIOS];
            const registro = Array.isArray(historico)
                ? historico.find(item => (
                    item &&
                    item.origem === dados.origem &&
                    item.idOriginal === dados.idOriginal
                ))
                : null;

            if (!registro || !registro.conteudoOriginal) {
                responder({
                    ok: false,
                    erro: "Não há uma cópia original disponível para este comentário."
                });
                return;
            }

            registro.nome = registro.conteudoOriginal.nome;
            registro.texto = registro.conteudoOriginal.texto;
            registro.partes = validarPartes(
                registro.conteudoOriginal.partes
            );
            registro.editadoManualmente = false;
            registro.conteudoRestaurado = true;
            delete registro.conteudoOriginal;
            delete registro.nomeUsuario;

            await chrome.storage.local.set({
                [CHAVE_HISTORICO_COMENTARIOS]: historico
            });

            responder({
                ok: true,
                comentario: {
                    origem: registro.origem,
                    idOriginal: registro.idOriginal,
                    nome: registro.nome,
                    texto: registro.texto,
                    partes: registro.partes,
                    recebidoEm: registro.recebidoEm,
                    horarioPlataforma: registro.horarioPlataforma
                }
            });
        })
        .catch(erro => {
            console.error("Erro ao restaurar comentário original:", erro);
            responder({
                ok: false,
                erro: "Não foi possível restaurar o comentário original."
            });
        });
}


function adicionarComentarioManual(mensagem, remetente, responder) {

    if (!mensagemVeioDoPainel(remetente)) {
        responder({ ok: false, erro: "Solicitação não autorizada." });
        return;
    }

    const dados = mensagem.comentario;

    if (
        !dados ||
        (dados.origem !== "manual" && dados.origem !== "whatsapp") ||
        typeof dados.nome !== "string" ||
        !dados.nome.trim() ||
        typeof dados.texto !== "string" ||
        !dados.texto.trim()
    ) {
        responder({ ok: false, erro: "Preencha o nome e o comentário." });
        return;
    }

    filaDeProcessamento = filaDeProcessamento
        .then(async () => {
            const idOriginal = dados.origem + ":" + (
                typeof crypto.randomUUID === "function"
                    ? crypto.randomUUID()
                    : Date.now() + ":" + Math.random().toString(36).slice(2)
            );
            const comentario = {
                id: idOriginal,
                idOriginal,
                origem: dados.origem,
                nome: dados.nome.trim().slice(0, 200),
                texto: dados.texto.trim(),
                partes: [{ tipo: "texto", valor: dados.texto.trim() }],
                horarioPlataforma: null,
                recebidoEm: Date.now()
            };

            await registrarNoHistorico(comentario);
            responder({ ok: true, comentario });
        })
        .catch(erro => {
            console.error("Erro ao adicionar comentário manual:", erro);
            responder({
                ok: false,
                erro: "Não foi possível salvar o comentário."
            });
        });
}


function excluirComentarioPermanentemente(mensagem, remetente, responder) {

    if (!mensagemVeioDoPainel(remetente)) {
        responder({ ok: false, erro: "Solicitação não autorizada." });
        return;
    }

    const comentario = mensagem.comentario;

    if (
        !comentario ||
        !["youtube", "facebook", "manual", "whatsapp"].includes(comentario.origem) ||
        typeof comentario.idOriginal !== "string" ||
        !comentario.idOriginal
    ) {
        responder({ ok: false, erro: "Comentário inválido." });
        return;
    }

    filaDeProcessamento = filaDeProcessamento
        .then(async () => {

            const resultado = await chrome.storage.local.get(
                [CHAVE_HISTORICO_COMENTARIOS, CHAVE_HISTORICO_APAGADOS]
            );
            const historico = Array.isArray(
                resultado[CHAVE_HISTORICO_COMENTARIOS]
            )
                ? resultado[CHAVE_HISTORICO_COMENTARIOS]
                : [];
            const apagados = Array.isArray(
                resultado[CHAVE_HISTORICO_APAGADOS]
            )
                ? resultado[CHAVE_HISTORICO_APAGADOS]
                : [];
            const restante = historico.filter(item => !(
                item &&
                item.origem === comentario.origem &&
                item.idOriginal === comentario.idOriginal
            ));

            if (!apagados.some(item => (
                item &&
                item.origem === comentario.origem &&
                item.idOriginal === comentario.idOriginal
            ))) {
                apagados.push({
                    origem: comentario.origem,
                    idOriginal: comentario.idOriginal
                });
            }

            await chrome.storage.local.set({
                [CHAVE_HISTORICO_COMENTARIOS]: restante,
                [CHAVE_HISTORICO_APAGADOS]: apagados
            });

            responder({ ok: true });
        })
        .catch(erro => {
            console.error(
                "Erro ao excluir comentário permanentemente:",
                erro
            );
            responder({
                ok: false,
                erro: "Não foi possível excluir o comentário permanentemente."
            });
        });
}


/* =====================================
   REMOVER REGISTRO
===================================== */

async function removerRegistro(id) {
    const resultado = await chrome.storage.local.get(
        CHAVE_COMENTARIOS
    );

    const registros = resultado[CHAVE_COMENTARIOS] || {};

    delete registros[id];

    await chrome.storage.local.set({
        [CHAVE_COMENTARIOS]: registros
    });
}


/* =====================================
   REINICIAR CAPTURA
===================================== */

async function reiniciarCaptura() {
    await chrome.storage.local.remove(CHAVE_COMENTARIOS);

    const abas = await chrome.tabs.query({});

    for (const aba of abas) {
        solicitarReleituraComentarios(aba);
    }
}


/* =====================================
   VALIDAR PAINEL
===================================== */

function mensagemVeioDoPainel(remetente) {
    if (!remetente || remetente.id !== chrome.runtime.id) {
        return false;
    }

    const urlPainel = chrome.runtime.getURL("dashboard.html");

    return Boolean(
        remetente.url &&
        remetente.url.startsWith(urlPainel)
    );
}


/* =====================================
   APAGAR COMENTÁRIOS DO HISTÓRICO
===================================== */

function apagarHistoricoComentarios(mensagem, remetente, responder) {

    if (!mensagemVeioDoPainel(remetente)) {
        responder({ ok: false, erro: "Solicitação não autorizada." });
        return;
    }

    if (
        typeof mensagem.apagarTudo !== "boolean" ||
        !Array.isArray(mensagem.comentarios) ||
        (!mensagem.apagarTudo && mensagem.comentarios.length === 0)
    ) {
        responder({ ok: false, erro: "Seleção de comentários inválida." });
        return;
    }

    const identificadores = new Set();

    for (const comentario of mensagem.comentarios) {
        if (
            !comentario ||
            !["youtube", "facebook", "manual", "whatsapp"].includes(comentario.origem) ||
            typeof comentario.idOriginal !== "string" ||
            !comentario.idOriginal
        ) {
            responder({ ok: false, erro: "Seleção de comentários inválida." });
            return;
        }

        identificadores.add(JSON.stringify([
            comentario.origem,
            comentario.idOriginal
        ]));
    }

    filaDeProcessamento = filaDeProcessamento
        .then(async () => {

            const resultado = await chrome.storage.local.get(
                [CHAVE_HISTORICO_COMENTARIOS, CHAVE_HISTORICO_APAGADOS]
            );
            const historico = Array.isArray(
                resultado[CHAVE_HISTORICO_COMENTARIOS]
            )
                ? resultado[CHAVE_HISTORICO_COMENTARIOS]
                : [];
            const registrosApagados = Array.isArray(
                resultado[CHAVE_HISTORICO_APAGADOS]
            )
                ? resultado[CHAVE_HISTORICO_APAGADOS]
                : [];
            const registrosRemovidos = mensagem.apagarTudo
                ? historico
                : historico.filter(comentario => (
                    comentario &&
                    identificadores.has(JSON.stringify([
                        comentario.origem,
                        comentario.idOriginal
                    ]))
                ));
            const chavesApagadas = new Set(
                registrosApagados
                    .filter(Boolean)
                    .map(comentario => JSON.stringify([
                        comentario.origem,
                        comentario.idOriginal
                    ]))
            );

            registrosRemovidos.forEach(comentario => {
                if (
                    comentario &&
                    typeof comentario.idOriginal === "string" &&
                    ["youtube", "facebook", "manual", "whatsapp"].includes(
                        comentario.origem
                    )
                ) {
                    chavesApagadas.add(JSON.stringify([
                        comentario.origem,
                        comentario.idOriginal
                    ]));
                }
            });

            const restante = mensagem.apagarTudo
                ? []
                : historico.filter(comentario => (
                    !comentario ||
                    !identificadores.has(JSON.stringify([
                        comentario.origem,
                        comentario.idOriginal
                    ]))
                ));
            const quantidadeApagada = historico.length - restante.length;

            await chrome.storage.local.set({
                [CHAVE_HISTORICO_COMENTARIOS]: restante,
                [CHAVE_HISTORICO_APAGADOS]: Array.from(chavesApagadas)
                    .map(chave => {
                        const [origem, idOriginal] = JSON.parse(chave);
                        return { origem, idOriginal };
                    })
            });

            responder({ ok: true, apagados: quantidadeApagada });
        })
        .catch(erro => {
            console.error("Erro ao apagar comentários do histórico:", erro);
            responder({
                ok: false,
                erro: "Não foi possível apagar os comentários do histórico."
            });
        });
}


/* =====================================
   EXPANDIR COMENTÁRIO NO FACEBOOK
===================================== */

function encaminharExpansaoFacebook(mensagem, remetente, responder) {

    if (!mensagemVeioDoPainel(remetente)) {
        responder({ ok: false });
        return;
    }

    const tabId = mensagem.tabId;
    const frameId = mensagem.frameId;

    if (
        typeof tabId !== "number" ||
        typeof mensagem.idOriginal !== "string" ||
        !mensagem.idOriginal
    ) {
        responder({ ok: false });
        return;
    }

    const dados = {
        tipo: "EXPANDIR_COMENTARIO_FACEBOOK",
        idOriginal: mensagem.idOriginal,
        idFacebook: mensagem.idFacebook || "",
        nome: mensagem.nome || "",
        texto: mensagem.texto || ""
    };

    const opcoes = {};

    if (typeof frameId === "number") {
        opcoes.frameId = frameId;
    }

    chrome.tabs.sendMessage(
        tabId,
        dados,
        opcoes,
        (resposta) => {

            if (chrome.runtime.lastError) {
                responder({
                    ok: false,
                    erro: chrome.runtime.lastError.message
                });

                return;
            }

            responder(resposta || { ok: false });

        }
    );
}


/* =====================================
   RECEBER ATUALIZAÇÃO DO FACEBOOK
===================================== */

function receberAtualizacaoFacebook(mensagem, remetente, responder) {

    const plataforma = identificarPlataforma(
        remetente.tab?.url
    );

    if (plataforma !== "facebook") {
        responder({ ok: false });
        return;
    }

    const dados = mensagem.comentario;

    if (
        !dados ||
        typeof dados.idOriginal !== "string" ||
        !dados.idOriginal ||
        typeof dados.texto !== "string" ||
        (
            !dados.texto.trim() &&
            !validarPartes(dados.partes).some(parte => (
                parte.tipo === "imagem" ||
                parte.tipo === "gif" ||
                parte.tipo === "video"
            ))
        )
    ) {
        responder({ ok: false });
        return;
    }

    let comentario = {
        idOriginal: dados.idOriginal,
        idFacebook: dados.idFacebook || "",
        nome: dados.nome || "Usuário",
        texto: dados.texto.trim(),
        partes: validarPartes(dados.partes),
        podeExpandir: Boolean(dados.podeExpandir)
    };

    filaDeProcessamento = filaDeProcessamento
        .then(async () => {
            await atualizarHistoricoFacebook(comentario);

            const entregue = await enviarAoPainel({
                tipo: "ATUALIZAR_COMENTARIO_FACEBOOK",
                comentario
            });

            responder({ ok: entregue });
        })
        .catch(erro => {
            console.error(
                "Erro ao atualizar comentário no histórico:",
                erro
            );
            responder({ ok: false });
        });
}


/* =====================================
   EVENTOS DAS ABAS
===================================== */

chrome.tabs.onCreated.addListener(atualizarEstadoPainel);

chrome.tabs.onUpdated.addListener((tabId, changeInfo, aba) => {
    if (changeInfo.status === "complete") {
        solicitarReleituraComentarios(aba);
    }

    if (changeInfo.url || changeInfo.status === "complete") {
        atualizarEstadoPainel();
    }
});

chrome.tabs.onRemoved.addListener(atualizarEstadoPainel);


/* =====================================
   ABRIR PAINEL
===================================== */

chrome.action.onClicked.addListener(async () => {

    const url = chrome.runtime.getURL("dashboard.html");

    const abas = await chrome.tabs.query({});

    const painelExistente = abas.find(
        aba => aba.url === url
    );

    if (painelExistente) {

        await chrome.tabs.update(painelExistente.id, {
            active: true
        });

        return;
    }

    await chrome.tabs.create({
        url,
        active: true
    });

});


/* =====================================
   RECEBER MENSAGENS
===================================== */

chrome.runtime.onMessage.addListener(
    (mensagem, remetente, responder) => {

        if (!mensagem || !mensagem.tipo) return;


        /* ESTADO DAS PLATAFORMAS */

        if (mensagem.tipo === "SOLICITAR_ESTADO_PLATAFORMAS") {

            consultarEstadoPlataformas()
                .then(responder)
                .catch(() => {
                    responder({
                        youtube: false,
                        facebook: false
                    });
                });

            return true;
        }


        /* PAINEL INICIADO */

        if (mensagem.tipo === "PAINEL_INICIADO") {

            filaDeProcessamento = filaDeProcessamento
                .then(reiniciarCaptura)
                .catch(() => {});

            responder({ ok: true });

            return;
        }

        /* APAGAR COMENTÁRIOS DO HISTÓRICO */

        if (mensagem.tipo === "APAGAR_HISTORICO_COMENTARIOS") {
            apagarHistoricoComentarios(mensagem, remetente, responder);
            return true;
        }

        if (mensagem.tipo === "EDITAR_COMENTARIO_PAINEL") {
            editarComentarioPainel(mensagem, remetente, responder);
            return true;
        }

        if (mensagem.tipo === "RESTAURAR_COMENTARIO_ORIGINAL") {
            restaurarComentarioOriginalPainel(mensagem, remetente, responder);
            return true;
        }

        if (mensagem.tipo === "ADICIONAR_COMENTARIO_MANUAL") {
            adicionarComentarioManual(mensagem, remetente, responder);
            return true;
        }

        if (mensagem.tipo === "EXCLUIR_COMENTARIO_PERMANENTEMENTE") {
            excluirComentarioPermanentemente(mensagem, remetente, responder);
            return true;
        }


        /* PEDIDO DE EXPANSÃO DO FACEBOOK */

        if (
            mensagem.tipo === "EXPANDIR_COMENTARIO_FACEBOOK"
        ) {

            encaminharExpansaoFacebook(
                mensagem,
                remetente,
                responder
            );

            return true;
        }


        /* ATUALIZAÇÃO DE COMENTÁRIO DO FACEBOOK */

        if (
            mensagem.tipo === "ATUALIZAR_COMENTARIO_FACEBOOK"
        ) {

            receberAtualizacaoFacebook(
                mensagem,
                remetente,
                responder
            );

            return true;
        }


        /* NOVOS COMENTÁRIOS */

        if (
            mensagem.tipo !== "NOVO_COMENTARIO_YOUTUBE" &&
            mensagem.tipo !== "NOVO_COMENTARIO_FACEBOOK"
        ) {
            return;
        }

        const plataformaEsperada =
            mensagem.tipo === "NOVO_COMENTARIO_YOUTUBE"
                ? "youtube"
                : "facebook";

        const plataformaReal = identificarPlataforma(
            remetente.tab?.url
        );

        if (plataformaReal !== plataformaEsperada) {
            responder({ ok: false });
            return;
        }

        const dados = mensagem.comentario;

        const partes = validarPartes(dados && dados.partes);
        const textoRecebido = typeof (dados && dados.texto) === "string"
            ? dados.texto.trim()
            : "";

        if (
            !dados ||
            (
                !textoRecebido &&
                !partes.some(parte => (
                    parte.tipo === "imagem" ||
                    parte.tipo === "gif" ||
                    parte.tipo === "video"
                ))
            )
        ) {
            responder({ ok: false });
            return;
        }

        const nome = (
            typeof dados.nome === "string" && dados.nome.trim()
                ? dados.nome.trim()
                : "Usuário"
        );

        const texto = textoRecebido;

        const id = (
            typeof dados.id === "string" && dados.id.trim()
                ? dados.id.trim()
                : gerarIdentificadorAlternativo(
                    plataformaEsperada,
                    nome,
                    texto
                )
        );


        /* PROCESSAMENTO EM FILA */

        filaDeProcessamento = filaDeProcessamento
            .then(async () => {

                let comentario = {
                    id,
                    idOriginal: id,
                    idFacebook: dados.idFacebook || "",
                    nome,
                    texto,
                    partes,
                    origem: plataformaEsperada,
                    horarioPlataforma: validarHorario(dados.horario),
                    recebidoEm: Date.now(),
                    urlAba: remetente.tab.url || "",
                    tituloAba: remetente.tab.title || ""
                };

                if (await comentarioFoiExcluidoPermanentemente(
                    plataformaEsperada,
                    id
                )) {
                    responder({
                        ok: true,
                        duplicado: true,
                        excluidoPermanentemente: true
                    });
                    return;
                }

                comentario = await registrarNoHistorico(comentario) || comentario;

                const novo = await registrarComentario(id);

                if (!novo) {
                    responder({
                        ok: true,
                        duplicado: true
                    });

                    return;
                }

                const entregue = await enviarAoPainel({
                    tipo: "NOVO_COMENTARIO",
                    comentario: {
                        ...comentario,
                        horario: comentario.horarioPlataforma,

                        podeExpandir: Boolean(dados.podeExpandir),

                        // Guarda a aba que originou o comentário.
                        tabId: remetente.tab.id,

                        // Página da aba, exibida na lista de fontes do painel.
                        urlAba: remetente.tab.url || "",
                        tituloAba: remetente.tab.title || "",

                        // Guarda o quadro correto, quando existir.
                        frameId: remetente.frameId
                    }
                });

                if (!entregue) {

                    await removerRegistro(id);

                    responder({ ok: false });

                    return;
                }

                responder({
                    ok: true,
                    duplicado: false
                });

            })
            .catch(erro => {
                console.error("Erro ao registrar comentário no histórico:", erro);
                responder({ ok: false });
            });

        return true;
    }
);


/* =====================================
   INICIALIZAÇÃO
===================================== */

atualizarEstadoPainel();