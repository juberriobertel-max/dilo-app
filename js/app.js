(function () {
  const DATA = window.DILO_DATA || {};
  const STORE = window.DILO_STORE;
  const AUDIO = window.DILO_AUDIO;
  const ANALYTICS = window.DILO_ANALYTICS;
  const REM = window.DILO_REMINDERS;

  const $ = (s) => document.querySelector(s);
  const app = $('#app');
  const GOAL = 50;
  const LVU = { 'Pre-A1': 'A1', A1: 'A1', A2: 'A2', B1: 'B1', B2: 'B2' };
  const ANCHORS = ['☕ Con el café', '🚌 En el camino', '🍽️ Después de comer', '🌙 Antes de dormir'];
  const MOTIV = [
    'Equivocarte al hablar es la señal más rápida de que estás aprendiendo.',
    '15 minutos todos los días vencen a 3 horas solo los domingos.',
    'No busques perfección: busca que te entiendan hoy y mejora mañana.',
    'Si entiendes el 70% de una historia por contexto, estás en tu nivel ideal (i+1).',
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
    'Pre-A1': 'Vas a empezar desde cero, y está perfecto. Empieza por la Unidad 1, el Kit Top 30 y el Input A1.',
    A1: 'Ya manejas lo básico. Refuerza la Unidad 1–2 e historias A1/A2.',
    A2: 'Te defiendes en situaciones cotidianas. Tu punto dulce i+1 son historias A2/B1 y la Unidad 3.',
    B1: 'Ya puedes comunicarte con soltura. Aprovecha las Unidades 4–7, Escenas B1 y Shadowing real.',
    B2: 'Tu nivel es avanzado. Explora las Unidades 8–10, Escenas B2 y Diario de voz libre.'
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
  const sim = (a, b) => {
    const x = norm(a).split(' ').filter(Boolean);
    const y = norm(b).split(' ').filter(Boolean);
    return y.length ? y.filter((w) => x.includes(w)).length / y.length : 0;
  };

  let secAcc = 0, sessT0 = 0, activeRec = null, activeStream = null, activeSR = null;
  const timers = new Set(), intervals = new Set();
  const setTO = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const setIV = (fn, ms) => { const id = setInterval(fn, ms); intervals.add(id); return id; };

  function applyTheme() {
    if (S.theme === 'dark' || S.theme === 'light') document.documentElement.dataset.theme = S.theme;
    else document.documentElement.removeAttribute('data-theme');
  }
  applyTheme();

  function syncDayState() {
    const t = day();
    if (S.day !== t) { S.day = t; S.dxp = 0; S.dmin = 0; }
    if (!S.hab || S.hab.d !== t) S.hab = { d: t, i: 0, v: 0, o: 0 };
  }
  syncDayState();

  function stopMedia() {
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

  let curTab = 'hoy', editHabit = false, inputFilter = 'all', inputOther = false;
  let speakMode = 'shadow', shadowPackId = '', shadowIdx = 0, shadowRecUrl = null;
  let vlogFilter = 'all', vlogPromptId = '', vlogUrl = null;
  let sceneMode = 'guided', bridgeSec = 'cog', showSaveModal = false;

  function streakDisplay() {
    const t = day(), y = day(1), d2 = day(2), wk = isoWeek(t);
    if (S.last === t || S.last === y) return { n: S.streak, canRescue: false };
    if (S.last === d2 && S.streak > 0 && S.rescue !== wk) return { n: S.streak, canRescue: true };
    return { n: 0, canRescue: false };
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

  const adHtml = () => S.pro ? '' : '<div class="ad">Espacio para anuncio (nunca dentro de un ejercicio) · <button class="lnk" id="goProAd" style="padding:0">Quitar con Dilo Pro</button></div>';

  function headerHtml() {
    const sd = streakDisplay();
    const isDark = S.theme === 'dark' || (!S.theme && window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches);
    return `<div class="hd"><div class="logo">dilo</div><div class="st"><span title="${sd.canRescue ? 'Escudo listo: practica hoy para salvar tu racha' : 'Racha actual'}">🔥 ${sd.n}${sd.canRescue ? '🛡️' : ''}</span><span>⭐ ${S.xp}</span><button class='iconbtn' id='thm' aria-label='Cambiar tema'>${isDark ? '☀️' : '🌙'}</button><button class='iconbtn' id='acc' aria-label='Mi cuenta'>👤</button></div></div>`;
  }

  function navHtml() {
    const tabs = [['hoy', '🏠', 'Hoy'], ['input', '🎧', 'Input'], ['hablar', '🗣️', 'Hablar'], ['escenas', '🎭', 'Escenas'], ['puente', '🌉', 'Puente']];
    return `<nav class="bnav" aria-label="Navegación principal"><div class="bnav-in">${tabs.map(([id, ic, lb]) => `<button class="ntab ${curTab === id ? 'on' : ''}" data-tab="${id}"><span>${ic}</span><span>${lb}</span></button>`).join('')}</div></nav>`;
  }

  function modalHtml() {
    if (!showSaveModal) return '';
    const sbOn = STORE.hasSupabase();
    return `<div class="modal-bg" id="mbg"><div class="modal" role="dialog" aria-modal="true">
      <div class="row"><b>🎉 ¡Gran primera práctica!</b><button class="x" id="mclose" aria-label="Cerrar">✕</button></div>
      <p style="margin:0;font-size:.95rem">${sbOn ? 'Crea una cuenta gratis con Google o correo para no perder tu racha en ningún dispositivo.' : 'Tu progreso ya está guardado en este dispositivo. Si quieres pasarlo a otro celular o instalar Dilo como app, ve a Mi cuenta.'}</p>
      <button class="btn" id="mgoacc">${sbOn ? 'Guardar mi racha ahora' : 'Ver código / Instalar app'}</button>
      <button class="lnk" id="mskip">Seguir practicando sin cuenta</button>
    </div></div>`;
  }

  function bindChrome() {
    const thm = $('#thm');
    if (thm) thm.onclick = () => {
      const cur = document.documentElement.dataset.theme || (window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
      S.theme = cur === 'dark' ? 'light' : 'dark'; applyTheme(); STORE.save(S); renderTab();
    };
    const acc = $('#acc'); if (acc) acc.onclick = account;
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

      wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="Elegir voz del narrador">
        <div class="row"><b>🎙️ Voz del narrador (${esc(tag)})</b><button class="x" id="vmClose" aria-label="Cerrar">✕</button></div>
        <div class="seg" style="margin:2px 0">
          <button class="btn sm ${mode === 'neural' ? '' : 'sec'}" id="vmNeural">✨ Neural HD (gratis)</button>
          <button class="btn sm ${mode === 'device' ? '' : 'sec'}" id="vmDevice">📱 Del dispositivo</button>
        </div>
        ${mode === 'neural'
          ? `<div class="vgrid">${neuralList.map((v) => `<div class="vcard ${vi.primaryId === v.id ? 'on' : ''}" data-vid="${esc(v.id)}" role="button" tabindex="0">
              <div class="vtop"><b>${v.gender === 'F' ? '👩' : '👨'} ${esc(v.name)}</b><span class="vplay" data-vplay="${esc(v.id)}">▶ Probar</span></div>
              <small>${esc(v.style)}</small>
            </div>`).join('')}</div>
            <div class="tip" style="margin:2px 0">🎭 En historias y diálogos alternamos <b>${esc(vi.primaryName)}</b> y <b>${esc(vi.partnerName)}</b> automáticamente.${isFile ? ' (En archivo local usa la voz de tu dispositivo; en web usa Neural HD).' : ''}</div>`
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
    };

    wrap.onclick = (e) => { if (e.target === wrap) closeVoiceModal(); };
    unsubVoiceModal = AUDIO.onVoicesChanged(drawModal);
    drawModal();
  }

  function renderTab() {
    cleanup();
    syncDayState();
    if (curTab === 'hoy') home();
    else if (curTab === 'input') tabInput();
    else if (curTab === 'hablar') tabHablar();
    else if (curTab === 'escenas') tabEscenas();
    else tabPuente();
  }

  function recommendedStory() {
    const R = S.lang === 'en' ? (S.route || 'w') : '*';
    const lv = S.level ? LVU[S.level] : 'A1';
    const pool = (L().stories || []).filter((s) => s.r === '*' || s.r === R);
    return pool.find((s) => !S.done[s.id] && s.lv === lv) || pool.find((s) => !S.done[s.id]) || pool[0];
  }
  function nextLesson() {
    const R = S.lang === 'en' ? (S.route || 'w') : '*';
    const ls = L().units.filter((u) => u.r === '*' || u.r === R).flatMap((u) => u.ls);
    return ls.find((l) => !S.done[l.id]) || ls[0];
  }

  function home() {
    curTab = 'hoy';
    const langObj = L();
    const ne = ALL().filter((w) => (S.srs[w[0]] || {}).n > 0 && S.srs[w[0]].b < 3).length;
    const R = S.lang === 'en' ? (S.route || 'w') : '*';
    const us = langObj.units.filter((u) => u.r === '*' || u.r === R);
    const targetLv = S.level ? LVU[S.level] : '';
    const dn = due().length, gMin = S.goalMin || 15, dmin = S.dmin || 0, pct = Math.min(100, Math.round(dmin / gMin * 100));
    const sd = streakDisplay(), motiv = MOTIV[(new Date().getDate()) % MOTIV.length];
    const recSt = recommendedStory(), nxtL = nextLesson();

    app.innerHTML = `${headerHtml()}
    <div class="langs">
      ${['en', 'pt', 'fr'].filter((k) => DATA[k]).map((k) => `<button class="chip ${S.lang === k ? 'on' : ''}" data-lang="${k}">${DATA[k].flag} ${esc(DATA[k].n)}</button>`).join('')}
      <button class="chip" disabled>🇮🇹 Italiano (pronto)</button>
    </div>
    ${(() => { const vi = AUDIO.getSelectedVoiceInfo(langTag(), S); return `<div class="pillrow">${S.lang === 'en' && langObj.accents ? `<small style="color:var(--mut);align-self:center">Acento:</small>${langObj.accents.map(([code, lbl]) => `<button class="chip ${(S.accent || 'en-US') === code ? 'on' : ''}" data-acc="${code}">${lbl}</button>`).join('')}` : ''}<button class="chip" id="openVoice">🎙️ Voz: ${esc(vi.primaryName)}${vi.isNeural ? ' · HD' : ''}</button></div>`; })()}
    <div class="goal">
      <div class="row"><b>⏱️ Tu micro-hábito de hoy</b><button class="chip" id="edhab">${editHabit ? 'Cerrar' : 'Editar rutina'}</button></div>
      <small style="color:var(--mut)">${esc(S.anchor || '☕ Con el café')} · Meta: ${gMin} min/día · Hoy: ${dmin} min (${S.dxp || 0} XP)</small>
      <div class="row"><div class="bar"><i style="width:${pct}%"></i></div><span style="font-size:.85rem;font-weight:800">${pct}%</span></div>
      ${sd.canRescue ? '<div class="tip">🛡️ Tu escudo semanal está listo: practica hoy para salvar tu racha sin culpa.</div>' : ''}
      ${editHabit ? `<div style="padding-top:6px;border-top:1px solid var(--line)">
        <small style="display:block;margin-bottom:6px;font-weight:800">Elige tu bloque diario:</small>
        <div class="pillrow">${[5, 15, 30].map((m) => `<button class="chip ${gMin === m ? 'on' : ''}" data-gm="${m}">${m} min</button>`).join('')}</div>
        <small style="display:block;margin:8px 0 6px;font-weight:800">Ancla a una rutina que ya haces:</small>
        <div class="pillrow">${ANCHORS.map((a) => `<button class="chip ${(S.anchor || '☕ Con el café') === a ? 'on' : ''}" data-anc="${esc(a)}">${esc(a)}</button>`).join('')}</div>
        <div class="pillrow" style="margin-top:8px"><button class="chip" id="icsbtn">📅 Agendar en mi calendario (.ics)</button><button class="chip" id="notbtn">🔔 Activar aviso</button></div>
      </div>` : ''}
      <small style="font-weight:800;margin-top:4px">Receta políglota de hoy (3 pasos):</small>
      <div class="recipe">
        <button class="rcp ${S.hab.i ? 'ok' : ''}" id="rcp_i"><b>${S.hab.i ? '✅' : '🎧'} 1. Input</b><span>${recSt ? esc(recSt.t.slice(0, 22)) : 'Historia i+1'}</span></button>
        <button class="rcp ${S.hab.v ? 'ok' : ''}" id="rcp_v"><b>${S.hab.v ? '✅' : '🧠'} 2. Vocab</b><span>${dn ? dn + ' por repasar' : esc(nxtL.t.slice(0, 22))}</span></button>
        <button class="rcp ${S.hab.o ? 'ok' : ''}" id="rcp_o"><b>${S.hab.o ? '✅' : '🗣️'} 3. Hablar</b><span>Shadowing o voz</span></button>
      </div>
      <div class="tip">💬 ${esc(motiv)}</div>
    </div>
    ${S.lang === 'en' ? `<div class='routes'><button class='rt ${R === 'w' ? 'on' : ''}' data-r='w'><b>💼 Vida y trabajo</b><small>Viajes, trabajo, trámites y B2</small></button><button class='rt ${R === 'c' ? 'on' : ''}' data-r='c'><b>🎧 Cultura y redes</b><small>Series, slang, redes y debates</small></button></div>` : ''}
    <div class="seg">
      <button class="btn sec sm" style="width:100%" id="tst">🎯 ${S.level ? 'Nivel: ' + esc(S.level) : 'Test de nivel'}</button>
      <button class="btn sec sm" style="width:100%" id="survBtn">🆘 Kit Top 30 semana 1</button>
    </div>
    ${ne ? `<button class='les' id='nbk'><span class='ic'>📒</span><span><b>Mi cuaderno de errores</b><small>${ne} ${ne > 1 ? 'frases' : 'frase'} con su puente en español</small></span><span>▶</span></button>` : ''}
    ${dn ? `<button class="btn alt" id="rv">🔁 Repasar ${dn} ${dn > 1 ? 'frases' : 'frase'} antes de olvidarlas</button>` : ''}
    ${us.map((u) => `<h2><span>${esc(u.t)}</span><span><span class="badge lv">${esc(u.lv)}</span> <span class="badge">${esc(u.freq)}</span>${u.lv === targetLv ? ' <span class="badge">⭐ Tu nivel</span>' : ''}</span></h2>` + u.ls.map((l) => `<button class="les" data-id="${l.id}"><span class="ic">${l.i}</span><span><b>${esc(l.t)}</b><small>${l.w.length} frases de alta frecuencia</small></span><span>${S.done[l.id] ? '✅' : '▶'}</span></button>`).join('')).join('')}
    ${adHtml()}${navHtml()}${modalHtml()}`;

    bindChrome();
    app.onclick = (e) => {
      if (e.target.closest('#openVoice')) return openVoiceModal();
      const lg = e.target.closest('[data-lang]'); if (lg) { S.lang = lg.dataset.lang; shadowPackId = ''; vlogPromptId = ''; STORE.save(S); return home(); }
      const ac = e.target.closest('[data-acc]'); if (ac) { S.accent = ac.dataset.acc; STORE.save(S); return home(); }
      const b = e.target.closest('.les[data-id]'); if (b) { const l = L().units.flatMap((u) => u.ls).find((x) => x.id === b.dataset.id); if (l) run(l.w, l.id); return; }
      if (e.target.closest('#rv')) return run(sh(due()).slice(0, 8), null);
      if (e.target.closest('#tst')) return test();
      if (e.target.closest('#survBtn')) { curTab = 'puente'; bridgeSec = 'surv'; return renderTab(); }
      if (e.target.closest('#nbk')) return notebook();
      if (e.target.closest('#edhab')) { editHabit = !editHabit; return home(); }
      if (e.target.closest('#icsbtn')) { REM.downloadIcs(S.anchor, S.goalMin); ANALYTICS.track('ics_downloaded', { anchor: S.anchor }); return; }
      if (e.target.closest('#notbtn')) { REM.requestBrowserNotif(); return; }
      const gm = e.target.closest('[data-gm]'); if (gm) { S.goalMin = +gm.dataset.gm; STORE.save(S); return home(); }
      const anc = e.target.closest('[data-anc]'); if (anc) { S.anchor = anc.dataset.anc; STORE.save(S); return home(); }
      if (e.target.closest('#rcp_i') && recSt) return story(recSt.id);
      if (e.target.closest('#rcp_v')) return dn ? run(sh(due()).slice(0, 8), null) : run(nxtL.w, nxtL.id);
      if (e.target.closest('#rcp_o')) { curTab = 'hablar'; return renderTab(); }
      const rt = e.target.closest('[data-r]'); if (rt) { S.route = rt.dataset.r; STORE.save(S); return home(); }
    };
  }

  function mk(w, t, pool) {
    const o = pool.filter((x) => x[0] !== w[0]);
    if (t === 'fill') {
      const ws = w[0].split(' '), c = ws.map((x, i) => i).filter((i) => ws[i].replace(/[^A-Za-zÀ-ÿ]/g, '').length > 2);
      const bi = c.length ? c[(Math.random() * c.length) | 0] : ws.length - 1;
      const ans = ws[bi].replace(/[.,!?¡¿]/g, '');
      const dx = sh(o.flatMap((x) => x[0].replace(/[.,!?¡¿]/g, '').split(' '))).filter((x, i, a) => x.length > 2 && x !== ans && a.indexOf(x) === i).slice(0, 3);
      return { t, w, ans, txt: ws.map((x, i) => (i === bi ? '_____' + (x.match(/[.,!?]+$/) || '') : x)).join(' '), opts: sh([ans, ...dx]) };
    }
    if (t === 'mc') return { t, w, opts: sh([w[1], ...sh(o).slice(0, 3).map((x) => x[1])]) };
    const ws = w[0].split(' '), ex = sh(o.flatMap((x) => x[0].split(' '))).filter((x, i, a) => !ws.includes(x) && a.indexOf(x) === i).slice(0, 3);
    return { t, w, bank: sh([...ws, ...ex]) };
  }

  let Q, qi, okN, id, sel, pick, phase, matchSt;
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
    qi = 0; okN = 0; id = lid; ex();
  }

  function ex() {
    const q = Q[qi]; if (!q) return end('v', '¡Lección completada!');
    sel = null; pick = []; phase = 'check'; const w = q.w;
    if (q.t === 'match') {
      matchSt = { left: sh(q.pairs.map((p, i) => ({ id: i, txt: p[0], w: p }))), right: sh(q.pairs.map((p, i) => ({ id: i, txt: p[1], w: p }))), done: new Set(), selL: null, selR: null };
      return drawMatch(q);
    }
    const body = {
      fill: `<p class='ask'>Completa la frase</p><p class='es'>${esc(w[1])}</p><b class='big'>${esc(q.txt)}</b>${q.opts.map((o) => `<button class='opt' data-v='${esc(o)}'>${esc(o)}</button>`).join('')}`,
      mc: `<p class="ask">Elige la traducción</p><div class="say"><button id="pl" aria-label="Escuchar">🔊</button><b class="big">${esc(w[0])}</b></div>${q.opts.map((o) => `<button class="opt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}`,
      arr: `<p class="ask">Ármalo en ${esc(L().n)}</p><p class="big">${esc(w[1])}</p><div class="ans" id="ans"></div><div class="bank" id="bank"></div>`,
      lis: `<p class="ask">Arma lo que escuchas</p><div class="say"><button id="pl" aria-label="Escuchar">🔊</button><button class="chip" id="slow">🐢 Más lento</button></div><div class="ans" id="ans"></div><div class="bank" id="bank"></div>`,
      spk: `<p class="ask">Di esta frase en voz alta</p><span class="big">${esc(w[0])}</span><p class="es">${esc(w[1])}</p><div class="say"><button id="pl" aria-label="Escuchar">🔊</button><button class="chip" id="slow">🐢 Lento</button></div><button class="btn" id="mic">🎤 Hablar</button><p class="es" style="text-align:center">Tolerancia al error: dilo con ritmo natural sin miedo a equivocarte.</p><button class="lnk" id="sk">No puedo hablar ahora</button>`
    }[q.t];

    app.innerHTML = `<div class="top"><button class="x" id="qx" aria-label="Salir">✕</button><div class="bar"><i style="width:${qi / Q.length * 100}%"></i></div></div><div class="ex">${body}</div><div class="fb" id="fb"><div id="ft"></div><button class="btn" id="go" ${q.t === 'spk' ? 'hidden' : 'disabled'}>Comprobar</button></div>`;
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
      $('#mic').onclick = () => {
        if (!SR) { $('#ft').textContent = 'Tu navegador no tiene reconocimiento de voz aquí. Usa Chrome o practica en Shadowing.'; return; }
        const r = new SR(); activeSR = r; r.lang = langTag();
        r.onresult = (e) => { const t = e.results[0][0].transcript; fin(sim(t, w[0]) >= 0.65, 'Entendimos: “' + t + '”'); };
        r.onerror = () => { $('#mic').textContent = '🎤 No te escuchamos, intenta otra vez'; };
        r.onend = () => { activeSR = null; if (phase === 'check' && $('#mic')) $('#mic').textContent = '🎤 Hablar'; };
        $('#mic').textContent = 'Escuchando…'; try { r.start(); } catch {}
      };
    }
  }

  function drawMatch(q) {
    const m = matchSt;
    app.innerHTML = `<div class="top"><button class="x" id="qx" aria-label="Salir">✕</button><div class="bar"><i style="width:${qi / Q.length * 100}%"></i></div></div><div class="ex"><p class="ask">Relaciona las parejas</p><p class="es">Toca una frase y su significado en español.</p><div class="mgrid"><div class="mcol">${m.left.map((x) => `<button class="mitem ${m.done.has(x.id) ? 'ok' : m.selL === x.id ? 'sel' : ''}" data-ml="${x.id}" ${m.done.has(x.id) ? 'disabled' : ''}>${esc(x.txt)}</button>`).join('')}</div><div class="mcol">${m.right.map((x) => `<button class="mitem ${m.done.has(x.id) ? 'ok' : m.selR === x.id ? 'sel' : ''}" data-mr="${x.id}" ${m.done.has(x.id) ? 'disabled' : ''}>${esc(x.txt)}</button>`).join('')}</div></div></div><div class="fb" id="fb"><div id="ft">${m.done.size}/${q.pairs.length} parejas listas</div><button class="btn" id="go" disabled>Continuar</button></div>`;
    $('#qx').onclick = renderTab;
    const tryPair = () => {
      if (m.selL == null || m.selR == null) return;
      if (m.selL === m.selR) {
        const item = q.pairs[m.selL]; rec(item, true, 'match'); speak(item[0]);
        m.done.add(m.selL); m.selL = null; m.selR = null;
        if (m.done.size === q.pairs.length) {
          okN++; drawMatch(q); $('#fb').className = 'fb ok'; $('#ft').innerHTML = '<b>¡Excelente!</b> Conectaste las 4 parejas por significado.';
          const g = $('#go'); g.disabled = false; g.onclick = () => { qi++; ex(); }; return;
        }
        drawMatch(q);
      } else {
        rec(q.pairs[m.selL], false, 'match');
        const lb = $(`[data-ml="${m.selL}"]`), rb = $(`[data-mr="${m.selR}"]`);
        if (lb) lb.classList.add('err'); if (rb) rb.classList.add('err');
        $('#ft').textContent = 'No coinciden, intenta otra pareja.';
        m.selL = null; m.selR = null;
        setTO(() => { if (Q[qi] === q) drawMatch(q); }, 480);
      }
    };
    $('.mgrid').onclick = (e) => {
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
    if (ok) okN++; else if (!q.retry) Q.push({ ...q, retry: 1, bank: q.bank && sh(q.bank) });
    const fb = $('#fb'); fb.className = 'fb ' + (ok ? 'ok' : 'no');
    const bridge = w[2] ? `<br>🌉 ${esc(w[2])}` : (!ok ? '<br>La volverás a ver al final para fijarla.' : '');
    $('#ft').innerHTML = (ok ? '<b>¡Bien!</b> ' + (q.t === 'arr' ? '' : esc(w[1])) : `<b>Respuesta correcta:</b> ${esc(q.t === 'mc' ? w[1] : w[0])}`) + (extra ? `<br>${esc(extra)}` : '') + bridge;
    const g = $('#go'); g.hidden = false; g.disabled = false; g.textContent = 'Continuar'; g.focus();
  }

  function end(customHab = 'v', customTitle = '¡Práctica completa!') {
    const xp = Math.max(10, okN * 10);
    if (id) S.done[id] = 1;
    const rescued = awardProgress(xp, customHab);
    ANALYTICS.track('session_complete', { lang: S.lang, hab: customHab, id: id || 'custom', xp });
    const gMin = S.goalMin || 15;
    app.innerHTML = `<div class="end"><div style="font-size:4rem">🎉</div><h1>${esc(customTitle)}</h1>${rescued ? '<div class="tip">🛡️ ¡Día de rescate usado! Tu racha sigue viva.</div>' : ''}<div class="sum"><div>+${xp}<small>XP</small></div><div>🔥 ${S.streak}<small>días de racha</small></div><div>⏱️ ${S.dmin || 0}/${gMin}<small>min hoy</small></div></div>${(S.dmin || 0) >= gMin ? '<p>¡Cumpliste tu bloque diario de tiempo!</p>' : `<p>Te faltan ${Math.max(0, gMin - (S.dmin || 0))} min para tu bloque de hoy.</p>`}<button class="btn" id="hm">Continuar</button>${adHtml()}</div>${modalHtml()}`;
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
      app.innerHTML = `<div class="top"><button class="x" id="qx" aria-label="Salir">✕</button><div class="bar"><i style="width:${i / TQ.length * 100}%"></i></div></div><div class="ex"><p class="ask">Completa la frase</p><span class="big">${esc(q[1])}</span>${o.map((t, k) => `<button class="opt" data-k="${k}">${esc(t)}</button>`).join('')}<button class="lnk" data-k="-1">No sé</button></div>`;
      $('#qx').onclick = renderTab;
      $('.ex').onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; if (o[+b.dataset.k] === q[2][0]) sc[q[0]] = (sc[q[0]] || 0) + 1; i++; show(); };
    };
    const res = () => {
      let lv = 'Pre-A1';
      const needed = TQ.length <= 6 ? 1 : 2;
      for (const l of ['A1', 'A2', 'B1', 'B2']) { if ((sc[l] || 0) >= needed) lv = l; else break; }
      S.level = lv; STORE.save(S); ANALYTICS.track('level_test_done', { lang: S.lang, lv });
      app.innerHTML = `<div class="end"><div style="font-size:4rem">🎯</div><h1>Tu nivel: ${lv}</h1><p>${esc(LVM[lv])}</p><button class="btn" id="hm">Ver mi ruta recomendada</button>${adHtml()}</div>`;
      $('#hm').onclick = () => { curTab = 'hoy'; renderTab(); };
    };
    show();
  }

  function tabInput() {
    curTab = 'input';
    const R = S.lang === 'en' ? (S.route || 'w') : '*', i1 = S.level ? LVU[S.level] : 'A1';
    const sts = (L().stories || []).filter((s) => (inputOther || s.r === '*' || s.r === R) && (inputFilter === 'all' || (inputFilter === 'i1' ? s.lv === i1 : s.lv === inputFilter)));
    app.innerHTML = `${headerHtml()}
    <div class="goal"><b>🎧 Input comprensible (${esc(L().n)})</b><small style="color:var(--mut)">Escucha primero sin leer, luego toca palabras resaltadas para deducir por contexto y al final revisa la traducción.</small></div>
    <div class="pillrow">
      ${[['all', 'Todas'], ['i1', '⭐ i+1 (' + i1 + ')'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']].map(([k, lb]) => `<button class="chip ${inputFilter === k ? 'on' : ''}" data-inf="${k}">${esc(lb)}</button>`).join('')}
      ${S.lang === 'en' ? `<button class="chip ${inputOther ? 'on' : ''}" id="inoth">${inputOther ? 'Todas las rutas' : 'Solo mi ruta'}</button>` : ''}
    </div>
    ${sts.length ? sts.map((s) => `<button class='les' data-st='${s.id}'><span class='ic'>${s.i}</span><span><b>${esc(s.t)}</b><small>${esc(s.lv)} · ${esc(s.topic)} · ${s.c.length} mensajes</small></span><span>${S.done[s.id] ? '✅' : '▶'}</span></button>`).join('') : '<div class="card"><small>No hay historias en este filtro. Prueba activar "Todas" o "Todas las rutas".</small></div>'}
    ${adHtml()}${navHtml()}${modalHtml()}`;
    bindChrome();
    app.onclick = (e) => {
      const st = e.target.closest('[data-st]'); if (st) return story(st.dataset.st);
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
    app.innerHTML = `<div class='top'><button class='x' id='qx' aria-label='Salir'>✕</button><h1 style='font-size:1.25rem'>${s.i} ${esc(s.t)} <span class="badge lv">${esc(s.lv)}</span></h1></div>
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
    <div class='chat' id='ch'></div>
    <h2>Frases clave</h2>${s.k.map((p, i) => `<div class='kp'><span><b>${esc(p[0])}</b><br><small>${esc(p[1])}${p[2] ? '<br>🌉 ' + esc(p[2]) : ''}</small></span><button class='chip' data-s='${i}'>Guardar</button></div>`).join('')}
    <div class='seg' style='margin-top:18px'>
      <button class='btn' id='qz'>Comprobar comprensión</button>
      <button class='btn sec' id='shd'>🗣️ Shadowing aquí</button>
    </div>`;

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
        if (n >= s.q.length) { okN = c + 1; id = s.id; return end('i', '¡Historia completada!'); }
        const q = s.q[n];
        app.innerHTML = `<div class='top'><button class='x' id='qx' aria-label='Salir'>✕</button><div class='bar'><i style='width:${n / s.q.length * 100}%'></i></div></div><div class='ex'><p class='ask'>${esc(q[0])}</p>${sh(q.slice(1)).map((t) => `<button class='opt' data-v='${esc(t)}'>${esc(t)}</button>`).join('')}</div>`;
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
    app.innerHTML = `${headerHtml()}
    <div class="seg">
      <button class="btn ${speakMode === 'shadow' ? '' : 'sec'}" id="m_sh">🔁 Estudio de Shadowing</button>
      <button class="btn ${speakMode === 'vlog' ? '' : 'sec'}" id="m_vl">🎙️ Diario de voz</button>
    </div>
    <div id="speakBody"></div>
    ${navHtml()}${modalHtml()}`;
    bindChrome();
    $('#m_sh').onclick = () => { stopMedia(); speakMode = 'shadow'; renderTab(); };
    $('#m_vl').onclick = () => { stopMedia(); speakMode = 'vlog'; renderTab(); };
    if (speakMode === 'shadow') renderShadow(); else renderVlog();
  }

  function renderShadow() {
    const packs = L().shadowPacks || [];
    if (!shadowPackId) shadowPackId = packs[0]?.id || '';
    const pack = getShadowPack();
    if (!pack) { $('#speakBody').innerHTML = '<div class="card">No hay packs disponibles.</div>'; return; }
    const it = pack.items[shadowIdx % pack.items.length];
    let rate = S.rate || 0.9, ecoOn = false, recording = false, transcript = '';
    const body = $('#speakBody');
    const draw = () => {
      body.innerHTML = `<div class="pillrow">
        <select class="chip" id="spsel" aria-label="Elegir pack de shadowing">${packs.map((p) => `<option value="${p.id}" ${shadowPackId === p.id ? 'selected' : ''}>${esc(p.lv)} · ${esc(p.t)}</option>`).join('')}</select>
        <select class="chip" id="stsel" aria-label="Elegir historia para shadowing"><option value="">📖 O desde una historia...</option>${(L().stories || []).map((s) => `<option value="story:${s.id}" ${shadowPackId === 'story:' + s.id ? 'selected' : ''}>${esc(s.lv)} · ${esc(s.t)}</option>`).join('')}</select>
      </div>
      <div class="card">
        <div class="row"><b>${esc(pack.t)}</b><span class="badge">${shadowIdx + 1}/${pack.items.length}</span></div>
        <small style="color:var(--mut)">${esc(pack.d)}</small>
        <div class="stress">${it.stress}</div>
        <p class="es" style="margin:2px 0"><b>Significado:</b> ${esc(it.es)}</p>
        <div class="tip">💡 ${esc(it.tip)}</div>
        <div class="pillrow">${[0.7, 0.9, 1.0].map((r) => `<button class="chip ${rate === r ? 'on' : ''}" data-sr="${r}">${r}x</button>`).join('')}<button class="chip" id="openVoice">🎙️ Voz</button></div>
        <div class="seg">
          <button class="btn" id="s_play">▶ Modelo</button>
          <button class="btn alt" style="margin:0" id="s_eco">${ecoOn ? '⏹ Detener Eco' : '🔁 Modo Eco x3'}</button>
        </div>
        <div id="ecoSt" class="es" style="text-align:center;min-height:1.4em"></div>
        <div class="recbox">
          <button class="btn" style="${recording ? 'background:var(--r)' : ''}" id="s_rec">${recording ? '⏹ Detener grabación' : '🎙️ Grabarme y comparar'}</button>
          ${shadowRecUrl ? `<small style="font-weight:800">Tu voz (compárala con ▶ Modelo):</small><audio controls src="${shadowRecUrl}"></audio>` : ''}
          ${transcript ? `<small>📝 Transcripción aproximada: “${esc(transcript)}”</small>` : ''}
        </div>
        <div class="row" style="margin-top:4px">
          <button class="btn sec sm" id="s_prev">◀ Anterior</button>
          <button class="btn sm" id="s_next">${shadowIdx + 1 >= pack.items.length ? '✓ Terminar bloque (+20 XP)' : 'Siguiente ▶'}</button>
        </div>
      </div>`;

      $('#spsel').onchange = (e) => { shadowPackId = e.target.value; shadowIdx = 0; shadowRecUrl = null; renderShadow(); };
      $('#stsel').onchange = (e) => { if (e.target.value) { shadowPackId = e.target.value; shadowIdx = 0; shadowRecUrl = null; renderShadow(); } };
      body.querySelectorAll('[data-sr]').forEach((b) => b.onclick = () => { rate = +b.dataset.sr; S.rate = rate; STORE.save(S); draw(); });
      if ($('#openVoice')) $('#openVoice').onclick = () => { ecoOn = false; AUDIO.cancel(); openVoiceModal(); };
      $('#s_play').onclick = () => { ecoOn = false; speak(it.en, false, rate); };
      $('#s_eco').onclick = () => {
        if (ecoOn) { ecoOn = false; AUDIO.cancel(); draw(); return; }
        ecoOn = true; let step = 0; $('#s_eco').textContent = '⏹ Detener Eco';
        const runStep = () => {
          if (!ecoOn || step >= 3) { ecoOn = false; if ($('#ecoSt')) $('#ecoSt').textContent = '✓ ¡3 repeticiones listas!'; if ($('#s_eco')) $('#s_eco').textContent = '🔁 Modo Eco x3'; return; }
          if ($('#ecoSt')) $('#ecoSt').textContent = `Ciclo ${step + 1}/3: 👂 Escucha...`;
          speak(it.en, false, rate, () => {
            if (!ecoOn) return;
            if ($('#ecoSt')) $('#ecoSt').textContent = `Ciclo ${step + 1}/3: 🗣️ ¡Repite en voz alta ahora!`;
            setTO(() => { step++; runStep(); }, Math.max(2200, it.en.length * 82));
          });
        }; runStep();
      };
      $('#s_rec').onclick = async () => {
        if (recording) { stopMedia(); recording = false; return; }
        if (!navigator.mediaDevices || !window.MediaRecorder) { $('#ecoSt').textContent = 'Tu navegador no permite grabar audio aquí.'; return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); activeStream = stream;
          const chunks = [], recr = new MediaRecorder(stream); activeRec = recr; recording = true; transcript = '';
          if (SR) { try { const sr = new SR(); activeSR = sr; sr.lang = langTag(); sr.onresult = (e) => { transcript = e.results[0][0].transcript; }; sr.start(); } catch {} }
          recr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
          recr.onstop = () => {
            recording = false; if (shadowRecUrl) URL.revokeObjectURL(shadowRecUrl);
            shadowRecUrl = URL.createObjectURL(new Blob(chunks, { type: recr.mimeType || 'audio/webm' }));
            try { stream.getTracks().forEach((t) => t.stop()); } catch {}
            activeStream = null; activeRec = null; draw();
          };
          recr.start(); draw();
        } catch { $('#ecoSt').textContent = 'Permiso de micrófono denegado o no disponible.'; }
      };
      $('#s_prev').onclick = () => { shadowIdx = (shadowIdx - 1 + pack.items.length) % pack.items.length; shadowRecUrl = null; renderShadow(); };
      $('#s_next').onclick = () => {
        if (shadowIdx + 1 >= pack.items.length) { okN = 2; id = null; return end('o', '¡Bloque de Shadowing completado!'); }
        shadowIdx++; shadowRecUrl = null; renderShadow();
      };
    };
    draw();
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
        <small style="color:var(--mut)">Grábate 20–60 segundos contando algo real en ${esc(L().n)}. Tolerancia total al error: el objetivo es soltarte.</small>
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
            if (vlogUrl) URL.revokeObjectURL(vlogUrl);
            vlogUrl = URL.createObjectURL(new Blob(chunks, { type: recr.mimeType || 'audio/webm' }));
            try { stream.getTracks().forEach((t) => t.stop()); } catch {}
            activeStream = null; activeRec = null; draw();
          };
          recr.start(); draw();
        } catch { $('#v_msg').textContent = 'No pudimos abrir el micrófono. Practica en voz alta y guarda tu sesión.'; }
      };
      $('#v_save').onclick = () => {
        S.vlogs = (S.vlogs || []).concat([{ date: day(), prompt: cur.t, sec: Math.max(secs, 20) }]).slice(-40);
        okN = 2; id = null; end('o', '¡Voz desbloqueada hoy!');
      };
    };
    draw();
  }

  function tabEscenas() {
    curTab = 'escenas';
    const scenes = L().scenes || [];
    app.innerHTML = `${headerHtml()}
    <div class="seg">
      <button class="btn ${sceneMode === 'guided' ? '' : 'sec'}" id="sc_gd">🎭 Escenas guiadas</button>
      <button class="btn ${sceneMode === 'ai' ? '' : 'sec'}" id="sc_ai">🤖 Charla libre IA</button>
    </div>
    ${sceneMode === 'guided'
      ? `<div class="goal"><b>🎭 Escenas interactivas (${esc(L().n)})</b><small style="color:var(--mut)">Conversa turno a turno con personajes reales y recibe feedback inmediato en español.</small></div>
         ${scenes.map((sc) => `<button class="les" data-sc="${sc.id}"><span class="ic">${sc.i}</span><span><b>${esc(sc.t)}</b><small>${esc(sc.lv)} · ${esc(sc.role)} · ${sc.turns.length} turnos</small></span><span>${S.done[sc.id] ? '✅' : '▶'}</span></button>`).join('')}`
      : `<div class="card">
          <div class="row"><b>🤖 Conversación libre con IA</b><span class="badge pro">Fase 2 / Pro</span></div>
          <small style="color:var(--mut)">Elige un personaje y practica escribiendo o hablando. La IA responde en ${esc(L().n)} y te da un tip amable en español sin cortar tu fluidez.</small>
          <select class="in" id="aiScen">${scenes.map((sc) => `<option value="${sc.id}">${esc(sc.lv)} · ${esc(sc.t)} (${esc(sc.role)})</option>`).join('')}</select>
          <button class="btn" id="aiStart">Iniciar conversación IA</button>
        </div>`}
    ${adHtml()}${navHtml()}${modalHtml()}`;
    bindChrome();
    $('#sc_gd').onclick = () => { sceneMode = 'guided'; tabEscenas(); };
    $('#sc_ai').onclick = () => { sceneMode = 'ai'; tabEscenas(); };
    app.onclick = (e) => {
      const sc = e.target.closest('[data-sc]'); if (sc) return playScene(sc.dataset.sc);
      if (e.target.closest('#aiStart')) {
        const selId = $('#aiScen')?.value || scenes[0]?.id;
        return playAiChat(selId);
      }
    };
  }

  function playScene(scId) {
    cleanup(); startSessionTimer();
    const sc = (L().scenes || []).find((x) => x.id === scId); if (!sc) return renderTab();
    let ti = 0, okCount = 0;
    const log = [];
    const drawTurn = () => {
      if (ti >= sc.turns.length) {
        okN = Math.max(1, okCount); id = sc.id;
        return end('o', '¡Escena completada!');
      }
      const tr = sc.turns[ti];
      const opts = sh(tr.opts);
      app.innerHTML = `<div class="top"><button class="x" id="qx" aria-label="Salir">✕</button><div class="bar"><i style="width:${ti / sc.turns.length * 100}%"></i></div></div>
      <div class="ex">
        <p class="es" style="margin:0"><b>${sc.i} ${esc(sc.t)}</b> · ${esc(sc.role)}</p>
        <div class="chat">
          ${log.map((m) => `<div class="msg ${m.side}"><b>${esc(m.txt)}</b>${m.sub ? `<small>${esc(m.sub)}</small>` : ''}</div>`).join('')}
          <div class="msg A cur" id="botMsg"><b>🔊 ${esc(tr.bot)}</b><small>${esc(tr.botEs)}</small></div>
        </div>
        <p class="ask" style="font-size:1.08rem;margin:10px 0">Elige tu respuesta (y dila en voz alta):</p>
        ${opts.map((o, i) => `<button class="opt" data-so="${i}">${esc(o.en)}<small>${esc(o.es)}</small></button>`).join('')}
      </div>
      <div class="fb" id="fb"><div id="ft">Toca la burbuja del personaje para volver a escuchar.</div><button class="btn" id="go" disabled>Continuar</button></div>`;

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
        const fb = $('#fb'); fb.className = 'fb ' + (opt.ok ? 'ok' : 'no');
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
      app.innerHTML = `<div class="top"><button class="x" id="qx" aria-label="Salir">✕</button><h1 style="font-size:1.2rem">🤖 ${esc(sc.t)}</h1></div>
      <p class="es" style="margin:0">${esc(sc.role)} · Nivel ${esc(S.level || sc.lv)}</p>
      <div class="chat" id="aichat">${msgs.map((m, i) => `<div class="msg ${m.side}" data-ai="${i}"><b>${esc(m.txt)}</b>${m.sub ? `<small>${esc(m.sub)}</small>` : ''}${m.tip ? `<small>🌉 ${esc(m.tip)}</small>` : ''}</div>`).join('')}</div>
      ${suggested.length ? `<small style="color:var(--mut);font-weight:800">Ideas rápidas para responder:</small><div class="pillrow">${suggested.map((s) => `<button class="chip" data-sug="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
      <div class="row" style="margin-top:8px">
        <input class="in" style="margin:0" id="aiin" placeholder="Escribe en ${esc(L().n)}..." ${busy ? 'disabled' : ''}>
        <button class="btn sm" id="aimic" title="Dictar por voz" ${busy ? 'disabled' : ''}>🎤</button>
        <button class="btn sm" id="aisend" ${busy ? 'disabled' : ''}>${busy ? '...' : 'Enviar'}</button>
      </div>
      <div id="aist" class="es">${esc(statusMsg)}</div>
      <button class="btn alt" id="aiend" style="margin-top:10px">Terminar conversación (+20 XP)</button>`;

      $('#qx').onclick = renderTab;
      $('#aiend').onclick = () => { okN = 2; id = null; end('o', '¡Conversación completada!'); };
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
          body: JSON.stringify({
            message: txt,
            history: history.slice(-6),
            scenario: sc.aiPersona || sc.t,
            level: S.level || sc.lv,
            lang: S.lang
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.fallback) {
          busy = false;
          return draw(data.hint || 'La charla libre con IA requiere desplegar en Vercel con GEMINI_API_KEY. Mientras tanto usa las Escenas guiadas.');
        }
        msgs.push({ side: 'A', txt: data.reply, sub: data.translationEs, tip: data.tipEs });
        history.push({ role: 'model', text: data.reply });
        suggested = Array.isArray(data.suggestedReplies) ? data.suggestedReplies : [];
        busy = false;
        speak(data.reply);
        draw('');
      } catch {
        busy = false;
        draw('Sin conexión al servidor de IA (/api/chat). En local o sin GEMINI_API_KEY usa Escenas guiadas.');
      }
    };
    speak(msgs[0].txt);
    draw('');
  }

  function tabPuente() {
    curTab = 'puente'; startSessionTimer();
    const lang = L();
    app.innerHTML = `${headerHtml()}
    <div class="goal"><b>🌉 Puente Español → ${esc(lang.n)}</b><small style="color:var(--mut)">Usa lo que ya sabes en español para multiplicar vocabulario y evitar falsos amigos.</small></div>
    <div class="pillrow">
      <button class="chip ${bridgeSec === 'cog' ? 'on' : ''}" data-bs="cog">✨ Cognados</button>
      <button class="chip ${bridgeSec === 'ff' ? 'on' : ''}" data-bs="ff">⚠️ Falsos amigos</button>
      <button class="chip ${bridgeSec === 'chp' ? 'on' : ''}" data-bs="chp">🔄 Cambios de chip</button>
      <button class="chip ${bridgeSec === 'surv' ? 'on' : ''}" data-bs="surv">🆘 Top 30</button>
    </div>
    <div id="bBody"></div>
    ${adHtml()}${navHtml()}${modalHtml()}`;
    bindChrome();
    document.querySelectorAll('[data-bs]').forEach((b) => b.onclick = () => { bridgeSec = b.dataset.bs; tabPuente(); });
    const bb = $('#bBody');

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
      bb.innerHTML = chps.map((c) => `<div class="card"><b>${esc(c.t)}</b><small>🇪🇸 ${esc(c.es)} → <b>${esc(c.en)}</b></small><small style="color:var(--mut)">${esc(c.why)}</small><div class="row"><button class="chip" data-sp="${esc(c.en.replace(/\//g, '.'))}">🔊 Escuchar</button><button class="btn sm" data-lid="${c.lid}">Practicar esto ▶</button></div></div>`).join('');
      bb.querySelectorAll('[data-sp]').forEach((b) => b.onclick = () => speak(b.dataset.sp));
      bb.querySelectorAll('[data-lid]').forEach((b) => b.onclick = () => { const l = lang.units.flatMap((u) => u.ls).find((x) => x.id === b.dataset.lid); if (l) run(l.w, l.id); });
    } else {
      const surv = lang.survival || [];
      bb.innerHTML = `<div class="card"><b>🆘 Kit de Supervivencia (Semana 1)</b><small style="color:var(--mut)">Las frases comodín que más rendimiento dan desde el día 1. Toca cualquiera para oírla o practícalas en bloque.</small><button class="btn sm" id="survRun">Practicar este kit ahora ▶</button></div>` +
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
    app.innerHTML = `<div class='top'><button class='x' id='qx' aria-label='Volver'>✕</button><h1 style='font-size:1.35rem'>📒 Mi cuaderno de errores</h1></div>${it.length ? `<p class='es'>Tus frases más difíciles, con la regla puente que te ayuda a recordarlas.</p><button class='btn alt' id='pe'>Practicar mis errores principales</button>` : `<p>Aún no tienes errores guardados. Cuando falles una frase, aparecerá aquí con su explicación.</p>`}${it.map(({ w, r }, i) => { const x = Object.entries(r.x || {}).sort((a, b) => b[1] - a[1])[0]; return `<div class='kp'><span><b>${esc(w[0])}</b><br><small>${esc(w[1])}${w[2] ? '<br>🌉 ' + esc(w[2]) : ''}<br>Fallos: ${r.n}${x ? '. Te cuesta más: ' + (nm[x[0]] || x[0]) : ''}${r.b >= 3 ? '. ¡Ya casi la dominas!' : ''}</small></span><button class='chip' data-p='${i}' aria-label='Escuchar'>🔊</button></div>`; }).join('')}`;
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

    app.innerHTML = `<div class='top'><button class='x' id='qx' aria-label='Volver'>✕</button><h1 style='font-size:1.35rem'>👤 Mi cuenta y progreso</h1></div>
    <div class='goal'>
      <b>${mode === 'supabase' ? '☁️ Sincronizado en la nube (' + esc(user?.email || 'Supabase') + ')' : mode === 'claude' ? '☁️ Sincronizado con Claude' : '📱 Guardado local en este dispositivo'}</b>
      <small style="color:var(--mut)">${mode === 'supabase' ? 'Tu progreso se fusiona automáticamente entre celular y PC sin sobrescribirse.' : 'Puedes usar Dilo gratis sin registro y transferir tu avance con tu código o activar Supabase en config.js.'}</small>
    </div>
    ${sbOn ? `<div class="card">
      ${user ? `<b>Sesión activa: ${esc(user.email || 'Usuario')}</b><div class="seg"><button class="btn sm" id="sbSync">↻ Sincronizar ahora</button><button class="btn sec sm" id="sbOut">Cerrar sesión</button></div>`
      : `<b>Cuenta en la nube (gratis)</b>
         <button class="btn alt" id="sbGoogle">Continuar con Google</button>
         <input class="in" id="sbEmail" type="email" placeholder="Tu correo electrónico">
         <input class="in" id="sbPass" type="password" placeholder="Contraseña (mín. 6 caracteres)">
         <div class="seg"><button class="btn sm" id="sbIn">Entrar</button><button class="btn sec sm" id="sbUp">Crear cuenta</button></div>
         <button class="lnk" id="sbRec">Olvidé mi contraseña</button>`}
      <div id="sbMsg" class="es"></div>
    </div>` : ''}
    ${(() => { const vi = AUDIO.getSelectedVoiceInfo(langTag(), S); return `<div class="card">
      <div class="row"><b>🎙️ Voz del narrador</b><span class="badge">${vi.isNeural ? 'Neural HD' : 'Dispositivo'}</span></div>
      <small id="accVoiceInfo" style="color:var(--mut)">${vi.isNeural ? '✨ Neural HD (gratis)' : '📱 Voz del dispositivo'} · Principal: <b>${esc(vi.primaryName)}</b> · Diálogos: <b>${esc(vi.primaryName)} + ${esc(vi.partnerName)}</b></small>
      <div class="seg"><button class="btn sec sm" id="accVoiceTest">🔊 Probar voz</button><button class="btn sm" id="openVoice">Cambiar voz</button></div>
    </div>`; })()}
    <div class="card">
      <div class="row"><b>✨ Dilo Pro</b><span class="badge pro">${S.pro ? 'Activo' : 'Opcional'}</span></div>
      <small style="color:var(--mut)"><b>Gratis siempre:</b> 600+ frases (A1–B2), 30 historias i+1, voces neurales HD, Shadowing, Diario de voz, Puente ES→EN, PT y FR.<br><b>Dilo Pro:</b> Conversación libre con IA ilimitada y sin anuncios.</small>
      ${window.DILO_CONFIG?.proCheckoutUrl ? `<a class="btn" style="text-align:center;text-decoration:none" href="${esc(window.DILO_CONFIG.proCheckoutUrl)}" target="_blank" rel="noopener">Conocer Dilo Pro</a>` : '<small style="color:var(--mut)">Próximamente al activar pasarela de pago en config.js.</small>'}
    </div>
    <div class="card">
      <b>📊 Tu resumen de aprendizaje</b>
      <div class="sum" style="margin:6px 0">
        <div>${doneCount}<small>completadas</small></div>
        <div>${daysOral}<small>días hablando</small></div>
        <div>${ev.total}<small>eventos</small></div>
      </div>
      ${REM.canInstall() ? '<button class="btn" id="pwaBtn">📲 Instalar Dilo como App</button>' : ''}
    </div>
    <h2>Tu nombre</h2><input class='in' id='nm' maxlength='24' placeholder='Cómo te llamamos'>
    <h2>Pasar progreso con código portable</h2>
    <button class='btn' id='cp'>Copiar mi código de progreso</button>
    <p class='es'>Pega el código en otro dispositivo para combinar tus avances sin perder progreso.</p>
    <textarea class='in' id='rs' rows='3' placeholder='Pega aquí tu código'></textarea>
    <button class='btn alt' id='rb'>Restaurar / combinar progreso</button><div id='am' role='status'></div>
    <button class='lnk' id='rm'>Borrar todo mi progreso</button>
    <div class="footer-links"><a href="./privacy.html">Privacidad</a><a href="./terms.html">Términos de uso</a></div>`;

    $('#nm').value = S.name || '';
    $('#nm').onchange = (e) => { S.name = e.target.value.trim().slice(0, 24); STORE.save(S); };
    $('#qx').onclick = renderTab;
    const msg = (t) => { $('#am').textContent = t; };
    if ($('#openVoice')) $('#openVoice').onclick = openVoiceModal;
    if ($('#accVoiceTest')) $('#accVoiceTest').onclick = () => { const vi = AUDIO.getSelectedVoiceInfo(langTag(), S); const list = AUDIO.getNeuralVoices(langTag()); const vObj = list.find((v) => v.id === vi.primaryId) || list[0]; speak(vObj ? vObj.sample : 'Hello from Dilo!', false, S.rate || 0.9); };
    if ($('#pwaBtn')) $('#pwaBtn').onclick = () => REM.promptInstall();

    if (sbOn) {
      const sm = (t) => { if ($('#sbMsg')) $('#sbMsg').textContent = t; };
      if ($('#sbGoogle')) $('#sbGoogle').onclick = () => STORE.signInWithGoogle();
      if ($('#sbIn')) $('#sbIn').onclick = async () => { try { sm('Entrando...'); await STORE.signIn($('#sbEmail').value.trim(), $('#sbPass').value); S = STORE.load(); applyTheme(); account(); } catch (err) { sm(err.message); } };
      if ($('#sbUp')) $('#sbUp').onclick = async () => { try { sm('Creando cuenta...'); await STORE.signUp($('#sbEmail').value.trim(), $('#sbPass').value); S = STORE.load(); sm('Revisa tu correo para confirmar o entra si ya inició sesión.'); } catch (err) { sm(err.message); } };
      if ($('#sbRec')) $('#sbRec').onclick = async () => { try { await STORE.resetPassword($('#sbEmail').value.trim()); sm('Te enviamos un correo para cambiar tu contraseña.'); } catch (err) { sm(err.message); } };
      if ($('#sbSync')) $('#sbSync').onclick = async () => { sm('Sincronizando...'); await STORE.syncSupabase(); S = STORE.load(); sm('✓ Progreso combinado con la nube.'); };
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
      if (mode && ['shadow', 'vlog'].includes(mode)) speakMode = mode;
      const tab = p.get('tab');
      if (tab && ['hoy', 'input', 'hablar', 'escenas', 'puente'].includes(tab)) curTab = tab;
      const st = p.get('story');
      if (st && (L().stories || []).some((x) => x.id === st)) return story(st);
      const sc = p.get('scene');
      if (sc && (L().scenes || []).some((x) => x.id === sc)) return playScene(sc);
    } catch {}
    renderTab();
  }

  STORE.initCloud(() => {
    S = STORE.load(); applyTheme(); syncDayState();
    if ($('.logo')) renderTab();
  });

  addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const g = $('#go');
      if (g && !g.disabled && !g.hidden) { e.preventDefault(); g.click(); }
    }
  });

  window.DILO_APP = { norm, esc, renderTab, applyDeepLinks };
  applyDeepLinks();
})();
