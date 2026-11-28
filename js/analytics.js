(function () {
  const EV_K = 'dilo_events_v1';
  const cfg = () => window.DILO_CONFIG || {};

  function getEvents() {
    try {
      const arr = JSON.parse(localStorage.getItem(EV_K) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function track(name, props) {
    const ev = {
      name: String(name || 'event'),
      props: props || {},
      at: new Date().toISOString()
    };

    try {
      const list = getEvents().concat([ev]).slice(-100);
      localStorage.setItem(EV_K, JSON.stringify(list));
    } catch {}

    const c = cfg();
    if (c.analyticsProvider === 'plausible' && typeof window.plausible === 'function') {
      try { window.plausible(ev.name, { props: ev.props }); } catch {}
    } else if (c.analyticsProvider === 'posthog' && window.posthog?.capture) {
      try { window.posthog.capture(ev.name, ev.props); } catch {}
    }

    if (c.supabaseUrl && c.supabaseAnonKey && typeof fetch === 'function') {
      try {
        const store = window.DILO_STORE;
        const user = store?.getUser?.();
        const authHeaders = store?.getAuthHeaders?.({ Prefer: 'return=minimal' });
        const headers = authHeaders || {
          apikey: c.supabaseAnonKey,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        };
        fetch(`${c.supabaseUrl}/rest/v1/analytics_events`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            user_id: authHeaders && user?.id ? user.id : null,
            event_name: ev.name,
            props: ev.props
          })
        }).catch(() => {});
      } catch {}
    }
  }

  function getSummary() {
    const list = getEvents();
    const counts = {};
    for (const e of list) {
      counts[e.name] = (counts[e.name] || 0) + 1;
    }
    return { total: list.length, counts, last: list[list.length - 1] || null };
  }

  window.DILO_ANALYTICS = { track, getSummary, getEvents };
})();
