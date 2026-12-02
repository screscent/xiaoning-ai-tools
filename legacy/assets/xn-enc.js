/* R1112 编码检测与乱码修复合集 — 人用友好增强（幂等）
   1. 工具E/F 归一
   2. 总览卡类
   3. 滚动浮动工具条（按 h2 定位）
   4. 按钮/方向 aria
   不改 React 逻辑。 */
(function () {
  if (window.__xnEnc) return;
  window.__xnEnc = 1;

  function q(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function vis(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function txt(el) { return (el.textContent || "").trim().replace(/\s+/g, " "); }
  function add(el, c) { if (el && !el.classList.contains(c)) el.classList.add(c); }
  function setAttr(el, k, v) { if (el.getAttribute(k) !== v) el.setAttribute(k, v); }

  var SHORT = ["编码检测", "乱码互修", "编码转换", "Unicode", "Base64 体积", "Base64 编解码"];
  var KEYS = ["detect", "fix", "convert", "unicode", "b64size", "urlcode"];

  function currentKey() {
    var m = /^#\/([a-z0-9]+)$/.exec(location.hash);
    return m ? m[1] : "";
  }

  function normalize(root) {
    q("h1,h2,h3", root).forEach(function (h) {
      if (h.children.length) return;
      var t = txt(h);
      var n = t.replace(/^工具[EF]\s*/, "");
      if (n !== t && n) h.textContent = n;
    });
  }

  function cards(root) {
    var grid = q("div", root).filter(function (d) {
      return d.children.length >= 4 && q(":scope > a[href^='#/']", d).length >= 4;
    })[0];
    if (!grid) {
      var a = q("a[href^='#/']", root).filter(vis)[0];
      grid = a && a.parentElement;
    }
    if (!grid) return;
    add(grid, "xn-enc-cards");
    q("a[href^='#/']", grid).forEach(function (a) {
      add(a, "xn-enc-card");
      if (!a.getAttribute("aria-label")) a.setAttribute("aria-label", "跳到 " + txt(a).slice(0, 20));
    });
  }

  function buttons(root) {
    q("button", root).forEach(function (b) {
      if (!vis(b)) return;
      var t = txt(b);
      var c = b.className || "";
      if (/^(开始分析|开始修复|开始转换|编码互转)$/.test(t)) {
        add(b, "xn-enc-primary");
        if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", t);
      } else if (t === "清空") {
        add(b, "xn-enc-secondary");
        if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", "清空文本");
      } else if (/样例$/.test(t)) {
        add(b, "xn-enc-chip");
        if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", "填入" + t);
      } else if (/→|自动尝试/.test(t) && c.indexOf("rounded-full") >= 0) {
        add(b, "xn-enc-chip");
        var on = /bg-indigo-600|border-indigo-500|bg-indigo-50/.test(c);
        setAttr(b, "aria-pressed", on ? "true" : "false");
        if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", "转换方向 " + t);
      } else if (t === "复制") {
        add(b, "xn-enc-copy");
        if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", "复制结果");
      }
    });
    q("select", root).forEach(function (s) {
      if (!s.getAttribute("aria-label")) s.setAttribute("aria-label", "选择编码");
    });
  }

  function buildBar(root) {
    if (document.getElementById("xn-enc-bar")) return;
    var h2s = q("h2", root).filter(vis);
    if (h2s.length < 4) return;
    var bar = document.createElement("div");
    bar.id = "xn-enc-bar";
    bar.className = "xn-enc-bar";
    bar.setAttribute("role", "navigation");
    bar.setAttribute("aria-label", "工具快捷切换");
    h2s.forEach(function (h, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = SHORT[i] || txt(h).slice(0, 8);
      b.setAttribute("data-idx", String(i));
      b.addEventListener("click", function () {
        if (currentKey()) {
          location.hash = "#/" + KEYS[i];
        } else {
          var y = h.getBoundingClientRect().top + window.scrollY - 72;
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      });
      bar.appendChild(b);
    });
    var top = document.createElement("button");
    top.type = "button";
    top.className = "xn-enc-top";
    top.textContent = "↑ 顶部";
    top.setAttribute("aria-label", "回到页面顶部");
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    bar.appendChild(top);
    root.insertBefore(bar, root.firstChild);

    var active = -1;
    function sync() {
      var first = h2s[0];
      if (!first) return;
      var key = currentKey();
      var on, idx;
      if (key) {
        on = true;
        idx = KEYS.indexOf(key);
        if (idx < 0) idx = 0;
      } else {
        on = window.scrollY > first.getBoundingClientRect().top + window.scrollY - 260;
        idx = 0;
        h2s.forEach(function (h, i) {
          if (h.getBoundingClientRect().top <= 140) idx = i;
        });
        if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 6) idx = h2s.length - 1;
      }
      bar.classList.toggle("is-on", on);
      if (!on) return;
      if (idx !== active) {
        active = idx;
        q("button[data-idx]", bar).forEach(function (b) {
          setAttr(b, "aria-current", Number(b.getAttribute("data-idx")) === idx ? "true" : "false");
        });
      }
    }
    var tick = false;
    window.addEventListener("scroll", function () {
      if (tick) return;
      tick = true;
      requestAnimationFrame(function () { tick = false; sync(); });
    }, { passive: true });
    window.addEventListener("hashchange", sync);
    setTimeout(sync, 700);
    setInterval(sync, 1200);
  }

  /* 首屏示例：检测 / 互修 / Unicode 各载入一次自带样例，避免空白结果 */
  function seedSamples(root) {
    if (window.__XN_ENC_SEEDED__) return;
    var h2s = q("h2", root).filter(vis);
    if (h2s.length < 4) return;
    var secOf = function (h) { return h.closest("section"); };
    var secs = h2s.map(secOf);
    var acted = false;
    var byText = function (sec, re) {
      return q("button", sec).filter(function (b) { return re.test(txt(b)); })[0];
    };
    var runPair = function (sec, primaryRe) {
      if (!sec) return;
      var ta = q("textarea", sec).filter(vis)[0];
      if (!ta || ta.value) return;
      var sample = byText(sec, /^GBK 误读样例$/);
      if (!sample) return;
      sample.click();
      acted = true;
      setTimeout(function () {
        var p = byText(sec, primaryRe);
        if (p) p.click();
      }, 180);
    };
    runPair(secs[0], /^开始分析$/);
    runPair(secs[1], /^开始修复$/);
    if (secs[3]) {
      var ta4 = q("textarea", secs[3]).filter(vis)[0];
      var smp4 = byText(secs[3], /载入转义\/实体示例/);
      if (ta4 && !ta4.value && smp4) { smp4.click(); acted = true; }
    }
    if (acted) window.__XN_ENC_SEEDED__ = true;
  }

  var busy = false;
  function enhance() {
    if (busy) return;
    busy = true;
    try {
      var root = document.getElementById("root");
      if (!root) return;
      normalize(root);
      cards(root);
      buttons(root);
      buildBar(root);
      seedSamples(root);
    } catch (e) {
      /* 静默 */
    } finally {
      busy = false;
    }
  }

  var timer = 0;
  function schedule() { clearTimeout(timer); timer = setTimeout(enhance, 90); }

  function bind() {
    var root = document.getElementById("root");
    if (!root) { setTimeout(bind, 300); return; }
    enhance();
    if (window.MutationObserver) new MutationObserver(schedule).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    setTimeout(enhance, 800);
    setInterval(schedule, 1500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
