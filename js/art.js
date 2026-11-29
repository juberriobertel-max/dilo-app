(function () {
  const PIXEL_ICON_MAP = {
    flame: 'flame',
    crown: 'crown',
    lock: 'lock',
    trophy: 'trophy',
    shield: 'shield',
    map: 'map',
    headphones: 'headphones',
    mic: 'mic',
    sparkles: 'sparkles',
    passport: 'passport'
  };

  const LUCIDE_MAP = {
    bridge: 'languages',
    star: 'star',
    check: 'check',
    volume: 'volume-2',
    user: 'user-round',
    sun: 'sun',
    moon: 'moon',
    key: 'key-round',
    play: 'play',
    stop: 'square',
    chat: 'message-circle',
    book: 'book-open',
    calendar: 'calendar',
    bell: 'bell',
    target: 'target',
    refresh: 'refresh-cw',
    arrow: 'arrow-right',
    cloud: 'cloud',
    sliders: 'sliders-horizontal',
    rotate: 'rotate-ccw',
    alert: 'alert-circle',
    award: 'award',
    zap: 'zap',
    x: 'x'
  };

  const ICONS = {
    check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
    volume: '<path d="M11 5 6 9H3v6h3l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
    play: '<path d="M7 5.5v13l11-6.5-11-6.5Z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>'
  };

  function getAtlasFrame(key) {
    const atlas = typeof window !== 'undefined' ? window.DILO_SPRITE_ATLAS : null;
    if (!atlas || !atlas.frames) return null;
    const entry = atlas.frames[`${key}.png`] || atlas.frames[key];
    if (!entry) return null;
    return {
      frame: entry.frame,
      sheetW: atlas.meta?.size?.w || 256,
      sheetH: atlas.meta?.size?.h || 128
    };
  }

  /**
   * Renders a crisp Pixel Art sprite from the TexturePacker atlas using exact integer scaling
   * so pixels stay razor-sharp without sub-pixel blurring.
   */
  function sprite(name, requestedSize = 24) {
    const info = getAtlasFrame(name);
    if (!info) return '';
    const { frame, sheetW, sheetH } = info;
    const scale = Math.max(1, Math.round((requestedSize || frame.w) / frame.w));
    const w = frame.w * scale;
    const h = frame.h * scale;
    const bgW = sheetW * scale;
    const bgH = sheetH * scale;
    const bgX = -(frame.x * scale);
    const bgY = -(frame.y * scale);
    return `<span class="px-sprite" style="width:${w}px;height:${h}px;background-size:${bgW}px ${bgH}px;background-position:${bgX}px ${bgY}px" aria-hidden="true"></span>`;
  }

  function mascot(mood = 'happy', size = 64) {
    const allowed = new Set(['happy', 'celebrate', 'think', 'listen', 'coach']);
    const key = allowed.has(mood) ? `mascot_${mood}` : 'mascot_happy';
    return sprite(key, size);
  }

  function leagueBadge(tierId = 'bronze', size = 44) {
    const key = `league_${tierId || 'bronze'}`;
    return sprite(key, size) || sprite('league_bronze', size);
  }

  function icon(name, size = 20, strokeWidth = 2) {
    const pxName = PIXEL_ICON_MAP[name];
    if (pxName) {
      const sp = sprite(pxName, size);
      if (sp) return sp;
    }
    const lucideName = LUCIDE_MAP[name];
    if (typeof window !== 'undefined' && window.lucide && lucideName) {
      return `<i data-lucide="${lucideName}" class="svg-ic" style="width:${size}px;height:${size}px" data-stroke-width="${strokeWidth}" aria-hidden="true"></i>`;
    }
    const body = ICONS[name] || ICONS.target;
    return `<svg class="svg-ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function hydrateIcons() {
    try {
      if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons({ attrs: { 'stroke-width': 2 } });
      }
    } catch {}
  }

  function stars(count = 0, max = 3, size = 16) {
    const n = Math.max(0, Math.min(max, Math.round(count || 0)));
    let out = '<span class="stars-row" aria-label="' + n + ' de ' + max + ' estrellas">';
    for (let i = 0; i < max; i++) {
      out += sprite(i < n ? 'star_on' : 'star_off', size);
    }
    return out + '</span>';
  }

  function confetti(kind = 'default') {
    try {
      if (typeof document === 'undefined') return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (typeof window !== 'undefined' && typeof window.confetti === 'function') {
        const colors = kind === 'gold'
          ? ['#faad14', '#ffd666', '#d46b08', '#1677ff', '#fffbe6']
          : ['#1677ff', '#52c41a', '#faad14', '#722ed1', '#eb2f96'];
        window.confetti({
          particleCount: 42,
          angle: 60,
          spread: 58,
          origin: { x: 0.12, y: 0.65 },
          colors
        });
        window.confetti({
          particleCount: 42,
          angle: 120,
          spread: 58,
          origin: { x: 0.88, y: 0.65 },
          colors
        });
        return;
      }
      const box = document.createElement('div');
      box.className = 'confetti-box';
      const colors = ['#1677ff', '#52c41a', '#faad14', '#ff4d4f', '#722ed1'];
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

  window.DILO_ART = { mascot, leagueBadge, icon, sprite, hydrateIcons, stars, confetti };
})();
