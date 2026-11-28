(function () {
  let deferredInstall = null;

  try {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstall = e;
    });
  } catch {}

  function anchorHour(anchor) {
    const a = String(anchor || '');
    if (a.includes('camino')) return { h: 9, m: 0 };
    if (a.includes('comer')) return { h: 13, m: 30 };
    if (a.includes('dormir')) return { h: 21, m: 0 };
    return { h: 8, m: 0 };
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function buildIcs(anchor, goalMin) {
    const mins = Math.max(5, Number(goalMin) || 15);
    const { h, m } = anchorHour(anchor);
    const now = new Date();
    const y = now.getFullYear();
    const mo = pad2(now.getMonth() + 1);
    const da = pad2(now.getDate());
    const startMin = h * 60 + m;
    const endMin = startMin + mins;
    const dtStart = `${y}${mo}${da}T${pad2(Math.floor(startMin / 60))}${pad2(startMin % 60)}00`;
    const dtEnd = `${y}${mo}${da}T${pad2(Math.floor(endMin / 60))}${pad2(endMin % 60)}00`;

    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Dilo//Micro-Habito Poliglota//ES',
      'BEGIN:VEVENT',
      `UID:dilo-habit-${y}${mo}${da}@dilo.app`,
      `DTSTAMP:${y}${mo}${da}T000000Z`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:Dilo (${mins} min) — ${String(anchor || 'Tu rutina diaria')}`,
      'DESCRIPTION:Tu bloque diario políglota: 1) Input comprensible 2) Vocabulario 3) Shadowing o voz.',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
  }

  function downloadIcs(anchor, goalMin) {
    const ics = buildIcs(anchor, goalMin);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dilo-habito-diario.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return ics;
  }

  async function requestBrowserNotif() {
    if (typeof Notification === 'undefined') return 'unsupported';
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      try {
        new Notification('Dilo: hábito activado ✅', {
          body: 'Recuerda tu bloque corto de hoy: Input + Vocabulario + Voz.'
        });
      } catch {}
    }
    return perm;
  }

  async function promptInstall() {
    if (!deferredInstall) return false;
    deferredInstall.prompt();
    const res = await deferredInstall.userChoice.catch(() => ({ outcome: 'dismissed' }));
    deferredInstall = null;
    return res.outcome === 'accepted';
  }

  window.DILO_REMINDERS = {
    buildIcs,
    downloadIcs,
    requestBrowserNotif,
    canInstall: () => Boolean(deferredInstall),
    promptInstall
  };
})();
