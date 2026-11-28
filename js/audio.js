(function () {
  let voices = [];
  let manifest = null;
  let currentAudio = null;
  const cfg = () => window.DILO_CONFIG || {};

  function loadVoices() {
    try {
      if (typeof speechSynthesis === 'undefined') return;
      voices = speechSynthesis.getVoices() || [];
    } catch {
      voices = [];
    }
  }

  loadVoices();
  try {
    if (typeof speechSynthesis !== 'undefined') {
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  } catch {}

  async function loadManifest() {
    const base = cfg().audioBaseUrl;
    if (!base || manifest) return manifest;
    try {
      const res = await fetch(`${base.replace(/\/$/, '')}/manifest.json`);
      if (res.ok) manifest = await res.json();
    } catch {}
    return manifest;
  }

  function pickVoice(langTag, idx) {
    if (!voices.length) loadVoices();
    const prefix = String(langTag || 'en-US').slice(0, 2).toLowerCase();
    const exact = voices.filter((v) => v.lang && v.lang.toLowerCase() === String(langTag).toLowerCase());
    const family = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
    const basePool = exact.length ? exact : family;
    if (!basePool.length) return null;
    const pref = basePool.filter((v) => /natural|google|samantha|daniel|aria|jenny|guy|luciana|thomas|amelie/i.test(v.name));
    const pool = pref.length ? pref : basePool;
    return pool[(idx || 0) % pool.length];
  }

  function cancel() {
    try {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
      }
    } catch {}
    try {
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    } catch {}
  }

  function speak(text, opts) {
    const o = opts || {};
    const langTag = o.langTag || 'en-US';
    const langKey = o.langKey || langTag.slice(0, 2);
    const rate = o.slow ? 0.58 : (o.rate || 0.9);
    const cb = o.onend;

    cancel();

    const base = cfg().audioBaseUrl;
    const mKey = `${langKey}|${String(text || '').trim()}`;
    if (base && manifest && manifest[mKey] && typeof Audio !== 'undefined') {
      try {
        const a = new Audio(`${base.replace(/\/$/, '')}/${manifest[mKey]}`);
        a.playbackRate = o.slow ? 0.72 : Math.min(1.25, Math.max(0.7, rate));
        currentAudio = a;
        if (cb) a.onended = cb;
        a.onerror = () => speakTTS(text, langTag, rate, o.pitch, o.voiceIdx, cb);
        a.play().catch(() => speakTTS(text, langTag, rate, o.pitch, o.voiceIdx, cb));
        return;
      } catch {}
    }
    speakTTS(text, langTag, rate, o.pitch, o.voiceIdx, cb);
  }

  function speakTTS(text, langTag, rate, pitch, voiceIdx, cb) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
        if (cb) cb();
        return;
      }
      const u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = langTag;
      const v = pickVoice(langTag, voiceIdx || 0);
      if (v) u.voice = v;
      if (pitch) u.pitch = pitch;
      u.rate = rate;
      if (cb) u.onend = cb;
      speechSynthesis.speak(u);
    } catch {
      if (cb) cb();
    }
  }

  function speakAs(text, speaker, opts) {
    const o = opts || {};
    return speak(text, {
      ...o,
      voiceIdx: speaker === 'B' ? 1 : 0,
      pitch: speaker === 'B' ? 0.86 : 1.1
    });
  }

  loadManifest();

  window.DILO_AUDIO = {
    loadManifest,
    speak,
    speakAs,
    cancel
  };
})();
