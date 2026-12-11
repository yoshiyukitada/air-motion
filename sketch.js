// AIR / MOTION
// Generative study of stillness, rotation and the sound of a rice field.
// Place VSQSE_0822_rice_field_07.mp3 in the same folder as this file.

const BG = "#F5F3EC";
const PALETTE = [
  "#F4D64A", "#6CC6D0", "#83B98A", "#E5E2D8",
  "#E99B58", "#D96A52", "#B8C7C1", "#E9C9A8"
];

const SOUND_FILE = "VSQSE_0822_rice_field_07.mp3";
let bars = [];
let compositionSize = 0;
let compositionX = 0;
let compositionY = 0;

let soundscape;
let soundReady = false;
let soundStarted = false;
let soundNote;

let phase = "pause";
let phaseStarted = 0;
let phaseDuration = 0;
let activeBars = [];

function preload() {
  soundscape = loadSound(
    SOUND_FILE,
    () => { soundReady = true; },
    (err) => { console.warn("Audio could not be loaded:", err); }
  );
}

function setup() {
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
  createCanvas(windowWidth, windowHeight);
  rectMode(CENTER);
  noStroke();
  soundNote = document.getElementById("sound-note");
  createBars();
  startPause();
}

function createBars() {
  bars = [];

  // 12 vertical bars: 3 columns x 4 rows
  for (let col = 0; col < 3; col++) {
    for (let row = 0; row < 4; row++) {
      bars.push({
        x: (col + 1) / 4,
        y: (row + 0.5) / 4,
        w: 0.022,
        h: 0.135,
        color: random(PALETTE),
        angle: 0,
        fromAngle: 0,
        turns: 0,
        direction: 1
      });
    }
  }

  // 12 horizontal bars: 4 columns x 3 rows
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 3; row++) {
      bars.push({
        x: (col + 0.5) / 4,
        y: (row + 1) / 4,
        w: 0.135,
        h: 0.022,
        color: random(PALETTE),
        angle: 0,
        fromAngle: 0,
        turns: 0,
        direction: 1
      });
    }
  }
}

function draw() {
  background(BG);
  calculateComposition();

  if (phase === "motion") {
    updateMotion();
  } else if (millis() - phaseStarted >= phaseDuration) {
    startGroup();
  }

  drawComposition();
}

function calculateComposition() {
  compositionSize = Math.min(width * 0.94, height * 0.82);
  compositionX = (width - compositionSize) / 2;
  compositionY = (height - compositionSize) / 2;
}

function drawComposition() {
  push();
  translate(compositionX, compositionY);

  for (const b of bars) {
    push();
    translate(b.x * compositionSize, b.y * compositionSize);
    rotate(b.angle);
    fill(b.color);
    rect(0, 0, b.w * compositionSize, b.h * compositionSize);
    pop();
  }

  pop();
}

function startGroup() {
  activeBars = [];
  const shuffled = bars.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = floor(random(i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const count = floor(random(1, 5)); // 1–4 bars at a time
  for (let i = 0; i < count; i++) {
    const b = shuffled[i];
    b.fromAngle = 0;
    b.turns = random([1.5, 2, 2.5, 3]);
    b.direction = random() < 0.5 ? -1 : 1;
    b.angle = 0;
    activeBars.push(b);
  }

  phase = "motion";
  phaseStarted = millis();
  phaseDuration = random([8400, 9600, 10800, 12000]);
}

function updateMotion() {
  const t = constrain((millis() - phaseStarted) / phaseDuration, 0, 1);
  const eased = smoothStep(t);

  for (const b of activeBars) {
    b.angle = b.direction * TWO_PI * b.turns * eased;
  }

  if (t >= 1) {
    // A whole number of turns leaves each bar exactly at its original angle.
    for (const b of activeBars) b.angle = 0;
    startPause();
  }
}

function startPause() {
  phase = "pause";
  phaseStarted = millis();
  phaseDuration = random([2600, 3400, 4300, 5200, 6500]);
  activeBars = [];
}

function smoothStep(t) {
  return t * t * (3 - 2 * t);
}

function startSound() {
  if (soundStarted) return;
  userStartAudio();

  if (!soundReady || !soundscape) {
    // If the audio is still loading, the next tap can start it.
    return;
  }

  soundscape.setLoop(true);
  soundscape.setVolume(0.42);
  soundscape.loop();
  soundStarted = true;

  if (soundNote) soundNote.style.display = "none";
}

function touchStarted() {
  startSound();
  return false;
}

function mousePressed() {
  startSound();
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  calculateComposition();
}
