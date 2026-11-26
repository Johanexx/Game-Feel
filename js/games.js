
/* =========================================================
   SPRING LAB - JUEGOS EDUCATIVOS
   SpringShot + Spring Master
   Física, animaciones, ecuaciones y gráficas dinámicas
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const shotPanel = document.getElementById("tab-springShot");
  const masterPanel = document.getElementById("tab-springMaster");

  if (!shotPanel || !masterPanel) {
    console.error(
      "Spring Lab: No se encontraron #tab-springShot o #tab-springMaster."
    );
    return;
  }

  shotPanel.classList.add("tab-panel");
  masterPanel.classList.add("tab-panel");

  createSpringShot(shotPanel);
  createSpringMaster(masterPanel);
});

/* =========================================================
   FUNCIONES GENERALES
========================================================= */

function formatNumber(value, decimals = 2) {
  return Number(value).toFixed(decimals);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function drawChartGrid(ctx, width, height, padding = 38) {
  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(148,163,184,.12)";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    const y = padding + ((height - padding * 2) / 4) * i;
    const x = padding + ((width - padding * 2) / 4) * i;

    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, padding);
    ctx.lineTo(x, height - padding);
    ctx.stroke();
  }
}

function drawLineChart(ctx, data, options = {}) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const padding = 38;

  drawChartGrid(ctx, width, height, padding);

  if (!data || data.length < 2) return;

  const values = data.map(item => item.y);
  let minY = options.minY ?? Math.min(...values);
  let maxY = options.maxY ?? Math.max(...values);

  if (Math.abs(maxY - minY) < 0.0001) {
    maxY += 1;
    minY -= 1;
  }

  const minX = data[0].x;
  const maxX = data[data.length - 1].x || 1;

  const plotWidth = width - padding * 2;
  const plotHeight = height - padding * 2;

  const mapX = x =>
    padding + ((x - minX) / (maxX - minX || 1)) * plotWidth;

  const mapY = y =>
    height - padding - ((y - minY) / (maxY - minY)) * plotHeight;

  ctx.strokeStyle = options.color || "#55c8ff";
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  ctx.beginPath();

  data.forEach((point, index) => {
    const x = mapX(point.x);
    const y = mapY(point.y);

    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();

  const last = data[data.length - 1];

  ctx.fillStyle = options.color || "#55c8ff";
  ctx.beginPath();
  ctx.arc(mapX(last.x), mapY(last.y), 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#91a3bd";
  ctx.font = "10px Arial";
  ctx.textAlign = "left";
  ctx.fillText(options.yLabel || "Valor", 5, 14);
  ctx.fillText(options.xLabel || "Tiempo", width - 55, height - 8);

  ctx.textAlign = "right";
  ctx.fillText(formatNumber(maxY, 1), padding - 7, padding + 4);
  ctx.fillText(formatNumber(minY, 1), padding - 7, height - padding);
}

/* =========================================================
   JUEGO 1: SPRINGSHOT
========================================================= */

function createSpringShot(panel) {
  panel.innerHTML = `
    <div class="game-shell">

      <div class="game-heading">
        <div>
          <span class="game-eyebrow">EXPERIMENTO 01 · ENERGÍA ELÁSTICA</span>
          <h1>SpringShot</h1>
          <p>
            Estirá el resorte, almacená energía y lanzá la pelota.
            Descubrí cómo la elasticidad influye en la trayectoria.
          </p>
        </div>
        <div class="game-number">01</div>
      </div>

      <div class="game-instructions">
        <span class="instruction-icon">✦</span>
        <div>
          <strong>¿Cómo jugar?</strong>
          <p>
            Arrastrá la pelota hacia atrás con el mouse o con tu dedo.
            Cuanto más la estires, mayor será la energía almacenada.
            Soltala para intentar alcanzar los objetivos.
          </p>
        </div>
      </div>

      <div class="shot-layout">

        <div class="game-main-column">

          <div class="game-card">
            <div class="game-card-header">
              <div>
                <span class="game-eyebrow">ZONA DE LANZAMIENTO</span>
                <h2>Laboratorio de tiro</h2>
              </div>
              <span class="live-tag"><i></i> SIMULACIÓN</span>
            </div>

            <canvas id="shotCanvas" class="game-canvas" width="900" height="440"></canvas>

            <div class="shot-controls-row">
              <button id="shotReset" class="game-button secondary">↻ Reiniciar</button>
              <div class="game-hint" id="shotHint">
                Arrastrá la pelota para estirar el resorte.
              </div>
            </div>
          </div>

          <div class="game-card">
            <div class="game-card-header">
              <div>
                <span class="game-eyebrow">RESULTADOS</span>
                <h2>¿Qué ocurrió en el lanzamiento?</h2>
              </div>
            </div>

            <div class="shot-metrics">
              <div class="metric-box">
                <span>Fuerza elástica</span>
                <strong id="shotForce">0.00 N</strong>
                <small>F = k · x</small>
              </div>

              <div class="metric-box">
                <span>Energía almacenada</span>
                <strong id="shotEnergy">0.00 J</strong>
                <small>E = ½ · k · x²</small>
              </div>

              <div class="metric-box">
                <span>Velocidad inicial</span>
                <strong id="shotVelocity">0.00 m/s</strong>
                <small>v = √(2E/m)</small>
              </div>

              <div class="metric-box">
                <span>Distancia recorrida</span>
                <strong id="shotDistance">0.00 m</strong>
                <small>Distancia horizontal</small>
              </div>
            </div>
          </div>

          <div class="game-card">
            <div class="game-card-header">
              <div>
                <span class="game-eyebrow">ANÁLISIS GRÁFICO</span>
                <h2>Fuerza según el estiramiento</h2>
                <p class="game-subtitle">
                  Observá cómo aumenta la fuerza cuando estirás el resorte.
                </p>
              </div>
            </div>

            <canvas id="shotChart" class="game-chart" width="700" height="230"></canvas>

            <div class="chart-explanation">
              <strong>¿Cómo interpretar esta gráfica?</strong>
              <p>
                El eje horizontal representa el estiramiento del resorte
                en metros. El eje vertical representa la fuerza en Newtons.
                Una pendiente mayor significa que el resorte es más rígido.
              </p>
            </div>
          </div>

        </div>

        <aside class="game-side-column">

          <div class="game-card">
            <span class="game-eyebrow">PANEL EXPERIMENTAL</span>
            <h2>Modificá el resorte</h2>

            <div class="game-control">
              <div class="control-label">
                <label for="shotK">Constante elástica (k)</label>
                <strong id="shotKValue">20 N/m</strong>
              </div>
              <input id="shotK" type="range" min="5" max="80" value="20" step="1">
              <div class="range-labels"><span>5 · Flexible</span><span>80 · Rígido</span></div>
            </div>

            <div class="game-control">
              <div class="control-label">
                <label for="shotMass">Masa de la pelota (m)</label>
                <strong id="shotMassValue">0.50 kg</strong>
              </div>
              <input id="shotMass" type="range" min="0.2" max="2" value="0.5" step="0.1">
              <div class="range-labels"><span>0.2 kg</span><span>2 kg</span></div>
            </div>

            <div class="equation-box">
              <span class="equation-title">LEY DE HOOKE</span>
              <div class="equation">F = -kx</div>
              <p>
                El signo negativo indica que la fuerza del resorte
                siempre apunta en sentido contrario a la deformación.
              </p>
            </div>

            <div class="equation-box">
              <span class="equation-title">ENERGÍA POTENCIAL ELÁSTICA</span>
              <div class="equation">E = ½kx²</div>
              <p>
                Al estirar el resorte, almacenamos energía que puede
                transformarse en movimiento.
              </p>
            </div>
          </div>

          <div class="game-card explanation-card">
            <span class="game-eyebrow">APRENDÉ FÍSICA</span>
            <h2>¿Qué está pasando?</h2>
            <div id="shotExplanation" class="dynamic-explanation">
              Todavía no has estirado el resorte. Mové la pelota para
              comenzar el experimento.
            </div>
          </div>

          <div class="game-card">
            <span class="game-eyebrow">DESAFÍO</span>
            <h2>Alcanzá los objetivos</h2>
            <div class="shot-score">
              <div><span>Puntos</span><strong id="shotScore">0</strong></div>
              <div><span>Lanzamientos</span><strong id="shotAttempts">0</strong></div>
            </div>
            <p class="game-subtitle">
              Experimentá con diferentes masas y constantes elásticas.
              ¿Podés acertar los tres objetivos?
            </p>
          </div>

        </aside>
      </div>
    </div>
  `;

  const canvas = panel.querySelector("#shotCanvas");
  const ctx = canvas.getContext("2d");

  const chart = panel.querySelector("#shotChart");
  const chartCtx = chart.getContext("2d");

  const kInput = panel.querySelector("#shotK");
  const massInput = panel.querySelector("#shotMass");

  const anchor = { x: 145, y: 310 };
  const ballRadius = 15;

  let ball = { x: anchor.x, y: anchor.y };
  let dragging = false;
  let launched = false;
  let shot = null;
  let score = 0;
  let attempts = 0;
  let animationId = null;
  let distance = 0;

  const targets = [
    { x: 610, y: 335, radius: 22, hit: false },
    { x: 730, y: 270, radius: 22, hit: false },
    { x: 820, y: 345, radius: 22, hit: false }
  ];

  const gravity = 9.81;
  const pixelsPerMeter = 100;

  function getK() {
    return Number(kInput.value);
  }

  function getMass() {
    return Number(massInput.value);
  }

  function getStretch() {
    const dx = anchor.x - ball.x;
    const dy = anchor.y - ball.y;
    return Math.sqrt(dx * dx + dy * dy) / pixelsPerMeter;
  }

  function updateMetrics() {
    const k = getK();
    const mass = getMass();
    const stretch = getStretch();

    const force = k * stretch;
    const energy = 0.5 * k * stretch * stretch;
    const velocity = Math.sqrt((2 * energy) / mass);

    panel.querySelector("#shotForce").textContent =
      `${formatNumber(force)} N`;

    panel.querySelector("#shotEnergy").textContent =
      `${formatNumber(energy)} J`;

    panel.querySelector("#shotVelocity").textContent =
      `${formatNumber(velocity)} m/s`;

    panel.querySelector("#shotDistance").textContent =
      `${formatNumber(distance)} m`;

    panel.querySelector("#shotKValue").textContent = `${k} N/m`;
    panel.querySelector("#shotMassValue").textContent =
      `${formatNumber(mass, 1)} kg`;

    const explanation = panel.querySelector("#shotExplanation");

    if (stretch < 0.02) {
      explanation.innerHTML = `
        <p>El resorte está en su posición de equilibrio.</p>
        <p>No hay deformación, por lo tanto no existe fuerza elástica
        ni energía potencial elástica almacenada.</p>
      `;
    } else {
      explanation.innerHTML = `
        <p><strong>1. Deformación:</strong> estiraste el resorte
        ${formatNumber(stretch)} metros.</p>
        <p><strong>2. Fuerza:</strong> según la ley de Hooke,
        la magnitud de la fuerza es ${formatNumber(force)} N.</p>
        <p><strong>3. Energía:</strong> el resorte almacena
        ${formatNumber(energy)} J de energía potencial elástica.</p>
        <p><strong>4. Movimiento:</strong> si esa energía se transforma
        en energía cinética, la velocidad ideal de lanzamiento es
        ${formatNumber(velocity)} m/s.</p>
        <p class="physics-note">
          La velocidad real puede ser menor por pérdidas de energía
          y por la forma en que se realiza el lanzamiento.
        </p>
      `;
    }

    drawShotChart();
  }

  function drawShotChart() {
    const k = getK();
    const currentStretch = getStretch();

    const data = [];

    for (let i = 0; i <= 20; i++) {
      const x = (i / 20) * 1.5;
      data.push({ x, y: k * x });
    }

    drawLineChart(chartCtx, data, {
      color: "#52c8ff",
      minY: 0,
      maxY: Math.max(10, k * 1.5),
      xLabel: "Estiramiento (m)",
      yLabel: "Fuerza (N)"
    });

    if (currentStretch > 0) {
      const w = chart.width - 76;
      const h = chart.height - 76;
      const px = 38 + (currentStretch / 1.5) * w;
      const py = chart.height - 38 -
        ((k * currentStretch) / Math.max(10, k * 1.5)) * h;

      chartCtx.fillStyle = "#ffcb66";
      chartCtx.beginPath();
      chartCtx.arc(px, py, 6, 0, Math.PI * 2);
      chartCtx.fill();
    }
  }

  function canvasPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function drawSpring(x1, y1, x2, y2, coils = 13) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(angle);

    ctx.strokeStyle = "#55c8ff";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, 0);

    const step = length / (coils * 2);

    for (let i = 1; i < coils * 2; i++) {
      const offset = i % 2 === 0 ? -10 : 10;
      ctx.lineTo(i * step, offset);
    }

    ctx.lineTo(length, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawScene() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#111e35");
    gradient.addColorStop(1, "#0b1325");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Fondo de referencia
    ctx.strokeStyle = "rgba(148,163,184,.08)";
    ctx.lineWidth = 1;

    for (let x = 0; x < canvas.width; x += 45) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    // Piso
    ctx.fillStyle = "#1b2b42";
    ctx.fillRect(0, 375, canvas.width, 65);

    ctx.strokeStyle = "#3d5674";
    ctx.beginPath();
    ctx.moveTo(0, 375);
    ctx.lineTo(canvas.width, 375);
    ctx.stroke();

    // Soporte del resorte
    ctx.fillStyle = "#64748b";
    ctx.fillRect(65, 270, 18, 105);
    ctx.fillRect(55, 370, 45, 8);

    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(83, 300, 62, 10);

    // Resorte
    drawSpring(145, 310, ball.x, ball.y);

    // Línea de dirección
    if (dragging) {
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "rgba(255,203,102,.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ball.x, ball.y);
      ctx.lineTo(anchor.x, anchor.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Trayectoria estimada
      const stretch = getStretch();
      const energy = 0.5 * getK() * stretch * stretch;
      const v = Math.sqrt((2 * energy) / getMass());

      if (stretch > 0.02) {
        const dx = anchor.x - ball.x;
        const dy = anchor.y - ball.y;
        const angle = Math.atan2(dy, dx);

        const vx = Math.cos(angle) * v * pixelsPerMeter;
        const vy = Math.sin(angle) * v * pixelsPerMeter;

        ctx.fillStyle = "rgba(255,203,102,.55)";

        for (let t = 0; t < 1.6; t += 0.12) {
          const px = anchor.x + vx * t;
          const py = anchor.y + vy * t + 0.5 * gravity *
            pixelsPerMeter * t * t;

          if (py > 375) break;

          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Objetivos
    targets.forEach((target, index) => {
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
      ctx.fillStyle = target.hit ? "#34d399" : "#f59e0b";
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,.5)";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#152238";
      ctx.font = "bold 13px Arial";
      ctx.textAlign = "center";
      ctx.fillText(target.hit ? "✓" : String(index + 1), target.x, target.y + 5);
    });

    // Pelota
    const ballGradient = ctx.createRadialGradient(
      ball.x - 5, ball.y - 6, 2,
      ball.x, ball.y, ballRadius
    );

    ballGradient.addColorStop(0, "#b6ecff");
    ballGradient.addColorStop(1, "#168bda");

    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = ballGradient;
    ctx.fill();

    ctx.strokeStyle = "#d6f4ff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#c8d6e8";
    ctx.font = "12px Arial";
    ctx.textAlign = "left";
    ctx.fillText("RESORTE", 65, 250);
    ctx.fillText("OBJETIVOS", 670, 410);
  }

  function resetShot() {
    if (animationId) cancelAnimationFrame(animationId);

    ball = { ...anchor };
    dragging = false;
    launched = false;
    shot = null;
    distance = 0;

    panel.querySelector("#shotHint").textContent =
      "Arrastrá la pelota para estirar el resorte.";

    updateMetrics();
    drawScene();
  }

  function launchBall() {
    if (launched) return;

    const stretch = getStretch();

    if (stretch < 0.04) {
      resetShot();
      return;
    }

    const k = getK();
    const mass = getMass();

    const energy = 0.5 * k * stretch * stretch;
    const velocity = Math.sqrt((2 * energy) / mass);

    const dx = anchor.x - ball.x;
    const dy = anchor.y - ball.y;
    const angle = Math.atan2(dy, dx);

    shot = {
      x: anchor.x,
      y: anchor.y,
      vx: Math.cos(angle) * velocity * pixelsPerMeter,
      vy: Math.sin(angle) * velocity * pixelsPerMeter,
      elapsed: 0
    };

    launched = true;
    attempts++;

    panel.querySelector("#shotAttempts").textContent = attempts;
    panel.querySelector("#shotHint").textContent =
      "¡Lanzamiento! Observá cómo la energía se transforma en movimiento.";

    updateMetrics();
    animateShot();
  }

  function animateShot() {
    if (!launched || !shot) return;

    const dt = 1 / 60;

    shot.elapsed += dt;
    shot.vy += gravity * pixelsPerMeter * dt;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;

    ball.x = shot.x;
    ball.y = shot.y;

    distance = Math.max(0, (shot.x - anchor.x) / pixelsPerMeter);

    targets.forEach(target => {
      if (target.hit) return;

      const dx = shot.x - target.x;
      const dy = shot.y - target.y;
      const d = Math.sqrt(dx * dx + dy * dy);

      if (d < target.radius + ballRadius) {
        target.hit = true;
        score += 100;

        panel.querySelector("#shotScore").textContent = score;
        panel.querySelector("#shotHint").textContent =
          "¡Objetivo alcanzado! La energía permitió mover la pelota.";
      }
    });

    updateMetrics();
    drawScene();

    if (
      shot.y > 390 ||
      shot.x > canvas.width + 50 ||
      shot.x < -50 ||
      shot.elapsed > 8
    ) {
      launched = false;
      ball = { ...anchor };

      panel.querySelector("#shotHint").textContent =
        "Lanzamiento terminado. Cambiá los parámetros y volvé a intentarlo.";

      drawScene();
      return;
    }

    animationId = requestAnimationFrame(animateShot);
  }

  canvas.addEventListener("pointerdown", event => {
    if (launched) return;

    const pos = canvasPosition(event);
    const dx = pos.x - ball.x;
    const dy = pos.y - ball.y;

    if (Math.sqrt(dx * dx + dy * dy) < 35) {
      dragging = true;
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener("pointermove", event => {
    if (!dragging) return;

    const pos = canvasPosition(event);

    // El punto de arrastre se limita a una zona razonable
    ball.x = clamp(pos.x, 70, anchor.x);
    ball.y = clamp(pos.y, 120, 365);

    updateMetrics();
    drawScene();
  });

  canvas.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    launchBall();
  });

  canvas.addEventListener("pointercancel", () => {
    if (dragging) {
      dragging = false;
      resetShot();
    }
  });

  kInput.addEventListener("input", () => {
    updateMetrics();
    drawScene();
  });

  massInput.addEventListener("input", () => {
    updateMetrics();
    drawScene();
  });

  panel.querySelector("#shotReset").addEventListener("click", resetShot);

  resetShot();
}

/* =========================================================
   JUEGO 2: SPRING MASTER
========================================================= */

function createSpringMaster(panel) {
  panel.innerHTML = `
    <div class="game-shell">

      <div class="game-heading">
        <div>
          <span class="game-eyebrow">EXPERIMENTO 02 · MOVIMIENTO ARMÓNICO</span>
          <h1>Spring Master</h1>
          <p>
            Construí un sistema masa-resorte y descubrí cómo la masa,
            la rigidez y el amortiguamiento modifican su movimiento.
          </p>
        </div>
        <div class="game-number">02</div>
      </div>

      <div class="game-instructions">
        <span class="instruction-icon">✦</span>
        <div>
          <strong>¿Cómo funciona?</strong>
          <p>
            Modificá los controles, desplazá la masa y presioná iniciar.
            Observá cómo el sistema oscila o vuelve lentamente al equilibrio.
          </p>
        </div>
      </div>

      <div class="master-layout">

        <div class="game-main-column">

          <div class="game-card">
            <div class="game-card-header">
              <div>
                <span class="game-eyebrow">SIMULACIÓN MECÁNICA</span>
                <h2>Sistema masa-resorte</h2>
              </div>
              <span class="live-tag"><i></i> EN TIEMPO REAL</span>
            </div>

            <canvas id="masterCanvas" class="game-canvas" width="900" height="430"></canvas>

            <div class="master-actions">
              <button id="masterStart" class="game-button primary">▶ Iniciar</button>
              <button id="masterPause" class="game-button secondary">Ⅱ Pausar</button>
              <button id="masterReset" class="game-button secondary">↻ Reiniciar</button>
            </div>

            <div class="master-status">
              <span>Comportamiento del sistema</span>
              <strong id="masterRegime">Subamortiguado</strong>
            </div>
          </div>

          <div class="game-card">
            <div class="game-card-header">
              <div>
                <span class="game-eyebrow">GRÁFICA DINÁMICA</span>
                <h2>Desplazamiento en función del tiempo</h2>
                <p class="game-subtitle">
                  Cada punto representa la posición de la masa durante la simulación.
                </p>
              </div>
            </div>

            <canvas id="masterChart" class="game-chart" width="700" height="250"></canvas>

            <div class="chart-legend">
              <span><i class="legend-dot blue"></i> Desplazamiento x(t)</span>
              <span id="masterChartTime">Tiempo: 0.00 s</span>
            </div>

            <div class="chart-explanation">
              <strong>¿Qué nos dice la gráfica?</strong>
              <p id="masterGraphExplanation">
                Cuando inicies la simulación, la curva mostrará cómo cambia
                la posición de la masa respecto al equilibrio.
              </p>
            </div>
          </div>

          <div class="game-card">
            <div class="game-card-header">
              <div>
                <span class="game-eyebrow">COMPARACIÓN</span>
                <h2>Los tres tipos de amortiguamiento</h2>
              </div>
            </div>

            <div class="regime-grid">
              <div class="regime-card">
                <div class="regime-icon">〰</div>
                <strong>Subamortiguado</strong>
                <p>La masa oscila antes de detenerse.</p>
                <small>ζ &lt; 1</small>
              </div>

              <div class="regime-card">
                <div class="regime-icon">↘</div>
                <strong>Crítico</strong>
                <p>Regresa al equilibrio sin oscilar y rápidamente.</p>
                <small>ζ = 1</small>
              </div>

              <div class="regime-card">
                <div class="regime-icon">⌁</div>
                <strong>Sobreamortiguado</strong>
                <p>Regresa al equilibrio lentamente, sin oscilar.</p>
                <small>ζ &gt; 1</small>
              </div>
            </div>
          </div>

        </div>

        <aside class="game-side-column">

          <div class="game-card">
            <span class="game-eyebrow">PANEL EXPERIMENTAL</span>
            <h2>Parámetros del sistema</h2>

            <div class="game-control">
              <div class="control-label">
                <label for="masterMass">Masa (m)</label>
                <strong id="masterMassValue">1.0 kg</strong>
              </div>
              <input id="masterMass" type="range" min="0.5" max="5" value="1" step="0.1">
              <div class="range-labels"><span>0.5 kg</span><span>5 kg</span></div>
            </div>

            <div class="game-control">
              <div class="control-label">
                <label for="masterK">Constante elástica (k)</label>
                <strong id="masterKValue">20 N/m</strong>
              </div>
              <input id="masterK" type="range" min="5" max="100" value="20" step="1">
              <div class="range-labels"><span>5 N/m</span><span>100 N/m</span></div>
            </div>

            <div class="game-control">
              <div class="control-label">
                <label for="masterC">Amortiguamiento (c)</label>
                <strong id="masterCValue">2.0 Ns/m</strong>
              </div>
              <input id="masterC" type="range" min="0" max="30" value="2" step="0.1">
              <div class="range-labels"><span>0 · Sin fricción</span><span>30 · Alto</span></div>
            </div>

            <div class="equation-box">
              <span class="equation-title">ECUACIÓN DIFERENCIAL</span>
              <div class="equation equation-small">mx'' + cx' + kx = 0</div>
              <p>
                Describe el movimiento de una masa conectada a un resorte
                con amortiguamiento.
              </p>
            </div>

            <div class="equation-box">
              <span class="equation-title">RELACIÓN DE AMORTIGUAMIENTO</span>
              <div class="equation">ζ = c / 2√(km)</div>
              <p>
                Este valor permite determinar si el sistema oscila,
                regresa rápidamente o lo hace lentamente.
              </p>
            </div>
          </div>

          <div class="game-card">
            <span class="game-eyebrow">RESULTADOS CALCULADOS</span>
            <h2>Magnitudes físicas</h2>

            <div class="result-list">
              <div><span>Frecuencia natural</span><strong id="masterNatural">0.00 rad/s</strong></div>
              <div><span>Amortiguamiento crítico</span><strong id="masterCritical">0.00 Ns/m</strong></div>
              <div><span>Relación ζ</span><strong id="masterZeta">0.00</strong></div>
              <div><span>Tiempo</span><strong id="masterTime">0.00 s</strong></div>
            </div>
          </div>

          <div class="game-card explanation-card">
            <span class="game-eyebrow">APRENDÉ FÍSICA</span>
            <h2>¿Qué está pasando?</h2>
            <div id="masterExplanation" class="dynamic-explanation">
              Cambiá los parámetros para observar cómo se comporta el sistema.
            </div>
          </div>

        </aside>
      </div>
    </div>
  `;

  const canvas = panel.querySelector("#masterCanvas");
  const ctx = canvas.getContext("2d");

  const chart = panel.querySelector("#masterChart");
  const chartCtx = chart.getContext("2d");

  const massInput = panel.querySelector("#masterMass");
  const kInput = panel.querySelector("#masterK");
  const cInput = panel.querySelector("#masterC");

  const initialDisplacement = -1.5;

  let x = initialDisplacement;
  let velocity = 0;
  let time = 0;
  let running = false;
  let lastFrame = 0;
  let accumulator = 0;
  let animationId = null;

  const history = [];
  const dt = 1 / 240;
  const maxHistory = 500;

  function getMass() {
    return Number(massInput.value);
  }

  function getK() {
    return Number(kInput.value);
  }

  function getC() {
    return Number(cInput.value);
  }

  function getPhysics() {
    const m = getMass();
    const k = getK();
    const c = getC();

    const omega = Math.sqrt(k / m);
    const critical = 2 * Math.sqrt(k * m);
    const zeta = c / critical;

    let regime = "Subamortiguado";

    if (Math.abs(zeta - 1) < 0.025) {
      regime = "Críticamente amortiguado";
    } else if (zeta > 1) {
      regime = "Sobreamortiguado";
    }

    return { m, k, c, omega, critical, zeta, regime };
  }

  function updateResults() {
    const p = getPhysics();

    panel.querySelector("#masterMassValue").textContent =
      `${formatNumber(p.m, 1)} kg`;

    panel.querySelector("#masterKValue").textContent =
      `${formatNumber(p.k, 0)} N/m`;

    panel.querySelector("#masterCValue").textContent =
      `${formatNumber(p.c, 1)} Ns/m`;

    panel.querySelector("#masterNatural").textContent =
      `${formatNumber(p.omega)} rad/s`;

    panel.querySelector("#masterCritical").textContent =
      `${formatNumber(p.critical)} Ns/m`;

    panel.querySelector("#masterZeta").textContent =
      formatNumber(p.zeta, 3);

    panel.querySelector("#masterRegime").textContent = p.regime;

    let explanation = "";

    if (p.zeta < 0.975) {
      explanation = `
        <p><strong>Tu sistema es subamortiguado.</strong></p>
        <p>El amortiguamiento no es suficiente para evitar las oscilaciones.
        La masa pasa varias veces por el punto de equilibrio, pero cada vez
        con menor amplitud.</p>
        <p>La energía mecánica se va disipando debido al amortiguador.</p>
        <p class="physics-note">
          Como ζ = ${formatNumber(p.zeta, 3)} es menor que 1,
          el sistema presenta oscilaciones.
        </p>
      `;
    } else if (p.zeta <= 1.025) {
      explanation = `
        <p><strong>Tu sistema está aproximadamente en amortiguamiento crítico.</strong></p>
        <p>La masa vuelve al equilibrio sin oscilar. Es el límite entre
        un sistema que oscila y uno que no oscila.</p>
        <p>Este comportamiento permite regresar al equilibrio rápidamente
        sin producir rebotes.</p>
        <p class="physics-note">
          Como ζ = ${formatNumber(p.zeta, 3)} está cerca de 1,
          el sistema se encuentra en la condición crítica.
        </p>
      `;
    } else {
      explanation = `
        <p><strong>Tu sistema es sobreamortiguado.</strong></p>
        <p>El amortiguamiento es tan grande que la masa no logra oscilar.
        Regresa al equilibrio lentamente.</p>
        <p>El amortiguador se opone fuertemente al movimiento.</p>
        <p class="physics-note">
          Como ζ = ${formatNumber(p.zeta, 3)} es mayor que 1,
          el sistema no presenta oscilaciones.
        </p>
      `;
    }

    explanation += `
      <p><strong>Frecuencia natural:</strong> ${formatNumber(p.omega)} rad/s.
      Si aumentás la rigidez y mantenés la masa, la frecuencia natural aumenta.</p>
      <p><strong>Amortiguamiento crítico:</strong>
      ${formatNumber(p.critical)} Ns/m. Es el valor de c que separa
      el comportamiento oscilatorio del no oscilatorio.</p>
    `;

    panel.querySelector("#masterExplanation").innerHTML = explanation;

    panel.querySelector("#masterGraphExplanation").textContent =
      p.zeta < 1
        ? "La curva oscila alrededor de cero y su amplitud disminuye con el tiempo."
        : p.zeta <= 1.025
          ? "La curva vuelve al equilibrio sin cruzarlo repetidamente. Es el comportamiento crítico aproximado."
          : "La curva se aproxima lentamente a cero sin oscilaciones.";

    drawMasterChart();
    drawMasterScene();
  }

  function drawMasterSpring(x1, y1, x2, y2) {
    const length = x2 - x1;
    const coils = 16;
    const step = length / (coils * 2);

    ctx.strokeStyle = "#55c8ff";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x1, y1);

    for (let i = 1; i < coils * 2; i++) {
      ctx.lineTo(
        x1 + i * step,
        y1 + (i % 2 === 0 ? -13 : 13)
      );
    }

    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawMasterScene() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#111e35");
    gradient.addColorStop(1, "#0b1325");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Soporte superior
    ctx.fillStyle = "#64748b";
    ctx.fillRect(60, 75, 780, 15);

    for (let i = 0; i < 18; i++) {
      ctx.strokeStyle = "rgba(148,163,184,.25)";
      ctx.beginPath();
      ctx.moveTo(80 + i * 42, 90);
      ctx.lineTo(65 + i * 42, 110);
      ctx.stroke();
    }

    // Punto de equilibrio
    const equilibriumX = 450;
    const equilibriumY = 260;

    ctx.strokeStyle = "rgba(255,255,255,.25)";
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(equilibriumX, 115);
    ctx.lineTo(equilibriumX, 355);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#9aaec5";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("EQUILIBRIO", equilibriumX, 385);

    // Desplazamiento visual: escala de 130 px por metro
    const massX = equilibriumX + x * 130;
    const massY = equilibriumY;

    // Resorte
    drawMasterSpring(95, equilibriumY, massX - 35, equilibriumY);

    // Amortiguador representado como pistón
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(95, equilibriumY + 70);
    ctx.lineTo(massX - 35, equilibriumY + 70);
    ctx.stroke();

    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(massX - 48, equilibriumY + 55, 13, 30);

    // Masa
    const massGradient = ctx.createLinearGradient(
      massX - 30, massY - 30, massX + 30, massY + 30
    );

    massGradient.addColorStop(0, "#b6ecff");
    massGradient.addColorStop(1, "#168bda");

    ctx.fillStyle = massGradient;
    ctx.fillRect(massX - 30, massY - 30, 60, 60);

    ctx.strokeStyle = "#d6f4ff";
    ctx.lineWidth = 2;
    ctx.strokeRect(massX - 30, massY - 30, 60, 60);

    ctx.fillStyle = "#102039";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText(`${formatNumber(getMass(), 1)} kg`, massX, massY + 5);

    // Información
    ctx.textAlign = "left";
    ctx.fillStyle = "#a9bad0";
    ctx.font = "13px Arial";
    ctx.fillText(`Desplazamiento: ${formatNumber(x)} m`, 35, 35);
    ctx.fillText(`Velocidad: ${formatNumber(velocity)} m/s`, 35, 55);

    ctx.fillStyle = "#55c8ff";
    ctx.fillText("RESORTE", 110, 205);

    ctx.fillStyle = "#f59e0b";
    ctx.fillText("AMORTIGUADOR", 110, 355);

    // Flecha de desplazamiento
    ctx.strokeStyle = "#ffcb66";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(equilibriumX, 145);
    ctx.lineTo(massX, 145);
    ctx.stroke();

    ctx.fillStyle = "#ffcb66";
    ctx.beginPath();
    ctx.arc(massX, 145, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMasterChart() {
    const data = history.map(point => ({
      x: point.t,
      y: point.x
    }));

    if (data.length < 2) {
      const p = getPhysics();
      const preview = [];

      for (let i = 0; i <= 60; i++) {
        const t = i / 10;
        preview.push({
          x: t,
          y: initialDisplacement * Math.exp(-p.zeta * p.omega * t) *
            Math.cos(p.omega * t)
        });
      }

      drawLineChart(chartCtx, preview, {
        color: "#55c8ff",
        minY: -1.8,
        maxY: 1.8,
        xLabel: "Tiempo (s)",
        yLabel: "x (m)"
      });

      return;
    }

    drawLineChart(chartCtx, data, {
      color: "#55c8ff",
      minY: -1.8,
      maxY: 1.8,
      xLabel: "Tiempo (s)",
      yLabel: "x (m)"
    });
  }

  function resetMaster() {
    running = false;
    x = initialDisplacement;
    velocity = 0;
    time = 0;
    accumulator = 0;
    lastFrame = 0;
    history.length = 0;

    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }

    history.push({ t: 0, x });

    panel.querySelector("#masterTime").textContent = "0.00 s";
    panel.querySelector("#masterChartTime").textContent = "Tiempo: 0.00 s";

    updateResults();
  }

  function physicsStep() {
    const p = getPhysics();

    // Segunda ley de Newton:
    // m*x'' + c*x' + k*x = 0
    const acceleration = (-p.c * velocity - p.k * x) / p.m;

    // Integración numérica semi-implícita
    velocity += acceleration * dt;
    x += velocity * dt;

    time += dt;

    // Registrar puntos de la gráfica
    if (Math.round(time * 30) !== Math.round((time - dt) * 30)) {
      history.push({ t: time, x });

      if (history.length > maxHistory) {
        history.shift();
      }
    }

    // Evitar movimientos imperceptibles eternos
    if (Math.abs(x) < 0.001 && Math.abs(velocity) < 0.001) {
      x = 0;
      velocity = 0;
      running = false;
    }
  }

  function animateMaster(timestamp) {
    if (!running) return;

    if (!lastFrame) lastFrame = timestamp;

    let frameTime = (timestamp - lastFrame) / 1000;
    lastFrame = timestamp;

    frameTime = Math.min(frameTime, 0.05);
    accumulator += frameTime;

    while (accumulator >= dt) {
      physicsStep();
      accumulator -= dt;
    }

    panel.querySelector("#masterTime").textContent =
      `${formatNumber(time)} s`;

    panel.querySelector("#masterChartTime").textContent =
      `Tiempo: ${formatNumber(time)} s`;

    drawMasterScene();
    drawMasterChart();

    if (running) {
      animationId = requestAnimationFrame(animateMaster);
    }
  }

  panel.querySelector("#masterStart").addEventListener("click", () => {
    if (running) return;

    running = true;
    lastFrame = 0;
    animationId = requestAnimationFrame(animateMaster);
  });

  panel.querySelector("#masterPause").addEventListener("click", () => {
    running = false;

    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  });

  panel.querySelector("#masterReset").addEventListener("click", resetMaster);

  [massInput, kInput, cInput].forEach(input => {
    input.addEventListener("input", () => {
      // Los parámetros se actualizan sin borrar el movimiento actual.
      updateResults();
    });
  });

  resetMaster();
}
