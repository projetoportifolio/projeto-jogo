
import { aleatorio, nome } from './sorteio.js';
import { perguntas } from './questionario.js';

// ELEMENTOS DO HTML

const telaInicial = document.querySelector(".tela-inicial");
const caixaPerguntas = document.querySelector(".caixa-perguntas");
const caixaAlternativas = document.querySelector(".caixa-alternativas");
const caixaResultado = document.querySelector(".caixa-resultado");
const caixaPausa = document.querySelector(".caixa-pausa");

const textoResultado = document.querySelector(".texto-resultado");
const tituloResultado = document.querySelector(".titulo-resultado");

const tituloPausa = document.querySelector(".titulo-pausa");
const textoPausa = document.querySelector(".texto-pausa");

const botaoIniciar = document.querySelector(".iniciar-btn");
const botaoJogarNovamente = document.querySelector(".novamente-btn");
const botaoContinuar = document.querySelector(".continuar-btn");
const botaoCreditos = document.querySelector(".creditos-btn");
const telaCreditos = document.querySelector(".tela-creditos");
const botaoVoltarInicio = document.querySelector(".voltar-inicio-btn");

// VERIFICAÇÃO DOS ELEMENTOS

const elementos = [
    telaInicial,
    caixaPerguntas,
    caixaAlternativas,
    caixaResultado,
    caixaPausa,
    textoResultado,
    tituloResultado,
    tituloPausa,
    textoPausa,
    botaoIniciar,
    botaoJogarNovamente,
    botaoContinuar,
    botaoCreditos,
    telaCreditos,
    botaoVoltarInicio
];

if (elementos.some(elemento => elemento === null)) {
    throw new Error("Erro: algum elemento do HTML não foi encontrado.");
}

// ESTADO DA PARTIDA

let atual = 0;
let historiaFinal = "";
let faseDaPartida = "inicio";

// EVENTOS

botaoIniciar.addEventListener("click", iniciaJogo);
botaoJogarNovamente.addEventListener("click", reiniciaJogo);
botaoContinuar.addEventListener("click", continuarPausa);
botaoCreditos.addEventListener("click", mostraCreditos);
botaoVoltarInicio.addEventListener("click", reiniciaJogo);

// INICIAR JOGO

function iniciaJogo() {

    reiniciaJogo();

    faseDaPartida = "jogando";

    telaInicial.style.display = "none";

    caixaPerguntas.style.display = "block";
    caixaAlternativas.style.display = "flex";

    mostraPergunta();
}

// REINICIAR JOGO

function reiniciaJogo() {

    atual = 0;
    historiaFinal = "";
    faseDaPartida = "inicio";

    caixaPerguntas.textContent = "";
    caixaAlternativas.replaceChildren();

    tituloResultado.textContent = "";
    textoResultado.textContent = "";

    tituloPausa.textContent = "PAUSA DE ESTUDO";
    textoPausa.textContent = "";

    botaoContinuar.textContent = "Continuar";
    botaoContinuar.style.display = "inline-block";

    telaInicial.style.display = "block";

    caixaPerguntas.style.display = "none";
    caixaAlternativas.style.display = "none";
    caixaResultado.style.display = "none";
    caixaPausa.style.display = "none";
    telaCreditos.style.display = "none";
    botaoCreditos.style.display = "none";
    botaoJogarNovamente.style.display = "inline-block";
}

// MOSTRAR PERGUNTA

function mostraPergunta() {

    const perguntaAtual = perguntas[atual];

    if (!perguntaAtual) {
        console.error("Pergunta não encontrada:", atual);
        return;
    }

    caixaPerguntas.textContent =
        perguntaAtual.enunciado.replace(/você/gi, nome);

    caixaAlternativas.replaceChildren();

    // POSIÇÕES 11 E 12 — PAUSA DE ESTUDO

    if (perguntaAtual.pausa === true) {

        caixaPerguntas.style.display = "none";
        caixaAlternativas.style.display = "none";

        caixaPausa.style.display = "block";

        tituloPausa.textContent = "PAUSA DE ESTUDO";
        textoPausa.textContent = perguntaAtual.enunciado;

        botaoContinuar.textContent = "Continuar";
        botaoContinuar.style.display = "inline-block";

        return;
    }

    caixaPausa.style.display = "none";

    caixaPerguntas.style.display = "block";
    caixaAlternativas.style.display = "flex";

    for (const alternativa of perguntaAtual.alternativas) {

        const botao = document.createElement("button");

        botao.type = "button";
        botao.textContent = alternativa.texto;

        botao.disabled = alternativa.disponivel === false;

        botao.addEventListener("click", function () {
            respostaSelecionada(alternativa);
        });

        caixaAlternativas.appendChild(botao);
    }
}

