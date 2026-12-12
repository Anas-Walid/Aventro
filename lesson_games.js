// lesson_games.js - Lesson Completion & Unlockable Mini-Games Engine for Avento

(function () {
  const STORAGE_KEY = "aventoUnlockedLessons";

  function getUnlockedMap() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function setLessonUnlocked(lessonKey) {
    const map = getUnlockedMap();
    map[lessonKey] = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  }

  function isLessonUnlocked(lessonKey) {
    return !!getUnlockedMap()[lessonKey];
  }

  const GAME_CATALOG = [
    {
      id: "spark",
      title: "⚡ Spark Catcher",
      desc: "Click 10 glowing energy sparks before the 12-second timer hits zero!",
      build: buildSparkGame
    },
    {
      id: "dodge",
      title: "🚀 Meteor Dodge",
      desc: "Use Left / Right buttons (or Arrow keys) to dodge falling meteors for 15 seconds!",
      build: buildDodgeGame
    },
    {
      id: "memory",
      title: "🧠 Code Pair Flip",
      desc: "Match all 4 coding symbol pairs in as few flips as possible!",
      build: buildMemoryGame
    },
    {
      id: "bug",
      title: "🐞 Bug Blaster",
      desc: "Squish 8 glitch bugs before they vanish!",
      build: buildBugGame
    },
    {
      id: "color",
      title: "🎨 Color Reflex",
      desc: "Click the matching color button 6 times in a row!",
      build: buildColorGame
    }
  ];

  window.initAventoLessonGames = function (courseName) {
    const tabs = document.querySelectorAll(".lesson-tab-content");
    tabs.forEach((tabEl, idx) => {
      const tabNum = idx + 1;
      const lessonKey = `${courseName}_tab_${tabNum}`;
      const gameSpec = GAME_CATALOG[idx % GAME_CATALOG.length];

      const wrapper = document.createElement("div");
      wrapper.className = "goal-box";
      wrapper.style.marginTop = "24px";

      const unlocked = isLessonUnlocked(lessonKey);

      wrapper.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <span class="track-badge">${unlocked ? "UNLOCKED" : "LOCKED REWARD"}</span>
            <h3 style="margin-top:6px;">${gameSpec.title}</h3>
            <p style="font-size:0.85rem; color:var(--text-muted); margin-top:2px;">${gameSpec.desc}</p>
          </div>
          <button type="button" class="primary-btn unlock-trigger-btn">
            ${unlocked ? "✅ Lesson Completed" : "🔓 Complete Lesson to Unlock"}
          </button>
        </div>
        <div class="game-stage" style="margin-top:16px; padding:16px; border-radius:10px; background:var(--bg-main); border:1px solid var(--border-color); min-height:170px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
        </div>
      `;

      tabEl.appendChild(wrapper);

      const btn = wrapper.querySelector(".unlock-trigger-btn");
      const stage = wrapper.querySelector(".game-stage");
      const badge = wrapper.querySelector(".track-badge");

      function renderStage() {
        if (!isLessonUnlocked(lessonKey)) {
          stage.innerHTML = `
            <p style="color:var(--text-muted); text-align:center; font-size:0.9rem;">
              🔒 Finish reading this lesson and click <strong>"Complete Lesson to Unlock"</strong> above to play <strong>${gameSpec.title}</strong>!
            </p>
          `;
          return;
        }
        badge.textContent = "UNLOCKED";
        btn.textContent = "✅ Lesson Completed";
        stage.innerHTML = "";
        gameSpec.build(stage);
      }

      btn.addEventListener("click", () => {
        if (!isLessonUnlocked(lessonKey)) {
          setLessonUnlocked(lessonKey);
          renderStage();
        }
      });

      renderStage();
    });
  };

  // Game 1: Spark Catcher
  function buildSparkGame(stage) {
    let score = 0;
    let timeLeft = 12;
    let timerId = null;

    stage.innerHTML = `
      <div style="width:100%; display:flex; justify-content:space-between; margin-bottom:10px; font-size:0.85rem; font-weight:700;">
        <span class="g-score">Sparks: 0 / 10</span>
        <span class="g-time">Time: 12s</span>
      </div>
      <div class="g-arena" style="position:relative; width:100%; height:150px; background:var(--bg-card); border-radius:8px; border:1px solid var(--border-color); overflow:hidden;">
        <button type="button" class="primary-btn g-start" style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%);">▶ Start Game</button>
      </div>
    `;

    const scoreEl = stage.querySelector(".g-score");
    const timeEl = stage.querySelector(".g-time");
    const arena = stage.querySelector(".g-arena");
    const startBtn = stage.querySelector(".g-start");

    function spawnSpark() {
      arena.innerHTML = "";
      const spark = document.createElement("button");
      spark.type = "button";
      spark.textContent = "⚡";
      spark.style.cssText = `
        position:absolute;
        width:38px;
        height:38px;
        border-radius:50%;
        border:none;
        background:var(--accent);
        color:#0f172a;
        font-size:1.1rem;
        cursor:pointer;
        left:${Math.floor(Math.random() * 82) + 4}%;
        top:${Math.floor(Math.random() * 68) + 8}%;
      `;
      spark.addEventListener("click", () => {
        score++;
        scoreEl.textContent = `Sparks: ${score} / 10`;
        if (score >= 10) {
          clearInterval(timerId);
          arena.innerHTML = `<div style="height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px;">
            <strong>🏆 You caught all 10 sparks with ${timeLeft}s left!</strong>
            <button type="button" class="secondary-btn g-replay">Play Again</button>
          </div>`;
          arena.querySelector(".g-replay").addEventListener("click", () => buildSparkGame(stage));
        } else {
          spawnSpark();
        }
      });
      arena.appendChild(spark);
    }

    startBtn.addEventListener("click", () => {
      score = 0;
      timeLeft = 12;
      scoreEl.textContent = "Sparks: 0 / 10";
      timeEl.textContent = "Time: 12s";
      spawnSpark();

      timerId = setInterval(() => {
        timeLeft--;
        timeEl.textContent = `Time: ${timeLeft}s`;
        if (timeLeft <= 0) {
          clearInterval(timerId);
          arena.innerHTML = `<div style="height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px;">
            <strong>⏱️ Time's up! You caught ${score} / 10 sparks.</strong>
            <button type="button" class="secondary-btn g-replay">Try Again</button>
          </div>`;
          arena.querySelector(".g-replay").addEventListener("click", () => buildSparkGame(stage));
        }
      }, 1000);
    });
  }

  // Game 2: Meteor Dodge
  function buildDodgeGame(stage) {
    stage.innerHTML = `
      <div style="width:100%; display:flex; justify-content:space-between; margin-bottom:8px; font-size:0.85rem; font-weight:700;">
        <span class="d-status">Survive 15 seconds!</span>
        <span class="d-time">15s</span>
      </div>
      <canvas width="360" height="150" style="background:#0d1117; border-radius:8px; border:1px solid var(--border-color); max-width:100%;"></canvas>
      <div style="display:flex; gap:10px; margin-top:10px;">
        <button type="button" class="secondary-btn d-left">◀ Left</button>
        <button type="button" class="primary-btn d-start">▶ Launch Ship</button>
        <button type="button" class="secondary-btn d-right">Right ▶</button>
      </div>
    `;

    const canvas = stage.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const statusEl = stage.querySelector(".d-status");
    const timeEl = stage.querySelector(".d-time");
    const startBtn = stage.querySelector(".d-start");

    let shipX = 165;
    let meteors = [];
    let running = false;
    let seconds = 15;
    let animId = null;
    let secInterval = null;

    function moveLeft() { shipX = Math.max(10, shipX - 28); }
    function moveRight() { shipX = Math.min(canvas.width - 36, shipX + 28); }

    stage.querySelector(".d-left").addEventListener("click", moveLeft);
    stage.querySelector(".d-right").addEventListener("click", moveRight);

    document.addEventListener("keydown", (e) => {
      if (!running) return;
      if (e.key === "ArrowLeft") moveLeft();
      if (e.key === "ArrowRight") moveRight();
    });

    function stopGame(msg) {
      running = false;
      cancelAnimationFrame(animId);
      clearInterval(secInterval);
      statusEl.textContent = msg;
    }

    function loop() {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Ship
      ctx.fillStyle = "#ffae00";
      ctx.fillRect(shipX, 122, 26, 16);

      // Spawn meteors
      if (Math.random() < 0.08) {
        meteors.push({ x: Math.random() * (canvas.width - 16), y: -14, speed: 2.3 + Math.random() * 1.6 });
      }

      ctx.fillStyle = "#38bdf8";
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.y += m.speed;
        ctx.fillRect(m.x, m.y, 16, 16);

        if (m.x < shipX + 26 && m.x + 16 > shipX && m.y + 16 > 122 && m.y < 138) {
          stopGame("💥 Hit a meteor! Press Launch Ship to retry.");
          return;
        }
        if (m.y > canvas.height) meteors.splice(i, 1);
      }

      animId = requestAnimationFrame(loop);
    }

    startBtn.addEventListener("click", () => {
      cancelAnimationFrame(animId);
      clearInterval(secInterval);
      shipX = 165;
      meteors = [];
      seconds = 15;
      running = true;
      statusEl.textContent = "Dodge the blocks!";
      timeEl.textContent = "15s";

      secInterval = setInterval(() => {
        seconds--;
        timeEl.textContent = `${seconds}s`;
        if (seconds <= 0) {
          stopGame("🏆 You survived all 15 seconds!");
        }
      }, 1000);

      loop();
    });
  }

  // Game 3: Code Pair Flip
  function buildMemoryGame(stage) {
    const symbols = ["🐍", "⚡", "🎮", "🤖", "🐍", "⚡", "🎮", "🤖"].sort(() => Math.random() - 0.5);
    let flipped = [];
    let matched = 0;
    let moves = 0;

    stage.innerHTML = `
      <div style="width:100%; display:flex; justify-content:space-between; margin-bottom:10px; font-size:0.85rem; font-weight:700;">
        <span class="m-moves">Moves: 0</span>
        <button type="button" class="secondary-btn m-reset" style="padding:4px 10px; font-size:0.78rem;">Shuffle</button>
      </div>
      <div class="m-grid" style="display:grid; grid-template-columns:repeat(4, 58px); gap:8px;"></div>
      <p class="m-msg" style="margin-top:8px; font-size:0.85rem; font-weight:600;"></p>
    `;

    const grid = stage.querySelector(".m-grid");
    const movesEl = stage.querySelector(".m-moves");
    const msgEl = stage.querySelector(".m-msg");
    stage.querySelector(".m-reset").addEventListener("click", () => buildMemoryGame(stage));

    symbols.forEach((sym) => {
      const card = document.createElement("button");
      card.type = "button";
      card.textContent = "?";
      card.style.cssText = "height:54px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-primary); font-size:1.3rem; cursor:pointer; font-weight:bold;";

      card.addEventListener("click", () => {
        if (card.dataset.done || flipped.includes(card) || flipped.length === 2) return;
        card.textContent = sym;
        flipped.push(card);

        if (flipped.length === 2) {
          moves++;
          movesEl.textContent = `Moves: ${moves}`;
          const [a, b] = flipped;
          if (a.textContent === b.textContent) {
            a.dataset.done = "1";
            b.dataset.done = "1";
            a.style.background = "rgba(16, 185, 129, 0.25)";
            b.style.background = "rgba(16, 185, 129, 0.25)";
            flipped = [];
            matched += 2;
            if (matched === symbols.length) {
              msgEl.textContent = `🏆 All pairs matched in ${moves} moves!`;
            }
          } else {
            setTimeout(() => {
              a.textContent = "?";
              b.textContent = "?";
              flipped = [];
            }, 550);
          }
        }
      });

      grid.appendChild(card);
    });
  }

  // Game 4: Bug Blaster
  function buildBugGame(stage) {
    let squished = 0;
    stage.innerHTML = `
      <div style="width:100%; display:flex; justify-content:space-between; margin-bottom:10px; font-size:0.85rem; font-weight:700;">
        <span class="b-count">Bugs Squished: 0 / 8</span>
        <button type="button" class="primary-btn b-start" style="padding:5px 12px; font-size:0.8rem;">▶ Spawn Bugs</button>
      </div>
      <div class="b-grid" style="display:grid; grid-template-columns:repeat(3, 72px); gap:8px;"></div>
    `;

    const grid = stage.querySelector(".b-grid");
    const countEl = stage.querySelector(".b-count");
    const cells = [];

    for (let i = 0; i < 9; i++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.textContent = "·";
      cell.style.cssText = "height:52px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-primary); font-size:1.3rem; cursor:pointer;";
      cell.addEventListener("click", () => {
        if (cell.textContent === "🐞") {
          cell.textContent = "💥";
          squished++;
          countEl.textContent = `Bugs Squished: ${squished} / 8`;
        }
      });
      grid.appendChild(cell);
      cells.push(cell);
    }

    stage.querySelector(".b-start").addEventListener("click", () => {
      squished = 0;
      countEl.textContent = "Bugs Squished: 0 / 8";
      let turns = 0;
      const interval = setInterval(() => {
        cells.forEach((c) => (c.textContent = "·"));
        if (squished >= 8 || turns >= 14) {
          clearInterval(interval);
          countEl.textContent = squished >= 8 ? "🏆 All 8 bugs squished!" : `Round over! Score: ${squished} / 8`;
          return;
        }
        const pick = cells[Math.floor(Math.random() * cells.length)];
        pick.textContent = "🐞";
        turns++;
      }, 650);
    });
  }

  // Game 5: Color Reflex
  function buildColorGame(stage) {
    const palette = [
      { name: "ORANGE", hex: "#ffae00" },
      { name: "SKY", hex: "#38bdf8" },
      { name: "EMERALD", hex: "#10b981" },
      { name: "CORAL", hex: "#f97316" }
    ];
    let streak = 0;
    let target = palette[0];

    stage.innerHTML = `
      <p class="c-prompt" style="font-weight:700; margin-bottom:10px;">Click: ORANGE (Streak: 0 / 6)</p>
      <div class="c-buttons" style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;"></div>
    `;

    const promptEl = stage.querySelector(".c-prompt");
    const btnWrap = stage.querySelector(".c-buttons");

    function nextRound() {
      target = palette[Math.floor(Math.random() * palette.length)];
      promptEl.textContent = `Click: ${target.name} (Streak: ${streak} / 6)`;
    }

    palette.forEach((item) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = item.name;
      b.style.cssText = `background:${item.hex}; color:#0f172a; border:none; border-radius:8px; padding:10px 14px; font-weight:800; cursor:pointer;`;
      b.addEventListener("click", () => {
        if (item.name === target.name) {
          streak++;
          if (streak >= 6) {
            promptEl.textContent = "🏆 6 in a row! Reflex Master!";
            streak = 0;
            return;
          }
        } else {
          streak = 0;
        }
        nextRound();
      });
      btnWrap.appendChild(b);
    });

    nextRound();
  }
})();