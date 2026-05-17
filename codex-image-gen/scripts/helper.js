(function () {
  // ---- pure logic (unit-tested, no DOM) ----
  const LOGIC = {
    // pixel point on the rendered image -> 0..1 coords
    normalizePoint(px, box) {
      return { x: px.x / box.width, y: px.y / box.height };
    },
    // marks map -> annotations payload. An image is included if it has any
    // doodle stroke OR a note. markedPng (flattened image with the mosaic
    // mark burned in) is forwarded when present.
    buildAnnotationsPayload(marks) {
      const items = [];
      for (const image of Object.keys(marks)) {
        const m = marks[image];
        const hasStrokes = m.strokes && m.strokes.length;
        const hasNote = m.note && m.note.trim();
        if (!hasStrokes && !hasNote) continue;
        items.push({ image, strokes: m.strokes || [],
          note: (m.note || '').trim(), markedPng: m.markedPng || null });
      }
      return { type: 'annotations', items };
    },
  };
  (typeof window !== 'undefined' ? window : globalThis).CIG_LOGIC = LOGIC;
  if (typeof document === 'undefined' || !document.body) return; // node/test

  // ---- live-reload WS (auto-reconnect; browser auto-PONGs heartbeat) ----
  let ws;
  (function connect() {
    ws = new WebSocket('ws://' + location.host);
    ws.onmessage = (e) => {
      const d = JSON.parse(e.data);
      if (d.type === 'reload') location.reload();
    };
    ws.onclose = () => setTimeout(connect, 1000);
  })();

  // ---- state ----
  const marks = {};                 // image -> { strokes:[[{x,y}..]..], note, markedPng }
  let brush = 22;                   // mosaic pen width (px, displayed scale)

  // ---- black/white mosaic brush ----
  function mosaicPattern(ctx, tile) {
    const c = document.createElement('canvas');
    c.width = c.height = tile * 2;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, tile * 2, tile * 2);
    x.fillStyle = '#000'; x.fillRect(0, 0, tile, tile);
    x.fillRect(tile, tile, tile, tile);
    return ctx.createPattern(c, 'repeat');
  }
  function paintStroke(ctx, pts, w, pattern) {
    if (!pts.length) return;
    ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = pattern; ctx.fillStyle = pattern;
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, w / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }

  // ---- gallery grid ----
  async function render() {
    const m = await (await fetch('/manifest.json')).json();
    const app = document.getElementById('app');
    app.innerHTML = '';
    for (const img of m.images) {
      const marked = marks[img.name] && marks[img.name].strokes &&
        marks[img.name].strokes.length;
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML =
        '<div class="thumb"><img src="/images/' + img.name +
        '" data-name="' + img.name + '">' +
        (marked ? '<span class="badge">已标注</span>' : '') + '</div>' +
        '<div class="meta">' + img.name + '<br><span>点击放大并涂抹要修改的区域</span></div>';
      card.addEventListener('click', () => openFocus(img.name));
      app.appendChild(card);
    }
  }

  // ---- focus overlay (centered, enlarged, doodle) ----
  let fx;
  function buildFocus() {
    fx = document.createElement('div');
    fx.id = 'focus';
    fx.innerHTML =
      '<div class="fbackdrop"></div>' +
      '<div class="fbox">' +
      '  <div class="ftools">' +
      '    <span class="ftitle"></span>' +
      '    <span class="fspacer"></span>' +
      '    <button data-a="thin">细</button>' +
      '    <button data-a="thick">粗</button>' +
      '    <button data-a="undo">撤销</button>' +
      '    <button data-a="clear">清除</button>' +
      '    <button data-a="save" class="primary">保存并返回</button>' +
      '  </div>' +
      '  <div class="fstage"><img class="fimg"><canvas class="fcanvas"></canvas></div>' +
      '  <textarea class="fnote" rows="1" placeholder="在涂抹区域要做的修改（例如：把太阳改成橙红色）"></textarea>' +
      '</div>';
    document.body.appendChild(fx);
    fx.querySelector('.fbackdrop').addEventListener('click', closeFocus);
    fx.querySelector('.ftools').addEventListener('click', (e) => {
      const a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (!a) return;
      if (a === 'thin') brush = 12;
      else if (a === 'thick') brush = 38;
      else if (a === 'undo') { cur().strokes.pop(); redraw(); }
      else if (a === 'clear') { cur().strokes = []; redraw(); }
      else if (a === 'save') closeFocus();
    });
  }
  let focusName = null;
  const cur = () => marks[focusName];

  function openFocus(name) {
    if (!fx) buildFocus();
    focusName = name;
    marks[name] = marks[name] || { strokes: [], note: '', markedPng: null };
    const img = fx.querySelector('.fimg');
    const canvas = fx.querySelector('.fcanvas');
    fx.querySelector('.ftitle').textContent = name;
    const note = fx.querySelector('.fnote');
    const autosize = () => {
      note.style.height = 'auto';
      note.style.height = (note.scrollHeight + 2) + 'px';
    };
    note.value = marks[name].note || '';
    note.oninput = () => { marks[name].note = note.value; autosize(); };
    fx.classList.add('show');
    autosize();   // after .show (display:flex) so scrollHeight is real
    img.onload = () => { layout(img, canvas); redraw(); };
    img.src = '/images/' + name + '?t=' + Date.now();
    wireDoodle(canvas, img);
    window.addEventListener('resize', onResize);
  }
  function onResize() {
    if (!fx || !fx.classList.contains('show')) return;
    layout(fx.querySelector('.fimg'), fx.querySelector('.fcanvas'));
    redraw();
  }
  function closeFocus() {
    if (!fx) return;
    if (cur() && cur().strokes.length) buildMarkedPng(focusName);
    fx.classList.remove('show');
    window.removeEventListener('resize', onResize);
    render();
  }
  function layout(img, canvas) {
    const r = img.getBoundingClientRect();
    canvas.width = r.width; canvas.height = r.height;
    canvas.style.width = r.width + 'px';
    canvas.style.height = r.height + 'px';
  }
  function redraw() {
    const canvas = fx.querySelector('.fcanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pat = mosaicPattern(ctx, 8);
    for (const s of cur().strokes)
      paintStroke(ctx, s.map(p => ({ x: p.x * canvas.width,
        y: p.y * canvas.height })), brush, pat);
  }
  function wireDoodle(canvas, img) {
    let drawing = false, pts = null;
    const pos = (e) => {
      const b = canvas.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    };
    canvas.onpointerdown = (e) => {
      drawing = true; pts = [pos(e)];
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (!drawing) return;
      pts.push(pos(e));
      const ctx = canvas.getContext('2d');
      redraw();
      paintStroke(ctx, pts, brush, mosaicPattern(ctx, 8));
    };
    canvas.onpointerup = () => {
      if (!drawing) return;
      drawing = false;
      cur().strokes.push(pts.map(p => LOGIC.normalizePoint(p,
        { width: canvas.width, height: canvas.height })));
      redraw();
    };
  }
  // flatten original image + mosaic marks at native resolution
  function buildMarkedPng(name) {
    const img = fx.querySelector('.fimg');
    const W = img.naturalWidth, H = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, W, H);
    const scale = W / img.getBoundingClientRect().width;
    const pat = mosaicPattern(ctx, Math.max(6, Math.round(8 * scale)));
    for (const s of marks[name].strokes)
      paintStroke(ctx, s.map(p => ({ x: p.x * W, y: p.y * H })),
        brush * scale, pat);
    try { marks[name].markedPng = c.toDataURL('image/png'); } catch (_) {}
  }

  document.getElementById('regenerate').addEventListener('click', () => {
    // markedPng is flattened on closeFocus(); just ship the payload.
    ws.send(JSON.stringify(LOGIC.buildAnnotationsPayload(marks)));
    document.getElementById('status').textContent =
      '已保存标注 — 回到终端输入 go 继续生成';
  });

  render();
})();