// PROCESSAR RESPOSTA

function respostaSelecionada(opcaoSelecionada) {

    if (faseDaPartida !== "jogando") {
        return;
    }

    // Alternativas indisponíveis não podem ser escolhidas.
    if (opcaoSelecionada.disponivel === false) {
        return;
    }

    if (opcaoSelecionada.tipo === "gameover") {
        const afirmacao = aleatorio(opcaoSelecionada.afirmacao);
        historiaFinal += afirmacao + " ";
        mostraGameOver(opcaoSelecionada.mensagem);
        return;
    }

    const destino = opcaoSelecionada.proxima;

    if (!Number.isInteger(destino) || perguntas[destino] === undefined) {
        console.error("Destino inválido:", destino);
        return;
    }

    const origem = perguntas[atual];
    const chegada = perguntas[destino];
    const mudouDeCaminho = origem.caminho !== chegada.caminho;

    // A primeira pergunta pode iniciar qualquer uma das narrativas.
    // Depois dela, só uma alternativa do tipo trocar pode mudar de caminho.
    if (atual !== 0 && mudouDeCaminho && opcaoSelecionada.tipo !== "trocar") {
        console.error("Mudança de caminho sem o tipo trocar.");
        return;
    }

    // Uma alternativa do tipo trocar deve apontar para outro caminho.
    if (opcaoSelecionada.tipo === "trocar" && !mudouDeCaminho) {
        console.error("A troca deve levar a outro caminho.");
        return;
    }

    const afirmacao = aleatorio(opcaoSelecionada.afirmacao);

    historiaFinal += afirmacao + " ";

    atual = destino;

    mostraPergunta();
}

// MOSTRAR GAME OVER

function mostraGameOver(mensagem) {

    faseDaPartida = "gameover";

    caixaPerguntas.style.display = "none";

    caixaAlternativas.replaceChildren();
    caixaAlternativas.style.display = "none";

    caixaPausa.style.display = "none";

    caixaResultado.style.display = "block";

    tituloResultado.textContent = "GAME OVER";

    textoResultado.textContent =
        mensagem +
        "\n\nSuas escolhas nesta tentativa:\n" +
        historiaFinal;

    botaoJogarNovamente.textContent = "Recomeçar do início";
    botaoJogarNovamente.style.display = "inline-block";
    botaoCreditos.style.display = "none";
    telaCreditos.style.display = "none";
}

// CONTINUAR PAUSA

function continuarPausa() {

    if (faseDaPartida !== "jogando") {
        return;
    }

    if (!perguntas[atual] || perguntas[atual].pausa !== true) {
        return;
    }

    mostraTheEnd();
}

// MOSTRAR THE END

function mostraTheEnd() {

    if (faseDaPartida !== "jogando") {
        return;
    }

    faseDaPartida = "vitoria";

    caixaPausa.style.display = "none";
    caixaResultado.style.display = "block";

    tituloResultado.textContent = "THE END";

    textoResultado.textContent =
        "Você concluiu a missão e refletiu sobre os usos responsáveis da inteligência artificial.\n\n" +
        "Seu percurso nesta partida:\n" +
        historiaFinal;

    botaoJogarNovamente.style.display = "none";
    botaoCreditos.style.display = "inline-block";
    telaCreditos.style.display = "none";
}

// MOSTRAR CRÉDITOS

function mostraCreditos() {

    if (faseDaPartida !== "vitoria") {
        return;
    }

    faseDaPartida = "creditos";

    telaInicial.style.display = "none";
    caixaPerguntas.style.display = "none";
    caixaAlternativas.style.display = "none";
    caixaResultado.style.display = "none";
    telaCreditos.style.display = "block";
}

// ESTADO INICIAL

reiniciaJogo();
