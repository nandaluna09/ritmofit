"use strict";

const mobilityMoves = {
  "hip-rotations": {
    name: "Rotação de quadril 90/90",
    cue: "Sente-se com os joelhos dobrados e os pés no chão. Leve os joelhos para um lado, volte ao meio e alterne. Apoie as mãos atrás do corpo se precisar.",
    photoAlt: "Posição sentada com os dois joelhos dobrados e voltados para o mesmo lado",
    video: physitrackVideo("hip-90-90-rotations", "b05bf69a-08cf-44ba-b503-88d08b5fc7a3"),
  },
  "hip-flexor": {
    name: "Alongamento de quadril ajoelhado",
    cue: "Apoie um joelho no colchonete e coloque o outro pé à frente. Contraia de leve o glúteo da perna de trás e incline a pelve para trás mantendo o tronco alto. Procure sentir a parte da frente do quadril da perna ajoelhada.",
    photoAlt: "Um joelho no colchonete, o outro pé à frente e o tronco ereto",
    video: physitrackVideo("hip-flexor-stretch-in-half-kneeling---version-2", "ca32499c-c1c2-4846-93ca-5f65a94236d2"),
  },
  "active-hamstrings": {
    name: "Mobilidade de posterior de coxa deitada",
    cue: "Deite de costas e segure atrás de uma coxa com o joelho dobrado. Estenda devagar esse joelho até sentir tensão leve atrás da coxa e volte a dobrá-lo. Mantenha o quadril apoiado e alterne de lado ao final da série.",
    photoAlt: "Pessoa deitada segurando a coxa com uma perna levantada",
    video: physitrackVideo("supine-hamstring-stretch-v2", "817a068f-37ff-4bbc-9959-76ffd8940739"),
  },
  "half-split": {
    name: "Meio espacate ajoelhado",
    cue: "Com um joelho apoiado, coloque o outro calcanhar à frente. Recue o quadril e estenda a perna da frente de forma confortável, com a ponta do pé para cima. Incline o tronco a partir do quadril. Apoie as mãos em blocos firmes se precisar.",
    photoAlt: "Um joelho apoiado e a perna da frente estendida com o calcanhar no chão",
    video: physitrackVideo("hamstring-stretch-in-half-kneeling", "47a24887-c2f1-4daa-b1d2-44e85ca92e67"),
  },
  "adductor-rock": {
    name: "Mobilidade de adutores em quatro apoios",
    cue: "Em quatro apoios no colchonete, afaste os joelhos até uma abertura confortável. Leve o quadril devagar na direção dos calcanhares, mantendo as costas alongadas, e volte.",
    photoAlt: "Mãos no colchonete com os joelhos afastados e o quadril recuado",
    video: physitrackVideo("quadruped-rock-back---hip-adductor-stretch", "6b5f93f9-afcb-44ff-8251-81daf81a15e3"),
  },
  butterfly: {
    name: "Borboleta deitada",
    cue: "Deite de costas e junte as plantas dos pés. Deixe os joelhos se abrirem pelo peso das pernas. Use uma toalha dobrada sob cada coxa se precisar de apoio para respirar com conforto.",
    photoAlt: "Pessoa deitada com as plantas dos pés juntas e os joelhos abertos",
    video: physitrackVideo("supine-butterfly-stretch", "f463ad6d-9548-48a8-a3af-6156c89b49ea"),
    videoNote: "Você pode deixar as mãos relaxadas. Comece com uma abertura menor que a da demonstração.",
  },
  "seated-straddle": {
    name: "Abertura lateral sentada",
    cue: "Sente-se com as pernas abertas em V e os joelhos voltados para cima. Apoie as mãos à frente e incline um pouco o tronco a partir do quadril. Comece na abertura que você consegue sustentar com controle.",
    photoAlt: "Pessoa sentada com as pernas em V e as mãos apoiadas entre elas",
    video: {
      source: "DVIDS · U.S. Navy",
      page: "https://www.dvidshub.net/video/774072/seated-straddle-stretch-fitness-workout",
      src: "https://d34w7g4gy10iej.cloudfront.net/video/2011/DOD_108077150/DOD_108077150-1024x576-1769k.mp4",
    },
  },
  "lateral-shift": {
    name: "Deslocamento lateral do quadril",
    cue: "Em pé, afaste os pés e dobre um pouco os joelhos. Leve o quadril para um lado enquanto a outra perna se estende. Mantenha o joelho que dobra na direção dos dedos do pé. Volte ao centro e alterne. Use um apoio fixo se precisar.",
    photoAlt: "Pés afastados com o quadril deslocado para a perna que está dobrada",
    video: physitrackVideo("sumo-squat-with-adductor-stretch", "9f8bf3d4-b963-4ce4-849c-36ac288aacca"),
  },
  "supported-front-split": {
    name: "Espacate frontal parcial com apoio",
    cue: "Comece com um joelho no colchonete, o outro pé à frente e as mãos apoiadas. Use um bloco firme sob a parte alta da coxa da frente para limitar a descida. Leve o calcanhar um pouco à frente, com o quadril voltado para a frente, e volte com ajuda das mãos. Se precisar de uma opção mais fácil, repita o meio espacate ajoelhado.",
    photoAlt: "Pessoa com uma perna à frente, um joelho atrás e um bloco sustentando a coxa",
    video: {
      source: "Fitwill",
      page: "https://fitwill.app/exercise/9767/supported-split/",
      src: "https://fitwill.app/videos/9767/supported-split.mp4#t=0,9",
    },
    videoNote: "A demonstração usa uma abertura maior. Escolha um apoio alto o suficiente para entrar e sair da posição com controle.",
  },
};

const mobilityRoutines = {
  A: {
    focus: "Quadril e parte da frente das pernas",
    minutes: "5–7 min",
    steps: [
      ["hip-rotations", "1 série de 6 por lado"],
      ["hip-flexor", "2 × 20–30 s por lado"],
      ["half-split", "2 × 20–30 s por lado"],
    ],
  },
  B: {
    focus: "Posterior de coxa e abertura frontal",
    minutes: "5–7 min",
    steps: [
      ["active-hamstrings", "2 séries de 6 por lado"],
      ["half-split", "2 × 20–30 s por lado"],
      ["supported-front-split", "1 × 10–20 s por lado"],
    ],
  },
  C: {
    focus: "Parte interna das pernas e abertura lateral",
    minutes: "4–6 min",
    steps: [
      ["adductor-rock", "2 séries de 8 movimentos"],
      ["butterfly", "2 × 20–30 s"],
      ["seated-straddle", "2 × 20–30 s"],
    ],
  },
  D: {
    focus: "Prática da abertura frontal com apoio",
    minutes: "6–8 min",
    steps: [
      ["active-hamstrings", "1 série de 8 por lado"],
      ["hip-flexor", "2 × 20–30 s por lado"],
      ["half-split", "1 × 20–30 s por lado"],
      ["supported-front-split", "2 × 10–20 s por lado"],
    ],
  },
  E: {
    focus: "Controle do quadril para a abertura lateral",
    minutes: "5–7 min",
    steps: [
      ["hip-rotations", "1 série de 5 por lado"],
      ["lateral-shift", "2 séries de 6 por lado"],
      ["adductor-rock", "1 série de 8 movimentos"],
      ["seated-straddle", "2 × 20–30 s"],
    ],
  },
};
