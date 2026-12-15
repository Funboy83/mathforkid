// Cloud save: keeps each kid's progress in Firestore so it follows them between devices.
// Everything lives under the top-level "kidMath" collection (one document per kid),
// so the same Firebase project can hold other apps' data in their own collections.
// Progress is always saved on the device too, so the app keeps working offline or signed out.
const VERSION = "13.5.1";
const CDN = `https://www.gstatic.com/firebasejs/${VERSION}`;
const COLLECTION = "kidMath";
const UPLOAD_DELAY = 1500; // ms to wait after a change before uploading, so answers are batched

const bridge = window.MathQuestData;
const config = window.FIREBASE_CONFIG;

if (bridge && config && config.apiKey) start().catch((e) => bridge.setCloud({ status: "error", message: e.message }));

async function start() {
  const [{ initializeApp }, authMod, fs] = await Promise.all([
    import(`${CDN}/firebase-app.js`),
    import(`${CDN}/firebase-auth.js`),
    import(`${CDN}/firebase-firestore.js`),
  ]);
  const { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } = authMod;
  const { initializeFirestore, persistentLocalCache, doc, onSnapshot, setDoc, serverTimestamp } = fs;

  const app = initializeApp(config);
  const auth = getAuth(app);
  // The local cache lets uploads wait while the tablet is offline and send later.
  const db = initializeFirestore(app, { localCache: persistentLocalCache(), ignoreUndefinedProperties: true });

  let user = null;
  let unsubs = [];
  const timers = {};
  const kidStatus = {}; // pid -> "on" | "offline"

  const actions = {
    signIn: () =>
      signInWithPopup(auth, new GoogleAuthProvider()).catch((e) => {
        if (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request") return;
        report({ status: "error", message: friendly(e) });
      }),
    signOut: () => signOut(auth),
  };
  const report = (c) => bridge.setCloud({ ...actions, email: user && user.email, ...c });

  function upload(pid) {
    clearTimeout(timers[pid]);
    delete timers[pid];
    if (!user) return;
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

  function onError(e) {
    if (e.code === "permission-denied") report({ status: "denied" });
    else report({ status: "error", message: friendly(e) });
  }

  function refreshStatus() {
    const offline = !navigator.onLine || Object.values(kidStatus).includes("offline");
    report({ status: offline ? "offline" : "on" });
  }

  bridge.onChange((pid) => {
    if (!user) return;
    clearTimeout(timers[pid]);
    timers[pid] = setTimeout(() => upload(pid), UPLOAD_DELAY);
  });
  // Send anything waiting when the app is closed or hidden.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") Object.keys(timers).forEach(upload);
  });
  window.addEventListener("online", () => user && refreshStatus());
  window.addEventListener("offline", () => user && refreshStatus());

  onAuthStateChanged(auth, (u) => {
    unsubs.forEach((f) => f());
    unsubs = [];
    user = u;
    if (!u) return report({ status: "signedOut" });
    report({ status: navigator.onLine ? "on" : "offline" });
    for (const p of bridge.profiles()) {
      unsubs.push(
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
        )
      );
    }
  });
}

function friendly(e) {
  const code = (e && e.code) || "";
  if (code === "auth/unauthorized-domain") return "this website isn't on Firebase's list of allowed sites yet";
  if (code === "auth/popup-blocked") return "the sign-in window was blocked, please allow pop-ups and try again";
  if (code === "auth/operation-not-allowed") return "Google sign-in isn't turned on in Firebase yet";
  if (code === "auth/network-request-failed" || code === "unavailable") return "no internet connection";
  return (e && e.message) || "unknown error";
}
