
let shapes = [];
let particles = [];
let coins = [];

let palette = [
  "#ed1728",
  "#f28b16",
  "#e50078",
  "#00a5d5",
  "#f0e900",
  "#009c50",
  "#33328b",
  "#8d303b"
];

let player;
let score = 0;
let lastCoin = 0;

let osc;
let audioReady = false;
let toneQueue = [];
let toneEnd = 0;

let bg = "#eff0e9";

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();

  player = {
    x: width / 2,
    y: height / 2,
    tx: width / 2,
    ty: height / 2,
    size: 9.2
  };

  createShapes();
  spawnCoin();
}

function draw() {
  background(bg);

  updateShapes();

  // カラフルな幾何学形状
  for (let s of shapes) {
    drawShape(s);
  }

  // コイン
  updateCoins();

  // プレイヤー
  updatePlayer();
  drawPlayer();

  // エフェクト
  updateParticles();

  // スコア
  drawUI();

  // サウンド
  updateSound();
}

// ----------------------
// SHAPES
// ----------------------

function createShapes() {
  shapes = [];

  for (let i = 0; i < 8; i++) {
    shapes.push({
      x: random(width * 0.2, width * 0.8),
      y: random(height * 0.15, height * 0.85),

      tx: random(width * 0.15, width * 0.85),
      ty: random(height * 0.15, height * 0.85),

      w: random(width * 0.25, width * 0.75),
      h: random(height * 0.12, height * 0.32),

      tw: random(width * 0.2, width * 0.85),
      th: random(height * 0.12, height * 0.35),

      angle: random(-0.2, 0.2),
      ta: random(-0.4, 0.4),

      radius: random(),
      tr: random(),

      type: floor(random(3)),
      color: random(palette),
      alpha: 220,
      speed: random(0.003, 0.009)
    });
  }
}

function updateShapes() {
  for (let s of shapes) {
    s.x = lerp(s.x, s.tx, s.speed);
    s.y = lerp(s.y, s.ty, s.speed);

    s.w = lerp(s.w, s.tw, s.speed);
    s.h = lerp(s.h, s.th, s.speed);

    s.angle = lerp(s.angle, s.ta, 0.008);
    s.radius = lerp(s.radius, s.tr, 0.01);

    s.y += sin(frameCount * 0.008 + s.x) * 0.12;

    if (random() < 0.0015) {
      changeShape(s);
    }
  }
}

function drawShape(s) {
  push();

  translate(s.x, s.y);
  rotate(s.angle);

  fill(s.color + hex(s.alpha, 2));

  if (s.type === 0) {
    ellipse(0, 0, s.w, s.w);
  }

  else if (s.type === 1) {
    rectMode(CENTER);
    rect(
      0, 0,
      s.w, s.h,
      min(s.w, s.h) * s.radius
    );
  }

  else {
    rectMode(CENTER);
    rect(
      0, 0,
      s.w, s.h,
      min(s.w, s.h) / 2
    );
  }

  pop();
}

function changeShape(s) {
  s.tx = random(width * 0.1, width * 0.9);
  s.ty = random(height * 0.1, height * 0.9);

  s.tw = random(width * 0.2, width * 0.85);
  s.th = random(height * 0.1, height * 0.35);

  s.ta = random(-PI / 3, PI / 3);
  s.tr = random();

  s.type = floor(random(3));
  s.color = random(palette);

  playTone(random([440, 523, 659, 784]));
}

// ----------------------
// PLAYER
// ----------------------

function updatePlayer() {
  player.x = lerp(player.x, player.tx, 0.15);
  player.y = lerp(player.y, player.ty, 0.15);
}

function drawPlayer() {
  push();
  noStroke();

  // 影
  fill(0, 35);
  ellipse(
    player.x + 2,
    player.y + 2,
    player.size * 1.4
  );

  // ブルーの球
  fill("#007BFF");
  ellipse(
    player.x,
    player.y,
    player.size
  );

  // ハイライト
  fill(140, 210, 255, 210);
  ellipse(
    player.x - 1.5,
    player.y - 1.5,
    player.size * 0.35
  );

  pop();
}

