
let bars = [];
let activeBars = [];

let phase = "pause";
let pauseTimer = 0;
let pauseDuration = 240;

let wind;
let windFilter;
let soundStarted = false;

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
  rectMode(CENTER);
  noStroke();

  createBars();
}

function createBars() {
  bars = [];

  // 縦棒：3列 × 4段
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      bars.push({
        x: (col + 1) / 4,
        y: (row + 0.5) / 4,
        w: 0.022,
        h: 0.135,
        angle: 0,
        color: random(palette),
        progress: 0,
        duration: 720,
        turns: 2,
        direction: 1
      });
    }
  }

  // 横棒：4列 × 3段
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      bars.push({
        x: (col + 0.5) / 4,
        y: (row + 1) / 4,
        w: 0.135,
        h: 0.022,
        angle: 0,
        color: random(palette),
        progress: 0,
        duration: 720,
        turns: 2,
        direction: 1
      });
    }
  }
}

function draw() {
  background("#F5F3EC");

  // 常に同じ正方形の範囲に配置
  let size = min(width, height) * 0.88;
  let left = (width - size) / 2;
  let top = (height - size) / 2;

  updateMotion();
  drawComposition(left, top, size);
  updateWind();
}

function drawComposition(left, top, size) {
  for (let b of bars) {
    push();

    // 棒の中心位置は動かさない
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
      const split = 0.75;

      let amount;

      if (t <= split) {
        // 回転
        let p = t / split;
        amount = smoothStep(p) * b.turns;
      } else {
        // 減速して元の角度に戻る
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
      for (let b of bars) {
        b.angle = 0;
      }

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

    // ゆっくりした回転
    b.duration = random([720, 840, 960, 1080]);

    // 回転数にも変化
    b.turns = random([1.5, 2, 2.5, 3]);
    b.direction = random([-1, 1]);

    b.angle = 0;
  }

  phase = "spin";
}

function startPause() {
  phase = "pause";
  pauseTimer = 0;

  // 静止時間にも変化をつける
  pauseDuration = random([
    120, 180, 240, 360, 480, 600
  ]);
}

function smoothStep(t) {
  return t * t * (3 - 2 * t);
}

// 風の音を開始
function startSound() {
  if (soundStarted) return;

  userStartAudio();

  wind = new p5.Noise("pink");
  windFilter = new p5.LowPass();

  wind.disconnect();
  wind.connect(windFilter);

  windFilter.freq(180);
  windFilter.res(0.4);

  wind.amp(0);
  wind.start();

  soundStarted = true;
}

// 回転に連動する風の強弱
function updateWind() {
  if (!soundStarted) return;

  let windPower = 0;

  if (phase === "spin") {
    for (let b of activeBars) {
      let t = constrain(b.progress, 0, 1);
      let strength;

      if (t < 0.75) {
        let p = t / 0.75;
        strength = sin(p * PI);
      } else {
        let p = (t - 0.75) / 0.25;
        strength = 1 - smoothStep(p);
      }

      windPower += strength;
    }

    windPower = constrain(windPower / 4, 0, 1);
  }

  // 風量
  let volume = 0.002 + windPower * 0.025;
  wind.amp(volume, 0.8);

  // 風の音の高さ
  let frequency = 180 + windPower * 650;
  windFilter.freq(frequency, 1.0);
}

function mousePressed() {
  startSound();
}

function touchStarted() {
  startSound();
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
