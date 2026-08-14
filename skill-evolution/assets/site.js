/* 阅读站交互脚本：主题切换、字号、侧栏目录、灯箱缩放、代码复制、
   进度条、回顶、快捷键翻页。所有功能渐进增强，无依赖。 */
(function () {
  "use strict";
  var root = document.documentElement;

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

  /* ---------- 侧栏：当前章高亮 + 章内小节目录 + 滚动跟随 ---------- */
  var sidebar = document.getElementById("sidebar");
  var article = document.querySelector("main.article");
  var page = location.pathname.split("/").pop() || "index.html";
  if (sidebar) {
    var active = null;
    sidebar.querySelectorAll("a.toc-ch").forEach(function (a) {
      if (a.getAttribute("href") === page) { a.classList.add("active"); active = a; }
    });
    if (active && article) {
      /* 完整目录：h2/h3 + 每张迭代卡片(.iteration-head)都进侧栏，可筛选、滚动跟随 */
      var heads = article.querySelectorAll("h2, h3, .iteration-head");
      if (heads.length) {
        var wrap = document.createElement("div");
        wrap.className = "toc-sections";
        heads.forEach(function (h, i) {
          if (!h.id) h.id = "sec-" + (i + 1);
          var a = document.createElement("a");
          a.href = "#" + h.id;
          a.textContent = h.textContent.replace(/¶.*$/, "").trim();
          if (h.classList.contains("iteration-head")) { a.className = "toc-iter"; a.title = a.textContent; }
          else if (h.tagName === "H3") a.className = "lvl3";
          else a.className = "lvl2";
          wrap.appendChild(a);
        });
        var links = wrap.querySelectorAll("a");
        if (links.length > 10) {
          var filter = document.createElement("input");
          filter.className = "toc-filter"; filter.type = "search";
          filter.placeholder = "筛选 " + links.length + " 条目录…";
          filter.addEventListener("input", function () {
            var q = filter.value.trim().toLowerCase();
            links.forEach(function (l) {
              l.style.display = !q || l.textContent.toLowerCase().indexOf(q) !== -1 ? "" : "none";
            });
          });
          active.after(filter, wrap);
        } else {
          active.after(wrap);
        }
        /* 只滚侧栏自身，绝不用 scrollIntoView——那会连带滚动文档，吃掉 URL 锚点定位 */
        function revealInSidebar(el) {
          var top = el.offsetTop - sidebar.scrollTop;
          if (top < 40 || top > sidebar.clientHeight - 50)
            sidebar.scrollTop = el.offsetTop - sidebar.clientHeight / 2;
        }
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            links.forEach(function (l) {
              var cur = l.getAttribute("href") === "#" + e.target.id;
              l.classList.toggle("current", cur);
              if (cur) revealInSidebar(l);
            });
          });
        }, { rootMargin: "0px 0px -75% 0px" });
        heads.forEach(function (h) { io.observe(h); });
        sidebar.scrollTop = active.offsetTop - sidebar.clientHeight / 2;
      }
    }
    var toggle = document.getElementById("sidebar-toggle");
    if (toggle) toggle.addEventListener("click", function () { sidebar.classList.toggle("open"); });
    document.addEventListener("click", function (e) {
      if (innerWidth <= 1024 && sidebar.classList.contains("open") &&
          !sidebar.contains(e.target) && e.target.id !== "sidebar-toggle")
        sidebar.classList.remove("open");
    });
  }

  /* ---------- 标题悬停锚点（含迭代卡片头） ---------- */
  if (article) article.querySelectorAll("h2, h3, .iteration-head").forEach(function (h, i) {
    if (!h.id) h.id = "sec-" + (i + 1);
    var a = document.createElement("a");
    a.className = "heading-anchor"; a.href = "#" + h.id; a.textContent = "¶";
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

  /* ---------- 灯箱：图片与 mermaid 点击放大，滚轮缩放、拖拽平移 ---------- */
  var lb = document.createElement("div");
  lb.id = "lightbox";
  lb.innerHTML = '<div class="lb-stage"><div class="lb-content"></div></div>' +
    '<div class="lb-bar"><button data-act="out" title="缩小（-）">−</button>' +
    '<span class="lb-pct">100%</span>' +
    '<button data-act="in" title="放大（+）">＋</button>' +
    '<button data-act="reset" title="重置（0）">1:1</button>' +
    '<button data-act="orig" title="新标签页打开原图" hidden>原图 ↗</button></div>' +
    '<button class="lb-close" title="关闭（Esc）">×</button>';
  document.body.appendChild(lb);
  var stage = lb.querySelector(".lb-stage"), content = lb.querySelector(".lb-content");
  var pct = lb.querySelector(".lb-pct"), origBtn = lb.querySelector('[data-act="orig"]');
  var scale = 1, tx = 0, ty = 0, dragging = false, sx = 0, sy = 0, origSrc = null;
  function render() {
    content.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
    pct.textContent = Math.round(scale * 100) + "%";
  }
  function zoomTo(next, cx, cy) {
    next = Math.min(8, Math.max(0.3, next));
    if (cx !== undefined) {          /* 以指针位置为中心缩放 */
      var r = stage.getBoundingClientRect();
      var px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2;
      var k = next / scale;
      tx = px - k * (px - tx); ty = py - k * (py - ty);
    }
    scale = next; render();
  }
  function openLb(node, src) {
    content.innerHTML = ""; content.appendChild(node);
    origSrc = src || null; origBtn.hidden = !origSrc;
    scale = 1; tx = ty = 0; render();
    lb.classList.add("open"); document.body.style.overflow = "hidden";
  }
  function closeLb() { lb.classList.remove("open"); document.body.style.overflow = ""; }
  lb.querySelector(".lb-close").addEventListener("click", closeLb);
  /* setPointerCapture 会把 click 重定向到 stage，须用 pointerdown 时记下的
     真实目标与位移来判定"点背景关闭"，否则点内容也会误关 */
  var downTarget = null, downX = 0, downY = 0;
  stage.addEventListener("click", function (e) {
    var moved = Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 6;
    if (!moved && (downTarget === stage || downTarget === content)) closeLb();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeLb(); return; }
    if (!lb.classList.contains("open") || e.target.closest("input, textarea")) return;
    if (e.key === "+" || e.key === "=") zoomTo(scale * 1.3);
    if (e.key === "-" || e.key === "_") zoomTo(scale / 1.3);
    if (e.key === "0") { tx = ty = 0; zoomTo(1); }
  });
  lb.querySelector(".lb-bar").addEventListener("click", function (e) {
    var act = e.target.getAttribute("data-act");
    if (act === "in") zoomTo(scale * 1.3);
    if (act === "out") zoomTo(scale / 1.3);
    if (act === "reset") { tx = ty = 0; zoomTo(1); }
    if (act === "orig" && origSrc) open(origSrc, "_blank", "noopener");
  });
  lb.addEventListener("wheel", function (e) {
    e.preventDefault();
    zoomTo(scale * (e.deltaY < 0 ? 1.12 : 0.89), e.clientX, e.clientY);
  }, { passive: false });
  stage.addEventListener("pointerdown", function (e) {
    downTarget = e.target; downX = e.clientX; downY = e.clientY;
    dragging = true; sx = e.clientX - tx; sy = e.clientY - ty;
    stage.classList.add("dragging"); stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", function (e) {
    if (!dragging) return; tx = e.clientX - sx; ty = e.clientY - sy; render();
  });
  stage.addEventListener("pointerup", function () { dragging = false; stage.classList.remove("dragging"); });
  stage.addEventListener("dblclick", function (e) {
    if (scale === 1) zoomTo(2, e.clientX, e.clientY);
    else { tx = ty = 0; zoomTo(1); }
  });

  document.addEventListener("click", function (e) {
    var img = e.target.closest("main img, .infographic img");
    if (img && !e.target.closest("#lightbox") && !e.target.closest("a")) {
      var big = new Image(); big.src = img.src; big.alt = img.alt || "";
      openLb(big, img.src); return;
    }
    var mer = e.target.closest("pre.mermaid");
    if (mer && !e.target.closest("#lightbox")) {
      var svg = mer.querySelector("svg");
      if (svg) {
        var clone = svg.cloneNode(true);
        clone.removeAttribute("width");
        clone.style.width = "min(88vw, 1100px)";
        clone.style.height = "auto";
        openLb(clone);
      }
    }
  });

  /* ---------- 初始锚点重断言：mermaid 渲染会改变布局并取消加载时的
     smooth 锚点滚动（实测停在 ~4px），load 后用 instant 再定位两次 ---------- */
  if (location.hash) {
    var assertAnchor = function () {
      var t;
      try { t = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (_) {}
      if (t) t.scrollIntoView({ behavior: "instant", block: "start" });
    };
    addEventListener("load", function () {
      setTimeout(assertAnchor, 100);
      setTimeout(assertAnchor, 700);   /* mermaid 完成后的最终布局 */
    });
  }

  /* ---------- 快捷键：← / → 翻章 ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.target.closest("input, textarea") || lb.classList.contains("open")) return;
    var nav = document.querySelector(".chapter-nav");
    if (!nav) return;
    if (e.key === "ArrowLeft") { var p = nav.querySelector('a[rel="prev"]'); if (p) location.href = p.href; }
    if (e.key === "ArrowRight") { var n = nav.querySelector('a[rel="next"]'); if (n) location.href = n.href; }
  });
})();
