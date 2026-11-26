
/* =========================================
   SPRING LAB - MINI JUEGOS
   ========================================= */

const tabs = document.querySelectorAll(".game-tab");
const panels = document.querySelectorAll(".tab-panel");

tabs.forEach(button => {
  button.addEventListener("click", () => {
    const selected = button.dataset.tab;

    tabs.forEach(tab => tab.classList.remove("active"));
    panels.forEach(panel => panel.classList.remove("active"));

    button.classList.add("active");
    document.getElementById(`tab-${selected}`)
      .classList.add("active");

    if (selected === "springShot") drawShot();
    if (selected === "springMaster") drawMaster();
  });
});


/* =========================================
   JUEGO 1: SPRINGSHOT
   ========================================= */

const shotCanvas = document.getElementById("shotCanvas");
const shotCtx = shotCanvas.getContext("2d");

shotCanvas.width = 900;
shotCanvas.height = 500;

const shotBall = {
  x: 150,
  y: 330,
  radius: 22,
  vx: 0,
  vy: 0,
  dragging: false,
  launched: false
};

const sling = { x: 150, y: 330 };

let shotScore = 0;
let shotEnergy = 0;

const shotBlocks = [
  { x: 620, y: 320, w: 35, h: 130, hit: false },
  { x: 655, y: 280, w: 35, h: 170, hit: false },
  { x: 690, y: 320, w: 35, h: 130, hit: false }
];

const shotTargets = [
  { x: 660, y: 250, r: 22, hit: false },
  { x: 720, y: 250, r: 22, hit: false },
  { x: 690, y: 210, r: 22, hit: false }
];

function drawShot() {
  const c = shotCtx;

  c.clearRect(0, 0, 900, 500);

  // Fondo
  const sky = c.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, "#101b3b");
  sky.addColorStop(1, "#253c60");

  c.fillStyle = sky;
  c.fillRect(0, 0, 900, 500);

  // Suelo
  c.fillStyle = "#294b3c";
  c.fillRect(0, 450, 900, 50);

  // Resortera
  c.strokeStyle = "#d69b52";
  c.lineWidth = 12;
  c.lineCap = "round";

  c.beginPath();
  c.moveTo(125, 450);
  c.lineTo(150, 330);
  c.lineTo(175, 450);
  c.stroke();

  // Banda elástica
  if (!shotBall.launched) {
    c.strokeStyle = "#f7d78a";
    c.lineWidth = 5;

    c.beginPath();
    c.moveTo(150, 330);
    c.lineTo(shotBall.x, shotBall.y);
    c.stroke();
  }

  // Bloques
  shotBlocks.forEach(block => {
    c.fillStyle = block.hit ? "#46515f" : "#d99a57";
    c.fillRect(block.x, block.y, block.w, block.h);

    c.strokeStyle = "#754a2b";
    c.lineWidth = 3;
    c.strokeRect(block.x, block.y, block.w, block.h);
  });

  // Objetivos
  shotTargets.forEach(target => {
    c.beginPath();
    c.arc(target.x, target.y, target.r, 0, Math.PI * 2);

    c.fillStyle = target.hit ? "#5b6475" : "#ff5b75";
    c.fill();

    c.strokeStyle = "#ffffff";
    c.lineWidth = 3;
    c.stroke();
  });

  // Pelota
  c.beginPath();
  c.arc(shotBall.x, shotBall.y, shotBall.radius, 0, Math.PI * 2);

  c.fillStyle = "#66e5ff";
  c.fill();

  c.strokeStyle = "#ffffff";
  c.lineWidth = 4;
  c.stroke();

  // Puntuación
  c.fillStyle = "#ffffff";
  c.font = "bold 28px Arial";
  c.fillText(`PUNTOS: ${shotScore}`, 30, 50);

  // Energía
  c.font = "20px Arial";
  c.fillText(`Energía elástica: ${Math.round(shotEnergy)} J`, 30, 85);
}

function shotPointerPosition(event) {
  const rect = shotCanvas.getBoundingClientRect();

  return {
    x: (event.clientX - rect.left) * 900 / rect.width,
    y: (event.clientY - rect.top) * 500 / rect.height
  };
}

shotCanvas.addEventListener("pointerdown", event => {
  if (shotBall.launched) return;

  const p = shotPointerPosition(event);
  const dx = p.x - shotBall.x;
  const dy = p.y - shotBall.y;

  if (Math.hypot(dx, dy) < 50) {
    shotBall.dragging = true;
    shotCanvas.setPointerCapture(event.pointerId);
  }
});

