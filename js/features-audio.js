(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FD = () => window.DILO_FEAT_DATA || {};
  const SS = () => window.DILO_SOUNDSCAPE;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  let noiseIdx = 0, noiseOk = 0, noiseLevel = 0.2, noiseScene = 'cafe';
  let rampIdx = 0, rampSpeed = 0.72, rampOk = 0;
  let blindDlgIdx = 0, blindTurnIdx = 0, blindOk = 0, blindRevealed = false, blindLog = [];
  let pairIdx = 0, pairChoice = 0, pairPicked = null, pairOk = 0, pairTotal = 0;
  let hfIdx = 0, hfListening = false, hfPlaying = false;
  let nightIdx = 0, nightLine = -1, nightPlaying = false, nightMins = 10, nightRemSec = 0, nightTimerIv = null;

  function pickWordForPair(pair) {
    pairChoice = Math.random() < 0.5 ? 0 : 1;
    pairPicked = null;
    return pairChoice === 0 ? pair.a : pair.b;
  }

  // #1 Ruido de fondo realista
  function renderNoiseDrill(container, ctx) {
    const drills = FD().noiseDrills || [];
    const cur = drills[noiseIdx % drills.length];
    if (!cur) { container.innerHTML = '<div class="card">Sin ejercicios de ruido.</div>'; return; }
    let answered = false;

    const draw = () => {
      const pctNoise = Math.round(noiseLevel * 100);
      const playing = SS()?.isPlaying();
      container.innerHTML = `<div class="goal">
        <div class="row"><b>☕ #1 Comprensión con ruido real</b><span class="badge">${noiseIdx % drills.length + 1}/${drills.length}</span></div>
        <small style="color:var(--mut)">Audio ambiental generado en el navegador (cafetería, aeropuerto o lluvia) sin archivos externos. Sube de a poco para entrenar tu oído en la vida real.</small>
      </div>
      <div class="card">
        <div class="pillrow">
          ${[['cafe', '☕ Cafetería'], ['airport', '✈️ Aeropuerto'], ['rain', '🌧️ Lluvia']].map(([k, lb]) => `<button class="chip ${noiseScene === k ? 'on' : ''}" data-nsc="${k}">${lb}</button>`).join('')}
        </div>
        <div class="row" style="gap:10px">
          <button class="btn sm ${playing ? 'alt' : 'sec'}" id="nsToggle">${playing ? '⏹ Pausar ambiente' : '🔊 Activar ambiente'}</button>
          <div style="flex:1">
            <small style="display:block;font-weight:800">Nivel de ruido: ${pctNoise}%</small>
            <input type="range" id="nsVol" min="10" max="85" value="${pctNoise}" style="width:100%">
          </div>
        </div>
        <div class="say" style="margin:6px 0 4px">
          <button id="nsPlay" aria-label="Escuchar frase">${ctx.ART.icon('volume', 20)}</button>
          <div>
            <b>Escucha el audio entre el ruido</b>
            <small style="display:block;color:var(--mut)">Luego responde qué entendiste.</small>
          </div>
        </div>
        <p class="ask" style="font-size:1.05rem;margin:4px 0">${esc(cur.q)}</p>
        <div id="nsOpts">${ctx.sh(cur.opts).map((o, i) => `<button class="opt" data-no="${esc(o)}"><span class="keycap">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}</div>
        <div id="nsFb" class="es"></div>
      </div>`;

      container.querySelectorAll('[data-nsc]').forEach((b) => b.onclick = () => {
        noiseScene = b.dataset.nsc;
        if (SS()?.isPlaying()) SS().start(noiseScene, noiseLevel);
        draw();
      });
      $('#nsToggle', container).onclick = () => {
        if (SS()?.isPlaying()) SS().stop();
        else SS()?.start(noiseScene, noiseLevel);
        draw();
      };
      $('#nsVol', container).oninput = (e) => {
        noiseLevel = Number(e.target.value) / 100;
        SS()?.setLevel(noiseLevel);
        const lbl = e.target.previousElementSibling;
        if (lbl) lbl.textContent = `Nivel de ruido: ${e.target.value}%`;
      };
      $('#nsPlay', container).onclick = () => {
        if (!SS()?.isPlaying()) SS()?.start(noiseScene, noiseLevel);
        ctx.speak(cur.audio, false, ctx.S.rate || 0.95);
        const tog = $('#nsToggle', container);
        if (tog) { tog.className = 'btn sm alt'; tog.textContent = '⏹ Pausar ambiente'; }
      };
      container.querySelectorAll('[data-no]').forEach((b) => b.onclick = () => {
        if (answered) return;
        answered = true;
        const ok = b.dataset.no === cur.opts[0];
        if (ok) { noiseOk++; noiseLevel = Math.min(0.8, +(noiseLevel + 0.12).toFixed(2)); SS()?.setLevel(noiseLevel); }
        b.classList.add('sel');
        $('#nsFb', container).innerHTML = `${ok ? '<b style="color:var(--g)">✓ ¡Bien captado entre el ruido!</b>' : `<b style="color:var(--r)">Respuesta: ${esc(cur.opts[0])}</b>`}<br><small>“${esc(cur.audio)}”</small><br><small style="color:var(--mut)">${esc(cur.es)}</small><div style="margin-top:8px"><button class="btn sm" id="nsNext">Siguiente audio (+15 XP) ▶</button></div>`;
        $('#nsNext', container).onclick = () => {
          noiseIdx++;
          if (noiseIdx % 4 === 0) ctx.awardProgress(15, 'i');
          renderNoiseDrill(container, ctx);
        };
      });
      ctx.ART.hydrateIcons();
    };
    draw();
  }

  // #2 Velocidad creciente
  function renderSpeedRamp(container, ctx) {
    const drills = FD().noiseDrills || [];
    const cur = drills[rampIdx % drills.length];
    if (!cur) return;
    let answered = false;

    const speedPct = Math.round(((rampSpeed - 0.65) / 0.55) * 100);
    container.innerHTML = `<div class="goal">
      <div class="row"><b>⚡ #2 Velocidad creciente</b><span class="badge lv">${rampSpeed.toFixed(2)}x</span></div>
      <small style="color:var(--mut)">Empieza lento (0.72x) y acelera +0.1x con cada acierto hasta llegar a ritmo nativo rápido (1.15x).</small>
      <progress class="progress progress-primary w-full dilo-prog" value="${Math.max(5, Math.min(100, speedPct))}" max="100"></progress>
    </div>
    <div class="card">
      <div class="say">
        <button id="spPlay" aria-label="Escuchar">${ctx.ART.icon('play', 20)}</button>
        <div><b>Escucha a ${rampSpeed.toFixed(2)}x</b><small style="display:block;color:var(--mut)">Aciertos seguidos: ${rampOk}</small></div>
      </div>
      <p class="ask" style="font-size:1.05rem">${esc(cur.q)}</p>
      ${ctx.sh(cur.opts).map((o, i) => `<button class="opt" data-ro="${esc(o)}"><span class="keycap">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}
      <div id="spFb" class="es"></div>
    </div>`;

    $('#spPlay', container).onclick = () => ctx.speak(cur.audio, false, rampSpeed);
    container.querySelectorAll('[data-ro]').forEach((b) => b.onclick = () => {
      if (answered) return;
      answered = true;
      const ok = b.dataset.ro === cur.opts[0];
      if (ok) {
        rampOk++;
        rampSpeed = Math.min(1.15, +(rampSpeed + 0.1).toFixed(2));
      } else {
        rampOk = 0;
        rampSpeed = Math.max(0.7, +(rampSpeed - 0.08).toFixed(2));
      }
      b.classList.add('sel');
      $('#spFb', container).innerHTML = `${ok ? `<b style="color:var(--g)">✓ ¡Subimos a ${rampSpeed.toFixed(2)}x!</b>` : `<b style="color:var(--r)">Bajamos un poco a ${rampSpeed.toFixed(2)}x</b> · Era: ${esc(cur.opts[0])}`}<br><small>“${esc(cur.audio)}”</small><div style="margin-top:8px"><button class="btn sm" id="spNext">Siguiente ▶</button></div>`;
      $('#spNext', container).onclick = () => {
        rampIdx++;
        if (ok) ctx.awardProgress(10, 'i');
        renderSpeedRamp(container, ctx);
      };
    });
    ctx.ART.hydrateIcons();
  }

  // #3 Conversación a ciegas
  function renderBlindChat(container, ctx) {
    const list = FD().blindDialogues || [];
    const dlg = list[blindDlgIdx % list.length];
    if (!dlg) return;
    const tr = dlg.turns[blindTurnIdx];

    if (!tr) {
      ctx.awardProgress(25, 'o');
      ctx.ART.confetti();
      container.innerHTML = `<div class="card" style="text-align:center;align-items:center">
        ${ctx.ART.mascot('celebrate', 76)}
        <b>🎧 ¡Conversación a ciegas superada!</b>
        <small style="color:var(--mut)">Entendiste y respondiste ${dlg.turns.length} turnos solo con tu oído.</small>
        <button class="btn" id="bdAgain">Probar otra conversación</button>
      </div>`;
      $('#bdAgain', container).onclick = () => { blindDlgIdx = (blindDlgIdx + 1) % list.length; blindTurnIdx = 0; blindOk = 0; blindLog = []; blindRevealed = false; renderBlindChat(container, ctx); };
      return;
    }

    container.innerHTML = `<div class="goal">
      <div class="row"><b>🙈 #3 Conversación a ciegas</b><span class="badge">${dlg.icon} ${blindTurnIdx + 1}/${dlg.turns.length}</span></div>
      <small style="color:var(--mut)">Solo audio, sin texto hasta que respondas. Entrena tu oído sin apoyarte en la lectura.</small>
    </div>
    <div class="card">
      <div class="row"><b>${esc(dlg.t)}</b><select class="chip" id="bdSel" aria-label="Elegir escena a ciegas">${list.map((d, i) => `<option value="${i}" ${i === blindDlgIdx % list.length ? 'selected' : ''}>${d.icon} ${esc(d.t)}</option>`).join('')}</select></div>
      <div class="blind-stage">
        <div class="say" style="justify-content:center;margin:4px 0">
          <button id="bdPlay" aria-label="Escuchar turno">${ctx.ART.icon('volume', 22)}</button>
          <button class="chip" id="bdSlow">🐢 Más lento</button>
        </div>
        <div class="es" style="text-align:center;margin:2px 0">${blindRevealed ? `<b>“${esc(tr.bot)}”</b><br><small>${esc(tr.botEs)}</small>` : '🤫 Audio oculto — escucha primero sin leer'}</div>
      </div>
      <div class="tip">💡 Pista: ${esc(tr.hint)}</div>
      <button class="btn ok" id="bdMic">${ctx.ART.icon('mic', 18)} Responder hablando</button>
      <div id="bdWave"></div>
      <div id="bdLive" class="live-asr"></div>
      <div id="bdPron"></div>
      <details style="margin-top:4px">
        <summary class="lnk" style="cursor:pointer">Sin micrófono ahora / Ver opciones habladas</summary>
        <div class="pillrow" style="margin-top:6px">${tr.suggestions.map((sg, i) => `<button class="chip" data-bds="${i}">🗣️ ${esc(sg)}</button>`).join('')}</div>
      </details>
      ${blindRevealed ? `<button class="btn" id="bdNext">Siguiente turno ▶</button>` : ''}
    </div>`;

    $('#bdSel', container).onchange = (e) => { blindDlgIdx = +e.target.value; blindTurnIdx = 0; blindRevealed = false; renderBlindChat(container, ctx); };
    $('#bdPlay', container).onclick = () => ctx.speak(tr.bot, false, ctx.S.rate || 0.9);
    $('#bdSlow', container).onclick = () => ctx.speak(tr.bot, true);
    container.querySelectorAll('[data-bds]').forEach((b) => b.onclick = () => {
      const sTxt = tr.suggestions[+b.dataset.bds];
      ctx.speak(sTxt);
      blindOk++; blindRevealed = true;
      renderBlindChat(container, ctx);
    });
    $('#bdMic', container).onclick = () => {
      if (!SR) {
        $('#bdLive', container).textContent = 'Tu navegador no soporta reconocimiento de voz; usa las opciones habladas abajo.';
        return;
      }
      const r = new SR(); ctx.setActiveSR(r); r.lang = ctx.langTag(); r.maxAlternatives = 3; r.interimResults = true;
      let finalAlts = [], lastInt = '', done = false;
      const wBox = $('#bdWave', container);
      if (wBox) wBox.innerHTML = '<div class="wave"><i></i><i></i><i></i><i></i><i></i></div>';
      const iv = ctx.setIV(() => wBox?.querySelectorAll('.wave i').forEach((bar) => bar.style.height = (25 + Math.random() * 75) + '%'), 140);
      const finish = () => {
        if (done) return;
        clearInterval(iv); if (wBox) wBox.innerHTML = '';
        const alts = finalAlts.length ? finalAlts : (lastInt ? [lastInt] : []);
        if (!alts.length) return;
        done = true;
        const res = ctx.renderPronResult(tr.target, alts, $('#bdPron', container), ctx.S.lang);
        if (res) ctx.recordPronScore(res.score);
        blindRevealed = true;
        if (!$('#bdNext', container)) {
          const nb = document.createElement('button');
          nb.className = 'btn'; nb.id = 'bdNext'; nb.textContent = 'Siguiente turno ▶';
          nb.onclick = () => { blindTurnIdx++; blindRevealed = false; renderBlindChat(container, ctx); };
          $('#bdPron', container)?.after(nb);
        }
      };
      r.onresult = (e) => {
        const r0 = e.results[e.results.length - 1];
        lastInt = r0[0]?.transcript || '';
        if ($('#bdLive', container)) $('#bdLive', container).textContent = lastInt ? `“${lastInt}”` : '';
        if (r0.isFinal) { finalAlts = [...r0].map((a) => a.transcript); finish(); }
      };
      r.onerror = () => { clearInterval(iv); if (wBox) wBox.innerHTML = ''; };
      r.onend = () => { if (!done) finish(); };
      $('#bdMic', container).textContent = '🎙️ Escuchando... responde ahora';
      try { r.start(); } catch {}
    };
    if ($('#bdNext', container)) $('#bdNext', container).onclick = () => { blindTurnIdx++; blindRevealed = false; renderBlindChat(container, ctx); };
    ctx.speak(tr.bot, false, ctx.S.rate || 0.9);
    ctx.ART.hydrateIcons();
  }

  // #4 Pares mínimos
  function renderMinimalPairs(container, ctx) {
    const langKey = ctx.S.lang || 'en';
    const pairs = FD().minimalPairs?.[langKey] || FD().minimalPairs?.en || [];
    const cur = pairs[pairIdx % pairs.length];
    if (!cur) return;
    if (pairPicked === null) pickWordForPair(cur);
    const targetWord = pairChoice === 0 ? cur.a : cur.b;

    const draw = () => {
      const done = pairPicked !== null;
      const isOk = pairPicked === pairChoice;
      container.innerHTML = `<div class="goal">
        <div class="row"><b>👂 #4 Pares mínimos (${esc(ctx.L().n)})</b><span class="badge">${pairOk}/${pairTotal || 0} aciertos</span></div>
        <small style="color:var(--mut)">Entrena el oído para distinguir sonidos que suenan casi iguales en español (ship/sheep, pan/pen, full/fool).</small>
      </div>
      <div class="card">
        <div class="say" style="justify-content:center;margin:6px 0">
          <button id="mpPlay" aria-label="Escuchar palabra">${ctx.ART.icon('volume', 22)}</button>
          <button class="chip" id="mpSlow">🐢 Despacio</button>
        </div>
        <p class="ask" style="text-align:center;margin:2px 0 8px">¿Cuál de las dos palabras escuchaste?</p>
        <div class="seg">
          <button class="opt ${done && pairChoice === 0 ? 'sel' : ''}" data-mp="0" style="justify-content:center;flex-direction:column;text-align:center">
            <b style="font-size:1.35rem">${esc(cur.a)}</b>
            ${done ? `<small>${esc(cur.ipaA)} · ${esc(cur.esA)}</small>` : '<small>Opción 1</small>'}
          </button>
          <button class="opt ${done && pairChoice === 1 ? 'sel' : ''}" data-mp="1" style="justify-content:center;flex-direction:column;text-align:center">
            <b style="font-size:1.35rem">${esc(cur.b)}</b>
            ${done ? `<small>${esc(cur.ipaB)} · ${esc(cur.esB)}</small>` : '<small>Opción 2</small>'}
          </button>
        </div>
        ${done ? `<div class="alert dilo-alert ${isOk ? '' : 'warn'}">${isOk ? '✅ ¡Oído fino!' : `❌ Sonó <b>${esc(targetWord)}</b> (${esc(pairChoice === 0 ? cur.esA : cur.esB)})`}</div>
          <div class="tip">💡 ${esc(cur.tip)}</div>
          <div class="seg">
            <button class="chip" id="mpCmpA" style="justify-content:center">🔊 ${esc(cur.a)}</button>
            <button class="chip" id="mpCmpB" style="justify-content:center">🔊 ${esc(cur.b)}</button>
          </div>
          <button class="btn" id="mpNext">Siguiente par ▶</button>` : ''}
      </div>`;

      $('#mpPlay', container).onclick = () => ctx.speak(targetWord, false, ctx.S.rate || 0.9);
      $('#mpSlow', container).onclick = () => ctx.speak(targetWord, true);
      container.querySelectorAll('[data-mp]').forEach((b) => b.onclick = () => {
        if (done) return;
        pairPicked = +b.dataset.mp;
        pairTotal++;
        if (pairPicked === pairChoice) {
          pairOk++;
          if (pairOk % 4 === 0) ctx.awardProgress(15, 'i');
        }
        draw();
      });
      if ($('#mpCmpA', container)) $('#mpCmpA', container).onclick = () => ctx.speak(cur.a, true);
      if ($('#mpCmpB', container)) $('#mpCmpB', container).onclick = () => ctx.speak(cur.b, true);
      if ($('#mpNext', container)) $('#mpNext', container).onclick = () => {
        pairIdx++;
        pairPicked = null;
        renderMinimalPairs(container, ctx);
      };
      ctx.ART.hydrateIcons();
    };
    draw();
    ctx.speak(targetWord, false, ctx.S.rate || 0.9);
  }

  // #5 Trabalenguas semanal
  async function syncTwisterScore(ctx, weekKey, score) {
    try {
      const store = window.DILO_STORE;
      if (!store || store.getCloudMode() !== 'supabase') return;
      const user = store.getUser();
      const headers = store.getAuthHeaders && store.getAuthHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' });
      const cfg = window.DILO_CONFIG || {};
      if (!user?.id || !headers || !cfg.supabaseUrl) return;
      await fetch(`${cfg.supabaseUrl}/rest/v1/twister_scores`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          week_key: weekKey,
          user_id: user.id,
          display_name: (ctx.S.name || user.email?.split('@')[0] || 'Estudiante').slice(0, 24),
          avatar_emoji: ctx.S.avatar || '🦜',
          score: Math.round(score)
        })
      });
    } catch {}
  }

  async function fetchTwisterBoard(ctx, weekKey) {
    const cfg = window.DILO_CONFIG || {};
    const myBest = ctx.S.twisterBest?.[weekKey] || 0;
    const myName = (ctx.S.name || window.DILO_STORE?.getUser()?.email?.split('@')[0] || 'Tú').slice(0, 24);
    let rows = [];
    try {
      if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
        const res = await fetch(`${cfg.supabaseUrl}/rest/v1/twister_scores?week_key=eq.${encodeURIComponent(weekKey)}&select=user_id,display_name,avatar_emoji,score&order=score.desc&limit=10`, {
          headers: { apikey: cfg.supabaseAnonKey }
        });
        if (res.ok) rows = await res.json();
      }
    } catch {}
    const list = (Array.isArray(rows) ? rows : []).map((r) => ({ name: r.display_name, avatar: r.avatar_emoji || '🦜', score: r.score || 0, isMe: r.user_id === window.DILO_STORE?.getUser()?.id }));
    if (myBest > 0 && !list.some((x) => x.isMe)) list.push({ name: myName, avatar: ctx.S.avatar || '🦜', score: myBest, isMe: true });
    const refs = [['Sofía M.', '🦊', 91], ['Mateo R.', '🚀', 84], ['Valentina C.', '🦉', 76]];
    for (const [n, a, sc] of refs) {
      if (list.length < 5) list.push({ name: n, avatar: a, score: sc, isRef: true });
    }
    return list.sort((a, b) => b.score - a.score).slice(0, 6);
  }

  function renderWeeklyTwister(container, ctx) {
    const list = FD().tongueTwisters || [];
    const wk = ctx.isoWeek();
    const wkNum = parseInt(wk.split('-W')[1] || '1', 10);
    const tt = list[wkNum % list.length];
    if (!tt) return;
    const myBest = ctx.S.twisterBest?.[wk] || 0;

    container.innerHTML = `<div class="goal">
      <div class="row"><b>👅 #5 Trabalenguas semanal</b><span class="badge lv">${esc(wk)} · Foco: ${esc(tt.focus)}</span></div>
      <small style="color:var(--mut)">Un reto común para toda la comunidad. Tu mejor puntaje entra al podio de la semana.</small>
    </div>
    <div class="card">
      <div class="stress" style="font-size:1.2rem">${esc(tt.text)}</div>
      <small style="color:var(--mut)">${esc(tt.es)}</small>
      <div class="tip">💡 ${esc(tt.tip)}</div>
      <div class="seg">
        <button class="btn sec" id="ttSlow">🐢 Lento</button>
        <button class="btn" id="ttFast">▶ Natural</button>
      </div>
      <button class="btn ok" id="ttMic">${ctx.ART.icon('mic', 18)} Grabar y puntuar</button>
      <div id="ttWave"></div>
      <div id="ttLive" class="live-asr"></div>
      <div id="ttPron"></div>
    </div>
    <div class="card">
      <div class="row"><b>🏆 Podio de esta semana</b><span class="badge">Tu récord: ${myBest}%</span></div>
      <div id="ttBoard" class="lb-list"><small style="color:var(--mut)">Cargando podio...</small></div>
    </div>`;

    $('#ttSlow', container).onclick = () => ctx.speak(tt.text, true);
    $('#ttFast', container).onclick = () => ctx.speak(tt.text, false, 1.0);
    $('#ttMic', container).onclick = () => {
      if (!SR) { $('#ttLive', container).textContent = 'Usa Chrome o Edge para puntuar tu voz en tiempo real.'; return; }
      const r = new SR(); ctx.setActiveSR(r); r.lang = 'en-US'; r.maxAlternatives = 3; r.interimResults = true;
      let finals = [], lastInt = '', done = false;
      const wBox = $('#ttWave', container);
      if (wBox) wBox.innerHTML = '<div class="wave"><i></i><i></i><i></i><i></i><i></i></div>';
      const iv = ctx.setIV(() => wBox?.querySelectorAll('.wave i').forEach((bar) => bar.style.height = (25 + Math.random() * 75) + '%'), 140);
      const finish = async () => {
        if (done) return;
        clearInterval(iv); if (wBox) wBox.innerHTML = '';
        const alts = finals.length ? finals : (lastInt ? [lastInt] : []);
        if (!alts.length) return;
        done = true;
        const res = ctx.renderPronResult(tt.text, alts, $('#ttPron', container), 'en');
        if (!res) return;
        ctx.recordPronScore(res.score);
        if (res.score > (ctx.S.twisterBest?.[wk] || 0)) {
          ctx.S.twisterBest = { ...(ctx.S.twisterBest || {}), [wk]: res.score };
          ctx.STORE.save(ctx.S);
          ctx.awardProgress(20, 'o');
          await syncTwisterScore(ctx, wk, res.score);
          loadBoard();
        }
      };
      r.onresult = (e) => {
        const r0 = e.results[e.results.length - 1];
        lastInt = r0[0]?.transcript || '';
        if ($('#ttLive', container)) $('#ttLive', container).textContent = lastInt ? `“${lastInt}”` : '';
        if (r0.isFinal) { finals = [...r0].map((a) => a.transcript); finish(); }
      };
      r.onerror = () => { clearInterval(iv); if (wBox) wBox.innerHTML = ''; };
      r.onend = () => { if (!done) finish(); };
      $('#ttMic', container).textContent = '🎙️ Escuchando... di el trabalenguas';
      try { r.start(); } catch {}
    };

    const loadBoard = () => {
      fetchTwisterBoard(ctx, wk).then((rows) => {
        const el = $('#ttBoard', container);
        if (!el) return;
        el.innerHTML = rows.map((r, i) => `<div class="lb-row ${r.isMe ? 'me' : ''}">
          <span class="lb-rank">${i < 3 ? ['🥇', '🥈', '🥉'][i] : '#' + (i + 1)}</span>
          <span style="font-size:1.25rem">${esc(r.avatar)}</span>
          <div style="flex:1"><b>${esc(r.name)}${r.isMe ? ' (Tú)' : ''}</b>${r.isRef ? ' <small style="color:var(--mut)">· Referencia</small>' : ''}</div>
          <b>${r.score}%</b>
        </div>`).join('');
      });
    };
    loadBoard();
    ctx.ART.hydrateIcons();
  }

  // #6 Modo manos libres
  function renderHandsFree(container, ctx) {
    const words = ctx.ALL();
    if (!words.length) return;
    const w = words[hfIdx % words.length];

    const speakEs = (txt, cb) => {
      try {
        if (typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined') {
          const u = new SpeechSynthesisUtterance(txt);
          u.lang = 'es-ES'; u.rate = 0.95;
          if (cb) u.onend = cb;
          speechSynthesis.speak(u);
          return;
        }
      } catch {}
      if (cb) ctx.setTO(cb, 1200);
    };

    const playPair = (slow = false) => {
      hfPlaying = true;
      ctx.speak(w[0], slow, ctx.S.rate || 0.9, () => {
        if (!hfPlaying) return;
        ctx.setTO(() => {
          if (!hfPlaying) return;
          speakEs(w[1], () => {
            if (hfPlaying && hfListening) listenCmd();
          });
        }, 650);
      });
    };

    const listenCmd = () => {
      if (!SR || !hfListening) return;
      try {
        const r = new SR(); ctx.setActiveSR(r); r.lang = 'es-ES'; r.interimResults = false;
        r.onresult = (e) => {
          const cmd = (e.results[0]?.[0]?.transcript || '').toLowerCase();
          if ($('#hfCmd', container)) $('#hfCmd', container).textContent = `Comando oído: “${cmd}”`;
          if (/siguiente|next|otra/.test(cmd)) { hfIdx++; renderHandsFree(container, ctx); }
          else if (/repite|repeat|otra vez/.test(cmd)) { playPair(false); }
          else if (/despacio|lento|slow/.test(cmd)) { playPair(true); }
          else if (/pausa|para|stop|detener/.test(cmd)) { hfListening = false; hfPlaying = false; ctx.AUDIO.cancel(); renderHandsFree(container, ctx); }
          else if (hfListening) listenCmd();
        };
        r.onend = () => { if (hfListening && !hfPlaying) ctx.setTO(listenCmd, 400); };
        r.start();
      } catch {}
    };

    container.innerHTML = `<div class="goal">
      <div class="row"><b>🚌 #6 Modo manos libres</b><span class="badge">${hfIdx % words.length + 1}/${words.length}</span></div>
      <small style="color:var(--mut)">Para el bus, caminar o cocinar. Escucha inglés + español y di <b>“siguiente”</b>, <b>“repite”</b> o <b>“despacio”</b>.</small>
    </div>
    <div class="card handsfree-card">
      <div class="big" style="font-size:1.55rem;text-align:center">${esc(w[0])}</div>
      <p class="es" style="text-align:center;font-size:1.05rem">${esc(w[1])}</p>
      <div id="hfCmd" class="live-asr">${hfListening ? '🎙️ Escuchando comandos (“siguiente”, “repite”, “despacio”)...' : ''}</div>
      <div class="seg">
        <button class="btn" id="hfPlay">🔊 Escuchar par</button>
        <button class="btn alt" style="margin:0" id="hfVoice">${hfListening ? '⏹ Parar voz' : '🎙️ Activar voz'}</button>
      </div>
      <div class="seg">
        <button class="btn sec" id="hfSlow">🐢 Despacio</button>
        <button class="btn ok" id="hfNext">Siguiente ▶</button>
      </div>
    </div>`;

    $('#hfPlay', container).onclick = () => playPair(false);
    $('#hfSlow', container).onclick = () => playPair(true);
    $('#hfNext', container).onclick = () => { hfIdx++; ctx.awardProgress(5, 'i'); renderHandsFree(container, ctx); };
    $('#hfVoice', container).onclick = () => {
      hfListening = !hfListening;
      if (hfListening) { playPair(false); }
      else { hfPlaying = false; ctx.AUDIO.cancel(); renderHandsFree(container, ctx); }
    };
    ctx.ART.hydrateIcons();
  }

  // #7 Escucha nocturna
  function renderNightMode(container, ctx) {
    const stories = FD().nightStories || [];
    const st = stories[nightIdx % stories.length];
    if (!st) return;

    const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

    const stopNight = () => {
      nightPlaying = false;
      nightLine = -1;
      if (nightTimerIv) { clearInterval(nightTimerIv); nightTimerIv = null; }
      ctx.AUDIO.cancel();
    };

    const playNextLine = (idx) => {
      if (!nightPlaying || idx >= st.lines.length) {
        nightPlaying = false; nightLine = -1;
        draw();
        return;
      }
      nightLine = idx;
      draw();
      ctx.speak(st.lines[idx][0], true, 0.76, () => {
        if (!nightPlaying) return;
        ctx.setTO(() => playNextLine(idx + 1), 1600);
      });
    };

    const draw = () => {
      container.innerHTML = `<div class="night-box">
        <div class="row">
          <div><b>🌙 #7 Escucha nocturna</b><small style="display:block;opacity:.78">Historias lentas y suaves para cerrar los ojos</small></div>
          <span class="badge" style="background:rgba(255,210,87,.18);color:#FFD257">${nightRemSec > 0 ? '⏳ ' + fmtTime(nightRemSec) : nightMins + ' min'}</span>
        </div>
        <div class="pillrow" style="margin:6px 0">
          ${stories.map((s, i) => `<button class="chip ${i === nightIdx % stories.length ? 'on' : ''}" data-ns="${i}">${s.icon} ${esc(s.t.split(' ').slice(0, 3).join(' '))}</button>`).join('')}
        </div>
        <div class="pillrow">
          <small style="opacity:.8">Temporizador de sueño:</small>
          ${[5, 10, 15].map((m) => `<button class="chip ${nightMins === m ? 'on' : ''}" data-nm="${m}">${m}m</button>`).join('')}
        </div>
        <div class="night-lines">
          ${st.lines.map(([en, es], i) => `<div class="night-line ${nightLine === i ? 'cur' : ''}" data-nl="${i}"><b>${esc(en)}</b><small>${esc(es)}</small></div>`).join('')}
        </div>
        <button class="btn ${nightPlaying ? 'alt' : ''}" id="nightGo">${nightPlaying ? '⏹ Detener historia nocturna' : '🌙 Reproducir lento (0.76x)'}</button>
      </div>`;

      container.querySelectorAll('[data-ns]').forEach((b) => b.onclick = () => { stopNight(); nightIdx = +b.dataset.ns; draw(); });
      container.querySelectorAll('[data-nm]').forEach((b) => b.onclick = () => { nightMins = +b.dataset.nm; draw(); });
      container.querySelectorAll('[data-nl]').forEach((b) => b.onclick = () => {
        nightLine = +b.dataset.nl; draw();
        ctx.speak(st.lines[nightLine][0], true, 0.76);
      });
      $('#nightGo', container).onclick = () => {
        if (nightPlaying) { stopNight(); draw(); return; }
        nightPlaying = true;
        nightRemSec = nightMins * 60;
        if (nightTimerIv) clearInterval(nightTimerIv);
        nightTimerIv = ctx.setIV(() => {
          if (!nightPlaying) return;
          nightRemSec--;
          if (nightRemSec <= 0) { stopNight(); draw(); }
        }, 1000);
        playNextLine(0);
      };
    };
    draw();
  }

  function $(sel, root) { return (root || document).querySelector(sel); }

  window.DILO_FEAT_AUDIO = {
    renderNoiseDrill,
    renderSpeedRamp,
    renderBlindChat,
    renderMinimalPairs,
    renderWeeklyTwister,
    renderHandsFree,
    renderNightMode
  };
})();
