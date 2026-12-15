// Checks how a kid's progress from this device and the cloud are merged.
// Run with: node test/sync.test.js
const assert = require("assert");
const { mergeKid } = require("../sync.js");

const st = (rounds, asked, extra = {}) => ({ rounds, asked, firstTry: 0, bestStars: 0, missed: {}, history: [], ...extra });

// Nothing in the cloud yet: keep this device's progress and upload it.
let m = mergeKid({ progress: { a: st(2, 20) }, rounds: 2 }, {});
assert.deepStrictEqual(m.kid, { progress: { a: st(2, 20) }, rounds: 2 });
assert.strictEqual(m.localChanged, false);
assert.strictEqual(m.remoteBehind, true);

// New device with nothing saved: take the cloud copy, nothing to upload.
m = mergeKid({}, { progress: { a: st(3, 30) }, rounds: 3 });
assert.deepStrictEqual(m.kid.progress.a, st(3, 30));
assert.strictEqual(m.localChanged, true);
assert.strictEqual(m.remoteBehind, false);

// Same content (e.g. the cloud echoing our own upload): no changes either way.
m = mergeKid({ progress: { a: st(3, 30) }, rounds: 3 }, JSON.parse(JSON.stringify({ progress: { a: st(3, 30) }, rounds: 3 })));
assert.strictEqual(m.localChanged, false);
assert.strictEqual(m.remoteBehind, false);

// Played different skills on two devices: keep both.
m = mergeKid({ progress: { a: st(4, 40), b: st(1, 10) }, rounds: 5 }, { progress: { a: st(2, 20), c: st(2, 20) }, rounds: 4 });
assert.deepStrictEqual(Object.keys(m.kid.progress).sort(), ["a", "b", "c"]);
assert.strictEqual(m.kid.progress.a.rounds, 4);
assert.strictEqual(m.kid.rounds, 5);
assert.strictEqual(m.localChanged, true);
assert.strictEqual(m.remoteBehind, true);

// Mid-round: same rounds, more questions answered wins.
m = mergeKid({ progress: { a: st(1, 13) } }, { progress: { a: st(1, 10) } });
assert.strictEqual(m.kid.progress.a.asked, 13);
assert.strictEqual(m.remoteBehind, true);
assert.strictEqual(m.localChanged, false);

console.log("sync merge: all checks passed");
