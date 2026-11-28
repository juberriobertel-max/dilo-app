(function () {
  const CONTRACTIONS = [
    [/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'], [/\bthey're\b/g, 'they are'],
    [/\bhe's\b/g, 'he is'], [/\bshe's\b/g, 'she is'], [/\bit's\b/g, 'it is'], [/\bthat's\b/g, 'that is'],
    [/\bwhat's\b/g, 'what is'], [/\bthere's\b/g, 'there is'], [/\blet's\b/g, 'let us'], [/\bdon't\b/g, 'do not'],
    [/\bdoesn't\b/g, 'does not'], [/\bdidn't\b/g, 'did not'], [/\bcan't\b/g, 'cannot'], [/\bwon't\b/g, 'will not'],
    [/\bisn't\b/g, 'is not'], [/\baren't\b/g, 'are not'], [/\bi'll\b/g, 'i will'], [/\bi've\b/g, 'i have'],
    [/\bi'd\b/g, 'i would'], [/\bgonna\b/g, 'going to'], [/\bwanna\b/g, 'want to'], [/\bgotcha\b/g, 'got you']
  ];

  const HOMOPHONES = [
    ['to', 'two', 'too'], ['there', 'their', 'theyre'], ['for', 'four'], ['know', 'no'],
    ['right', 'write'], ['sea', 'see'], ['hour', 'our'], ['here', 'hear'], ['by', 'buy', 'bye'],
    ['one', 'won'], ['wait', 'weight'], ['sun', 'son'], ['meat', 'meet'], ['week', 'weak'], ['brake', 'break']
  ];

  const CONFUSIONS = {
    three: ['tree', 'free', 'trio'],
    think: ['tink', 'sink', 'fink', 'thing'],
    this: ['dis', 'these', 'thes'],
    that: ['dat', 'dad'],
    they: ['day', 'dey'],
    thank: ['tank', 'sank'],
    thanks: ['tanks', 'sanks'],
    seat: ['sheet', 'sit'],
    sheet: ['seat', 'shit'],
    beach: ['bitch', 'peach', 'beech'],
    live: ['leave', 'life'],
    leave: ['live', 'leaf'],
    very: ['berry', 'wery'],
    work: ['walk', 'war', 'fork'],
    walk: ['work', 'wall'],
    world: ['word', 'war'],
    sheep: ['ship', 'cheap'],
    cheap: ['sheep', 'chip'],
    station: ['estacion', 'estation'],
    school: ['escuela', 'eschool'],
    speak: ['espeak', 'spik'],
    start: ['estart', 'star'],
    store: ['estore', 'stor'],
    student: ['estudent', 'estudente']
  };

  function tokenize(s, expand) {
    let t = String(s || '').toLowerCase().replace(/[’‘]/g, "'");
    if (expand) {
      for (const [rx, rp] of CONTRACTIONS) t = t.replace(rx, rp);
    }
    return t.replace(/[.,!?¿¡“”"'():;—-]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  }

  function lev(a, b) {
    if (a === b) return 0;
    const n = a.length, m = b.length;
    if (!n) return m;
    if (!m) return n;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 0; i <= n; i++) dp[i][0] = i;
    for (let j = 0; j <= m; j++) dp[0][j] = j;
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
      }
    }
    return dp[n][m];
  }

  function skeleton(w) {
    return String(w || '')
      .toLowerCase()
      .replace(/^ph/, 'f')
      .replace(/ck/g, 'k')
      .replace(/v/g, 'b')
      .replace(/z/g, 's')
      .replace(/th/g, 't')
      .replace(/sh/g, 's')
      .replace(/[aeiouà-ÿ]/g, '')
      .replace(/(.)\1+/g, '$1');
  }

  function sameHomophone(a, b) {
    return HOMOPHONES.some((grp) => grp.includes(a) && grp.includes(b));
  }

  function isKnownConfusion(target, spoken) {
    const t = target.toLowerCase(), s = spoken.toLowerCase();
    return Boolean(CONFUSIONS[t] && CONFUSIONS[t].includes(s));
  }

  function wordSimilarity(target, spoken) {
    const a = target.toLowerCase(), b = spoken.toLowerCase();
    if (!a || !b) return { status: 'miss', sim: 0 };
    if (a === b || sameHomophone(a, b)) return { status: 'ok', sim: 1 };
    if (isKnownConfusion(a, b)) return { status: 'close', sim: 0.52 };
    const d = lev(a, b);
    const maxLen = Math.max(a.length, b.length);
    const ratio = maxLen ? 1 - d / maxLen : 0;
    const skMatch = skeleton(a).length >= 2 && skeleton(a) === skeleton(b);
    if (ratio >= 0.55 || skMatch) return { status: 'close', sim: Math.min(0.65, Math.max(0.48, ratio * 0.75)) };
    return { status: 'miss', sim: ratio * 0.35 };
  }

  function alignWords(targetWords, spokenWords) {
    const n = targetWords.length, m = spokenWords.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    const back = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(''));
    for (let i = 1; i <= n; i++) { dp[i][0] = dp[i - 1][0] + 1.2; back[i][0] = 'U'; }
    for (let j = 1; j <= m; j++) { dp[0][j] = dp[0][j - 1] + 0.6; back[0][j] = 'L'; }

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const res = wordSimilarity(targetWords[i - 1], spokenWords[j - 1]);
        const subCost = res.status === 'ok' ? 0 : res.status === 'close' ? 0.55 : 1.45;
        const cDiag = dp[i - 1][j - 1] + subCost;
        const cUp = dp[i - 1][j] + 1.2;
        const cLeft = dp[i][j - 1] + 0.6;
        if (cDiag <= cUp && cDiag <= cLeft) { dp[i][j] = cDiag; back[i][j] = 'D'; }
        else if (cUp <= cLeft) { dp[i][j] = cUp; back[i][j] = 'U'; }
        else { dp[i][j] = cLeft; back[i][j] = 'L'; }
      }
    }

    const pairs = [];
    let i = n, j = m;
    while (i > 0 || j > 0) {
      const b = back[i][j];
      if (b === 'D') {
        pairs.unshift({ target: targetWords[i - 1], spoken: spokenWords[j - 1] });
        i--; j--;
      } else if (b === 'U') {
        pairs.unshift({ target: targetWords[i - 1], spoken: '' });
        i--;
      } else {
        j--;
      }
    }
    return pairs;
  }

  function diagnoseWord(target, spoken, langKey) {
    const w = String(target || '').toLowerCase();
    const s = String(spoken || '').toLowerCase();

    if (langKey === 'pt') {
      if (/[ãõ]/.test(w) || /(ão|ões|ães)$/.test(w)) {
        return { key: 'pt_nasal', title: `Sonido nasal en “${target}”`, fix: 'Deja salir un poco de aire por la nariz al pronunciar las vocales con tilde (~) o terminadas en -ão.' };
      }
      if (/lh|nh/.test(w)) {
        return { key: 'pt_palatal', title: `Dígrafo lh/nh en “${target}”`, fix: '“nh” suena como nuestra “ñ”, y “lh” como una “ll” muy suave.' };
      }
      if (/^[r]/.test(w) || /rr/.test(w)) {
        return { key: 'pt_r', title: `La “r” suave de Brasil en “${target}”`, fix: 'En portugués brasileño la r inicial o doble suena suave desde la garganta, casi como una “j” ligera.' };
      }
      return { key: `word_${w}`, title: `Practica “${target}”`, fix: s ? `Sonó parecido a “${s}”. Toca la palabra para escucharla despacio.` : 'Te saltaste esta palabra o sonó muy bajito. Toca para escucharla.' };
    }

    if (langKey === 'fr') {
      if (/[dtpsxz]$/.test(w) && w.length > 2) {
        return { key: 'fr_silent', title: `Letra final muda en “${target}”`, fix: 'En francés la consonante final (-s, -t, -d, -x, -z) normalmente NO se pronuncia.' };
      }
      if (/u|ou/.test(w)) {
        return { key: 'fr_u', title: `Vocal “u / ou” en “${target}”`, fix: '“ou” suena como la “u” española; “u” sola se hace poniendo labios de “u” pero intentando decir “i”.' };
      }
      if (/r/.test(w)) {
        return { key: 'fr_r', title: `La “r” francesa en “${target}”`, fix: 'Pronuncia la “r” suavemente atrás en la garganta sin vibrar la punta de la lengua.' };
      }
      return { key: `word_${w}`, title: `Practica “${target}”`, fix: s ? `Sonó parecido a “${s}”. Toca la palabra para imitar el ritmo.` : 'Toca esta palabra para escucharla despacio y repítela.' };
    }

    // English rules tailored for Spanish speakers
    if (/th/.test(w)) {
      return { key: 'en_th', title: `Sonido “th” en “${target}”`, fix: 'No la cambies por “t”, “d” ni “s”: saca apenas la punta de la lengua entre los dientes y deja salir aire.' };
    }
    if (/^s[cklmnptw]/.test(w)) {
      return { key: 'en_sc', title: `No agregues “e” antes de “${target}”`, fix: `Empieza directo con el silbido “ssss” (${w}) sin decir “es-${w}”.` };
    }
    if (/v/.test(w)) {
      return { key: 'en_v', title: `“v” labiodental en “${target}”`, fix: 'Apoya suavemente los dientes de arriba en el labio inferior y hazlo vibrar (distinto de nuestra “b”).' };
    }
    if (/(worked|watched|asked|finished|stopped|helped|cooked|brushed|liked|walked|talked)$/.test(w)) {
      return { key: 'en_edt', title: `Terminación -ed corta en “${target}”`, fix: 'Aquí la “-ed” NO añade sílaba extra: termina con una “t” seca y rápida, no digas “-ed”.' };
    }
    if (/ed$/.test(w) && w.length > 4) {
      return { key: 'en_ed', title: `Pasado “-ed” en “${target}”`, fix: 'Evita pronunciar la “e” del final como en español; enlaza la consonante final suave o con /d/.' };
    }
    if (/^(hour|honest|honor)/.test(w) || /^(walk|talk|half|know|knew|wrap|write|wrong)/.test(w)) {
      return { key: 'en_silent', title: `Letra muda en “${target}”`, fix: 'Esta palabra tiene letra silenciosa (ej. la h de hour, la l de walk/talk o la k de know).' };
    }
    if (/^h/.test(w)) {
      return { key: 'en_h', title: `“h” aspirada en “${target}”`, fix: 'Suelta aire suave como al empañar un vidrio (no la omitas ni la conviertas en “j” fuerte).' };
    }
    if (/(ee|ea)/.test(w) || /(seat|beach|leave|live|sheep|ship|cheap)/.test(w)) {
      return { key: 'en_long_i', title: `Vocal larga vs corta en “${target}”`, fix: 'Alarga o acorta bien la vocal “i” para evitar confundir pares como seat/sheet o live/leave.' };
    }
    if (/sh|ch/.test(w)) {
      return { key: 'en_shch', title: `“sh / ch” en “${target}”`, fix: 'Distingue “sh” (sonido continuo de pedir silencio) de “ch” (corte seco como en “chico”).' };
    }
    if (/r/.test(w)) {
      return { key: 'en_r', title: `La “r” inglesa en “${target}”`, fix: 'Dobla la punta de la lengua un poco hacia atrás sin tocar el paladar (no vibra como la r española).' };
    }
    return {
      key: `word_${w}`,
      title: `Refuerza “${target}”`,
      fix: s
        ? `El micrófono captó “${s}”. Toca la palabra “${target}” para oírla despacio y vuelve a decirla.`
        : `No se escuchó claro “${target}”. Toca la palabra para escucharla despacio y repítela.`
    };
  }

  function evaluate(targetText, transcripts, langKey = 'en') {
    const targetRawWords = tokenize(targetText, false);
    const targetExpanded = tokenize(targetText, true);
    const list = Array.isArray(transcripts) ? transcripts : [transcripts];
    const candidates = list.map((x) => String(x || '').trim()).filter(Boolean);

    if (!targetExpanded.length) {
      return { score: 0, accuracy: 0, completeness: 0, grade: 'Sin texto', bestTranscript: '', words: [], tips: [] };
    }
    if (!candidates.length) {
      const words = targetExpanded.map((t) => ({ target: t, spoken: '', status: 'miss', sim: 0 }));
      return {
        score: 0,
        accuracy: 0,
        completeness: 0,
        grade: 'No te escuchamos',
        bestTranscript: '',
        words,
        tips: [{ key: 'mic', title: 'Habla más cerca del micrófono', fix: 'Asegúrate de hablar claro después de tocar el botón del micrófono.' }]
      };
    }

    let bestResult = null;
    for (const cand of candidates) {
      const spokenExpanded = tokenize(cand, true);
      const aligned = alignWords(targetExpanded, spokenExpanded);
      const words = aligned.map((p) => {
        const st = wordSimilarity(p.target, p.spoken);
        return { target: p.target, spoken: p.spoken, status: st.status, sim: st.sim };
      });
      const avgSim = words.reduce((a, w) => a + w.sim, 0) / words.length;
      const saidWeight = words.reduce((a, w) => a + (w.status === 'ok' ? 1 : w.status === 'close' ? 0.5 : 0), 0);
      const completeness = saidWeight / words.length;
      const score = Math.round((avgSim * 0.8 + completeness * 0.2) * 100);
      if (!bestResult || score > bestResult.score) {
        bestResult = {
          score,
          accuracy: Math.round(avgSim * 100),
          completeness: Math.round(completeness * 100),
          bestTranscript: cand,
          words,
          displayWordCount: targetRawWords.length
        };
      }
    }

    const tipsMap = new Map();
    for (const w of bestResult.words) {
      if (w.status !== 'ok') {
        const d = diagnoseWord(w.target, w.spoken, langKey);
        w.tip = d;
        if (!tipsMap.has(d.key) && tipsMap.size < 3) {
          tipsMap.set(d.key, { ...d, word: w.target });
        }
      }
    }

    const s = bestResult.score;
    const grade = s >= 90 ? '¡Excelente!' : s >= 75 ? '¡Muy bien!' : s >= 55 ? 'Casi listo' : 'Sigue practicando';
    return {
      ...bestResult,
      grade,
      tips: [...tipsMap.values()]
    };
  }

  function startMeter(stream, containerEl) {
    if (!containerEl) return () => {};
    containerEl.innerHTML = '<div class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>';
    const bars = [...containerEl.querySelectorAll('.wave i')];
    let raf = 0, ctx = null, alive = true;
    const setBars = (lvl) => {
      bars.forEach((b, idx) => {
        const h = Math.max(18, Math.min(100, Math.round(lvl * (0.65 + ((idx % 3) * 0.22)) * 100)));
        b.style.height = h + '%';
      });
    };

    try {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (AC && stream) {
        ctx = new AC();
        const src = ctx.createMediaStreamSource(stream);
        const an = ctx.createAnalyser();
        an.fftSize = 32;
        src.connect(an);
        const data = new Uint8Array(an.frequencyBinCount);
        const tick = () => {
          if (!alive) return;
          an.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / (data.length * 140);
          setBars(Math.max(0.2, avg));
          raf = requestAnimationFrame(tick);
        };
        tick();
      } else {
        setBars(0.5);
      }
    } catch {
      setBars(0.5);
    }

    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      if (ctx) { try { ctx.close(); } catch {} }
      containerEl.innerHTML = '';
    };
  }

  window.DILO_PRON = { evaluate, startMeter };
})();
