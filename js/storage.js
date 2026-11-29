(function () {
  const K = 'dilo_v1';
  const SB_K = 'dilo_sb_session';
  const cfg = () => window.DILO_CONFIG || {};
  const CEFR_ORDER = ['Pre-A1', 'A1', 'A2', 'B1', 'B2'];
  const LEAGUE_ORDER = ['bronze', 'silver', 'gold', 'platinum', 'sapphire', 'emerald', 'diamond', 'legend'];

  function defState() {
    return {
      xp: 0,
      streak: 0,
      last: '',
      done: {},
      srs: {},
      stars: {},
      crowns: {},
      unlockedLv: {},
      pronHistory: [],
      accHistory: [],
      bestLeague: 'bronze',
      avatar: '🦜',
      onboarded: false,
      day: '',
      dxp: 0,
      dmin: 0,
      lang: 'en',
      route: 'w',
      level: '',
      name: '',
      goalMin: 15,
      anchor: '☕ Con el café',
      hab: { d: '', i: 0, v: 0, o: 0 },
      rescue: '',
      vlogs: [],
      theme: '',
      rate: 0.9,
      accent: 'en-US',
      ttsMode: 'neural',
      voiceMap: {},
      deviceVoiceMap: {},
      pro: false,
      savedHintSeen: false,
      stamps: {},
      realMoments: [],
      doneChallenges: {},
      twisterBest: {},
      clubCode: '',
      voiceNotes: [],
      blockedUsers: [],
      rulesAccepted: false,
      zenMode: false,
      restWeek: '',
      spokenCount: 0,
      gamesDone: {},
      u: 0
    };
  }

  function sanitize(raw) {
    const base = defState();
    if (!raw || typeof raw !== 'object') return base;
    const s = { ...base, ...raw };
    if (!s.done || typeof s.done !== 'object' || Array.isArray(s.done)) s.done = {};
    if (!s.srs || typeof s.srs !== 'object' || Array.isArray(s.srs)) s.srs = {};
    if (!s.stars || typeof s.stars !== 'object' || Array.isArray(s.stars)) s.stars = {};
    if (!s.crowns || typeof s.crowns !== 'object' || Array.isArray(s.crowns)) s.crowns = {};
    if (!s.unlockedLv || typeof s.unlockedLv !== 'object' || Array.isArray(s.unlockedLv)) s.unlockedLv = {};
    if (!Array.isArray(s.pronHistory)) s.pronHistory = [];
    if (!Array.isArray(s.accHistory)) s.accHistory = [];
    if (!s.hab || typeof s.hab !== 'object') s.hab = { d: '', i: 0, v: 0, o: 0 };
    if (!Array.isArray(s.vlogs)) s.vlogs = [];
    s.ttsMode = s.ttsMode === 'device' ? 'device' : 'neural';
    if (!s.voiceMap || typeof s.voiceMap !== 'object' || Array.isArray(s.voiceMap)) s.voiceMap = {};
    if (!s.deviceVoiceMap || typeof s.deviceVoiceMap !== 'object' || Array.isArray(s.deviceVoiceMap)) s.deviceVoiceMap = {};
    if (!s.stamps || typeof s.stamps !== 'object' || Array.isArray(s.stamps)) s.stamps = {};
    if (!Array.isArray(s.realMoments)) s.realMoments = [];
    if (!s.doneChallenges || typeof s.doneChallenges !== 'object' || Array.isArray(s.doneChallenges)) s.doneChallenges = {};
    if (!s.twisterBest || typeof s.twisterBest !== 'object' || Array.isArray(s.twisterBest)) s.twisterBest = {};
    if (typeof s.clubCode !== 'string') s.clubCode = '';
    if (!Array.isArray(s.voiceNotes)) s.voiceNotes = [];
    if (!Array.isArray(s.blockedUsers)) s.blockedUsers = [];
    s.rulesAccepted = Boolean(s.rulesAccepted);
    s.zenMode = Boolean(s.zenMode);
    if (typeof s.restWeek !== 'string') s.restWeek = '';
    s.spokenCount = Math.max(0, Number(s.spokenCount) || 0);
    if (!s.gamesDone || typeof s.gamesDone !== 'object' || Array.isArray(s.gamesDone)) s.gamesDone = {};
    if (!LEAGUE_ORDER.includes(s.bestLeague)) s.bestLeague = 'bronze';
    if (!s.avatar) s.avatar = '🦜';
    if (raw.onboarded == null && ((raw.xp || 0) > 0 || Object.keys(s.done).length > 0)) {
      s.onboarded = true;
    } else {
      s.onboarded = Boolean(s.onboarded);
    }
    return s;
  }

  function maxObjNums(a, b) {
    const out = { ...(a || {}) };
    for (const [k, v] of Object.entries(b || {})) {
      out[k] = Math.max(Number(out[k]) || 0, Number(v) || 0);
    }
    return out;
  }

  function mergeUnlockedLv(a, b) {
    const out = { ...(a || {}) };
    for (const [k, v] of Object.entries(b || {})) {
      const ia = CEFR_ORDER.indexOf(out[k] || '');
      const ib = CEFR_ORDER.indexOf(v || '');
      if (ib > ia) out[k] = v;
    }
    return out;
  }

  function mergeStates(localRaw, remoteRaw) {
    const a = sanitize(localRaw);
    const b = sanitize(remoteRaw);
    const newer = (a.u || 0) >= (b.u || 0) ? a : b;
    const older = newer === a ? b : a;

    const mergedDone = { ...older.done, ...newer.done };
    const mergedStars = maxObjNums(older.stars, newer.stars);
    const mergedCrowns = { ...older.crowns, ...newer.crowns };
    const mergedUnlockedLv = mergeUnlockedLv(older.unlockedLv, newer.unlockedLv);
    const mergedSrs = {};
    const keys = new Set([...Object.keys(a.srs), ...Object.keys(b.srs)]);
    for (const k of keys) {
      const sa = a.srs[k];
      const sb = b.srs[k];
      if (!sa) mergedSrs[k] = sb;
      else if (!sb) mergedSrs[k] = sa;
      else {
        const win = (sa.d || 0) >= (sb.d || 0) ? sa : sb;
        mergedSrs[k] = {
          ...win,
          b: Math.max(sa.b || 0, sb.b || 0),
          n: Math.max(sa.n || 0, sb.n || 0)
        };
      }
    }

    const vlogMap = new Map();
    for (const v of [...(older.vlogs || []), ...(newer.vlogs || [])]) {
      if (!v || !v.date) continue;
      vlogMap.set(`${v.date}|${v.prompt || ''}`, v);
    }
    const mergedVlogs = [...vlogMap.values()]
      .sort((x, y) => String(x.date).localeCompare(String(y.date)))
      .slice(-40);

    const sameDay = a.day && a.day === b.day;
    const activeDay = (newer.day || '') >= (older.day || '') ? newer.day : older.day;
    const bestLg = LEAGUE_ORDER.indexOf(a.bestLeague) >= LEAGUE_ORDER.indexOf(b.bestLeague) ? a.bestLeague : b.bestLeague;

    return {
      ...newer,
      xp: Math.max(a.xp || 0, b.xp || 0),
      streak: newer.last >= older.last ? (newer.streak || 0) : (older.streak || 0),
      last: (newer.last || '') >= (older.last || '') ? newer.last : older.last,
      day: activeDay,
      dxp: sameDay ? Math.max(a.dxp || 0, b.dxp || 0) : (newer.day === activeDay ? newer.dxp : older.dxp),
      dmin: sameDay ? Math.max(a.dmin || 0, b.dmin || 0) : (newer.day === activeDay ? newer.dmin : older.dmin),
      done: mergedDone,
      stars: mergedStars,
      crowns: mergedCrowns,
      unlockedLv: mergedUnlockedLv,
      pronHistory: (newer.pronHistory?.length ? newer.pronHistory : older.pronHistory).slice(-30),
      accHistory: (newer.accHistory?.length ? newer.accHistory : older.accHistory).slice(-30),
      bestLeague: bestLg,
      onboarded: Boolean(a.onboarded || b.onboarded),
      srs: mergedSrs,
      vlogs: mergedVlogs,
      hab: (newer.hab?.d || '') >= (older.hab?.d || '') ? newer.hab : older.hab,
      voiceMap: { ...older.voiceMap, ...newer.voiceMap },
      deviceVoiceMap: { ...older.deviceVoiceMap, ...newer.deviceVoiceMap },
      pro: Boolean(a.pro || b.pro),
      savedHintSeen: Boolean(a.savedHintSeen || b.savedHintSeen),
      stamps: { ...older.stamps, ...newer.stamps },
      realMoments: [...new Map([...(older.realMoments || []), ...(newer.realMoments || [])].filter(Boolean).map((m) => [m.id || `${m.date}|${m.note}`, m])).values()].slice(-50),
      doneChallenges: { ...older.doneChallenges, ...newer.doneChallenges },
      twisterBest: maxObjNums(older.twisterBest, newer.twisterBest),
      clubCode: newer.clubCode || older.clubCode || '',
      voiceNotes: (newer.voiceNotes?.length ? newer.voiceNotes : older.voiceNotes).slice(-30),
      blockedUsers: [...new Set([...(older.blockedUsers || []), ...(newer.blockedUsers || [])])],
      rulesAccepted: Boolean(a.rulesAccepted || b.rulesAccepted),
      zenMode: Boolean(newer.zenMode),
      restWeek: newer.restWeek >= older.restWeek ? newer.restWeek : older.restWeek,
      spokenCount: Math.max(a.spokenCount || 0, b.spokenCount || 0),
      gamesDone: { ...older.gamesDone, ...newer.gamesDone },
      u: Math.max(a.u || 0, b.u || 0)
    };
  }

  let state = null;
  let claudeRef = null;
  let syncTimer = null;
  let sbSession = null;
  let providersPromise = null;

  function authRedirectParam() {
    if (typeof location !== 'undefined' && location.protocol && location.protocol.startsWith('http')) {
      return `?redirect_to=${encodeURIComponent(location.origin + location.pathname)}`;
    }
    return '';
  }

  async function refreshSession() {
    if (!hasSupabase() || !sbSession?.refresh_token) {
      sbSession = null;
      try { localStorage.removeItem(SB_K); } catch {}
      return false;
    }
    try {
      const res = await fetch(`${cfg().supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { apikey: cfg().supabaseAnonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: sbSession.refresh_token })
      });
      if (!res.ok) throw new Error('REFRESH_FAILED');
      const data = await res.json();
      if (!data?.access_token) throw new Error('NO_TOKEN');
      sbSession = { ...sbSession, ...data };
      try { localStorage.setItem(SB_K, JSON.stringify(sbSession)); } catch {}
      return true;
    } catch {
      sbSession = null;
      try { localStorage.removeItem(SB_K); } catch {}
      return false;
    }
  }

  async function getAuthProviders(force) {
    if (!hasSupabase() || typeof fetch !== 'function') {
      return { ok: false, email: false, google: false, autoconfirm: false };
    }
    if (!providersPromise || force) {
      providersPromise = fetch(`${cfg().supabaseUrl}/auth/v1/settings`, {
        headers: { apikey: cfg().supabaseAnonKey }
      })
        .then(async (res) => {
          if (!res.ok) throw new Error('SETTINGS_HTTP_' + res.status);
          const d = await res.json();
          return {
            ok: true,
            email: Boolean(d?.external?.email),
            google: Boolean(d?.external?.google),
            autoconfirm: Boolean(d?.mailer_autoconfirm)
          };
        })
        .catch(() => ({ ok: false, email: false, google: false, autoconfirm: false }));
    }
    return providersPromise;
  }

  function loadSessionFromStorage() {
    try {
      sbSession = JSON.parse(localStorage.getItem(SB_K) || 'null');
    } catch {
      sbSession = null;
    }
    try {
      if (typeof location !== 'undefined' && location.hash && location.hash.includes('access_token=')) {
        const params = new URLSearchParams(location.hash.slice(1));
        const access_token = params.get('access_token');
        const refresh_token = params.get('refresh_token');
        if (access_token) {
          sbSession = { access_token, refresh_token, user: null };
          localStorage.setItem(SB_K, JSON.stringify(sbSession));
          history.replaceState(null, '', location.pathname + location.search);
        }
      }
    } catch {}
  }

  function hasSupabase() {
    const c = cfg();
    return Boolean(c.supabaseUrl && c.supabaseAnonKey);
  }

  function sbHeaders(extra) {
    const c = cfg();
    const h = {
      apikey: c.supabaseAnonKey,
      'Content-Type': 'application/json',
      ...(extra || {})
    };
    if (sbSession && sbSession.access_token) {
      h.Authorization = `Bearer ${sbSession.access_token}`;
    }
    return h;
  }

  function load() {
    if (state) return state;
    loadSessionFromStorage();
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(K) || 'null');
    } catch {}
    state = sanitize(raw);
    return state;
  }

  function pushCloudDebounced() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      if (sbSession && hasSupabase()) {
        syncSupabase().catch(() => {});
      } else if (claudeRef) {
        try {
          claudeRef.set({ j: JSON.stringify(state), u: state.u || 0 }).catch(() => {});
        } catch {}
      }
    }, 1400);
  }

  function save(next) {
    if (next) state = sanitize(next);
    state.u = Date.now();
    try {
      localStorage.setItem(K, JSON.stringify(state));
    } catch {}
    pushCloudDebounced();
    return state;
  }

  function reset() {
    state = defState();
    save(state);
    return state;
  }

  function exportCode() {
    return btoa(unescape(encodeURIComponent(JSON.stringify(load()))));
  }

  function importCode(codeStr) {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(String(codeStr || '').trim()))));
    if (!parsed || typeof parsed.xp !== 'number' || !parsed.srs) {
      throw new Error('INVALID_CODE');
    }
    state = mergeStates(load(), parsed);
    return save(state);
  }

  async function sbFetchUser(retried) {
    if (!hasSupabase() || !sbSession?.access_token) return null;
    const res = await fetch(`${cfg().supabaseUrl}/auth/v1/user`, { headers: sbHeaders() });
    if (res.status === 401 && !retried && (await refreshSession())) {
      return sbFetchUser(true);
    }
    if (!res.ok) {
      if (res.status === 401) {
        sbSession = null;
        try { localStorage.removeItem(SB_K); } catch {}
      }
      return null;
    }
    const user = await res.json();
    sbSession.user = user;
    try { localStorage.setItem(SB_K, JSON.stringify(sbSession)); } catch {}
    return user;
  }

  async function syncSupabase(retried) {
    if (!hasSupabase() || !sbSession?.access_token) return { synced: false };
    const user = sbSession.user || (await sbFetchUser());
    if (!user?.id) return { synced: false };

    let getRes = await fetch(
      `${cfg().supabaseUrl}/rest/v1/user_progress?user_id=eq.${encodeURIComponent(user.id)}&select=state_json,updated_at`,
      { headers: sbHeaders() }
    );
    if (getRes.status === 401 && !retried && (await refreshSession())) {
      return syncSupabase(true);
    }
    if (getRes.ok) {
      const rows = await getRes.json();
      if (Array.isArray(rows) && rows.length && rows[0].state_json) {
        state = mergeStates(load(), rows[0].state_json);
        try { localStorage.setItem(K, JSON.stringify(state)); } catch {}
      }
    }

    const upRes = await fetch(`${cfg().supabaseUrl}/rest/v1/user_progress`, {
      method: 'POST',
      headers: sbHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify({ user_id: user.id, state_json: load() })
    });
    if (upRes.ok) {
      try {
        const cur = load();
        window.DILO_LEAGUES?.syncProfile?.(cur, window.DILO_DATA?.[cur.lang]);
      } catch {}
    }
    return { synced: upRes.ok, user };
  }

  async function signUp(email, password) {
    if (!hasSupabase()) throw new Error('SUPABASE_NOT_CONFIGURED');
    const res = await fetch(`${cfg().supabaseUrl}/auth/v1/signup${authRedirectParam()}`, {
      method: 'POST',
      headers: sbHeaders(),
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || 'Error creando cuenta');
    if (data.access_token) {
      sbSession = data;
      try { localStorage.setItem(SB_K, JSON.stringify(sbSession)); } catch {}
      await syncSupabase();
    }
    return { ...data, needsConfirmation: !data.access_token };
  }

  async function signIn(email, password) {
    if (!hasSupabase()) throw new Error('SUPABASE_NOT_CONFIGURED');
    const res = await fetch(`${cfg().supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: sbHeaders(),
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || 'Correo o contraseña incorrectos');
    sbSession = data;
    try { localStorage.setItem(SB_K, JSON.stringify(sbSession)); } catch {}
    await syncSupabase();
    return data;
  }

  async function resetPassword(email) {
    if (!hasSupabase()) throw new Error('SUPABASE_NOT_CONFIGURED');
    const res = await fetch(`${cfg().supabaseUrl}/auth/v1/recover${authRedirectParam()}`, {
      method: 'POST',
      headers: sbHeaders(),
      body: JSON.stringify({ email })
    });
    if (!res.ok) throw new Error('No se pudo enviar el correo de recuperación');
    return true;
  }

  function signInWithGoogle() {
    if (!hasSupabase()) return false;
    const redirect = encodeURIComponent(location.origin + location.pathname);
    location.href = `${cfg().supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${redirect}`;
    return true;
  }

  async function signOut() {
    if (hasSupabase() && sbSession?.access_token) {
      try {
        await fetch(`${cfg().supabaseUrl}/auth/v1/logout`, { method: 'POST', headers: sbHeaders() });
      } catch {}
    }
    sbSession = null;
    try { localStorage.removeItem(SB_K); } catch {}
  }

  async function initCloud(onSynced) {
    if (hasSupabase() && sbSession?.access_token) {
      try {
        const res = await syncSupabase();
        if (res.synced && onSynced) onSynced('supabase');
        return;
      } catch {}
    }
    try {
      if (typeof claude === 'undefined') return;
      const u = await claude.use('user');
      const d = await claude.use('db');
      if (!u || !d) return;
      const uid = await u.id();
      if (!uid) return;
      const ref = d.doc('data/users/' + uid + '/dilo');
      const sn = await ref.get();
      claudeRef = ref;
      if (sn.exists && sn.data()?.j) {
        state = mergeStates(load(), JSON.parse(sn.data().j));
        try { localStorage.setItem(K, JSON.stringify(state)); } catch {}
      } else {
        pushCloudDebounced();
      }
      if (onSynced) onSynced('claude');
    } catch {}
  }

  window.DILO_STORE = {
    defState,
    mergeStates,
    load,
    save,
    reset,
    exportCode,
    importCode,
    initCloud,
    hasSupabase,
    signUp,
    signIn,
    resetPassword,
    signInWithGoogle,
    signOut,
    syncSupabase,
    refreshSession,
    getAuthProviders,
    getAuthHeaders: (extra) => (sbSession?.access_token && hasSupabase() ? sbHeaders(extra) : null),
    getCloudMode: () => (sbSession?.access_token && hasSupabase() ? 'supabase' : claudeRef ? 'claude' : 'local'),
    getUser: () => sbSession?.user || null
  };
})();
