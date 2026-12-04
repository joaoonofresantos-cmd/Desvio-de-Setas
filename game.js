// ============================================================================
// JOGO: DESVIO
// Autor: João Onofre (9º ano B)
// Lógica principal da arena, escudo, ondas escolares, loja e portal
// ============================================================================

(function () {
  "use strict";

  // Referências dos elementos da tela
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

  // Preferência de movimento reduzido do navegador
  const prefereMenosAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Séries correspondentes às 8 ondas do jogo (do 6º ano ao Ensino Médio)
  const SERIES_POR_ONDA = [
    "6º Ano",
    "6º Ano",
    "7º Ano",
    "7º Ano",
    "8º Ano",
    "9º Ano",
    "1º Médio",
    "2º Médio"
  ];

  // Banco de desafios organizados por matéria e nível de dificuldade (0 = 6º ano até 7 = 2º Médio)
  const BANCO_DESAFIOS = {
    "Matemática": [
      {
        pergunta: "Múltiplo de 6",
        correta: "24",
        erradas: ["15", "20", "32"],
        explicacao: "24 dividido por 6 dá 4 exato!"
      },
      {
        pergunta: "Fração igual a 0,5",
        correta: "1/2",
        erradas: ["1/4", "2/3", "3/5"],
        explicacao: "Dividir 1 por 2 resulta em 0,5 (metade)."
      },
      {
        pergunta: "Resultado de (-8) + (+3)",
        correta: "-5",
        erradas: ["+11", "-11", "+5"],
        explicacao: "Você deve 8 e paga 3: ainda fica devendo 5 (-5)."
      },
      {
        pergunta: "Valor de x em: 2x + 4 = 14",
        correta: "5",
        erradas: ["7", "9", "4"],
        explicacao: "2 vezes 5 é 10, e 10 + 4 = 14."
      },
      {
        pergunta: "Raiz quadrada de 144",
        correta: "12",
        erradas: ["14", "11", "16"],
        explicacao: "12 multiplicado por 12 é igual a 144."
      },
      {
        pergunta: "Hipotenusa de catetos 3 e 4",
        correta: "5",
        erradas: ["7", "6", "12"],
        explicacao: "Pelo Teorema de Pitágoras: 3² + 4² = 9 + 16 = 25, e √25 = 5."
      },
      {
        pergunta: "f(x) = 3x - 2 para x = 4",
        correta: "10",
        erradas: ["14", "12", "5"],
        explicacao: "Substituindo x por 4: 3(4) - 2 = 12 - 2 = 10."
      },
      {
        pergunta: "Logaritmo de 100 na base 10",
        correta: "2",
        erradas: ["10", "1", "100"],
        explicacao: "10 elevado a 2 é igual a 100."
      }
    ],
    "Ciências": [
      {
        pergunta: "Estado da água ao ferver (100°C)",
        correta: "Gasoso",
        erradas: ["Sólido", "Líquido", "Plasma"],
        explicacao: "A 100°C ao nível do mar, a água entra em ebulição e vira vapor."
      },
      {
        pergunta: "Planeta mais próximo do Sol",
        correta: "Mercúrio",
        erradas: ["Vênus", "Marte", "Terra"],
        explicacao: "Mercúrio é o primeiro planeta do Sistema Solar."
      },
      {
        pergunta: "Gás absorvido na fotossíntese",
        correta: "CO₂",
        erradas: ["Oxigênio", "Hélio", "Metano"],
        explicacao: "As plantas absorvem gás carbônico (CO₂) e liberam oxigênio."
      },
      {
        pergunta: "Camada da Terra onde vivemos",
        correta: "Crosta",
        erradas: ["Manto", "Núcleo", "Magma"],
        explicacao: "A crosta terrestre é a camada rochosa mais externa."
      },
      {
        pergunta: "Organela que gera energia na célula",
        correta: "Mitocôndria",
        erradas: ["Ribossomo", "Vacúolo", "Parede"],
        explicacao: "A mitocôndria faz a respiração celular e produz energia (ATP)."
      },
      {
        pergunta: "Partícula do átomo com carga negativa",
        correta: "Elétron",
        erradas: ["Próton", "Nêutron", "Núcleo"],
        explicacao: "Os elétrons têm carga negativa e giram ao redor do núcleo."
      },
      {
        pergunta: "Unidade de medida da Força no SI",
        correta: "Newton",
        erradas: ["Joule", "Watt", "Pascal"],
        explicacao: "Em homenagem a Isaac Newton, a força é medida em Newtons (N)."
      },
      {
        pergunta: "Base nitrogenada exclusiva do RNA",
        correta: "Uracila",
        erradas: ["Timina", "Adenina", "Guanina"],
        explicacao: "No RNA, a Uracila substitui a Timina presente no DNA."
      }
    ],
    "História": [
      {
        pergunta: "Rio essencial para o Egito Antigo",
        correta: "Nilo",
        erradas: ["Tigre", "Eufrates", "Tâmisa"],
        explicacao: "As cheias do rio Nilo fertilizavam o solo no deserto egípcio."
      },
      {
        pergunta: "Cidade grega berço da democracia",
        correta: "Atenas",
        erradas: ["Esparta", "Roma", "Tróia"],
        explicacao: "Em Atenas os cidadãos debatiam e votavam leis em praça pública."
      },
      {
        pergunta: "Sistema de trabalho da Idade Média",
        correta: "Feudalismo",
        erradas: ["Capitalismo", "Socialismo", "Escambo"],
        explicacao: "No feudalismo, os servos trabalhavam nas terras dos senhores feudais."
      },
      {
        pergunta: "Navegador português que chegou ao Brasil",
        correta: "Cabral",
        erradas: ["Colombo", "Magalhães", "Vasco"],
        explicacao: "Pedro Álvares Cabral comandou a esquadra que chegou em 1500."
      },
      {
        pergunta: "Movimento que inspirou a Revolução Francesa",
        correta: "Iluminismo",
        erradas: ["Barroco", "Feudalismo", "Mercantilismo"],
        explicacao: "O Iluminismo defendia a razão, a liberdade e a igualdade perante a lei."
      },
      {
        pergunta: "Ano da Abolição da Escravidão no Brasil",
        correta: "1888",
        erradas: ["1822", "1889", "1500"],
        explicacao: "A Lei Áurea foi assinada em 13 de maio de 1888."
      },
      {
        pergunta: "Conflito ideológico entre EUA e URSS",
        correta: "Guerra Fria",
        erradas: ["Guerra Civil", "Cruzadas", "Revolta"],
        explicacao: "Foi uma disputa política e tecnológica sem confronto armado direto entre os dois."
      },
      {
        pergunta: "Período ditatorial de Getúlio Vargas (1937)",
        correta: "Estado Novo",
        erradas: ["República Velha", "Regência", "Império"],
        explicacao: "O Estado Novo durou de 1937 a 1945 com forte centralização política."
      }
    ],
    "Português": [
      {
        pergunta: "Classe da palavra 'rápido'",
        correta: "Adjetivo",
        erradas: ["Verbo", "Pronome", "Artigo"],
        explicacao: "Adjetivo dá qualidade ou característica a um substantivo."
      },
      {
        pergunta: "Plural correto de 'cidadão'",
        correta: "Cidadãos",
        erradas: ["Cidadões", "Cidadães", "Cidadão"],
        explicacao: "O plural padrão de cidadão é cidadãos."
      },
      {
        pergunta: "Sujeito em: 'Choveu muito ontem.'",
        correta: "Inexistente",
        erradas: ["Oculto", "Composto", "Simples"],
        explicacao: "Verbos de fenômenos da natureza formam oração sem sujeito."
      },
      {
        pergunta: "Figura de linguagem: 'Morri de rir'",
        correta: "Hipérbole",
        erradas: ["Metáfora", "Ironia", "Antítese"],
        explicacao: "Hipérbole é o exagero intencional para dar ênfase."
      },
      {
        pergunta: "Conjunção que indica oposição",
        correta: "Porém",
        erradas: ["Portanto", "Porque", "Quando"],
        explicacao: "'Porém' é uma conjunção adversativa que traz ideia contrária."
      },
      {
        pergunta: "Crase obrigatória antes de:",
        correta: "Às 14 horas",
        erradas: ["A pé", "A cavalo", "A partir"],
        explicacao: "Usa-se crase antes da indicação exata de horas determinadas."
      },
      {
        pergunta: "Escola literária de Machado de Assis",
        correta: "Realismo",
        erradas: ["Romantismo", "Barroco", "Arcadismo"],
        explicacao: "Machado de Assis inaugurou o Realismo no Brasil com análise psicológica."
      },
      {
        pergunta: "Função da linguagem focada na emoção",
        correta: "Emotiva",
        erradas: ["Referencial", "Fática", "Metalinguística"],
        explicacao: "A função emotiva expressa sentimentos e opiniões do emissor."
      }
    ]
  };

  // Direções possíveis na arena
  const DIRECOES = ["cima", "direita", "baixo", "esquerda"];
  const ANGULO_POR_DIRECAO = {
    cima: -Math.PI / 2,
    direita: 0,
    baixo: Math.PI / 2,
    esquerda: Math.PI
  };

  // Estado global da partida
  const estado = {
    rodando: false,
    pausadoNaLoja: false,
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
    tempoInicioPartida: 0,
    ultimoFrame: 0,
    tempoTremor: 0,
    tempoFlashCor: 0,
    tipoFlash: "" // "dano" ou "frenetico"
  };

  // ==========================================================================
  // COMUNICAÇÃO COM O PORTAL (Contrato obrigatório)
  // ==========================================================================
  function notificarPortal(mensagem) {
    try {
      window.parent.postMessage(mensagem, "*");
    } catch (erro) {
      // Ignora caso seja aberto fora de um iframe
    }
  }

  function enviarAlturaParaPortal() {
    const altura = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight
    );
    notificarPortal({ type: "vrgame:resize", height: altura });
  }

  window.addEventListener("message", function (evento) {
    const dados = evento.data;
    if (!dados || typeof dados !== "object") return;

    if (dados.type === "vrgame:theme") {
      if (dados.theme === "light" || dados.theme === "claro") {
        document.body.classList.add("tema-claro");
      } else {
        document.body.classList.remove("tema-claro");
      }
    }

    if (dados.type === "vrgame:fullscreen") {
      if (dados.fullscreen && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {});
      } else if (!dados.fullscreen && document.fullscreenElement) {
        document.exitFullscreen().catch(function () {});
      }
      setTimeout(enviarAlturaParaPortal, 150);
    }
  });

  window.addEventListener("resize", enviarAlturaParaPortal);

  // ==========================================================================
  // ATUALIZAÇÃO DE INTERFACE E FEEDBACK VISUAL
  // ==========================================================================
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
    if (tipo === "acerto") {
      textoFeedback.classList.add("acerto");
    } else if (tipo === "erro") {
      textoFeedback.classList.add("erro");
    }
  }

  function ativarEfeitoVisual(tipo) {
    estado.tipoFlash = tipo;
    estado.tempoFlashCor = 0.45;
    containerJogo.classList.remove("estado-dano", "estado-frenetico");

    if (tipo === "dano") {
      containerJogo.classList.add("estado-dano");
      if (!prefereMenosAnimacao) {
        estado.tempoTremor = 0.25;
      }
    } else if (tipo === "frenetico") {
      containerJogo.classList.add("estado-frenetico");
    }
  }

  // ==========================================================================
  // CONTROLE DO ESCUDO (TECLADO E BOTÕES NA TELA)
  // ==========================================================================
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
  }

  window.addEventListener("keydown", function (evento) {
    const tecla = evento.key.toLowerCase();
    if (tecla === "arrowup" || tecla === "w") {
      evento.preventDefault();
      mudarDirecaoEscudo("cima");
    } else if (tecla === "arrowright" || tecla === "d") {
      evento.preventDefault();
      mudarDirecaoEscudo("direita");
    } else if (tecla === "arrowdown" || tecla === "s") {
      evento.preventDefault();
      mudarDirecaoEscudo("baixo");
    } else if (tecla === "arrowleft" || tecla === "a") {
      evento.preventDefault();
      mudarDirecaoEscudo("esquerda");
    }
  });

  botoesDirecao.forEach(function (botao) {
    botao.addEventListener("click", function () {
      mudarDirecaoEscudo(botao.dataset.direcao);
    });
  });

  // ==========================================================================
  // LÓGICA DE ONDAS, DESAFIOS E ATAQUES
  // ==========================================================================
  function prepararOnda(numeroOnda) {
    estado.ondaAtual = numeroOnda;
    estado.ataquesNaOnda = 0;
    // Aumenta a quantidade de ataques por onda gradualmente (de 4 até 6)
    estado.totalAtaquesOnda = Math.min(6, 3 + Math.ceil(numeroOnda / 2));

    const listaMateria = BANCO_DESAFIOS[estado.materia];
    const indiceDesafio = Math.min(listaMateria.length - 1, numeroOnda - 1);
    estado.desafioAtual = listaMateria[indiceDesafio];

    const serie = SERIES_POR_ONDA[numeroOnda - 1];
    textoMateriaAtual.textContent = estado.materia.toUpperCase() + " • " + serie.toUpperCase();
    textoPergunta.textContent = estado.desafioAtual.pergunta;
    mostrarFeedback("Bloqueie a resposta certa e deixe as erradas passarem!", "");
    atualizarPainelStatus();
    criarProximoAtaque(true);
  }

  function calcularVelocidadeAtual() {
    // Velocidade base em pixels por segundo aumenta com a onda e com os erros acumulados
    const base = 115 + (estado.ondaAtual - 1) * 14;
    const penalidadeErros = estado.errosAcumulados * 16;
    const reducaoLoja = estado.bonusLentidao * 22;
    return Math.max(95, base + penalidadeErros - reducaoLoja);
  }

  function criarProximoAtaque(garantirCertoNoFinal) {
    if (estado.ataquesNaOnda >= estado.totalAtaquesOnda) {
      finalizarOnda();
      return;
    }

    estado.ataquesNaOnda += 1;
    const direcaoSorteada = DIRECOES[Math.floor(Math.random() * DIRECOES.length)];

    // Decide se este ataque traz a resposta certa ou uma errada
    // Garante que pelo menos o último ataque da onda seja certo caso ainda não tenha aparecido
    const ehUltimo = estado.ataquesNaOnda === estado.totalAtaquesOnda;
    const ehCerto = (ehUltimo && garantirCertoNoFinal) || Math.random() < 0.45;

    let textoAtaque = estado.desafioAtual.correta;
    if (!ehCerto) {
      const listaErradas = estado.desafioAtual.erradas;
      textoAtaque = listaErradas[Math.floor(Math.random() * listaErradas.length)];
    }

    const velocidade = calcularVelocidadeAtual();
    if (velocidade >= 185) {
      ativarEfeitoVisual("frenetico");
    }

    estado.ataqueAtivo = {
      direcao: direcaoSorteada,
      texto: textoAtaque,
      ehCerto: ehCerto,
      distancia: 215, // Distância até o centro da arena
      velocidade: velocidade,
      garantirCertoRestante: ehCerto ? false : garantirCertoNoFinal
    };
  }

  function resolverColisaoAtaque(ataque) {
    const escudoNaDirecao = estado.direcaoEscudo === ataque.direcao;

    if (ataque.ehCerto && escudoNaDirecao) {
      // Acertou: bloqueou a resposta certa!
      estado.sequenciaAcertos += 1;
      const bonusSequencia = estado.sequenciaAcertos >= 3 ? 50 : 0;
      estado.pontos += 100 + bonusSequencia;

      let textoMoeda = "";
      if (estado.sequenciaAcertos % 3 === 0) {
        estado.moedas += 2;
        textoMoeda = " (+2 moedas por sequência perfeita!)";
      } else {
        estado.moedas += 1;
        textoMoeda = " (+1 moeda)";
      }

      mostrarFeedback(
        "Boa! '" + ataque.texto + "' está certo. " + estado.desafioAtual.explicacao + textoMoeda,
        "acerto"
      );
      atualizarPainelStatus();
      criarProximoAtaque(false);
    } else if (!ataque.ehCerto && !escudoNaDirecao) {
      // Acertou: desviou de uma resposta errada!
      estado.sequenciaAcertos += 1;
      estado.pontos += 60;
      if (estado.sequenciaAcertos % 3 === 0) {
        estado.moedas += 2;
        mostrarFeedback(
          "Desvio perfeito! '" + ataque.texto + "' era falso. (+2 moedas de bônus!)",
          "acerto"
        );
      } else {
        mostrarFeedback(
          "Desviou bem! '" + ataque.texto + "' não responde: " + estado.desafioAtual.pergunta + ".",
          "acerto"
        );
      }
      atualizarPainelStatus();
      criarProximoAtaque(ataque.garantirCertoRestante);
    } else {
      // Errou: ou deixou a certa passar, ou bloqueou uma errada
      estado.vidas -= 1;
      estado.sequenciaAcertos = 0;
      estado.errosAcumulados += 1;
      ativarEfeitoVisual("dano");

      if (ataque.ehCerto) {
        mostrarFeedback(
          "Ops! Você deixou passar '" + ataque.texto + "', que era a certa! Velocidade aumentou.",
          "erro"
        );
      } else {
        mostrarFeedback(
          "Você bloqueou '" + ataque.texto + "' (errada)! A certa era '" + estado.desafioAtual.correta + "'.",
          "erro"
        );
      }

      atualizarPainelStatus();

      if (estado.vidas <= 0) {
        encerrarJogo(false);
      } else {
        criarProximoAtaque(ataque.garantirCertoRestante);
      }
    }
  }

  // ==========================================================================
  // LOJA ENTRE ONDAS E FIM DE JOGO
  // ==========================================================================
  function finalizarOnda() {
    estado.ataqueAtivo = null;
    estado.escudoReforcado = false;

    if (estado.ondaAtual >= estado.totalOndas) {
      encerrarJogo(true);
      return;
    }

    estado.pausadoNaLoja = true;
    const proximaSerie = SERIES_POR_ONDA[estado.ondaAtual];
    resumoOndaLoja.textContent =
      "Onda " + estado.ondaAtual + " concluída! A próxima onda será nível " + proximaSerie + ".";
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

    const tempoTotalMs = Math.max(1000, Date.now() - estado.tempoInicioPartida);
    const maximoPossivel = 1200;

    tituloFim.textContent = venceu ? "VITÓRIA TOTAL!" : "NÚCLEO DESTRUÍDO";
    mensagemFim.textContent = venceu
      ? "Você dominou todas as ondas de " + estado.materia + " até o Ensino Médio!"
      : "As vidas acabaram! Cada erro deixou os ataques mais rápidos, mas você foi longe.";
    pontosFinais.textContent = String(estado.pontos);
    ondaFinal.textContent = estado.ondaAtual + " / " + estado.totalOndas;

    telaFim.classList.remove("oculto");
    enviarAlturaParaPortal();

    // Notifica o portal com a pontuação final
    notificarPortal({
      type: "vrgame:finish",
      score: estado.pontos,
      maxScore: maximoPossivel,
      timeMs: tempoTotalMs,
      detail: { jogo: "desvio", materia: estado.materia, onda: estado.ondaAtual }
    });
  }

  // ==========================================================================
  // RENDERIZAÇÃO DA ARENA (ESTILO MINIMALISTA NEON / UNDERTALE)
  // ==========================================================================
  function obterCorTema(variavelCss, reserva) {
    const valor = getComputedStyle(document.body).getPropertyValue(variavelCss).trim();
    return valor || reserva;
  }

  function desenharArena() {
    const largura = canvas.width;
    const altura = canvas.height;
    const centroX = largura / 2;
    const centroY = altura / 2;

    const corFundo = obterCorTema("--cor-fundo", "#000000");
    const corLinha = obterCorTema("--cor-borda", "#ffffff");
    const corVerde = obterCorTema("--cor-destaque", "#22c55e");
    const corAlerta = obterCorTema("--cor-alerta", "#ef4444");
    const corFrenetico = obterCorTema("--cor-frenetico", "#38bdf8");

    ctx.save();

    // Tremor leve da tela ao sofrer dano (se animação estiver ativa)
    if (estado.tempoTremor > 0 && !prefereMenosAnimacao) {
      const deslocamentoX = (Math.random() - 0.5) * 10;
      const deslocamentoY = (Math.random() - 0.5) * 10;
      ctx.translate(deslocamentoX, deslocamentoY);
    }

    // Fundo da arena
    ctx.fillStyle = corFundo;
    ctx.fillRect(0, 0, largura, altura);

    // Cor dinâmica das linhas da grade
    let corGrade = corLinha;
    if (estado.tempoFlashCor > 0) {
      corGrade = estado.tipoFlash === "dano" ? corAlerta : corFrenetico;
    }

    // Linhas geométricas de fundo (vibe Geometry Dash / Undertale)
    ctx.strokeStyle = corGrade;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.22;
    ctx.strokeRect(24, 24, largura - 48, altura - 48);
    ctx.beginPath();
    ctx.moveTo(centroX, 24);
    ctx.lineTo(centroX, altura - 24);
    ctx.moveTo(24, centroY);
    ctx.lineTo(largura - 24, centroY);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Caixa central do núcleo
    ctx.strokeStyle = corGrade;
    ctx.lineWidth = 3;
    ctx.strokeRect(centroX - 64, centroY - 64, 128, 128);

    // Círculo de órbita do escudo
    const raioEscudo = 46;
    ctx.strokeStyle = corVerde;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centroX, centroY, raioEscudo, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Escudo verde na direção escolhida
    const anguloEscudo = ANGULO_POR_DIRECAO[estado.direcaoEscudo];
    const aberturaArco = estado.escudoReforcado ? 0.95 : 0.72;
    ctx.strokeStyle = corVerde;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(
      centroX,
      centroY,
      raioEscudo,
      anguloEscudo - aberturaArco,
      anguloEscudo + aberturaArco
    );
    ctx.stroke();

    // Núcleo central (coração geométrico minimalista)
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

    // Desenha o ataque ativo vindo de uma das 4 direções
    if (estado.ataqueAtivo) {
      const atk = estado.ataqueAtivo;
      const anguloAtk = ANGULO_POR_DIRECAO[atk.direcao];
      const posX = centroX + Math.cos(anguloAtk) * atk.distancia;
      const posY = centroY + Math.sin(anguloAtk) * atk.distancia;

      // Seta/projétil geométrico
      ctx.save();
      ctx.translate(posX, posY);
      ctx.rotate(anguloAtk + Math.PI);
      ctx.strokeStyle = corLinha;
      ctx.fillStyle = corFundo;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-10, -10);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Etiqueta com a palavra ou número do ataque
      ctx.font = "bold 17px 'Courier New', monospace";
      const larguraTexto = ctx.measureText(atk.texto).width + 18;
      const alturaCaixa = 28;
      const offsetEtiquetaY = atk.direcao === "baixo" ? 32 : -32;

      ctx.fillStyle = corFundo;
      ctx.strokeStyle = corLinha;
      ctx.lineWidth = 2;
      ctx.fillRect(
        posX - larguraTexto / 2,
        posY + offsetEtiquetaY - alturaCaixa / 2,
        larguraTexto,
        alturaCaixa
      );
      ctx.strokeRect(
        posX - larguraTexto / 2,
        posY + offsetEtiquetaY - alturaCaixa / 2,
        larguraTexto,
        alturaCaixa
      );

      ctx.fillStyle = corLinha;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(atk.texto, posX, posY + offsetEtiquetaY);
    }

    ctx.restore();
  }

  // ==========================================================================
  // LOOP PRINCIPAL DO JOGO
  // ==========================================================================
  function loopJogo(timestamp) {
    if (!estado.ultimoFrame) {
      estado.ultimoFrame = timestamp;
    }
    const deltaSegundos = Math.min(0.05, (timestamp - estado.ultimoFrame) / 1000);
    estado.ultimoFrame = timestamp;

    if (estado.tempoTremor > 0) {
      estado.tempoTremor = Math.max(0, estado.tempoTremor - deltaSegundos);
    }

    if (estado.tempoFlashCor > 0) {
      estado.tempoFlashCor = Math.max(0, estado.tempoFlashCor - deltaSegundos);
      if (estado.tempoFlashCor === 0) {
        containerJogo.classList.remove("estado-dano", "estado-frenetico");
      }
    }

    if (estado.rodando && !estado.pausadoNaLoja && estado.ataqueAtivo) {
      estado.ataqueAtivo.distancia -= estado.ataqueAtivo.velocidade * deltaSegundos;

      // Raio de impacto no escudo/núcleo
      if (estado.ataqueAtivo.distancia <= 46) {
        const ataqueColidido = estado.ataqueAtivo;
        estado.ataqueAtivo = null;
        resolverColisaoAtaque(ataqueColidido);
      }
    }

    desenharArena();
    requestAnimationFrame(loopJogo);
  }

  // ==========================================================================
  // INICIALIZAÇÃO E BOTÕES DE PARTIDA
  // ==========================================================================
  function iniciarNovaPartida(materiaEscolhida) {
    estado.materia = materiaEscolhida;
    estado.rodando = true;
    estado.pausadoNaLoja = false;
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
    mostrarFeedback(
      "Gire o escudo para bloquear apenas o ataque com a resposta certa e desvie dos errados!",
      ""
    );
    enviarAlturaParaPortal();
  });

  // Inicializa o loop visual e avisa o portal que o jogo carregou
  desenharArena();
  requestAnimationFrame(loopJogo);
  notificarPortal({ type: "vrgame:ready" });
  enviarAlturaParaPortal();
})();