shotCanvas.addEventListener("pointermove", event => {
  if (!shotBall.dragging) return;

  const p = shotPointerPosition(event);

  // Limitar el estiramiento
  const dx = p.x - sling.x;
  const dy = p.y - sling.y;
  const distance = Math.hypot(dx, dy);
  const maxStretch = 130;

  if (distance > maxStretch) {
    shotBall.x = sling.x + dx / distance * maxStretch;
    shotBall.y = sling.y + dy / distance * maxStretch;
  } else {
    shotBall.x = p.x;
    shotBall.y = p.y;
  }

  const stretch = Math.hypot(
    shotBall.x - sling.x,
    shotBall.y - sling.y
  );

  // Energía proporcional al cuadrado del estiramiento
  const k = 0.08;
  shotEnergy = 0.5 * k * stretch * stretch;

  document.getElementById("shotExplanation").textContent =
    `Estiramiento: ${Math.round(stretch)} px. ` +
    `La energía aumenta con x²: si duplicas el estiramiento, ` +
    `la energía se cuadruplica.`;

  drawShot();
});

shotCanvas.addEventListener("pointerup", () => {
  if (!shotBall.dragging) return;

  shotBall.dragging = false;
  shotBall.launched = true;

  const dx = sling.x - shotBall.x;
  const dy = sling.y - shotBall.y;

  const power = 0.12;

  shotBall.vx = dx * power;
  shotBall.vy = dy * power;

  document.getElementById("shotStatus").textContent =
    "¡Lanzamiento! Observa cómo actúa la gravedad.";
});

function shotLoop() {
  if (shotBall.launched) {
    shotBall.x += shotBall.vx;
    shotBall.y += shotBall.vy;

    // Gravedad
    shotBall.vy += 0.28;

    // Colisión con el suelo
    if (shotBall.y + shotBall.radius > 450) {
      shotBall.y = 450 - shotBall.radius;
      shotBall.vy *= -0.35;
      shotBall.vx *= 0.75;

      if (Math.abs(shotBall.vy) < 1) {
        shotBall.vy = 0;
        shotBall.vx *= 0.98;
      }
    }

    // Colisión simple con bloques
    shotBlocks.forEach(block => {
      if (block.hit) return;

      const inside =
        shotBall.x + shotBall.radius > block.x &&
        shotBall.x - shotBall.radius < block.x + block.w &&
        shotBall.y + shotBall.radius > block.y &&
        shotBall.y - shotBall.radius < block.y + block.h;

      if (inside) {
        block.hit = true;
        shotBall.vx *= -0.55;
        shotBall.vy *= -0.55;
        shotScore += 50;
      }
    });

    // Colisión con objetivos
    shotTargets.forEach(target => {
      if (target.hit) return;

      const distance = Math.hypot(
        shotBall.x - target.x,
        shotBall.y - target.y
      );

      if (distance < shotBall.radius + target.r) {
        target.hit = true;
        shotScore += 100;
        shotBall.vx *= -0.5;
        shotBall.vy *= -0.5;
      }
    });

    // Si sale del escenario, detener
    if (shotBall.x > 950 || shotBall.x < -50 ||
        shotBall.y > 600) {
      shotBall.launched = false;
    }
  }

  drawShot();
  requestAnimationFrame(shotLoop);
}

document.getElementById("shotReset").addEventListener("click", () => {
  shotBall.x = sling.x;
  shotBall.y = sling.y;
  shotBall.vx = 0;
  shotBall.vy = 0;
  shotBall.dragging = false;
  shotBall.launched = false;

  shotScore = 0;
  shotEnergy = 0;

  shotBlocks.forEach(block => block.hit = false);
  shotTargets.forEach(target => target.hit = false);

  document.getElementById("shotStatus").textContent =
    "Arrastra la pelota para apuntar";

  document.getElementById("shotExplanation").textContent =
    "Estira la pelota para observar la energía almacenada.";

  drawShot();
});

drawShot();
shotLoop();


/* =========================================
   JUEGO 2: SPRING MASTER
   ========================================= */

const masterCanvas = document.getElementById("masterCanvas");
const masterCtx = masterCanvas.getContext("2d");

masterCanvas.width = 900;
masterCanvas.height = 500;

const omegaSlider = document.getElementById("omegaSlider");
const zetaSlider = document.getElementById("zetaSlider");

let omega = Number(omegaSlider.value);
let zeta = Number(zetaSlider.value);

let masterX = 100;
let masterV = 0;
let masterRunning = false;
let masterTime = 0;
let masterScore = 0;

const masterTarget = 700;

omegaSlider.addEventListener("input", () => {
  omega = Number(omegaSlider.value);
  document.getElementById("omegaValue").textContent =
    omega.toFixed(1);

  updateMasterExplanation();
  drawMaster();
});

