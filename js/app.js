(function () {
  const DATA = window.DILO_DATA || {};
  const STORE = window.DILO_STORE;
  const AUDIO = window.DILO_AUDIO;
  const ART = window.DILO_ART;
  const PRON = window.DILO_PRON;
  const PROG = window.DILO_PROG;
  const LEAGUES = window.DILO_LEAGUES;
  const ANALYTICS = window.DILO_ANALYTICS;
  const REM = window.DILO_REMINDERS;

  const $ = (s) => document.querySelector(s);
  const app = $('#app');
  const LVU = { 'Pre-A1': 'A1', A1: 'A1', A2: 'A2', B1: 'B1', B2: 'B2' };
  const ANCHORS = ['☕ Con el café', '🚌 En el camino', '🍽️ Después de comer', '🌙 Antes de dormir'];
  const AVATARS = ['🦜', '🦊', '🦉', '🦁', '🐬', '🚀', '⚡', '🎯'];
  const MOTIV = [
    'Equivocarte al hablar es la señal más rápida de que estás aprendiendo.',
    '15 minutos todos los días vencen a 3 horas solo los domingos.',
    'No busques perfección: busca que te entiendan hoy y mejora mañana.',
    'Si entiendes el 70 % de una historia por contexto, estás en tu nivel ideal (i+1).',
    'Tu español no es un obstáculo: es un atajo con cientos de palabras ya conocidas.'
  ];
  const EN_TQ = [
    ['A1', 'My name ___ Ana.', ['is', 'am', 'are']],
    ['A1', 'I ___ a coffee, please.', ['want', 'wants', 'am want']],
    ['A1', 'They ___ from Mexico.', ['are', 'is', 'am']],
    ['A2', 'She ___ to work by bus every day.', ['goes', 'go', 'going']],
    ['A2', 'Yesterday I ___ a movie.', ['watched', 'watch', 'watching']],
    ['A2', 'There ___ two chairs in the room.', ['are', 'is', 'be']],
    ['B1', 'If it rains tomorrow, we ___ at home.', ['will stay', 'stay', 'stayed']],
    ['B1', 'I have lived here ___ 2019.', ['since', 'for', 'from']],
    ['B1', 'He asked me where ___.', ['I was going', 'was I going', 'did I go']],
    ['B2', 'I wish I ___ more time to study.', ['had', 'have', 'would have']],
    ['B2', 'By the time we arrived, the movie ___.', ['had already started', 'already started', 'has already started']],
    ['B2', 'She suggested ___ the meeting.', ['postponing', 'to postpone', 'postpone']]
  ];
  const LVM = {
    'Pre-A1': 'Empiezas desde cero: arrancamos por la Unidad 1 e Historias A1.',
    A1: 'Ya manejas lo básico. Refuerza la Unidad 1–2 e historias A1.',
    A2: 'Te defiendes en situaciones cotidianas. Desbloqueamos hasta A2 para ti.',
    B1: 'Ya puedes comunicarte con soltura. Desbloqueamos unidades e historias hasta B1.',
    B2: 'Nivel avanzado detectado. Todo el camino hasta B2 está desbloqueado.'
  };

  let S = STORE.load();
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const day = (o = 0) => new Date(Date.now() - o * 864e5).toLocaleDateString('sv');
  const isoWeek = (dStr = day()) => {
    const d = new Date(dStr + 'T12:00:00Z');
    const n = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - n + 3);
    const f = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
    return d.getUTCFullYear() + '-W' + String(1 + Math.round(((d - f) / 864e5 - 3 + (f.getUTCDay() + 6) % 7) / 7)).padStart(2, '0');
  };
  const sh = (a) => [...a].sort(() => Math.random() - 0.5);

  const CONTRACTIONS = [
    [/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'], [/\bthey're\b/g, 'they are'],
    [/\bhe's\b/g, 'he is'], [/\bshe's\b/g, 'she is'], [/\bit's\b/g, 'it is'], [/\bthat's\b/g, 'that is'],
    [/\bwhat's\b/g, 'what is'], [/\bthere's\b/g, 'there is'], [/\blet's\b/g, 'let us'], [/\bdon't\b/g, 'do not'],
    [/\bdoesn't\b/g, 'does not'], [/\bdidn't\b/g, 'did not'], [/\bcan't\b/g, 'cannot'], [/\bwon't\b/g, 'will not'],
    [/\bisn't\b/g, 'is not'], [/\baren't\b/g, 'are not'], [/\bi'll\b/g, 'i will'], [/\bi've\b/g, 'i have'], [/\bi'd\b/g, 'i would']
  ];
  const norm = (s) => {
    let t = String(s || '').toLowerCase().replace(/[’‘]/g, "'");
    for (const [rx, rp] of CONTRACTIONS) t = t.replace(rx, rp);
    return t.replace(/[.,!?¿¡“”"']/g, '').replace(/\s+/g, ' ').trim();
  };

  let secAcc = 0, sessT0 = 0, activeRec = null, activeStream = null, activeSR = null, stopMeterFn = null;
  const timers = new Set(), intervals = new Set();
  const setTO = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const setIV = (fn, ms) => { const id = setInterval(fn, ms); intervals.add(id); return id; };

  function applyTheme() {
    const resolved = (S.theme === 'dark' || S.theme === 'light')
      ? S.theme
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = resolved;
  }
  applyTheme();

  function syncDayState() {
    const t = day();
    if (S.day !== t) { S.day = t; S.dxp = 0; S.dmin = 0; }
    if (!S.hab || S.hab.d !== t) S.hab = { d: t, i: 0, v: 0, o: 0 };
  }
  syncDayState();

  function stopMedia() {
    try { if (stopMeterFn) stopMeterFn(); } catch {}
    stopMeterFn = null;
    try { if (activeRec && activeRec.state !== 'inactive') activeRec.stop(); } catch {}
    try { if (activeStream) activeStream.getTracks().forEach((t) => t.stop()); } catch {}
    try { if (activeSR) activeSR.abort(); } catch {}
    activeRec = null; activeStream = null; activeSR = null;
  }
  function flushSessionTime(minAdd = 0) {
    if (sessT0) { secAcc += (Date.now() - sessT0) / 1000; sessT0 = 0; }
    const whole = Math.floor(secAcc / 60);
    if (whole > 0) { syncDayState(); S.dmin = (S.dmin || 0) + whole; secAcc -= whole * 60; STORE.save(S); }
    else if (minAdd > 0 && secAcc >= 15) { syncDayState(); S.dmin = (S.dmin || 0) + minAdd; secAcc = 0; STORE.save(S); }
  }
  function startSessionTimer() { sessT0 = Date.now(); }
  function cleanup() {
    closeVoiceModal();
    flushSessionTime(0);
    timers.forEach(clearTimeout); timers.clear();
    intervals.forEach(clearInterval); intervals.clear();
    AUDIO.cancel();
    if (window.DILO_SOUNDSCAPE) window.DILO_SOUNDSCAPE.stop();
    stopMedia();
    app.onclick = null;
  }

  const L = () => DATA[S.lang] || DATA.en;
  const langTag = () => (S.lang === 'en' ? (S.accent || 'en-US') : L().tts);
  const voiceOpts = () => ({
    langTag: langTag(),
    langKey: S.lang,
    ttsMode: S.ttsMode || 'neural',
    voiceId: (S.voiceMap && S.voiceMap[langTag()]) || '',
    deviceVoiceName: (S.deviceVoiceMap && S.deviceVoiceMap[langTag()]) || ''
  });
  const speak = (t, slow, rateOverride, cb) => AUDIO.speak(t, { ...voiceOpts(), slow, rate: rateOverride || S.rate || 0.9, onend: cb });
  const speakAs = (t, w, cb, rateOverride) => AUDIO.speakAs(t, w, { ...voiceOpts(), rate: rateOverride || S.rate || 0.9, onend: cb });
  const ALL = () => L().units.flatMap((u) => u.ls.flatMap((l) => l.w)).concat((L().stories || []).flatMap((s) => s.k || [])).filter((w, i, a) => a.findIndex((x) => x[0] === w[0]) === i);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  const due = () => ALL().filter((w) => S.srs[w[0]] && S.srs[w[0]].d <= Date.now());
  const rec = (w, good, t) => {
    const r = S.srs[w[0]] || { b: 0 };
    r.b = good ? Math.min(r.b + 1, 4) : 0;
    r.d = Date.now() + (good ? [0, 1, 3, 7, 15][r.b] : 0) * 864e5;
    if (t) {
      r.h = (r.h || []).concat(t).slice(-4);
      if (!good) { r.n = (r.n || 0) + 1; r.x = r.x || {}; r.x[t] = (r.x[t] || 0) + 1; }
    }
    S.srs[w[0]] = r;
  };
  const fmt = (w, i, rv) => {
    const F = ['mc', 'arr', 'lis', 'fill'];
    if (!rv) return F[i % 4];
    const r = S.srs[w[0]] || {}, x = r.x || {};
    let c = F.filter((f) => !(r.h || []).slice(-2).includes(f));
    if (!c.length) c = [...F];
    return c.sort((a, b) => (x[b] || 0) - (x[a] || 0))[0];
  };

  let curTab = 'hoy', editHabit = false, inputMode = 'stories', inputFilter = 'all', inputOther = false;
  let speakMode = 'shadow', shadowPackId = '', shadowIdx = 0, shadowRecUrl = null;
  let vlogFilter = 'all', vlogPromptId = '', vlogUrl = null;
  let sceneMode = 'guided', bridgeCat = 'games', bridgeGame = 'detective', bridgeSec = 'cog', worldSec = 'map', realSec = 'challenges', commMode = 'leagues', showSaveModal = false, pathNotice = '';

  const getCtx = () => ({
    get S() { return S; },
    L, ALL, langTag, esc, day, isoWeek, sh, speak,
    AUDIO, ART, PRON, PROG, LEAGUES, STORE,
    awardProgress, recordPronScore, renderPronResult, renderTab,
    setTO, setIV, stopMedia,
    setActiveSR: (r) => { activeSR = r; },
    setActiveRec: (r) => { activeRec = r; },
    setActiveStream: (s) => { activeStream = s; }
  });

  function streakDisplay() {
    const t = day(), y = day(1), d2 = day(2), wk = isoWeek(t);
    if (S.last === t || S.last === y || S.restWeek === wk) return { n: S.streak, canRescue: false };
    if (S.last === d2 && S.streak > 0 && S.rescue !== wk) return { n: S.streak, canRescue: true };
    return { n: 0, canRescue: false };
  }

  function recordPronScore(score) {
    if (typeof score !== 'number' || Number.isNaN(score)) return;
    S.pronHistory = (S.pronHistory || []).concat([Math.max(0, Math.min(100, Math.round(score)))]).slice(-30);
    S.spokenCount = (S.spokenCount || 0) + 1;
    STORE.save(S);
    LEAGUES.syncProfile(S, L());
  }

  function renderPronResult(target, transcripts, boxEl, langKey) {
    if (!boxEl) return null;
    const res = PRON.evaluate(target, transcripts, langKey || S.lang);
    const pillCls = res.score >= 80 ? 'hi' : res.score >= 60 ? 'mid' : 'lo';
    boxEl.innerHTML = `<div class="pron-card">
      <div class="pron-head"><b>🎙️ Diagnóstico de pronunciación</b><span class="score-pill ${pillCls}">${res.score}% · ${esc(res.grade)}</span></div>
      ${res.bestTranscript ? `<small style="color:var(--mut)">Lo que sonó: “${esc(res.bestTranscript)}”</small>` : ''}
      <div class="pwords">${res.words.map((w) => `<button type="button" class="pw ${w.status}" data-pw="${esc(w.target)}" title="Toca para escuchar despacio">${esc(w.target)}${w.status === 'close' && w.spoken ? `<small>sonó “${esc(w.spoken)}”</small>` : w.status === 'miss' ? '<small>faltó / poco claro</small>' : ''}</button>`).join('')}</div>
      <small style="color:var(--mut)">Toca cualquier palabra en amarillo o rojo para escucharla despacio.</small>
      ${res.tips.map((t) => `<div class="ptip"><b>💡 ${esc(t.title)}</b><span>${esc(t.fix)}</span></div>`).join('')}
    </div>`;
    boxEl.querySelectorAll('[data-pw]').forEach((b) => {
      b.onclick = () => speak(b.dataset.pw, true);
    });
    ART.hydrateIcons();
    return res;
  }

  function awardProgress(xpGain, habKey) {
    syncDayState();
    const t = day(), y = day(1), d2 = day(2), wk = isoWeek(t);
    let rescued = false;
    if (S.last !== t) {
      if (S.last === y) S.streak = (S.streak || 0) + 1;
      else if (S.last === d2 && S.streak > 0 && S.rescue !== wk) { S.streak += 1; S.rescue = wk; rescued = true; }
      else S.streak = 1;
      S.last = t;
    }
    S.dxp = (S.dxp || 0) + xpGain; S.xp = (S.xp || 0) + xpGain;
    if (habKey) S.hab[habKey] = 1;
    flushSessionTime(1);
    STORE.save(S);
    if (!S.savedHintSeen && STORE.getCloudMode() === 'local') {
      S.savedHintSeen = true;
      STORE.save(S);
      showSaveModal = true;
    }
    return rescued;
  }

  const adHtml = () => S.pro ? '' : '<div class="ad">Espacio para anuncio (nunca dentro de ejercicios) · <button class="lnk" id="goProAd" style="padding:0">Quitar con Dilo Pro</button></div>';

  function headerHtml() {
    const sd = streakDisplay();
    const sk = LEAGUES.computeSkill(S, L());
    const isDark = document.documentElement.dataset.theme === 'dark';
    return `<div class="hd">
      <div class="logo">dilo<span class="logo-dot"></span></div>
      <div class="st">
        ${S.zenMode ? `<span class="badge">🌿 Zen</span>` : `<span class="stat-pill streak" title="${sd.canRescue ? 'Escudo listo: practica hoy para salvar tu racha' : 'Racha actual'}">${ART.icon('flame', 16)} ${sd.n}${sd.canRescue ? '🛡️' : ''}</span>
        <button class="stat-pill lgbtn js-ligas" id="goLigas" title="Liga ${esc(sk.tier.name)} (${sk.score} pts)">${ART.leagueBadge(sk.tier.id, 22)}<span>${esc(sk.tier.name)}</span></button>`}
        <button class="iconbtn js-thm" id="thm" aria-label="Cambiar tema">${ART.icon(isDark ? 'sun' : 'moon', 17)}</button>
        <button class="iconbtn js-acc" id="acc" aria-label="Mi cuenta">${ART.icon('user', 17)}</button>
      </div>
    </div>`;
  }

  function navHtml() {
    const tabs = [
      ['hoy', ART.icon('map', 19), 'Aprender'],
      ['input', ART.icon('headphones', 19), 'Oído'],
      ['hablar', ART.icon('mic', 19), 'Hablar'],
      ['puente', ART.icon('sparkles', 19), 'Juegos'],
      ['ligas', ART.icon('trophy', 19), 'Comunidad']
    ];
    return `<nav class="bnav" aria-label="Navegación principal"><div class="bnav-in">${tabs.map(([id, ic, lb]) => `<button class="ntab ${curTab === id ? 'on' : ''}" data-tab="${id}">${ic}<span>${lb}</span></button>`).join('')}</div></nav>`;
  }

  function sidebarHtml() {
    const tabs = [
      ['hoy', ART.icon('map', 19), 'Aprender'],
      ['input', ART.icon('headphones', 19), 'Oído y Escucha'],
      ['hablar', ART.icon('mic', 19), 'Hablar y Fluidez'],
      ['puente', ART.icon('sparkles', 19), 'Juegos y Mundo'],
      ['ligas', ART.icon('trophy', 19), 'Comunidad y Club']
    ];
    const isDark = document.documentElement.dataset.theme === 'dark';
    const langObj = L();
    return `<aside class="side-nav" aria-label="Navegación lateral">
      <div class="side-brand">
        ${ART.mascot('happy', 38)}
        <div>
          <div class="logo" style="font-size:1.45rem;line-height:1">dilo<span class="logo-dot"></span></div>
          <small style="color:var(--mut);font-weight:700">${langObj.flag} ${esc(langObj.n)}</small>
        </div>
      </div>
      ${tabs.map(([id, ic, lb]) => `<button class="snav-btn ${curTab === id ? 'on' : ''}" data-tab="${id}">${ic}<span>${lb}</span></button>`).join('')}
      <div class="side-foot">
        <button class="btn sec sm js-acc" style="width:100%;justify-content:flex-start">${ART.icon('user', 17)}<span>Mi cuenta</span></button>
        <div class="side-actions">
          <button class="chip js-thm" style="flex:1;justify-content:center">${ART.icon(isDark ? 'sun' : 'moon', 15)}<span>${isDark ? 'Claro' : 'Oscuro'}</span></button>
          <button class="chip js-voice" style="flex:1;justify-content:center">${ART.icon('volume', 15)}<span>Voz</span></button>
        </div>
      </div>
    </aside>`;
  }

  function railHtml() {
    const gMin = S.goalMin || 15, dmin = S.dmin || 0, pct = Math.min(100, Math.round(dmin / gMin * 100));
    const sd = streakDisplay();
    const sk = LEAGUES.computeSkill(S, L());
    const vi = AUDIO.getSelectedVoiceInfo(langTag(), S);
    return `<aside class="status-rail" aria-label="Estado diario">
      <div class="rail-card">
        <div class="row">
          <div>
            <small style="color:var(--mut);font-weight:800;text-transform:uppercase;letter-spacing:.05em">Meta diaria</small>
            <div style="font-size:1.15rem;font-weight:800;margin-top:2px">${dmin}/${gMin} min</div>
            <small style="color:var(--mut)">${S.dxp || 0} XP hoy · 🔥 ${sd.n} ${sd.n === 1 ? 'día' : 'días'}</small>
          </div>
          <div class="radial-progress text-primary" role="progressbar" aria-valuenow="${pct}" style="--value:${pct};--size:4.4rem;--thickness:6px">${pct}%</div>
        </div>
      </div>
      ${S.zenMode ? `<div class="rail-card">
        <div class="row"><b>🌿 Modo Zen activo</b><span class="badge">Sin presión</span></div>
        <small style="color:var(--mut)">Rankings y contadores pausados para estudiar en calma.</small>
        <button class="btn sec sm js-ligas" style="width:100%">Ajustes de bienestar</button>
      </div>` : `<div class="rail-card">
        <div class="row">
          <div style="display:flex;align-items:center;gap:10px">
            ${ART.leagueBadge(sk.tier.id, 44)}
            <div>
              <div style="font-weight:800">Liga ${esc(sk.tier.name)}</div>
              <small style="color:var(--mut)">${sk.score} pts habilidad</small>
            </div>
          </div>
        </div>
        <progress class="progress progress-primary w-full dilo-prog" value="${sk.pctToNext}" max="100"></progress>
        <small style="color:var(--mut)">${sk.nextTier ? `Te faltan ${sk.pointsNeeded} pts para ${esc(sk.nextTier.name)}` : '👑 Liga máxima'}</small>
        <button class="btn sec sm js-ligas" style="width:100%">Ver clasificación</button>
      </div>`}
      <div class="rail-card">
        <div class="row"><b>🎙️ Narrador</b><span class="badge">${vi.isNeural ? 'Neural HD' : 'Local'}</span></div>
        <small style="color:var(--mut)">Voz activa: <b>${esc(vi.primaryName)}</b> (${esc(langTag())})</small>
        <button class="btn sec sm js-voice" style="width:100%">Cambiar voz</button>
      </div>
    </aside>`;
  }

  function modalHtml() {
    if (!showSaveModal) return '';
    const sbOn = STORE.hasSupabase();
    return `<div class="modal-bg" id="mbg"><div class="dilo-modal animate__animated animate__zoomIn animate__faster" role="dialog" aria-modal="true">
      <div class="row"><b>🎉 ¡Gran primera práctica!</b><button class="x" id="mclose" aria-label="Cerrar">✕</button></div>
      <p style="margin:0;font-size:.94rem">${sbOn ? 'Crea una cuenta gratis con correo para guardar tu liga, estrellas y racha en cualquier dispositivo.' : 'Tu progreso ya está guardado en este dispositivo. Si quieres pasarlo a otro celular o instalar Dilo como app, ve a Mi cuenta.'}</p>
      <button class="btn" id="mgoacc">${sbOn ? 'Guardar mi progreso ahora' : 'Ver código / Instalar app'}</button>
      <button class="lnk" id="mskip">Seguir practicando sin cuenta</button>
    </div></div>`;
  }

  function renderPage(mainHtml, { focus = false } = {}) {
    document.body.classList.toggle('focus-mode', Boolean(focus));
    if (focus) {
      app.innerHTML = `<div class="focus-wrap animate__animated animate__fadeIn animate__faster">${mainHtml}</div>`;
    } else {
      app.innerHTML = `<div class="app-shell">
        ${sidebarHtml()}
        <div class="app-main">${headerHtml()}${mainHtml}${adHtml()}</div>
        ${railHtml()}
      </div>${navHtml()}${modalHtml()}`;
    }
    bindChrome();
    ART.hydrateIcons();
  }

  function bindChrome() {
    document.querySelectorAll('.js-thm').forEach((b) => b.onclick = () => {
      const cur = document.documentElement.dataset.theme || 'light';
      S.theme = cur === 'dark' ? 'light' : 'dark'; applyTheme(); STORE.save(S); renderTab();
    });
    document.querySelectorAll('.js-ligas').forEach((b) => b.onclick = () => { curTab = 'ligas'; renderTab(); });
    document.querySelectorAll('.js-acc').forEach((b) => b.onclick = account);
    document.querySelectorAll('.js-voice').forEach((b) => b.onclick = openVoiceModal);
    const gpa = $('#goProAd'); if (gpa) gpa.onclick = account;
    document.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { curTab = b.dataset.tab; renderTab(); });
    if (showSaveModal) {
      const close = () => { showSaveModal = false; renderTab(); };
      if ($('#mclose')) $('#mclose').onclick = close;
      if ($('#mskip')) $('#mskip').onclick = close;
      if ($('#mgoacc')) $('#mgoacc').onclick = () => { showSaveModal = false; account(); };
    }
  }

  let unsubVoiceModal = null;
  function closeVoiceModal() {
    if (unsubVoiceModal) { unsubVoiceModal(); unsubVoiceModal = null; }
    const m = $('#vmodal');
    if (m) m.remove();
  }

  function refreshVoiceLabels() {
    const tag = langTag(), vi = AUDIO.getSelectedVoiceInfo(tag, S);
    const chip = $('#openVoice');
    if (chip && curTab === 'hoy') chip.textContent = `🎙️ Voz: ${vi.primaryName}${vi.isNeural ? ' · HD' : ''}`;
    const info = $('#accVoiceInfo');
    if (info) info.innerHTML = `${vi.isNeural ? '✨ Neural HD (gratis)' : '📱 Voz del dispositivo'} · Principal: <b>${esc(vi.primaryName)}</b> · Diálogos: <b>${esc(vi.primaryName)} + ${esc(vi.partnerName)}</b>`;
  }

  function openVoiceModal() {
    closeVoiceModal();
    const wrap = document.createElement('div');
    wrap.className = 'modal-bg';
    wrap.id = 'vmodal';
    document.body.appendChild(wrap);

    const drawModal = () => {
      const tag = langTag(), mode = S.ttsMode === 'device' ? 'device' : 'neural';
      const neuralList = AUDIO.getNeuralVoices(tag);
      const devList = AUDIO.getDeviceVoices(tag);
      const vi = AUDIO.getSelectedVoiceInfo(tag, S);
      const curDev = (S.deviceVoiceMap && S.deviceVoiceMap[tag]) || '';
      const rate = S.rate || 0.9;
      const isFile = typeof location !== 'undefined' && location.protocol === 'file:';

      wrap.innerHTML = `<div class="dilo-modal animate__animated animate__zoomIn animate__faster" role="dialog" aria-modal="true" aria-label="Elegir voz del narrador">
        <div class="row"><b>🎙️ Voz del narrador (${esc(tag)})</b><button class="x" id="vmClose" aria-label="Cerrar">✕</button></div>
        <div class="seg" style="margin:2px 0">
          <button class="btn sm ${mode === 'neural' ? '' : 'sec'}" id="vmNeural">✨ Neural HD (gratis)</button>
          <button class="btn sm ${mode === 'device' ? '' : 'sec'}" id="vmDevice">📱 Del dispositivo</button>
        </div>
        ${mode === 'neural'
          ? `<div class="vgrid">${neuralList.map((v) => `<div class="vcard ${vi.primaryId === v.id ? 'on' : ''}" data-vid="${esc(v.id)}" role="button" tabindex="0">
              <div class="vtop"><b>${v.gender === 'F' ? '👩' : '👨'} ${esc(v.name)}</b><span class="vplay">▶ Probar</span></div>
              <small>${esc(v.style)}</small>
            </div>`).join('')}</div>
            <div class="tip" style="margin:2px 0">🎭 En historias y diálogos alternamos <b>${esc(vi.primaryName)}</b> y <b>${esc(vi.partnerName)}</b> automáticamente.${isFile ? ' (En archivo local usa tu dispositivo; en web usa Neural HD).' : ''}</div>`
          : `<div>
              <small style="display:block;margin-bottom:6px;color:var(--mut)">Funciona sin internet usando las voces instaladas en tu teléfono o PC:</small>
              <select class="in" id="devVoiceSel" aria-label="Voz del dispositivo">
                <option value="" ${!curDev ? 'selected' : ''}>Automática (mejor disponible)</option>
                ${devList.map((v) => `<option value="${esc(v.name)}" ${curDev === v.name ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}
              </select>
              <button class="btn alt" id="devVoiceTest" style="margin:0">🔊 Probar voz</button>
              ${!devList.length ? '<small style="color:var(--mut)">Tu navegador aún está cargando las voces o no tiene voces para este idioma.</small>' : ''}
            </div>`}
        <div>
          <small style="display:block;font-weight:800;margin-bottom:4px">Velocidad predeterminada:</small>
          <div class="pillrow">${[0.75, 0.9, 1.0, 1.1].map((r) => `<button class="chip ${rate === r ? 'on' : ''}" data-vmr="${r}">${r}x</button>`).join('')}</div>
        </div>
      </div>`;

      $('#vmClose').onclick = closeVoiceModal;
      $('#vmNeural').onclick = () => { S.ttsMode = 'neural'; STORE.save(S); refreshVoiceLabels(); drawModal(); };
      $('#vmDevice').onclick = () => { S.ttsMode = 'device'; STORE.save(S); refreshVoiceLabels(); drawModal(); };

      wrap.querySelectorAll('[data-vid]').forEach((card) => {
        const pick = () => {
          const vid = card.dataset.vid;
          const vObj = neuralList.find((x) => x.id === vid) || neuralList[0];
          S.ttsMode = 'neural';
          S.voiceMap = { ...(S.voiceMap || {}), [tag]: vid };
          STORE.save(S);
          refreshVoiceLabels();
          drawModal();
          AUDIO.speak(vObj.sample, { ...voiceOpts(), voiceId: vid, rate: S.rate || 0.9 });
        };
        card.onclick = pick;
        card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
      });

      const dSel = $('#devVoiceSel');
      if (dSel) dSel.onchange = (e) => {
        S.deviceVoiceMap = { ...(S.deviceVoiceMap || {}), [tag]: e.target.value };
        STORE.save(S);
        refreshVoiceLabels();
      };
      const dTest = $('#devVoiceTest');
      if (dTest) dTest.onclick = () => {
        const sample = (neuralList[0] && neuralList[0].sample) || 'Hello! Welcome to Dilo.';
        speak(sample, false, S.rate || 0.9);
      };

      wrap.querySelectorAll('[data-vmr]').forEach((b) => b.onclick = () => {
        S.rate = +b.dataset.vmr;
        STORE.save(S);
        drawModal();
      });
      ART.hydrateIcons();
    };

    wrap.onclick = (e) => { if (e.target === wrap) closeVoiceModal(); };
    unsubVoiceModal = AUDIO.onVoicesChanged(drawModal);
    drawModal();
  }

  function renderOnboarding() {
    cleanup();
    let step = 1, startChoice = 'zero';
    const draw = () => {
      renderPage(`<div class="onb-wrap">
        <div class="onb-head">
          ${ART.mascot(step === 3 ? 'celebrate' : 'happy', 84)}
          <div class="logo" style="font-size:2rem;justify-content:center">dilo<span class="logo-dot"></span></div>
          <small style="color:var(--mut)">Paso ${step} de 3 · Método políglota paso a paso</small>
        </div>
        <div class="card">
          ${step === 1 ? `
            <b style="font-size:1.12rem">¿Qué idioma quieres dominar primero?</b>
            ${['en', 'pt', 'fr'].filter((k) => DATA[k]).map((k) => `<button class="onb-opt ${S.lang === k ? 'on' : ''}" data-ol="${k}"><span style="font-size:1.5rem">${DATA[k].flag}</span><span><b>${esc(DATA[k].n)}</b><small style="display:block;color:var(--mut)">${k === 'en' ? 'A1 a B2 · Trabajo y cultura' : 'A1 a A2 · Rutina y viajes'}</small></span></button>`).join('')}
            <button class="btn" id="onbNext">Continuar</button>` : ''}
          ${step === 2 ? `
            <b style="font-size:1.12rem">¿Cuál es tu punto de partida en ${esc(L().n)}?</b>
            <button class="onb-opt ${startChoice === 'zero' ? 'on' : ''}" data-os="zero"><span style="font-size:1.45rem">🌱</span><span><b>Empiezo desde cero (Nivel A1)</b><small style="display:block;color:var(--mut)">Avanzas paso a paso desde la Lección 1 sin abrumarte.</small></span></button>
            <button class="onb-opt ${startChoice === 'test' ? 'on' : ''}" data-os="test"><span style="font-size:1.45rem">🎯</span><span><b>Ya sé algo · Hacer prueba rápida</b><small style="display:block;color:var(--mut)">Desbloquea de una vez hasta tu nivel real (A2, B1 o B2).</small></span></button>
            <div class="seg"><button class="btn sec" id="onbBack">Atrás</button><button class="btn" id="onbNext">Continuar</button></div>` : ''}
          ${step === 3 ? `
            <b style="font-size:1.12rem">¿Cuánto tiempo diario puedes dedicar?</b>
            ${[[5, '☕ 5 min/día', 'Micro-hábito suave'], [15, '🔥 15 min/día', 'Recomendado para avanzar sólido'], [30, '🚀 30 min/día', 'Progreso acelerado']].map(([m, t, sub]) => `<button class="onb-opt ${(S.goalMin || 15) === m ? 'on' : ''}" data-og="${m}"><span style="font-size:1.2rem;font-weight:800">${t}</span><small style="color:var(--mut);margin-left:auto">${sub}</small></button>`).join('')}
            <div class="seg"><button class="btn sec" id="onbBack">Atrás</button><button class="btn ok" id="onbGo">${startChoice === 'test' ? 'Hacer prueba rápida' : 'Empezar Lección 1'}</button></div>` : ''}
        </div>
        <button class="lnk" id="onbSkip" style="align-self:center">Saltar introducción</button>
      </div>`, { focus: true });

      app.querySelectorAll('[data-ol]').forEach((b) => b.onclick = () => { S.lang = b.dataset.ol; STORE.save(S); draw(); });
      app.querySelectorAll('[data-os]').forEach((b) => b.onclick = () => { startChoice = b.dataset.os; draw(); });
      app.querySelectorAll('[data-og]').forEach((b) => b.onclick = () => { S.goalMin = +b.dataset.og; STORE.save(S); draw(); });
      if ($('#onbBack')) $('#onbBack').onclick = () => { step = Math.max(1, step - 1); draw(); };
      if ($('#onbNext')) $('#onbNext').onclick = () => { step = Math.min(3, step + 1); draw(); };
      if ($('#onbSkip')) $('#onbSkip').onclick = () => { S.onboarded = true; STORE.save(S); renderTab(); };
      if ($('#onbGo')) $('#onbGo').onclick = () => {
        S.onboarded = true;
        STORE.save(S);
        if (startChoice === 'test') return test();
        const flow = PROG.getUnitFlow(S, S.lang, L());
        const firstL = flow[0]?.lessons?.[0];
        if (firstL) return run(firstL.w, firstL.id);
        renderTab();
      };
    };
    draw();
  }

  function renderTab() {
    cleanup();
    syncDayState();
    if (!S.onboarded) return renderOnboarding();
    if (curTab === 'hoy') home();
    else if (curTab === 'input') tabInput();
    else if (curTab === 'hablar') tabHablar();
    else if (curTab === 'ligas') tabLigas();
    else tabPuente();
  }

  function home() {
    curTab = 'hoy';
    const langObj = L();
    const flow = PROG.getUnitFlow(S, S.lang, langObj);
    const allFlowLessons = flow.flatMap((u) => u.lessons);
    const currentLesson = allFlowLessons.find((l) => l.isCurrent) || allFlowLessons.find((l) => l.unlocked && !l.done) || allFlowLessons[0];
    const unlockedCefr = PROG.getUnlockedCefr(S, S.lang, langObj);
    const pl = PROG.playerLevel(S);
    const ne = ALL().filter((w) => (S.srs[w[0]] || {}).n > 0 && S.srs[w[0]].b < 3).length;
    const dn = due().length, gMin = S.goalMin || 15, dmin = S.dmin || 0, pct = Math.min(100, Math.round(dmin / gMin * 100));
    const sd = streakDisplay(), motiv = MOTIV[(new Date().getDate()) % MOTIV.length];
    const R = S.lang === 'en' ? (S.route || 'w') : '*';
    const vi = AUDIO.getSelectedVoiceInfo(langTag(), S);

    renderPage(`<div class="langs">
      ${['en', 'pt', 'fr'].filter((k) => DATA[k]).map((k) => `<button class="chip ${S.lang === k ? 'on' : ''}" data-lang="${k}">${DATA[k].flag} ${esc(DATA[k].n)}</button>`).join('')}
      <button class="chip" disabled>🇮🇹 Italiano (pronto)</button>
    </div>
    <div class="pillrow">
      ${S.lang === 'en' && langObj.accents ? langObj.accents.map(([code, lbl]) => `<button class="chip ${(S.accent || 'en-US') === code ? 'on' : ''}" data-acc="${code}">${lbl}</button>`).join('') : ''}
      <button class="chip js-voice" id="openVoice">🎙️ Voz: ${esc(vi.primaryName)}${vi.isNeural ? ' · HD' : ''}</button>
      <span class="badge lv">Nivel ${esc(unlockedCefr)}</span>
    </div>

    <div class="hero-card">
      <div class="hero-top">
        <div class="hero-mascot">${ART.mascot(dn ? 'think' : 'happy', 62)}</div>
        <div style="flex:1;min-width:0">
          <div class="hero-kicker">Nivel ${pl.level} · Tu siguiente paso</div>
          <div class="hero-title">${dn ? `Repasa ${dn} ${dn === 1 ? 'frase' : 'frases'} clave` : esc(currentLesson ? currentLesson.t : 'Sigue practicando')}</div>
          <div class="hero-sub">${esc(S.anchor || '☕ Con el café')} · Hoy: ${dmin}/${gMin} min (${S.dxp || 0} XP)</div>
        </div>
        <div class="hero-ring-mob radial-progress text-primary" role="progressbar" aria-valuenow="${pct}" style="--value:${pct};--size:3.4rem;--thickness:5px">${pct}%</div>
      </div>
      <progress class="progress progress-primary w-full dilo-prog" value="${pct}" max="100"></progress>
      ${sd.canRescue ? '<div class="alert dilo-alert warn">🛡️ Escudo semanal listo: practica hoy para salvar tu racha.</div>' : ''}
      <button class="btn" id="heroGo">${ART.icon('play', 18)} ${dn ? `Repasar ahora (${Math.min(dn, 8)} frases)` : currentLesson ? `Empezar: ${esc(currentLesson.t)}` : 'Practicar'}</button>
      <div class="pillrow" style="justify-content:space-between">
        <button class="chip" id="edhab">${ART.icon('sliders', 14)} ${editHabit ? 'Cerrar rutina' : 'Rutina'}</button>
        <button class="chip" id="tst">${ART.icon('target', 14)} ${S.level ? 'Nivel: ' + esc(S.level) : 'Test nivel'}</button>
        ${ne ? `<button class="chip" id="nbk">${ART.icon('book', 14)} Errores (${ne})</button>` : `<button class="chip" id="goTalk">${ART.icon('mic', 14)} Pronunciación</button>`}
      </div>
      ${editHabit ? `<div style="padding-top:8px;border-top:1px solid var(--line)">
        <small style="display:block;margin-bottom:6px;font-weight:800">Meta diaria y ancla:</small>
        <div class="pillrow">${[5, 15, 30].map((m) => `<button class="chip ${gMin === m ? 'on' : ''}" data-gm="${m}">${m} min</button>`).join('')}</div>
        <div class="pillrow">${ANCHORS.map((a) => `<button class="chip ${(S.anchor || '☕ Con el café') === a ? 'on' : ''}" data-anc="${esc(a)}">${esc(a)}</button>`).join('')}</div>
        <div class="pillrow" style="margin-top:6px"><button class="chip" id="icsbtn">${ART.icon('calendar', 14)} Calendario (.ics)</button><button class="chip" id="notbtn">${ART.icon('bell', 14)} Aviso</button></div>
        <div class="tip" style="margin-top:6px">💬 ${esc(motiv)}</div>
      </div>` : ''}
    </div>

    ${S.lang === 'en' ? `<div class="routes"><button class="rt ${R === 'w' ? 'on' : ''}" data-r="w"><b>💼 Vida y trabajo</b><small>Viajes, oficina y B2</small></button><button class="rt ${R === 'c' ? 'on' : ''}" data-r="c"><b>🎧 Cultura y redes</b><small>Series, slang y charlas</small></button></div>` : ''}
    <div class="impact-strip" aria-label="Prácticas de mayor impacto">
      <button class="chip" data-quick="pairs">👂 Pares mínimos</button>
      <button class="chip" data-quick="detective">🕵️ Detective</button>
      <button class="chip" data-quick="swipe">🃏 Amigo/Falso</button>
      <button class="chip" data-quick="colloc">🧩 Colocaciones</button>
      <button class="chip" data-quick="challenges">🌍 Retos reales</button>
    </div>
    ${pathNotice ? `<div class="alert dilo-alert warn animate__animated animate__headShake" id="pathNotice">${esc(pathNotice)}</div>` : ''}

    ${flow.map((u) => `
      <section class="stage-card">
        <div class="stage-banner lv-${esc(u.lv)} ${u.unlocked ? '' : 'locked'}">
          <div>
            <div class="stage-meta">${esc(u.lv)} · ${esc(u.freq)} ${u.bossDone ? '· 👑 Unidad dominada' : ''}</div>
            <div class="stage-title">${esc(u.t)}</div>
          </div>
          <span class="stage-count">${u.completedCount}/${u.totalCount}</span>
        </div>
        ${u.canSkip ? `<div class="skip-box"><div><b>🗝️ ¿Ya dominas nivel ${esc(u.skipTargetLv)}?</b><small style="display:block;color:var(--mut)">Haz una prueba corta para desbloquearlo de inmediato.</small></div><button class="btn sm" data-skip="${esc(u.skipTargetLv)}">Saltar</button></div>` : ''}
        <div class="path-wrap">
          ${u.lessons.map((l, idx) => {
            const off = ['', 'off-r', '', 'off-l'][idx % 4];
            const cls = l.isCurrent ? 'cur' : l.done ? 'done' : l.unlocked ? 'open' : 'lock';
            return `<div class="pnode-row ${off}">
              ${l.isCurrent ? '<span class="pnode-tag">EMPEZAR</span>' : ''}
              <button class="pnode ${cls}" data-node="${l.id}" data-ul="${l.unlocked ? 1 : 0}" aria-label="${esc(l.t)}">
                ${l.unlocked ? l.i : ART.icon('lock', 24)}
              </button>
              <div class="pnode-lbl">${esc(l.t)}</div>
              ${l.done ? ART.stars(l.stars, 3, 14) : `<div class="pnode-sub">${l.unlocked ? l.w.length + ' frases' : 'Bloqueada'}</div>`}
            </div>`;
          }).join('')}
          <div class="pnode-row">
            <button class="pnode boss ${u.bossDone ? 'done' : u.bossUnlocked ? 'cur' : 'lock'}" data-boss="${u.unitIdx}" data-ul="${u.bossUnlocked ? 1 : 0}" aria-label="Reto de unidad">
              ${ART.icon(u.bossUnlocked || u.bossDone ? 'crown' : 'lock', 26)}
            </button>
            <div class="pnode-lbl">Reto de unidad</div>
            <div class="pnode-sub">${u.bossDone ? '¡Corona ganada!' : u.bossUnlocked ? 'Desbloquea siguiente unidad' : 'Completa todas las lecciones'}</div>
          </div>
        </div>
      </section>
    `).join('')}`, { focus: false });

    app.onclick = (e) => {
      if (e.target.closest('.js-voice')) return;
      const lg = e.target.closest('[data-lang]'); if (lg) { S.lang = lg.dataset.lang; shadowPackId = ''; vlogPromptId = ''; pathNotice = ''; STORE.save(S); return home(); }
      const ac = e.target.closest('[data-acc]'); if (ac) { S.accent = ac.dataset.acc; STORE.save(S); return home(); }
      if (e.target.closest('#heroGo')) {
        if (dn) return run(sh(due()).slice(0, 8), null);
        if (currentLesson) return run(currentLesson.w, currentLesson.id);
      }
      const skipB = e.target.closest('[data-skip]');
      if (skipB) {
        const lv = skipB.dataset.skip;
        return runSpecial(PROG.buildSkipTest(L(), lv), { type: 'skip', targetLv: lv });
      }
      const node = e.target.closest('[data-node]');
      if (node) {
        if (node.dataset.ul !== '1') {
          pathNotice = '🔒 Completa la lección anterior (o usa el botón "Saltar" del nivel) para desbloquear esta lección.';
          return home();
        }
        pathNotice = '';
        const l = allFlowLessons.find((x) => x.id === node.dataset.node);
        if (l) return run(l.w, l.id);
      }
      const bossB = e.target.closest('[data-boss]');
      if (bossB) {
        const u = flow[+bossB.dataset.boss];
        if (!u) return;
        if (bossB.dataset.ul !== '1' && !u.bossDone) {
          pathNotice = '👑 Completa todas las lecciones de esta unidad para abrir el Reto de Unidad.';
          return home();
        }
        pathNotice = '';
        return runSpecial(PROG.buildUnitBoss(u), { type: 'boss', unit: u });
      }
      if (e.target.closest('#tst')) return test();
      if (e.target.closest('#nbk')) return notebook();
      if (e.target.closest('#goTalk')) { curTab = 'hablar'; speakMode = 'shadow'; return renderTab(); }
      if (e.target.closest('#edhab')) { editHabit = !editHabit; return home(); }
      if (e.target.closest('#icsbtn')) { REM.downloadIcs(S.anchor, S.goalMin); ANALYTICS.track('ics_downloaded', { anchor: S.anchor }); return; }
      if (e.target.closest('#notbtn')) { REM.requestBrowserNotif(); return; }
      const gm = e.target.closest('[data-gm]'); if (gm) { S.goalMin = +gm.dataset.gm; STORE.save(S); return home(); }
      const anc = e.target.closest('[data-anc]'); if (anc) { S.anchor = anc.dataset.anc; STORE.save(S); return home(); }
      const rt = e.target.closest('[data-r]'); if (rt) { S.route = rt.dataset.r; pathNotice = ''; STORE.save(S); return home(); }
      const qk = e.target.closest('[data-quick]');
      if (qk) {
        const w = qk.dataset.quick;
        if (w === 'pairs') { curTab = 'input'; inputMode = 'pairs'; return renderTab(); }
        if (w === 'detective') { curTab = 'puente'; bridgeCat = 'games'; bridgeGame = 'detective'; return renderTab(); }
        if (w === 'swipe') { curTab = 'puente'; bridgeCat = 'games'; bridgeGame = 'swipe'; return renderTab(); }
        if (w === 'colloc') { curTab = 'puente'; bridgeCat = 'games'; bridgeGame = 'colloc'; return renderTab(); }
        if (w === 'challenges') { curTab = 'puente'; bridgeCat = 'real'; realSec = 'challenges'; return renderTab(); }
      }
    };
  }

  function mk(w, t, pool) {
    const o = pool.filter((x) => x[0] !== w[0]);
    if (t === 'fill') {
      const ws = w[0].split(' '), c = ws.map((x, i) => i).filter((i) => ws[i].replace(/[^A-Za-zÀ-ÿ]/g, '').length > 2);
      const bi = c.length ? c[(Math.random() * c.length) | 0] : ws.length - 1;
      const ans = ws[bi].replace(/[.,!?¡¿]/g, '');
      const seen = new Set([ans.toLowerCase()]);
      const dx = [];
      for (const word of sh(o.flatMap((x) => x[0].replace(/[.,!?¡¿]/g, '').split(' ')))) {
        const clean = word.trim();
        if (clean.length > 2 && !seen.has(clean.toLowerCase())) {
          seen.add(clean.toLowerCase());
          dx.push(clean);
          if (dx.length >= 3) break;
        }
      }
      return { t, w, ans, txt: ws.map((x, i) => (i === bi ? '_____' + (x.match(/[.,!?]+$/) || '') : x)).join(' '), opts: sh([ans, ...dx]) };
    }
    if (t === 'mc') return { t, w, opts: sh([w[1], ...sh(o).slice(0, 3).map((x) => x[1])]) };
    const ws = w[0].split(' '), ex = sh(o.flatMap((x) => x[0].split(' '))).filter((x, i, a) => !ws.includes(x) && a.indexOf(x) === i).slice(0, 3);
    return { t, w, bank: sh([...ws, ...ex]) };
  }

  let Q, qi, okN, firstTryOk, initialCount, id, sessionMeta, sel, pick, phase, matchSt;
  function run(ws, lid) {
    if (!ws || !ws.length) return renderTab();
    cleanup(); startSessionTimer();
    const pool = ws.length < 4 ? ALL() : ws;
    Q = sh(ws).map((w, i) => mk(w, fmt(w, i, !lid), pool));
    if (ws.length >= 4) {
      const pairs = sh(ws).slice(0, 4);
      Q.splice(Math.min(2, Q.length), 0, { t: 'match', pairs, w: pairs[0] });
    }
    Q = Q.concat(sh(ws).slice(0, 2).map((w) => ({ t: 'spk', w })));
    qi = 0; okN = 0; firstTryOk = 0; initialCount = Q.length; id = lid; sessionMeta = null; ex();
  }

  function runSpecial(items, meta) {
    if (!items || !items.length) return renderTab();
    cleanup(); startSessionTimer();
    const pool = ALL();
    Q = items.map(({ w, fmt: f }) => (f === 'spk' ? { t: 'spk', w } : mk(w, f, pool)));
    qi = 0; okN = 0; firstTryOk = 0; initialCount = Q.length; id = null; sessionMeta = meta; ex();
  }

  function ex() {
    const q = Q[qi];
    if (!q) {
      const accPct = Math.min(100, Math.max(0, Math.round((firstTryOk / Math.max(1, initialCount)) * 100)));
      if (sessionMeta?.type === 'skip') {
        const passed = accPct >= 75;
        return end('v', passed ? `¡Nivel ${sessionMeta.targetLv} desbloqueado!` : 'Casi lo logras', accPct);
      }
      if (sessionMeta?.type === 'boss') {
        const passed = accPct >= 70;
        return end('v', passed ? '¡Unidad dominada!' : 'Repasa un poco más', accPct);
      }
      return end('v', '¡Lección completada!', accPct);
    }
    sel = null; pick = []; phase = 'check'; const w = q.w;
    if (q.t === 'match') {
      matchSt = { left: sh(q.pairs.map((p, i) => ({ id: i, txt: p[0], w: p }))), right: sh(q.pairs.map((p, i) => ({ id: i, txt: p[1], w: p }))), done: new Set(), selL: null, selR: null, hadErr: false, busy: false };
      return drawMatch(q);
    }
    const headerTitle = sessionMeta?.type === 'skip'
      ? `🗝️ Prueba rápida · Nivel ${sessionMeta.targetLv}`
      : sessionMeta?.type === 'boss'
        ? '👑 Reto de Unidad'
        : '';

    let body = '';
    switch (q.t) {
      case 'fill':
        body = `<p class='ask'>Completa la frase</p><p class='es'>${esc(w[1])}</p><b class='big'>${esc(q.txt)}</b>${(q.opts || []).map((o, idx) => `<button class='opt' data-v='${esc(o)}'><span class='keycap'>${idx + 1}</span><span>${esc(o)}</span></button>`).join('')}`;
        break;
      case 'mc':
        body = `<p class="ask">Elige la traducción</p><div class="say"><button id="pl" aria-label="Escuchar">${ART.icon('volume', 20)}</button><b class="big">${esc(w[0])}</b></div>${(q.opts || []).map((o, idx) => `<button class="opt" data-v="${esc(o)}"><span class="keycap">${idx + 1}</span><span>${esc(o)}</span></button>`).join('')}`;
        break;
      case 'arr':
        body = `<p class="ask">Ármalo en ${esc(L().n)}</p><p class="big">${esc(w[1])}</p><div class="ans" id="ans"></div><div class="bank" id="bank"></div>`;
        break;
      case 'lis':
        body = `<p class="ask">Arma lo que escuchas</p><div class="say"><button id="pl" aria-label="Escuchar">${ART.icon('volume', 20)}</button><button class="chip" id="slow">🐢 Más lento</button></div><div class="ans" id="ans"></div><div class="bank" id="bank"></div>`;
        break;
      case 'spk':
        body = `<p class="ask">Di esta frase en voz alta</p><span class="big">${esc(w[0])}</span><p class="es">${esc(w[1])}</p><div class="say"><button id="pl" aria-label="Escuchar">${ART.icon('volume', 20)}</button><button class="chip" id="slow">🐢 Lento</button></div><button class="btn" id="mic">${ART.icon('mic', 18)} Hablar y analizar pronunciación</button><div id="spkWave"></div><div id="liveTxt" class="live-asr"></div><div id="pronBox"></div><button class="lnk" id="sk">No puedo hablar ahora</button>`;
        break;
      default:
        body = `<p class="ask">${esc(w[0])}</p>`;
    }

    renderPage(`<div class="top"><button class="x" id="qx" aria-label="Salir">✕</button><progress class="progress progress-primary w-full dilo-prog" value="${Math.round(qi / Q.length * 100)}" max="100"></progress></div>${headerTitle ? `<small class="badge lv" style="margin-bottom:6px">${esc(headerTitle)}</small>` : ''}<div class="ex animate__animated animate__fadeIn animate__faster">${body}</div><div class="fb" id="fb"><div id="ft"></div><button class="btn" id="go" ${q.t === 'spk' ? 'hidden' : 'disabled'}>Comprobar</button></div>`, { focus: true });
    if (q.t === 'lis') setTO(() => speak(w[0]), 300);
    if (q.bank) chips(q);
    $('#qx').onclick = renderTab;
    const pl = $('#pl'); if (pl) pl.onclick = () => speak(w[0]);
    const sl = $('#slow'); if (sl) sl.onclick = () => speak(w[0], true);
    $('.ex').onclick = (e) => {
      if (phase !== 'check') return; const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.v != null) { sel = b.dataset.v; document.querySelectorAll('.opt').forEach((o) => o.classList.toggle('sel', o === b)); $('#go').disabled = false; }
      if (b.dataset.a != null && !pick.includes(+b.dataset.a)) { pick.push(+b.dataset.a); chips(q); }
      if (b.dataset.r != null) { pick = pick.filter((i) => i !== +b.dataset.r); chips(q); }
    };
    $('#go').onclick = () => {
      if (phase === 'next') { qi++; return ex(); }
      fin(q.t === 'mc' ? sel === w[1] : q.t === 'fill' ? sel === q.ans : norm(pick.map((i) => q.bank[i]).join(' ')) === norm(w[0]));
    };
    if (q.t === 'spk') {
      $('#sk').onclick = () => { qi++; ex(); };
      const startSpk = () => {
        if (!SR) { $('#ft').textContent = 'Tu navegador no tiene reconocimiento de voz aquí. Usa Chrome o practica en Hablar → Shadowing.'; return; }
        const r = new SR(); activeSR = r; r.lang = langTag(); r.maxAlternatives = 3; r.interimResults = true;
        let finalAlts = [], lastInterim = '', handled = false;
        const wBox = $('#spkWave');
        if (wBox) wBox.innerHTML = '<div class="wave"><i></i><i></i><i></i><i></i><i></i></div>';
        const iv = setIV(() => {
          wBox?.querySelectorAll('.wave i').forEach((bar) => { bar.style.height = (25 + Math.random() * 75) + '%'; });
        }, 140);

        const process = () => {
          if (handled) return;
          clearInterval(iv); intervals.delete(iv);
          if (wBox) wBox.innerHTML = '';
          const alts = finalAlts.length ? finalAlts : (lastInterim ? [lastInterim] : []);
          if (!alts.length) return;
          handled = true;
          const res = renderPronResult(w[0], alts, $('#pronBox'), S.lang);
          if (!res) return;
          recordPronScore(res.score);
          fin(res.score >= 65, `${res.grade} (${res.score}%)`);
          const fb = $('#fb');
          if (fb && !$('#spkRetry')) {
            const rb = document.createElement('button');
            rb.className = 'btn sec sm';
            rb.id = 'spkRetry';
            rb.style.marginTop = '8px';
            rb.textContent = '🔁 Reintentar frase';
            rb.onclick = () => {
              phase = 'check';
              rb.remove();
              $('#go').hidden = true;
              fb.className = 'fb';
              $('#ft').textContent = '';
              if ($('#liveTxt')) $('#liveTxt').textContent = '';
              if ($('#pronBox')) $('#pronBox').innerHTML = '';
              if ($('#mic')) $('#mic').innerHTML = `${ART.icon('mic', 18)} Hablar y analizar pronunciación`;
              ART.hydrateIcons();
              startSpk();
            };
            fb.appendChild(rb);
          }
        };

        r.onresult = (e) => {
          const r0 = e.results[e.results.length - 1];
          lastInterim = r0[0]?.transcript || '';
          if ($('#liveTxt')) $('#liveTxt').textContent = lastInterim ? `“${lastInterim}”` : '';
          if (r0.isFinal) {
            finalAlts = [...r0].map((a) => a.transcript);
            process();
          }
        };
        r.onerror = () => { clearInterval(iv); intervals.delete(iv); if (wBox) wBox.innerHTML = ''; if ($('#mic')) $('#mic').textContent = '🎤 No te escuchamos, intenta otra vez'; };
        r.onend = () => {
          activeSR = null;
          if (!handled) process();
          if (phase === 'check' && $('#mic')) $('#mic').innerHTML = `${ART.icon('mic', 18)} Hablar y analizar pronunciación`;
          ART.hydrateIcons();
        };
        $('#mic').textContent = '🎙️ Escuchando... di la frase';
        try { r.start(); } catch {}
      };
      $('#mic').onclick = startSpk;
    }
  }

  function drawMatch(q) {
    const m = matchSt;
    renderPage(`<div class="top"><button class="x" id="qx" aria-label="Salir">✕</button><progress class="progress progress-primary w-full dilo-prog" value="${Math.round(qi / Q.length * 100)}" max="100"></progress></div><div class="ex"><p class="ask">Relaciona las parejas</p><p class="es">Toca una frase y su significado en español.</p><div class="mgrid"><div class="mcol">${m.left.map((x) => `<button class="mitem ${m.done.has(x.id) ? 'ok' : m.selL === x.id ? 'sel' : ''}" data-ml="${x.id}" ${m.done.has(x.id) ? 'disabled' : ''}>${esc(x.txt)}</button>`).join('')}</div><div class="mcol">${m.right.map((x) => `<button class="mitem ${m.done.has(x.id) ? 'ok' : m.selR === x.id ? 'sel' : ''}" data-mr="${x.id}" ${m.done.has(x.id) ? 'disabled' : ''}>${esc(x.txt)}</button>`).join('')}</div></div></div><div class="fb" id="fb"><div id="ft">${m.done.size}/${q.pairs.length} parejas listas</div><button class="btn" id="go" disabled>Continuar</button></div>`, { focus: true });
    $('#qx').onclick = renderTab;
    const tryPair = () => {
      if (m.selL == null || m.selR == null || m.busy) return;
      if (m.selL === m.selR) {
        const item = q.pairs[m.selL]; rec(item, true, 'match'); speak(item[0]);
        m.done.add(m.selL); m.selL = null; m.selR = null;
        if (m.done.size === q.pairs.length) {
          okN++; if (!m.hadErr) firstTryOk++;
          drawMatch(q); $('#fb').className = 'fb ok animate__animated animate__fadeInUp animate__faster'; $('#ft').innerHTML = '<b>¡Excelente!</b> Conectaste las 4 parejas por significado.';
          const g = $('#go'); g.disabled = false; g.onclick = () => { qi++; ex(); }; return;
        }
        drawMatch(q);
      } else {
        m.hadErr = true;
        m.busy = true;
        rec(q.pairs[m.selL], false, 'match');
        const lb = $(`[data-ml="${m.selL}"]`), rb = $(`[data-mr="${m.selR}"]`);
        if (lb) lb.classList.add('err', 'animate__animated', 'animate__headShake');
        if (rb) rb.classList.add('err', 'animate__animated', 'animate__headShake');
        $('#ft').textContent = 'No coinciden, intenta otra pareja.';
        m.selL = null; m.selR = null;
        setTO(() => {
          m.busy = false;
          if (Q[qi] === q && m.done.size < q.pairs.length) drawMatch(q);
        }, 480);
      }
    };
    $('.mgrid').onclick = (e) => {
      if (m.busy) return;
      const l = e.target.closest('[data-ml]'); if (l) { m.selL = +l.dataset.ml; const p = q.pairs[m.selL]; if (p) speak(p[0]); drawMatch(q); tryPair(); return; }
      const r = e.target.closest('[data-mr]'); if (r) { m.selR = +r.dataset.mr; drawMatch(q); tryPair(); }
    };
  }

  function chips(q) {
    $('#ans').innerHTML = pick.map((i) => `<button class="ch" data-r="${i}">${esc(q.bank[i])}</button>`).join('');
    $('#bank').innerHTML = q.bank.map((x, i) => `<button class="ch" data-a="${i}" ${pick.includes(i) ? 'disabled style="opacity:.25"' : ''}>${esc(x)}</button>`).join('');
    $('#go').disabled = !pick.length;
  }

  function fin(ok, extra = '') {
    const q = Q[qi], w = q.w; phase = 'next'; rec(w, ok, q.t);
    if (ok) {
      okN++;
      if (!q.retry) firstTryOk++;
    } else if (!q.retry) {
      Q.push({ ...q, retry: 1, bank: q.bank && sh(q.bank) });
    }
    const exEl = $('.ex');
    if (!ok && exEl) exEl.classList.add('animate__animated', 'animate__headShake');
    const fb = $('#fb'); fb.className = 'fb ' + (ok ? 'ok' : 'no') + ' animate__animated animate__fadeInUp animate__faster';
    const bridge = w[2] ? `<br>🌉 ${esc(w[2])}` : (!ok ? '<br>La volverás a ver al final para fijarla.' : '');
    $('#ft').innerHTML = (ok ? '<b>¡Bien!</b> ' + (q.t === 'arr' ? '' : esc(w[1])) : `<b>Respuesta correcta:</b> ${esc(q.t === 'mc' ? w[1] : w[0])}`) + (extra ? `<br>${esc(extra)}` : '') + bridge;
    const g = $('#go'); g.hidden = false; g.disabled = false; g.textContent = 'Continuar'; g.focus();
  }

  function end(customHab = 'v', customTitle = '¡Práctica completa!', accPct = null) {
    const xp = Math.max(10, okN * 10);
    let earnedStars = 0, unlockedMsg = '', promotedTier = null;

    if (sessionMeta?.type === 'skip') {
      if ((accPct ?? 0) >= 75) {
        const curLv = S.unlockedLv?.[S.lang] || 'A1';
        if (PROG.cefrIdx(sessionMeta.targetLv) > PROG.cefrIdx(curLv)) {
          S.unlockedLv = { ...(S.unlockedLv || {}), [S.lang]: sessionMeta.targetLv };
        }
        if (!S.level || PROG.cefrIdx(sessionMeta.targetLv) > PROG.cefrIdx(S.level)) S.level = sessionMeta.targetLv;
        unlockedMsg = `🗝️ ¡Saltaste directo al nivel ${sessionMeta.targetLv}!`;
        ART.confetti('gold');
      } else {
        unlockedMsg = `Obtuviste ${accPct}%. Necesitas al menos 75 % para saltar a ${sessionMeta.targetLv}.`;
      }
    } else if (sessionMeta?.type === 'boss') {
      if ((accPct ?? 0) >= 70) {
        S.crowns = { ...(S.crowns || {}), [sessionMeta.unit.key]: 1 };
        S.done[sessionMeta.unit.key] = 1;
        unlockedMsg = '👑 ¡Ganaste la corona de unidad y desbloqueaste la siguiente etapa!';
        ART.confetti('gold');
      } else {
        unlockedMsg = `Obtuviste ${accPct}%. Sube a 70 % para ganar la corona de unidad.`;
      }
    } else if (id) {
      S.done[id] = 1;
      if (accPct != null) {
        earnedStars = PROG.starsForAccuracy(accPct);
        S.stars = { ...(S.stars || {}), [id]: Math.max(S.stars?.[id] || 0, earnedStars) };
      }
      if ((accPct ?? 100) >= 70) ART.confetti();
    } else {
      ART.confetti();
    }

    if (accPct != null) {
      S.accHistory = (S.accHistory || []).concat([accPct]).slice(-30);
    }

    const rescued = awardProgress(xp, customHab);
    const sk = LEAGUES.computeSkill(S, L());
    if (sk.tierIndex > LEAGUES.tierRank(S.bestLeague || 'bronze')) {
      S.bestLeague = sk.tier.id;
      STORE.save(S);
      promotedTier = sk.tier;
      ART.confetti('gold');
    }
    LEAGUES.syncProfile(S, L());
    ANALYTICS.track('session_complete', { lang: S.lang, hab: customHab, id: id || 'custom', xp, accPct });

    const gMin = S.goalMin || 15, pl = PROG.playerLevel(S);
    renderPage(`<div class="end">
      ${ART.mascot('celebrate', 88)}
      <h1>${esc(customTitle)}</h1>
      ${earnedStars ? `<div style="margin:6px 0">${ART.stars(earnedStars, 3, 28)}</div>` : ''}
      ${promotedTier ? `<div class="card" style="border-color:var(--b);align-items:center">${ART.leagueBadge(promotedTier.id, 52)}<b>🏆 ¡Subiste a Liga ${esc(promotedTier.name)}!</b><small style="color:var(--mut)">Tu nivel de dominio subió a ${sk.score} pts.</small></div>` : ''}
      ${unlockedMsg ? `<div class="tip">${esc(unlockedMsg)}</div>` : ''}
      ${rescued ? '<div class="tip">🛡️ ¡Día de rescate usado! Tu racha sigue viva.</div>' : ''}
      <div class="sum">
        <div>+${xp}<small>XP</small></div>
        <div>🔥 ${S.streak}<small>racha</small></div>
        <div>${accPct != null ? accPct + '%' : `${S.dmin || 0}/${gMin}m`}<small>${accPct != null ? 'precisión' : 'hoy'}</small></div>
      </div>
      <div class="card" style="text-align:left">
        <div class="row"><b>Nivel ${pl.level}</b><small style="color:var(--mut)">Liga ${esc(sk.tier.name)} (${sk.score} pts)</small></div>
        <progress class="progress progress-primary w-full dilo-prog" value="${pl.pct}" max="100"></progress>
      </div>
      <button class="btn" id="hm">Continuar</button>
      ${adHtml()}
    </div>${modalHtml()}`, { focus: true });
    $('#hm').onclick = renderTab;
    if ($('#goProAd')) $('#goProAd').onclick = account;
    if (showSaveModal) {
      if ($('#mclose')) $('#mclose').onclick = () => { showSaveModal = false; renderTab(); };
      if ($('#mskip')) $('#mskip').onclick = () => { showSaveModal = false; renderTab(); };
      if ($('#mgoacc')) $('#mgoacc').onclick = () => { showSaveModal = false; account(); };
    }
  }

  function test() {
    cleanup();
    const TQ = L().tq || EN_TQ;
    let i = 0; const sc = {};
    const show = () => {
      if (i >= TQ.length) return res();
      const q = TQ[i], o = sh(q[2]);
      renderPage(`<div class="top"><button class="x" id="qx" aria-label="Salir">✕</button><progress class="progress progress-primary w-full dilo-prog" value="${Math.round(i / TQ.length * 100)}" max="100"></progress></div><div class="ex"><p class="ask">Completa la frase</p><span class="big">${esc(q[1])}</span>${o.map((t, k) => `<button class="opt" data-k="${k}"><span class="keycap">${k + 1}</span><span>${esc(t)}</span></button>`).join('')}<button class="lnk" data-k="-1">No sé</button></div>`, { focus: true });
      $('#qx').onclick = renderTab;
      $('.ex').onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; if (o[+b.dataset.k] === q[2][0]) sc[q[0]] = (sc[q[0]] || 0) + 1; i++; show(); };
    };
    const res = () => {
      let lv = 'Pre-A1';
      const needed = TQ.length <= 6 ? 1 : 2;
      for (const l of ['A1', 'A2', 'B1', 'B2']) { if ((sc[l] || 0) >= needed) lv = l; else break; }
      S.level = lv;
      const unlockLv = lv === 'Pre-A1' ? 'A1' : lv;
      const curU = S.unlockedLv?.[S.lang] || 'A1';
      if (PROG.cefrIdx(unlockLv) > PROG.cefrIdx(curU)) S.unlockedLv = { ...(S.unlockedLv || {}), [S.lang]: unlockLv };
      STORE.save(S);
      LEAGUES.syncProfile(S, L());
      ANALYTICS.track('level_test_done', { lang: S.lang, lv });
      ART.confetti('gold');
      renderPage(`<div class="end">${ART.mascot('celebrate', 86)}<h1>Tu nivel: ${lv}</h1><p>${esc(LVM[lv])}</p><button class="btn" id="hm">Ver mi camino desbloqueado</button>${adHtml()}</div>`, { focus: true });
      $('#hm').onclick = () => { curTab = 'hoy'; renderTab(); };
    };
    show();
  }

  function tabInput() {
    curTab = 'input';
    const R = S.lang === 'en' ? (S.route || 'w') : '*', i1 = PROG.getUnlockedCefr(S, S.lang, L());
    const sts = (L().stories || []).filter((s) => (inputOther || s.r === '*' || s.r === R) && (inputFilter === 'all' || (inputFilter === 'i1' ? s.lv === i1 : s.lv === inputFilter)));
    const subNav = `<div class="subbar">
      ${[
        ['stories', '📖 Historias'],
        ['pairs', '👂 Pares mínimos'],
        ['noise', '☕ Ruido real'],
        ['speed', '⚡ Velocidad'],
        ['handsfree', '🚌 Manos libres'],
        ['night', '🌙 Nocturna']
      ].map(([k, lb]) => `<button class="chip ${inputMode === k ? 'on' : ''}" data-im="${k}">${lb}</button>`).join('')}
    </div>`;

    if (inputMode !== 'stories') {
      renderPage(`${subNav}<div id="audioFeatBody"></div>`, { focus: false });
      document.querySelectorAll('[data-im]').forEach((b) => b.onclick = () => { inputMode = b.dataset.im; tabInput(); });
      const box = $('#audioFeatBody'), ctx = getCtx(), FA = window.DILO_FEAT_AUDIO;
      if (FA && box) {
        if (inputMode === 'pairs') FA.renderMinimalPairs(box, ctx);
        else if (inputMode === 'noise') FA.renderNoiseDrill(box, ctx);
        else if (inputMode === 'speed') FA.renderSpeedRamp(box, ctx);
        else if (inputMode === 'handsfree') FA.renderHandsFree(box, ctx);
        else if (inputMode === 'night') FA.renderNightMode(box, ctx);
      }
      return;
    }

    renderPage(`${subNav}<div class="goal"><b>🎧 Input comprensible (${esc(L().n)})</b><small style="color:var(--mut)">Escucha primero sin leer y deduce por contexto. Completa historias para desbloquear las siguientes.</small></div>
    <div class="pillrow">
      ${[['all', 'Todas'], ['i1', '⭐ Tu nivel (' + i1 + ')'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']].map(([k, lb]) => `<button class="chip ${inputFilter === k ? 'on' : ''}" data-inf="${k}">${esc(lb)}</button>`).join('')}
      ${S.lang === 'en' ? `<button class="chip ${inputOther ? 'on' : ''}" id="inoth">${inputOther ? 'Todas las rutas' : 'Solo mi ruta'}</button>` : ''}
    </div>
    <div id="stMsg" class="es" style="margin:2px 0"></div>
    ${sts.length ? sts.map((s) => {
      const unlocked = PROG.isStoryUnlocked(S, S.lang, L(), s, L().stories || []);
      return `<button class="les ${unlocked ? '' : 'locked'}" data-st="${s.id}" data-ul="${unlocked ? 1 : 0}" data-lv="${esc(s.lv)}">
        <span class="ic">${unlocked ? s.i : ART.icon('lock', 22)}</span>
        <span><b>${esc(s.t)}</b><small>${esc(s.lv)} · ${esc(s.topic)} · ${s.c.length} mensajes</small></span>
        <span>${S.done[s.id] ? '✅' : unlocked ? '▶' : '🔒'}</span>
      </button>`;
    }).join('') : '<div class="card"><small>No hay historias en este filtro.</small></div>'}`, { focus: false });
    app.onclick = (e) => {
      const im = e.target.closest('[data-im]'); if (im) { inputMode = im.dataset.im; return tabInput(); }
      const st = e.target.closest('[data-st]');
      if (st) {
        if (st.dataset.ul !== '1') {
          $('#stMsg').textContent = `🔒 Completa historias anteriores o desbloquea nivel ${st.dataset.lv} en Aprender para abrir esta historia.`;
          return;
        }
        return story(st.dataset.st);
      }
      const f = e.target.closest('[data-inf]'); if (f) { inputFilter = f.dataset.inf; return tabInput(); }
      if (e.target.closest('#inoth')) { inputOther = !inputOther; return tabInput(); }
    };
  }

  function renderGlossLine(text, gl) {
    if (!gl) return esc(text);
    return text.split(/(\s+)/).map((tok) => {
      const clean = tok.toLowerCase().replace(/[^a-zà-ÿ]/g, '');
      if (gl[clean]) return `<button type="button" class="glw" data-gl="${esc(clean)}">${esc(tok)}</button>`;
      return esc(tok);
    }).join('');
  }

  function story(sid) {
    cleanup(); startSessionTimer();
    const s = (L().stories || []).find((x) => x.id === sid); if (!s) return renderTab();
    let on = false, phase = 2, k = 0, rate = S.rate || 0.9; const op = new Set();
    const halt = () => { on = false; AUDIO.cancel(); };
    renderPage(`<div class='top'><button class='x' id='qx' aria-label='Salir'>✕</button><h1 style='font-size:1.2rem'>${s.i} ${esc(s.t)} <span class="badge lv">${esc(s.lv)}</span></h1></div>
    <div class='tools'>
      <button class='chip ${phase === 1 ? 'on' : ''}' data-ph='1'>1. Solo oído</button>
      <button class='chip ${phase === 2 ? 'on' : ''}' data-ph='2'>2. Texto + pistas</button>
      <button class='chip ${phase === 3 ? 'on' : ''}' data-ph='3'>3. Traducción</button>
    </div>
    <div class='tools'>
      <button class='chip' id='pa'>▶ Escuchar todo</button>
      ${[0.75, 0.9, 1.05].map((r) => `<button class='chip ${rate === r ? 'on' : ''}' data-sr='${r}'>${r}x</button>`).join('')}
      <button class='chip' id='openVoice'>🎙️ Voz</button>
    </div>
    <div id='glh' class='hintbox' hidden></div>
    <div class='dilo-chat' id='ch'></div>
    <h2>Frases clave</h2>${s.k.map((p, i) => `<div class='kp'><span><b>${esc(p[0])}</b><br><small>${esc(p[1])}${p[2] ? '<br>🌉 ' + esc(p[2]) : ''}</small></span><button class='chip' data-s='${i}'>Guardar</button></div>`).join('')}
    <div class='seg' style='margin-top:18px'>
      <button class='btn' id='qz'>Comprobar</button>
      <button class='btn sec' id='shd'>🗣️ Shadowing aquí</button>
    </div>`, { focus: true });

    const draw = () => {
      document.querySelectorAll('[data-ph]').forEach((b) => b.classList.toggle('on', +b.dataset.ph === phase));
      document.querySelectorAll('[data-sr]').forEach((b) => b.classList.toggle('on', +b.dataset.sr === rate));
      $('#ch').innerHTML = s.c.map((m, i) => {
        const showEn = phase >= 2 || op.has(i), showEs = phase === 3 || op.has(i);
        const txtHtml = showEn ? (phase === 2 ? renderGlossLine(m[1], s.gl) : esc(m[1])) : '🔊 Toca para escuchar';
        return `<div class='msg ${m[0]}' data-i='${i}'><b>${txtHtml}</b>${showEs ? `<small>${esc(m[2])}</small>` : ''}</div>`;
      }).join('');
    };
    draw();
    const mark = (i) => document.querySelectorAll('.msg').forEach((e, j) => e.classList.toggle('cur', j === i));
    $('#ch').onclick = (e) => {
      const gw = e.target.closest('.glw');
      if (gw) {
        e.stopPropagation(); const key = gw.dataset.gl, hb = $('#glh'); hb.hidden = false;
        hb.innerHTML = `💡 <b>${esc(key)}:</b> ${esc(s.gl[key])} <button class="chip" style="margin-left:8px" id="glsp">🔊</button>`;
        $('#glsp').onclick = () => speak(key, false, rate); return;
      }
      const m = e.target.closest('.msg'); if (!m) return; const i = +m.dataset.i; halt();
      op.has(i) ? op.delete(i) : op.add(i); speakAs(s.c[i][1], s.c[i][0], null, rate); draw(); mark(i);
    };
    const nx = () => { if (!on || k >= s.c.length) { on = false; if ($('#pa')) $('#pa').textContent = '▶ Escuchar todo'; mark(-1); return; } mark(k); speakAs(s.c[k][1], s.c[k][0], () => { k++; nx(); }, rate); };
    $('#pa').onclick = () => { if (on) { halt(); $('#pa').textContent = '▶ Escuchar todo'; mark(-1); return; } AUDIO.cancel(); k = 0; on = true; $('#pa').textContent = '⏹ Detener'; nx(); };
    document.querySelectorAll('[data-ph]').forEach((b) => b.onclick = () => { phase = +b.dataset.ph; draw(); });
    document.querySelectorAll('[data-sr]').forEach((b) => b.onclick = () => { rate = +b.dataset.sr; S.rate = rate; STORE.save(S); draw(); });
    if ($('#openVoice')) $('#openVoice').onclick = () => { halt(); $('#pa').textContent = '▶ Escuchar todo'; openVoiceModal(); };
    $('#qx').onclick = () => { halt(); renderTab(); };
    document.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { rec(s.k[+b.dataset.s], false); STORE.save(S); b.textContent = '✓ Guardada'; b.disabled = true; });
    $('#shd').onclick = () => { halt(); curTab = 'hablar'; speakMode = 'shadow'; shadowPackId = 'story:' + s.id; shadowIdx = 0; shadowRecUrl = null; renderTab(); };
    $('#qz').onclick = () => {
      halt(); let n = 0, c = 0;
      const nxt = () => {
        if (n >= s.q.length) { okN = c + 1; id = s.id; sessionMeta = null; return end('i', '¡Historia completada!', Math.round((c / Math.max(1, s.q.length)) * 100)); }
        const q = s.q[n];
        renderPage(`<div class='top'><button class='x' id='qx' aria-label='Salir'>✕</button><progress class="progress progress-primary w-full dilo-prog" value="${Math.round(n / s.q.length * 100)}" max="100"></progress></div><div class='ex'><p class='ask'>${esc(q[0])}</p>${sh(q.slice(1)).map((t, k) => `<button class='opt' data-v='${esc(t)}'><span class='keycap'>${k + 1}</span><span>${esc(t)}</span></button>`).join('')}</div>`, { focus: true });
        $('#qx').onclick = renderTab;
        $('.ex').onclick = (e) => {
          const b = e.target.closest('.opt'), x = $('.ex'); if (!b || x.dataset.l) return; x.dataset.l = 1;
          const ok = b.dataset.v === q[1]; if (ok) c++;
          b.style.borderColor = ok ? 'var(--g)' : 'var(--r)';
          document.querySelectorAll('.opt').forEach((o) => { if (o.dataset.v === q[1]) o.style.borderColor = 'var(--g)'; });
          setTO(() => { n++; nxt(); }, 900);
        };
      }; nxt();
    };
  }

  function getShadowPack() {
    const packs = L().shadowPacks || [];
    if (shadowPackId.startsWith('story:')) {
      const sid = shadowPackId.slice(6), s = (L().stories || []).find((x) => x.id === sid) || L().stories[0];
      return { id: shadowPackId, lv: s.lv, t: 'Historia: ' + s.t, d: 'Imita cada línea justo después de escucharla.', items: s.c.map((m) => ({ en: m[1], es: m[2], stress: esc(m[1]), tip: 'Copia el ritmo y la entonación del personaje ' + m[0] + '.' })) };
    }
    return packs.find((p) => p.id === shadowPackId) || packs[0];
  }

  function tabHablar() {
    curTab = 'hablar'; startSessionTimer();
    renderPage(`<div class="subbar">
      <button class="chip ${speakMode === 'shadow' ? 'on' : ''}" id="m_sh">🔁 Pronunciación</button>
      <button class="chip ${speakMode === 'scenes' ? 'on' : ''}" id="m_sc">🎭 Escenas</button>
      <button class="chip ${speakMode === 'blind' ? 'on' : ''}" id="m_bl">🙈 A ciegas</button>
      <button class="chip ${speakMode === 'twister' ? 'on' : ''}" id="m_tt">👅 Trabalenguas</button>
      <button class="chip ${speakMode === 'vlog' ? 'on' : ''}" id="m_vl">🗣️ Diario</button>
    </div>
    <div id="speakBody"></div>`, { focus: false });
    $('#m_sh').onclick = () => { stopMedia(); speakMode = 'shadow'; renderTab(); };
    $('#m_sc').onclick = () => { stopMedia(); speakMode = 'scenes'; renderTab(); };
    $('#m_bl').onclick = () => { stopMedia(); speakMode = 'blind'; renderTab(); };
    $('#m_tt').onclick = () => { stopMedia(); speakMode = 'twister'; renderTab(); };
    $('#m_vl').onclick = () => { stopMedia(); speakMode = 'vlog'; renderTab(); };
    if (speakMode === 'shadow') renderShadow();
    else if (speakMode === 'scenes') renderScenesInHablar();
    else if (speakMode === 'blind') window.DILO_FEAT_AUDIO?.renderBlindChat($('#speakBody'), getCtx());
    else if (speakMode === 'twister') window.DILO_FEAT_AUDIO?.renderWeeklyTwister($('#speakBody'), getCtx());
    else renderVlog();
  }

  function renderShadow() {
    const packs = L().shadowPacks || [];
    const unlockedPacks = packs.filter((p) => PROG.isShadowUnlocked(S, S.lang, L(), p));
    if (!shadowPackId || (!shadowPackId.startsWith('story:') && !unlockedPacks.some((p) => p.id === shadowPackId))) {
      shadowPackId = (unlockedPacks[0] || packs[0])?.id || '';
    }
    const pack = getShadowPack();
    if (!pack) { $('#speakBody').innerHTML = '<div class="card">No hay packs disponibles.</div>'; return; }
    const it = pack.items[shadowIdx % pack.items.length];
    let rate = S.rate || 0.9, ecoOn = false, recording = false, srAlts = [], lastInterim = '', lastPron = null;
    const body = $('#speakBody');
    const draw = () => {
      body.innerHTML = `<div class="pillrow">
        <select class="chip" id="spsel" aria-label="Elegir pack de shadowing">${packs.map((p) => {
          const ul = PROG.isShadowUnlocked(S, S.lang, L(), p);
          return `<option value="${p.id}" ${shadowPackId === p.id ? 'selected' : ''} ${ul ? '' : 'disabled'}>${ul ? '' : '🔒 '}${esc(p.lv)} · ${esc(p.t)}</option>`;
        }).join('')}</select>
        <select class="chip" id="stsel" aria-label="Elegir historia para shadowing"><option value="">📖 O desde una historia...</option>${(L().stories || []).filter((s) => PROG.isStoryUnlocked(S, S.lang, L(), s, L().stories || [])).map((s) => `<option value="story:${s.id}" ${shadowPackId === 'story:' + s.id ? 'selected' : ''}>${esc(s.lv)} · ${esc(s.t)}</option>`).join('')}</select>
      </div>
      <div class="card">
        <div class="row"><b>${esc(pack.t)}</b><span class="badge">${shadowIdx + 1}/${pack.items.length}</span></div>
        <small style="color:var(--mut)">${esc(pack.d)}</small>
        <div class="stress">${it.stress}</div>
        <p class="es" style="margin:2px 0"><b>Significado:</b> ${esc(it.es)}</p>
        <div class="tip">💡 ${esc(it.tip)}</div>
        <div class="pillrow">${[0.7, 0.9, 1.0].map((r) => `<button class="chip ${rate === r ? 'on' : ''}" data-sr="${r}">${r}x</button>`).join('')}<button class="chip" id="openVoice">🎙️ Voz</button></div>
        <div class="seg">
          <button class="btn" id="s_play">▶ Escuchar modelo</button>
          <button class="btn alt" style="margin:0" id="s_eco">${ecoOn ? '⏹ Detener Eco' : '🔁 Eco x3'}</button>
        </div>
        <div id="ecoSt" class="es" style="text-align:center;min-height:1.2em;margin:0"></div>
        <div class="recbox">
          <button class="btn ${recording ? '' : 'ok'}" style="${recording ? 'background:var(--r)' : ''}" id="s_rec">${recording ? '⏹ Detener análisis' : '🎙️ Grabar y revisar pronunciación'}</button>
          <div id="shWave"></div>
          <div id="shLive" class="live-asr">${lastInterim ? `“${esc(lastInterim)}”` : ''}</div>
          ${shadowRecUrl ? `<small style="font-weight:800">Tu grabación:</small><audio controls src="${shadowRecUrl}"></audio>` : ''}
        </div>
        <div id="shPron"></div>
        <div class="row" style="margin-top:4px">
          <button class="btn sec sm" id="s_prev">◀ Anterior</button>
          <button class="btn sm" id="s_next">${shadowIdx + 1 >= pack.items.length ? '✓ Completar pack (+20 XP)' : 'Siguiente ▶'}</button>
        </div>
      </div>`;

      if (lastPron) renderPronResult(it.en, lastPron.alts, $('#shPron'), S.lang);

      $('#spsel').onchange = (e) => { shadowPackId = e.target.value; shadowIdx = 0; shadowRecUrl = null; renderShadow(); };
      $('#stsel').onchange = (e) => { if (e.target.value) { shadowPackId = e.target.value; shadowIdx = 0; shadowRecUrl = null; renderShadow(); } };
      body.querySelectorAll('[data-sr]').forEach((b) => b.onclick = () => { rate = +b.dataset.sr; S.rate = rate; STORE.save(S); draw(); });
      if ($('#openVoice')) $('#openVoice').onclick = () => { ecoOn = false; AUDIO.cancel(); openVoiceModal(); };
      $('#s_play').onclick = () => { ecoOn = false; speak(it.en, false, rate); };
      $('#s_eco').onclick = () => {
        if (ecoOn) { ecoOn = false; AUDIO.cancel(); draw(); return; }
        ecoOn = true; let step = 0; $('#s_eco').textContent = '⏹ Detener Eco';
        const runStep = () => {
          if (!ecoOn || step >= 3) { ecoOn = false; if ($('#ecoSt')) $('#ecoSt').textContent = '✓ ¡3 repeticiones listas!'; if ($('#s_eco')) $('#s_eco').textContent = '🔁 Eco x3'; return; }
          if ($('#ecoSt')) $('#ecoSt').textContent = `Ciclo ${step + 1}/3: 👂 Escucha...`;
          speak(it.en, false, rate, () => {
            if (!ecoOn) return;
            if ($('#ecoSt')) $('#ecoSt').textContent = `Ciclo ${step + 1}/3: 🗣️ ¡Repite ahora!`;
            setTO(() => { step++; runStep(); }, Math.max(2200, it.en.length * 82));
          });
        }; runStep();
      };
      $('#s_rec').onclick = async () => {
        if (recording) { stopMedia(); recording = false; return; }
        if (!navigator.mediaDevices || !window.MediaRecorder) { $('#ecoSt').textContent = 'Tu navegador no permite grabar audio aquí.'; return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); activeStream = stream;
          const chunks = [], recr = new MediaRecorder(stream); activeRec = recr; recording = true; srAlts = []; lastInterim = ''; lastPron = null;
          if (SR) {
            try {
              const sr = new SR(); activeSR = sr; sr.lang = langTag(); sr.maxAlternatives = 3; sr.interimResults = true;
              sr.onresult = (e) => {
                const r0 = e.results[e.results.length - 1];
                lastInterim = r0[0]?.transcript || '';
                if ($('#shLive')) $('#shLive').textContent = lastInterim ? `“${lastInterim}”` : '';
                if (r0.isFinal) srAlts = [...r0].map((a) => a.transcript);
              };
              sr.start();
            } catch {}
          }
          recr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
          recr.onstop = () => {
            recording = false;
            if (stopMeterFn) { stopMeterFn(); stopMeterFn = null; }
            if (shadowRecUrl) URL.revokeObjectURL(shadowRecUrl);
            shadowRecUrl = URL.createObjectURL(new Blob(chunks, { type: recr.mimeType || 'audio/webm' }));
            try { stream.getTracks().forEach((t) => t.stop()); } catch {}
            activeStream = null; activeRec = null;
            const alts = srAlts.length ? srAlts : (lastInterim ? [lastInterim] : []);
            if (alts.length) {
              const res = PRON.evaluate(it.en, alts, S.lang);
              lastPron = { alts, score: res.score };
              recordPronScore(res.score);
            }
            draw();
          };
          recr.start();
          draw();
          stopMeterFn = PRON.startMeter(stream, $('#shWave'));
        } catch { $('#ecoSt').textContent = 'Permiso de micrófono denegado o no disponible.'; }
      };
      $('#s_prev').onclick = () => { shadowIdx = (shadowIdx - 1 + pack.items.length) % pack.items.length; shadowRecUrl = null; renderShadow(); };
      $('#s_next').onclick = () => {
        if (shadowIdx + 1 >= pack.items.length) { okN = 2; id = pack.id; sessionMeta = null; return end('o', '¡Pack de pronunciación completado!'); }
        shadowIdx++; shadowRecUrl = null; renderShadow();
      };
      ART.hydrateIcons();
    };
    draw();
  }

  function renderScenesInHablar() {
    const scenes = L().scenes || [];
    const body = $('#speakBody');
    body.innerHTML = `<div class="seg">
      <button class="btn sm ${sceneMode === 'guided' ? '' : 'sec'}" id="sc_gd">🎭 Escenas guiadas</button>
      <button class="btn sm ${sceneMode === 'ai' ? '' : 'sec'}" id="sc_ai">🤖 Charla libre IA</button>
    </div>
    <div id="scMsg" class="es" style="margin:2px 0"></div>
    ${sceneMode === 'guided'
      ? scenes.map((sc) => {
          const ul = PROG.isSceneUnlocked(S, S.lang, L(), sc);
          return `<button class="les ${ul ? '' : 'locked'}" data-sc="${sc.id}" data-ul="${ul ? 1 : 0}" data-lv="${esc(sc.lv)}">
            <span class="ic">${ul ? sc.i : ART.icon('lock', 22)}</span>
            <span><b>${esc(sc.t)}</b><small>${esc(sc.lv)} · ${esc(sc.role)} · ${sc.turns.length} turnos</small></span>
            <span>${S.done[sc.id] ? '✅' : ul ? '▶' : '🔒'}</span>
          </button>`;
        }).join('')
      : `<div class="card">
          <div class="row"><b>🤖 Conversación libre con IA</b><span class="badge pro">Beta</span></div>
          <small style="color:var(--mut)">Elige un personaje y practica escribiendo o dictando por voz en ${esc(L().n)}.</small>
          <select class="in" id="aiScen">${scenes.map((sc) => `<option value="${sc.id}">${esc(sc.lv)} · ${esc(sc.t)} (${esc(sc.role)})</option>`).join('')}</select>
          <button class="btn" id="aiStart">Iniciar conversación IA</button>
        </div>`}`;

    $('#sc_gd').onclick = () => { sceneMode = 'guided'; renderScenesInHablar(); };
    $('#sc_ai').onclick = () => { sceneMode = 'ai'; renderScenesInHablar(); };
    ART.hydrateIcons();
    body.onclick = (e) => {
      const sc = e.target.closest('[data-sc]');
      if (sc) {
        if (sc.dataset.ul !== '1') {
          $('#scMsg').textContent = `🔒 Completa la escena anterior o desbloquea nivel ${sc.dataset.lv} para abrir esta escena.`;
          return;
        }
        return playScene(sc.dataset.sc);
      }
      if (e.target.closest('#aiStart')) {
        const selId = $('#aiScen')?.value || scenes[0]?.id;
        return playAiChat(selId);
      }
    };
  }

  function renderVlog() {
    const prompts = L().vlogPrompts || [];
    const list = prompts.filter((p) => vlogFilter === 'all' || p.lv === vlogFilter);
    const cur = list.find((p) => p.id === vlogPromptId) || list[0] || prompts[0];
    if (!cur) { $('#speakBody').innerHTML = '<div class="card">No hay retos en este nivel.</div>'; return; }
    vlogPromptId = cur.id;
    let recording = false, secs = 0, iv = null, transcript = '';
    const daysOral = new Set((S.vlogs || []).map((v) => v.date)).size;
    const body = $('#speakBody');
    const draw = () => {
      body.innerHTML = `<div class="goal">
        <div class="row"><b>🗣️ Habla desde el día 1</b><span class="badge">${daysOral} ${daysOral === 1 ? 'día' : 'días'} hablando</span></div>
        <small style="color:var(--mut)">Grábate 20–60 segundos contando algo real en ${esc(L().n)}. Tolerancia total al error: lo importante es soltarte.</small>
      </div>
      <div class="pillrow">${['all', 'A1', 'A2', 'B1', 'B2'].map((lv) => `<button class="chip ${vlogFilter === lv ? 'on' : ''}" data-vf="${lv}">${lv === 'all' ? 'Todos' : lv}</button>`).join('')}</div>
      <select class="in" id="vpsel" aria-label="Elegir reto oral">${list.map((p, i) => `<option value="${p.id}" ${p.id === cur.id ? 'selected' : ''}>${i + 1}. [${p.lv}] ${esc(p.t)}</option>`).join('')}</select>
      <div class="card">
        <div class="row"><b>${esc(cur.t)}</b><span class="badge lv">${esc(cur.lv)}</span></div>
        <p style="margin:2px 0">${esc(cur.p)}</p>
        <small style="font-weight:800;color:var(--mut)">Bloques de apoyo (tócalos para escuchar cómo suenan):</small>
        <div class="pillrow">${cur.starters.map((s) => `<button class="chip" data-st="${esc(s)}">🔊 ${esc(s)}</button>`).join('')}</div>
        <div class="recbox">
          <button class="btn" style="${recording ? 'background:var(--r)' : ''}" id="v_rec">${recording ? `⏹ Detener (${secs}s)` : '🎙️ Empezar a grabar mi voz'}</button>
          <div id="vlWave"></div>
          <div id="v_msg" class="es" style="margin:0"></div>
          ${vlogUrl ? `<audio controls src="${vlogUrl}"></audio>` : ''}
          ${transcript ? `<small>📝 Lo que captó el micrófono: “${esc(transcript)}”</small>` : ''}
        </div>
        <button class="btn alt" id="v_save">✓ Guardé mi práctica de hoy (+20 XP)</button>
      </div>
      ${S.vlogs.length ? `<h2>Últimas prácticas orales</h2>${S.vlogs.slice(-5).reverse().map((v) => `<div class="kp"><span><b>${esc(v.prompt)}</b><br><small>${esc(v.date)} · ${v.sec || 30}s hablando</small></span><span>🎙️</span></div>`).join('')}` : ''}`;

      body.querySelectorAll('[data-vf]').forEach((b) => b.onclick = () => { vlogFilter = b.dataset.vf; renderVlog(); });
      $('#vpsel').onchange = (e) => { vlogPromptId = e.target.value; vlogUrl = null; renderVlog(); };
      body.querySelectorAll('[data-st]').forEach((b) => b.onclick = () => speak(b.dataset.st.replace(/\.\.\./g, '')));
      $('#v_rec').onclick = async () => {
        if (recording) { clearInterval(iv); intervals.delete(iv); stopMedia(); recording = false; return; }
        if (!navigator.mediaDevices || !window.MediaRecorder) { $('#v_msg').textContent = 'Tu navegador no permite grabar audio; habla en voz alta y registra tu práctica abajo.'; return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); activeStream = stream;
          const chunks = [], recr = new MediaRecorder(stream); activeRec = recr; recording = true; secs = 0; transcript = '';
          if (SR) { try { const sr = new SR(); activeSR = sr; sr.lang = langTag(); sr.onresult = (e) => { transcript = e.results[0][0].transcript; }; sr.start(); } catch {} }
          iv = setIV(() => { secs++; const b = $('#v_rec'); if (b) b.textContent = `⏹ Detener (${secs}s)`; }, 1000);
          recr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
          recr.onstop = () => {
            clearInterval(iv); intervals.delete(iv); recording = false;
            if (stopMeterFn) { stopMeterFn(); stopMeterFn = null; }
            if (vlogUrl) URL.revokeObjectURL(vlogUrl);
            vlogUrl = URL.createObjectURL(new Blob(chunks, { type: recr.mimeType || 'audio/webm' }));
            try { stream.getTracks().forEach((t) => t.stop()); } catch {}
            activeStream = null; activeRec = null; draw();
          };
          recr.start(); draw();
          stopMeterFn = PRON.startMeter(stream, $('#vlWave'));
        } catch { $('#v_msg').textContent = 'No pudimos abrir el micrófono. Practica en voz alta y guarda tu sesión.'; }
      };
      $('#v_save').onclick = () => {
        S.vlogs = (S.vlogs || []).concat([{ date: day(), prompt: cur.t, sec: Math.max(secs, 20) }]).slice(-40);
        okN = 2; id = null; sessionMeta = null; end('o', '¡Voz desbloqueada hoy!');
      };
      ART.hydrateIcons();
    };
    draw();
  }

  function playScene(scId) {
    cleanup(); startSessionTimer();
    const sc = (L().scenes || []).find((x) => x.id === scId); if (!sc) return renderTab();
    let ti = 0, okCount = 0;
    const log = [];
    const drawTurn = () => {
      if (ti >= sc.turns.length) {
        okN = Math.max(1, okCount); id = sc.id; sessionMeta = null;
        return end('o', '¡Escena completada!', Math.round((okCount / Math.max(1, sc.turns.length)) * 100));
      }
      const tr = sc.turns[ti];
      const opts = sh(tr.opts);
      renderPage(`<div class="top"><button class="x" id="qx" aria-label="Salir">✕</button><progress class="progress progress-primary w-full dilo-prog" value="${Math.round(ti / sc.turns.length * 100)}" max="100"></progress></div>
      <div class="ex">
        <p class="es" style="margin:0"><b>${sc.i} ${esc(sc.t)}</b> · ${esc(sc.role)}</p>
        <div class="dilo-chat">
          ${log.map((m) => `<div class="msg ${m.side}"><b>${esc(m.txt)}</b>${m.sub ? `<small>${esc(m.sub)}</small>` : ''}</div>`).join('')}
          <div class="msg A cur" id="botMsg"><b>🔊 ${esc(tr.bot)}</b><small>${esc(tr.botEs)}</small></div>
        </div>
        <p class="ask" style="font-size:1.05rem;margin:10px 0">Elige tu respuesta (y dila en voz alta):</p>
        ${opts.map((o, i) => `<button class="opt" data-so="${i}"><span class="keycap">${i + 1}</span><span>${esc(o.en)}<small>${esc(o.es)}</small></span></button>`).join('')}
      </div>
      <div class="fb" id="fb"><div id="ft">Toca la burbuja del personaje para volver a escuchar.</div><button class="btn" id="go" disabled>Continuar</button></div>`, { focus: true });

      speak(tr.bot);
      $('#qx').onclick = renderTab;
      $('#botMsg').onclick = () => speak(tr.bot);
      $('.ex').onclick = (e) => {
        const b = e.target.closest('[data-so]'); if (!b || $('#go').dataset.locked) return;
        const opt = opts[+b.dataset.so];
        $('#go').dataset.locked = '1';
        speak(opt.en);
        if (opt.ok) okCount++;
        log.push({ side: 'A', txt: tr.bot, sub: tr.botEs });
        log.push({ side: 'B', txt: opt.en, sub: opt.es });
        const fb = $('#fb'); fb.className = 'fb ' + (opt.ok ? 'ok' : 'no') + ' animate__animated animate__fadeInUp animate__faster';
        $('#ft').innerHTML = `<b>${opt.ok ? '¡Bien dicho!' : 'Tip políglota:'}</b> ${esc(opt.fb)}`;
        const g = $('#go'); g.disabled = false; g.onclick = () => { ti++; drawTurn(); };
      };
    };
    drawTurn();
  }

  function playAiChat(scId) {
    cleanup(); startSessionTimer();
    const sc = (L().scenes || []).find((x) => x.id === scId) || (L().scenes || [])[0];
    if (!sc) return renderTab();
    const history = [];
    const msgs = [{ side: 'A', txt: sc.turns[0]?.bot || 'Hello! How can I help you today?', sub: sc.turns[0]?.botEs || '', tip: '' }];
    let suggested = (sc.turns[0]?.opts || []).filter((o) => o.ok).map((o) => o.en).slice(0, 2);
    let busy = false;

    const draw = (statusMsg = '') => {
      renderPage(`<div class="top"><button class="x" id="qx" aria-label="Salir">✕</button><h1 style="font-size:1.15rem">🤖 ${esc(sc.t)}</h1></div>
      <p class="es" style="margin:0">${esc(sc.role)} · Nivel ${esc(S.level || sc.lv)}</p>
      <div class="dilo-chat" id="aichat">${msgs.map((m, i) => `<div class="msg ${m.side}" data-ai="${i}"><b>${esc(m.txt)}</b>${m.sub ? `<small>${esc(m.sub)}</small>` : ''}${m.tip ? `<small>🌉 ${esc(m.tip)}</small>` : ''}</div>`).join('')}</div>
      ${suggested.length ? `<small style="color:var(--mut);font-weight:800">Ideas rápidas:</small><div class="pillrow">${suggested.map((s) => `<button class="chip" data-sug="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
      <div class="row" style="margin-top:8px">
        <input class="in" style="margin:0" id="aiin" placeholder="Escribe en ${esc(L().n)}..." ${busy ? 'disabled' : ''}>
        <button class="btn sm" id="aimic" title="Dictar por voz" ${busy ? 'disabled' : ''}>🎤</button>
        <button class="btn sm" id="aisend" ${busy ? 'disabled' : ''}>${busy ? '...' : 'Enviar'}</button>
      </div>
      <div id="aist" class="es">${esc(statusMsg)}</div>
      <button class="btn alt" id="aiend" style="margin-top:10px">Terminar conversación (+20 XP)</button>`, { focus: true });

      $('#qx').onclick = renderTab;
      $('#aiend').onclick = () => { okN = 2; id = null; sessionMeta = null; end('o', '¡Conversación completada!'); };
      $('#aichat').onclick = (e) => { const m = e.target.closest('[data-ai]'); if (m) speak(msgs[+m.dataset.ai].txt); };
      document.querySelectorAll('[data-sug]').forEach((b) => b.onclick = () => { $('#aiin').value = b.dataset.sug; send(); });
      $('#aisend').onclick = send;
      $('#aiin').onkeydown = (e) => { if (e.key === 'Enter') send(); };
      $('#aimic').onclick = () => {
        if (!SR) { $('#aist').textContent = 'Tu navegador no soporta dictado aquí; escribe tu mensaje.'; return; }
        const r = new SR(); activeSR = r; r.lang = langTag();
        r.onresult = (e) => { $('#aiin').value = e.results[0][0].transcript; };
        r.onerror = () => { $('#aist').textContent = 'No te escuchamos, intenta de nuevo.'; };
        r.start();
      };
    };

    const send = async () => {
      const txt = ($('#aiin')?.value || '').trim();
      if (!txt || busy) return;
      busy = true;
      msgs.push({ side: 'B', txt, sub: '' });
      history.push({ role: 'user', text: txt });
      draw('Pensando respuesta...');
      try {
        const endpoint = (window.DILO_CONFIG && window.DILO_CONFIG.aiEndpoint) || '/api/chat';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: txt, history: history.slice(-6), scenario: sc.aiPersona || sc.t, level: S.level || sc.lv, lang: S.lang })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.fallback) {
          busy = false;
          return draw(data.hint || 'La charla libre con IA requiere GEMINI_API_KEY en Vercel. Usa las Escenas guiadas.');
        }
        msgs.push({ side: 'A', txt: data.reply, sub: data.translationEs, tip: data.tipEs });
        history.push({ role: 'model', text: data.reply });
        suggested = Array.isArray(data.suggestedReplies) ? data.suggestedReplies : [];
        busy = false;
        speak(data.reply);
        draw('');
      } catch {
        busy = false;
        draw('Sin conexión al servidor de IA (/api/chat).');
      }
    };
    speak(msgs[0].txt);
    draw('');
  }

  function tabLigas() {
    curTab = 'ligas';
    const subNav = `<div class="subbar">
      ${[
        ['leagues', '🏆 Ligas'],
        ['clubs', '🎯 Clubes'],
        ['notes', '🎙️ Notas voz'],
        ['tables', '🪑 Mesas 5m'],
        ['wrapped', '🎁 Wrapped'],
        ['wellbeing', '🌿 Bienestar']
      ].map(([k, lb]) => `<button class="chip ${commMode === k ? 'on' : ''}" data-cm="${k}">${lb}</button>`).join('')}
    </div>`;

    if (commMode !== 'leagues') {
      renderPage(`${subNav}<div id="commBody"></div>`, { focus: false });
      document.querySelectorAll('[data-cm]').forEach((b) => b.onclick = () => { commMode = b.dataset.cm; tabLigas(); });
      const box = $('#commBody'), ctx = getCtx(), FC = window.DILO_FEAT_COMMUNITY;
      if (FC && box) {
        if (commMode === 'clubs') FC.renderClubs(box, ctx);
        else if (commMode === 'notes') FC.renderVoiceNotes(box, ctx);
        else if (commMode === 'tables') FC.renderConvTables(box, ctx);
        else if (commMode === 'wrapped') FC.renderWrapped(box, ctx);
        else if (commMode === 'wellbeing') FC.renderWellbeing(box, ctx);
      }
      return;
    }

    if (S.zenMode) {
      renderPage(`${subNav}<div class="card" style="text-align:center;align-items:center">
        ${ART.mascot('happy', 64)}
        <b>🌿 Modo sin presión (Zen) activado</b>
        <small style="color:var(--mut)">Ocultamos rankings y puntos competitivos para que practiques a tu propio ritmo.</small>
        <button class="btn sec sm" id="zenOff">Ver ligas de nuevo</button>
      </div>`, { focus: false });
      document.querySelectorAll('[data-cm]').forEach((b) => b.onclick = () => { commMode = b.dataset.cm; tabLigas(); });
      if ($('#zenOff')) $('#zenOff').onclick = () => { S.zenMode = false; STORE.save(S); tabLigas(); };
      return;
    }

    const sk = LEAGUES.computeSkill(S, L());
    const drawBoard = (rowsHtml) => {
      renderPage(`${subNav}<div class="league-hero">
        ${ART.leagueBadge(sk.tier.id, 78)}
        <h1 style="margin:0;font-size:1.55rem">Liga ${esc(sk.tier.name)}</h1>
        <small style="color:var(--mut)">${esc(sk.tier.tag)} · <b>${sk.score} pts</b> de habilidad</small>
        <progress class="progress progress-primary w-full dilo-prog" value="${sk.pctToNext}" max="100"></progress>
        <small style="color:var(--mut)">${sk.nextTier ? `Te faltan <b>${sk.pointsNeeded} pts</b> para subir a <b>${esc(sk.nextTier.name)}</b>` : '👑 ¡Alcanzaste la liga máxima Políglota!'}</small>
      </div>

      <div class="tier-strip">
        ${LEAGUES.TIERS.map((t, i) => `<div class="tier-pill ${i === sk.tierIndex ? 'on' : ''} ${i > sk.tierIndex ? 'locked' : ''}">
          ${ART.leagueBadge(t.id, 34)}
          <span>${esc(t.name)}</span>
          <small style="color:var(--mut)">${t.min}+</small>
        </div>`).join('')}
      </div>

      <div class="card">
        <b>📊 Tu puntaje por habilidad</b>
        <div class="pillar-grid">
          <div class="pillar"><b>🎙️ Pronunciación (30%)</b><progress class="progress progress-primary w-full dilo-prog" value="${Math.round(sk.pillars.speaking / 12)}" max="100"></progress><small>${sk.speakingAvg}% promedio · ${sk.pillars.speaking}/1200</small></div>
          <div class="pillar"><b>🎯 Precisión (30%)</b><progress class="progress progress-primary w-full dilo-prog" value="${Math.round(sk.pillars.accuracy / 12)}" max="100"></progress><small>${sk.accuracyAvg}% aciertos · ${sk.pillars.accuracy}/1200</small></div>
          <div class="pillar"><b>🗺️ Profundidad (25%)</b><progress class="progress progress-primary w-full dilo-prog" value="${Math.round(sk.pillars.depth / 10)}" max="100"></progress><small>CEFR + SRS · ${sk.pillars.depth}/1000</small></div>
          <div class="pillar"><b>🔥 Constancia (15%)</b><progress class="progress progress-primary w-full dilo-prog" value="${Math.round(sk.pillars.habit / 6)}" max="100"></progress><small>${S.streak || 0} días · ${sk.pillars.habit}/600</small></div>
        </div>
        <div class="tip">💡 ${esc(sk.topTip)}</div>
      </div>

      <div class="card">
        <div class="row"><b>🏆 Clasificación · ${esc(sk.tier.name)}</b>${STORE.getCloudMode() === 'supabase' ? '<span class="badge">☁️ En vivo</span>' : '<button class="chip" id="lgLogin">Guardar en la nube</button>'}</div>
        <div class="lb-list" id="lbList">${rowsHtml}</div>
      </div>`, { focus: false });
      document.querySelectorAll('[data-cm]').forEach((b) => b.onclick = () => { commMode = b.dataset.cm; tabLigas(); });
      if ($('#lgLogin')) $('#lgLogin').onclick = account;
    };

    drawBoard('<small style="color:var(--mut)">Cargando clasificación...</small>');
    LEAGUES.fetchLeaderboard(S, L()).then(({ rows }) => {
      if (curTab !== 'ligas' || commMode !== 'leagues') return;
      const html = rows.map((r, i) => `<div class="lb-row ${r.isMe ? 'me' : ''}">
        <span class="lb-rank">${i < 3 ? ['🥇', '🥈', '🥉'][i] : '#' + (i + 1)}</span>
        <span style="font-size:1.3rem">${esc(r.avatar)}</span>
        <div style="flex:1;min-width:0"><b>${esc(r.name)}${r.isMe ? ' (Tú)' : ''}</b><small style="display:block;color:var(--mut)">${r.speakingAvg ? `Voz ${r.speakingAvg}% · ` : ''}🔥 ${r.streak || 0}</small></div>
        <b>${r.score} pts</b>
      </div>`).join('') + (rows.length <= 1 ? '<div class="ant-empty-note">Solo aparecen estudiantes reales en esta liga. Invita amigos o guarda tu cuenta en la nube para ver más participantes.</div>' : '');
      const el = $('#lbList');
      if (el) el.innerHTML = html;
    });
  }

  function tabPuente() {
    curTab = 'puente'; startSessionTimer();
    const lang = L();
    const catNav = `<div class="seg4">
      <button class="btn sm ${bridgeCat === 'games' ? '' : 'sec'}" data-bc="games">🧠 Juegos</button>
      <button class="btn sm ${bridgeCat === 'bridge' ? '' : 'sec'}" data-bc="bridge">🌉 Puente</button>
      <button class="btn sm ${bridgeCat === 'world' ? '' : 'sec'}" data-bc="world">🗺️ Mundo</button>
      <button class="btn sm ${bridgeCat === 'real' ? '' : 'sec'}" data-bc="real">🌍 Real</button>
    </div>`;

    let subNav = '';
    if (bridgeCat === 'games') {
      subNav = `<div class="subbar">${[
        ['detective', '🕵️ Detective'], ['swipe', '🃏 Amigo/Falso'], ['predict', '🔮 Predice'],
        ['formal', '👔 Tono'], ['blocks', '🧱 Bloques'], ['colloc', '🧩 Colocaciones'], ['three', '🎭 3 Formas']
      ].map(([k, lb]) => `<button class="chip ${bridgeGame === k ? 'on' : ''}" data-bg="${k}">${lb}</button>`).join('')}</div>`;
    } else if (bridgeCat === 'world') {
      subNav = `<div class="subbar">${[
        ['map', '🗺️ Mapa'], ['passport', '🛂 Pasaporte'], ['city', '🧳 Un día en...'],
        ['idioms', '📜 Modismos'], ['jokes', '😄 Chistes']
      ].map(([k, lb]) => `<button class="chip ${worldSec === k ? 'on' : ''}" data-ws="${k}">${lb}</button>`).join('')}</div>`;
    } else if (bridgeCat === 'real') {
      subNav = `<div class="subbar">${[
        ['challenges', '🌍 Retos'], ['journal', '📔 Diario real'], ['recipes', '🍳 Recetas'], ['subtitles', '📺 Subtítulos']
      ].map(([k, lb]) => `<button class="chip ${realSec === k ? 'on' : ''}" data-rs="${k}">${lb}</button>`).join('')}</div>`;
    } else {
      subNav = `<div class="goal"><b>🌉 Puente Español → ${esc(lang.n)}</b><small style="color:var(--mut)">Usa lo que ya sabes en español para multiplicar vocabulario y evitar falsos amigos.</small></div>
      <div class="pillrow">
        <button class="chip ${bridgeSec === 'cog' ? 'on' : ''}" data-bs="cog">✨ Cognados</button>
        <button class="chip ${bridgeSec === 'ff' ? 'on' : ''}" data-bs="ff">⚠️ Falsos amigos</button>
        <button class="chip ${bridgeSec === 'chp' ? 'on' : ''}" data-bs="chp">🔄 Cambios de chip</button>
        <button class="chip ${bridgeSec === 'surv' ? 'on' : ''}" data-bs="surv">🆘 Top 30</button>
      </div>`;
    }

    renderPage(`${catNav}${subNav}<div id="bBody"></div>`, { focus: false });
    document.querySelectorAll('[data-bc]').forEach((b) => b.onclick = () => { bridgeCat = b.dataset.bc; tabPuente(); });
    document.querySelectorAll('[data-bg]').forEach((b) => b.onclick = () => { bridgeGame = b.dataset.bg; tabPuente(); });
    document.querySelectorAll('[data-ws]').forEach((b) => b.onclick = () => { worldSec = b.dataset.ws; tabPuente(); });
    document.querySelectorAll('[data-rs]').forEach((b) => b.onclick = () => { realSec = b.dataset.rs; tabPuente(); });
    document.querySelectorAll('[data-bs]').forEach((b) => b.onclick = () => { bridgeSec = b.dataset.bs; tabPuente(); });
    const bb = $('#bBody'), FG = window.DILO_FEAT_GAMES, ctx = getCtx();

    if (bridgeCat === 'games' && FG) {
      if (bridgeGame === 'detective') return FG.renderDetective(bb, ctx);
      if (bridgeGame === 'swipe') return FG.renderFriendSwipe(bb, ctx);
      if (bridgeGame === 'predict') return FG.renderPredictNext(bb, ctx);
      if (bridgeGame === 'formal') return FG.renderFormalInformal(bb, ctx);
      if (bridgeGame === 'blocks') return FG.renderSentenceBlocks(bb, ctx);
      if (bridgeGame === 'colloc') return FG.renderCollocations(bb, ctx);
      return FG.renderThreeForms(bb, ctx);
    }
    if (bridgeCat === 'world' && FG) {
      if (worldSec === 'map') return FG.renderWorldMap(bb, ctx);
      if (worldSec === 'passport') return FG.renderPassport(bb, ctx);
      if (worldSec === 'city') return FG.renderCityWalk(bb, ctx);
      if (worldSec === 'idioms') return FG.renderIdioms(bb, ctx);
      return FG.renderJokes(bb, ctx);
    }
    if (bridgeCat === 'real' && FG) {
      if (realSec === 'challenges') return FG.renderDailyChallenges(bb, ctx);
      if (realSec === 'journal') return FG.renderRealJournal(bb, ctx);
      if (realSec === 'recipes') return FG.renderRecipes(bb, ctx);
      return FG.renderSubtitles(bb, ctx);
    }

    if (bridgeSec === 'cog') {
      const cogs = lang.cognates || [];
      const allQuiz = cogs.flatMap((c) => (c.quiz || []).map(([es, en]) => ({ es, en, pat: c.pat })));
      let cqi = 0, ok = 0;
      const drawCog = () => {
        const q = allQuiz[cqi];
        bb.innerHTML = `<div class="card"><b>🎯 Mini-reto: Convierte del español (${Math.min(cqi + 1, allQuiz.length)}/${allQuiz.length})</b>
          ${q ? `<p style="margin:4px 0">¿Cómo se escribe en ${esc(lang.n)}: <b>${esc(q.es)}</b>? <small style="color:var(--mut)">(${esc(q.pat)})</small></p>
          <div class="row"><input class="in" style="margin:0" id="cqin" placeholder="Escribe la palabra"><button class="btn sm" id="cqgo">Probar</button></div><div id="cqfb" class="es"></div>`
          : `<p>¡Completado! Acertaste ${ok} de ${allQuiz.length}.</p><button class="btn sm" id="cqre">Repetir reto</button>`}
        </div>
        ${cogs.map((c) => `<div class="card"><b>${esc(c.pat)}</b><small style="color:var(--mut)">${esc(c.desc)}</small><div class="pillrow">${c.ex.map(([es, en]) => `<button class="chip" data-sp="${esc(en.replace(/ \(.*\)/, ''))}">🔊 ${esc(es)} → <b>${esc(en)}</b></button>`).join('')}</div></div>`).join('')}`;
        bb.querySelectorAll('[data-sp]').forEach((b) => b.onclick = () => speak(b.dataset.sp));
        if ($('#cqgo')) $('#cqgo').onclick = () => {
          const val = norm($('#cqin').value), ans = norm(q.en);
          if (val === ans) { ok++; speak(q.en); $('#cqfb').innerHTML = `<span style="color:var(--g)">✓ ¡Exacto! ${esc(q.en)}</span>`; setTO(() => { cqi++; if (cqi >= allQuiz.length) awardProgress(15); drawCog(); }, 700); }
          else { $('#cqfb').innerHTML = `<span style="color:var(--r)">Se escribe <b>${esc(q.en)}</b></span>`; speak(q.en); setTO(() => { cqi++; drawCog(); }, 1300); }
        };
        if ($('#cqre')) $('#cqre').onclick = () => { cqi = 0; ok = 0; drawCog(); };
      }; drawCog();
    } else if (bridgeSec === 'ff') {
      const ffs = lang.falseFriends || [];
      let fqi = 0, fok = 0, fQuiz = sh(ffs).slice(0, Math.min(5, ffs.length));
      const drawFF = () => {
        const item = fQuiz[fqi];
        bb.innerHTML = `<div class="card"><b>⚠️ Quiz de falsos amigos (${Math.min(fqi + 1, fQuiz.length)}/${fQuiz.length})</b>
          ${item ? `<p style="margin:4px 0">¿Qué significa realmente <b>“${esc(item.w)}”</b>? <small style="color:var(--mut)">(No es “${esc(item.looks)}”)</small></p>
          ${sh([item.means, ...sh(ffs.filter((x) => x.w !== item.w)).slice(0, 2).map((x) => x.means)]).map((opt) => `<button class="opt" data-ffo="${esc(opt)}">${esc(opt)}</button>`).join('')}
          <div id="fffb" class="es"></div>`
          : `<p>¡Listo! Aciertos: ${fok}/${fQuiz.length}.</p><button class="btn sm" id="ffre">Nuevo quiz</button>`}
        </div>
        ${ffs.map((f) => `<div class="card"><div class="row"><b>${esc(f.w)} ≠ ${esc(f.looks)}</b><button class="chip" data-sp="${esc(f.ex)}">🔊</button></div><small>✅ Significa: <b>${esc(f.means)}</b> · Para decir “${esc(f.looks)}” usa <b>${esc(f.right)}</b></small><small style="color:var(--mut)">Ej: ${esc(f.ex)} (${esc(f.es)})</small></div>`).join('')}`;
        bb.querySelectorAll('[data-sp]').forEach((b) => b.onclick = () => speak(b.dataset.sp));
        bb.querySelectorAll('[data-ffo]').forEach((b) => b.onclick = () => {
          const ok = b.dataset.ffo === item.means; if (ok) fok++;
          $('#fffb').innerHTML = ok ? `<span style="color:var(--g)">✓ Correcto. “${esc(item.looks)}” se dice <b>${esc(item.right)}</b>.</span>` : `<span style="color:var(--r)">Significa <b>${esc(item.means)}</b>.</span>`;
          speak(item.ex); setTO(() => { fqi++; if (fqi >= fQuiz.length) awardProgress(15); drawFF(); }, 1150);
        });
        if ($('#ffre')) $('#ffre').onclick = () => { fqi = 0; fok = 0; fQuiz = sh(ffs).slice(0, Math.min(5, ffs.length)); drawFF(); };
      }; drawFF();
    } else if (bridgeSec === 'chp') {
      const chps = lang.chips || [];
      bb.innerHTML = chps.map((c) => `<div class="card"><b>${esc(c.t)}</b><small>🇪🇸 ${esc(c.es)} → <b>${esc(c.en)}</b></small><small style="color:var(--mut)">${esc(c.why)}</small><div class="row"><button class="chip" data-sp="${esc(c.en.replace(/\//g, '.'))}">🔊 Escuchar</button><button class="btn sm" data-lid="${c.lid}">Practicar ▶</button></div></div>`).join('');
      bb.querySelectorAll('[data-sp]').forEach((b) => b.onclick = () => speak(b.dataset.sp));
      bb.querySelectorAll('[data-lid]').forEach((b) => b.onclick = () => { const l = lang.units.flatMap((u) => u.ls).find((x) => x.id === b.dataset.lid); if (l) run(l.w, l.id); });
    } else {
      const surv = lang.survival || [];
      bb.innerHTML = `<div class="card"><b>🆘 Kit de Supervivencia (Semana 1)</b><small style="color:var(--mut)">Las frases comodín que más rendimiento dan desde el día 1.</small><button class="btn sm" id="survRun">Practicar este kit ahora ▶</button></div>` +
        surv.map((g) => `<div class="card"><b>${esc(g.cat)}</b>${g.items.map(([en, es]) => `<div class="kp"><span><b>${esc(en)}</b><br><small>${esc(es)}</small></span><button class="chip" data-sp="${esc(en.replace(/\.\.\./g, ''))}">🔊</button></div>`).join('')}</div>`).join('');
      bb.querySelectorAll('[data-sp]').forEach((b) => b.onclick = () => speak(b.dataset.sp));
      const sr = $('#survRun');
      if (sr) sr.onclick = () => run(sh(surv.flatMap((g) => g.items)).slice(0, 8), null);
    }
  }

  function notebook() {
    cleanup();
    const it = ALL().filter((w) => (S.srs[w[0]] || {}).n > 0).map((w) => ({ w, r: S.srs[w[0]] })).sort((a, b) => b.r.n - a.r.n);
    const nm = { mc: 'elegir traducción', arr: 'armar frase', lis: 'escuchar', spk: 'hablar', fill: 'completar', match: 'relacionar parejas' };
    renderPage(`<div class='top'><button class='x' id='qx' aria-label='Volver'>✕</button><h1 style='font-size:1.3rem'>📒 Mi cuaderno de errores</h1></div>${it.length ? `<p class='es'>Tus frases más difíciles, con la regla puente que te ayuda a recordarlas.</p><button class='btn alt' id='pe'>Practicar mis errores principales</button>` : `<p>Aún no tienes errores guardados.</p>`}${it.map(({ w, r }, i) => { const x = Object.entries(r.x || {}).sort((a, b) => b[1] - a[1])[0]; return `<div class='kp'><span><b>${esc(w[0])}</b><br><small>${esc(w[1])}${w[2] ? '<br>🌉 ' + esc(w[2]) : ''}<br>Fallos: ${r.n}${x ? '. Te cuesta más: ' + (nm[x[0]] || x[0]) : ''}${r.b >= 3 ? '. ¡Ya casi la dominas!' : ''}</small></span><button class='chip' data-p='${i}' aria-label='Escuchar'>🔊</button></div>`; }).join('')}`, { focus: true });
    $('#qx').onclick = renderTab;
    const pe = $('#pe'); if (pe) pe.onclick = () => run(it.filter((x) => x.r.b < 3).slice(0, 8).map((x) => x.w), null);
    document.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => speak(it[+b.dataset.p].w[0]));
  }

  function account() {
    cleanup();
    const mode = STORE.getCloudMode(), sbOn = STORE.hasSupabase(), user = STORE.getUser();
    const ev = ANALYTICS.getSummary();
    const doneCount = Object.keys(S.done || {}).length;
    const daysOral = new Set((S.vlogs || []).map((v) => v.date)).size;
    const pl = PROG.playerLevel(S), sk = LEAGUES.computeSkill(S, L());
    const vi = AUDIO.getSelectedVoiceInfo(langTag(), S);

    renderPage(`<div class='top'><button class='x' id='qx' aria-label='Volver'>✕</button><h1 style='font-size:1.3rem'>👤 Mi cuenta y perfil</h1></div>
    <div class="card">
      <div class="row">
        <div style="display:flex;align-items:center;gap:10px">${ART.leagueBadge(sk.tier.id, 46)}<div><b>Nivel ${pl.level} · Liga ${esc(sk.tier.name)}</b><small style="display:block;color:var(--mut)">${sk.score} pts habilidad · ${S.xp} XP</small></div></div>
        <button class="btn sm sec" id="goLgAcc">Ver ligas</button>
      </div>
      <progress class="progress progress-primary w-full dilo-prog" value="${pl.pct}" max="100"></progress>
      <small style="font-weight:800">Tu avatar:</small>
      <div class="pillrow">${AVATARS.map((av) => `<button class="chip ${(S.avatar || '🦜') === av ? 'on' : ''}" data-av="${av}">${av}</button>`).join('')}</div>
    </div>
    <div class='goal'>
      <b>${mode === 'supabase' ? '☁️ Sincronizado en la nube (' + esc(user?.email || 'Supabase') + ')' : '📱 Guardado local en este dispositivo'}</b>
      <small style="color:var(--mut)">${mode === 'supabase' ? 'Tu progreso y liga se fusionan automáticamente entre celular y PC.' : 'Crea una cuenta gratis para guardar tu liga, estrellas y racha en la nube.'}</small>
    </div>
    ${sbOn ? `<div class="card">
      <div class="row"><b>${user ? 'Sesión activa: ' + esc(user.email || 'Usuario') : 'Cuenta en la nube (gratis)'}</b><span class="badge" id="sbConnStatus">☁️ Verificando...</span></div>
      ${user ? `<div class="seg"><button class="btn sm" id="sbSync">↻ Sincronizar</button><button class="btn sec sm" id="sbOut">Cerrar sesión</button></div>`
      : `<button class="btn alt" id="sbGoogle" hidden>Continuar con Google</button>
         <input class="in" id="sbEmail" type="email" placeholder="Tu correo electrónico">
         <input class="in" id="sbPass" type="password" placeholder="Contraseña (mín. 6 caracteres)">
         <div class="seg"><button class="btn sm" id="sbIn">Entrar</button><button class="btn sec sm" id="sbUp">Crear cuenta</button></div>
         <button class="lnk" id="sbRec">Olvidé mi contraseña</button>`}
      <div id="sbMsg" class="es"></div>
    </div>` : ''}
    <div class="card">
      <div class="row"><b>🎙️ Voz del narrador</b><span class="badge">${vi.isNeural ? 'Neural HD' : 'Dispositivo'}</span></div>
      <small id="accVoiceInfo" style="color:var(--mut)">${vi.isNeural ? '✨ Neural HD (gratis)' : '📱 Voz del dispositivo'} · Principal: <b>${esc(vi.primaryName)}</b> · Diálogos: <b>${esc(vi.primaryName)} + ${esc(vi.partnerName)}</b></small>
      <div class="seg"><button class="btn sec sm" id="accVoiceTest">🔊 Probar voz</button><button class="btn sm" id="openVoice">Cambiar voz</button></div>
    </div>
    <div class="card">
      <b>📊 Tu resumen</b>
      <div class="sum" style="margin:4px 0">
        <div>${doneCount}<small>completadas</small></div>
        <div>${daysOral}<small>días hablando</small></div>
        <div>${ev.total}<small>eventos</small></div>
      </div>
      ${REM.canInstall() ? '<button class="btn" id="pwaBtn">📲 Instalar Dilo como App</button>' : ''}
    </div>
    <h2>Tu nombre en ligas</h2><input class='in' id='nm' maxlength='24' placeholder='Cómo te llamamos'>
    <h2>Pasar progreso con código portable</h2>
    <button class='btn' id='cp'>Copiar mi código de progreso</button>
    <p class='es'>Pega el código en otro dispositivo para combinar tus avances sin perder progreso.</p>
    <textarea class='in' id='rs' rows='3' placeholder='Pega aquí tu código'></textarea>
    <button class='btn alt' id='rb'>Restaurar / combinar progreso</button><div id='am' role='status'></div>
    <button class='lnk' id='rm'>Borrar todo mi progreso</button>
    <div class="footer-links"><a href="./privacy.html">Privacidad</a><a href="./terms.html">Términos de uso</a></div>`, { focus: true });

    $('#nm').value = S.name || '';
    $('#nm').onchange = (e) => { S.name = e.target.value.trim().slice(0, 24); STORE.save(S); LEAGUES.syncProfile(S, L()); };
    document.querySelectorAll('[data-av]').forEach((b) => b.onclick = () => { S.avatar = b.dataset.av; STORE.save(S); LEAGUES.syncProfile(S, L()); account(); });
    if ($('#goLgAcc')) $('#goLgAcc').onclick = () => { curTab = 'ligas'; renderTab(); };
    $('#qx').onclick = renderTab;
    const msg = (t) => { $('#am').textContent = t; };
    if ($('#openVoice')) $('#openVoice').onclick = openVoiceModal;
    if ($('#accVoiceTest')) $('#accVoiceTest').onclick = () => { const list = AUDIO.getNeuralVoices(langTag()); const vObj = list.find((v) => v.id === vi.primaryId) || list[0]; speak(vObj ? vObj.sample : 'Hello from Dilo!', false, S.rate || 0.9); };
    if ($('#pwaBtn')) $('#pwaBtn').onclick = () => REM.promptInstall();

    if (sbOn) {
      const sm = (t) => { if ($('#sbMsg')) $('#sbMsg').textContent = t; };
      STORE.getAuthProviders?.().then((p) => {
        const stEl = $('#sbConnStatus');
        if (stEl) stEl.textContent = p.ok ? '🟢 Conectado (dilo-app)' : '🟠 Sin conexión';
        const gBtn = $('#sbGoogle');
        if (gBtn && p.google) gBtn.hidden = false;
      });
      const checkCreds = (needPass = true) => {
        const email = ($('#sbEmail')?.value || '').trim();
        const pass = $('#sbPass')?.value || '';
        if (!email || !email.includes('@')) { sm('Escribe un correo electrónico válido.'); return null; }
        if (needPass && pass.length < 6) { sm('La contraseña debe tener al menos 6 caracteres.'); return null; }
        return { email, pass };
      };
      if ($('#sbGoogle')) $('#sbGoogle').onclick = () => STORE.signInWithGoogle();
      if ($('#sbIn')) $('#sbIn').onclick = async () => { const c = checkCreds(true); if (!c) return; try { sm('Entrando...'); await STORE.signIn(c.email, c.pass); S = STORE.load(); applyTheme(); await LEAGUES.syncProfile(S, L()); account(); } catch (err) { sm(err.message); } };
      if ($('#sbUp')) $('#sbUp').onclick = async () => { const c = checkCreds(true); if (!c) return; try { sm('Creando cuenta...'); const res = await STORE.signUp(c.email, c.pass); S = STORE.load(); if (!res.needsConfirmation) { await LEAGUES.syncProfile(S, L()); return account(); } sm('✓ Cuenta creada. Revisa tu correo para confirmarla y luego toca Entrar.'); } catch (err) { sm(err.message); } };
      if ($('#sbRec')) $('#sbRec').onclick = async () => { const c = checkCreds(false); if (!c) return; try { await STORE.resetPassword(c.email); sm('Te enviamos un correo para cambiar tu contraseña.'); } catch (err) { sm(err.message); } };
      if ($('#sbSync')) $('#sbSync').onclick = async () => { sm('Sincronizando...'); await STORE.syncSupabase(); S = STORE.load(); await LEAGUES.syncProfile(S, L()); sm('✓ Progreso y liga combinados.'); };
      if ($('#sbOut')) $('#sbOut').onclick = async () => { await STORE.signOut(); account(); };
    }

    $('#cp').onclick = async () => {
      const c = STORE.exportCode();
      try { await navigator.clipboard.writeText(c); msg('Código copiado. Pégalo en tu otro dispositivo.'); }
      catch { $('#rs').value = c; $('#rs').select(); msg('Copia este código manualmente.'); }
    };
    let rq = 0, dl = 0;
    $('#rb').onclick = () => {
      try {
        if (!rq) { rq = 1; $('#rb').textContent = 'Toca otra vez para combinar/restaurar progreso'; return; }
        S = STORE.importCode($('#rs').value); applyTheme(); syncDayState();
        msg('¡Listo! Tu progreso fue restaurado y combinado.'); setTO(renderTab, 900);
      } catch { msg('El código no es válido. Cópialo completo e inténtalo otra vez.'); }
    };
    $('#rm').onclick = (e) => {
      if (!dl) { dl = 1; e.target.textContent = 'Toca otra vez para borrar todo'; return; }
      S = STORE.reset(); applyTheme(); syncDayState(); renderTab();
    };
  }

  function applyDeepLinks() {
    try {
      const p = new URLSearchParams(location.search);
      const lang = p.get('lang');
      if (lang && DATA[lang]) { S.lang = lang; STORE.save(S); }
      const sec = p.get('sec');
      if (sec && ['cog', 'ff', 'chp', 'surv'].includes(sec)) bridgeSec = sec;
      const mode = p.get('mode');
      if (mode && ['shadow', 'scenes', 'vlog'].includes(mode)) speakMode = mode;
      const club = p.get('club');
      if (club) { S.clubCode = club.toUpperCase(); S.onboarded = true; STORE.save(S); curTab = 'ligas'; commMode = 'clubs'; }
      const tab = p.get('tab');
      if (tab === 'escenas') { curTab = 'hablar'; speakMode = 'scenes'; }
      else if (tab && ['hoy', 'input', 'hablar', 'ligas', 'puente'].includes(tab)) curTab = tab;
      const st = p.get('story');
      if (st && (L().stories || []).some((x) => x.id === st)) { S.onboarded = true; return story(st); }
      const sc = p.get('scene');
      if (sc && (L().scenes || []).some((x) => x.id === sc)) { S.onboarded = true; return playScene(sc); }
      if (tab || lang || sec || mode) S.onboarded = true;
    } catch {}
    renderTab();
  }

  STORE.initCloud(() => {
    S = STORE.load(); applyTheme(); syncDayState();
    LEAGUES.syncProfile(S, L());
    if ($('.logo')) renderTab();
  });

  addEventListener('keydown', (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
    if (e.key === 'ArrowLeft' && $('#swFalse')) { e.preventDefault(); $('#swFalse').click(); return; }
    if (e.key === 'ArrowRight' && $('#swTrue')) { e.preventDefault(); $('#swTrue').click(); return; }
    if (e.key >= '1' && e.key <= '4') {
      const opts = document.querySelectorAll('.ex .opt');
      const idx = Number(e.key) - 1;
      if (opts[idx]) { e.preventDefault(); opts[idx].click(); }
      return;
    }
    if (e.key === 'Enter') {
      const g = $('#go');
      if (g && !g.disabled && !g.hidden) { e.preventDefault(); g.click(); }
    }
  });

  window.DILO_APP = { norm, esc, renderTab, applyDeepLinks };
  applyDeepLinks();
})();
