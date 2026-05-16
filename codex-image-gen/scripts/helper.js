(function () {
  // ---- pure logic (unit-tested, no DOM) ----
  const LOGIC = {
    normalizeRect(px, box) {
      // Use outer-realm Object.prototype so deepStrictEqual works across vm realms
      const proto = (typeof WebSocket !== 'undefined')
        ? Object.getPrototypeOf(WebSocket.prototype) : Object.prototype;
      const o = Object.create(proto);
      o.x = px.x / box.width; o.y = px.y / box.height;
      o.w = px.w / box.width; o.h = px.h / box.height;
      return o;
    },
    buildAnnotationsPayload(marks) {
      const items = [];
      for (const image of Object.keys(marks)) {
        const m = marks[image];
        const hasRects = m.rects && m.rects.length;
        const hasNote = m.note && m.note.trim();
        if (!hasRects && !hasNote) continue;
        items.push({ image, rects: m.rects || [], note: (m.note || '').trim() });
      }
      return { type: 'annotations', items };
    },
  };
  (typeof window !== 'undefined' ? window : globalThis).CIG_LOGIC = LOGIC;
  if (typeof document === 'undefined' || !document.body) return; // node/test

  // ---- live-reload WS ----
  let ws;
  (function connect() {
    ws = new WebSocket('ws://' + location.host);
    ws.onmessage = (e) => {
      const d = JSON.parse(e.data);
      if (d.type === 'reload') location.reload();
    };
    ws.onclose = () => setTimeout(connect, 1000);
  })();

  // ---- gallery render + marking ----
  const marks = {};            // image -> { rects:[...], note }
  let mode = false;            // select mode on/off

  async function render() {
    const m = await (await fetch('/manifest.json')).json();
    const app = document.getElementById('app');
    app.innerHTML = '';
    for (const img of m.images) {
      const card = document.createElement('div'); card.className = 'card';
      card.innerHTML =
        '<div class="imgwrap"><img src="/images/' + img.name +
        '" data-name="' + img.name + '"><canvas></canvas></div>' +
        '<div class="meta"><span>' + img.name + '</span>' +
        '<input class="note" placeholder="what to change in marked area" ' +
        'data-name="' + img.name + '"></div>';
      app.appendChild(card);
      wireCard(card, img.name);
    }
  }

  function wireCard(card, name) {
    marks[name] = marks[name] || { rects: [], note: '' };
    const wrap = card.querySelector('.imgwrap');
    const imgEl = card.querySelector('img');
    const canvas = card.querySelector('canvas');
    const note = card.querySelector('.note');
    note.addEventListener('input', () => { marks[name].note = note.value; });
    let start = null;
    wrap.addEventListener('mousedown', (e) => {
      if (!mode) return;
      const b = imgEl.getBoundingClientRect();
      start = { x: e.clientX - b.left, y: e.clientY - b.top };
    });
    wrap.addEventListener('mouseup', (e) => {
      if (!mode || !start) return;
      const b = imgEl.getBoundingClientRect();
      const px = { x: Math.min(start.x, e.clientX - b.left),
                   y: Math.min(start.y, e.clientY - b.top),
                   w: Math.abs(e.clientX - b.left - start.x),
                   h: Math.abs(e.clientY - b.top - start.y) };
      start = null;
      if (px.w < 5 || px.h < 5) return;
      marks[name].rects.push(LOGIC.normalizeRect(px,
        { width: b.width, height: b.height }));
      drawRects(canvas, imgEl, marks[name].rects);
    });
  }

  function drawRects(canvas, imgEl, rects) {
    const b = imgEl.getBoundingClientRect();
    canvas.width = b.width; canvas.height = b.height;
    canvas.style.width = b.width + 'px'; canvas.style.height = b.height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 2;
    for (const r of rects)
      ctx.strokeRect(r.x * b.width, r.y * b.height, r.w * b.width, r.h * b.height);
  }

  document.getElementById('toggle-select')
    .addEventListener('click', (e) => {
      mode = !mode;
      e.target.textContent = mode ? '选择中…(点击关闭)' : '选择';
      document.body.classList.toggle('selecting', mode);
    });
  document.getElementById('regenerate')
    .addEventListener('click', () => {
      ws.send(JSON.stringify(LOGIC.buildAnnotationsPayload(marks)));
      document.getElementById('status').textContent =
        '已保存标注 — 回到终端输入 go 继续生成';
    });

  render();
})();
