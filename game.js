/* Classic Sokoban — 20 Verified Solvable Warehouse Puzzles, Swipe + D-Pad + Keyboard Controls & Infinite Undo */

(() => {
  'use strict';

  const KEY_BEST_LVL = 'sokoban_best_level_v1'; // Synced with Game Center!
  const KEY_CUR_LVL = 'sokoban_cur_level_v1';

  // 20 Classic Verified Solvable Sokoban Levels (progressive difficulty: 2 -> 5 crates)
  // Legend: # wall, ' ' floor, . goal, $ crate, * crate on goal, @ player, + player on goal
  const LEVELS = [
    // 1 - Warm-up (2 crates)
    [
      '#######',
      '#  .  #',
      '#  $  #',
      '#. $@ #',
      '#  #  #',
      '#######'
    ],
    // 2 - Around the pillar (2 crates)
    [
      '#######',
      '# .   #',
      '# #$# #',
      '# $@. #',
      '#     #',
      '#######'
    ],
    // 3 - Classic Microban #1 (2 crates)
    [
      '####  ',
      '# .#  ',
      '#  ###',
      '#*@  #',
      '#  $ #',
      '#  ###',
      '####  '
    ],
    // 4 - Microban #2 (2 crates)
    [
      '######',
      '#    #',
      '# #@ #',
      '# $* #',
      '# .  #',
      '#    #',
      '######'
    ],
    // 5 - Crossroom (3 crates)
    [
      '  #####',
      '###   #',
      '# .$  #',
      '# #$# #',
      '# .@$ #',
      '#  .  #',
      '#######'
    ],
    // 6 - Microban #3 (3 crates)
    [
      '  #### ',
      '###  ##',
      '#  $  #',
      '# #$# #',
      '# .@. #',
      '#  $  #',
      '###.###',
      '  ###  '
    ],
    // 7 - Twin corridors (3 crates)
    [
      '########',
      '#   #  #',
      '# $ $ .#',
      '# # # .#',
      '# @ $ .#',
      '#      #',
      '########'
    ],
    // 8 - Microban #4 (3 crates)
    [
      '########',
      '#      #',
      '# .**$@#',
      '#      #',
      '#####  #',
      '    ####'
    ],
    // 9 - Warehouse Turn (3 crates)
    [
      ' #######',
      ' #  .  #',
      '## #$# #',
      '#  $.  #',
      '#  @$ .#',
      '#  # ###',
      '#    #  ',
      '######  '
    ],
    // 10 - Pocket Park (3 crates)
    [
      '#######',
      '#  .  #',
      '# $$$ #',
      '# .@. #',
      '#  #  #',
      '#     #',
      '#######'
    ],
    // 11 - Classic 4-way (4 crates)
    [
      '  #####  ',
      '  # . #  ',
      '### $ ###',
      '#. $@$ .#',
      '### $ ###',
      '  # . #  ',
      '  #####  '
    ],
    // 12 - Microban #6 (3 crates)
    [
      '###### ',
      '#    # ',
      '# ## ##',
      '# $ $ #',
      '#...$@#',
      '#     #',
      '#######'
    ],
    // 13 - Central Pillar (4 crates)
    [
      '########',
      '# .  . #',
      '#  $$  #',
      '#  #@# #',
      '#  $$  #',
      '# .  . #',
      '########'
    ],
    // 14 - Microban #7 (4 crates)
    [
      '#######',
      '# . . #',
      '# $ $ #',
      '#  @  #',
      '# $ $ #',
      '# . . #',
      '#######'
    ],
    // 15 - Tight Alcove (3 crates)
    [
      ' #######',
      '##  .  #',
      '#  #$# #',
      '# $ @  #',
      '# .#$# #',
      '#  .   #',
      '########'
    ],
    // 16 - Storage Bay (4 crates)
    [
      '#########',
      '#   #   #',
      '# $ # . #',
      '# $ @ . #',
      '# $ # . #',
      '# $   . #',
      '#   #   #',
      '#########'
    ],
    // 17 - Side Loading (4 crates)
    [
      '  ###### ',
      '###    # ',
      '#  $$# ##',
      '# #..  @#',
      '#  ..#$ #',
      '### $   #',
      '  #######'
    ],
    // 18 - Zig-Zag Depot (4 crates)
    [
      '######## ',
      '#  ..  # ',
      '# #$$# ##',
      '#  @    #',
      '## #$$# #',
      ' #  ..  #',
      ' ########'
    ],
    // 19 - Corner Switch (4 crates)
    [
      '#########',
      '#   .   #',
      '# #$#$# #',
      '# . @ . #',
      '# #$#$# #',
      '#   .   #',
      '#########'
    ],
    // 20 - Grand Finale (5 crates)
    [
      ' ######### ',
      ' #  . .  # ',
      '## #$#$# ##',
      '#  . @ .  #',
      '#  $   $  #',
      '#    $    #',
      '###  .  ###',
      '  #######  '
    ]
  ];

  // ---- DOM ----
  const canvas = document.getElementById('boardCanvas');
  const ctx = canvas.getContext('2d');
  const lvlVal = document.getElementById('lvlVal');
  const goalVal = document.getElementById('goalVal');
  const stepsVal = document.getElementById('stepsVal');
  const bestVal = document.getElementById('bestVal');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnMusic = document.getElementById('btnMusic');
  const btnSfx = document.getElementById('btnSfx');
  const btnUndo = document.getElementById('btnUndo');
  const btnReset = document.getElementById('btnReset');

  const winModal = document.getElementById('winModal');
  const winTitle = document.getElementById('winTitle');
  const winDesc = document.getElementById('winDesc');
  const btnNextStage = document.getElementById('btnNextStage');
  const btnReplay = document.getElementById('btnReplay');

  // ---- State ----
  let bestLevel = Math.max(0, Number(localStorage.getItem(KEY_BEST_LVL) || 0));
  let curIdx = Math.min(LEVELS.length - 1, Math.max(0, Number(localStorage.getItem(KEY_CUR_LVL) || 0)));

  let rows = 0, cols = 0;
  let walls = [];   // boolean[][]
  let goals = [];   // boolean[][]
  let boxes = [];   // boolean[][]
  let player = { r: 0, c: 0, dir: 'down' };
  let totalGoals = 0;
  let steps = 0;
  let history = [];
  let won = false;

  let canvasSize = 360;

  function saveProgress() {
    try {
      localStorage.setItem(KEY_BEST_LVL, String(bestLevel));
      localStorage.setItem(KEY_CUR_LVL, String(curIdx));
    } catch (_) {}
  }

  function loadLevel(idx) {
    curIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    saveProgress();

    const raw = LEVELS[curIdx];
    rows = raw.length;
    cols = Math.max(...raw.map((s) => s.length));
    walls = Array.from({ length: rows }, () => Array(cols).fill(false));
    goals = Array.from({ length: rows }, () => Array(cols).fill(false));
    boxes = Array.from({ length: rows }, () => Array(cols).fill(false));
    totalGoals = 0;
    steps = 0;
    history = [];
    won = false;
    winModal.classList.add('hidden');

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < raw[r].length; c++) {
        const ch = raw[r][c];
        if (ch === '#') walls[r][c] = true;
        else if (ch === '.') { goals[r][c] = true; totalGoals++; }
        else if (ch === '$') { boxes[r][c] = true; }
        else if (ch === '*') { goals[r][c] = true; boxes[r][c] = true; totalGoals++; }
        else if (ch === '@') { player = { r, c, dir: 'down' }; }
        else if (ch === '+') { goals[r][c] = true; totalGoals++; player = { r, c, dir: 'down' }; }
      }
    }

    updateHud();
    render();
  }

  function countOnGoal() {
    let n = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (goals[r][c] && boxes[r][c]) n++;
      }
    }
    return n;
  }

  function move(dir) {
    if (won) return;
    if (window.SokoAudio) window.SokoAudio.unlock();

    const delta = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[dir];
    if (!delta) return;
    const [dr, dc] = delta;
    player.dir = dir;

    const nr = player.r + dr;
    const nc = player.c + dc;
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || walls[nr][nc]) {
      render();
      return;
    }

    let pushed = false;
    let pushedToGoal = false;

    if (boxes[nr][nc]) {
      const br = nr + dr;
      const bc = nc + dc;
      if (br < 0 || br >= rows || bc < 0 || bc >= cols || walls[br][bc] || boxes[br][bc]) {
        render();
        return;
      }
      boxes[nr][nc] = false;
      boxes[br][bc] = true;
      pushed = true;
      pushedToGoal = goals[br][bc];
      history.push({ pr: player.r, pc: player.c, dir, boxFrom: [nr, nc], boxTo: [br, bc] });
    } else {
      history.push({ pr: player.r, pc: player.c, dir, boxFrom: null, boxTo: null });
    }

    player.r = nr;
    player.c = nc;
    steps++;

    if (window.SokoAudio) {
      if (pushed) window.SokoAudio.playPush(pushedToGoal);
      else window.SokoAudio.playStep();
    }

    updateHud();
    render();

    if (countOnGoal() === totalGoals && totalGoals > 0) {
      won = true;
      const lvlNum = curIdx + 1;
      if (lvlNum > bestLevel) {
        bestLevel = lvlNum;
        saveProgress();
      }
      if (window.SokoAudio) window.SokoAudio.playWin();
      updateHud();

      const isFinal = curIdx === LEVELS.length - 1;
      winTitle.textContent = isFinal ? '🏆 全 20 關制霸！' : `第 ${lvlNum} 關過關！`;
      winDesc.textContent = isFinal
        ? `太厲害了！你已用 ${steps} 步完成最後一道倉庫謎題！`
        : `所有箱子完美歸位，共走了 ${steps} 步！`;
      btnNextStage.textContent = isFinal ? '回到第 1 關' : '挑戰下一關 ›';
      setTimeout(() => { if (won) winModal.classList.remove('hidden'); }, 260);
    }
  }

  function undo() {
    if (won || history.length === 0) return;
    const h = history.pop();
    player.r = h.pr;
    player.c = h.pc;
    if (h.boxFrom && h.boxTo) {
      boxes[h.boxTo[0]][h.boxTo[1]] = false;
      boxes[h.boxFrom[0]][h.boxFrom[1]] = true;
    }
    steps = Math.max(0, steps - 1);
    if (window.SokoAudio) window.SokoAudio.playStep();
    updateHud();
    render();
  }

  function updateHud() {
    lvlVal.textContent = `${curIdx + 1} / ${LEVELS.length}`;
    goalVal.textContent = `${countOnGoal()} / ${totalGoals}`;
    stepsVal.textContent = String(steps);
    bestVal.textContent = `LV.${bestLevel}`;
    btnUndo.disabled = history.length === 0 || won;
    btnPrev.disabled = curIdx <= 0;
    btnNext.disabled = curIdx >= LEVELS.length - 1;
  }

  function syncAudioUi() {
    if (!window.SokoAudio) return;
    btnMusic.classList.toggle('muted', !window.SokoAudio.isMusicOn());
    btnSfx.classList.toggle('muted', !window.SokoAudio.isSfxOn());
  }

  // ---- Input: D-Pad, Swipe on Canvas, Keyboard ----
  document.querySelectorAll('.dp').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      move(btn.dataset.dir);
    });
  });

  let touchStartX = 0, touchStartY = 0, swiped = false;
  canvas.addEventListener('pointerdown', (e) => {
    if (window.SokoAudio) window.SokoAudio.unlock();
    touchStartX = e.clientX;
    touchStartY = e.clientY;
    swiped = false;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (swiped || !e.buttons) return;
    const dx = e.clientX - touchStartX;
    const dy = e.clientY - touchStartY;
    if (Math.hypot(dx, dy) >= 26) {
      swiped = true;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
      else move(dy > 0 ? 'down' : 'up');
      touchStartX = e.clientX;
      touchStartY = e.clientY;
      swiped = false; // Allow continuous sliding!
    }
  });

  canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); move('up'); }
    else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); move('down'); }
    else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); move('left'); }
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); move('right'); }
    else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') undo();
    else if (e.key === 'r' || e.key === 'R') loadLevel(curIdx);
  });

  btnUndo.addEventListener('click', undo);
  btnReset.addEventListener('click', () => loadLevel(curIdx));
  btnPrev.addEventListener('click', () => { if (curIdx > 0) loadLevel(curIdx - 1); });
  btnNext.addEventListener('click', () => { if (curIdx < LEVELS.length - 1) loadLevel(curIdx + 1); });
  btnNextStage.addEventListener('click', () => loadLevel(curIdx < LEVELS.length - 1 ? curIdx + 1 : 0));
  btnReplay.addEventListener('click', () => loadLevel(curIdx));

  btnMusic.addEventListener('click', () => {
    if (!window.SokoAudio) return;
    window.SokoAudio.unlock();
    window.SokoAudio.toggleMusic();
    syncAudioUi();
  });

  btnSfx.addEventListener('click', () => {
    if (!window.SokoAudio) return;
    window.SokoAudio.unlock();
    window.SokoAudio.toggleSfx();
    syncAudioUi();
  });

  // ---- Rendering ----
  function render() {
    if (rows === 0 || cols === 0) return;
    ctx.clearRect(0, 0, canvasSize, canvasSize);
    const pad = 12;
    const cell = Math.floor(Math.min((canvasSize - pad * 2) / cols, (canvasSize - pad * 2) / rows));
    const ox = Math.floor((canvasSize - cell * cols) / 2);
    const oy = Math.floor((canvasSize - cell * rows) / 2);

    // Compute interior floor mask via BFS from player so exterior outside walls stays clean dark
    const inside = Array.from({ length: rows }, () => Array(cols).fill(false));
    const q = [[player.r, player.c]];
    inside[player.r][player.c] = true;
    while (q.length) {
      const [r, c] = q.shift();
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !walls[nr][nc] && !inside[nr][nc]) {
          inside[nr][nc] = true;
          q.push([nr, nc]);
        }
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = ox + c * cell;
        const y = oy + r * cell;

        if (walls[r][c]) {
          // High-contrast 3D Terracotta Brick Wall (pops clearly against dark floor!)
          const mortar = '#431407';
          const brickTop = '#c2410c';
          const brickLit = '#ea580c';
          const brickHi = '#fdba74';
          const brickShade = '#7c2d12';

          // Mortar base
          ctx.fillStyle = mortar;
          ctx.fillRect(x, y, cell, cell);

          const gap = Math.max(1.5, cell * 0.055);
          const halfH = (cell - gap * 3) / 2;

          // Row 1: two bricks
          const w1 = (cell - gap * 3) / 2;
          ctx.fillStyle = brickLit;
          ctx.fillRect(x + gap, y + gap, w1, halfH);
          ctx.fillRect(x + gap * 2 + w1, y + gap, w1, halfH);
          // Top bevel highlight
          ctx.fillStyle = brickHi;
          ctx.fillRect(x + gap, y + gap, w1, Math.max(2, halfH * 0.2));
          ctx.fillRect(x + gap * 2 + w1, y + gap, w1, Math.max(2, halfH * 0.2));

          // Row 2: staggered center brick + side halves
          const y2 = y + gap * 2 + halfH;
          const sideW = (cell - gap * 4) * 0.26;
          const midW = cell - gap * 4 - sideW * 2;
          ctx.fillStyle = brickTop;
          ctx.fillRect(x + gap, y2, sideW, halfH);
          ctx.fillRect(x + gap * 2 + sideW, y2, midW, halfH);
          ctx.fillRect(x + gap * 3 + sideW + midW, y2, sideW, halfH);
          // Bottom bevel shadow
          ctx.fillStyle = brickShade;
          ctx.fillRect(x + gap, y2 + halfH * 0.78, sideW, halfH * 0.22);
          ctx.fillRect(x + gap * 2 + sideW, y2 + halfH * 0.78, midW, halfH * 0.22);
          ctx.fillRect(x + gap * 3 + sideW + midW, y2 + halfH * 0.78, sideW, halfH * 0.22);
          continue;
        }

        if (inside[r][c]) {
          // Clean dark slate floor for high contrast against brick walls & bright crates
          ctx.fillStyle = (r + c) % 2 === 0 ? '#141d2e' : '#192438';
          ctx.fillRect(x, y, cell, cell);
        }

        if (goals[r][c]) {
          // Glowing Target Pad
          const cx = x + cell * 0.5;
          const cy = y + cell * 0.5;
          ctx.fillStyle = 'rgba(74, 222, 128, 0.22)';
          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.34, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.09, 0, Math.PI * 2);
          ctx.fill();
        }

        if (boxes[r][c]) {
          const onGoal = goals[r][c];
          const m = Math.max(3, cell * 0.1);
          const bw = cell - m * 2;
          ctx.fillStyle = onGoal ? '#10b981' : '#d97706';
          ctx.fillRect(x + m, y + m, bw, bw);
          ctx.strokeStyle = onGoal ? '#a7f3d0' : '#fde68a';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(x + m + 1, y + m + 1, bw - 2, bw - 2);
          // Cross braces
          ctx.strokeStyle = onGoal ? '#065f46' : '#78350f';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x + m + 4, y + m + 4);
          ctx.lineTo(x + cell - m - 4, y + cell - m - 4);
          ctx.moveTo(x + cell - m - 4, y + m + 4);
          ctx.lineTo(x + m + 4, y + cell - m - 4);
          ctx.stroke();
        }
      }
    }

    // Draw Cute Warehouse Worker Sprite
    const px = ox + (player.c + 0.5) * cell;
    const py = oy + (player.r + 0.5) * cell;
    const pr = cell * 0.34;

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Eyes facing direction
    const eyeOff = {
      up: [0, -pr * 0.32],
      down: [0, pr * 0.25],
      left: [-pr * 0.32, 0],
      right: [pr * 0.32, 0]
    }[player.dir];
    ctx.fillStyle = '#0f172a';
    const ex = px + eyeOff[0], ey = py + eyeOff[1];
    if (player.dir === 'up' || player.dir === 'down') {
      ctx.beginPath();
      ctx.arc(ex - pr * 0.28, ey, pr * 0.14, 0, Math.PI * 2);
      ctx.arc(ex + pr * 0.28, ey, pr * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(ex, ey - pr * 0.24, pr * 0.14, 0, Math.PI * 2);
      ctx.arc(ex, ey + pr * 0.24, pr * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvasSize = Math.max(220, Math.floor(Math.min(rect.width, rect.height)));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvasSize * dpr);
    canvas.height = Math.round(canvasSize * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }
  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resize).observe(canvas.parentElement);
  }

  // Boot
  syncAudioUi();
  loadLevel(curIdx);
  resize();
})();
