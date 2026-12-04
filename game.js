// ============================================================================
// JOGO: DESVIO (Com QTE de Barra de Tensão Estilo Arcade)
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
    "6º Ano", "6º Ano", "7º Ano", "7º Ano", "8º Ano", "9º Ano", "1º Médio", "2º Médio"
  ];

  const BANCO_DESAFIOS = {
    "Matemática": [
      { pergunta: "Múltiplo de 6", correta: "24", erradas: ["15", "20", "32"], explicacao: "24 dividido por 6 dá 4 exato!" },
      { pergunta: "Fração igual a 0,5", correta: "1/2", erradas: ["1/4", "2/3", "3/5"], explicacao: "Dividir 1 por 2 resulta em 0,5 (metade)." },
      { pergunta: "Resultado de (-8) + (+3)", correta: "-5", erradas: ["+11", "-11", "+5"], explicacao: "Você deve 8 e paga 3: ainda fica devendo 5 (-5)." },
      { pergunta: "Valor de x em: 2x + 4 = 14", correta: "5", erradas: ["7", "9", "4"], explicacao: "2 vezes 5 é 10, e 10 + 4 = 14." },
      { pergunta: "Raiz quadrada de 144", correta: "12", erradas: ["14", "11", "16"], explicacao: "12 multiplicado por 12 é igual a 144." },
      { pergunta: "Hipotenusa de catetos 3 e 4", correta: "5", erradas: ["7", "6", "12"], explicacao: "3² + 4² = 9 + 16 = 25, e √25 = 5." },
      { pergunta: "f(x) = 3x - 2 para x = 4", correta: "10", erradas: ["14", "12", "5"], explicacao: "3(4) - 2 = 12 - 2 = 10." },
      { pergunta: "Logaritmo de 100 na base 10", correta: "2", erradas: ["10", "1", "100"], explicacao: "10 elevado a 2 é igual a 100." }
    ],
    "Ciências": [
      { pergunta: "Estado da água ao ferver (100°C)", correta: "Gasoso", erradas: ["Sólido", "Líquido", "Plasma"], explicacao: "A 100°C a água vira vapor." },
      { pergunta: "Planeta mais próximo do Sol", correta: "Mercúrio", erradas: ["Vênus", "Marte", "Terra"], explicacao: "Mercúrio é o primeiro planeta." },
      { pergunta: "Gás absorvido na fotossíntese", correta: "CO₂", erradas: ["Oxigênio", "Hélio", "Metano"], explicacao: "As plantas absorvem gás carbônico." },
      { pergunta: "Camada da Terra onde vivemos", correta: "Crosta", erradas: ["Manto", "Núcleo", "Magma"], explicacao: "A crosta é a camada mais externa." },
      { pergunta: "Organela que gera energia", correta: "Mitocôndria", erradas: ["Ribossomo", "Vacúolo", "Parede"], explicacao: "A mitocôndria produz energia (ATP)." },
      { pergunta: "Partícula com carga negativa", correta: "Elétron", erradas: ["Próton", "Nêutron", "Núcleo"], explicacao: "Os elétrons têm carga negativa." },
      { pergunta: "Unidade de Força no SI", correta: "Newton", erradas: ["Joule", "Watt", "Pascal"], explicacao: "A força é medida em Newtons (N)." },
      { pergunta: "Base exclusiva do RNA", correta: "Uracila", erradas: ["Timina", "Adenina", "Guanina"], explicacao: "No RNA, a Uracila substitui a Timina." }
    ],
    "História": [
      { pergunta: "Rio essencial para o Egito Antigo", correta: "Nilo", erradas: ["Tigre", "Eufrates", "Tâmisa"], explicacao: "O rio Nilo fertilizava o deserto." },
      { pergunta: "Cidade berço da democracia", correta: "Atenas", erradas: ["Esparta", "Roma", "Tróia"], explicacao: "Em Atenas os cidadãos votavam leis." },
      { pergunta: "Sistema de trabalho medieval", correta: "Feudalismo", erradas: ["Capitalismo", "Socialismo", "Escambo"], explicacao: "No feudalismo havia servos e senhores." },
      { pergunta: "Chegou ao Brasil em 1500", correta: "Cabral", erradas: ["Colombo", "Magalhães", "Vasco"], explicacao: "Pedro Álvares Cabral liderou a frota." },
      { pergunta: "Movimento que inspirou a Fr. Revolução", correta: "Iluminismo", erradas: ["Barroco", "Feudalismo", "Mercantilismo"], explicacao: "O Iluminismo defendia a razão." },
      { pergunta: "Ano da Abolição no Brasil", correta: "1888", erradas: ["1822", "1889", "1500"], explicacao: "A Lei Áurea foi assinada em 1888." },
      { pergunta: "Conflito EUA x URSS", correta: "Guerra Fria", erradas: ["Guerra Civil", "Cruzadas", "Revolta"], explicacao: "Disputa política sem combate direto." },
      { pergunta: "Período de Vargas em 1937", correta: "Estado Novo", erradas: ["República Velha", "Regência", "Império"], explicacao: "O Estado Novo centralizou o poder." }
    ],
    "Português": [
      { pergunta: "Classe da palavra 'rápido'", correta: "Adjetivo", erradas: ["Verbo", "Pronome", "Artigo"], explicacao: "Adjetivo dá característica ao ser." },
      { pergunta: "Plural correto de 'cidadão'", correta: "Cidadãos", erradas: ["Cidadões", "Cidadães", "Cidadão"], explicacao: "O plural padrão é cidadãos." },
      { pergunta: "Sujeito em: 'Choveu muito.'", correta: "Inexistente", erradas: ["Oculto", "Composto", "Simples"], explicacao: "Fenômenos da natureza não têm sujeito." },
      { pergunta: "Figura: 'Morri de rir'", correta: "Hipérbole", erradas: ["Metáfora", "Ironia", "Antítese"], explicacao: "Hipérbole é o exagero intencional." },
      { pergunta: "Conjunção de oposição", correta: "Porém", erradas: ["Portanto", "Porque", "Quando"], explicacao: "'Porém' indica ideia contrária." },
      { pergunta: "Crase obrigatória antes de:", correta: "Às 14 horas", erradas: ["A pé", "A cavalo", "A partir"], explicacao: "Usa-se crase antes de horas exatas." },
      { pergunta: "Escola de Machado de Assis", correta: "Realismo", erradas: ["Romantismo", "Barroco", "Arcadismo"], explicacao: "Machado inaugurou o Realismo." },
      { pergunta: "Função focada na emoção", correta: "Emotiva", erradas: ["Referencial", "Fática", "Metalinguística"], explicacao: "A emotiva expressa sentimentos." }
    ]
  };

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
    materia: "Matemática",
    ondaAtual: 1,
    totalOndas: 8,
    vidas: 3,
    vidasMaximas: 5,
    moedas: 0,
    pontos: 0,
    sequenciaAcertos: 0,
    errosAcumulados: 0,
    bonusLentidao: 0,
    escudoReforcado: false,
    direcaoEscudo: "cima",
    ataquesNaOnda: 0,
    totalAtaquesOnda: 4,
    ataqueAtivo: null,
    desafioAtual: null,
    // Variáveis do QTE de Barra de Tensão
    qteValorBarra: 0,       // Começa no 0
    qteMinimo: -10,         // Limite negativo onde morre
    qteMaximo: 10,          // Limite positivo onde revive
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
    textoSerie.textContent = SERIES_POR_ONDA[estado.ondaAtual - 1] || "2º Médio";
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

    // Se estiver no modo QTE, clicar na direção certa sobe a barra!
    if (estado.modoQTE && estado.qteAlvos.length > 0) {
      const alvoAtual = estado.qteAlvos[0];
      if (alvoAtual.direcao === novaDirecao) {
        estado.qteAlvos.shift();
        estado.qteValorBarra += 3; // Sobe a barra ao acertar
        ativarEfeitoVisual("frenetico");

        if (estado.qteValorBarra >= estado.qteMaximo) {
          // Completou a barra! Revive com 1 vida e mantém os pontos
          estado.modoQTE = false;
          estado.vidas = 1;
          estado.qteAlvos = [];
          mostrarFeedback("BARRAS ESTABILIZADAS! +1 Vida recuperada, volte ao combate!", "acerto");
          atualizarPainelStatus();
          criarProximoAtaque(true);
        } else {
          mostrarFeedback("ACERTOU! Barra: " + estado.qteValorBarra + " / " + estado.qteMaximo, "acerto");
          gerarProximoAlvoQTE();
        }
      } else {
        // Errou a direção no QTE: a barra desce mais rápido
        estado.qteValorBarra -= 2;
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
    estado.totalAtaquesOnda = Math.min(6, 3 + Math.ceil(numeroOnda / 2));

    const listaMateria = BANCO_DESAFIOS[estado.materia];
    const indiceDesafio = Math.min(listaMateria.length - 1, numeroOnda - 1);
    estado.desafioAtual = listaMateria[indiceDesafio];

    const serie = SERIES_POR_ONDA[numeroOnda - 1];
    textoMateriaAtual.textContent = estado.materia.toUpperCase() + " • " + serie.toUpperCase();
    textoPergunta.textContent = estado.desafioAtual.pergunta;
    mostrarFeedback("Leia a pergunta com calma acima. Bloqueie a resposta certa!", "");
    atualizarPainelStatus();
    criarProximoAtaque(true);
  }

  function calcularVelocidadeAtual() {
    const base = 70 + (estado.ondaAtual - 1) * 8;
    const penalidadeErros = estado.errosAcumulados * 6;
    const reducaoLoja = estado.bonusLentidao * 18;
    return Math.max(50, base + penalidadeErros - reducaoLoja);
  }

  function criarProximoAtaque(garantirCertoNoFinal) {
    if (estado.ataquesNaOnda >= estado.totalAtaquesOnda) {
      finalizarOnda();
      return;
    }

    estado.ataquesNaOnda += 1;
    const direcaoSorteada = DIRECOES[Math.floor(Math.random() * DIRECOES.length)];
    const ehUltimo = estado.ataquesNaOnda === estado.totalAtaquesOnda;
    const ehCerto = (ehUltimo && garantirCertoNoFinal) || Math.random() < 0.45;

    let textoAtaque = estado.desafioAtual.correta;
    if (!ehCerto) {
      const listaErradas = estado.desafioAtual.erradas;
      textoAtaque = listaErradas[Math.floor(Math.random() * listaErradas.length)];
    }

    const velocidade = calcularVelocidadeAtual();
    if (velocidade >= 150) ativarEfeitoVisual("frenetico");

    estado.ataqueAtivo = {
      direcao: direcaoSorteada,
      texto: textoAtaque,
      ehCerto: ehCerto,
      distancia: 220,
      velocidade: velocidade,
      garantirCertoRestante: ehCerto ? false : garantirCertoNoFinal
    };
  }

  function dispararQTE() {
    estado.modoQTE = true;
    estado.ataqueAtivo = null;
    estado.qteValorBarra = 0; // Começa no 0
    estado.qteAlvos = [];
    ativarEfeitoVisual("dano");
    mostrarFeedback("⚡ SISTEMA EM COLAPSO! Acerte os botões para subir a barra e reviver!", "erro");
    gerarProximoAlvoQTE();
  }

  function gerarProximoAlvoQTE() {
    const dirAleatoria = DIRECOES[Math.floor(Math.random() * DIRECOES.length)];
    estado.qteAlvos = [{ direcao: dirAleatoria, tempoRestante: 2.0 }];
  }

  function resolverColisaoAtaque(ataque) {
    const escudoNaDirecao = estado.direcaoEscudo === ataque.direcao;

    if (ataque.ehCerto && escudoNaDirecao) {
      estado.sequenciaAcertos += 1;
      const bonusSequencia = estado.sequenciaAcertos >= 3 ? 50 : 0;
      estado.pontos += 100 + bonusSequencia;

      let textoMoeda = "";
      if (estado.sequenciaAcertos % 3 === 0) {
        estado.moedas += 2;
        textoMoeda = " (+2 moedas!)";
      } else {
        estado.moedas += 1;
        textoMoeda = " (+1 moeda)";
      }

      mostrarFeedback("Boa! '" + ataque.texto + "' está certo. " + estado.desafioAtual.explicacao + textoMoeda, "acerto");
      atualizarPainelStatus();
      criarProximoAtaque(false);
    } else if (!ataque.ehCerto && !escudoNaDirecao) {
      estado.sequenciaAcertos += 1;
      estado.pontos += 60;
      if (estado.sequenciaAcertos % 3 === 0) {
        estado.moedas += 2;
        mostrarFeedback("Desvio perfeito! (+2 moedas!)", "acerto");
      } else {
        mostrarFeedback("Desviou bem de '" + ataque.texto + "'!", "acerto");
      }
      atualizarPainelStatus();
      criarProximoAtaque(ataque.garantirCertoRestante);
    } else {
      estado.vidas -= 1;
      estado.sequenciaAcertos = 0;
      estado.errosAcumulados += 1;
      ativarEfeitoVisual("dano");

      atualizarPainelStatus();

      if (estado.vidas <= 0) {
        dispararQTE();
      } else {
        criarProximoAtaque(ataque.garantirCertoRestante);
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
    const proximaSerie = SERIES_POR_ONDA[estado.ondaAtual];
    resumoOndaLoja.textContent = "Onda " + estado.ondaAtual + " concluída! A próxima onda será nível " + proximaSerie + ".";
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

    tituloFim.textContent = venceu ? "VITÓRIA TOTAL!" : "FIM DE JOGO";
    mensagemFim.textContent = venceu ? "Você completou todas as ondas!" : "A barra de tensão chegou ao limite negativo!";
    pontosFinais.textContent = String(estado.pontos);
    ondaFinal.textContent = estado.ondaAtual + " / " + estado.totalOndas;

    telaFim.classList.remove("oculto");
    enviarAlturaParaPortal();

    notificarPortal({
      type: "vrgame:finish",
      score: estado.pontos,
      maxScore: 1200,
      timeMs: tempoTotalMs,
      detail: { jogo: "desvio", materia: estado.materia, onda: estado.ondaAtual }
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

    // Se estiver no modo QTE, o fundo fica limpo e focado na barra de tensão
    if (estado.modoQTE) {
      // Desenha a barra de tensão na tela
      const larguraBarra = 300;
      const alturaBarra = 24;
      const xBarra = centroX - larguraBarra / 2;
      const yBarra = centroY - 80;

      ctx.strokeStyle = corAlerta;
      ctx.lineWidth = 3;
      ctx.strokeRect(xBarra, yBarra, larguraBarra, alturaBarra);

      // Preenchimento da barra com base no valor (-10 até 10)
      const progresso = (estado.qteValorBarra - estado.qteMinimo) / (estado.qteMaximo - estado.qteMinimo);
      const larguraAtual = Math.max(0, Math.min(larguraBarra, larguraBarra * progresso));

      ctx.fillStyle = estado.qteValorBarra < 0 ? corAlerta : corVerde;
      ctx.fillRect(xBarra, yBarra, larguraAtual, alturaBarra);

      // Textos da barra
      ctx.fillStyle = corLinha;
      ctx.font = "bold 14px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText("BARRA DE TENSÃO: " + estado.qteValorBarra, centroX, yBarra - 14);
      ctx.font = "12px 'Courier New', monospace";
      ctx.fillStyle = corAlerta;
      ctx.fillText("(-10 = MORTE)", xBarra + 40, yBarra + alturaBarra + 18);
      ctx.fillStyle = corVerde;
      ctx.fillText("(+10 = REVIVER)", xBarra + larguraBarra - 50, yBarra + alturaBarra + 18);

      // Desenha o alvo do QTE no centro
      if (estado.qteAlvos.length > 0) {
        const qte = estado.qteAlvos[0];
        const anguloQte = ANGULO_POR_DIRECAO[qte.direcao];
        const qteX = centroX + Math.cos(anguloQte) * 55;
        const qteY = centroY + Math.sin(anguloQte) * 55 + 25;

        ctx.fillStyle = corAlerta;
        ctx.beginPath();
        ctx.arc(qteX, qteY, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = corLinha;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = corLinha;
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

    // Renderização normal do jogo quando não está em QTE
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

      ctx.save();
      ctx.translate(posX, posY);
      ctx.rotate(anguloAtk + Math.PI);
      ctx.strokeStyle = corLinha;
      ctx.fillStyle = corFundo;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(16, 0); ctx.lineTo(-10, -10); ctx.lineTo(-5, 0); ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.font = "bold 17px 'Courier New', monospace";
      const larguraTexto = ctx.measureText(atk.texto).width + 18;
      const alturaCaixa = 28;
      const offsetEtiquetaY = atk.direcao === "baixo" ? 32 : -32;

      ctx.fillStyle = corFundo;
      ctx.strokeStyle = corLinha;
      ctx.lineWidth = 2;
      ctx.fillRect(posX - larguraTexto / 2, posY + offsetEtiquetaY - alturaCaixa / 2, larguraTexto, alturaCaixa);
      ctx.strokeRect(posX - larguraTexto / 2, posY + offsetEtiquetaY - alturaCaixa / 2, larguraTexto, alturaCaixa);

      ctx.fillStyle = corLinha;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(atk.texto, posX, posY + offsetEtiquetaY);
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
        // No QTE, a barra decai lentamente com o tempo se o jogador demorar
        estado.qteValorBarra -= deltaSegundos * 2.2;
        if (estado.qteValorBarra <= estado.qteMinimo) {
          encerrarJogo(false);
        }
      } else if (estado.ataqueAtivo) {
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

  function iniciarNovaPartida(materiaEscolhida) {
    estado.materia = materiaEscolhida;
    estado.rodando = true;
    estado.pausadoNaLoja = false;
    estado.modoQTE = false;
    estado.ondaAtual = 1;
    estado.vidas = 3;
    estado.moedas = 0;
    estado.pontos = 0;
    estado.sequenciaAcertos = 0;
    estado.errosAcumulados = 0;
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
      iniciarNovaPartida(botao.dataset.materia);
    });
  });

  btnJogarNovamente.addEventListener("click", function () {
    telaFim.classList.add("oculto");
    telaInicio.classList.remove("oculto");
    textoMateriaAtual.textContent = "ESCOLHA UMA MATÉRIA PARA COMEÇAR";
    textoPergunta.textContent = "DESVIO";
    mostrarFeedback("Leia a pergunta com calma acima. Bloqueie a resposta certa!", "");
    enviarAlturaParaPortal();
  });

  desenharArena();
  requestAnimationFrame(loopJogo);
  notificarPortal({ type: "vrgame:ready" });
  enviarAlturaParaPortal();
})();