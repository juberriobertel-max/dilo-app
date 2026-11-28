(function () {
  let uidCounter = 0;
  const uid = (p) => `${p}_${++uidCounter}`;

  const TIER_PALETTES = {
    bronze:   ['#e09153', '#b8642b', '#7c3f16', '#f7cba4', 'III'],
    silver:   ['#eef4fc', '#9eb0c7', '#5d7088', '#ffffff', 'II'],
    gold:     ['#ffe57f', '#f59e0b', '#b45309', '#fff7cc', 'I'],
    platinum: ['#e0f7ff', '#38bdf8', '#0369a1', '#f0fcff', 'P'],
    sapphire: ['#60a5fa', '#2563eb', '#1e3a8a', '#dbeafe', 'S'],
    emerald:  ['#6ee7b7', '#10b981', '#047857', '#d1fae5', 'E'],
    diamond:  ['#c4b5fd', '#7c3aed', '#4c1d95', '#f3e8ff', '♦'],
    legend:   ['#fde047', '#ec4899', '#7e22ce', '#fef9c3', '★']
  };

  function mascot(mood = 'happy', size = 64) {
    const id = uid('dm');
    const isCelebrate = mood === 'celebrate';
    const isListen = mood === 'listen';
    const isCoach = mood === 'coach';
    const isThink = mood === 'think';

    const eyeL = isCelebrate
      ? '<path d="M23 30 Q26 26 29 30" stroke="#0F2A43" stroke-width="2.6" stroke-linecap="round" fill="none"/>'
      : '<circle cx="26" cy="29" r="3.4" fill="#0F2A43"/><circle cx="27.2" cy="27.8" r="1.2" fill="#fff"/>';
    const eyeR = isCelebrate
      ? '<path d="M37 30 Q40 26 43 30" stroke="#0F2A43" stroke-width="2.6" stroke-linecap="round" fill="none"/>'
      : isThink
        ? '<path d="M37 29.5 L43 29.5" stroke="#0F2A43" stroke-width="2.6" stroke-linecap="round"/>'
        : '<circle cx="40" cy="29" r="3.4" fill="#0F2A43"/><circle cx="41.2" cy="27.8" r="1.2" fill="#fff"/>';

    const wingR = isCelebrate
      ? '<path d="M49 38 C58 29 61 36 55 46 C51 50 47 47 47 42Z" fill="#0E9F7A"/>'
      : '<path d="M49 41 C56 42 57 50 51 53 C47 54 45 48 47 43Z" fill="#0E9F7A"/>';

    const badge = isListen
      ? '<circle cx="52" cy="18" r="7" fill="#FF9600" stroke="#fff" stroke-width="2"/><path d="M50 15 v6 M54 17 v2 M52 14 v8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'
      : isCoach
        ? '<circle cx="52" cy="18" r="7" fill="#2F6BFF" stroke="#fff" stroke-width="2"/><path d="M49 18 l2.2 2.2 L55.5 16" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
        : isCelebrate
          ? '<path d="M52 10 l1.8 4.2 4.5.4-3.4 3 1 4.4-3.9-2.3-3.9 2.3 1-4.4-3.4-3 4.5-.4z" fill="#FFC93C"/>'
          : '';

    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${id}_b" x1="12" y1="8" x2="52" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#4A8BFF"/>
          <stop offset="100%" stop-color="#1D54D4"/>
        </linearGradient>
        <linearGradient id="${id}_c" x1="20" y1="34" x2="44" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#37D6AE"/>
          <stop offset="100%" stop-color="#0E9F7A"/>
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="58" rx="17" ry="3.5" fill="rgba(15,42,67,.12)"/>
      <path d="M28 11 C31 5 39 6 38 13 C42 9 47 12 43 17" fill="#FFC93C"/>
      <path d="M16 37 C16 21 23 13 33 13 C43 13 50 21 50 37 C50 49 43 56 33 56 C23 56 16 49 16 37Z" fill="url(#${id}_b)"/>
      <path d="M22 39 C22 31 27 26 33 26 C39 26 44 31 44 39 C44 48 39 54 33 54 C27 54 22 48 22 39Z" fill="#EAF4FF"/>
      <ellipse cx="26" cy="29" rx="6.5" ry="6" fill="#fff"/>
      <ellipse cx="40" cy="29" rx="6.5" ry="6" fill="#fff"/>
      ${eyeL}
      ${eyeR}
      <path d="M28 35.5 Q33 32.5 38 35.5 Q36 42.5 33 42.5 Q30 42.5 28 35.5Z" fill="#FFC93C" stroke="#D97706" stroke-width="1.2"/>
      <path d="M16 41 C9 42 9 50 15 53 C19 54 21 48 18 43Z" fill="url(#${id}_c)"/>
      ${wingR}
      <rect x="25" y="54" width="5" height="4" rx="2" fill="#F59E0B"/>
      <rect x="36" y="54" width="5" height="4" rx="2" fill="#F59E0B"/>
      ${badge}
    </svg>`;
  }

  function leagueBadge(tierId = 'bronze', size = 44) {
    const p = TIER_PALETTES[tierId] || TIER_PALETTES.bronze;
    const id = uid('lg');
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${id}_g" x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${p[0]}"/>
          <stop offset="55%" stop-color="${p[1]}"/>
          <stop offset="100%" stop-color="${p[2]}"/>
        </linearGradient>
      </defs>
      <path d="M24 3 L41 9.5 V22.5 C41 33.2 33.4 41.3 24 44.5 C14.6 41.3 7 33.2 7 22.5 V9.5 L24 3Z" fill="url(#${id}_g)" stroke="${p[2]}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M24 7 L37 12 V22.5 C37 30.8 31.3 37.3 24 40 C16.7 37.3 11 30.8 11 22.5 V12 L24 7Z" fill="none" stroke="${p[3]}" stroke-opacity=".65" stroke-width="1.6"/>
      <path d="M12 12 L24 7.5 L24 22 L11 19 Z" fill="#fff" fill-opacity=".18"/>
      <text x="24" y="29" text-anchor="middle" fill="#fff" font-family="Plus Jakarta Sans,Nunito,sans-serif" font-weight="800" font-size="14" style="text-shadow:0 1px 2px rgba(0,0,0,.35)">${p[4]}</text>
    </svg>`;
  }

  const ICONS = {
    map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z"/><path d="M9 4v13.5M15 6.5V20"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="2"/><rect x="17" y="13" width="4" height="6" rx="2"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/>',
    trophy: '<path d="M6 4h12v4a6 6 0 0 1-12 0V4Z"/><path d="M6 6H3.5a1.5 1.5 0 0 0-1.5 1.5V9a3 3 0 0 0 3 3h1.5M18 6h2.5A1.5 1.5 0 0 1 22 7.5V9a3 3 0 0 1-3 3h-1.5M12 14v5M8 21h8"/>',
    bridge: '<path d="M3 16h18M4 16v-3a8 8 0 0 1 16 0v3M8 16v-5M12 16V9M16 16v-5"/>',
    flame: '<path d="M12.5 2.5c.5 3.5-2.5 5.2-2.5 8a3 3 0 0 0 5.6 1.5c.8-1.4.7-3.2.2-4.8 2.8 1.9 4.2 4.6 4.2 7.3A8 8 0 1 1 4 14.5c0-3.8 2.4-7 5.7-8.7.6-.3 1.4.2 1.2.9"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
    check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
    crown: '<path d="M3 18h18l-1.5-9-4.5 4-3-6-3 6-4.5-4L3 18Z"/>',
    volume: '<path d="M11 5 6 9H3v6h3l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    sparkles: '<path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
    key: '<circle cx="7.5" cy="15.5" r="4"/><path d="m10.5 12.5 8.5-8.5M16 7l3 3M13.5 9.5l2 2"/>',
    play: '<path d="M7 5.5v13l11-6.5-11-6.5Z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    chat: '<path d="M4 6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9l-5 4V6Z"/>'
  };

  function icon(name, size = 20, strokeWidth = 2.1) {
    const body = ICONS[name] || ICONS.star;
    return `<svg class="svg-ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function stars(count = 0, max = 3, size = 15) {
    const n = Math.max(0, Math.min(max, Math.round(count || 0)));
    let out = '<span class="stars-row" aria-label="' + n + ' de ' + max + ' estrellas">';
    for (let i = 0; i < max; i++) {
      const filled = i < n;
      out += `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? '#FFC93C' : 'none'}" stroke="${filled ? '#E09100' : 'currentColor'}" stroke-width="2" stroke-linejoin="round" style="opacity:${filled ? 1 : .28}"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg>`;
    }
    return out + '</span>';
  }

  function confetti() {
    try {
      if (typeof document === 'undefined') return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const box = document.createElement('div');
      box.className = 'confetti-box';
      const colors = ['#2F6BFF', '#0E9F7A', '#FFC93C', '#FF6B6B', '#8B5CF6'];
      for (let i = 0; i < 26; i++) {
        const p = document.createElement('i');
        p.style.left = (5 + Math.random() * 90) + '%';
        p.style.background = colors[i % colors.length];
        p.style.animationDelay = (Math.random() * 0.25) + 's';
        p.style.transform = `rotate(${Math.round(Math.random() * 360)}deg)`;
        box.appendChild(p);
      }
      document.body.appendChild(box);
      setTimeout(() => box.remove(), 1700);
    } catch {}
  }

  window.DILO_ART = { mascot, leagueBadge, icon, stars, confetti };
})();
