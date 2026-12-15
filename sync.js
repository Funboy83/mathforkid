// Merging a kid's progress from two places (this tablet and the cloud).
// Works in the browser (window.MathSync) and in Node for tests.
(function (root) {
  // Compare the practice in two copies of one skill: rounds first, then questions answered.
  // Positive when a has more, negative when b has more, 0 when they match.
  function compareWork(a, b) {
    if (!a && !b) return 0;
    if (!b) return 1;
    if (!a) return -1;
    return ((a.rounds || 0) - (b.rounds || 0)) || ((a.asked || 0) - (b.asked || 0));
  }

  // local and remote look like { progress: { skillId: stats }, rounds: n }.
  // For each skill, keeps whichever copy has more practice (ties keep this device's copy).
  // Returns the merged kid, plus whether this device's copy or the cloud copy needs updating.
  function mergeKid(local, remote) {
    local = local || {};
    remote = remote || {};
    const lp = local.progress || {}, rp = remote.progress || {};
    const progress = {};
    let localChanged = false, remoteBehind = false;
    for (const sid of new Set([...Object.keys(lp), ...Object.keys(rp)])) {
      const c = compareWork(lp[sid], rp[sid]);
      progress[sid] = c >= 0 ? lp[sid] : rp[sid];
      if (c < 0) localChanged = true;
      if (c > 0) remoteBehind = true;
    }
    const lr = local.rounds || 0, rr = remote.rounds || 0;
    if (rr > lr) localChanged = true;
    if (lr > rr) remoteBehind = true;
    return { kid: { progress, rounds: Math.max(lr, rr) }, localChanged, remoteBehind };
  }

  const api = { mergeKid };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MathSync = api;
})(typeof window !== "undefined" ? window : globalThis);
