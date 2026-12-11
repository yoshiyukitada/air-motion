
let bars = [];
let activeBars = [];

let phase = "pause";
let pauseTimer = 0;
let pauseDuration = 240;

let insectOsc;
let insectFilter;
let insectLfo;
let soundStarted = false;

const BG = "#F5F3EC";

const palette = [
  "#F4D64A",
  "#6CC6D0",
  "#83B98A",
  "#E5E2D8",
  "#E99B58",
  "#D96A52",
  "#B8C7C1",
  "#E9C9A8"
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  rectMode(CENTER);
  noStroke();

  createBars();
  startPause();
}

function createBars() {
  bars = [];

  // 縦棒 3列 × 4段
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      bars.push({
        x: (col + 1) / 4,
        y: (row + 0.5) / 4,
        w: 0.022,
        h: 0.135,
        angle: 0,
        color: palette[(row * 3 + col) % palette.length],
        progress: 0,
        duration: 900,
        turns: 2,
        direction: 1
      });
    }
  }

  // 横棒 4列 × 3段
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      bars.push({
        x: (col + 0.5) / 4,
        y: (row + 1) / 4,
        w: 0.135,
        h: 0.022,
        angle: 0,
        color: palette[(row * 4 + col + 3) % palette.length],
        progress: 0,
        duration: 900,
        turns: 2,
        direction: 1
      });
    }
  }
}

function draw() {
  background(BG);

  // 画面の中央に縦長の構成を配置
  let size = min(width * 0.94, height * 0.88);

  let left = (width - size) / 2;
  let top = (height - size) / 2;

  updateMotion();
  drawComposition(left, top, size);
  updateInsectSound();
}

function drawComposition(left, top, size) {
  for (let b of bars) {
    push();

    translate(
      left + b.x * size,
      top + b.y * size
    );

    rotate(b.angle);

    fill(b.color);

    rect(
      0,
      0,
      b.w * size,
      b.h * size
    );

    pop();
  }
}

function updateMotion() {
  if (phase === "pause") {
    pauseTimer++;

    if (pauseTimer >= pauseDuration) {
      startGroup();
    }

    return;
  }

  if (phase === "spin") {
    let finished = true;

    for (let b of activeBars) {
      b.progress += 1 / b.duration;

      let t = constrain(b.progress, 0, 1);
      let split = 0.75;
      let amount;

      if (t <= split) {
        let p = t / split;
        amount = smoothStep(p) * b.turns;
      } else {
        let p = (t - split) / (1 - split);
        amount = b.turns * (1 - smoothStep(p));
      }

      b.angle = TWO_PI * b.direction * amount;

      if (t < 1) {
        finished = false;
      } else {
        b.angle = 0;
      }
    }

    if (finished) {
      activeBars = [];
      startPause();
    }
  }
}

function startGroup() {
  let candidates = shuffle([...bars]);
  let count = random([1, 2, 2, 3, 3, 4]);

  activeBars = candidates.slice(0, count);

  for (let b of activeBars) {
    b.progress = 0;
    b.duration = random([900, 1050, 1200, 1350]);
    b.turns = random([1.5, 2, 2.5, 3]);
    b.direction = random([-1, 1]);
    b.angle = 0;
  }

  phase = "spin";
}

function startPause() {
  phase = "pause";
  pauseTimer = 0;

  pauseDuration = random([
    120, 180, 240, 360, 480, 600
  ]);
}

function smoothStep(t) {
  return t * t * (3 - 2 * t);
}

// 音声の初期化
function startSound() {
  if (soundStarted) return;

  userStartAudio();

  insectOsc = new p5.Oscillator("sine");
  insectFilter = new p5.LowPass();
  insectLfo = new p5.Oscillator("sine");

  insectOsc.disconnect();
  insectOsc.connect(insectFilter);

  insectFilter.freq(4500);
  insectFilter.res(2);

  insectOsc.freq(4800);
  insectOsc.amp(0);

  insectLfo.freq(7);
  insectLfo.amp(180);
  insectLfo.start();

  insectOsc.freq(insectLfo);
  insectOsc.start();

  soundStarted = true;
}

function updateInsectSound() {
  if (!soundStarted) return;

  let power = 0;

  if (phase === "spin") {
    for (let b of activeBars) {
      let t = constrain(b.progress, 0, 1);
      let strength;

      if (t < 0.75) {
        strength = sin((t / 0.75) * PI);
      } else {
        let p = (t - 0.75) / 0.25;
        strength = 1 - smoothStep(p);
      }

      power += strength;
    }
  }

  power = constrain(power / 4, 0, 1);

  insectOsc.amp(0.004 + power * 0.018, 1.2);
  insectFilter.freq(4200 + power * 900, 1.0);
  insectLfo.freq(5 + power * 7);
}

// iPhone・スマホ対応
function touchStarted() {
  startSound();
  return false;
}

function mousePressed() {
  startSound();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
