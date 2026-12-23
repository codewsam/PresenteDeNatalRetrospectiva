/* ==========================================================================
   DADOS DA RETROSPECTIVA — Edite textos, nomes e legendas aqui
   ========================================================================== */

window.WRAPPED_DATA = {
  meta: {
    year: "2026",
    coupleTitle: "Nossa Retrospectiva",
    boyfriendName: "Samuel",
    music: {
      src: "assets/music.mp3",
      startTime: 0, // Segundo inicial (ex: 38 para começar direto no refrão)
      volume: 0.42,
    },
  },

  teasers: {
    photos: {
      line1: "A gente registrou quase tudo esse ano...",
      line2: "Mas você tem ideia de quantas fotos?",
      accent: "#00f0ff",
      anim: "anim-split",
    },
    snacks: {
      line1: "Esse ano comemos MUITO lanche...",
      line2: "Mas um se destacou.",
      accent: "#ff9b3d",
      anim: "anim-punch",
    },
    movies: {
      line1: "Também teve muita tela ligada e sofá...",
      line2: "Olha o tanto que a gente assistiu.",
      accent: "#c8ff2e",
      anim: "anim-curtain",
    },
    months: {
      line1: "Foram muitos momentos bons...",
      line2: "Vamos reviver mês por mês.",
      accent: "#ff2e93",
      anim: "anim-focus",
    },
    letter: {
      line1: "E pra fechar esse ano...",
      line2: "Queria te dizer uma coisa.",
      accent: "#ff2e93",
      anim: "anim-glow",
    },
  },

  carousel: {
    statNumber: 1000,
    statPrefix: "+",
    caption: "fotos juntos esse ano",
    photos: [
      "assets/media/carousel/01.jpg",
      "assets/media/carousel/02.jpg",
      "assets/media/carousel/03.jpg",
      "assets/media/carousel/04.jpg",
      "assets/media/carousel/05.jpg",
      "assets/media/carousel/06.jpg",
      "assets/media/carousel/07.jpg",
      "assets/media/carousel/08.jpg",
    ],
  },

  snackQuiz: {
    question: "Qual lanche a gente mais pediu esse ano?",
    options: [
      { id: "pastel", label: "Pastel", icon: "🥟", pct: 11 },
      { id: "pizza", label: "Pizza", icon: "🍕", pct: 39, isWinner: true },
      { id: "acai", label: "Açaí", icon: "🍨", pct: 36 },
      { id: "salgado", label: "Salgado de lanchonete", icon: "🥐", pct: 8 },
      { id: "hamburguer", label: "Hambúrguer", icon: "🍔", pct: 6 },
    ],
    reveal: {
      winnerName: "Pizza!",
      hitMessage: "Acertou! Ganhou do açaí por muito pouco.",
      missMessage: "Quase… foi pizza, mas o açaí chegou colado.",
      photos: [
        "assets/media/snacks/02.jpg",
        "assets/media/snacks/03.jpg",
        "assets/media/snacks/04.jpg",
        "assets/media/snacks/01.jpg",
        "assets/media/snacks/05.jpg",
      ],
    },
  },

  movies: {
    statNumber: 60,
    statPrefix: "+",
    caption: "filmes e séries assistidos esse ano",
    photos: [
      "assets/media/movies/01.jpg",
      "assets/media/movies/02.jpg",
      "assets/media/movies/03.jpg",
      "assets/media/movies/04.jpg",
      "assets/media/movies/05.jpg",
      "assets/media/movies/06.jpg",
    ],
  },

  monthsFirstHalf: [
    {
      month: "Janeiro",
      caption: "Levamos muitos gatos no veterinário",
      media: "assets/media/months/01-jan.jpg",
      type: "image",
      accent: "#00f0ff",
    },
    {
      month: "Fevereiro",
      caption: "Fomos para o Carnaval",
      media: "assets/media/months/02-fev.jpg",
      type: "image",
      accent: "#ff2e93",
    },
    {
      month: "Março",
      caption: "Completamos mais um ano juntos",
      media: "assets/media/months/03-mar.jpg",
      type: "image",
      accent: "#c8ff2e",
    },
    {
      month: "Abril",
      caption: "Andamos de patinete",
      media: "assets/media/months/04-abr.jpg",
      type: "image",
      accent: "#ff9b3d",
      fit: "contain-blur",
    },
    {
      month: "Maio",
      caption: "Resgatamos gatinhos",
      media: "assets/media/months/05-mai.jpg",
      type: "image",
      accent: "#00f0ff",
      fit: "contain-blur",
    },
    {
      month: "Junho",
      caption: "Pulamos no pula-pula",
      media: "assets/media/months/06-jun.jpg",
      type: "image",
      accent: "#ff2e93",
    },
  ],

  battle: {
    fightMedia: "assets/media/battle/01-luta.jpg",
    victoryMedia: "assets/media/battle/02-vitoria.jpg",
    question: "Quem venceu a batalha?",
    optionMe: "Samuel",
    optionHer: "Você",
    riggedNoteHer: "Opa… erro no sistema, recalculando.",
    riggedFinalHer: "Resultado oficial corrigido.",
    riggedNoteMe: "Sem discussão.",
    victoryTitle: "Eu venci 🏆",
    victoryCaption: "Contra fotos não tem argumento.",
  },

  monthsSecondHalf: [
    {
      month: "Julho",
      caption: "Você começou a trabalhar na orla",
      media: "assets/media/months/07-jul.jpg",
      type: "image",
      accent: "#00f0ff",
    },
    {
      month: "Agosto",
      caption: "Passamos 9 horas na saída da Ewdja",
      media: "assets/media/months/08-ago.jpg",
      type: "image",
      accent: "#ff9b3d",
    },
    {
      month: "Setembro",
      caption: "Olhei o calendário por causa das Skol Beats",
      media: "assets/media/months/09-set.jpg",
      type: "image",
      accent: "#c8ff2e",
    },
    {
      month: "Outubro",
      caption: "Fomos ao parque",
      media: "assets/media/months/10-out.jpg",
      type: "image",
      accent: "#00f0ff",
      fit: "contain-blur",
    },
    {
      month: "Novembro",
      caption: "Casamos a Vanessa",
      media: "assets/media/months/11-nov.jpg",
      type: "image",
      accent: "#ff2e93",
    },
    {
      month: "Dezembro",
      caption: "Fomos em brechós",
      media: "assets/media/months/12-dez.mp4",
      type: "video",
      accent: "#c8ff2e",
    },
  ],

  finalLetter: {
    title: "Obrigado por esse ano",
    paragraphs: [
      "Passar por cada mês desse ano com você só me lembra o quanto eu tenho sorte de te ter por perto.",
      "Entre mais de mil fotos, pizzas, filmes, gatinhos, risadas e até batalha no pula-pula, o melhor de tudo sempre foi dividir cada momento com você.",
      "Que o próximo ano seja ainda melhor pra gente. Eu te amo muito."
    ],
    signature: "Samuel ♥",
  },
};
