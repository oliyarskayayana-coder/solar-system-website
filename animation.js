const orbitStage = document.getElementById("orbitStage");
const starfield = document.getElementById("starfield");
const orbitRing = document.getElementById("orbitRing");
const orbitPivot = document.getElementById("orbitPivot");
const planetNode = document.getElementById("planetNode");
const planetLabel = document.getElementById("planetLabel");
const moonPivot = document.getElementById("moonPivot");
const statusInfo = document.getElementById("statusInfo");

const btnStart = document.getElementById("btnStart");
const btnPause = document.getElementById("btnPause");
const btnReset = document.getElementById("btnReset");
const btnReverse = document.getElementById("btnReverse");
const btnSlower = document.getElementById("btnSlower");
const btnFaster = document.getElementById("btnFaster");
const btnTrail = document.getElementById("btnTrail");
const planetButtons = document.querySelectorAll(".planet-btn");

const PLANETS = {
  earth: {
    name: "Земля",
    size: 44,
    orbitSpeedDegPerSec: 65,
    spinSpeedDegPerSec: 180,
    moonSpeedDegPerSec: 260,
    background: "linear-gradient(135deg, #4ea8de, #48bfe3)",
    glow: "0 0 14px rgba(72, 191, 227, 0.65)",
    textColor: "#0b1026"
  },
  mars: {
    name: "Марс",
    size: 36,
    orbitSpeedDegPerSec: 50,
    spinSpeedDegPerSec: 160,
    moonSpeedDegPerSec: 210,
    background: "linear-gradient(135deg, #ff7b54, #c83e37)",
    glow: "0 0 14px rgba(255, 123, 84, 0.65)",
    textColor: "#ffffff"
  },
  jupiter: {
    name: "Юпітер",
    size: 58,
    orbitSpeedDegPerSec: 32,
    spinSpeedDegPerSec: 240,
    moonSpeedDegPerSec: 310,
    background: "linear-gradient(135deg, #e9c46a, #d4a373 55%, #b56576)",
    glow: "0 0 18px rgba(233, 196, 106, 0.65)",
    textColor: "#0b1026"
  }
};

const state = {
  running: false,
  planetKey: "earth",
  orbitAngle: 0,
  spinAngle: 0,
  moonAngle: 0,
  direction: 1,
  speed: 1.0,
  revolutions: 0,
  trailEnabled: true,
  lastTimestamp: null,
  trailAccumulator: 0,
  rafId: null
};

function createStars(count = 36) {
  starfield.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("div");
    dot.className = "star-dot";
    const size = 1 + Math.random() * 2.5;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.top = `${Math.random() * 100}%`;
    dot.style.animationDelay = `${(Math.random() * 2.5).toFixed(2)}s`;
    starfield.appendChild(dot);
  }
}

function applyPlanetAppearance() {
  const cfg = PLANETS[state.planetKey];
  planetLabel.textContent = cfg.name;
  planetNode.style.width = `${cfg.size}px`;
  planetNode.style.height = `${cfg.size}px`;
  planetNode.style.top = `${-cfg.size / 2}px`;
  planetNode.style.background = cfg.background;
  planetNode.style.boxShadow = cfg.glow;
  planetNode.style.color = cfg.textColor;

  planetButtons.forEach((btn) => {
    btn.classList.toggle("active-planet", btn.dataset.planet === state.planetKey);
  });
}

function renderStatus() {
  const mode = state.running ? "активна" : "пауза";
  const dirText = state.direction === 1 ? "прямий" : "зворотний";
  const planetName = PLANETS[state.planetKey].name;

  statusInfo.innerHTML = `
    <div><b>Стан:</b> ${mode}</div>
    <div><b>Об'єкт:</b> ${planetName}</div>
    <div><b>Напрямок:</b> ${dirText}</div>
    <div><b>Швидкість:</b> ${state.speed.toFixed(1)}x</div>
    <div><b>Обертів:</b> ${state.revolutions}</div>
  `;
}

