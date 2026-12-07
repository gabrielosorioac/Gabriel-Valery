(() => {
  const $ = (id) => document.getElementById(id);
  const screens = ["homeScreen", "selectScreen", "gameScreen", "roundEndScreen", "finalScreen"];
  const canvas = $("gameCanvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const images = {
    valeria: new Image(),
    gabriel: new Image()
  };
  images.valeria.src = "assets/valeria.png";
  images.gabriel.src = "assets/gabriel.png";

  const names = ["Valeria", "Gabriel"];
  const scores = [0, 0];
  let round = 0;
  let running = false;
  let paused = false;
  let raf = 0;
  let lastTime = 0;
  let elapsed = 0;
  let speed = 310;
  let spawnTimer = 0;
  let heartTimer = 0;
  let playerY = 0;
  let velocityY = 0;
  let onGround = true;
  let obstacles = [];
  let hearts = [];
  let particles = [];
  let currentScore = 0;
  let gameOver = false;

  const groundY = 260;
  const gravity = 1750;
  const jumpPower = 650;

  function showScreen(id) {
    screens.forEach(s => $(s).classList.toggle("active", s === id));
  }

  $("startButton").addEventListener("click", () => showScreen("selectScreen"));
  $("backButton").addEventListener("click", () => showScreen("homeScreen"));
  $("beginButton").addEventListener("click", () => {
    scores[0] = 0; scores[1] = 0; round = 0;
    startRound();
  });
  $("nextRoundButton").addEventListener("click", () => {
    round = 1;
    startRound();
  });
  $("playAgainButton").addEventListener("click", () => {
    scores[0] = 0; scores[1] = 0; round = 0;
    showScreen("homeScreen");
  });

  function startRound() {
    currentScore = 0;
    elapsed = 0;
    speed = 310;
    spawnTimer = 1.2;
    heartTimer = 1.0;
    playerY = 0;
    velocityY = 0;
    onGround = true;
    obstacles = [];
    hearts = [];
    particles = [];
    gameOver = false;
    paused = false;
    $("pauseOverlay").classList.add("hidden");
    $("roundLabel").textContent = `RONDA ${round + 1} · ${names[round].toUpperCase()}`;
    $("liveScore").textContent = "0";
    $("gameHint").textContent = "TOCA LA PANTALLA O PRESIONA ESPACIO PARA SALTAR";
    showScreen("gameScreen");
    running = true;
    lastTime = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function jump() {
    if (!running || paused || gameOver) return;
    if (onGround) {
      velocityY = -jumpPower;
      onGround = false;
    }
  }

  canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); jump(); });
  document.addEventListener("keydown", (e) => {
    if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
      e.preventDefault();
      jump();
    }
  });
  $("pauseButton").addEventListener("click", togglePause);
  $("resumeButton").addEventListener("click", togglePause);

  function togglePause() {
    if (!running || gameOver) return;
    paused = !paused;
    $("pauseOverlay").classList.toggle("hidden", !paused);
    if (!paused) {
      lastTime = performance.now();
      raf = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(raf);
    }
  }

  function addObstacle() {
    const isTree = Math.random() > 0.52;
    const size = isTree ? 42 + Math.random() * 10 : 30 + Math.random() * 13;
    obstacles.push({ x: canvas.width + 20, w: isTree ? size : size + 12, h: isTree ? size + 24 : size, type: isTree ? "tree" : "rock" });
  }

  function addHeart() {
    const y = groundY - 55 - Math.random() * 90;
    hearts.push({ x: canvas.width + 20, y, size: 18, taken: false, phase: Math.random() * 6 });
  }

  function loop(now) {
    if (!running || paused) return;
    const dt = Math.min((now - lastTime) / 1000, 0.035);
    lastTime = now;
    update(dt);
    draw();
    if (running && !paused) raf = requestAnimationFrame(loop);
  }

  function update(dt) {
    elapsed += dt;
    speed = Math.min(520, 310 + elapsed * 8);
    spawnTimer -= dt;
    heartTimer -= dt;
    if (spawnTimer <= 0) {
      addObstacle();
      spawnTimer = Math.max(0.82, 1.45 - elapsed * 0.008) + Math.random() * 0.48;
    }
    if (heartTimer <= 0) {
      addHeart();
      heartTimer = 1.15 + Math.random() * 1.15;
    }

    if (!onGround) {
      velocityY += gravity * dt;
      playerY += velocityY * dt;
      if (playerY >= 0) {
        playerY = 0; velocityY = 0; onGround = true;
      }
    }

    const px = 120, py = groundY - 74 + playerY;
    const pw = 47, ph = 70;
    obstacles.forEach(o => o.x -= speed * dt);
    hearts.forEach(h => h.x -= speed * dt);
    obstacles = obstacles.filter(o => o.x + o.w > -20);
    hearts = hearts.filter(h => h.x + h.size > -20 && !h.taken);

    for (const o of obstacles) {
      const ox = o.x + 5;
      const oy = groundY - o.h;
      if (rectsOverlap(px + 7, py + 10, pw - 14, ph - 12, ox + 3, oy + 5, o.w - 8, o.h - 5)) {
        endRound();
        return;
      }
    }
    for (const h of hearts) {
      const bob = Math.sin(elapsed * 5 + h.phase) * 3;
      if (rectsOverlap(px + 4, py + 5, pw - 8, ph - 8, h.x - 8, h.y + bob - 8, 25, 25)) {
        h.taken = true;
        currentScore++;
        $("liveScore").textContent = currentScore;
        for (let i = 0; i < 5; i++) particles.push({ x: h.x, y: h.y, vx: (Math.random() - .5) * 90, vy: -Math.random() * 90, life: .45 });
      }
    }
    particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    particles = particles.filter(p => p.life > 0);
  }

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function endRound() {
    running = false;
    gameOver = true;
    cancelAnimationFrame(raf);
    scores[round] = currentScore;
    $("roundEndTitle").textContent = round === 0 ? "¡RONDA 1 TERMINADA!" : "¡RONDA 2 TERMINADA!";
    $("roundEndText").textContent = `${names[round]} consiguió:`;
    $("roundScore").textContent = currentScore;
    $("nextRoundButton").textContent = round === 0 ? "SIGUIENTE: GABRIEL" : "VER RESULTADO FINAL";
    $("nextRoundButton").onclick = round === 0 ? () => { $("nextRoundButton").onclick = null; startRound2(); } : () => { $("nextRoundButton").onclick = null; showFinal(); };
    showScreen("roundEndScreen");
  }

  function startRound2() {
    round = 1;
    startRound();
  }

  function showFinal() {
    $("valeriaFinal").textContent = scores[0];
    $("gabrielFinal").textContent = scores[1];
    const winner = scores[0] === scores[1] ? "tie" : (scores[0] > scores[1] ? "Valeria" : "Gabriel");
    $("winnerText").textContent = winner === "tie" ? "¡EMPATE!" : `¡GANÓ ${winner.toUpperCase()}!`;
    $("loveLine").classList.toggle("hidden", winner === "tie");
    $("tieLine").classList.toggle("hidden", winner !== "tie");
    $("loveLine").textContent = winner === "Valeria"
      ? "¿Ya viste que yo te amo más? ♥ — Valeria"
      : "¿Ya viste que yo te amo más? ♥ — Gabriel";
    showScreen("finalScreen");
  }

  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    // Monochrome night sky and distant city.
    ctx.fillStyle = "#d9dade"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#b9bbc1";
    for (let i = 0; i < 34; i++) {
      const x = (i * 97 - elapsed * 12) % (w + 30);
      const y = 25 + (i * 37) % 130;
      ctx.fillRect((x + w + 30) % (w + 30), y, 3, 3);
    }
    ctx.fillStyle = "#a2a5ad";
    for (let i = 0; i < 13; i++) {
      const bx = i * 78 - ((elapsed * 18) % 78);
      const bh = 45 + (i * 29) % 85;
      ctx.fillRect(bx, groundY - bh - 10, 48, bh);
      ctx.fillStyle = "#ececef";
      for (let wy = groundY - bh + 4; wy < groundY - 18; wy += 15)
        for (let wx = bx + 8; wx < bx + 42; wx += 15) ctx.fillRect(wx, wy, 5, 5);
      ctx.fillStyle = "#a2a5ad";
    }
    // Ground
    ctx.fillStyle = "#555963"; ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = "#f0f0f2"; ctx.fillRect(0, groundY, w, 5);
    ctx.fillStyle = "#292c33";
    for (let x = -((elapsed * speed * .45) % 36); x < w; x += 36) ctx.fillRect(x, groundY + 16, 18, 5);

    // Obstacles: grey rocks and green little trees.
    obstacles.forEach(o => {
      const y = groundY - o.h;
      if (o.type === "rock") drawRock(o.x, y, o.w, o.h);
      else drawTree(o.x, y, o.w, o.h);
    });

    // Collectible hearts.
    hearts.forEach(hh => drawHeart(hh.x, hh.y + Math.sin(elapsed * 5 + hh.phase) * 3, 17));
    particles.forEach(p => {
      ctx.fillStyle = "#ed4f80";
      ctx.fillRect(p.x, p.y, 5, 5);
    });

    // Player character.
    const img = images[round === 0 ? "valeria" : "gabriel"];
    const playerX = 112;
    const playerYDraw = groundY - 78 + playerY;
    if (img.complete && img.naturalWidth) {
      const targetH = 82;
      const ratio = img.naturalWidth / img.naturalHeight;
      const targetW = targetH * ratio;
      ctx.drawImage(img, playerX, playerYDraw, targetW, targetH);
    } else {
      ctx.fillStyle = "#252830"; ctx.fillRect(playerX + 8, playerYDraw + 8, 42, 62);
    }
  }

  function drawRock(x, y, w, h) {
    ctx.fillStyle = "#686c75";
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + 4, y + h * .45); ctx.lineTo(x + w * .35, y + 3); ctx.lineTo(x + w * .72, y + h * .2); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#aeb1b8"; ctx.fillRect(x + w * .35, y + 8, 8, 6); ctx.fillRect(x + 8, y + h * .55, 7, 5);
    ctx.strokeStyle = "#343740"; ctx.lineWidth = 3; ctx.stroke();
  }
  function drawTree(x, y, w, h) {
    ctx.fillStyle = "#555963"; ctx.fillRect(x + w * .42, y + h * .48, w * .2, h * .52);
    ctx.fillStyle = "#777b84";
    ctx.fillRect(x + w * .25, y + h * .5, w * .18, 5);
    ctx.fillStyle = "#62666f";
    ctx.fillRect(x + w * .58, y + h * .58, w * .18, 5);
    ctx.fillStyle = "#777b84";
    ctx.fillRect(x + w * .2, y + h * .3, w * .6, h * .4);
    ctx.fillRect(x + w * .32, y + h * .12, w * .38, h * .35);
    ctx.fillRect(x + w * .42, y, w * .28, h * .25);
    ctx.fillStyle = "#aeb1b8";
    ctx.fillRect(x + w * .35, y + h * .2, 5, 5);
    ctx.fillStyle = "#343740"; ctx.fillRect(x + w * .42, y + h * .48, 3, h * .52);
  }
  function drawHeart(cx, cy, size) {
    const s = size / 5;
    ctx.fillStyle = "#ed4f80";
    const rows = [
      [1,0,0,1,0,0,1,0,0,1],
      [1,1,0,1,1,0,1,1,0,1],
      [1,1,1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,1,1,0,0],
      [0,0,0,1,1,1,1,0,0,0],
      [0,0,0,0,1,1,0,0,0,0]
    ];
    rows.forEach((row, ry) => row.forEach((v, rx) => { if (v) ctx.fillRect(cx - size, cy - size * .7 + ry * s, s, s); }));
    ctx.fillStyle = "#ff9db9"; ctx.fillRect(cx - size * .55, cy - size * .45, s, s);
  }

  // Initial static frame.
  draw();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
  }
})();
