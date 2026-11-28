(function () {
  const TIERS = [
    { id: 'bronze', name: 'Bronce', min: 0, color: '#b8642b', tag: 'Primeros pasos y frases base' },
    { id: 'silver', name: 'Plata', min: 300, color: '#64748b', tag: 'Vocabulario cotidiano y oído inicial' },
    { id: 'gold', name: 'Oro', min: 600, color: '#d97706', tag: 'Conversación básica y buena pronunciación' },
    { id: 'platinum', name: 'Platino', min: 1000, color: '#0284c7', tag: 'Fluidez en situaciones reales (A2–B1)' },
    { id: 'sapphire', name: 'Zafiro', min: 1500, color: '#2563eb', tag: 'Buena precisión oral y comprensión i+1' },
    { id: 'emerald', name: 'Esmeralda', min: 2100, color: '#059669', tag: 'Soltura profesional y pocos errores' },
    { id: 'diamond', name: 'Diamante', min: 2800, color: '#7c3aed', tag: 'Dominio B2 sólido en speaking y listening' },
    { id: 'legend', name: 'Políglota', min: 3600, color: '#db2777', tag: 'Maestría alta sostenida' }
  ];

  const cfg = () => window.DILO_CONFIG || {};
  const tierRank = (id) => Math.max(0, TIERS.findIndex((t) => t.id === id));

  function computeSkill(state, langData) {
    const s = state || {};
    const pronList = Array.isArray(s.pronHistory) ? s.pronHistory : [];
    const speakingAvg = pronList.length ? Math.round(pronList.reduce((a, b) => a + b, 0) / pronList.length) : 0;
    const speakingConf = Math.min(1, pronList.length / 4);
    const speaking = Math.min(
      1200,
      pronList.length ? Math.round((speakingAvg / 100) * 1200 * (0.45 + 0.55 * speakingConf)) : 0
    );

    const accList = Array.isArray(s.accHistory) ? s.accHistory : [];
    const accuracyAvg = accList.length ? Math.round(accList.reduce((a, b) => a + b, 0) / accList.length) : 0;
    const starPts = Math.min(400, Object.values(s.stars || {}).reduce((a, b) => a + (b || 0), 0) * 18);
    const accuracy = Math.min(
      1200,
      Math.round((accuracyAvg / 100) * 800 * (accList.length ? Math.min(1, 0.5 + accList.length * 0.125) : 0)) + starPts
    );

    const hasStarted = Object.keys(s.done || {}).length > 0 || (s.xp || 0) > 0 || Boolean(s.level);
    const unlockedLv = window.DILO_PROG ? window.DILO_PROG.getUnlockedCefr(s, s.lang || 'en', langData) : 'A1';
    const cefrBonus = hasStarted ? ({ A1: 80, A2: 260, B1: 500, B2: 760 }[unlockedLv] || 80) : 0;
    const masteredSrs = Object.values(s.srs || {}).filter((r) => (r?.b || 0) >= 2).length;
    const crownsCount = Object.keys(s.crowns || {}).length;
    const depth = Math.min(1000, cefrBonus + Math.min(200, masteredSrs * 5) + Math.min(160, crownsCount * 40));

    const daysOral = new Set((s.vlogs || []).map((v) => v.date)).size;
    const habit = Math.min(
      600,
      Math.min(250, (s.streak || 0) * 25) +
        Math.min(200, daysOral * 20) +
        Math.min(150, Math.round((s.xp || 0) / 10))
    );

    const score = Math.min(4000, speaking + accuracy + depth + habit);
    let tierIndex = 0;
    for (let i = 0; i < TIERS.length; i++) {
      if (score >= TIERS[i].min) tierIndex = i;
    }
    const tier = TIERS[tierIndex];
    const nextTier = TIERS[tierIndex + 1] || null;
    const pctToNext = nextTier
      ? Math.min(100, Math.max(0, Math.round(((score - tier.min) / (nextTier.min - tier.min)) * 100)))
      : 100;
    const pointsNeeded = nextTier ? Math.max(0, nextTier.min - score) : 0;

    const ratios = [
      { key: 'speaking', val: speaking / 1200, tip: 'Practica en 🎙️ Hablar o Shadowing para subir tu promedio de pronunciación (vale 30 %).' },
      { key: 'accuracy', val: accuracy / 1200, tip: 'Consigue 3 estrellas en tus lecciones completándolas con pocos fallos (vale 30 %).' },
      { key: 'depth', val: depth / 1000, tip: 'Supera un Reto de Unidad o salta de nivel CEFR para sumar profundidad (vale 25 %).' },
      { key: 'habit', val: habit / 600, tip: 'Mantén tu racha diaria o graba un Diario de voz para subir constancia (vale 15 %).' }
    ].sort((a, b) => a.val - b.val);

    return {
      score,
      tier,
      tierIndex,
      nextTier,
      pctToNext,
      pointsNeeded,
      pillars: { speaking, accuracy, depth, habit },
      speakingAvg,
      accuracyAvg,
      topTip: ratios[0].tip
    };
  }

  async function syncProfile(state, langData) {
    try {
      const store = window.DILO_STORE;
      if (!store || store.getCloudMode() !== 'supabase') return false;
      const user = store.getUser();
      const headers = store.getAuthHeaders && store.getAuthHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' });
      if (!user?.id || !headers || !cfg().supabaseUrl) return false;
      const sk = computeSkill(state, langData);
      const res = await fetch(`${cfg().supabaseUrl}/rest/v1/league_profiles`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          user_id: user.id,
          display_name: (state?.name || user.email?.split('@')[0] || 'Estudiante').slice(0, 24),
          avatar_emoji: state?.avatar || '🦜',
          lang: state?.lang || 'en',
          league_tier: sk.tier.id,
          skill_score: sk.score,
          speaking_avg: sk.speakingAvg,
          accuracy_avg: sk.accuracyAvg,
          streak: state?.streak || 0
        })
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  const SAMPLE_RIVALS = [
    ['Sofía M.', '🦊'], ['Mateo R.', '🚀'], ['Valentina C.', '🦉'], ['Lucas P.', '⚡'],
    ['Camila D.', '🐬'], ['Sebastián G.', '🎯'], ['Isabella V.', '🦁'], ['Andrés T.', '🎸'],
    ['Mariana L.', '🌟'], ['Diego H.', '🧭']
  ];

  async function fetchLeaderboard(state, langData) {
    const sk = computeSkill(state, langData);
    const tier = sk.tier;
    const nextMin = sk.nextTier ? sk.nextTier.min : tier.min + 400;
    const myName = (state?.name || window.DILO_STORE?.getUser()?.email?.split('@')[0] || 'Tú').slice(0, 24);
    const myId = window.DILO_STORE?.getUser()?.id || 'local_me';

    let rows = [];
    let isLive = false;
    try {
      if (cfg().supabaseUrl && cfg().supabaseAnonKey && typeof fetch !== 'undefined') {
        const res = await fetch(
          `${cfg().supabaseUrl}/rest/v1/league_profiles?league_tier=eq.${encodeURIComponent(tier.id)}&select=user_id,display_name,avatar_emoji,skill_score,speaking_avg,accuracy_avg,streak&order=skill_score.desc&limit=20`,
          { headers: { apikey: cfg().supabaseAnonKey } }
        );
        if (res.ok) {
          rows = await res.json();
          isLive = true;
        }
      }
    } catch {}

    const list = (Array.isArray(rows) ? rows : []).map((r) => ({
      id: r.user_id,
      name: r.display_name || 'Estudiante',
      avatar: r.avatar_emoji || '🦜',
      score: r.skill_score || 0,
      speakingAvg: r.speaking_avg || 0,
      streak: r.streak || 0,
      isMe: r.user_id === myId,
      isBot: false
    }));

    if (!list.some((x) => x.isMe)) {
      list.push({
        id: myId,
        name: myName,
        avatar: state?.avatar || '🦜',
        score: sk.score,
        speakingAvg: sk.speakingAvg,
        streak: state?.streak || 0,
        isMe: true,
        isBot: false
      });
    }

    const span = Math.max(80, nextMin - tier.min - 20);
    let idx = 0;
    while (list.length < 10 && idx < SAMPLE_RIVALS.length) {
      const [rName, rAvatar] = SAMPLE_RIVALS[idx];
      const frac = 0.9 - idx * 0.085;
      const botScore = Math.max(tier.min + 15, Math.round(tier.min + span * frac));
      list.push({
        id: `bot_${tier.id}_${idx}`,
        name: rName,
        avatar: rAvatar,
        score: botScore,
        speakingAvg: Math.min(96, 58 + sk.tierIndex * 5 + (9 - idx)),
        streak: 2 + ((idx * 3) % 14),
        isMe: false,
        isBot: true
      });
      idx++;
    }

    list.sort((a, b) => b.score - a.score);
    return { skill: sk, rows: list.slice(0, 12), isLive };
  }

  window.DILO_LEAGUES = {
    TIERS,
    tierRank,
    computeSkill,
    syncProfile,
    fetchLeaderboard
  };
})();