function spawnTrailDot() {
  const cfg = PLANETS[state.planetKey];
  const radius = 76 + cfg.size / 2;
  const rad = (state.orbitAngle * Math.PI) / 180;
  const centerX = orbitStage.clientWidth / 2;
  const centerY = orbitStage.clientHeight / 2;

  const x = centerX + Math.cos(rad) * radius;
  const y = centerY + Math.sin(rad) * radius;

  const dot = document.createElement("div");
  dot.className = "trail-dot";
  dot.style.left = `${x}px`;
  dot.style.top = `${y}px`;
  orbitStage.appendChild(dot);

  setTimeout(() => dot.remove(), 700);
}

function renderFrame() {
  orbitPivot.style.transform = `rotate(${state.orbitAngle}deg)`;
  planetNode.style.transform = `rotate(${state.spinAngle}deg)`;
  moonPivot.style.transform = `rotate(${state.moonAngle}deg)`;
}

function step(timestamp) {
  if (!state.running) return;

  if (state.lastTimestamp === null) {
    state.lastTimestamp = timestamp;
  }
  const dt = Math.min(0.05, (timestamp - state.lastTimestamp) / 1000);
  state.lastTimestamp = timestamp;

  const cfg = PLANETS[state.planetKey];
  const factor = state.speed * state.direction * dt;

  state.orbitAngle += cfg.orbitSpeedDegPerSec * factor;
  state.spinAngle += cfg.spinSpeedDegPerSec * factor;
  state.moonAngle += cfg.moonSpeedDegPerSec * state.speed * dt;

  if (Math.abs(state.orbitAngle) >= 360) {
    state.orbitAngle %= 360;
    state.revolutions += 1;
  }

  if (state.trailEnabled) {
    state.trailAccumulator += dt * state.speed;
    if (state.trailAccumulator >= 0.045) {
      state.trailAccumulator = 0;
      spawnTrailDot();
    }
  }

  renderFrame();
  renderStatus();

  state.rafId = requestAnimationFrame(step);
}

btnStart.addEventListener("click", () => {
  if (!state.running) {
    state.running = true;
    state.lastTimestamp = null;
    renderStatus();
    state.rafId = requestAnimationFrame(step);
  }
});

btnPause.addEventListener("click", () => {
  state.running = false;
  state.lastTimestamp = null;
  if (state.rafId !== null) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
  renderStatus();
});

btnReset.addEventListener("click", () => {
  state.running = false;
  state.lastTimestamp = null;
  if (state.rafId !== null) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
  state.orbitAngle = 0;
  state.spinAngle = 0;
  state.moonAngle = 0;
  state.direction = 1;
  state.speed = 1.0;
  state.revolutions = 0;
  renderFrame();
  renderStatus();
});

btnReverse.addEventListener("click", () => {
  state.direction *= -1;
  renderStatus();
});

btnSlower.addEventListener("click", () => {
  state.speed = Math.max(0.5, Number((state.speed - 0.5).toFixed(1)));
  renderStatus();
});

btnFaster.addEventListener("click", () => {
  state.speed = Math.min(3.5, Number((state.speed + 0.5).toFixed(1)));
  renderStatus();
});

btnTrail.addEventListener("click", () => {
  state.trailEnabled = !state.trailEnabled;
  orbitRing.classList.toggle("hidden-ring", !state.trailEnabled);
  btnTrail.textContent = `Слід: ${state.trailEnabled ? "УВІМК" : "ВИМК"}`;
});

planetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.planetKey = btn.dataset.planet;
    applyPlanetAppearance();
    renderStatus();
  });
});

orbitStage.addEventListener("click", (e) => {
  const rect = orbitStage.getBoundingClientRect();
  const pulse = document.createElement("div");
  pulse.className = "click-pulse";
  pulse.style.left = `${e.clientX - rect.left}px`;
  pulse.style.top = `${e.clientY - rect.top}px`;
  orbitStage.appendChild(pulse);
  setTimeout(() => pulse.remove(), 600);
});

createStars();
applyPlanetAppearance();
renderFrame();
renderStatus();