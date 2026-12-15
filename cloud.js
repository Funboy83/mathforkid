// Cloud save: keeps each kid's progress in Firestore so it follows them between devices.
// Everything lives under the top-level "kidMath" collection (one document per kid),
// so the same Firebase project can hold other apps' data in their own collections.
// No sign-in: the Firestore rules allow anyone to read and write kidMath (see firestore.rules).
// Progress is always saved on the device too, so the app keeps working offline.
const VERSION = "13.5.1";
const CDN = `https://www.gstatic.com/firebasejs/${VERSION}`;
const COLLECTION = "kidMath";
const UPLOAD_DELAY = 1500; // ms to wait after a change before uploading, so answers are batched

const bridge = window.MathQuestData;
const config = window.FIREBASE_CONFIG;

if (bridge && config && config.apiKey) start().catch((e) => bridge.setCloud({ status: "error", message: e.message }));

async function start() {
  const [{ initializeApp }, fs] = await Promise.all([
    import(`${CDN}/firebase-app.js`),
    import(`${CDN}/firebase-firestore.js`),
  ]);
  const { initializeFirestore, persistentLocalCache, doc, onSnapshot, setDoc, serverTimestamp } = fs;

  const app = initializeApp(config);
  // The local cache lets uploads wait while the tablet is offline and send later.
  const db = initializeFirestore(app, { localCache: persistentLocalCache(), ignoreUndefinedProperties: true });

  const timers = {};
  const kidStatus = {}; // pid -> "on" | "offline"
  const report = (c) => bridge.setCloud(c);

  function upload(pid) {
    clearTimeout(timers[pid]);
    delete timers[pid];
    const p = bridge.profiles().find((x) => x.id === pid);
    const kid = bridge.kid(pid);
    setDoc(doc(db, COLLECTION, pid), {
      name: p ? p.name : pid,
      grade: p ? p.grade : null,
      progress: kid.progress,
      rounds: kid.rounds,
      updatedAt: serverTimestamp(),
    }).catch(onError);
  }

  const onError = (e) => report({ status: "error", message: friendly(e) });

  function refreshStatus() {
    const offline = !navigator.onLine || Object.values(kidStatus).includes("offline");
    report({ status: offline ? "offline" : "on" });
  }

  bridge.onChange((pid) => {
    clearTimeout(timers[pid]);
    timers[pid] = setTimeout(() => upload(pid), UPLOAD_DELAY);
  });
  // Send anything waiting when the app is closed or hidden.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") Object.keys(timers).forEach(upload);
  });
  window.addEventListener("online", refreshStatus);
  window.addEventListener("offline", refreshStatus);

  report({ status: navigator.onLine ? "on" : "offline" });
  for (const p of bridge.profiles()) {
    onSnapshot(
      doc(db, COLLECTION, p.id),
      { includeMetadataChanges: true },
      (snap) => {
        kidStatus[p.id] = snap.metadata.fromCache ? "offline" : "on";
        // Merge the cloud copy into this device; upload if this device has newer practice.
        const remote = snap.exists() ? snap.data() : null;
        const behind = bridge.applyRemote(p.id, remote || {});
        if (behind && !snap.metadata.hasPendingWrites && !timers[p.id]) upload(p.id);
        refreshStatus();
      },
      onError
    );
  }
}

function friendly(e) {
  const code = (e && e.code) || "";
  if (code === "permission-denied") return "Firebase said no. Check the Firestore rules";
  if (code === "unavailable") return "no internet connection";
  return (e && e.message) || "unknown error";
}
