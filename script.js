

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const overlayButtons = document.getElementById("overlayButtons");
const startButton = document.getElementById("startButton");

const W = canvas.width;
const H = canvas.height;
const GROUND = 365;

let state = "menu";
let level = 0;
let x = 60;
let y = GROUND - 48;
let vy = 0;
let grounded = true;
let facing = 1;
let keys = {};
let moving = false;
let jumpPressed = false;
let animation = 0;

const speed = 4;
const gravity = 0.65;
const jumpPower = -12;

const phrases = [
  "Hoje é um dia muito especial... é o dia da garota que eu mais amo. ♡",

  "Eu sei que estou longe de você, mas queria muito te dar algo especial. Pensei em várias coisas, mas acabei escolhendo algo que eu mesmo pudesse fazer, algo que me divertisse e que tivesse um pouquinho de mim. Então, preparei esse site, todinho para você.",

  "Feliz aniversário, meu amor! Eu te desejo muitos anos de vida, muita felicidade e que todos os seus sonhos se realizem. Você é a garota que eu mais amo nesse mundo. Eu penso em você todos os dias e conto os dias para poder estar ao seu lado, te abraçar, te beijar e aproveitar cada segundo juntinho de você. Você não imagina o quanto eu quero que esse dia chegue.",

  "Então, eu pensei em fazer algo diferente... e se eu pudesse passar esse aniversário com você, mesmo de longe, através de um pequeno joguinho? Assim, você teria um pedacinho de mim aí, pertinho de você, mesmo que seja só em forma de pixels. ♡",

  "Eu espero que você receba todo o carinho que merece hoje. E, mesmo que por enquanto a gente não possa estar juntinho de verdade, eu queria que você sentisse que estamos juntos de alguma forma. Porque a distância pode separar nossos abraços, mas não muda o quanto eu amo você."
];

const levelObstacles = [
  [250, 440, 610],
  [200, 380, 560],
  [280, 480],
  [220, 400, 590],
  [300, 500]
];

let obstacles = [];
let doorX = 735;
let girlX = 720;

// CONFIGURAÇÃO
function resetPlayer() {
  x = 60;
  y = GROUND - 48;
  vy = 0;
  grounded = true;
  facing = 1;
}

function setOverlay(title, text, buttons) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlayButtons.innerHTML = "";

  buttons.forEach(item => {
    const button = document.createElement("button");
    button.textContent = item.text;
    button.addEventListener("click", item.action);
    overlayButtons.appendChild(button);
  });

  // Volta a caixa de mensagem para o início
  const panel = overlay.querySelector(".panel");
  if (panel) panel.scrollTop = 0;

  overlay.classList.remove("hidden");
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

// INÍCIO E FASES
function startGame() {
  level = 0;
  state = "playing";
  resetPlayer();
  prepareLevel();
  hideOverlay();
}

function prepareLevel() {
  resetPlayer();

  if (level < phrases.length) {
    obstacles = levelObstacles[level].map(position => ({
      x: position,
      w: 35,
      h: 35
    }));
  } else {
    obstacles = [];
  }
}

function showPhrase() {
  state = "message";

  setOverlay(`♡ FASE ${level + 1} ♡`, phrases[level], [
    { text: "JOGAR PRÓXIMA FASE", action: nextLevel }
  ]);
}

function nextLevel() {
  level++;

  if (level < phrases.length) {
    state = "playing";
    prepareLevel();
    hideOverlay();
  } else {
    state = "finalWalk";
    prepareLevel();
    hideOverlay();
  }
}

// ENCONTRO COM A MENINA
function meetGirl() {
  state = "proposal";

  setOverlay(
    "♡ UMA SURPRESA ♡",
    "Meu amor, eu preparei mais uma coisinha para você... Seu namorado quer te dar um presente. Você aceita? ♡",
    [
      { text: "SIM, ACEITO ♡", action: acceptGift },
      { text: "NÃO", action: gameOver }
    ]
  );
}

