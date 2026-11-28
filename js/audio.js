(function () {
  let voices = [];
  let manifest = null;
  let currentAudio = null;
  let pendingAbort = null;
  let playToken = 0;
  let neuralFails = 0;
  let neuralPausedUntil = 0;
  const blobCache = new Map();
  const MAX_BLOB_CACHE = 150;
  const voiceListeners = new Set();
  const cfg = () => window.DILO_CONFIG || {};

  const NEURAL_VOICES = {
    'en-US': [
      { id: 'en-US-AriaNeural', name: 'Aria', gender: 'F', style: 'Cálida y natural', sample: 'Hello! Let us practice English together today.' },
      { id: 'en-US-GuyNeural', name: 'Guy', gender: 'M', style: 'Clara y directa', sample: 'Hi there! Ready for a quick coffee and some English?' },
      { id: 'en-US-JennyNeural', name: 'Jenny', gender: 'F', style: 'Conversacional', sample: 'Good morning! How has your week been so far?' },
      { id: 'en-US-BrianNeural', name: 'Brian', gender: 'M', style: 'Profunda y suave', sample: 'Take your time, listen closely, and repeat after me.' }
    ],
    'en-GB': [
      { id: 'en-GB-SoniaNeural', name: 'Sonia', gender: 'F', style: 'Británica clara', sample: 'Good afternoon! Would you like a cup of tea?' },
      { id: 'en-GB-RyanNeural', name: 'Ryan', gender: 'M', style: 'Británica natural', sample: 'Cheers! Let us try a few British phrases today.' },
      { id: 'en-GB-LibbyNeural', name: 'Libby', gender: 'F', style: 'Juvenil y ágil', sample: 'Hi! Listen to the rhythm and speak right after me.' }
    ],
    'pt-BR': [
      { id: 'pt-BR-FranciscaNeural', name: 'Francisca', gender: 'F', style: 'Brasileña natural', sample: 'Oi! Tudo bem com você? Vamos praticar português.' },
      { id: 'pt-BR-AntonioNeural', name: 'Antônio', gender: 'M', style: 'Clara y cálida', sample: 'Olá! Um café por favor, vamos começar agora.' },
      { id: 'pt-BR-ThalitaNeural', name: 'Thalita', gender: 'F', style: 'Expresiva', sample: 'Bom dia! Ouça com atenção e fale em voz alta.' }
    ],
    'fr-FR': [
      { id: 'fr-FR-DeniseNeural', name: 'Denise', gender: 'F', style: 'Francesa natural', sample: 'Bonjour! On pratique le français ensemble aujourd’hui.' },
      { id: 'fr-FR-HenriNeural', name: 'Henri', gender: 'M', style: 'Clara y pausada', sample: 'Salut! Un croissant et un café, s’il vous plaît.' },
      { id: 'fr-FR-EloiseNeural', name: 'Éloïse', gender: 'F', style: 'Suave y juvenil', sample: 'Coucou! Écoute bien le rythme et répète après moi.' }
    ]
  };

  const LOCALE_FALLBACK = { en: 'en-US', pt: 'pt-BR', fr: 'fr-FR' };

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
      speechSynthesis.onvoiceschanged = () => {
        loadVoices();
        voiceListeners.forEach((fn) => {
          try { fn(); } catch {}
        });
      };
    }
  } catch {}

  function onVoicesChanged(cb) {
    if (typeof cb !== 'function') return () => {};
    voiceListeners.add(cb);
    return () => voiceListeners.delete(cb);
  }

  function getNeuralVoices(langTag) {
    const tag = String(langTag || 'en-US');
    if (NEURAL_VOICES[tag]) return NEURAL_VOICES[tag];
    const prefix = tag.slice(0, 2).toLowerCase();
    return NEURAL_VOICES[LOCALE_FALLBACK[prefix]] || NEURAL_VOICES['en-US'];
  }

  function resolveNeuralVoice(langTag, preferredId, speaker) {
    const list = getNeuralVoices(langTag);
    const primary = list.find((v) => v.id === preferredId) || list[0];
    if (speaker === 'B' && list.length > 1) {
      const partner = list.find((v) => v.gender !== primary.gender) || list.find((v) => v.id !== primary.id) || primary;
      return partner.id;
    }
    return primary.id;
  }

  function scoreDeviceVoice(v, langTag) {
    const name = String(v.name || '');
    const exact = v.lang && v.lang.toLowerCase() === String(langTag || '').toLowerCase() ? 100 : 0;
    let q = 0;
    if (/natural|online|neural/i.test(name)) q += 40;
    else if (/google|siri|enhanced|premium/i.test(name)) q += 30;
    else if (/aria|jenny|guy|sonia|ryan|samantha|daniel|karen|moira|francisca|luciana|denise|thomas|amelie/i.test(name)) q += 20;
    if (v.localService === false) q += 5;
    return exact + q;
  }

  function getDeviceVoices(langTag) {
    if (!voices.length) loadVoices();
    const prefix = String(langTag || 'en-US').slice(0, 2).toLowerCase();
    const pool = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
    const seen = new Set();
    return pool
      .slice()
      .sort((a, b) => scoreDeviceVoice(b, langTag) - scoreDeviceVoice(a, langTag))
      .filter((v) => {
        if (!v.name || seen.has(v.name)) return false;
        seen.add(v.name);
        return true;
      });
  }

  function getSelectedVoiceInfo(langTag, state) {
    const s = state || {};
    const mode = s.ttsMode === 'device' ? 'device' : 'neural';
    if (mode === 'neural') {
      const list = getNeuralVoices(langTag);
      const pId = resolveNeuralVoice(langTag, s.voiceMap && s.voiceMap[langTag], 'A');
      const bId = resolveNeuralVoice(langTag, s.voiceMap && s.voiceMap[langTag], 'B');
      const p = list.find((v) => v.id === pId) || list[0];
      const b = list.find((v) => v.id === bId) || list[0];
      return {
        mode: 'neural',
        isNeural: true,
        primaryId: p.id,
        primaryName: p.name,
        partnerId: b.id,
        partnerName: b.name
      };
    }
    const dList = getDeviceVoices(langTag);
    const prefName = s.deviceVoiceMap && s.deviceVoiceMap[langTag];
    const picked = (prefName && dList.find((v) => v.name === prefName)) || dList[0];
    const clean = (n) => (n ? n.replace(/^Microsoft\s+|^Google\s+/i, '').split(/\s[-–(]/)[0].trim().slice(0, 18) : 'Automática');
    const bPicked = dList.find((v) => !picked || v.name !== picked.name) || picked;
    return {
      mode: 'device',
      isNeural: false,
      primaryId: picked?.name || '',
      primaryName: clean(picked?.name),
      partnerId: bPicked?.name || '',
      partnerName: clean(bPicked?.name)
    };
  }

  async function loadManifest() {
    const base = cfg().audioBaseUrl;
    if (!base || manifest) return manifest;
    try {
      const res = await fetch(`${base.replace(/\/$/, '')}/manifest.json`);
      if (res.ok) manifest = await res.json();
    } catch {}
    return manifest;
  }

  function pickVoice(langTag, idx, deviceVoiceName) {
    const ranked = getDeviceVoices(langTag);
    if (!ranked.length) return null;
    if (deviceVoiceName && !idx) {
      const custom = ranked.find((v) => v.name === deviceVoiceName);
      if (custom) return custom;
    }
    const exact = ranked.filter((v) => v.lang && v.lang.toLowerCase() === String(langTag).toLowerCase());
    const pool = exact.length ? exact : ranked;
    return pool[(idx || 0) % pool.length];
  }

  function cancel() {
    playToken++;
    if (pendingAbort) {
      try { pendingAbort.abort(); } catch {}
      pendingAbort = null;
    }
    try {
      if (currentAudio) {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio = null;
      }
    } catch {}
    try {
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    } catch {}
  }

  function setBlobCache(key, url) {
    if (blobCache.has(key)) {
      blobCache.delete(key);
    } else if (blobCache.size >= MAX_BLOB_CACHE) {
      const oldestKey = blobCache.keys().next().value;
      const oldestUrl = blobCache.get(oldestKey);
      blobCache.delete(oldestKey);
      try { URL.revokeObjectURL(oldestUrl); } catch {}
    }
    blobCache.set(key, url);
  }

  function playAudioSrc(src, rate, slow, myToken, onEnd, onFallback) {
    if (myToken !== playToken) return;
    const a = new Audio(src);
    a.preservesPitch = true;
    a.mozPreservesPitch = true;
    a.webkitPreservesPitch = true;
    a.playbackRate = slow ? 0.72 : Math.min(1.25, Math.max(0.65, rate));
    currentAudio = a;
    a.onended = () => {
      if (currentAudio === a) currentAudio = null;
      if (myToken === playToken && onEnd) onEnd();
    };
    a.onerror = () => {
      if (currentAudio === a) currentAudio = null;
      if (myToken === playToken) onFallback();
    };
    a.play().catch(() => {
      if (currentAudio === a) currentAudio = null;
      if (myToken === playToken) onFallback();
    });
  }

  async function speakNeural(rawText, cleanText, langTag, rate, o, myToken, cb) {
    const fallback = () => speakTTS(rawText, langTag, rate, o.pitch, o.voiceIdx, o.deviceVoiceName, cb);
    const voiceId = o.voiceId || resolveNeuralVoice(langTag, o.preferredVoiceId, o.speaker);
    const cacheKey = `${voiceId}|${cleanText}`;

    if (blobCache.has(cacheKey)) {
      const cachedUrl = blobCache.get(cacheKey);
      setBlobCache(cacheKey, cachedUrl);
      playAudioSrc(cachedUrl, rate, o.slow, myToken, cb, fallback);
      return;
    }

    const endpoint = String(cfg().ttsEndpoint || '/api/tts').replace(/\/$/, '');
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    pendingAbort = ctrl;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 5500) : null;

    try {
      const url = `${endpoint}?v=${encodeURIComponent(voiceId)}&t=${encodeURIComponent(cleanText)}`;
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      const ctype = (res.headers.get('content-type') || '').toLowerCase();
      if (!ctype.includes('audio')) throw new Error('NOT_AUDIO');
      const blob = await res.blob();
      if (!blob || !blob.size) throw new Error('EMPTY_BLOB');
      if (myToken !== playToken) return;
      neuralFails = 0;
      neuralPausedUntil = 0;
      const objUrl = URL.createObjectURL(blob);
      setBlobCache(cacheKey, objUrl);
      playAudioSrc(objUrl, rate, o.slow, myToken, cb, fallback);
    } catch {
      neuralFails++;
      if (neuralFails >= 3) neuralPausedUntil = Date.now() + 60000;
      if (myToken === playToken) fallback();
    } finally {
      if (timer) clearTimeout(timer);
      if (pendingAbort === ctrl) pendingAbort = null;
    }
  }

  function speak(text, opts) {
    const o = opts || {};
    const langTag = o.langTag || 'en-US';
    const langKey = o.langKey || langTag.slice(0, 2);
    const rate = o.slow ? 0.58 : (o.rate || 0.9);
    const cb = o.onend;
    const rawText = String(text || '');
    const cleanText = rawText.replace(/[\x00-\x1F\x7F<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 320);

    cancel();
    const myToken = playToken;

    const base = cfg().audioBaseUrl;
    const mKey = `${langKey}|${rawText.trim()}`;
    if (base && manifest && manifest[mKey] && typeof Audio !== 'undefined') {
      try {
        playAudioSrc(
          `${base.replace(/\/$/, '')}/${manifest[mKey]}`,
          rate,
          o.slow,
          myToken,
          cb,
          () => speakTTS(rawText, langTag, rate, o.pitch, o.voiceIdx, o.deviceVoiceName, cb)
        );
        return;
      } catch {}
    }

    const canNeural =
      o.ttsMode !== 'device' &&
      Boolean(cfg().ttsEndpoint) &&
      typeof location !== 'undefined' &&
      location.protocol.startsWith('http') &&
      typeof Audio !== 'undefined' &&
      typeof fetch !== 'undefined' &&
      Date.now() >= neuralPausedUntil &&
      cleanText.length > 0;

    if (canNeural) {
      speakNeural(rawText, cleanText, langTag, rate, o, myToken, cb);
      return;
    }

    speakTTS(rawText, langTag, rate, o.pitch, o.voiceIdx, o.deviceVoiceName, cb);
  }

  function speakTTS(text, langTag, rate, pitch, voiceIdx, deviceVoiceName, cb) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
        if (cb) cb();
        return;
      }
      const u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = langTag;
      const v = pickVoice(langTag, voiceIdx || 0, deviceVoiceName);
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
    const isB = speaker === 'B';
    const langTag = o.langTag || 'en-US';
    return speak(text, {
      ...o,
      speaker: isB ? 'B' : 'A',
      voiceId: resolveNeuralVoice(langTag, o.voiceId || o.preferredVoiceId, isB ? 'B' : 'A'),
      voiceIdx: isB ? 1 : 0,
      pitch: isB ? 0.86 : 1.1
    });
  }

  loadManifest();

  window.DILO_AUDIO = {
    NEURAL_VOICES,
    loadManifest,
    getNeuralVoices,
    resolveNeuralVoice,
    getDeviceVoices,
    getSelectedVoiceInfo,
    onVoicesChanged,
    speak,
    speakAs,
    cancel
  };
})();
