/* 家庭防虫与灭鼠合集页增强（仅 mkzkx3rxwr 引用） */
(function () {
  "use strict";
  if (window.__XN_PEST__) return;
  window.__XN_PEST__ = true;

  function txt(el) { return (el.textContent || "").trim(); }
  function visible(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  /* ---------- 占位标题 ---------- */
  var TOOL_NO = { E: "05", F: "06" };
  function fixPlaceholders() {
    var nodes = document.querySelectorAll("#root span, #root p, #root h1, #root h2, #root h3, #root a, #root strong, #root b, #root button");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.children.length) continue;
      var t = txt(el);
      var m = /^工具([EF])(\s*)(.*)$/.exec(t);
      if (m) {
        el.textContent = "工具 " + TOOL_NO[m[1]] + (m[3] ? " " + m[3] : "");
        continue;
      }
      if (t === "E" || t === "F") {
        var nx = el.nextElementSibling;
        if (nx && /^H2$/.test(nx.tagName) && /^工具 0[56]/.test(txt(nx))) el.textContent = TOOL_NO[t];
      }
    }
    var h2s = document.querySelectorAll("#root h2");
    for (var j = 0; j < h2s.length; j++) {
      var kids = h2s[j].childNodes;
      for (var k = 0; k < kids.length; k++) {
        var n = kids[k];
        if (n.nodeType !== 3) continue;
        var nt = (n.nodeValue || "").trim();
        var nm = /^工具([EF])(\s*)(.*)$/.exec(nt);
        if (nm) n.nodeValue = "工具 " + TOOL_NO[nm[1]] + (nm[3] ? " " + nm[3] : "");
      }
    }
  }

  /* ---------- 顶部工具切换当前态 ---------- */
  var KEYS = ["mosquito", "roach", "rat", "termite", "repellent", "dose"];
  function topBtns() {
    var out = [];
    for (var i = 0; i < KEYS.length; i++) {
      var b = document.getElementById("tab-" + KEYS[i]);
      if (b) out.push(b);
    }
    if (out.length === 6) return out;
    return [].slice.call(document.querySelectorAll("#root button")).filter(function (b) {
      var t = txt(b);
      return /^(蚊虫防护|蟑蚁清巢|老鼠封堵|白蚁防治|工具\s?0?[56]|工具[EF])/.test(t);
    }).slice(0, 6);
  }
  function markSwitcher() {
    var tops = topBtns();
    if (!tops.length) return;
    tops.forEach(function (b) {
      var on = b.getAttribute("aria-selected") === "true";
      b.classList.add("xn-pest-tab");
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  /* ---------- 关键数字 ---------- */
  function markNumbers() {
    var nodes = document.querySelectorAll("#root span, #root strong, #root b, #root p");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.children.length) continue;
      var t = txt(el);
      el.classList.remove("xn-pest-pct", "xn-pest-hours");
      if (/^\d+(\.\d+)?%[–-]\d+(\.\d+)?%$/.test(t)) el.classList.add("xn-pest-pct");
      else if (/^有效约 \d+[–-]\d+ 小时$/.test(t)) el.classList.add("xn-pest-hours");
    }
  }

  /* ---------- 回到工具切换 ---------- */
  function addBackTop() {
    if (document.getElementById("xn-pest-top")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "xn-pest-top";
    b.setAttribute("aria-label", "回到顶部切换工具");
    b.textContent = "↑ 切换工具";
    b.onclick = function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    document.body.appendChild(b);
    function sync() {
      b.classList.toggle("is-show", window.scrollY > 600);
    }
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  /* ---------- 底部六工具切换条 ---------- */
  var NAMES = ["蚊虫防护", "蟑蚁清巢", "老鼠封堵", "白蚁防治", "驱蚊剂", "驱虫剂"];
  function stripCardPrefix() {
    [].slice.call(document.querySelectorAll("#root button, #root h2")).forEach(function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var n;
      while ((n = w.nextNode())) {
        if (n.nodeValue && /^\s*工具\s?0?\d+\s*/.test(n.nodeValue)) {
          n.nodeValue = n.nodeValue.replace(/^\s*工具\s?0?\d+\s*/, "");
        }
      }
    });
  }
  function bindBar() {
    var tops = topBtns();
    if (tops.length < 6) return;
    if (!location.hash) {
      try { history.replaceState(null, "", "#/mosquito"); } catch (e) {}
    }
    var bar = document.getElementById("xn-pest-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "xn-pest-bar";
      bar.className = "xn-pest-bar";
      document.body.appendChild(bar);
      NAMES.forEach(function (n, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = ("0" + (i + 1)).slice(-2) + " " + n;
        b.addEventListener("click", function () {
          var cur = topBtns();
          if (cur[i]) cur[i].click();
          setTimeout(syncBar, 180);
        });
        bar.appendChild(b);
      });
    }
    syncBar();
  }
  function syncBar() {
    var tops = topBtns();
    if (!tops.length) return;
    var on = 0;
    tops.forEach(function (b, i) { if (b.getAttribute("aria-pressed") === "true") on = i; });
    var bar = document.getElementById("xn-pest-bar");
    if (bar) [].slice.call(bar.children).forEach(function (b, i) { b.classList.toggle("on", i === on); });
    var h = "#/" + (KEYS[on] || "mosquito");
    if (location.hash !== h) {
      try { history.replaceState(null, "", h); } catch (e) {}
    }
  }

  function updateAll() {
    if (!document.getElementById("root")) return;
    fixPlaceholders();
    markSwitcher();
    markNumbers();
    stripCardPrefix();
    addBackTop();
    bindBar();
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; try { updateAll(); } catch (e) {} }, 200);
  }

  function boot() {
    var root = document.getElementById("root");
    if (!root) { setTimeout(boot, 300); return; }
    updateAll();
    new MutationObserver(schedule).observe(root, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class"]
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
