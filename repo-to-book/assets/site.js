/* 阅读站交互脚本：主题切换、字号、侧栏目录（筛选/滚动跟随）、
   灯箱（光标锚定缩放/捏合/图注）、代码复制、锚点复制、进度条、
   回顶、快捷键翻页。所有功能渐进增强，无依赖。 */
(function () {
  "use strict";
  var root = document.documentElement;

  /* ---------- 轻提示 ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "rtb-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 1500);
  }

  /* ---------- 主题切换（记忆到 localStorage，覆盖系统偏好） ---------- */
  var themeBtn = document.getElementById("theme-toggle");
  var savedTheme = localStorage.getItem("rtb-theme");
  if (savedTheme) root.setAttribute("data-theme", savedTheme);
  function themeLabel() {
    var cur = root.getAttribute("data-theme");
    if (!cur) cur = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    return cur === "dark" ? "☀️" : "🌙";
  }
  if (themeBtn) {
    themeBtn.textContent = themeLabel();
    themeBtn.addEventListener("click", function () {
      var next = themeLabel() === "🌙" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem("rtb-theme", next);
      themeBtn.textContent = themeLabel();
    });
  }

  /* ---------- 字号调节 ---------- */
  var fs = parseFloat(localStorage.getItem("rtb-fs")) || 16.5;
  function applyFs() { root.style.setProperty("--fs", fs + "px"); localStorage.setItem("rtb-fs", fs); }
  applyFs();
  var dec = document.getElementById("font-dec"), inc = document.getElementById("font-inc");
  if (dec) dec.addEventListener("click", function () { fs = Math.max(14, fs - 1); applyFs(); });
  if (inc) inc.addEventListener("click", function () { fs = Math.min(21, fs + 1); applyFs(); });

  /* ---------- 阅读进度条 + 回到顶部 ---------- */
  var bar = document.getElementById("progress-bar");
  var backTop = document.getElementById("back-top");
  addEventListener("scroll", function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
    if (backTop) backTop.classList.toggle("show", scrollY > 600);
  }, { passive: true });
  if (backTop) backTop.addEventListener("click", function () { scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- 侧栏：筛选 + 当前章高亮 + 章内小节目录 + 双向滚动跟随 ---------- */
  var sidebar = document.getElementById("sidebar");
  var article = document.querySelector("main.article");
  var page = location.pathname.split("/").pop() || "index.html";
  if (sidebar) {
    /* 目录即时筛选 */
    var filter = document.createElement("input");
    filter.className = "toc-filter";
    filter.type = "search";
    filter.placeholder = "筛选目录…";
    filter.setAttribute("aria-label", "筛选目录");
    sidebar.prepend(filter);
    filter.addEventListener("input", function () {
      var q = filter.value.trim().toLowerCase();
      sidebar.querySelectorAll("a").forEach(function (a) {
        a.classList.toggle("filter-hidden", !!q && a.textContent.toLowerCase().indexOf(q) === -1);
      });
      sidebar.querySelectorAll(".toc-track").forEach(function (t) {
        var el = t.nextElementSibling, any = false;
        while (el && !el.classList.contains("toc-track")) {
          if (el.matches && el.matches("a") && !el.classList.contains("filter-hidden")) { any = true; break; }
          if (el.classList && el.classList.contains("toc-sections") &&
              el.querySelector("a:not(.filter-hidden)")) { any = true; break; }
          el = el.nextElementSibling;
        }
        t.classList.toggle("filter-hidden", !!q && !any);
      });
    });

    var active = null;
    sidebar.querySelectorAll("a.toc-ch").forEach(function (a) {
      if (a.getAttribute("href") === page) { a.classList.add("active"); active = a; }
    });
    if (active && article) {
      var heads = Array.prototype.slice.call(article.querySelectorAll("h2, h3"));
      if (heads.length) {
        var wrap = document.createElement("div");
        wrap.className = "toc-sections";
        heads.forEach(function (h, i) {
          if (!h.id) h.id = "sec-" + (i + 1);
          var a = document.createElement("a");
          a.href = "#" + h.id;
          a.textContent = h.textContent.replace(/¶.*$/, "");
          if (h.tagName === "H3") a.className = "lvl3";
          wrap.appendChild(a);
        });
        active.after(wrap);
        /* 滚动跟随：取视口上缘 130px 以上最后一个标题，双向都稳 */
        var links = Array.prototype.slice.call(wrap.querySelectorAll("a"));
        var lastCur = null, ticking = false;
        function spy() {
          ticking = false;
          var cur = null;
          for (var i = 0; i < heads.length; i++) {
            if (heads[i].getBoundingClientRect().top <= 130) cur = heads[i];
            else break;
          }
          if (cur === lastCur) return;
          lastCur = cur;
          var curLink = null;
          links.forEach(function (l) {
            var hit = cur && l.getAttribute("href") === "#" + cur.id;
            l.classList.toggle("current", hit);
            if (hit) curLink = l;
          });
          /* 当前小节保持在侧栏可视范围内 */
          if (curLink) {
            var t = curLink.offsetTop;
            if (t < sidebar.scrollTop + 60 || t > sidebar.scrollTop + sidebar.clientHeight - 80)
              sidebar.scrollTop = Math.max(0, t - sidebar.clientHeight / 2);
          }
        }
        addEventListener("scroll", function () {
          if (!ticking) { ticking = true; requestAnimationFrame(spy); }
        }, { passive: true });
        spy();
      }
      /* 初始定位：只滚侧栏自身，不惊动主页面 */
      sidebar.scrollTop = Math.max(0, active.offsetTop - sidebar.clientHeight / 2);
    }
    /* 移动端：抽屉开关 + 点击目录项自动收起 */
    var toggle = document.getElementById("sidebar-toggle");
    if (toggle) toggle.addEventListener("click", function () { sidebar.classList.toggle("open"); });
    sidebar.addEventListener("click", function (e) {
      if (e.target.closest("a") && innerWidth <= 1024) sidebar.classList.remove("open");
    });
    document.addEventListener("click", function (e) {
      if (innerWidth <= 1024 && sidebar.classList.contains("open") &&
          !sidebar.contains(e.target) && e.target.id !== "sidebar-toggle")
        sidebar.classList.remove("open");
    });
  }

  /* ---------- 标题悬停锚点（点击复制链接） ---------- */
  if (article) article.querySelectorAll("h2, h3").forEach(function (h, i) {
    if (!h.id) h.id = "sec-" + (i + 1);
    var a = document.createElement("a");
    a.className = "heading-anchor"; a.href = "#" + h.id; a.textContent = "¶";
    a.title = "复制本节链接";
    a.addEventListener("click", function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(location.origin + location.pathname + "#" + h.id)
        .then(function () { toast("本节链接已复制"); });
    });
    h.appendChild(a);
  });

  /* ---------- 代码块复制按钮 ---------- */
  document.querySelectorAll("pre").forEach(function (pre) {
    if (pre.classList.contains("mermaid")) return;
    var btn = document.createElement("button");
    btn.className = "copy-btn"; btn.textContent = "复制";
    btn.addEventListener("click", function () {
      var code = pre.querySelector("code");
      navigator.clipboard.writeText(code ? code.innerText : pre.innerText).then(function () {
        btn.textContent = "✓ 已复制"; btn.classList.add("copied");
        setTimeout(function () { btn.textContent = "复制"; btn.classList.remove("copied"); }, 1600);
      });
    });
    pre.appendChild(btn);
  });

  /* ---------- 思考题：一键展开/收起全部答案 ---------- */
  var qBtn = document.getElementById("toggle-answers");
  var questions = document.querySelectorAll("details.question");
  if (qBtn && questions.length) {
    qBtn.addEventListener("click", function () {
      var openAll = Array.prototype.some.call(questions, function (d) { return !d.open; });
      questions.forEach(function (d) { d.open = openAll; });
      qBtn.textContent = openAll ? "收起答案" : "展开答案";
    });
  } else if (qBtn) { qBtn.style.display = "none"; }

  /* ---------- 灯箱：光标锚定缩放、拖拽平移、双指捏合、图注 ---------- */
  var lb = document.createElement("div");
  lb.id = "lightbox";
  lb.innerHTML = '<div class="lb-caption"></div>' +
    '<div class="lb-stage"><div class="lb-content"></div></div>' +
    '<div class="lb-bar"><button data-act="out" title="缩小">−</button>' +
    '<span class="lb-zoom">100%</span>' +
    '<button data-act="in" title="放大">＋</button>' +
    '<button data-act="reset" title="复原">1:1</button></div>' +
    '<button class="lb-close" title="关闭 (Esc)">×</button>';
  document.body.appendChild(lb);
  var stage = lb.querySelector(".lb-stage"), content = lb.querySelector(".lb-content");
  var zoomEl = lb.querySelector(".lb-zoom"), captionEl = lb.querySelector(".lb-caption");
  var scale = 1, tx = 0, ty = 0, dragging = false, sx = 0, sy = 0;
  var pointers = new Map(), pinchDist = 0;
  function render() {
    content.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
    zoomEl.textContent = Math.round(scale * 100) + "%";
  }
  /* 以视口坐标 (cx,cy) 为锚点缩放：缩放后光标下的内容点保持不动 */
  function zoomAt(cx, cy, factor) {
    var next = Math.min(8, Math.max(0.3, scale * factor));
    factor = next / scale;
    if (factor === 1) return;
    var ox = cx - innerWidth / 2, oy = cy - innerHeight / 2;
    tx = ox - factor * (ox - tx);
    ty = oy - factor * (oy - ty);
    scale = next;
    render();
  }
  function openLb(node, caption) {
    content.innerHTML = ""; content.appendChild(node);
    captionEl.textContent = caption || "";
    scale = 1; tx = ty = 0; render();
    lb.classList.add("open"); document.body.style.overflow = "hidden";
  }
  function closeLb() { lb.classList.remove("open"); document.body.style.overflow = ""; pointers.clear(); }
  lb.querySelector(".lb-close").addEventListener("click", closeLb);
  stage.addEventListener("click", function (e) { if (e.target === stage || e.target === content) closeLb(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
  lb.querySelector(".lb-bar").addEventListener("click", function (e) {
    var act = e.target.getAttribute("data-act");
    if (act === "in") zoomAt(innerWidth / 2, innerHeight / 2, 1.3);
    if (act === "out") zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.3);
    if (act === "reset") { scale = 1; tx = ty = 0; render(); }
  });
  lb.addEventListener("wheel", function (e) {
    e.preventDefault();
    zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.12 : 0.89);
  }, { passive: false });
  stage.addEventListener("pointerdown", function (e) {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      var p = Array.from(pointers.values());
      pinchDist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      dragging = false;
    } else if (pointers.size === 1) {
      dragging = true; sx = e.clientX - tx; sy = e.clientY - ty;
      stage.classList.add("dragging");
    }
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", function (e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      var p = Array.from(pointers.values());
      var d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      if (pinchDist > 0 && d > 0)
        zoomAt((p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2, d / pinchDist);
      pinchDist = d;
    } else if (dragging) {
      tx = e.clientX - sx; ty = e.clientY - sy; render();
    }
  });
  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (pointers.size === 1) {
      var p = Array.from(pointers.values())[0];
      sx = p.x - tx; sy = p.y - ty; dragging = true;
    } else if (!pointers.size) { dragging = false; stage.classList.remove("dragging"); }
  }
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);
  stage.addEventListener("dblclick", function (e) {
    if (scale === 1) zoomAt(e.clientX, e.clientY, 2);
    else { scale = 1; tx = ty = 0; render(); }
  });

  document.addEventListener("click", function (e) {
    var img = e.target.closest("main img, .infographic img");
    if (img && !e.target.closest("#lightbox")) {
      var big = new Image(); big.src = img.src; big.alt = img.alt || "";
      openLb(big, img.alt || "");
      return;
    }
    var mer = e.target.closest("pre.mermaid");
    if (mer && !e.target.closest("#lightbox")) {
      var svg = mer.querySelector("svg");
      if (svg) {
        var clone = svg.cloneNode(true);
        clone.removeAttribute("width");
        clone.style.width = "min(88vw, 1100px)";
        clone.style.height = "auto";
        openLb(clone, "");
      }
    }
  });

  /* ---------- 快捷键：← / → 翻章 ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.target.closest("input, textarea") || lb.classList.contains("open")) return;
    var nav = document.querySelector(".chapter-nav");
    if (!nav) return;
    if (e.key === "ArrowLeft") { var p = nav.querySelector('a[rel="prev"]'); if (p) location.href = p.href; }
    if (e.key === "ArrowRight") { var n = nav.querySelector('a[rel="next"]'); if (n) location.href = n.href; }
  });
})();