// PRESENTE
function acceptGift() {
  state = "accepted";

  setOverlay(
    "♡ VOCÊ ACEITOU! ♡",
    "Você aceitou minha aliança! Queria muito poder colocar ela no seu dedo de verdade, mas, por enquanto, esse é o meu jeitinho de te presentear. E enquanto a gente não está junto fisicamente, a gente pelo menos vai estar junto aqui dentro. ♡",
    [
      { text: "CONTINUAR", action: happyEnding }
    ]
  );
}

// FINAL FELIZ
function happyEnding() {
  state = "ending";

  setOverlay(
    "FELIZ ANIVERSÁRIO ♡",
    "Feliz aniversário, meu amor! Eu te amo muito e espero que você tenha gostado de cada pedacinho desse presente. ♡",
    [
      { text: "CLIQUE AQUI PARA RECOMEÇAR", action: startGame }
    ]
  );
}

// GAME OVER
function gameOver() {
  state = "gameover";

  setOverlay(
    "GAME OVER ♡",
    "Ah... acho que meu presentinho não foi aceito. Ele ficou tristinho, mas ainda deseja que seu dia seja lindo e cheio de felicidade. ♡",
    [
      { text: "RECOMEÇAR", action: startGame }
    ]
  );
}

// CONTROLES DO JOGADOR
function pressLeft() { keys.left = true; }
function pressRight() { keys.right = true; }
function releaseLeft() { keys.left = false; }
function releaseRight() { keys.right = false; }
function jump() { jumpPressed = true; }

window.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(e.key)) {
    e.preventDefault();
  }

  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") pressLeft();
  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") pressRight();

  if (e.key === "ArrowUp" || e.key === " " || e.key.toLowerCase() === "w") {
    jump();
  }
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") releaseLeft();
  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") releaseRight();
});

window.addEventListener("blur", () => {
  keys = {};
  moving = false;
});

// CONTROLES PARA CELULAR
function bindHoldButton(id, onDown, onUp) {
  const button = document.getElementById(id);

  button.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    onDown();
  });

  button.addEventListener("pointerup", onUp);
  button.addEventListener("pointercancel", onUp);
  button.addEventListener("lostpointercapture", onUp);
}

bindHoldButton("leftButton", pressLeft, releaseLeft);
bindHoldButton("rightButton", pressRight, releaseRight);

document.getElementById("jumpButton").addEventListener("pointerdown", (e) => {
  e.preventDefault();
  jump();
});

// DESENHOS PIXEL ART
function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function drawCloud(x, y) {
  rect(x, y, 60, 18, "#ffffff");
  rect(x + 12, y - 12, 36, 24, "#ffffff");
  rect(x + 30, y - 20, 25, 25, "#ffffff");
}

function drawTree(x, y) {
  rect(x + 12, y + 30, 14, 50, "#9b6c60");
  rect(x, y, 38, 40, "#8fc49a");
  rect(x - 8, y + 12, 24, 24, "#8fc49a");
  rect(x + 22, y + 8, 26, 25, "#8fc49a");
  rect(x + 5, y - 8, 25, 24, "#a8d5a6");
}

function drawWorld() {
  rect(0, 0, W, H, "#cce9ff");

  // Sol
  rect(660, 55, 60, 60, "#ffe9a6");
  rect(675, 40, 30, 90, "#ffe9a6");
  rect(645, 70, 90, 30, "#ffe9a6");

  // Nuvens
  drawCloud(80, 70);
  drawCloud(350, 110);
  drawCloud(530, 55);

  // Montanhas
  rect(0, 260, 140, 105, "#b6d7dc");
  rect(100, 230, 170, 135, "#b6d7dc");
  rect(280, 280, 130, 85, "#b6d7dc");
  rect(450, 245, 180, 120, "#b6d7dc");
  rect(640, 270, 160, 95, "#b6d7dc");

  // Árvores
  drawTree(90, 280);
  drawTree(390, 280);
  drawTree(620, 275);

  // Chão
  rect(0, GROUND, W, H - GROUND, "#a5d49e");
  rect(0, GROUND, W, 12, "#79b77c");
  rect(0, GROUND + 12, W, H - GROUND - 12, "#d8c1a4");

  // Flores
  for (let i = 0; i < 18; i++) {
    const fx = i * 48 + 15;
    rect(fx, 400 + (i % 3) * 8, 5, 5, i % 2 ? "#f8aeca" : "#fff4b0");
  }
}

