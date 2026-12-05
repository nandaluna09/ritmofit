"use strict";

const machinePhotoSource = "https://chocozap.jp/service/training_machine";
const machinePhotoBase = "https://chocozap.jp/_nuxt/";

function physitrackVideo(page, id) {
  return {
    source: "Physitrack",
    page: `https://us.physitrack.com/home-exercise-video/${page}`,
    src: `https://media.physitrack.com/exercises/${id}/en/video_1280x720.mp4`,
  };
}

function bipVideo(page, filename) {
  return {
    source: "BIP",
    page: `https://bip.fitness/en/exercises/${page}/video`,
    src: `https://bip.fitness/film/${filename}.mp4`,
  };
}

const demonstrations = {
  bridge: {
    poses: ["Comece com os pés inteiros no chão", "Eleve o quadril mantendo os ombros apoiados"],
    video: physitrackVideo("supine-bridge", "aa03ff0c-e9bc-4450-a3f5-fd27ad786ef4"),
  },
  "reverse-lunge": {
    poses: ["Comece em pé com os pés na largura do quadril", "Dê um passo atrás e aproxime o joelho do chão"],
    video: bipVideo("quads/bodyweight-reverse-lunge", "omvant-utfall-kroppsvikt-papper"),
  },
  "long-bridge": {
    poses: ["Apoie os calcanhares mais longe do quadril", "Suba o quadril com os joelhos levemente dobrados"],
    video: physitrackVideo("hamstring-bridge-hold-%25e2%2580%2593-long-lever", "4d53ce34-8686-4507-b00b-6cddd21e06bd"),
  },
  "dead-bug": {
    poses: ["Eleve os braços e dobre os joelhos a 90°", "Estenda um braço e a perna oposta perto do chão"],
    video: physitrackVideo("dead-bugs---version-3", "0919cd6d-cb01-40c7-b159-e3d9f603fde3"),
  },
  plank: {
    poses: ["Apoie os antebraços e mantenha o corpo alinhado", "Se precisar, faça a versão com os joelhos apoiados"],
    video: physitrackVideo("plank-on-forearms", "4722ad07-064b-4976-bcc4-f8dcfd443dd8"),
  },
  "leg-press": {
    poses: ["Apoie os pés e flexione os joelhos", "Empurre a plataforma sem travar os joelhos"],
    photo: "machines_lower_1_3_pc.DWbpprgY.jpg",
    reversePhotos: true,
    video: bipVideo("quads/leg-press", "benpress-papper"),
    videoNote: "A animação usa um leg press inclinado. Veja o modelo horizontal no vídeo da chocoZAP.",
    gymVideo: "SataSD1zOkk",
  },
  abduction: {
    poses: ["Comece com as almofadas do lado de fora dos joelhos", "Abra as pernas sem levantar o quadril"],
    photo: "machines_lower_3_3_pc.D2JmcgWi.jpg",
    video: bipVideo("glutes/machine-hip-abduction", "hoftabduktion-i-maskin-papper"),
    gymVideo: "fqp5QalSuBo",
  },
  adduction: {
    poses: ["Comece com as almofadas do lado de dentro dos joelhos", "Aproxime as pernas com controle"],
    photo: "machines_lower_2_3_pc.DrpDw8hT.jpg",
    video: bipVideo("quads/machine-hip-adduction", "adduktion-i-maskin-papper"),
    gymVideo: "VAjnR485EDw",
  },
  "chest-press": {
    poses: ["Comece com as alças na altura do peito", "Empurre as alças à frente"],
    photo: "machines_upper_2_3_pc.UPYHLjzZ.jpg",
    video: bipVideo("chest/machine-chest-press", "brostpress-i-maskin-papper"),
    gymVideo: "0cMT-lgsKgs",
  },
  "lat-pulldown": {
    poses: ["Segure as alças acima da cabeça", "Puxe trazendo os cotovelos para baixo"],
    photo: "machines_upper_3_3_pc.TjA1FZZ7.jpg",
    video: bipVideo("back/wide-grip-lat-pulldown", "latsdrag-brett-grepp-papper"),
    gymVideo: "Wh0YlwCaewk",
  },
  "shoulder-press": {
    poses: ["Comece com as alças próximas aos ombros", "Empurre para cima com as costas apoiadas"],
    photo: "machines_upper_1_3_pc.DNSj-03i.jpg",
    video: bipVideo("shoulders/machine-shoulder-press", "axelpress-i-maskin-papper"),
    gymVideo: "1yDi4LI74QQ",
  },
  dips: {
    poses: ["Comece com os cotovelos dobrados", "Empurre as alças para baixo sem levantar os ombros"],
    photo: "machines_upper_5_3_pc.dzIUWaSF.jpg",
    video: bipVideo("triceps/machine-dips", "dips-i-maskin-papper"),
    gymVideo: "PK_zscbmdzM",
  },
  "biceps-curl": {
    poses: ["Apoie os braços e segure as alças", "Dobre os cotovelos com os punhos alinhados"],
    photo: "machines_upper_4_3_pc.Cxvk_bBo.jpg",
    video: bipVideo("biceps/machine-curl", "bicepscurl-i-maskin-papper"),
    gymVideo: "7lGbWosDci0",
  },
  "ab-bench": {
    poses: ["Apoie os pés nos rolos e comece com o tronco baixo", "Eleve o tronco em uma amplitude confortável"],
    photo: "machines_upper_7_3_pc.DpnLcBcX.jpg",
    stackedPhotos: true,
    video: physitrackVideo("sit-up%252c-crook-lying%252c-reclined-45%25c2%25b0", "6062eb45-b06b-4e1e-8217-dd2f58cc5c13"),
    gymVideo: "99EunhcvKkg",
  },
};
