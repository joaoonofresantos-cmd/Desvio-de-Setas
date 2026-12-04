// ============================================================================
// JOGO: DESVIO (Modo Reflexo em Cadeia & QTE Progressivo)
// Autor: João Onofre (9º ano B)
// ============================================================================

(function () {
  "use strict";

  const containerJogo = document.getElementById("containerJogo");
  const canvas = document.getElementById("telaJogo");
  const ctx = canvas.getContext("2d");

  const textoVidas = document.getElementById("textoVidas");
  const textoOnda = document.getElementById("textoOnda");
  const textoSerie = document.getElementById("textoSerie");
  const textoMoedas = document.getElementById("textoMoedas");
  const textoPontos = document.getElementById("textoPontos");

  const textoMateriaAtual = document.getElementById("textoMateriaAtual");
  const textoPergunta = document.getElementById("textoPergunta");
  const textoFeedback = document.getElementById("textoFeedback");

  const telaInicio = document.getElementById("telaInicio");
  const telaLoja = document.getElementById("telaLoja");
  const telaFim = document.getElementById("telaFim");

  const resumoOndaLoja = document.getElementById("resumoOndaLoja");
  const moedasLoja = document.getElementById("moedasLoja");
  const btnComprarVida = document.getElementById("btnComprarVida");
  const btnComprarLentidao = document.getElementById("btnComprarLentidao");
  const btnComprarEscudoLargo = document.getElementById("btnComprarEscudoLargo");
  const btnProximaOnda = document.getElementById("btnProximaOnda");

  const tituloFim = document.getElementById("tituloFim");
  const mensagemFim = document.getElementById("mensagemFim");
  const pontosFinais = document.getElementById("pontosFinais");
  const ondaFinal = document.getElementById("ondaFinal");
  const btnJogarNovamente = document.getElementById("btnJogarNovamente");

  const botoesMateria = document.querySelectorAll(".botao-materia");
  const botoesDirecao = document.querySelectorAll(".botao-direcao");

  const prefereMenosAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SERIES_POR_ONDA = [
    "Fase 1", "Fase 2", "Fase 3", "Fase 4", "Fase 5", "Fase 6", "Fase 7", "Fase 8"
  ];

  const DIRECOES = ["cima", "direita", "baixo", "esquerda"];
  const ANGULO_POR_DIRECAO = {
    cima: -Math.PI / 2,
    direita: 0,
    baixo: Math.PI / 2,
    esquerda: Math.PI
  };

  const estado = {
    rodando: false,
    pausadoNaLoja: false,
    modoQTE: false,
    ondaAtual: 1,
    totalOndas: 8,
    vidas: 3,
    vidasMaximas: 5,
    moedas: 0,
    pontos: 0,
    sequenciaAcertos: 0,
    errosAcumulados: 0,
    vezesMorreu: 0, // Conta quantas vezes caiu no QTE para acelerar a penalidade
    bonusLentidao: 0,
    escudoReforcado: false,
    direcaoEscudo: "cima",
    ataquesNaOnda: 0,
    totalAtaquesOnda: 6,
    ataqueAtivo: null,
    qteValorBarra: 0,
    qteMinimo: -10,
    qteMaximo: 10,
    qteAlvos: [],
    tempoInicioPartida: 0,
    ultimoFrame: 0,
    tempoTremor: 0,
    tempoFlashCor: 0,
    tipoFlash: ""
  };

  function notificarPortal(mensagem) {
    try { window.parent.postMessage(mensagem, "*"); } catch (e) {}
  }

  function enviarAlturaParaPortal() {
    const altura = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    notificarPortal({ type: "vrgame:resize", height: altura });
  }

  window.addEventListener("message", function (e) {
    if (e.data && e.data.type === "vrgame:theme") {
      if (e.data.theme === "light" || e.data.theme === "claro") {
        document.body.classList.add("tema-claro");
      } else {
        document.body.classList.remove("tema-claro");
      }
    }
  });

  window.addEventListener("resize", enviarAlturaParaPortal);

  function atualizarPainelStatus() {
    textoVidas.textContent = "❤️".repeat(Math.max(0, estado.vidas)) || "💔";
    textoOnda.textContent = estado.ondaAtual + " / " + estado.totalOndas;
    textoSerie.textContent = SERIES_POR_ONDA[estado.ondaAtual - 1] || "Fase 8";
    textoMoedas.textContent = "🪙 " + estado.moedas;
    textoPontos.textContent = String(estado.pontos);
  }

  function mostrarFeedback(texto, tipo) {
    textoFeedback.textContent = texto;
    textoFeedback.className = "explicacao-rapida";
    if (tipo === "acerto") textoFeedback.classList.add("acerto");
    if (tipo === "erro") textoFeedback.classList.add("erro");
  }

  function ativarEfeitoVisual(tipo) {
    estado.tipoFlash = tipo;
    estado.tempoFlashCor = 0.45;
    containerJogo.classList.remove("estado-dano", "estado-frenetico");
    if (tipo === "dano") {
      containerJogo.classList.add("estado-dano");
      if (!prefereMenosAnimacao) estado.tempoTremor = 0.25;
    } else if (tipo === "frenetico") {
      containerJogo.classList.add("estado-frenetico");
    }
  }

  function mudarDirecaoEscudo(novaDirecao) {
    if (!DIRECOES.includes(novaDirecao)) return;
    estado.direcaoEscudo = novaDirecao;
    botoesDirecao.forEach(function (botao) {
      if (botao.dataset.direcao === novaDirecao) {
        botao.classList.add("ativo");
      } else {
        botao.classList.remove("ativo");
      }
    });

    if (estado.modoQTE && estado.qteAlvos.length > 0) {
      const alvoAtual = estado.qteAlvos[0];
      if (alvoAtual.direcao === novaDirecao) {
        estado.qteAlvos.shift();
        estado.qteValorBarra += 3;
        ativarEfeitoVisual("frenetico");

        if (estado.qteValorBarra >= estado.qteMaximo) {
          estado.modoQTE = false;
          estado.vidas = 1;
          estado.qteAlvos = [];
          mostrarFeedback("BARRAS ESTABILIZADAS! +1 Vida recuperada!", "acerto");
          atualizarPainelStatus();
          criarProximoAtaque();
        } else {
          mostrarFeedback("ACERTOU! Barra: " + estado.qteValorBarra + " / " + estado.qteMaximo, "acerto");
          gerarProximoAlvoQTE();
        }
      } else {
        estado.qteValorBarra -= 3;
        ativarEfeitoVisual("dano");
        if (estado.qteValorBarra <= estado.qteMinimo) {
          encerrarJogo(false);
        }
      }
    }
  }

  window.addEventListener("keydown", function (evento) {
    const tecla = evento.key.toLowerCase();
    if (tecla === "arrowup" || tecla === "w") { evento.preventDefault(); mudarDirecaoEscudo("cima"); }
    else if (tecla === "arrowright" || tecla === "d") { evento.preventDefault(); mudarDirecaoEscudo("direita"); }
    else if (tecla === "arrowdown" || tecla === "s") { evento.preventDefault(); mudarDirecaoEscudo("baixo"); }
    else if (tecla === "arrowleft" || tecla === "a") { evento.preventDefault(); mudarDirecaoEscudo("esquerda"); }
  });

  botoesDirecao.forEach(function (botao) {
    botao.addEventListener("click", function () {
      mudarDirecaoEscudo(botao.dataset.direcao);
    });
  });

  function prepararOnda(numeroOnda) {
    estado.ondaAtual = numeroOnda;
    estado.ataquesNaOnda = 0;
    estado.totalAtaquesOnda = Math.min(8, 4 + Math.ceil(numeroOnda / 2));

    textoMateriaAtual.textContent = "MODO ARCADE • REFLEXO TOTAL";
    textoPergunta.textContent = "FASE " + numeroOnda + " - DEFENDA O NÚCLEO!";
    mostrarFeedback("Rebata os projéteis rápidos na direção certa!", "");
    atualizarPainelStatus();
    criarProximoAtaque();
  }

  function calcularVelocidadeAtual() {
    const base = 140 + (estado.ondaAtual - 1) * 20;
    const penalidadeErros = estado.errosAcumulados * 14;
    const reducaoLoja = estado.bonusLentidao * 22;
    return Math.max(110, base + penalidadeErros - reducaoLoja);
  }

  function criarProximoAtaque() {
    if (estado.ataquesNaOnda >= estado.totalAtaquesOnda) {
      finalizarOnda();
      return;
    }

    estado.ataquesNaOnda += 1;
    const direcaoSorteada = DIRECOES[Math.floor(Math.random() * DIRECOES.length)];
    const velocidade = calcularVelocidadeAtual();

    if (velocidade >= 190) ativarEfeitoVisual("frenetico");

    estado.ataqueAtivo = {
      direcao: direcaoSorteada,
      distancia: 220,
      velocidade: velocidade,
      tempoPiscarAzul: 0.5 // Pisca em azul ao nascer
    };
  }

  function dispararQTE() {
    estado.modoQTE = true;
    estado.ataqueAtivo = null;
    estado.vezesMorreu += 1; // Aumenta a penalidade a cada morte
    estado.qteValorBarra = 0;
    estado.qteAlvos = [];
    ativarEfeitoVisual("dano");
    mostrarFeedback("⚡ COLAPSO DO NÚCLEO! A barra cai mais rápido!", "erro");
    gerarProximoAlvoQTE();
  }

  function gerarProximoAlvoQTE() {
    const dirAleatoria = DIRECOES[Math.floor(Math.random() * DIRECOES.length)];
    estado.qteAlvos = [{ direcao: dirAleatoria, tempoRestante: 1.5 }];
  }

  function resolverColisaoAtaque(ataque) {
    const escudoNaDirecao = estado.direcaoEscudo === ataque.direcao;

    if (escudoNaDirecao) {
      // Defendeu com sucesso!
      estado.sequenciaAcertos += 1;
      const bonusSequencia = estado.sequenciaAcertos >= 3 ? 50 : 0;
      estado.pontos += 120 + bonusSequencia;

      if (estado.sequenciaAcertos % 3 === 0) {
        estado.moedas += 2;
        mostrarFeedback("REBATE PERFEITO! (+2 moedas!)", "acerto");
      } else {
        mostrarFeedback("Rebatido com sucesso!", "acerto");
      }

      atualizarPainelStatus();
      criarProximoAtaque();
    } else {
      // Errou a direção e tomou dano
      estado.vidas -= 1;
      estado.sequenciaAcertos = 0;
      estado.errosAcumulados += 1;
      ativarEfeitoVisual("dano");

      atualizarPainelStatus();

      if (estado.vidas <= 0) {
        dispararQTE();
      } else {
        criarProximoAtaque();
      }
    }
  }

  function finalizarOnda() {
    estado.ataqueAtivo = null;
    estado.escudoReforcado = false;

    if (estado.ondaAtual >= estado.totalOndas) {
      encerrarJogo(true);
      return;
    }

    estado.pausadoNaLoja = true;
    resumoOndaLoja.textContent = "Fase " + estado.ondaAtual + " concluída! Visite a loja.";
    atualizarBotoesLoja();
    telaLoja.classList.remove("oculto");
    enviarAlturaParaPortal();
  }

  function atualizarBotoesLoja() {
    moedasLoja.textContent = "🪙 " + estado.moedas;
    btnComprarVida.disabled = estado.moedas < 3 || estado.vidas >= estado.vidasMaximas;
    btnComprarLentidao.disabled = estado.moedas < 4;
    btnComprarEscudoLargo.disabled = estado.moedas < 5 || estado.escudoReforcado;
  }

  btnComprarVida.addEventListener("click", function () {
    if (estado.moedas >= 3 && estado.vidas < estado.vidasMaximas) {
      estado.moedas -= 3;
      estado.vidas += 1;
      atualizarPainelStatus();
      atualizarBotoesLoja();
    }
  });

  btnComprarLentidao.addEventListener("click", function () {
    if (estado.moedas >= 4) {
      estado.moedas -= 4;
      estado.bonusLentidao += 1;
      atualizarPainelStatus();
      atualizarBotoesLoja();
    }
  });

  btnComprarEscudoLargo.addEventListener("click", function () {
    if (estado.moedas >= 5 && !estado.escudoReforcado) {
      estado.moedas -= 5;
      estado.escudoReforcado = true;
      atualizarPainelStatus();
      atualizarBotoesLoja();
    }
  });

  btnProximaOnda.addEventListener("click", function () {
    telaLoja.classList.add("oculto");
    estado.pausadoNaLoja = false;
    prepararOnda(estado.ondaAtual + 1);
    enviarAlturaParaPortal();
  });

  function encerrarJogo(venceu) {
    estado.rodando = false;
    estado.ataqueAtivo = null;
    estado.modoQTE = false;
    const tempoTotalMs = Math.max(1000, Date.now() - estado.tempoInicioPartida);

    tituloFim.textContent = venceu ? "VITÓRIA ARCADE!" : "FIM DE JOGO";
    mensagemFim.textContent = venceu ? "Você zerou o modo reflexo com perfeição!" : "A barra de tensão esgotou!";
    pontosFinais.textContent = String(estado.pontos);
    ondaFinal.textContent = estado.ondaAtual + " / " + estado.totalOndas;

    telaFim.classList.remove("oculto");
    enviarAlturaParaPortal();

    notificarPortal({
      type: "vrgame:finish",
      score: estado.pontos,
      maxScore: 1600,
      timeMs: tempoTotalMs,
      detail: { jogo: "desvio", onda: estado.ondaAtual }
    });
  }

  function desenharArena() {
    const largura = canvas.width;
    const altura = canvas.height;
    const centroX = largura / 2;
    const centroY = altura / 2;

    const corFundo = getComputedStyle(document.body).getPropertyValue("--cor-fundo").trim() || "#000000";
    const corLinha = getComputedStyle(document.body).getPropertyValue("--cor-borda").trim() || "#ffffff";
    const corVerde = getComputedStyle(document.body).getPropertyValue("--cor-destaque").trim() || "#22c55e";
    const corAlerta = getComputedStyle(document.body).getPropertyValue("--cor-alerta").trim() || "#ef4444";
    const corFrenetico = getComputedStyle(document.body).getPropertyValue("--cor-frenetico").trim() || "#38bdf8";

    ctx.save();
    if (estado.tempoTremor > 0 && !prefereMenosAnimacao) {
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    ctx.fillStyle = corFundo;
    ctx.fillRect(0, 0, largura, altura);

    let corGrade = corLinha;
    if (estado.tempoFlashCor > 0) {
      corGrade = estado.tipoFlash === "dano" ? corAlerta : corFrenetico;
    }

    ctx.strokeStyle = corGrade;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.22;
    ctx.strokeRect(24, 24, largura - 48, altura - 48);
    ctx.beginPath();
    ctx.moveTo(centroX, 24); ctx.lineTo(centroX, altura - 24);
    ctx.moveTo(24, centroY); ctx.lineTo(largura - 24, centroY);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Tela de QTE com Barra de Tensão Progressiva
    if (estado.modoQTE) {
      const larguraBarra = 300;
      const alturaBarra = 24;
      const xBarra = centroX - larguraBarra / 2;
      const yBarra = centroY - 80;

      ctx.strokeStyle = corAlerta;
      ctx.lineWidth = 3;
      ctx.strokeRect(xBarra, yBarra, larguraBarra, alturaBarra);

      const progresso = (estado.qteValorBarra - estado.qteMinimo) / (estado.qteMaximo - estado.qteMinimo);
      const larguraAtual = Math.max(0, Math.min(larguraBarra, larguraBarra * progresso));

      ctx.fillStyle = estado.qteValorBarra < 0 ? corAlerta : corVerde;
      ctx.fillRect(xBarra, yBarra, larguraAtual, alturaBarra);

      ctx.fillStyle = corLinha;
      ctx.font = "bold 14px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText("BARRA DE TENSÃO (PENALIDADE x" + estado.vezesMorreu + "): " + Math.round(estado.qteValorBarra), centroX, yBarra - 14);

      if (estado.qteAlvos.length > 0) {
        const qte = estado.qteAlvos[0];
        const anguloQte = ANGULO_POR_DIRECAO[qte.direcao];
        const qteX = centroX + Math.cos(anguloQte) * 55;
        const qteY = centroY + Math.sin(anguloQte) * 55 + 25;

        ctx.fillStyle = corFrenetico;
        ctx.beginPath();
        ctx.arc(qteX, qteY, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = corLinha;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = corFundo;
        ctx.font = "bold 18px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        let setaTexto = "▲";
        if (qte.direcao === "direita") setaTexto = "▶";
        if (qte.direcao === "baixo") setaTexto = "▼";
        if (qte.direcao === "esquerda") setaTexto = "◀";
        ctx.fillText(setaTexto, qteX, qteY);
      }

      ctx.restore();
      return;
    }

    // Arena normal
    ctx.strokeStyle = corGrade;
    ctx.lineWidth = 3;
    ctx.strokeRect(centroX - 64, centroY - 64, 128, 128);

    const raioEscudo = 46;
    ctx.strokeStyle = corVerde;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centroX, centroY, raioEscudo, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const anguloEscudo = ANGULO_POR_DIRECAO[estado.direcaoEscudo];
    const aberturaArco = estado.escudoReforcado ? 0.95 : 0.72;
    ctx.strokeStyle = corVerde;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(centroX, centroY, raioEscudo, anguloEscudo - aberturaArco, anguloEscudo + aberturaArco);
    ctx.stroke();

    ctx.fillStyle = estado.tempoFlashCor > 0 && estado.tipoFlash === "dano" ? corAlerta : corVerde;
    ctx.beginPath();
    ctx.moveTo(centroX, centroY + 13);
    ctx.lineTo(centroX - 13, centroY - 2);
    ctx.lineTo(centroX - 6, centroY - 11);
    ctx.lineTo(centroX, centroY - 4);
    ctx.lineTo(centroX + 6, centroY - 11);
    ctx.lineTo(centroX + 13, centroY - 2);
    ctx.closePath();
    ctx.fill();

    if (estado.ataqueAtivo) {
      const atk = estado.ataqueAtivo;
      const anguloAtk = ANGULO_POR_DIRECAO[atk.direcao];
      const posX = centroX + Math.cos(anguloAtk) * atk.distancia;
      const posY = centroY + Math.sin(anguloAtk) * atk.distancia;

      let corProj = corLinha;
      if (atk.tempoPiscarAzul > 0) {
        corProj = corFrenetico;
      }

      ctx.save();
      ctx.translate(posX, posY);
      ctx.rotate(anguloAtk + Math.PI);
      ctx.strokeStyle = corProj;
      ctx.fillStyle = corFundo;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(18, 0); ctx.lineTo(-10, -10); ctx.lineTo(-4, 0); ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function loopJogo(timestamp) {
    if (!estado.ultimoFrame) estado.ultimoFrame = timestamp;
    const deltaSegundos = Math.min(0.05, (timestamp - estado.ultimoFrame) / 1000);
    estado.ultimoFrame = timestamp;

    if (estado.tempoTremor > 0) estado.tempoTremor = Math.max(0, estado.tempoTremor - deltaSegundos);
    if (estado.tempoFlashCor > 0) {
      estado.tempoFlashCor = Math.max(0, estado.tempoFlashCor - deltaSegundos);
      if (estado.tempoFlashCor === 0) containerJogo.classList.remove("estado-dano", "estado-frenetico");
    }

    if (estado.rodando && !estado.pausadoNaLoja) {
      if (estado.modoQTE) {
        // Quanto mais vezes morreu, mais rápido a barra desce (penalidade progressiva)
        const fatorPenalidade = 2.2 + (estado.vezesMorreu * 0.8);
        estado.qteValorBarra -= deltaSegundos * fatorPenalidade;
        if (estado.qteValorBarra <= estado.qteMinimo) {
          encerrarJogo(false);
        }
      } else if (estado.ataqueAtivo) {
        if (estado.ataqueAtivo.tempoPiscarAzul > 0) {
          estado.ataqueAtivo.tempoPiscarAzul -= deltaSegundos;
        }

        estado.ataqueAtivo.distancia -= estado.ataqueAtivo.velocidade * deltaSegundos;
        if (estado.ataqueAtivo.distancia <= 46) {
          const ataqueColidido = estado.ataqueAtivo;
          estado.ataqueAtivo = null;
          resolverColisaoAtaque(ataqueColidido);
        }
      }
    }

    desenharArena();
    requestAnimationFrame(loopJogo);
  }

  function iniciarNovaPartida() {
    estado.rodando = true;
    estado.pausadoNaLoja = false;
    estado.modoQTE = false;
    estado.ondaAtual = 1;
    estado.vidas = 3;
    estado.moedas = 0;
    estado.pontos = 0;
    estado.sequenciaAcertos = 0;
    estado.errosAcumulados = 0;
    estado.vezesMorreu = 0;
    estado.bonusLentidao = 0;
    estado.escudoReforcado = false;
    estado.tempoInicioPartida = Date.now();
    estado.ultimoFrame = 0;

    mudarDirecaoEscudo("cima");
    telaInicio.classList.add("oculto");
    telaLoja.classList.add("oculto");
    telaFim.classList.add("oculto");

    prepararOnda(1);
    enviarAlturaParaPortal();
  }

  botoesMateria.forEach(function (botao) {
    botao.addEventListener("click", function () {
      iniciarNovaPartida();
    });
  });

  btnJogarNovamente.addEventListener("click", function () {
    telaFim.classList.add("oculto");
    telaInicio.classList.remove("oculto");
    textoMateriaAtual.textContent = "DESVIO";
    textoPergunta.textContent = "PRONTO PARA JOGAR";
    mostrarFeedback("Clique nos botões ou use as setas para girar o escudo e rebater!", "");
    enviarAlturaParaPortal();
  });

  desenharArena();
  requestAnimationFrame(loopJogo);
  notificarPortal({ type: "vrgame:ready" });
  enviarAlturaParaPortal();
})();