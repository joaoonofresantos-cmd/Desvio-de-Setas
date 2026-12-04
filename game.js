// ============================================================================
// JOGO: DESVIO (Modo Arcade - Loja Aleatória & Escudo Duplo)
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
  const containerItensLoja = document.getElementById("listaItensLoja") || criarContainerLojaDinamica();
  const btnProximaOnda = document.getElementById("btnProximaOnda");

  const tituloFim = document.getElementById("tituloFim");
  const mensagemFim = document.getElementById("mensagemFim");
  const pontosFinais = document.getElementById("pontosFinais");
  const ondaFinal = document.getElementById("ondaFinal");
  const btnJogarNovamente = document.getElementById("btnJogarNovamente");
  const btnIniciarArcade = document.getElementById("btnIniciarArcade");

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

  const OPPOSTAS = {
    cima: "baixo",
    baixo: "cima",
    esquerda: "direita",
    direita: "esquerda"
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
    vezesMorreu: 0,
    bonusLentidao: 0,
    escudoReforcado: false,
    temEscudoDuplo: false, // Nova mecânica: Escudo oposto ativado!
    direcaoEscudo: "cima",
    ataquesNaOnda: 0,
    totalAtaquesOnda: 6,
    ataqueAtivo: null,
    projeteisRebatidos: [],
    particulas: [],
    itensLojaDisponiveis: [],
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

  function criarContainerLojaDinamica() {
    const painelLoja = document.querySelector("#telaLoja");
    if (!painelLoja) return null;
    const div = document.createElement("div");
    div.id = "listaItensLoja";
    div.className = "lista-itens-loja";
    const btnProx = painelLoja.querySelector("#btnProximaOnda");
    if (btnProx) {
      painelLoja.insertBefore(div, btnProx);
    } else {
      painelLoja.appendChild(div);
    }
    return div;
  }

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
    estado.tempoFlashCor = 0.4;
    containerJogo.classList.remove("estado-dano", "estado-frenetico");
    if (tipo === "dano") {
      containerJogo.classList.add("estado-dano");
      if (!prefereMenosAnimacao) estado.tempoTremor = 0.28;
    } else if (tipo === "frenetico") {
      containerJogo.classList.add("estado-frenetico");
    }
  }

  function criarFaiscas(x, y, cor, quantidade) {
    if (prefereMenosAnimacao) return;
    for (let i = 0; i < quantidade; i++) {
      const angulo = Math.random() * Math.PI * 2;
      const vel = 80 + Math.random() * 180;
      estado.particulas.push({
        x: x, y: y,
        vx: Math.cos(angulo) * vel,
        vy: Math.sin(angulo) * vel,
        vida: 0.35 + Math.random() * 0.25,
        cor: cor
      });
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
        estado.qteValorBarra += 3.5;
        ativarEfeitoVisual("frenetico");
        criarFaiscas(240, 240, "#38bdf8", 12);

        if (estado.qteValorBarra >= estado.qteMaximo) {
          estado.modoQTE = false;
          estado.vidas = 1;
          estado.qteAlvos = [];
          mostrarFeedback("NÚCLEO REATIVADO! +1 Vida recuperada!", "acerto");
          atualizarPainelStatus();
          criarProximoAtaque();
        } else {
          mostrarFeedback("ACERTOU! Barra: " + Math.round(estado.qteValorBarra) + " / " + estado.qteMaximo, "acerto");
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
    estado.totalAtaquesOnda = Math.min(10, 5 + Math.ceil(numeroOnda / 2));

    textoMateriaAtual.textContent = estado.temEscudoDuplo ? "MODO ARCADE • ESCUDO DUPLO ATIVO" : "MODO ARCADE • RICOCHETE";
    textoPergunta.textContent = "FASE " + numeroOnda + " - REBATA OS ATAQUES!";
    mostrarFeedback("Branco = REBATER | Piscou Azul = DESVIAR!", "");
    atualizarPainelStatus();
    criarProximoAtaque();
  }

  function calcularVelocidadeAtual() {
    const base = 165 + (estado.ondaAtual - 1) * 24;
    const penalidadeErros = estado.errosAcumulados * 12;
    const reducaoLoja = estado.bonusLentidao * 24;
    return Math.max(130, base + penalidadeErros - reducaoLoja);
  }

  function criarProximoAtaque() {
    if (estado.ataquesNaOnda >= estado.totalAtaquesOnda) {
      finalizarOnda();
      return;
    }

    estado.ataquesNaOnda += 1;
    const direcaoSorteada = DIRECOES[Math.floor(Math.random() * DIRECOES.length)];
    const velocidade = calcularVelocidadeAtual();
    const ehFintaAzul = Math.random() < 0.35;

    if (velocidade >= 210) ativarEfeitoVisual("frenetico");

    estado.ataqueAtivo = {
      direcao: direcaoSorteada,
      distancia: 220,
      velocidade: velocidade,
      ehFintaAzul: ehFintaAzul,
      tempoPiscarAzul: ehFintaAzul ? 0.55 : 0
    };
  }

  function dispararQTE() {
    estado.modoQTE = true;
    estado.ataqueAtivo = null;
    estado.vezesMorreu += 1;
    estado.qteValorBarra = 0;
    estado.qteAlvos = [];
    ativarEfeitoVisual("dano");
    mostrarFeedback("⚡ COLAPSO! Clique nos botões para salvar o núcleo!", "erro");
    gerarProximoAlvoQTE();
  }

  function gerarProximoAlvoQTE() {
    const dirAleatoria = DIRECOES[Math.floor(Math.random() * DIRECOES.length)];
    estado.qteAlvos = [{ direcao: dirAleatoria }];
  }

  function lancarProjetilRebatido(ataque) {
    const centroX = canvas.width / 2;
    const centroY = canvas.height / 2;
    const anguloBase = ANGULO_POR_DIRECAO[ataque.direcao];
    const posX = centroX + Math.cos(anguloBase) * 46;
    const posY = centroY + Math.sin(anguloBase) * 46;

    const anguloRicochete = anguloBase + (Math.random() - 0.5) * 0.9;
    const velRicochete = ataque.velocidade * 1.9;

    criarFaiscas(posX, posY, "#22c55e", 14);
    if (!prefereMenosAnimacao) estado.tempoTremor = 0.1;

    estado.projeteisRebatidos.push({
      x: posX, y: posY,
      vx: Math.cos(anguloRicochete) * velRicochete,
      vy: Math.sin(anguloRicochete) * velRicochete,
      rotacao: anguloBase + Math.PI,
      velRotacao: (Math.random() > 0.5 ? 1 : -1) * 18,
      vida: 0.65
    });
  }

  function resolverColisaoAtaque(ataque) {
    const direcaoOposta = OPPOSTAS[estado.direcaoEscudo];
    // Se o escudo duplo estiver ativo, ele defende tanto na principal quanto na oposta!
    const escudoNaDirecao = estado.direcaoEscudo === ataque.direcao || (estado.temEscudoDuplo && direcaoOposta === ataque.direcao);

    if (!ataque.ehFintaAzul && escudoNaDirecao) {
      lancarProjetilRebatido(ataque);
      estado.sequenciaAcertos += 1;
      const bonusSequencia = estado.sequenciaAcertos >= 3 ? 50 : 0;
      estado.pontos += 120 + bonusSequencia;

      if (estado.sequenciaAcertos % 3 === 0) {
        estado.moedas += 2;
        mostrarFeedback("RICOCHETE EM CADEIA! (+2 moedas!)", "acerto");
      } else {
        mostrarFeedback("Rebatido!", "acerto");
      }

      atualizarPainelStatus();
      criarProximoAtaque();
    } else if (ataque.ehFintaAzul && !escudoNaDirecao) {
      estado.sequenciaAcertos += 1;
      estado.pontos += 150;
      if (estado.sequenciaAcertos % 3 === 0) {
        estado.moedas += 2;
        mostrarFeedback("DESVIO DA FINTA AZUL! (+2 moedas!)", "acerto");
      } else {
        mostrarFeedback("Desviou da seta azul!", "acerto");
      }
      atualizarPainelStatus();
      criarProximoAtaque();
    } else {
      estado.vidas -= 1;
      estado.sequenciaAcertos = 0;
      estado.errosAcumulados += 1;
      ativarEfeitoVisual("dano");
      criarFaiscas(canvas.width / 2, canvas.height / 2, "#ef4444", 16);

      if (ataque.ehFintaAzul) {
        mostrarFeedback("Setas azuis atravessam o escudo! Desvie delas!", "erro");
      } else {
        mostrarFeedback("Impacto direto no núcleo!", "erro");
      }

      atualizarPainelStatus();

      if (estado.vidas <= 0) {
        dispararQTE();
      } else {
        criarProximoAtaque();
      }
    }
  }

  // --- LOJA ALEATÓRIA DE MELHORIAS ---
  const MESTRE_ITENS_LOJA = [
    { id: "vida", nome: "❤️ Reparar Núcleo (+1 Vida)", preco: 3, aplicar: () => { if (estado.vidas < estado.vidasMaximas) estado.vidas++; } },
    { id: "lentidao", nome: "❄️ Estabilizador (Reduz velocidade)", preco: 4, aplicar: () => { estado.bonusLentidao++; } },
    { id: "escudo_duplo", nome: "🛡️ Escudo Duplo (Direção Oposta Espelhada)", preco: 6, aplicar: () => { estado.temEscudoDuplo = true; } },
    { id: "bonus_moedas", nome: "🪙 Sorte Grande (+3 Moedas Bônus)", preco: 2, aplicar: () => { estado.moedas += 5; } },
    { id: "reparacao_total", nome: "⚡ Carga Plena (+2 Vidas)", preco: 5, aplicar: () => { estado.vidas = Math.min(estado.vidasMaximas, estado.vidas + 2); } }
  ];

  function sortearItensLoja() {
    // Embaralha e pega 3 itens aleatórios para a loja da fase
    const embaralhados = [...MESTRE_ITENS_LOJA].sort(() => 0.5 - Math.random());
    estado.itensLojaDisponiveis = embaralhados.slice(0, 3);
    renderizarLojaAleatoria();
  }

  function renderizarLojaAleatoria() {
    if (!containerItensLoja) return;
    containerItensLoja.innerHTML = "";
    moedasLoja.textContent = "🪙 " + estado.moedas;
    resumoOndaLoja.textContent = "Fase " + estado.ondaAtual + " concluída! A loja sorteou estas melhorias:";

    estado.itensLojaDisponiveis.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "botao-arcade item-loja";
      btn.disabled = estado.moedas < item.preco || (item.id === "escudo_duplo" && estado.temEscudoDuplo);
      
      const spanNome = document.createElement("span");
      spanNome.className = "nome-item";
      spanNome.textContent = item.nome;

      const spanPreco = document.createElement("span");
      spanPreco.className = "preco-item";
      spanPreco.textContent = "🪙 " + item.preco;

      btn.appendChild(spanNome);
      btn.appendChild(spanPreco);

      btn.addEventListener("click", function () {
        if (estado.moedas >= item.preco) {
          estado.moedas -= item.preco;
          item.aplicar();
          // Remove o item comprado da lista atual
          estado.itensLojaDisponiveis.splice(index, 1);
          renderizarLojaAleatoria();
          atualizarPainelStatus();
        }
      });

      containerItensLoja.appendChild(btn);
    });
  }

  function finalizarOnda() {
    estado.ataqueAtivo = null;

    if (estado.ondaAtual >= estado.totalOndas) {
      encerrarJogo(true);
      return;
    }

    estado.pausadoNaLoja = true;
    sortearItensLoja();
    telaLoja.classList.remove("oculto");
    enviarAlturaParaPortal();
  }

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
    mensagemFim.textContent = venceu ? "Você dominou o reflexo em cadeia com maestria!" : "A barra de tensão esgotou!";
    pontosFinais.textContent = String(estado.pontos);
    ondaFinal.textContent = estado.ondaAtual + " / " + estado.totalOndas;

    telaFim.classList.remove("oculto");
    enviarAlturaParaPortal();

    notificarPortal({
      type: "vrgame:finish",
      score: estado.pontos,
      maxScore: 1800,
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
      ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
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
      ctx.fillText("TENSÃO (QUEDA x" + estado.vezesMorreu + "): " + Math.round(estado.qteValorBarra), centroX, yBarra - 14);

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

    // Desenha o Escudo Principal
    const anguloEscudo = ANGULO_POR_DIRECAO[estado.direcaoEscudo];
    const aberturaArco = estado.escudoReforcado ? 0.95 : 0.72;
    ctx.strokeStyle = corVerde;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(centroX, centroY, raioEscudo, anguloEscudo - aberturaArco, anguloEscudo + aberturaArco);
    ctx.stroke();

    // Se o Escudo Duplo estiver ativo, desenha o segundo escudo na direção oposta!
    if (estado.temEscudoDuplo) {
      const direcaoOposta = OPPOSTAS[estado.direcaoEscudo];
      const anguloOposto = ANGULO_POR_DIRECAO[direcaoOposta];
      ctx.strokeStyle = corFrenetico;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(centroX, centroY, raioEscudo, anguloOposto - aberturaArco, anguloOposto + aberturaArco);
      ctx.stroke();
    }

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

    // Desenha projéteis rebatidos (pinball)
    estado.projeteisRebatidos.forEach(function (reb) {
      ctx.save();
      ctx.translate(reb.x, reb.y);
      ctx.rotate(reb.rotacao);
      ctx.globalAlpha = Math.max(0, reb.vida / 0.65);
      ctx.strokeStyle = corVerde;
      ctx.fillStyle = corFundo;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(18, 0); ctx.lineTo(-10, -10); ctx.lineTo(-4, 0); ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Desenha faíscas
    estado.particulas.forEach(function (p) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.vida * 2);
      ctx.fillStyle = p.cor;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      ctx.restore();
    });

    // Desenha o projétil ativo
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

    for (let i = estado.projeteisRebatidos.length - 1; i >= 0; i--) {
      const reb = estado.projeteisRebatidos[i];
      reb.x += reb.vx * deltaSegundos;
      reb.y += reb.vy * deltaSegundos;
      reb.rotacao += reb.velRotacao * deltaSegundos;
      reb.vida -= deltaSegundos;
      if (reb.vida <= 0) {
        estado.projeteisRebatidos.splice(i, 1);
      }
    }

    for (let i = estado.particulas.length - 1; i >= 0; i--) {
      const p = estado.particulas[i];
      p.x += p.vx * deltaSegundos;
      p.y += p.vy * deltaSegundos;
      p.vida -= deltaSegundos;
      if (p.vida <= 0) {
        estado.particulas.splice(i, 1);
      }
    }

    if (estado.rodando && !estado.pausadoNaLoja) {
      if (estado.modoQTE) {
        const fatorPenalidade = 2.2 + (estado.vezesMorreu * 0.9);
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
    estado.temEscudoDuplo = false;
    estado.projeteisRebatidos = [];
    estado.particulas = [];
    estado.tempoInicioPartida = Date.now();
    estado.ultimoFrame = 0;

    mudarDirecaoEscudo("cima");
    telaInicio.classList.add("oculto");
    telaLoja.classList.add("oculto");
    telaFim.classList.add("oculto");

    prepararOnda(1);
    enviarAlturaParaPortal();
  }

  if (btnIniciarArcade) {
    btnIniciarArcade.addEventListener("click", function () {
      iniciarNovaPartida();
    });
  }

  btnJogarNovamente.addEventListener("click", function () {
    telaFim.classList.add("oculto");
    telaInicio.classList.remove("oculto");
    textoMateriaAtual.textContent = "DESVIO";
    textoPergunta.textContent = "PRONTO PARA JOGAR";
    mostrarFeedback("Branco = REBATER com escudo | Piscou Azul = DESVIAR!", "");
    enviarAlturaParaPortal();
  });

  desenharArena();
  requestAnimationFrame(loopJogo);
  notificarPortal({ type: "vrgame:ready" });
  enviarAlturaParaPortal();
})();