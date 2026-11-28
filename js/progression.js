(function () {
  const CEFR = ['A1', 'A2', 'B1', 'B2'];
  const cefrIdx = (lv) => {
    const clean = lv === 'Pre-A1' ? 'A1' : String(lv || 'A1').toUpperCase();
    const i = CEFR.indexOf(clean);
    return i >= 0 ? i : 0;
  };

  function getUnlockedCefr(state, langKey, langData) {
    let idx = 0;
    const savedLv = state?.unlockedLv?.[langKey] || (langKey === (state?.lang || 'en') ? state?.level : '');
    if (savedLv) idx = Math.max(idx, cefrIdx(savedLv));

    const done = state?.done || {};
    const units = langData?.units || [];
    for (const u of units) {
      if ((u.ls || []).some((l) => done[l.id])) {
        idx = Math.max(idx, cefrIdx(u.lv));
      }
    }
    return CEFR[idx];
  }

  function starsForAccuracy(pct) {
    if (pct >= 90) return 3;
    if (pct >= 75) return 2;
    if (pct >= 50) return 1;
    return 0;
  }

  function getUnitFlow(state, langKey, langData) {
    const R = langKey === 'en' ? (state?.route || 'w') : '*';
    const units = (langData?.units || []).filter((u) => u.r === '*' || u.r === R);
    const done = state?.done || {};
    const starsMap = state?.stars || {};
    const crowns = state?.crowns || {};
    const unlockedIdx = cefrIdx(getUnlockedCefr(state, langKey, langData));

    let maxDoneUnit = -1;
    units.forEach((u, ui) => {
      if ((u.ls || []).some((l) => done[l.id]) || crowns[`boss_${langKey}_${ui}`]) {
        maxDoneUnit = ui;
      }
    });

    let foundCurrent = false;
    const seenSkipLv = new Set();

    return units.map((u, ui) => {
      const uCefr = cefrIdx(u.lv);
      const prevUnit = ui > 0 ? units[ui - 1] : null;
      const prevKey = `boss_${langKey}_${ui - 1}`;
      const prevCompleted = prevUnit
        ? Boolean(crowns[prevKey] || (prevUnit.ls || []).every((l) => done[l.id]))
        : true;

      const unitUnlocked =
        ui === 0 ||
        uCefr <= unlockedIdx ||
        ui <= maxDoneUnit ||
        prevCompleted;

      const lessons = (u.ls || []).map((l, li) => {
        const isDone = Boolean(done[l.id]);
        const prevLessonDone = li === 0 ? true : Boolean(done[u.ls[li - 1].id]);
        const lessonUnlocked =
          unitUnlocked &&
          (uCefr < unlockedIdx || ui < maxDoneUnit || isDone || prevLessonDone || (li === 0 && unitUnlocked));

        const st = starsMap[l.id] || (isDone ? 2 : 0);
        let isCurrent = false;
        if (!foundCurrent && lessonUnlocked && !isDone) {
          isCurrent = true;
          foundCurrent = true;
        }
        return { ...l, unlocked: lessonUnlocked, done: isDone, stars: st, isCurrent };
      });

      const completedCount = lessons.filter((l) => l.done).length;
      const bossKey = `boss_${langKey}_${ui}`;
      const bossDone = Boolean(crowns[bossKey] || done[bossKey]);
      const bossUnlocked = unitUnlocked && completedCount >= lessons.length;

      let canSkip = false;
      if (!unitUnlocked && uCefr > unlockedIdx && !seenSkipLv.has(u.lv)) {
        seenSkipLv.add(u.lv);
        canSkip = true;
      }

      return {
        unitIdx: ui,
        key: bossKey,
        lv: u.lv,
        freq: u.freq,
        t: u.t,
        unlocked: unitUnlocked,
        lessons,
        completedCount,
        totalCount: lessons.length,
        bossUnlocked,
        bossDone,
        canSkip,
        skipTargetLv: u.lv
      };
    });
  }

  function isStoryUnlocked(state, langKey, langData, storyObj, filteredList) {
    const unlockedIdx = cefrIdx(getUnlockedCefr(state, langKey, langData));
    const sIdx = cefrIdx(storyObj.lv);
    if (sIdx < unlockedIdx || state?.done?.[storyObj.id]) return true;
    const samePool = (filteredList || langData?.stories || []).filter((s) => s.lv === storyObj.lv);
    const doneInLv = samePool.filter((s) => state?.done?.[s.id]).length;
    const pos = samePool.findIndex((s) => s.id === storyObj.id);
    if (sIdx === unlockedIdx) return pos < 2 + doneInLv * 2;
    return false;
  }

  function isShadowUnlocked(state, langKey, langData, pack) {
    if (!pack) return false;
    if (String(pack.id || '').startsWith('story:')) return true;
    const unlockedIdx = cefrIdx(getUnlockedCefr(state, langKey, langData));
    const pIdx = cefrIdx(pack.lv);
    if (pIdx < unlockedIdx || state?.done?.[pack.id]) return true;
    if (pIdx > unlockedIdx) return false;
    const sameLv = (langData?.shadowPacks || []).filter((p) => p.lv === pack.lv);
    const doneInLv = sameLv.filter((p) => state?.done?.[p.id]).length;
    const pos = sameLv.findIndex((p) => p.id === pack.id);
    return pos <= doneInLv;
  }

  function isSceneUnlocked(state, langKey, langData, sc) {
    if (!sc) return false;
    const unlockedIdx = cefrIdx(getUnlockedCefr(state, langKey, langData));
    const sIdx = cefrIdx(sc.lv);
    if (sIdx < unlockedIdx || state?.done?.[sc.id]) return true;
    if (sIdx > unlockedIdx) return false;
    const sameLv = (langData?.scenes || []).filter((x) => x.lv === sc.lv);
    const doneInLv = sameLv.filter((x) => state?.done?.[x.id]).length;
    const pos = sameLv.findIndex((x) => x.id === sc.id);
    return pos <= doneInLv;
  }

  function playerLevel(state) {
    const starsSum = Object.values(state?.stars || {}).reduce((a, b) => a + (b || 0), 0);
    const crownsCount = Object.keys(state?.crowns || {}).length;
    const totalPts = (state?.xp || 0) + starsSum * 25 + crownsCount * 80;
    const level = Math.min(50, 1 + Math.floor(Math.sqrt(totalPts / 60)));
    const prevThreshold = Math.pow(level - 1, 2) * 60;
    const nextThreshold = Math.pow(level, 2) * 60;
    const span = Math.max(60, nextThreshold - prevThreshold);
    const pct = Math.min(100, Math.max(0, Math.round(((totalPts - prevThreshold) / span) * 100)));
    return { level, totalPts, prevThreshold, nextThreshold, pct };
  }

  function buildUnitBoss(unit) {
    const allPhrases = (unit?.lessons || unit?.ls || []).flatMap((l) => l.w || []);
    const picked = [...allPhrases].sort(() => Math.random() - 0.5).slice(0, 6);
    const formats = ['lis', 'arr', 'fill', 'mc', 'spk', 'spk'];
    return picked.map((w, i) => ({ w, fmt: formats[i % formats.length] }));
  }

  function buildSkipTest(langData, targetLv) {
    const units = (langData?.units || []).filter((u) => u.lv === targetLv);
    const pool = units.flatMap((u) => (u.ls || []).flatMap((l) => l.w || []));
    const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, 6);
    const formats = ['mc', 'fill', 'arr', 'lis', 'mc', 'spk'];
    return picked.map((w, i) => ({ w, fmt: formats[i % formats.length] }));
  }

  window.DILO_PROG = {
    CEFR,
    cefrIdx,
    getUnlockedCefr,
    getUnitFlow,
    isStoryUnlocked,
    isShadowUnlocked,
    isSceneUnlocked,
    starsForAccuracy,
    playerLevel,
    buildUnitBoss,
    buildSkipTest
  };
})();