function drawObstacle(obstacle) {
  rect(obstacle.x, GROUND - obstacle.h, obstacle.w, obstacle.h, "#b87977);
  rect(obstacle.x - 5, GROUND - obstacle.h + 10, obstacle.w + 10, 10, "#e8a2ad");
  rect(obstacle.x + 5, GROUND - obstacle.h + 5, 8, 8, "#fff0f0");
}

function drawDoor() {
  rect(doorX, GROUND - 90, 55, 90, "#9b6c96");
  rect(doorX + 7, GROUND - 82, 41, 82, "#e8d4f5");
  rect(doorX + 17, GROUND - 70, 8, 8, "#a77db4");
  rect(doorX + 34, GROUND - 45, 5, 5, "#b77d9b");
  rect(doorX - 8, GROUND - 5, 70, 5, "#826285");
}

// MENINO
function drawBoy(px, py) {
  const bob = moving && grounded ? Math.sin(animation) * 2 : 0;
  py += bob;

  // Cabelo
  rect(px + 8, py, 28, 10, "#30252b");
  rect(px + 4, py + 8, 36, 9, "#30252b");
  rect(px + 6, py + 3, 9, 8, "#30252b");

  // Rosto
  rect(px + 10, py + 10, 24, 20, "#f0c49d");
  rect(px + 6, py + 13, 6, 12, "#f0c49d");
  rect(px + 32, py + 13, 6, 12, "#f0c49d");

  // Olhos
  rect(px + 15, py + 17, 4, 4, "#30252b");
  rect(px + 26, py + 17, 4, 4, "#30252b");

  // Roupa preta
  rect(px + 7, py + 30, 34, 17, "#292b36");
  rect(px + 3, py + 33, 8, 13, "#292b36");
  rect(px + 35, py + 33, 8, 13, "#292b36");

  // Pernas
  rect(px + 9, py + 47, 12, 13, "#343447");
  rect(px + 27, py + 47, 12, 13, "#343447");

  // Sapatos
  rect(px + 5, py + 58, 17, 6, "#f5e5e5");
  rect(px + 26, py + 58, 17, 6, "#f5e5e5");
}

// MENINA
function drawGirl(px, py) {
  // Cabelo
  rect(px + 7, py, 32, 10, "#493044");
  rect(px + 3, py + 7, 40, 35, "#493044");
  rect(px + 5, py + 32, 10, 20, "#493044");
  rect(px + 33, py + 32, 10, 20, "#493044");

  // Rosto
  rect(px + 10, py + 10, 24, 22, "#f4d1b6");
  rect(px + 7, py + 14, 5, 12, "#f4d1b6");
  rect(px + 32, py + 14, 5, 12, "#f4d1b6");

  // Olhos
  rect(px + 15, py + 18, 4, 4, "#493044");
  rect(px + 26, py + 18, 4, 4, "#493044");

  // Roupa lilás
  rect(px + 7, py + 32, 34, 18, "#c5a8e5");
  rect(px + 3, py + 34, 8, 12, "#c5a8e5");
  rect(px + 35, py + 34, 8, 12, "#c5a8e5");

  // Pernas
  rect(px + 10, py + 50, 11, 10, "#f4d1b6");
  rect(px + 27, py + 50, 11, 10, "#f4d1b6");

  // Sapatos
  rect(px + 6, py + 58, 16, 6, "#fff2f5");
  rect(px + 26, py + 58, 16, 6, "#fff2f5");
}

// ALIANÇA
function drawRing() {
  rect(x + 17, y - 24, 14, 4, "#f5d56c");
  rect(x + 13, y - 20, 4, 12, "#f5d56c");
  rect(x + 31, y - 20, 4, 12, "#f5d56c");
  rect(x + 17, y - 8, 14, 4, "#f5d56c");
  rect(x + 21, y - 28, 6, 5, "#fff2b0");
}

// ALIANÇA NO PARQUE FINAL
function drawFinalRing() {
  // Desenho ampliado para ser visível entre o casal
  rect(370, 294, 22, 5, "#e4b84f");
  rect(365, 299, 5, 18, "#e4b84f");
  rect(392, 299, 5, 18, "#e4b84f");
  rect(370, 317, 22, 5, "#e4b84f");

  // Pedra e brilho
  rect(378, 287, 7, 7, "#fff2b0");
  rect(380, 289, 3, 3, "#fffdf0");
}

// PARQUE
function drawParkEnding() {
  drawWorld();

  // Banco
  rect(180, 310, 110, 10, "#b78383");
  rect(190, 320, 8, 28, "#8f656b");
  rect(270, 320, 8, 28, "#8f656b");

  // Coração
  rect(340, 240, 10, 10, "#ee8da9");
  rect(350, 230, 10, 10, "#ee8da9");
  rect(360, 240, 10, 10, "#ee8da9");
  rect(350, 250, 10, 10, "#ee8da9");

  // Casal junto
  drawBoy(340, GROUND - 64);
  drawGirl(390, GROUND - 64);

  // Aliança visível no cenário
  drawFinalRing();
}

// MOVIMENTO E COLISÕES
function update() {
  if (state !== "playing" && state !== "finalWalk") return;

  moving = false;

  if (keys.left) {
    x -= speed;
    facing = -1;
    moving = true;
  }

  if (keys.right) {
    x += speed;
    facing = 1;
    moving = true;
  }

  x = Math.max(0, Math.min(W - 48, x));

  // Pulo
  if (jumpPressed && grounded) {
    vy = jumpPower;
    grounded = false;
  }

  jumpPressed = false;

  // Gravidade
  vy += gravity;
  y += vy;

  if (y >= GROUND - 48) {
    y = GROUND - 48;
    vy = 0;
    grounded = true;
  }

  // Obstáculos
  for (const obstacle of obstacles) {
    const hitX = x + 42 > obstacle.x && x + 5 < obstacle.x + obstacle.w;
    const hitY = y + 60 > GROUND - obstacle.h;

    if (hitX && hitY) {
      x = facing === 1
        ? obstacle.x - 48
        : obstacle.x + obstacle.w + 2;
    }
  }

  // Porta das fases
  if (state === "playing" && x >= doorX - 35) {
    x = doorX - 35;
    showPhrase();
  }

  // Encontro com a menina
  if (state === "finalWalk" && x >= girlX - 45) {
    x = girlX - 45;
    meetGirl();
  }

  if (moving && grounded) {
    animation += 0.2;
  }
}

// DESENHO
function draw() {
  if (state === "ending") {
    drawParkEnding();
    return;
  }

  drawWorld();

  ctx.fillStyle = "#775a79";
  ctx.font = "16px monospace";

  ctx.fillText(
    state === "finalWalk"
      ? "ULTIMA FASE - ENCONTRE ELA ♡"
      : `FASE ${level + 1}`,
    20,
    30
  );

  if (state === "playing") {
    obstacles.forEach(drawObstacle);
    drawDoor();
    drawBoy(x, y);
  }

  if (
    state === "finalWalk" ||
    state === "proposal" ||
    state === "accepted"
  ) {
    drawGirl(girlX, GROUND - 64);
    drawBoy(x, y);
  }

  if (state === "accepted") {
    drawRing();
  }

  if (state === "gameover") {
    drawBoy(x, y);
  }
}

// LOOP
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

// TELA INICIAL
startButton.addEventListener("click", startGame);

setOverlay(
  "UM PRESENTE ESPECIAL ♡",
  "Oi, meu amor... preparei uma pequena aventura para você. Espero que goste, porque fiz tudo pensando em você. Vamos? ♡",
  [
    { text: "COMEÇAR JOGO", action: startGame }
  ]
);

loop();
