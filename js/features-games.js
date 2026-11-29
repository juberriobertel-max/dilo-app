(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FD = () => window.DILO_FEAT_DATA || {};
  const $ = (sel, root) => (root || document).querySelector(sel);

  let detIdx = 0;
  let swIdx = 0, swOk = 0, swTotal = 0, swResult = null;
  let predIdx = 0, predOk = 0;
  let fiIdx = 0, fiOk = 0;
  let blkIdx = 0, blkPicked = [], blkBank = [];
  let colIdx = 0, colOk = 0;
  let tfIdx = 0;
  let cityId = 'london', cityStop = 0;
  let idiomIdx = 0, jokeIdx = 0, jokeOpen = false;
  let rcIdx = 0, rcStepRem = {}, rcTimers = {};
  let subIdx = 0;

  function markStamp(ctx, stampId) {
    if (!stampId) return;
    ctx.S.stamps = { ...(ctx.S.stamps || {}), [stampId]: 1 };
    ctx.STORE.save(ctx.S);
  }

  // #8 Detective de errores
  function renderDetective(container, ctx) {
    const cases = FD().errorDetective || [];
    const cur = cases[detIdx % cases.length];
    if (!cur) return;
    const found = new Set();
    let wrongMsg = '';

    const draw = () => {
      const done = found.size === 3;
      container.innerHTML = `<div class="goal">
        <div class="row"><b>🕵️ #8 Detective de errores</b><span class="badge">${found.size}/3 encontrados</span></div>
        <small style="color:var(--mut)">Lee esta charla en inglés: tiene <b>3 errores típicos</b> de hispanohablante. Toca las 3 frases con error para corregirlas.</small>
      </div>
      <div class="card">
        <div class="row"><b>Caso ${detIdx % cases.length + 1}: ${esc(cur.t)}</b><button class="chip" id="detNextCase">Cambiar caso</button></div>
        <div class="dilo-chat" style="margin:6px 0">
          ${cur.lines.map((ln, i) => {
            const isFound = found.has(i);
            return `<button type="button" class="det-line ${ln.spk} ${isFound ? 'fixed' : ''}" data-dl="${i}">
              <b>${esc(ln.txt)}</b>
              ${isFound ? `<small class="det-fix">✅ Correcto: <b>${esc(ln.fix)}</b> · ${esc(ln.why)}</small>` : ''}
            </button>`;
          }).join('')}
        </div>
        ${wrongMsg ? `<div class="alert dilo-alert warn animate__animated animate__headShake">${esc(wrongMsg)}</div>` : ''}
        ${done ? `<div class="alert dilo-alert">🎉 ¡Caso resuelto! Encontraste los 3 errores clásicos.</div><button class="btn ok" id="detFinish">Reclamar +25 XP y siguiente caso</button>` : ''}
      </div>`;

      $('#detNextCase', container).onclick = () => { detIdx = (detIdx + 1) % cases.length; renderDetective(container, ctx); };
      container.querySelectorAll('[data-dl]').forEach((b) => b.onclick = () => {
        const i = +b.dataset.dl;
        const ln = cur.lines[i];
        if (found.has(i)) { ctx.speak(ln.fix); return; }
        if (ln.err) {
          found.add(i);
          wrongMsg = '';
          ctx.speak(ln.fix);
          if (found.size === 3) ctx.ART.confetti();
          draw();
        } else {
          wrongMsg = `Esa frase (“${ln.txt}”) sí está bien escrita. Busca otro error.`;
          ctx.speak(ln.txt);
          draw();
        }
      });
      if ($('#detFinish', container)) $('#detFinish', container).onclick = () => {
        ctx.S.gamesDone = { ...(ctx.S.gamesDone || {}), ['det_' + cur.id]: 1 };
        ctx.awardProgress(25, 'v');
        detIdx = (detIdx + 1) % cases.length;
        renderDetective(container, ctx);
      };
    };
    draw();
  }

  // #9 ¿Amigo o falso amigo? (Deslizar izquierda/derecha + botones + teclado)
  function renderFriendSwipe(container, ctx) {
    const deck = FD().friendSwipeCards || [];
    const cur = deck[swIdx % deck.length];
    if (!cur) return;

    const choose = (guessFriend) => {
      if (swResult) return;
      const ok = guessFriend === cur.isFriend;
      swTotal++;
      if (ok) {
        swOk++;
        if (swOk % 5 === 0) ctx.awardProgress(15, 'v');
      }
      swResult = { ok, guessFriend };
      ctx.speak(cur.word);
      draw();
    };

    const draw = () => {
      container.innerHTML = `<div class="goal">
        <div class="row"><b>🃏 #9 ¿Amigo o falso amigo?</b><span class="badge">${swOk}/${swTotal} aciertos</span></div>
        <small style="color:var(--mut)">Desliza la tarjeta a la <b>derecha →</b> si significa lo que parece, o a la <b>izquierda ←</b> si es una trampa.</small>
      </div>
      <div class="swipe-stage">
        <div class="swipe-card" id="swCard">
          <span class="swipe-stamp left" id="stLeft">⚠️ TRAMPA</span>
          <span class="swipe-stamp right" id="stRight">✅ AMIGO</span>
          <small style="color:var(--mut);text-transform:uppercase;letter-spacing:.06em;font-weight:800">Tarjeta ${swIdx % deck.length + 1} de ${deck.length}</small>
          <div style="font-size:2rem;font-weight:800;margin:8px 0">${esc(cur.word)}</div>
          <div class="es" style="margin:0">Parece: <b>“${esc(cur.looksLike)}”</b></div>
          <button class="chip" id="swSpeak" style="margin-top:8px">🔊 Escuchar</button>
        </div>
      </div>
      ${swResult ? `<div class="card animate__animated animate__fadeInUp animate__faster">
        <div class="row"><b>${swResult.ok ? '✅ ¡Exacto!' : '❌ ¡Caíste en el falso amigo!'}</b><span class="badge">${cur.isFriend ? 'Amigo real' : 'Falso amigo'}</span></div>
        <div>Significa: <b>${esc(cur.meaning)}</b></div>
        <small style="color:var(--mut)">Ej: “${esc(cur.ex)}” · 💡 ${esc(cur.tip)}</small>
        <button class="btn" id="swNext">Siguiente tarjeta ▶</button>
      </div>` : `<div class="seg">
        <button class="btn sec" id="swFalse">← Falso amigo</button>
        <button class="btn ok" id="swTrue">Amigo real →</button>
      </div>`}`;

      $('#swSpeak', container).onclick = (e) => { e.stopPropagation(); ctx.speak(cur.word); };
      if ($('#swFalse', container)) $('#swFalse', container).onclick = () => choose(false);
      if ($('#swTrue', container)) $('#swTrue', container).onclick = () => choose(true);
      if ($('#swNext', container)) $('#swNext', container).onclick = () => { swIdx++; swResult = null; renderFriendSwipe(container, ctx); };

      const card = $('#swCard', container);
      if (card && !swResult) {
        let startX = 0, dx = 0, dragging = false;
        const stL = $('#stLeft', container), stR = $('#stRight', container);
        card.onpointerdown = (e) => {
          if (e.target.closest('button')) return;
          dragging = true; startX = e.clientX; dx = 0;
          try { card.setPointerCapture(e.pointerId); } catch {}
        };
        card.onpointermove = (e) => {
          if (!dragging) return;
          dx = e.clientX - startX;
          card.style.transform = `translateX(${dx}px) rotate(${dx * 0.05}deg)`;
          if (stR) stR.style.opacity = Math.max(0, Math.min(1, dx / 70));
          if (stL) stL.style.opacity = Math.max(0, Math.min(1, -dx / 70));
        };
        const endDrag = () => {
          if (!dragging) return;
          dragging = false;
          if (dx > 75) choose(true);
          else if (dx < -75) choose(false);
          else {
            card.style.transform = '';
            if (stR) stR.style.opacity = 0;
            if (stL) stL.style.opacity = 0;
          }
        };
        card.onpointerup = endDrag;
        card.onpointercancel = endDrag;
      }
    };
    draw();
  }

  // #10 Predice la palabra siguiente
  function renderPredictNext(container, ctx) {
    const list = FD().predictNext || [];
    const cur = list[predIdx % list.length];
    if (!cur) return;
    let picked = null;

    const draw = () => {
      container.innerHTML = `<div class="goal">
        <div class="row"><b>🔮 #10 Predice la palabra siguiente</b><span class="badge">${predOk} aciertos</span></div>
        <small style="color:var(--mut)">Entrena tu intuición eligiendo cómo continúa naturalmente cada frase en inglés.</small>
      </div>
      <div class="card">
        <div class="big">${esc(cur.start)}</div>
        <small style="color:var(--mut)">${esc(cur.es)}</small>
        ${ctx.sh(cur.opts).map((o, i) => `<button class="opt ${picked === o ? 'sel' : ''}" data-po="${esc(o)}"><span class="keycap">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}
        ${picked ? `<div class="alert dilo-alert ${picked === cur.ans ? '' : 'warn'}">${picked === cur.ans ? '✅ ¡Natural!' : `❌ La expresión natural es <b>${esc(cur.ans)}</b>`} · ${esc(cur.why)}</div>
          <button class="btn" id="prNext">Siguiente frase ▶</button>` : ''}
      </div>`;

      container.querySelectorAll('[data-po]').forEach((b) => b.onclick = () => {
        if (picked) return;
        picked = b.dataset.po;
        if (picked === cur.ans) {
          predOk++;
          if (predOk % 4 === 0) ctx.awardProgress(15, 'v');
        }
        ctx.speak(cur.start.replace('___', cur.ans));
        draw();
      });
      if ($('#prNext', container)) $('#prNext', container).onclick = () => { predIdx++; renderPredictNext(container, ctx); };
    };
    draw();
  }

  // #11 Formal o informal
  function renderFormalInformal(container, ctx) {
    const list = FD().formalInformal || [];
    const cur = list[fiIdx % list.length];
    if (!cur) return;
    let picked = null;

    const draw = () => {
      const opts = cur.opts;
      container.innerHTML = `<div class="goal">
        <div class="row"><b>👔 #11 Formal o informal</b><span class="badge">${fiOk} aciertos</span></div>
        <small style="color:var(--mut)">Elige el tono adecuado según a quién le escribes o hablas.</small>
      </div>
      <div class="card">
        <div class="row"><b>${esc(cur.ctx)}</b><span class="badge lv">Para: ${esc(cur.target)}</span></div>
        ${opts.map((o, i) => `<button class="opt ${picked === i ? 'sel' : ''}" data-fio="${i}"><span class="keycap">${i + 1}</span><span>${esc(o.txt)}</span></button>`).join('')}
        ${picked !== null ? `<div class="alert dilo-alert ${opts[picked].ok ? '' : 'warn'}">${opts[picked].ok ? '✅ ¡Tono perfecto!' : '❌ Tono inadecuado.'} ${esc(opts[picked].why)}</div>
          <button class="btn" id="fiNext">Siguiente situación ▶</button>` : ''}
      </div>`;

      container.querySelectorAll('[data-fio]').forEach((b) => b.onclick = () => {
        if (picked !== null) return;
        picked = +b.dataset.fio;
        if (opts[picked].ok) { fiOk++; ctx.awardProgress(10, 'v'); }
        ctx.speak(opts[picked].txt);
        draw();
      });
      if ($('#fiNext', container)) $('#fiNext', container).onclick = () => { fiIdx++; renderFormalInformal(container, ctx); };
    };
    draw();
  }

  // #12 Bloques de frases (Click o Arrastrar sujeto + verbo + complemento)
  function initBlocksRound(ctx) {
    const list = FD().sentenceBlocks || [];
    const cur = list[blkIdx % list.length];
    if (!cur) return;
    blkPicked = [];
    blkBank = ctx.sh(cur.blocks.map((b, i) => ({ ...b, idx: i })));
  }

  function renderSentenceBlocks(container, ctx) {
    const list = FD().sentenceBlocks || [];
    const cur = list[blkIdx % list.length];
    if (!cur) return;
    if (!blkBank.length || blkBank.length !== cur.blocks.length) initBlocksRound(ctx);

    const draw = () => {
      const built = blkPicked.map((i) => cur.blocks[i]?.t).join(' ');
      const target = cur.blocks.map((b) => b.t).join(' ');
      const complete = blkPicked.length === cur.blocks.length;
      const isOk = complete && built === target;

      container.innerHTML = `<div class="goal">
        <div class="row"><b>🧱 #12 Bloques de frases</b><span class="badge">${blkIdx % list.length + 1}/${list.length}</span></div>
        <small style="color:var(--mut)">Toca o arrastra los bloques de color (Sujeto + Verbo + Complemento) en el orden natural del inglés.</small>
      </div>
      <div class="card">
        <div class="big">${esc(cur.es)}</div>
        <div class="block-slots" id="blkSlots">
          ${blkPicked.length ? blkPicked.map((bi, pos) => {
            const b = cur.blocks[bi];
            return `<button class="gblock c-${b.c}" data-br="${pos}"><small>${esc(b.role)}</small><b>${esc(b.t)}</b></button>`;
          }).join('') : '<small style="color:var(--mut)">Toca o suelta aquí los bloques en orden...</small>'}
        </div>
        <div class="block-bank" id="blkBank">
          ${blkBank.map((b) => {
            const used = blkPicked.includes(b.idx);
            return `<button class="gblock c-${b.c}" draggable="${!used}" data-ba="${b.idx}" ${used ? 'disabled style="opacity:.25"' : ''}><small>${esc(b.role)}</small><b>${esc(b.t)}</b></button>`;
          }).join('')}
        </div>
        ${complete ? `<div class="alert dilo-alert ${isOk ? '' : 'warn'}">${isOk ? `✅ ¡Perfecto! “${esc(target)}”` : `❌ Orden natural: <b>${esc(target)}</b>`}</div>
          <div class="seg"><button class="btn sec" id="blkRetry">↺ Reintentar</button><button class="btn ok" id="blkNext">Siguiente puzzle ▶</button></div>` : ''}
      </div>`;

      container.querySelectorAll('[data-ba]').forEach((el) => {
        el.onclick = () => {
          const i = +el.dataset.ba;
          if (!blkPicked.includes(i)) { blkPicked.push(i); ctx.speak(cur.blocks[i].t); draw(); }
        };
        el.ondragstart = (e) => { e.dataTransfer?.setData('text/plain', el.dataset.ba); };
      });
      container.querySelectorAll('[data-br]').forEach((el) => {
        el.onclick = () => {
          const pos = +el.dataset.br;
          blkPicked.splice(pos, 1);
          draw();
        };
      });
      const slots = $('#blkSlots', container);
      if (slots) {
        slots.ondragover = (e) => e.preventDefault();
        slots.ondrop = (e) => {
          e.preventDefault();
          const i = Number(e.dataTransfer?.getData('text/plain'));
          if (!Number.isNaN(i) && !blkPicked.includes(i)) { blkPicked.push(i); ctx.speak(cur.blocks[i].t); draw(); }
        };
      }
      if ($('#blkRetry', container)) $('#blkRetry', container).onclick = () => { blkPicked = []; draw(); };
      if ($('#blkNext', container)) $('#blkNext', container).onclick = () => {
        if (isOk) ctx.awardProgress(15, 'v');
        blkIdx++;
        initBlocksRound(ctx);
        renderSentenceBlocks(container, ctx);
      };
    };
    draw();
  }

  // #13 Colocaciones del día
  function renderCollocations(container, ctx) {
    const list = FD().collocations || [];
    const daily = list[(new Date().getDate()) % list.length];
    const cur = list[colIdx % list.length];
    if (!cur) return;
    let picked = null;

    const draw = () => {
      container.innerHTML = `${daily ? `<div class="hero-card" style="margin-top:4px">
        <div class="row"><span class="hero-kicker">⭐ Colocación del día</span><button class="chip" id="colDailySp">🔊 Escuchar</button></div>
        <div class="hero-title">${esc(daily.verb)} ${esc(daily.rest)} = ${esc(daily.es)}</div>
        <small style="color:var(--mut)">💡 ${esc(daily.trap)}</small>
      </div>` : ''}
      <div class="card">
        <div class="row"><b>🧩 Practica combinaciones naturales</b><span class="badge">${colOk} aciertos</span></div>
        <div class="big">___ ${esc(cur.rest)}</div>
        <small style="color:var(--mut)">Significa: <b>${esc(cur.es)}</b></small>
        <div class="seg3">
          ${ctx.sh(cur.opts).map((o) => `<button class="opt ${picked === o ? 'sel' : ''}" data-co="${esc(o)}" style="justify-content:center"><b>${esc(o)}</b></button>`).join('')}
        </div>
        ${picked ? `<div class="alert dilo-alert ${picked === cur.verb ? '' : 'warn'}">${picked === cur.verb ? `✅ ¡Exacto! <b>${esc(cur.verb)} ${esc(cur.rest)}</b>` : `❌ Se dice <b>${esc(cur.verb)} ${esc(cur.rest)}</b>`} · ${esc(cur.trap)}</div>
          <small style="color:var(--mut)">Ej: “${esc(cur.ex)}”</small>
          <button class="btn" id="colNext">Siguiente colocación ▶</button>` : ''}
      </div>`;

      if ($('#colDailySp', container)) $('#colDailySp', container).onclick = () => ctx.speak(daily.ex);
      container.querySelectorAll('[data-co]').forEach((b) => b.onclick = () => {
        if (picked) return;
        picked = b.dataset.co;
        if (picked === cur.verb) { colOk++; if (colOk % 4 === 0) ctx.awardProgress(15, 'v'); }
        ctx.speak(cur.ex);
        draw();
      });
      if ($('#colNext', container)) $('#colNext', container).onclick = () => { colIdx++; renderCollocations(container, ctx); };
    };
    draw();
  }

  // #14 Una situación, tres formas
  function renderThreeForms(container, ctx) {
    const list = FD().threeForms || [];
    const cur = list[tfIdx % list.length];
    if (!cur) return;

    container.innerHTML = `<div class="goal">
      <div class="row"><b>🎭 #14 Una situación, tres formas</b><span class="badge">${tfIdx % list.length + 1}/${list.length}</span></div>
      <small style="color:var(--mut)">Compara la misma idea en versión formal, neutra y coloquial para sonar siempre natural.</small>
    </div>
    <div class="card">
      <b>Situación: ${esc(cur.sit)}</b>
      <div class="tf-row">
        <span class="badge">👔 Formal</span>
        <b>${esc(cur.formal)}</b>
        <button class="chip" data-tfs="${esc(cur.formal)}">🔊</button>
      </div>
      <div class="tf-row">
        <span class="badge lv">💬 Neutra (todo terreno)</span>
        <b>${esc(cur.neutral)}</b>
        <button class="chip" data-tfs="${esc(cur.neutral)}">🔊</button>
      </div>
      <div class="tf-row">
        <span class="badge pro">👋 Coloquial</span>
        <b>${esc(cur.casual)}</b>
        <button class="chip" data-tfs="${esc(cur.casual)}">🔊</button>
      </div>
      <div class="tip">💡 ${esc(cur.note)}</div>
      <button class="btn" id="tfNext">Siguiente situación (+5 XP) ▶</button>
    </div>`;

    container.querySelectorAll('[data-tfs]').forEach((b) => b.onclick = () => ctx.speak(b.dataset.tfs));
    $('#tfNext', container).onclick = () => { ctx.awardProgress(5, 'v'); tfIdx++; renderThreeForms(container, ctx); };
  }

  // #17 Mapa de viaje
  function renderWorldMap(container, ctx) {
    const wps = FD().worldWaypoints || [];
    const xp = ctx.S.xp || 0;
    let currentIdx = 0;
    wps.forEach((w, i) => { if (xp >= w.xp) currentIdx = i; });
    const cur = wps[currentIdx];
    const nxt = wps[currentIdx + 1] || null;
    const pts = wps.map((w) => `${w.x},${w.y}`).join(' ');

    container.innerHTML = `<div class="goal">
      <div class="row"><b>🗺️ #17 Mapa de viaje mundial</b><span class="badge">${xp} XP</span></div>
      <small style="color:var(--mut)">Tu avatar viaja por el mundo a medida que sumas XP en lecciones, juegos y pronunciación.</small>
    </div>
    <div class="card">
      <div class="map-wrap">
        <svg viewBox="0 0 460 235" class="world-svg" role="img" aria-label="Mapa de progreso mundial">
          <rect width="460" height="235" rx="18" fill="var(--elev)"/>
          <!-- Stylized continents -->
          <path d="M55 58 C88 44,132 52,148 76 C158 92,138 118,122 128 C96 124,78 106,62 92 Z" fill="color-mix(in srgb,var(--g) 22%,var(--line))"/>
          <path d="M110 138 C142 135,176 155,172 192 C164 218,136 226,120 202 C108 182,102 158,110 138 Z" fill="color-mix(in srgb,var(--g) 22%,var(--line))"/>
          <path d="M212 46 C268 38,342 44,394 74 C410 92,388 128,348 134 C312 136,284 114,248 112 C220 108,204 82,212 46 Z" fill="color-mix(in srgb,var(--b) 18%,var(--line))"/>
          <path d="M222 118 C258 116,284 138,278 176 C268 206,238 212,226 184 C216 160,214 136,222 118 Z" fill="color-mix(in srgb,var(--b) 18%,var(--line))"/>
          <path d="M350 170 C384 164,412 178,408 204 C394 218,360 214,348 194 Z" fill="color-mix(in srgb,var(--y) 26%,var(--line))"/>
          <polyline points="${pts}" fill="none" stroke="var(--b)" stroke-width="2.5" stroke-dasharray="5 5" opacity=".7"/>
          ${wps.map((w, i) => {
            const reached = xp >= w.xp;
            const isCur = i === currentIdx;
            return `<g>
              <circle cx="${w.x}" cy="${w.y}" r="${isCur ? 9 : 6}" fill="${reached ? 'var(--g)' : 'var(--mut)'}" stroke="#fff" stroke-width="2"/>
              <text x="${w.x}" y="${w.y - 11}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink)">${w.flag} ${esc(w.city)}</text>
              ${isCur ? `<text x="${w.x}" y="${w.y + 4}" text-anchor="middle" font-size="11">${esc(ctx.S.avatar || '🦜')}</text>` : ''}
            </g>`;
          }).join('')}
        </svg>
      </div>
      <div class="alert dilo-alert">📍 Estás en <b>${cur.flag} ${esc(cur.city)}</b> · ${esc(cur.note)}</div>
      <small style="color:var(--mut)">${nxt ? `Siguiente escala: <b>${nxt.flag} ${esc(nxt.city)}</b> al llegar a ${nxt.xp} XP (te faltan ${nxt.xp - xp} XP).` : '🌍 ¡Completaste toda la vuelta al mundo!'}</small>
    </div>`;
  }

  // #15 Pasaporte de viajero
  function renderPassport(container, ctx) {
    const stamps = ctx.S.stamps || {};
    const cities = FD().cities || [];
    const allStamps = [
      ...cities.map((c) => ({ id: 'city_' + c.id, title: c.stamp, sub: c.name, color: c.color, ic: c.flag })),
      { id: 'A1', title: 'NIVEL A1', sub: 'Base sólida', color: '#0E9F7A', ic: '🌱' },
      { id: 'A2', title: 'NIVEL A2', sub: 'Vida diaria', color: '#2F6BFF', ic: '✈️' },
      { id: 'B1', title: 'NIVEL B1', sub: 'Trabajo e ideas', color: '#D97706', ic: '💼' },
      { id: 'B2', title: 'NIVEL B2', sub: 'Fluidez alta', color: '#7C3AED', ic: '👑' },
      { id: 'real_1', title: 'MUNDO REAL', sub: 'Primer reto real', color: '#059669', ic: '🌍' },
      { id: 'detective', title: 'DETECTIVE', sub: 'Caza errores', color: '#E03E48', ic: '🕵️' }
    ];
    const doneKeys = Object.keys(ctx.S.done || {});
    const earned = new Set(Object.keys(stamps));
    if (doneKeys.length >= 1) earned.add('A1');
    if (ctx.PROG.cefrIdx(ctx.PROG.getUnlockedCefr(ctx.S, ctx.S.lang, ctx.L())) >= 1) earned.add('A2');
    if (ctx.PROG.cefrIdx(ctx.PROG.getUnlockedCefr(ctx.S, ctx.S.lang, ctx.L())) >= 2) earned.add('B1');
    if (ctx.PROG.cefrIdx(ctx.PROG.getUnlockedCefr(ctx.S, ctx.S.lang, ctx.L())) >= 3) earned.add('B2');
    if (Object.keys(ctx.S.doneChallenges || {}).length >= 1 || (ctx.S.realMoments || []).length >= 1) earned.add('real_1');
    if (Object.keys(ctx.S.gamesDone || {}).some((k) => k.startsWith('det_'))) earned.add('detective');

    container.innerHTML = `<div class="goal">
      <div class="row"><b>🛂 #15 Pasaporte de viajero</b><span class="badge">${earned.size}/${allStamps.length} sellos</span></div>
      <small style="color:var(--mut)">Gana un sello oficial por cada ciudad recorrida en “Un día en...”, cada nivel CEFR y tus retos en el mundo real.</small>
    </div>
    <div class="passport-grid">
      ${allStamps.map((s) => {
        const has = earned.has(s.id);
        return `<div class="stamp-card ${has ? 'on' : 'locked'}" style="--sc:${s.color}">
          <div class="stamp-ring"><span>${s.ic}</span><b>${esc(s.title)}</b></div>
          <small>${esc(s.sub)}</small>
          <span class="badge">${has ? '✓ Sellado' : 'Por sellar'}</span>
        </div>`;
      }).join('')}
    </div>`;
  }

  // #16 Un día en...
  function renderCityWalk(container, ctx) {
    const cities = FD().cities || [];
    const city = cities.find((c) => c.id === cityId) || cities[0];
    if (!city) return;
    const stop = city.stops[cityStop];
    let quizPicked = null;

    const draw = () => {
      container.innerHTML = `<div class="goal">
        <div class="row"><b>🧳 #16 Un día en ${esc(city.name)}</b><span class="badge">${city.flag} ${Math.min(cityStop + 1, city.stops.length + 1)}/${city.stops.length + 1}</span></div>
        <div class="pillrow">${cities.map((c) => `<button class="chip ${c.id === city.id ? 'on' : ''}" data-cid="${c.id}">${c.flag} ${esc(c.name)}</button>`).join('')}</div>
      </div>
      ${stop ? `<div class="card">
        <small class="badge lv">Parada ${cityStop + 1}: ${esc(stop.place)}</small>
        <div class="say"><button id="cwPlay" aria-label="Escuchar">${ctx.ART.icon('volume', 20)}</button><b class="big" style="font-size:1.22rem">${esc(stop.en)}</b></div>
        <p class="es">${esc(stop.es)}</p>
        <div class="tip">🗣️ Vocabulario local: ${esc(stop.slang)}</div>
        <div class="seg">
          <button class="btn sec" id="cwPrev" ${cityStop === 0 ? 'disabled' : ''}>◀ Atrás</button>
          <button class="btn" id="cwNext">Siguiente parada ▶</button>
        </div>
      </div>` : `<div class="card">
        <b>🛂 Último paso para sellar tu pasaporte</b>
        <p class="ask" style="font-size:1.05rem">${esc(city.quiz[0])}</p>
        ${ctx.sh(city.quiz.slice(1)).map((o) => `<button class="opt ${quizPicked === o ? 'sel' : ''}" data-cq="${esc(o)}">${esc(o)}</button>`).join('')}
        ${quizPicked ? `<div class="alert dilo-alert ${quizPicked === city.quiz[1] ? '' : 'warn'}">${quizPicked === city.quiz[1] ? `✅ ¡Sello “${esc(city.stamp)}” añadido a tu pasaporte!` : `❌ Respuesta correcta: <b>${esc(city.quiz[1])}</b>`}</div>
          <button class="btn ok" id="cwReset">Volver al inicio de ${esc(city.name)}</button>` : ''}
      </div>`}`;

      container.querySelectorAll('[data-cid]').forEach((b) => b.onclick = () => { cityId = b.dataset.cid; cityStop = 0; renderCityWalk(container, ctx); });
      if ($('#cwPlay', container)) $('#cwPlay', container).onclick = () => ctx.speak(stop.en);
      if ($('#cwPrev', container)) $('#cwPrev', container).onclick = () => { cityStop = Math.max(0, cityStop - 1); draw(); };
      if ($('#cwNext', container)) $('#cwNext', container).onclick = () => { cityStop++; draw(); };
      container.querySelectorAll('[data-cq]').forEach((b) => b.onclick = () => {
        if (quizPicked) return;
        quizPicked = b.dataset.cq;
        if (quizPicked === city.quiz[1]) {
          markStamp(ctx, 'city_' + city.id);
          ctx.awardProgress(25, 'i');
          ctx.ART.confetti('gold');
        }
        draw();
      });
      if ($('#cwReset', container)) $('#cwReset', container).onclick = () => { cityStop = 0; renderCityWalk(container, ctx); };
      ctx.ART.hydrateIcons();
    };
    draw();
  }

  // #18 Modismos con historia
  function renderIdioms(container, ctx) {
    const list = FD().idioms || [];
    const cur = list[idiomIdx % list.length];
    if (!cur) return;
    let picked = null;

    const draw = () => {
      container.innerHTML = `<div class="goal">
        <div class="row"><b>📜 #18 Modismos con historia</b><span class="badge">${idiomIdx % list.length + 1}/${list.length}</span></div>
        <small style="color:var(--mut)">Cuando entiendes de dónde viene un modismo, nunca más se te olvida.</small>
      </div>
      <div class="card">
        <div class="row"><span style="font-size:2rem">${cur.icon}</span><button class="chip" id="idSp">🔊 Escuchar</button></div>
        <div class="big">${esc(cur.phrase)}</div>
        <small style="color:var(--mut)">${esc(cur.es)}</small>
        <div class="tip">📖 Origen: ${esc(cur.story)}</div>
        <small>Ej: “${esc(cur.ex)}”</small>
        <p class="ask" style="font-size:1rem;margin:6px 0">${esc(cur.q[0])}</p>
        ${ctx.sh(cur.q.slice(1)).map((o) => `<button class="opt ${picked === o ? 'sel' : ''}" data-ido="${esc(o)}">${esc(o)}</button>`).join('')}
        ${picked ? `<div class="alert dilo-alert">${picked === cur.q[1] ? '✅ ¡Así es!' : `💡 Significa: ${esc(cur.q[1])}`}</div>
          <button class="btn" id="idNext">Siguiente modismo ▶</button>` : ''}
      </div>`;

      $('#idSp', container).onclick = () => ctx.speak(cur.ex);
      container.querySelectorAll('[data-ido]').forEach((b) => b.onclick = () => {
        if (picked) return;
        picked = b.dataset.ido;
        if (picked === cur.q[1]) ctx.awardProgress(10, 'i');
        draw();
      });
      if ($('#idNext', container)) $('#idNext', container).onclick = () => { idiomIdx++; renderIdioms(container, ctx); };
    };
    draw();
  }

  // #19 Chistes explicados
  function renderJokes(container, ctx) {
    const list = FD().jokes || [];
    const cur = list[jokeIdx % list.length];
    if (!cur) return;

    const draw = () => {
      container.innerHTML = `<div class="goal">
        <div class="row"><b>😄 #19 Humor y juegos de palabras</b><span class="badge">${jokeIdx % list.length + 1}/${list.length}</span></div>
        <small style="color:var(--mut)">El doble sentido retiene el vocabulario mucho mejor que memorizar listas.</small>
      </div>
      <div class="card">
        <div class="say"><button id="jkPlay1" aria-label="Escuchar pregunta">${ctx.ART.icon('volume', 20)}</button><b class="big" style="font-size:1.25rem">${esc(cur.setup)}</b></div>
        ${!jokeOpen ? `<button class="btn alt" id="jkReveal">😄 Ver remate y explicación</button>`
        : `<div class="alert dilo-alert animate__animated animate__fadeInUp animate__faster" style="flex-direction:column;align-items:flex-start">
            <b style="font-size:1.15rem">😂 ${esc(cur.punch)}</b>
            <small>${esc(cur.why)}</small>
            <button class="chip" id="jkPlay2">🔊 Escuchar remate</button>
          </div>
          <button class="btn" id="jkNext">Otro chiste ▶</button>`}
      </div>`;

      $('#jkPlay1', container).onclick = () => ctx.speak(cur.setup);
      if ($('#jkReveal', container)) $('#jkReveal', container).onclick = () => { jokeOpen = true; ctx.speak(cur.punch); draw(); };
      if ($('#jkPlay2', container)) $('#jkPlay2', container).onclick = () => ctx.speak(cur.punch);
      if ($('#jkNext', container)) $('#jkNext', container).onclick = () => { jokeIdx++; jokeOpen = false; ctx.awardProgress(5, 'i'); renderJokes(container, ctx); };
      ctx.ART.hydrateIcons();
    };
    draw();
  }

  // #20 Retos cotidianos
  function renderDailyChallenges(container, ctx) {
    const list = FD().dailyChallenges || [];
    const doneMap = ctx.S.doneChallenges || {};

    container.innerHTML = `<div class="goal">
      <div class="row"><b>🌍 #20 Retos en tu mundo real</b><span class="badge">${Object.keys(doneMap).length}/${list.length}</span></div>
      <small style="color:var(--mut)">Saca el idioma de la app hoy mismo con misiones concretas.</small>
    </div>
    ${list.map((c) => {
      const done = Boolean(doneMap[c.id]);
      return `<div class="card">
        <div class="row"><b>${esc(c.t)}</b><span class="badge ${done ? '' : 'lv'}">${done ? '✓ Completado' : `+${c.xp} XP · ${c.mins}m`}</span></div>
        <small style="color:var(--mut)">${esc(c.d)}</small>
        <button class="btn sm ${done ? 'sec' : 'ok'}" data-dc="${c.id}" ${done ? 'disabled' : ''}>${done ? '✓ Hecho' : 'Marcar como logrado'}</button>
      </div>`;
    }).join('')}`;

    container.querySelectorAll('[data-dc]').forEach((b) => b.onclick = () => {
      const id = b.dataset.dc;
      const ch = list.find((x) => x.id === id);
      ctx.S.doneChallenges = { ...(ctx.S.doneChallenges || {}), [id]: 1 };
      markStamp(ctx, 'real_1');
      ctx.awardProgress(ch?.xp || 25, 'o');
      ctx.ART.confetti();
      renderDailyChallenges(container, ctx);
    });
  }

  // #21 Diario de momentos reales
  function renderRealJournal(container, ctx) {
    const moments = ctx.S.realMoments || [];
    const badges = FD().realBadges || [];

    container.innerHTML = `<div class="goal">
      <div class="row"><b>📔 #21 Diario de momentos reales</b><span class="badge">${moments.length} momentos</span></div>
      <small style="color:var(--mut)">Registra cada vez que usaste el idioma fuera de Dilo (en un video, café, trabajo o chat) y desbloquea insignias.</small>
    </div>
    <div class="card">
      <b>Registrar momento de hoy</b>
      <select class="in" id="rmType" aria-label="Tipo de momento">
        <option value="☕ Pedí o hablé en voz alta">☕ Pedí o hablé en voz alta</option>
        <option value="🎬 Entendí un video / serie">🎬 Entendí un video / serie</option>
        <option value="💼 Lo usé en trabajo / estudio">💼 Lo usé en trabajo / estudio</option>
        <option value="📱 Chat o lectura real">📱 Chat o lectura real</option>
      </select>
      <input class="in" id="rmNote" maxlength="140" placeholder="Ej: Entendí casi todo un reel sin subtítulos en español">
      <button class="btn ok" id="rmSave">Guardar momento real (+20 XP)</button>
      <div id="rmMsg" class="es"></div>
    </div>
    <div class="card">
      <b>🏅 Insignias del mundo real</b>
      <div class="pillrow">
        ${badges.map((b) => {
          const on = moments.length >= b.n;
          return `<span class="chip ${on ? 'on' : ''}" style="${on ? '' : 'opacity:.45'}">${b.ic} ${esc(b.name)} (${b.n})</span>`;
        }).join('')}
      </div>
    </div>
    ${moments.length ? `<h2>Tus últimos momentos reales</h2>${moments.slice(-6).reverse().map((m) => `<div class="kp"><span><b>${esc(m.type)}</b><br><small>${esc(m.date)} · ${esc(m.note)}</small></span><span>✨</span></div>`).join('')}` : ''}`;

    $('#rmSave', container).onclick = () => {
      const note = ($('#rmNote', container)?.value || '').trim();
      if (!note) { $('#rmMsg', container).textContent = 'Cuéntanos brevemente qué hiciste en el mundo real.'; return; }
      const entry = { id: 'rm_' + Date.now(), date: ctx.day(), type: $('#rmType', container).value, note };
      ctx.S.realMoments = (ctx.S.realMoments || []).concat([entry]).slice(-50);
      markStamp(ctx, 'real_1');
      ctx.awardProgress(20, 'o');
      ctx.ART.confetti();
      renderRealJournal(container, ctx);
    };
  }

  // #22 Recetas en inglés con temporizadores
  function renderRecipes(container, ctx) {
    const recipes = FD().recipes || [];
    const cur = recipes[rcIdx % recipes.length];
    if (!cur) return;

    const clearAllTimers = () => {
      Object.values(rcTimers).forEach(clearInterval);
      rcTimers = {};
    };

    const draw = () => {
      container.innerHTML = `<div class="goal">
        <div class="row"><b>🍳 #22 Recetas en inglés paso a paso</b><span class="badge">${cur.icon} Cocina real</span></div>
        <small style="color:var(--mut)">Aprende verbos de cocina y sigue cada paso con su temporizador mientras preparas algo rico.</small>
        <div class="pillrow">${recipes.map((r, i) => `<button class="chip ${i === rcIdx % recipes.length ? 'on' : ''}" data-rci="${i}">${r.icon} ${esc(r.t)}</button>`).join('')}</div>
      </div>
      <div class="card">
        <b>Ingredientes (toca para escuchar):</b>
        <div class="pillrow">${cur.ing.map(([en, es]) => `<button class="chip" data-rcsp="${esc(en)}">🔊 ${esc(en)} <small>(${esc(es)})</small></button>`).join('')}</div>
      </div>
      ${cur.steps.map((st, idx) => {
        const key = `${cur.id}_${idx}`;
        const rem = rcStepRem[key] ?? st.sec;
        const running = Boolean(rcTimers[key]);
        const mm = Math.floor(rem / 60), ss = String(rem % 60).padStart(2, '0');
        return `<div class="card">
          <div class="row"><b>Paso ${idx + 1}</b><span class="badge">${mm}:${ss}</span></div>
          <div class="say"><button data-rcsp="${esc(st.en)}" aria-label="Escuchar paso">${ctx.ART.icon('volume', 18)}</button><div><b>${esc(st.en)}</b><small style="display:block;color:var(--mut)">${esc(st.es)}</small></div></div>
          <div class="pillrow">
            <button class="btn sm ${running ? 'alt' : ''}" data-rctog="${idx}">${running ? '⏸ Pausa' : '▶ Temporizador'}</button>
            <button class="btn sm sec" data-rcrst="${idx}">↺ Reiniciar</button>
          </div>
        </div>`;
      }).join('')}
      <button class="btn ok" id="rcDone">✓ ¡Terminé la receta! (+25 XP)</button>`;

      container.querySelectorAll('[data-rci]').forEach((b) => b.onclick = () => { clearAllTimers(); rcIdx = +b.dataset.rci; draw(); });
      container.querySelectorAll('[data-rcsp]').forEach((b) => b.onclick = () => ctx.speak(b.dataset.rcsp));
      container.querySelectorAll('[data-rctog]').forEach((b) => b.onclick = () => {
        const idx = +b.dataset.rctog, key = `${cur.id}_${idx}`;
        if (rcTimers[key]) { clearInterval(rcTimers[key]); delete rcTimers[key]; draw(); return; }
        if (rcStepRem[key] == null || rcStepRem[key] <= 0) rcStepRem[key] = cur.steps[idx].sec;
        rcTimers[key] = ctx.setIV(() => {
          rcStepRem[key] = Math.max(0, (rcStepRem[key] ?? 0) - 1);
          if (rcStepRem[key] <= 0) {
            clearInterval(rcTimers[key]); delete rcTimers[key];
            window.DILO_SOUNDSCAPE?.playBeep(880, 0.25, 0.08);
          }
          draw();
        }, 1000);
        draw();
      });
      container.querySelectorAll('[data-rcrst]').forEach((b) => b.onclick = () => {
        const idx = +b.dataset.rcrst, key = `${cur.id}_${idx}`;
        if (rcTimers[key]) { clearInterval(rcTimers[key]); delete rcTimers[key]; }
        rcStepRem[key] = cur.steps[idx].sec;
        draw();
      });
      $('#rcDone', container).onclick = () => { clearAllTimers(); ctx.awardProgress(25, 'o'); ctx.ART.confetti(); };
      ctx.ART.hydrateIcons();
    };
    draw();
  }

  // #23 Reto de subtítulos (100% libre de contenido protegido)
  function renderSubtitles(container, ctx) {
    const list = FD().subtitleChallenges || [];
    const cur = list[subIdx % list.length];
    if (!cur) return;
    let spotted = new Set(), answers = {};

    const draw = () => {
      container.innerHTML = `<div class="goal">
        <div class="row"><b>📺 #23 Reto semanal de subtítulos</b><span class="badge">${esc(cur.lv)}</span></div>
        <small style="color:var(--mut)">Guía de práctica con videos abiertos que tú elijas ver (sin material protegido dentro de Dilo).</small>
        <div class="pillrow">${list.map((s, i) => `<button class="chip ${i === subIdx % list.length ? 'on' : ''}" data-sbi="${i}">${s.icon} Semana ${i + 1}</button>`).join('')}</div>
      </div>
      <div class="card">
        <b>${esc(cur.t)}</b>
        <small style="color:var(--mut)">${esc(cur.guide)}</small>
        <small style="font-weight:800;margin-top:4px">Marca las expresiones que atrapes al ver tu video (tócalas para oírlas):</small>
        <div class="pillrow">${cur.phrases.map((p, i) => `<button class="chip ${spotted.has(i) ? 'on' : ''}" data-sbp="${i}">${spotted.has(i) ? '✓' : '🔊'} ${esc(p)}</button>`).join('')}</div>
      </div>
      <div class="card">
        <b>Mini-cuestionario después de ver</b>
        ${cur.q.map((item, qi) => `<div style="margin-top:6px">
          <small style="font-weight:800;display:block;margin-bottom:4px">${qi + 1}. ${esc(item[0])}</small>
          ${ctx.sh(item.slice(1)).map((opt) => `<button class="opt ${answers[qi] === opt ? 'sel' : ''}" data-sbq="${qi}" data-sbo="${esc(opt)}">${esc(opt)}</button>`).join('')}
        </div>`).join('')}
        <button class="btn ok" id="sbCheck">Completar reto (+20 XP)</button>
        <div id="sbFb" class="es"></div>
      </div>`;

      container.querySelectorAll('[data-sbi]').forEach((b) => b.onclick = () => { subIdx = +b.dataset.sbi; renderSubtitles(container, ctx); });
      container.querySelectorAll('[data-sbp]').forEach((b) => b.onclick = () => {
        const i = +b.dataset.sbp;
        spotted.add(i);
        ctx.speak(cur.phrases[i].replace(/\.\.\./g, ''));
        draw();
      });
      container.querySelectorAll('[data-sbq]').forEach((b) => b.onclick = () => {
        answers[+b.dataset.sbq] = b.dataset.sbo;
        draw();
      });
      $('#sbCheck', container).onclick = () => {
        const ok = cur.q.filter((item, qi) => answers[qi] === item[1]).length;
        if (ok >= 2) {
          ctx.awardProgress(20, 'i');
          ctx.ART.confetti();
          $('#sbFb', container).innerHTML = `<b style="color:var(--g)">✓ ¡Excelente! Acertaste ${ok}/${cur.q.length} y sumaste +20 XP.</b>`;
        } else {
          $('#sbFb', container).innerHTML = `<b style="color:var(--r)">Acertaste ${ok}/${cur.q.length}. Revisa las opciones y vuelve a intentar.</b>`;
        }
      };
    };
    draw();
  }

  window.DILO_FEAT_GAMES = {
    renderDetective,
    renderFriendSwipe,
    renderPredictNext,
    renderFormalInformal,
    renderSentenceBlocks,
    renderCollocations,
    renderThreeForms,
    renderWorldMap,
    renderPassport,
    renderCityWalk,
    renderIdioms,
    renderJokes,
    renderDailyChallenges,
    renderRealJournal,
    renderRecipes,
    renderSubtitles
  };
})();
