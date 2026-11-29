(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FD = () => window.DILO_FEAT_DATA || {};
  const $ = (sel, root) => (root || document).querySelector(sel);
  const cfg = () => window.DILO_CONFIG || {};
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  let tableLevel = 'A1-A2', inTable = false, tableRemSec = 300, tableIv = null, tablePollIv = null, reportTarget = null;
  let wrappedMode = 'month';
  let vnRecording = false, vnAudioUrl = null, vnTranscript = '', vnScore = 0, vnSecs = 0;

  function myProfile(ctx) {
    const user = window.DILO_STORE?.getUser?.();
    const sk = ctx.LEAGUES.computeSkill(ctx.S, ctx.L());
    return {
      userId: user?.id || 'local_me',
      name: (ctx.S.name || user?.email?.split('@')[0] || 'Estudiante').slice(0, 24),
      avatar: ctx.S.avatar || '🦜',
      sk,
      isCloud: window.DILO_STORE?.getCloudMode?.() === 'supabase'
    };
  }

  // #24 Clubes de creadores
  async function syncClubMembership(ctx, code) {
    try {
      const store = window.DILO_STORE;
      if (!store || store.getCloudMode() !== 'supabase' || !code || !cfg().supabaseUrl) return;
      const user = store.getUser();
      const headers = store.getAuthHeaders?.({ Prefer: 'resolution=merge-duplicates,return=minimal' });
      const sk = ctx.LEAGUES.computeSkill(ctx.S, ctx.L());
      await fetch(`${cfg().supabaseUrl}/rest/v1/club_members`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          club_code: code,
          user_id: user.id,
          display_name: (ctx.S.name || user.email?.split('@')[0] || 'Estudiante').slice(0, 24),
          avatar_emoji: ctx.S.avatar || '🦜',
          xp: ctx.S.xp || 0,
          skill_score: sk.score,
          streak: ctx.S.streak || 0
        })
      });
    } catch {}
  }

  async function renderClubs(container, ctx) {
    const code = (ctx.S.clubCode || 'DILO-CLUB').toUpperCase();
    const me = myProfile(ctx);
    let clubInfo = { code, name: code === 'DILO-CLUB' ? 'Club Oficial Dilo' : `Club ${code}`, creator_name: code === 'DILO-CLUB' ? 'Equipo Dilo' : 'Comunidad', description: 'Avanza junto a tu grupo con ranking propio.' };
    let members = [];

    const draw = () => {
      const shareUrl = (typeof location !== 'undefined' && location.protocol.startsWith('http'))
        ? `${location.origin}${location.pathname}?tab=ligas&club=${encodeURIComponent(code)}`
        : `?club=${code}`;

      container.innerHTML = `<div class="goal">
        <div class="row"><b>🎯 #24 Clubes de creadores</b><span class="badge">${esc(code)}</span></div>
        <small style="color:var(--mut)">Únete con el código de un creador o crea tu propia sala para competir con tu comunidad.</small>
      </div>
      <div class="card">
        <div class="row"><b>${esc(clubInfo.name)}</b><span class="badge lv">Por ${esc(clubInfo.creator_name || 'Creador')}</span></div>
        <small style="color:var(--mut)">${esc(clubInfo.description || '')}</small>
        <div class="row">
          <input class="in" style="margin:0;text-transform:uppercase" id="clInput" value="${esc(code)}" maxlength="20" placeholder="Código (ej. DILO-CLUB)">
          <button class="btn sm" id="clJoin">Entrar</button>
        </div>
        <div class="seg" style="margin:2px 0">
          <button class="btn sec sm" id="clShare">🔗 Copiar enlace</button>
          <button class="btn alt sm" style="margin:0" id="clCreateToggle">+ Crear club</button>
        </div>
        <div id="clNewBox" hidden style="padding-top:8px;border-top:1px solid var(--line)">
          <input class="in" id="clNewCode" maxlength="20" placeholder="Código único (ej. ANA-INGLES)">
          <input class="in" id="clNewName" maxlength="40" placeholder="Nombre del club">
          <input class="in" id="clNewCreator" maxlength="30" placeholder="Tu nombre o @usuario">
          <button class="btn ok sm" id="clNewSave">Crear y entrar</button>
        </div>
        <div id="clMsg" class="es"></div>
      </div>
      <div class="card">
        <div class="row"><b>🏆 Ranking del club · ${esc(code)}</b><span class="badge">${members.length} miembros</span></div>
        <div class="lb-list">
          ${members.map((m, i) => `<div class="lb-row ${m.isMe ? 'me' : ''}">
            <span class="lb-rank">${i < 3 ? ['🥇', '🥈', '🥉'][i] : '#' + (i + 1)}</span>
            <span style="font-size:1.25rem">${esc(m.avatar)}</span>
            <div style="flex:1"><b>${esc(m.name)}${m.isMe ? ' (Tú)' : ''}</b><small style="display:block;color:var(--mut)">🔥 ${m.streak} · ${m.xp} XP</small></div>
            <b>${m.score} pts</b>
          </div>`).join('')}
        </div>
      </div>`;

      $('#clJoin', container).onclick = async () => {
        const nextCode = ($('#clInput', container)?.value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
        if (!nextCode) return;
        ctx.S.clubCode = nextCode;
        ctx.STORE.save(ctx.S);
        await syncClubMembership(ctx, nextCode);
        renderClubs(container, ctx);
      };
      $('#clShare', container).onclick = async () => {
        try { await navigator.clipboard.writeText(shareUrl); $('#clMsg', container).textContent = '✓ Enlace de invitación copiado.'; }
        catch { $('#clMsg', container).textContent = 'Comparte este enlace: ' + shareUrl; }
      };
      $('#clCreateToggle', container).onclick = () => { const b = $('#clNewBox', container); if (b) b.hidden = !b.hidden; };
      if ($('#clNewSave', container)) $('#clNewSave', container).onclick = async () => {
        const c = ($('#clNewCode', container)?.value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
        const n = ($('#clNewName', container)?.value || '').trim();
        const cr = ($('#clNewCreator', container)?.value || '').trim();
        if (!c || !n) { $('#clMsg', container).textContent = 'Escribe un código y nombre para el club.'; return; }
        const store = window.DILO_STORE;
        if (store?.getCloudMode() === 'supabase' && cfg().supabaseUrl) {
          try {
            const headers = store.getAuthHeaders({ Prefer: 'return=minimal' });
            const res = await fetch(`${cfg().supabaseUrl}/rest/v1/creator_clubs`, {
              method: 'POST', headers,
              body: JSON.stringify({ code: c, name: n, creator_name: cr || me.name, owner_id: me.userId })
            });
            if (!res.ok) { $('#clMsg', container).textContent = 'Ese código ya existe o requiere sesión activa.'; return; }
          } catch {}
        }
        ctx.S.clubCode = c; ctx.STORE.save(ctx.S);
        await syncClubMembership(ctx, c);
        renderClubs(container, ctx);
      };
    };

    try {
      if (cfg().supabaseUrl && cfg().supabaseAnonKey) {
        const [cRes, mRes] = await Promise.all([
          fetch(`${cfg().supabaseUrl}/rest/v1/creator_clubs?code=eq.${encodeURIComponent(code)}&select=*`, { headers: { apikey: cfg().supabaseAnonKey } }),
          fetch(`${cfg().supabaseUrl}/rest/v1/club_members?club_code=eq.${encodeURIComponent(code)}&select=*&order=skill_score.desc&limit=20`, { headers: { apikey: cfg().supabaseAnonKey } })
        ]);
        if (cRes.ok) {
          const rows = await cRes.json();
          if (rows[0]) clubInfo = rows[0];
        }
        if (mRes.ok) {
          const mRows = await mRes.json();
          members = mRows.map((r) => ({ name: r.display_name, avatar: r.avatar_emoji || '🦜', score: r.skill_score || 0, xp: r.xp || 0, streak: r.streak || 0, isMe: r.user_id === me.userId }));
        }
      }
    } catch {}

    if (!members.some((m) => m.isMe)) {
      members.push({ name: me.name, avatar: me.avatar, score: me.sk.score, xp: ctx.S.xp || 0, streak: ctx.S.streak || 0, isMe: true });
    }
    if (members.length < 4) {
      for (const [n, a, sc, xp, st] of [['Camila D.', '🐬', 740, 420, 6], ['Mateo R.', '🚀', 510, 290, 4], ['Sofía M.', '🦊', 320, 180, 3]]) {
        if (members.length < 5) members.push({ name: n, avatar: a, score: sc, xp, streak: st, isMe: false });
      }
    }
    members.sort((a, b) => b.score - a.score);
    draw();
  }

  // #25 Notas de voz entre amigos de estudio
  async function renderVoiceNotes(container, ctx) {
    const me = myProfile(ctx);
    const clubCode = (ctx.S.clubCode || 'DILO-CLUB').toUpperCase();
    const prompts = ['What did you do today?', 'Tell a friend about your favorite food.', 'Say one goal you have for this week.'];
    let chosenPrompt = prompts[0];
    let notes = [];

    const draw = () => {
      const blocked = new Set(ctx.S.blockedUsers || []);
      const visible = notes.filter((n) => !blocked.has(n.user_id || n.name));
      container.innerHTML = `<div class="goal">
        <div class="row"><b>🎙️ #25 Notas de voz entre amigos</b><span class="badge">${esc(clubCode)}</span></div>
        <small style="color:var(--mut)">Graba un mensaje corto en inglés, revisa cómo sonó y responde a notas de compañeros de estudio.</small>
      </div>
      <div class="card">
        <select class="in" id="vnPrompt" aria-label="Tema de nota">${prompts.map((p) => `<option value="${esc(p)}" ${chosenPrompt === p ? 'selected' : ''}>💬 ${esc(p)}</option>`).join('')}</select>
        <div class="recbox">
          <button class="btn ${vnRecording ? '' : 'ok'}" style="${vnRecording ? 'background:var(--r)' : ''}" id="vnRec">${vnRecording ? `⏹ Detener (${vnSecs}s)` : '🎙️ Grabar nota para amigos'}</button>
          <div id="vnWave"></div>
          <div id="vnLive" class="live-asr">${vnTranscript ? `“${esc(vnTranscript)}”` : ''}</div>
          ${vnAudioUrl ? `<audio controls src="${vnAudioUrl}"></audio>` : ''}
        </div>
        <input class="in" id="vnText" value="${esc(vnTranscript)}" placeholder="Texto o transcripción de tu nota en inglés">
        <button class="btn" id="vnSend">Publicar nota (+15 XP)</button>
        <div id="vnMsg" class="es"></div>
      </div>
      <div class="card">
        <b>🎧 Muro de estudio</b>
        ${visible.map((n, idx) => `<div class="kp" style="flex-direction:column;align-items:stretch;gap:6px">
          <div class="row">
            <span>${esc(n.avatar)} <b>${esc(n.name)}</b> <small style="color:var(--mut)">${n.pron_score ? `· Voz ${n.pron_score}%` : ''}</small></span>
            <button class="chip" data-vnsp="${idx}">🔊 Escuchar</button>
          </div>
          <div>“${esc(n.transcript)}”</div>
          <div class="row">
            <small style="color:var(--mut)">Tema: ${esc(n.prompt || 'Libre')}</small>
            <button class="lnk" style="padding:0" data-vnrep="${idx}">Responder ↩</button>
          </div>
        </div>`).join('')}
      </div>`;

      $('#vnPrompt', container).onchange = (e) => { chosenPrompt = e.target.value; };
      $('#vnRec', container).onclick = async () => {
        if (vnRecording) { ctx.stopMedia(); vnRecording = false; draw(); return; }
        if (!navigator.mediaDevices || !window.MediaRecorder) { $('#vnMsg', container).textContent = 'Puedes escribir tu frase abajo o usar Chrome/Edge para grabar voz.'; return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          ctx.setActiveStream(stream);
          const chunks = [], recr = new MediaRecorder(stream);
          ctx.setActiveRec(recr);
          vnRecording = true; vnSecs = 0; vnTranscript = '';
          const iv = ctx.setIV(() => { vnSecs++; const b = $('#vnRec', container); if (b) b.textContent = `⏹ Detener (${vnSecs}s)`; }, 1000);
          if (SR) {
            try {
              const sr = new SR(); ctx.setActiveSR(sr); sr.lang = 'en-US'; sr.interimResults = true;
              sr.onresult = (e) => {
                const r0 = e.results[e.results.length - 1];
                vnTranscript = r0[0]?.transcript || '';
                if ($('#vnLive', container)) $('#vnLive', container).textContent = vnTranscript ? `“${vnTranscript}”` : '';
                if ($('#vnText', container)) $('#vnText', container).value = vnTranscript;
              };
              sr.start();
            } catch {}
          }
          recr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
          recr.onstop = () => {
            clearInterval(iv); vnRecording = false;
            if (vnAudioUrl) URL.revokeObjectURL(vnAudioUrl);
            vnAudioUrl = URL.createObjectURL(new Blob(chunks, { type: recr.mimeType || 'audio/webm' }));
            try { stream.getTracks().forEach((t) => t.stop()); } catch {}
            vnScore = vnTranscript ? (window.DILO_PRON?.evaluate(vnTranscript, [vnTranscript], 'en').score || 85) : 0;
            draw();
          };
          recr.start();
          draw();
          window.DILO_PRON?.startMeter(stream, $('#vnWave', container));
        } catch { $('#vnMsg', container).textContent = 'Permiso de micrófono no disponible; escribe tu nota en inglés.'; }
      };

      $('#vnSend', container).onclick = async () => {
        const txt = ($('#vnText', container)?.value || '').trim();
        if (!txt) { $('#vnMsg', container).textContent = 'Graba o escribe una frase en inglés primero.'; return; }
        const localEntry = { id: 'vn_' + Date.now(), user_id: me.userId, name: me.name, avatar: me.avatar, prompt: chosenPrompt, transcript: txt, pron_score: vnScore || 86 };
        ctx.S.voiceNotes = (ctx.S.voiceNotes || []).concat([localEntry]).slice(-20);
        ctx.awardProgress(15, 'o');
        const store = window.DILO_STORE;
        if (store?.getCloudMode() === 'supabase' && cfg().supabaseUrl) {
          try {
            await fetch(`${cfg().supabaseUrl}/rest/v1/study_voice_notes`, {
              method: 'POST',
              headers: store.getAuthHeaders({ Prefer: 'return=minimal' }),
              body: JSON.stringify({ club_code: clubCode, user_id: me.userId, display_name: me.name, avatar_emoji: me.avatar, lang: ctx.S.lang || 'en', prompt: chosenPrompt, transcript: txt, pron_score: vnScore || 86, duration_sec: Math.max(4, vnSecs) })
            });
          } catch {}
        }
        vnTranscript = ''; vnAudioUrl = null;
        renderVoiceNotes(container, ctx);
      };

      container.querySelectorAll('[data-vnsp]').forEach((b) => b.onclick = () => ctx.speak(visible[+b.dataset.vnsp].transcript));
      container.querySelectorAll('[data-vnrep]').forEach((b) => b.onclick = () => {
        const target = visible[+b.dataset.vnrep];
        if ($('#vnText', container)) { $('#vnText', container).value = `@${target.name} `; $('#vnText', container).focus(); }
      });
      ctx.ART.hydrateIcons();
    };

    try {
      if (cfg().supabaseUrl && cfg().supabaseAnonKey) {
        const res = await fetch(`${cfg().supabaseUrl}/rest/v1/study_voice_notes?club_code=eq.${encodeURIComponent(clubCode)}&select=*&order=created_at.desc&limit=15`, {
          headers: { apikey: cfg().supabaseAnonKey }
        });
        if (res.ok) {
          const rows = await res.json();
          notes = rows.map((r) => ({ id: r.id, user_id: r.user_id, name: r.display_name, avatar: r.avatar_emoji || '🦜', prompt: r.prompt, transcript: r.transcript, pron_score: r.pron_score }));
        }
      }
    } catch {}
    for (const ln of [...(ctx.S.voiceNotes || [])].reverse()) {
      if (!notes.some((x) => x.transcript === ln.transcript && x.name === ln.name)) notes.push(ln);
    }
    if (!notes.length) {
      notes = [
        { user_id: 'sample_1', name: 'Sofía M.', avatar: '🦊', prompt: prompts[0], transcript: 'Today I practiced minimal pairs with coffee and walked my dog.', pron_score: 88 },
        { user_id: 'sample_2', name: 'Lucas P.', avatar: '⚡', prompt: prompts[1], transcript: 'I love tacos and grilled chicken with rice!', pron_score: 84 }
      ];
    }
    draw();
  }

  // #26 Mesas de conversación de 5 minutos (con reglas y botón de reportar)
  function renderConvTables(container, ctx) {
    const me = myProfile(ctx);
    const topics = FD().tableTopics?.[tableLevel] || FD().tableTopics?.['A1-A2'] || [];
    let messages = [];

    const stopTimers = () => {
      if (tableIv) { clearInterval(tableIv); tableIv = null; }
      if (tablePollIv) { clearInterval(tablePollIv); tablePollIv = null; }
    };

    const roomKey = `mesa_${tableLevel}_${ctx.day()}`;

    const loadMessages = async () => {
      let cloud = [];
      try {
        if (cfg().supabaseUrl && cfg().supabaseAnonKey) {
          const res = await fetch(`${cfg().supabaseUrl}/rest/v1/table_messages?room_key=eq.${encodeURIComponent(roomKey)}&select=*&order=created_at.asc&limit=30`, {
            headers: { apikey: cfg().supabaseAnonKey }
          });
          if (res.ok) cloud = await res.json();
        }
      } catch {}
      const blocked = new Set(ctx.S.blockedUsers || []);
      messages = (cloud || []).filter((m) => !blocked.has(m.user_id) && !blocked.has(m.display_name));
      if (!messages.length) {
        messages = [
          { id: 'bot1', user_id: 'mentor_dilo', display_name: 'Ana (Mentor Dilo)', avatar_emoji: '🦉', message: `Welcome to the ${tableLevel} 5-min table! ${topics[0] || 'How is your week going?'}` }
        ];
      }
      renderMessagesList();
    };

    const renderMessagesList = () => {
      const box = $('#tbChat', container);
      if (!box) return;
      box.innerHTML = messages.map((m) => {
        const isMe = m.user_id === me.userId;
        return `<div class="msg ${isMe ? 'B' : 'A'}">
          <div class="row" style="gap:8px;margin-bottom:3px">
            <small style="margin:0;opacity:.9"><b>${esc(m.avatar_emoji || '🦜')} ${esc(m.display_name)}</b></small>
            ${!isMe ? `<button type="button" class="lnk" style="padding:0;font-size:.75rem;color:var(--r)" data-rep="${esc(m.display_name)}" data-repuid="${esc(m.user_id || '')}">🚨 Reportar</button>` : ''}
          </div>
          <b>${esc(m.message)}</b>
        </div>`;
      }).join('');
      box.querySelectorAll('[data-rep]').forEach((b) => b.onclick = (e) => {
        e.stopPropagation();
        reportTarget = { name: b.dataset.rep, uid: b.dataset.repuid };
        draw();
      });
    };

    const draw = () => {
      const mm = Math.floor(tableRemSec / 60), ss = String(tableRemSec % 60).padStart(2, '0');
      if (!ctx.S.rulesAccepted) {
        container.innerHTML = `<div class="goal">
          <div class="row"><b>🪑 #26 Mesas de 5 minutos</b><span class="badge lv">Moderación activa</span></div>
          <small style="color:var(--mut)">Antes de entrar a conversar por nivel, acepta las reglas de convivencia segura.</small>
        </div>
        <div class="card">
          <b>🛡️ Reglas de la comunidad</b>
          <ul style="margin:4px 0;padding-left:20px;font-size:.9rem;color:var(--mut);display:flex;flex-direction:column;gap:6px">
            <li>Respeto total: celebramos errores porque así se aprende.</li>
            <li>Cero acoso, insultos, spam o contenido inapropiado.</li>
            <li>No compartas teléfono, dirección ni datos personales.</li>
            <li>Si ves algo incómodo, usa <b>🚨 Reportar / Bloquear</b> al instante.</li>
          </ul>
          <button class="btn ok" id="tbAccept">✓ Acepto las reglas y entrar</button>
        </div>`;
        $('#tbAccept', container).onclick = () => { ctx.S.rulesAccepted = true; ctx.STORE.save(ctx.S); draw(); };
        return;
      }

      container.innerHTML = `<div class="goal">
        <div class="row"><b>🪑 #26 Mesa de 5 minutos (${esc(tableLevel)})</b><span class="badge">${inTable ? `⏱️ ${mm}:${ss}` : 'Por nivel'}</span></div>
        <div class="pillrow">${['A1-A2', 'B1', 'B2'].map((lv) => `<button class="chip ${tableLevel === lv ? 'on' : ''}" data-tlv="${lv}">${lv}</button>`).join('')}</div>
      </div>
      ${!inTable ? `<div class="card">
        <b>Tema sugerido de hoy:</b>
        <div class="tip">💬 “${esc(topics[0] || '')}”</div>
        <button class="btn" id="tbEnter">Entrar a mesa de 5 minutos</button>
      </div>` : `<div class="card">
        <div class="row">
          <b>Sala en vivo · ${esc(tableLevel)}</b>
          <div style="display:flex;gap:6px">
            <button class="chip" style="color:var(--r);border-color:var(--r)" id="tbReportRoom">🚨 Reportar</button>
            <button class="chip" id="tbLeave">Salir</button>
          </div>
        </div>
        <div class="tip">💬 Tema guía: ${esc(topics[Math.floor((300 - tableRemSec) / 90) % topics.length] || topics[0])}</div>
        <div class="dilo-chat" id="tbChat" style="max-height:280px;overflow-y:auto"></div>
        <div class="row">
          <input class="in" style="margin:0" id="tbIn" placeholder="Escribe en inglés (o dicta abajo)...">
          <button class="btn sm" id="tbSend">Enviar</button>
        </div>
        <div id="tbMsg" class="es"></div>
      </div>`}
      ${reportTarget ? `<div class="modal-bg" id="repBg"><div class="dilo-modal">
        <div class="row"><b>🚨 Reportar y bloquear</b><button class="x" id="repX">✕</button></div>
        <small style="color:var(--mut)">Usuario: <b>${esc(reportTarget.name)}</b>. Lo ocultaremos de tu vista de inmediato y guardaremos el reporte.</small>
        <select class="in" id="repReason" aria-label="Motivo del reporte">
          <option value="Lenguaje ofensivo o acoso">Lenguaje ofensivo o acoso</option>
          <option value="Spam o enlaces sospechosos">Spam o enlaces sospechosos</option>
          <option value="Solicita datos personales">Solicita datos personales</option>
          <option value="Otro motivo">Otro motivo</option>
        </select>
        <input class="in" id="repDet" placeholder="Detalles opcionales">
        <button class="btn" style="background:var(--r)" id="repSubmit">Enviar reporte y bloquear</button>
      </div></div>` : ''}`;

      container.querySelectorAll('[data-tlv]').forEach((b) => b.onclick = () => { stopTimers(); inTable = false; tableLevel = b.dataset.tlv; draw(); });
      if ($('#tbEnter', container)) $('#tbEnter', container).onclick = () => {
        inTable = true; tableRemSec = 300;
        stopTimers();
        tableIv = ctx.setIV(() => {
          tableRemSec = Math.max(0, tableRemSec - 1);
          const badge = container.querySelector('.goal .badge');
          if (badge) badge.textContent = `⏱️ ${Math.floor(tableRemSec / 60)}:${String(tableRemSec % 60).padStart(2, '0')}`;
          if (tableRemSec <= 0) { stopTimers(); inTable = false; ctx.awardProgress(25, 'o'); draw(); }
        }, 1000);
        tablePollIv = ctx.setIV(loadMessages, 5000);
        draw();
        loadMessages();
      };
      if ($('#tbLeave', container)) $('#tbLeave', container).onclick = () => { stopTimers(); inTable = false; ctx.awardProgress(15, 'o'); draw(); };
      if ($('#tbReportRoom', container)) $('#tbReportRoom', container).onclick = () => { reportTarget = { name: 'Participante de sala', uid: '' }; draw(); };
      if ($('#tbSend', container)) $('#tbSend', container).onclick = async () => {
        const txt = ($('#tbIn', container)?.value || '').trim();
        if (!txt) return;
        const msgObj = { id: 'm_' + Date.now(), user_id: me.userId, display_name: me.name, avatar_emoji: me.avatar, message: txt };
        messages.push(msgObj);
        $('#tbIn', container).value = '';
        renderMessagesList();
        const store = window.DILO_STORE;
        if (store?.getCloudMode() === 'supabase' && cfg().supabaseUrl) {
          try {
            await fetch(`${cfg().supabaseUrl}/rest/v1/table_messages`, {
              method: 'POST',
              headers: store.getAuthHeaders({ Prefer: 'return=minimal' }),
              body: JSON.stringify({ level_bucket: tableLevel, room_key: roomKey, user_id: me.userId, display_name: me.name, avatar_emoji: me.avatar, message: txt })
            });
          } catch {}
        }
      };
      if (inTable) renderMessagesList();

      if (reportTarget) {
        $('#repX', container).onclick = () => { reportTarget = null; draw(); };
        $('#repSubmit', container).onclick = async () => {
          const reason = $('#repReason', container)?.value || 'Otro';
          const details = ($('#repDet', container)?.value || '').trim();
          const blockKey = reportTarget.uid || reportTarget.name;
          ctx.S.blockedUsers = [...new Set([...(ctx.S.blockedUsers || []), blockKey])];
          ctx.STORE.save(ctx.S);
          try {
            if (cfg().supabaseUrl && cfg().supabaseAnonKey) {
              const store = window.DILO_STORE;
              const headers = store?.getAuthHeaders?.({ Prefer: 'return=minimal' }) || { apikey: cfg().supabaseAnonKey, 'Content-Type': 'application/json' };
              await fetch(`${cfg().supabaseUrl}/rest/v1/moderation_reports`, {
                method: 'POST', headers,
                body: JSON.stringify({ reporter_id: store?.getUser?.()?.id || null, reported_name: reportTarget.name, reported_user_id: reportTarget.uid || '', room_key: roomKey, reason, details })
              });
            }
          } catch {}
          reportTarget = null;
          draw();
          if ($('#tbMsg', container)) $('#tbMsg', container).textContent = '✓ Reporte enviado y usuario bloqueado de tu sala.';
        };
      }
    };
    draw();
  }

  // #27 Tu mes o tu año en Dilo ("Wrapped")
  function renderWrapped(container, ctx) {
    const s = ctx.S;
    const sk = ctx.LEAGUES.computeSkill(s, ctx.L());
    const spoken = s.spokenCount || (s.pronHistory || []).length + (s.vlogs || []).length;
    const doneTotal = Object.keys(s.done || {}).length;
    const hardest = Object.entries(s.srs || {}).sort((a, b) => (b[1]?.n || 0) - (a[1]?.n || 0))[0];
    const hardestWord = hardest && hardest[1]?.n > 0 ? hardest[0] : 'Ninguna difícil aún';
    const stamps = Object.keys(s.stamps || {}).length + (doneTotal >= 1 ? 1 : 0);

    container.innerHTML = `<div class="goal">
      <div class="row"><b>🎁 #27 Tu resumen en Dilo</b>
        <div class="pillrow" style="margin:0">
          <button class="chip ${wrappedMode === 'month' ? 'on' : ''}" data-wm="month">Mes</button>
          <button class="chip ${wrappedMode === 'year' ? 'on' : ''}" data-wm="year">Año</button>
        </div>
      </div>
      <small style="color:var(--mut)">Hecho para compartir tus avances reales sin compararte con nadie.</small>
    </div>
    <div class="wrapped-card" id="wrappedPoster">
      <div class="row"><span class="badge" style="background:rgba(255,255,255,.22);color:#fff">${wrappedMode === 'month' ? 'RESUMEN MENSUAL' : 'TU AÑO EN DILO'}</span><span>${esc(s.avatar || '🦜')}</span></div>
      <h2 style="color:#fff;margin:8px 0 2px">${esc(myProfile(ctx).name)}</h2>
      <small style="opacity:.88">Liga ${esc(sk.tier.name)} · Nivel ${esc(ctx.PROG.getUnlockedCefr(s, s.lang, ctx.L()))}</small>
      <div class="wrapped-grid">
        <div><b>${s.xp || 0}</b><small>XP ganados</small></div>
        <div><b>${spoken}</b><small>frases dichas</small></div>
        <div><b>${s.streak || 0} días</b><small>mejor racha</small></div>
        <div><b>${stamps}</b><small>sellos viajero</small></div>
      </div>
      <div class="wrapped-hard">
        <small>Palabra más retadora superada:</small>
        <b>“${esc(hardestWord)}”</b>
      </div>
    </div>
    <div class="seg" style="margin-top:10px">
      <button class="btn" id="wrPng">⬇️ Descargar imagen</button>
      <button class="btn sec" id="wrCopy">📋 Copiar texto</button>
    </div>
    <div id="wrMsg" class="es"></div>`;

    container.querySelectorAll('[data-wm]').forEach((b) => b.onclick = () => { wrappedMode = b.dataset.wm; renderWrapped(container, ctx); });
    $('#wrCopy', container).onclick = async () => {
      const txt = `🦜 Mi ${wrappedMode === 'month' ? 'mes' : 'año'} en Dilo: ${s.xp || 0} XP · ${spoken} frases dichas · Racha de ${s.streak || 0} días · Liga ${sk.tier.name} · Palabra reto: "${hardestWord}".`;
      try { await navigator.clipboard.writeText(txt); $('#wrMsg', container).textContent = '✓ Resumen copiado para compartir.'; }
      catch { $('#wrMsg', container).textContent = txt; }
    };
    $('#wrPng', container).onclick = () => {
      try {
        const cv = document.createElement('canvas');
        cv.width = 900; cv.height = 1120;
        const c = cv.getContext('2d');
        const g = c.createLinearGradient(0, 0, 900, 1120);
        g.addColorStop(0, '#1D4ED8'); g.addColorStop(0.55, '#2F6BFF'); g.addColorStop(1, '#0E9F7A');
        c.fillStyle = g; c.fillRect(0, 0, 900, 1120);
        c.fillStyle = '#FFFFFF';
        c.font = '800 44px sans-serif';
        c.fillText(`dilo · ${wrappedMode === 'month' ? 'MI MES' : 'MI AÑO'}`, 70, 120);
        c.font = '800 62px sans-serif';
        c.fillText(`${myProfile(ctx).name}`, 70, 210);
        c.font = '700 32px sans-serif';
        c.fillStyle = 'rgba(255,255,255,0.88)';
        c.fillText(`Liga ${sk.tier.name} · ${sk.score} pts`, 70, 265);
        const boxes = [[`${s.xp || 0} XP`, 'Experiencia', 70, 340], [`${spoken}`, 'Frases habladas', 470, 340], [`${s.streak || 0} días`, 'Racha activa', 70, 560], [`${stamps}`, 'Sellos pasaporte', 470, 560]];
        for (const [val, lbl, bx, by] of boxes) {
          c.fillStyle = 'rgba(255,255,255,0.16)';
          c.fillRect(bx, by, 360, 180);
          c.fillStyle = '#FFFFFF'; c.font = '800 54px sans-serif'; c.fillText(val, bx + 28, by + 88);
          c.fillStyle = 'rgba(255,255,255,0.85)'; c.font = '700 28px sans-serif'; c.fillText(lbl, bx + 28, by + 136);
        }
        c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(70, 790, 760, 180);
        c.fillStyle = '#FFD257'; c.font = '700 28px sans-serif'; c.fillText('Palabra más retadora:', 100, 855);
        c.fillStyle = '#FFFFFF'; c.font = '800 46px sans-serif'; c.fillText(`"${hardestWord}"`, 100, 922);
        const a = document.createElement('a');
        a.href = cv.toDataURL('image/png');
        a.download = `dilo-wrapped-${wrappedMode}.png`;
        a.click();
        $('#wrMsg', container).textContent = '✓ Imagen descargada.';
      } catch { $('#wrMsg', container).textContent = 'No pudimos generar el PNG aquí; usa Copiar texto.'; }
    };
  }

  // #28 Motivación sana
  function renderWellbeing(container, ctx) {
    const wk = ctx.isoWeek();
    const restActive = ctx.S.restWeek === wk;
    const zen = Boolean(ctx.S.zenMode);

    container.innerHTML = `<div class="goal">
      <div class="row"><b>🌿 #28 Motivación sana y sostenible</b><span class="badge">${zen ? 'Modo Zen ON' : 'Equilibrio'}</span></div>
      <small style="color:var(--mut)">Aprender un idioma es un hábito de largo plazo, no una carrera de estrés ni castigos.</small>
    </div>
    <div class="card">
      <div class="row">
        <div><b>🧘 Modo sin presión (Zen)</b><small style="display:block;color:var(--mut)">Oculta rankings y contadores competitivos para enfocarte solo en disfrutar el idioma.</small></div>
        <button class="btn sm ${zen ? 'ok' : 'sec'}" id="wbZen">${zen ? 'Activado ✓' : 'Activar'}</button>
      </div>
    </div>
    <div class="card">
      <div class="row">
        <div><b>🛌 Día de descanso consciente</b><small style="display:block;color:var(--mut)">Protege tu racha esta semana (${esc(wk)}) si hoy necesitas descansar sin culpa.</small></div>
        <button class="btn sm ${restActive ? 'ok' : 'alt'}" style="margin:0" id="wbRest" ${restActive ? 'disabled' : ''}>${restActive ? 'Descanso activo ✓' : 'Usar hoy'}</button>
      </div>
    </div>
    <div class="card">
      <b>💡 Principios políglotas anti-ansiedad</b>
      <div class="tip">1. Equivocarse al hablar es prueba de que estás produciendo idioma real, no fallando.</div>
      <div class="tip">2. 10 minutos tranquilos un día ocupado valen oro frente a abandonar la semana.</div>
      <div class="tip">3. Tu meta es que te entiendan hoy, no sonar perfecto desde la primera semana.</div>
    </div>`;

    $('#wbZen', container).onclick = () => {
      ctx.S.zenMode = !ctx.S.zenMode;
      ctx.STORE.save(ctx.S);
      ctx.renderTab();
    };
    $('#wbRest', container).onclick = () => {
      ctx.S.restWeek = wk;
      ctx.S.rescue = wk;
      ctx.S.last = ctx.day();
      ctx.STORE.save(ctx.S);
      ctx.renderTab();
    };
  }

  window.DILO_FEAT_COMMUNITY = {
    renderClubs,
    renderVoiceNotes,
    renderConvTables,
    renderWrapped,
    renderWellbeing
  };
})();
