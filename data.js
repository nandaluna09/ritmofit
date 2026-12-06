const equipment = {
  "leg-press": {
    name: "Leg press",
    japanese: "レッグプレス",
    category: "Inferiores",
    count: 1,
    note: "Trabalha quadríceps e glúteos. Ajuste o banco para manter o quadril apoiado durante toda a descida.",
  },
  "ad-abduction": {
    name: "Cadeira adutora / abdutora",
    japanese: "アダクション / アブダクション",
    category: "Inferiores",
    count: 1,
    note: "Na abdução, empurre as almofadas para fora. Na adução, use a configuração indicada na máquina para fechar as pernas.",
  },
  "lat-pulldown": {
    name: "Puxada alta",
    japanese: "ラットプルダウン",
    category: "Superiores",
    count: 1,
    note: "Trabalha costas e bíceps. Ajuste o apoio das coxas e traga as alças em direção à frente do peito.",
  },
  "chest-press": {
    name: "Supino na máquina",
    japanese: "チェストプレス",
    category: "Superiores",
    count: 1,
    note: "Trabalha peito, ombros e tríceps. Regule o assento para deixar as alças na altura do peito.",
  },
  "shoulder-press": {
    name: "Desenvolvimento de ombros",
    japanese: "ショルダープレス",
    category: "Superiores",
    count: 1,
    note: "Trabalha ombros e tríceps. Regule o assento para começar com as alças próximas à altura dos ombros.",
  },
  dips: {
    name: "Dips na máquina",
    japanese: "ディップス",
    category: "Superiores",
    count: 1,
    note: "Trabalha principalmente tríceps. Mantenha os cotovelos perto do corpo e empurre as alças para baixo.",
  },
  "biceps-curl": {
    name: "Rosca de bíceps",
    japanese: "バイセプスカール",
    category: "Superiores",
    count: 1,
    note: "Apoie os braços na almofada e flexione os cotovelos com controle, mantendo os punhos alinhados.",
  },
  "ab-bench": {
    name: "Banco abdominal",
    japanese: "アブベンチ",
    category: "Core",
    count: 2,
    note: "Apoie os pés nos rolos. Comece com uma amplitude curta e eleve o tronco sem puxar o pescoço.",
  },
  treadmill: {
    name: "Esteira",
    japanese: "トレッドミル",
    category: "Cardio",
    count: 5,
    note: "Para aquecer, caminhe em um ritmo confortável por 5 a 8 minutos. Inicie com velocidade baixa.",
  },
  bike: {
    name: "Bicicleta ergométrica",
    japanese: "バイク",
    category: "Cardio",
    count: 1,
    note: "Ajuste o selim para manter o joelho levemente flexionado no ponto mais baixo da pedalada.",
  },
};

const exercises = {
  "leg-press": {
    name: "Leg press",
    machine: "leg-press",
    muscles: "Quadríceps e glúteos",
    cue: "Apoie os pés inteiros na plataforma. Desça até onde consegue manter o quadril apoiado e empurre sem travar os joelhos.",
    rest: "90–120 s",
  },
  bridge: {
    name: "Elevação de quadril",
    muscles: "Glúteos",
    cue: "Deite de costas com os joelhos dobrados e os pés apoiados. Eleve o quadril, pause por um segundo no alto e desça com controle.",
    rest: "60–90 s",
  },
  abduction: {
    name: "Cadeira abdutora",
    machine: "ad-abduction",
    muscles: "Lateral dos glúteos",
    cue: "Mantenha o quadril no assento, empurre as almofadas para fora e controle a volta.",
    rest: "60–90 s",
  },
  adduction: {
    name: "Cadeira adutora",
    machine: "ad-abduction",
    muscles: "Parte interna das coxas",
    cue: "Ajuste a máquina para adução. Feche as pernas com controle e volte até uma abertura confortável.",
    rest: "60–90 s",
  },
  "reverse-lunge": {
    name: "Afundo reverso",
    muscles: "Glúteos e quadríceps",
    cue: "Dê um passo para trás, dobre os joelhos e volte empurrando o chão com o pé da frente. Use um apoio fixo para o equilíbrio se precisar.",
    rest: "60–90 s após os dois lados",
  },
  "long-bridge": {
    name: "Ponte com calcanhares à frente",
    muscles: "Posteriores de coxa e glúteos",
    cue: "Deite de costas, apoie os calcanhares um pouco mais longe do quadril e mantenha os joelhos levemente dobrados. Pressione os calcanhares no chão ao elevar o quadril.",
    rest: "60–90 s",
  },
  "chest-press": {
    name: "Supino na máquina",
    machine: "chest-press",
    muscles: "Peito e tríceps",
    cue: "Ajuste as alças à altura do peito. Com as costas apoiadas, empurre e retorne devagar.",
    rest: "60–90 s",
  },
  "lat-pulldown": {
    name: "Puxada alta",
    machine: "lat-pulldown",
    muscles: "Costas e bíceps",
    cue: "Ajuste o apoio das coxas. Traga as alças em direção à frente do peito, levando os cotovelos para baixo, e suba com controle.",
    rest: "60–90 s",
  },
  "shoulder-press": {
    name: "Desenvolvimento de ombros",
    machine: "shoulder-press",
    muscles: "Ombros e tríceps",
    cue: "Regule o assento para começar com as alças próximas aos ombros. Empurre para cima com as costas apoiadas.",
    rest: "60–90 s",
  },
  dips: {
    name: "Dips na máquina",
    machine: "dips",
    muscles: "Tríceps e peito",
    cue: "Com as costas apoiadas e os cotovelos próximos ao tronco, empurre as alças para baixo e retorne devagar.",
    rest: "60–90 s",
  },
  "biceps-curl": {
    name: "Rosca de bíceps",
    machine: "biceps-curl",
    muscles: "Bíceps",
    cue: "Apoie os braços na almofada e flexione os cotovelos sem embalar o tronco.",
    rest: "60–90 s",
  },
  "dead-bug": {
    name: "Dead bug",
    muscles: "Abdômen",
    cue: "Deite de costas com braços e joelhos elevados. Estenda um braço e a perna oposta com a lombar apoiada. Alterne os lados.",
    rest: "45–60 s após os dois lados",
  },
  "ab-bench": {
    name: "Abdominal no banco",
    machine: "ab-bench",
    muscles: "Abdômen",
    cue: "Apoie os pés nos rolos. Eleve o tronco em uma amplitude confortável, sem puxar o pescoço.",
    rest: "45–60 s",
  },
  plank: {
    name: "Prancha",
    muscles: "Abdômen e estabilidade",
    cue: "Apoie os antebraços e mantenha o tronco alinhado, respirando durante a série. Apoie os joelhos para facilitar.",
    rest: "45–60 s",
  },
};

