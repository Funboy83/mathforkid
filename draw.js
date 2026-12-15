// Drawing studio: a finger-drawing pad with colors, a rainbow brush, paint bucket,
// shape and sticker stamps, and symmetry (mirror) modes.
// Drawings are saved in this tablet's browser, per kid (not in the cloud: images are
// too big for the kids' progress documents in Firestore).
// app.js opens it with window.DrawPad.open(container, profile, onBack).
(function () {
  const W = 1200, H = 900; // fixed drawing size, so turning the tablet never loses a drawing
  const UNDO_MAX = 12;
  const GALLERY_MAX = 30;
  const GUIDE_KEY = "mathquest.draw.";

  const COLORS = ["#1d1b3a", "#ffffff", "#8a5a2b", "#ff4b4b", "#ff9a1f", "#ffd21f", "#7bd13b", "#1f9d55",
    "#3fc5f0", "#2f6fe0", "#8a4fe0", "#ff6fb5"];
  const SIZES = { S: 6, M: 16, L: 34 };
  const STAMP_SIZE = { S: 45, M: 80, L: 130 }; // radius when a stamp is tapped (drag to make it any size)
  const SHAPES = [
    { id: "circle", icon: "⚪", name: "Circle", fact: "A circle has no corners and no straight sides." },
    { id: "triangle", icon: "🔺", name: "Triangle", fact: "A triangle has 3 sides and 3 corners." },
    { id: "square", icon: "🟥", name: "Square", fact: "A square has 4 equal sides and 4 square corners." },
    { id: "rectangle", icon: "▬", name: "Rectangle", fact: "A rectangle has 4 sides and 4 square corners." },
    { id: "pentagon", icon: "⬟", name: "Pentagon", fact: "A pentagon has 5 sides and 5 corners." },
    { id: "hexagon", icon: "⬢", name: "Hexagon", fact: "A hexagon has 6 sides and 6 corners." },
    { id: "star", icon: "⭐", name: "Star", fact: "This star has 5 points and 10 sides." },
    { id: "heart", icon: "❤️", name: "Heart", fact: "A heart has a line of symmetry down the middle." },
  ];
  const STICKERS = ["🐶", "🐱", "🦖", "🐠", "🦋", "🌸", "🌳", "🌈", "☀️", "🌙", "🚀", "🚗", "🏠", "🍕", "⚽", "👑"];
  const MIRRORS = [
    { id: "off", icon: "🚫", name: "Off" },
    { id: "lr", icon: "↔️", name: "Mirror", fact: "Both halves match. That line in the middle is a line of symmetry!" },
    { id: "quad", icon: "✚", name: "4 ways", fact: "2 lines of symmetry make 4 matching parts." },
    { id: "snow", icon: "❄️", name: "Snowflake", fact: "6 matching parts, like a real snowflake. 6 × 2 = 12 copies of every line!" },
  ];
  const TOOLS = [
    { id: "pen", icon: "✏️", name: "Pen" },
    { id: "rainbow", icon: "🌈", name: "Rainbow" },
    { id: "fill", icon: "🪣", name: "Fill" },
    { id: "shape", icon: "🔷", name: "Shapes" },
    { id: "sticker", icon: "🐶", name: "Stickers" },
    { id: "eraser", icon: "🧽", name: "Eraser" },
  ];

  let root, profile, onBack, canvas, ctx, toastTimer;
  let ui = { tool: "pen", color: "#2f6fe0", size: "M", shape: "star", sticker: "🦖", mirror: "off", view: "draw", confirmDel: null };
  let undo = [], dirty = false, currentId = null, hue = 0;

  // ---------- Saved drawings (this tablet only) ----------
  const galleryKey = () => `mathquest.drawings.${profile.id}`;
  function loadGallery() {
    try { return JSON.parse(localStorage.getItem(galleryKey())) || []; } catch (e) { return []; }
  }
  function storeGallery(list) {
    // If the tablet's storage is full, drop the oldest drawings until it fits.
    while (list.length) {
      try { localStorage.setItem(galleryKey(), JSON.stringify(list)); return true; }
      catch (e) { if (list.length <= 1) return false; list.splice(list.length - 1, 1); }
    }
    return false;
  }
  function saveDrawing(showToast) {
    const img = canvas.toDataURL("image/jpeg", 0.85);
    const list = loadGallery().filter((d) => d.id !== currentId);
    currentId = currentId || `d${Date.now()}`;
    list.unshift({ id: currentId, at: new Date().toISOString(), img });
    if (list.length > GALLERY_MAX) list.length = GALLERY_MAX;
    const ok = storeGallery(list);
    dirty = !ok;
    if (showToast) toast(ok ? "💾 Saved to My drawings!" : "😟 The tablet is out of space. Delete an old drawing first.");
    return ok;
  }
  // Keep the picture the kid is working on, even if they leave without tapping Save.
  function autosave() { if (dirty && canvas) saveDrawing(false); }

  // ---------- Screen ----------
  function open(container, prof, back) {
    root = container; profile = prof; onBack = back;
    ui.view = "draw"; ui.confirmDel = null;
    undo = []; dirty = false; currentId = null;
    const saved = (() => { try { return JSON.parse(localStorage.getItem(GUIDE_KEY + profile.id)) || {}; } catch (e) { return {}; } })();
    Object.assign(ui, saved.ui || {});
    renderDraw();
  }

  function topbar(right) {
    return `<div class="topbar">
      <button class="back" data-act="back">← Back</button>
      <div class="who"><span class="avatar">${profile.avatar}</span>${profile.name}</div>
      ${right}
    </div>`;
  }

  function renderDraw(imgToLoad) {
    root.innerHTML = `${topbar('<button class="pill draw-pill" data-act="gallery">🖼️ My drawings</button>')}
      <div class="draw-tools" id="draw-tools"></div>
      <div class="draw-stage">
        <canvas id="draw-canvas" width="${W}" height="${H}"></canvas>
        <svg class="draw-guide" id="draw-guide" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"></svg>
        <div class="draw-toast" id="draw-toast"></div>
      </div>
      <div class="draw-actions">
        <button class="btn" data-act="undo">↩️ Undo</button>
        <button class="btn" data-act="new">📄 New page</button>
        <button class="btn primary" data-act="save">💾 Save</button>
      </div>`;
    canvas = root.querySelector("#draw-canvas");
    ctx = canvas.getContext("2d", { willReadFrequently: true });
    clearCanvas();
    if (imgToLoad) {
      const im = new Image();
      im.onload = () => { ctx.drawImage(im, 0, 0, W, H); };
      im.src = imgToLoad;
    }
    renderTools();
    bindCanvas();
    root.querySelector('[data-act="back"]').onclick = () => { autosave(); canvas = null; onBack(); };
    root.querySelector('[data-act="gallery"]').onclick = () => { autosave(); renderGallery(); };
    root.querySelector('[data-act="undo"]').onclick = doUndo;
    root.querySelector('[data-act="new"]').onclick = () => {
      if (dirty) saveDrawing(false);
      pushUndo(); clearCanvas(); currentId = null; dirty = false;
      toast("📄 New page! Your last drawing is in My drawings.");
    };
    root.querySelector('[data-act="save"]').onclick = () => saveDrawing(true);
  }

  function renderTools() {
    const el = root.querySelector("#draw-tools");
    if (!el) return;
    const tools = TOOLS.map((t) => `<button class="dtool ${ui.tool === t.id ? "on" : ""}" data-tool="${t.id}"><span>${t.icon}</span>${t.name}</button>`).join("");
    let picker;
    if (ui.tool === "shape") {
      picker = SHAPES.map((s) => `<button class="dstamp ${ui.shape === s.id ? "on" : ""}" data-shape="${s.id}" title="${s.name}">${shapeIcon(s.id)}</button>`).join("");
    } else if (ui.tool === "sticker") {
      picker = STICKERS.map((s) => `<button class="dstamp ${ui.sticker === s ? "on" : ""}" data-sticker="${s}">${s}</button>`).join("");
    } else if (ui.tool === "eraser" || ui.tool === "rainbow") {
      picker = `<span class="dhint">${ui.tool === "eraser" ? "Rub out mistakes with your finger" : "Every line changes color as you draw!"}</span>`;
    } else {
      picker = COLORS.map((c) => `<button class="dcolor ${ui.color === c ? "on" : ""}" data-color="${c}" style="background:${c}" aria-label="color"></button>`).join("");
    }
    const sizes = ui.tool === "fill" ? "" : Object.keys(SIZES).map((k, i) =>
      `<button class="dsize ${ui.size === k ? "on" : ""}" data-size="${k}" aria-label="size ${k}"><i style="width:${8 + i * 9}px;height:${8 + i * 9}px"></i></button>`).join("");
    const mirrors = MIRRORS.map((m) => `<button class="dmirror ${ui.mirror === m.id ? "on" : ""}" data-mirror="${m.id}">${m.icon} ${m.name}</button>`).join("");
    el.innerHTML = `<div class="drow">${tools}</div>
      <div class="drow">${picker}${sizes ? `<span class="dsep"></span>${sizes}` : ""}</div>
      <div class="drow"><span class="dlabel">🪞 Symmetry:</span>${mirrors}</div>`;
    el.querySelectorAll("[data-tool]").forEach((b) => (b.onclick = () => { ui.tool = b.dataset.tool; changed(); }));
    el.querySelectorAll("[data-color]").forEach((b) => (b.onclick = () => { ui.color = b.dataset.color; changed(); }));
    el.querySelectorAll("[data-size]").forEach((b) => (b.onclick = () => { ui.size = b.dataset.size; changed(); }));
    el.querySelectorAll("[data-shape]").forEach((b) => (b.onclick = () => {
      ui.shape = b.dataset.shape; changed();
      const s = SHAPES.find((x) => x.id === ui.shape);
      toast(`${s.name}: ${s.fact}`);
    }));
    el.querySelectorAll("[data-sticker]").forEach((b) => (b.onclick = () => { ui.sticker = b.dataset.sticker; changed(); }));
    el.querySelectorAll("[data-mirror]").forEach((b) => (b.onclick = () => {
      ui.mirror = b.dataset.mirror; changed();
      const m = MIRRORS.find((x) => x.id === ui.mirror);
      if (m.fact) toast(m.fact);
    }));
    drawGuide();
  }
  function changed() {
    try { localStorage.setItem(GUIDE_KEY + profile.id, JSON.stringify({ ui: { tool: ui.tool, color: ui.color, size: ui.size, shape: ui.shape, sticker: ui.sticker, mirror: ui.mirror } })); } catch (e) { /* ignore */ }
    renderTools();
  }

  function toast(msg) {
    const el = root.querySelector("#draw-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  // Dashed lines over the canvas showing the lines of symmetry (not part of the drawing).
  function drawGuide() {
    const svg = root.querySelector("#draw-guide");
    if (!svg) return;
    const cx = W / 2, cy = H / 2, R = Math.hypot(W, H);
    const line = (a) => `<line x1="${cx - Math.cos(a) * R}" y1="${cy - Math.sin(a) * R}" x2="${cx + Math.cos(a) * R}" y2="${cy + Math.sin(a) * R}"/>`;
    let lines = "";
    if (ui.mirror === "lr") lines = line(Math.PI / 2);
    if (ui.mirror === "quad") lines = line(0) + line(Math.PI / 2);
    if (ui.mirror === "snow") for (let i = 0; i < 6; i++) lines += line((i * Math.PI) / 6 + Math.PI / 2);
    svg.innerHTML = lines;
  }

  // ---------- Symmetry ----------
  // Each entry is a canvas transform [a, b, c, d, e, f]; every mark is drawn once per transform.
  function transforms() {
    const cx = W / 2, cy = H / 2;
    if (ui.mirror === "lr") return [[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, 2 * cx, 0]];
    if (ui.mirror === "quad") return [[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, 2 * cx, 0], [1, 0, 0, -1, 0, 2 * cy], [-1, 0, 0, -1, 2 * cx, 2 * cy]];
    if (ui.mirror === "snow") {
      const out = [];
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3, cos = Math.cos(a), sin = Math.sin(a);
        for (const m of [1, -1]) {
          // rotate(a) * scale(m, 1), around the center
          const A = cos * m, B = sin * m, C = -sin, D = cos;
          out.push([A, B, C, D, cx - A * cx - C * cy, cy - B * cx - D * cy]);
        }
      }
      return out;
    }
    return [[1, 0, 0, 1, 0, 0]];
  }
  const apply = (t, x, y) => [t[0] * x + t[2] * y + t[4], t[1] * x + t[3] * y + t[5]];
  function eachMirror(fn) {
    for (const t of transforms()) { ctx.save(); ctx.setTransform(...t); fn(t); ctx.restore(); }
  }

  // ---------- Drawing ----------
  function clearCanvas() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
  }
  function pushUndo() {
    undo.push(ctx.getImageData(0, 0, W, H));
    if (undo.length > UNDO_MAX) undo.shift();
  }
  function doUndo() {
    if (!undo.length) return toast("Nothing to undo");
    ctx.putImageData(undo.pop(), 0, 0);
    dirty = true;
  }

  function bindCanvas() {
    let active = null; // { id, last, mid, start, snap }
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    };
    canvas.addEventListener("pointerdown", (e) => {
      if (active) return; // one finger at a time, so a resting palm doesn't draw
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      const p = pos(e);
      pushUndo();
      dirty = true;
      if (ui.tool === "fill") { floodFill(p); return; }
      active = { id: e.pointerId, last: p, mid: p, start: p };
      if (ui.tool === "shape" || ui.tool === "sticker") {
        active.snap = ctx.getImageData(0, 0, W, H);
        stamp(p, STAMP_SIZE[ui.size], 0);
      } else {
        dot(p);
      }
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!active || e.pointerId !== active.id) return;
      e.preventDefault();
      const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of events.length ? events : [e]) {
        const p = pos(ev);
        if (ui.tool === "shape" || ui.tool === "sticker") {
          const [sx, sy] = active.start;
          const d = Math.hypot(p[0] - sx, p[1] - sy);
          if (d < 12) continue;
          ctx.putImageData(active.snap, 0, 0);
          stamp(active.start, Math.max(15, d), Math.atan2(p[1] - sy, p[0] - sx) + Math.PI / 2);
        } else {
          segment(active, p);
        }
      }
    });
    const end = (e) => { if (active && e.pointerId === active.id) active = null; };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
  }

  function strokeStyle() {
    if (ui.tool === "eraser") return "#ffffff";
    if (ui.tool === "rainbow") return `hsl(${hue % 360}, 90%, 55%)`;
    return ui.color;
  }
  const width = () => SIZES[ui.size] * (ui.tool === "eraser" ? 2 : 1);

  function dot(p) {
    const c = strokeStyle();
    eachMirror(() => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(p[0], p[1], width() / 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  // Smooth line: a curve through the last point, from one midpoint to the next.
  function segment(a, p) {
    const mid = [(a.last[0] + p[0]) / 2, (a.last[1] + p[1]) / 2];
    hue += Math.hypot(p[0] - a.last[0], p[1] - a.last[1]) * 0.4;
    const c = strokeStyle(), w = width();
    eachMirror(() => {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(a.mid[0], a.mid[1]);
      ctx.quadraticCurveTo(a.last[0], a.last[1], mid[0], mid[1]);
      ctx.stroke();
    });
    a.mid = mid;
    a.last = p;
  }

  function polygon(n, r, rot = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = rot + (i * 2 * Math.PI) / n;
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
  }
  function shapePath(id, r) {
    if (id === "circle") { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); return; }
    if (id === "triangle") return polygon(3, r);
    if (id === "square") return polygon(4, r, -Math.PI / 4);
    if (id === "rectangle") { ctx.beginPath(); ctx.rect(-r, -r * 0.6, r * 2, r * 1.2); return; }
    if (id === "pentagon") return polygon(5, r);
    if (id === "hexagon") return polygon(6, r, 0);
    if (id === "star") {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
        ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      return;
    }
    if (id === "heart") {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.9);
      ctx.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.6, -r * 1.1, 0, -r * 0.45);
      ctx.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.4, -r * 0.1, 0, r * 0.9);
      ctx.closePath();
    }
  }
  // Little picture of a shape for the picker, so every shape looks the same on any tablet.
  function shapeIcon(id) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const saved = ctx;
    ctx = g;
    g.translate(32, 34);
    shapePath(id, 24);
    g.fillStyle = ui.color === "#ffffff" ? "#5b4bdb" : ui.color;
    g.fill();
    ctx = saved;
    return `<img src="${c.toDataURL()}" alt="${id}" width="40" height="40">`;
  }
  function stamp(center, r, angle) {
    const color = ui.color;
    eachMirror(() => {
      ctx.translate(center[0], center[1]);
      ctx.rotate(angle);
      if (ui.tool === "sticker") {
        ctx.font = `${r * 2}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ui.sticker, 0, r * 0.1);
      } else {
        shapePath(ui.shape, r);
        ctx.fillStyle = color;
        ctx.fill();
      }
    });
  }

  // Paint bucket: fills the area of one color that was tapped (and its mirror copies).
  function floodFill(p) {
    const img = ctx.getImageData(0, 0, W, H);
    const fill = hexToRgb(ui.color);
    for (const t of transforms()) {
      const [x, y] = apply(t, p[0], p[1]).map(Math.floor);
      if (x >= 0 && y >= 0 && x < W && y < H) fillAt(img, x, y, fill);
    }
    ctx.putImageData(img, 0, 0);
  }
  function fillAt(img, x0, y0, fill) {
    const d = img.data, i0 = (y0 * W + x0) * 4;
    const tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2];
    const TOL = 60; // forgiving, so the soft edges of lines get filled too
    const same = (i) => Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) <= TOL;
    if (Math.abs(tr - fill[0]) + Math.abs(tg - fill[1]) + Math.abs(tb - fill[2]) <= 3) return;
    const seen = new Uint8Array(W * H);
    const stack = [x0, y0];
    while (stack.length) {
      const y = stack.pop(), x = stack.pop();
      let l = x, r = x;
      while (l > 0 && !seen[y * W + l - 1] && same((y * W + l - 1) * 4)) l--;
      while (r < W - 1 && !seen[y * W + r + 1] && same((y * W + r + 1) * 4)) r++;
      for (let i = l; i <= r; i++) {
        const k = y * W + i;
        seen[k] = 1;
        d[k * 4] = fill[0]; d[k * 4 + 1] = fill[1]; d[k * 4 + 2] = fill[2]; d[k * 4 + 3] = 255;
        for (const ny of [y - 1, y + 1]) {
          if (ny < 0 || ny >= H) continue;
          const nk = ny * W + i;
          if (!seen[nk] && same(nk * 4)) { seen[nk] = 1; stack.push(i, ny); }
        }
      }
    }
  }
  function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }

  // ---------- My drawings ----------
  function renderGallery() {
    canvas = null;
    const list = loadGallery();
    const cards = list.map((d) => `<div class="dcard">
        <button class="dthumb" data-open="${d.id}"><img src="${d.img}" alt="drawing"></button>
        <div class="dcard-row">
          <span class="ddate">${new Date(d.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
          <a class="dsmall" href="${d.img}" download="${profile.name}-drawing-${d.at.slice(0, 10)}.jpg">⬇️</a>
          <button class="dsmall ${ui.confirmDel === d.id ? "danger" : ""}" data-del="${d.id}">${ui.confirmDel === d.id ? "Delete?" : "🗑️"}</button>
        </div>
      </div>`).join("");
    root.innerHTML = `${topbar('<button class="pill draw-pill" data-act="draw">🎨 Draw</button>')}
      <h1 style="font-size:1.8rem">🖼️ ${profile.name}'s drawings</h1>
      ${list.length ? `<div class="dgallery">${cards}</div>` : '<p class="sub">No drawings yet. Tap 🎨 Draw to make one!</p>'}
      <p class="dnote">Drawings are saved on this tablet.</p>`;
    root.querySelector('[data-act="back"]').onclick = onBack;
    root.querySelector('[data-act="draw"]').onclick = () => { ui.confirmDel = null; undo = []; dirty = false; currentId = null; renderDraw(); };
    root.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => {
      const d = list.find((x) => x.id === b.dataset.open);
      ui.confirmDel = null; undo = []; dirty = false; currentId = d.id;
      renderDraw(d.img);
    }));
    root.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => {
      const id = b.dataset.del;
      if (ui.confirmDel === id) {
        storeGallery(loadGallery().filter((x) => x.id !== id));
        ui.confirmDel = null;
      } else ui.confirmDel = id; // tap twice to delete, so one slip doesn't lose a picture
      renderGallery();
    }));
  }

  document.addEventListener("visibilitychange", () => { if (document.hidden) autosave(); });

  window.DrawPad = { open };
})();
