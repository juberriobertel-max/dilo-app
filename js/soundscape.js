(function () {
  let ctx = null;
  let masterGain = null;
  let noiseNode = null;
  let clinkTimer = null;
  let activeScene = '';
  let playing = false;
  let curLevel = 0.25;

  function makeNoiseBuffer(audioCtx) {
    const len = audioCtx.sampleRate * 3;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.0990460;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.06;
    }
    return buf;
  }

  function clearNodes() {
    if (clinkTimer) { clearInterval(clinkTimer); clinkTimer = null; }
    try { if (noiseNode) { noiseNode.stop(); noiseNode.disconnect(); } } catch {}
    noiseNode = null;
    try { if (masterGain) masterGain.disconnect(); } catch {}
    masterGain = null;
  }

  function playBeep(freq = 880, dur = 0.14, vol = 0.06) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur + 0.02);
    } catch {}
  }

  function start(scene = 'cafe', level = 0.25) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      stop();
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();

      curLevel = Math.max(0.05, Math.min(0.95, Number(level) || 0.25));
      activeScene = scene;
      playing = true;

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(curLevel * 0.45, ctx.currentTime + 0.6);
      masterGain.connect(ctx.destination);

      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      if (scene === 'airport') {
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, ctx.currentTime);
        clinkTimer = setInterval(() => {
          if (!playing || !ctx || !masterGain) return;
          const now = ctx.currentTime;
          [523.25, 659.25].forEach((f, idx) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(f, now + idx * 0.18);
            g.gain.setValueAtTime(0.0001, now + idx * 0.18);
            g.gain.exponentialRampToValueAtTime(0.04 * curLevel, now + idx * 0.18 + 0.03);
            g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.18 + 0.42);
            o.connect(g);
            g.connect(ctx.destination);
            o.start(now + idx * 0.18);
            o.stop(now + idx * 0.18 + 0.45);
          });
        }, 9000);
      } else if (scene === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1200, ctx.currentTime);
        filter.Q.setValueAtTime(0.5, ctx.currentTime);
      } else {
        // cafe: warm murmur + occasional porcelain cup clink
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(680, ctx.currentTime);
        filter.Q.setValueAtTime(0.7, ctx.currentTime);
        clinkTimer = setInterval(() => {
          if (!playing || !ctx || Math.random() > 0.55) return;
          const now = ctx.currentTime;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(2200 + Math.random() * 900, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.exponentialRampToValueAtTime(0.025 * curLevel, now + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(now);
          o.stop(now + 0.16);
        }, 2800);
      }

      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      noiseNode = src;
      return true;
    } catch {
      playing = false;
      return false;
    }
  }

  function setLevel(level) {
    curLevel = Math.max(0.05, Math.min(0.95, Number(level) || 0.25));
    try {
      if (ctx && masterGain && playing) {
        masterGain.gain.linearRampToValueAtTime(curLevel * 0.45, ctx.currentTime + 0.3);
      }
    } catch {}
  }

  function stop() {
    playing = false;
    clearNodes();
  }

  window.DILO_SOUNDSCAPE = {
    start,
    setLevel,
    stop,
    playBeep,
    isPlaying: () => playing,
    getScene: () => activeScene,
    getLevel: () => curLevel
  };
})();