zetaSlider.addEventListener("input", () => {
  zeta = Number(zetaSlider.value);
  document.getElementById("zetaValue").textContent =
    zeta.toFixed(2);

  updateMasterExplanation();
  drawMaster();
});

function updateMasterExplanation() {
  let description = "";

  if (zeta < 1) {
    description =
      "Subamortiguado: ζ < 1. El resorte puede rebotar " +
      "y sobrepasar el objetivo.";
  } else if (Math.abs(zeta - 1) < 0.02) {
    description =
      "Críticamente amortiguado: ζ ≈ 1. " +
      "Regresa rápidamente sin oscilar.";
  } else {
    description =
      "Sobreamortiguado: ζ > 1. " +
      "No oscila, pero puede responder más lentamente.";
  }

  document.getElementById("masterExplanation").textContent =
    description;
}

function drawMaster() {
  const c = masterCtx;

  c.clearRect(0, 0, 900, 500);

  c.fillStyle = "#10172f";
  c.fillRect(0, 0, 900, 500);

  // Plataforma
  c.fillStyle = "#33445f";
  c.fillRect(50, 350, 800, 25);

  // Zona objetivo
  c.fillStyle = "rgba(83, 255, 180, 0.18)";
  c.fillRect(masterTarget - 35, 270, 70, 80);

  c.strokeStyle = "#53ffb4";
  c.lineWidth = 3;
  c.strokeRect(masterTarget - 35, 270, 70, 80);

  c.fillStyle = "#53ffb4";
  c.font = "bold 20px Arial";
  c.fillText("OBJETIVO", masterTarget - 50, 240);

  // Resorte dibujado entre punto inicial y pelota
  const startX = 100;
  const endX = masterX;
  const springY = 310;

  c.strokeStyle = "#8ceaff";
  c.lineWidth = 5;

  c.beginPath();
  c.moveTo(startX, springY);

  const coils = 14;

  for (let i = 1; i <= coils; i++) {
    const x = startX + (endX - startX) * i / coils;
    const offset = i % 2 === 0 ? -18 : 18;
    c.lineTo(x, springY + offset);
  }

  c.lineTo(endX, springY);
  c.stroke();

  // Pelota
  c.beginPath();
  c.arc(masterX, springY, 28, 0, Math.PI * 2);
  c.fillStyle = "#a78bfa";
  c.fill();

  c.strokeStyle = "#ffffff";
  c.lineWidth = 3;
  c.stroke();

  c.fillStyle = "#ffffff";
  c.font = "bold 26px Arial";
  c.fillText(`Tiempo: ${masterTime.toFixed(2)} s`, 30, 50);

  c.fillText(`Puntos: ${masterScore}`, 30, 85);
}

function masterLoop() {
  if (masterRunning) {
    const dt = 1 / 60;

    // Ecuación diferencial del resorte amortiguado:
    // x'' + 2ζωx' + ω²(x - objetivo) = 0

    const acceleration =
      -2 * zeta * omega * masterV -
      omega * omega * (masterX - masterTarget);

    masterV += acceleration * dt;
    masterX += masterV * dt;
    masterTime += dt;

    // Mantener dentro del escenario
    masterX = Math.max(50, Math.min(850, masterX));

    // Verificar llegada y estabilidad
    const distance = Math.abs(masterX - masterTarget);

    if (distance < 25 && Math.abs(masterV) < 35) {
      masterRunning = false;
      masterScore = Math.max(
        0,
        Math.round(1000 - masterTime * 50)
      );

      document.getElementById("masterStatus").textContent =
        `¡Objetivo alcanzado! Puntuación: ${masterScore}`;
    }

    if (masterTime > 12) {
      masterRunning = false;

      document.getElementById("masterStatus").textContent =
        "Se acabó el tiempo. Ajusta los parámetros e intenta de nuevo.";
    }
  }

  drawMaster();
  requestAnimationFrame(masterLoop);
}

document.getElementById("masterStart").addEventListener("click", () => {
  masterX = 100;
  masterV = 0;
  masterTime = 0;
  masterScore = 0;
  masterRunning = true;

  document.getElementById("masterStatus").textContent =
    "¡La pelota está en movimiento!";
});

document.getElementById("masterReset").addEventListener("click", () => {
  masterX = 100;
  masterV = 0;
  masterTime = 0;
  masterScore = 0;
  masterRunning = false;

  document.getElementById("masterStatus").textContent =
    "Ajusta los parámetros y presiona ¡Intentar!";

  drawMaster();
});

drawMaster();
masterLoop();
updateMasterExplanation();