// ----------------------
// COINS
// ----------------------

function spawnCoin() {
  coins.push({
    x: random(30, width - 30),
    y: random(60, height - 60),
    size: random(12, 18),
    phase: random(TWO_PI)
  });
}

function updateCoins() {
  if (millis() - lastCoin > 2500) {
    spawnCoin();
    lastCoin = millis();
  }

  for (let i = coins.length - 1; i >= 0; i--) {
    let c = coins[i];

    let pulse = sin(frameCount * 0.08 + c.phase);

    // コイン
    fill(255, 205, 0);
    ellipse(
      c.x,
      c.y,
      c.size + pulse * 4
    );

    fill(255, 245, 150);
    ellipse(
      c.x - 3,
      c.y - 3,
      c.size * 0.3
    );

    // 接触判定
    let d = dist(
      player.x,
      player.y,
      c.x,
      c.y
    );

    if (d < player.size / 2 + c.size / 2) {
      score++;

      burst(c.x, c.y);
      playCoinSound();

      coins.splice(i, 1);
    }
  }
}

// ----------------------
// PARTICLES
// ----------------------

function burst(x, y) {
  for (let i = 0; i < 12; i++) {
    particles.push({
      x: x,
      y: y,
      vx: random(-3, 3),
      vy: random(-3, 3),
      life: 255,
      size: random(3, 7)
    });
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];

    p.x += p.vx;
    p.y += p.vy;
    p.life -= 7;

    fill(255, 190, 0, p.life);
    ellipse(p.x, p.y, p.size);

    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

// ----------------------
// UI
// ----------------------

function drawUI() {
  fill(20, 170);
  textAlign(LEFT, TOP);
  textSize(13);
  textFont("monospace");

  text("COLOR COLLISION", 20, 20);

  textAlign(RIGHT, TOP);
  text("SCORE  " + score, width - 20, 20);

  textAlign(CENTER, BOTTOM);
  fill(30, 110);
  textSize(10);

  text(
    "TOUCH / MOVE / COLLIDE",
    width / 2,
    height - 20
  );
}

// ----------------------
// SOUND
// ----------------------

function startAudio() {
  if (audioReady) return;

  userStartAudio();

  osc = new p5.Oscillator("square");
  osc.start();
  osc.amp(0);

  audioReady = true;
}

function playTone(freq) {
  toneQueue.push({
    freq: freq,
    duration: 100
  });
}

function playCoinSound() {
  toneQueue.push(
    { freq: 660, duration: 80 },
    { freq: 880, duration: 80 },
    { freq: 1320, duration: 150 }
  );
}

function updateSound() {
  if (!audioReady) return;

  if (millis() > toneEnd && toneQueue.length > 0) {
    let t = toneQueue.shift();

    osc.amp(0);
    osc.freq(t.freq);
    osc.amp(0.12, 0.01);

    toneEnd = millis() + t.duration;

    osc.amp(0, t.duration / 1000);
  }
}

// ----------------------
// INTERACTION
// ----------------------

function pointerMove(x, y) {
  player.tx = constrain(x, 5, width - 5);
  player.ty = constrain(y, 5, height - 5);
}

function mouseMoved() {
  pointerMove(mouseX, mouseY);
}

function mousePressed() {
  startAudio();

  pointerMove(mouseX, mouseY);
  changeAll();

  return false;
}

function touchStarted() {
  startAudio();

  pointerMove(mouseX, mouseY);
  changeAll();

  return false;
}

function touchMoved() {
  pointerMove(mouseX, mouseY);
  return false;
}

// 全体を再構成
function changeAll() {
  for (let s of shapes) {
    changeShape(s);
  }

  playTone(523);
}

function keyPressed() {
  if (key === " ") {
    changeAll();
  }

  if (key === "r" || key === "R") {
    score = 0;
    createShapes();
    coins = [];
    particles = [];
    spawnCoin();
    lastCoin = millis();
  }
}

// ----------------------
// RESIZE
// ----------------------

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);

  player.x = width / 2;
  player.y = height / 2;
  player.tx = player.x;
  player.ty = player.y;
}