function session(day, title, minutes, effort, movements) {
  return {
    day, title, minutes, effort,
    movements: movements.map(([id, sets, target, unit = "reps"]) => ({ id, sets, target, unit })),
  };
}

const legsAndGlutes = [
  ["leg-press", 3, "10–12"],
  ["bridge", 2, "12–15"],
  ["abduction", 2, "12–15"],
  ["chest-press", 2, "10–12"],
  ["lat-pulldown", 2, "10–12"],
  ["dead-bug", 2, "8–10", "por lado"],
];

// The original prescriptions let weekly records from older versions keep their exercises.
const previousPrograms = {
  3: [
    session("Seg", "Pernas e glúteos", "35–45", "moderado", legsAndGlutes),
    session("Qua", "Posterior e core", "30–40", "moderado", [
      ["reverse-lunge", 2, "8–10", "por lado"],
      ["long-bridge", 2, "10–12"],
      ["shoulder-press", 2, "10–12"],
      ["lat-pulldown", 2, "10–12"],
      ["ab-bench", 2, "10–15"],
    ]),
    session("Sex", "Glúteos e estabilidade", "35–45", "moderado", [
      ["leg-press", 3, "10–12"],
      ["abduction", 2, "12–15"],
      ["adduction", 2, "12–15"],
      ["dips", 2, "10–12"],
      ["lat-pulldown", 2, "10–12"],
      ["plank", 2, "20–30", "s"],
    ]),
  ],
  4: [
    session("Seg", "Pernas e glúteos", "35–45", "moderado", legsAndGlutes),
    session("Ter", "Corpo inteiro leve", "25–35", "leve", [
      ["adduction", 1, "12–15"],
      ["long-bridge", 1, "10–12"],
      ["shoulder-press", 2, "10–12"],
      ["lat-pulldown", 2, "10–12"],
      ["plank", 2, "20–30", "s"],
    ]),
    session("Qui", "Posterior e glúteos", "30–40", "moderado", [
      ["reverse-lunge", 2, "8–10", "por lado"],
      ["long-bridge", 2, "10–12"],
      ["abduction", 2, "12–15"],
      ["dips", 2, "10–12"],
      ["lat-pulldown", 2, "10–12"],
    ]),
    session("Sáb", "Pernas e core", "35–45", "moderado", [
      ["leg-press", 3, "10–12"],
      ["bridge", 2, "12–15"],
      ["chest-press", 2, "10–12"],
      ["lat-pulldown", 2, "10–12"],
      ["biceps-curl", 1, "10–15"],
      ["ab-bench", 2, "10–15"],
    ]),
  ],
  5: [
    session("Seg", "Pernas e glúteos", "30–40", "moderado", legsAndGlutes.filter(([id]) => id !== "abduction")),
    session("Ter", "Corpo inteiro leve", "25–35", "leve", [
      ["abduction", 1, "12–15"],
      ["adduction", 1, "12–15"],
      ["shoulder-press", 2, "10–12"],
      ["lat-pulldown", 1, "10–12"],
      ["plank", 2, "20–30", "s"],
    ]),
    session("Qua", "Posterior e glúteos", "30–40", "moderado", [
      ["reverse-lunge", 2, "8–10", "por lado"],
      ["long-bridge", 2, "10–12"],
      ["abduction", 2, "12–15"],
      ["dips", 2, "10–12"],
      ["lat-pulldown", 2, "10–12"],
    ]),
    session("Sex", "Pernas e estabilidade", "35–45", "moderado", [
      ["leg-press", 3, "10–12"],
      ["bridge", 2, "12–15"],
      ["chest-press", 2, "10–12"],
      ["lat-pulldown", 2, "10–12"],
      ["ab-bench", 2, "10–15"],
    ]),
    session("Sáb", "Técnica e core", "25–35", "leve", [
      ["long-bridge", 1, "10–12"],
      ["abduction", 1, "12–15"],
      ["shoulder-press", 1, "10–12"],
      ["lat-pulldown", 1, "10–12"],
      ["biceps-curl", 1, "10–15"],
      ["dead-bug", 2, "8–10", "por lado"],
    ]),
  ],
};

const workoutTemplates = {
  A: previousPrograms[3][0],
  B: previousPrograms[3][1],
  C: previousPrograms[3][2],
  D: previousPrograms[4][3],
  E: previousPrograms[5][4],
};

const workoutLetters = Object.keys(workoutTemplates);
const schedules = Object.fromEntries(Object.entries(previousPrograms).map(([frequency, program]) => [
  frequency, program.map(({ day }, index) => ({ day, letter: workoutLetters[index] })),
]));
