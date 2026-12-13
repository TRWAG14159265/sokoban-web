/* Sokoban Audio — Retro Cozy Warehouse Chiptune BGM + Footstep, Crate Push & Goal Chime SFX */

(() => {
  const KEY_M = 'sokoban_music_v1';
  const KEY_S = 'sokoban_sfx_v1';

  let ctx = null, gMusic = null, gSfx = null, timer = null, step = 0;
  let musicOn = localStorage.getItem(KEY_M) !== '0';
  let sfxOn = localStorage.getItem(KEY_S) !== '0';

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      gMusic = ctx.createGain();
      gMusic.gain.value = musicOn ? 0.16 : 0;
      gMusic.connect(ctx.destination);
      gSfx = ctx.createGain();
      gSfx.gain.value = sfxOn ? 0.52 : 0;
      gSfx.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function unlock() {
    const c = ensure();
    if (!c) return;
    try {
      const b = c.createBuffer(1, 1, 22050);
      const s = c.createBufferSource();
      s.buffer = b;
      s.connect(c.destination);
      s.start(0);
    } catch (_) {}
    if (musicOn && !timer) startBgm();
  }

  function midi(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  const MEL = [60, 64, 67, 64, 69, 67, 64, 0, 62, 65, 69, 65, 67, 64, 60, 0];
  const BAS = [48, 0, 52, 0, 45, 0, 48, 0, 50, 0, 53, 0, 43, 0, 47, 0];

  function startBgm() {
    stopBgm();
    if (!musicOn) return;
    ensure();
    timer = setInterval(() => {
      if (!musicOn || !ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime + 0.02;
      const i = step % 16;
      if (MEL[i] > 0) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(midi(MEL[i]), now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.2, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        o.connect(g); g.connect(gMusic);
        o.start(now); o.stop(now + 0.27);
      }
      if (BAS[i] > 0) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(midi(BAS[i]), now);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        o.connect(g); g.connect(gMusic);
        o.start(now); o.stop(now + 0.3);
      }
      step++;
    }, 310);
  }

  function stopBgm() { if (timer) { clearInterval(timer); timer = null; } }

  function toggleMusic() {
    musicOn = !musicOn;
    localStorage.setItem(KEY_M, musicOn ? '1' : '0');
    const c = ensure();
    if (c && gMusic) gMusic.gain.setTargetAtTime(musicOn ? 0.16 : 0, c.currentTime, 0.04);
    if (musicOn) startBgm(); else stopBgm();
    return musicOn;
  }

  function toggleSfx() {
    sfxOn = !sfxOn;
    localStorage.setItem(KEY_S, sfxOn ? '1' : '0');
    const c = ensure();
    if (c && gSfx) gSfx.gain.setTargetAtTime(sfxOn ? 0.52 : 0, c.currentTime, 0.04);
    return sfxOn;
  }

  function playStep() {
    if (!sfxOn) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(260, now);
    o.frequency.exponentialRampToValueAtTime(160, now + 0.04);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    o.connect(g); g.connect(gSfx);
    o.start(now); o.stop(now + 0.055);
  }

  function playPush(onGoal) {
    if (!sfxOn) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(190, now);
    o.frequency.exponentialRampToValueAtTime(110, now + 0.09);
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    o.connect(g); g.connect(gSfx);
    o.start(now); o.stop(now + 0.12);

    if (onGoal) {
      const o2 = c.createOscillator();
      const g2 = c.createGain();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(880, now + 0.03);
      o2.frequency.exponentialRampToValueAtTime(1174, now + 0.14);
      g2.gain.setValueAtTime(0.24, now + 0.03);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      o2.connect(g2); g2.connect(gSfx);
      o2.start(now + 0.03); o2.stop(now + 0.24);
    }
  }

  function playWin() {
    if (!sfxOn) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    [60, 64, 67, 72, 76, 84].forEach((m, i) => {
      const t = now + i * 0.07;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(midi(m), t);
      g.gain.setValueAtTime(0.26, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      o.connect(g); g.connect(gSfx);
      o.start(t); o.stop(t + 0.42);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else ctx.resume().catch(() => {});
  });

  window.SokoAudio = {
    unlock, toggleMusic, toggleSfx,
    isMusicOn: () => musicOn,
    isSfxOn: () => sfxOn,
    playStep, playPush, playWin
  };
})();
