/* 居家安全自查合集页增强（仅 2q8fbuqqxb 引用）
 * - 隐藏导航路由提示
 * - 每个分组加「全选本组 / 清空本组」
 */
(function () {
  "use strict";
  if (window.__XN_HOME__) return;
  window.__XN_HOME__ = true;

  function txt(el) { return (el.textContent || "").trim(); }

  function hideRouteHints() {
    [].slice.call(document.querySelectorAll('#root nav a span')).forEach(function (s) {
      if (/^#\/[\w-]+$/.test(txt(s))) s.remove();
    });
  }

  function sectionOf(countEl) {
    var n = countEl;
    for (var i = 0; i < 6 && n; i++, n = n.parentElement) {
      var boxes = n.querySelectorAll('#root button[role="checkbox"], button[role="checkbox"]');
      if (boxes.length >= 2 && /^\d+\/\d+$/.test(txt(countEl))) return { root: n, boxes: boxes };
    }
    return null;
  }

  function state(boxes) {
    var done = 0;
    for (var i = 0; i < boxes.length; i++) if (boxes[i].getAttribute("aria-checked") === "true") done++;
    return { done: done, total: boxes.length };
  }

  function ensureToggle(countEl) {
    var info = sectionOf(countEl);
    if (!info || !info.root) return;
    if (info.root.querySelector(".xn-group-btn")) return;
    var host = countEl.parentElement;
    if (!host) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "xn-group-btn";
    btn.onclick = function () {
      var st = state(info.boxes);
      var selectAll = st.done < st.total;
      [].slice.call(info.boxes).forEach(function (b, i) {
        var on = b.getAttribute("aria-checked") === "true";
        if (selectAll ? !on : on) setTimeout(function () { b.click(); }, i * 30);
      });
      setTimeout(updateAll, info.boxes.length * 30 + 120);
    };
    host.appendChild(btn);
    btn.__countEl = countEl;
  }

  function syncToggles() {
    [].slice.call(document.querySelectorAll("#root .xn-group-btn")).forEach(function (btn) {
      var info = sectionOf(btn.__countEl);
      if (!info) return;
      var st = state(info.boxes);
      var label = st.done < st.total ? "全选本组" : "清空本组";
      if (txt(btn) !== label) btn.textContent = label;
      btn.title = label + "（" + st.done + "/" + st.total + "）";
    });
  }

  /* ---------- 勾选持久化（刷新不丢自查进度） ---------- */
  var STORE = "xn-home-checks-v1";
  function keyOf(b) { return (b.textContent || "").trim().replace(/\s+/g, " ").slice(0, 90); }
  function readStore() { try { return JSON.parse(localStorage.getItem(STORE) || "{}"); } catch (e) { return {}; } }
  function writeStore(m) { try { localStorage.setItem(STORE, JSON.stringify(m)); } catch (e) {} }
  function saveState() {
    var m = readStore();
    [].slice.call(document.querySelectorAll('#root button[role="checkbox"]')).forEach(function (b) {
      var k = keyOf(b);
      if (b.getAttribute("aria-checked") === "true") m[k] = 1;
      else delete m[k];
    });
    writeStore(m);
  }
  var restored = {};
  function restoreState() {
    if (window.__xnClearing) return;
    var m = readStore();
    [].slice.call(document.querySelectorAll('#root button[role="checkbox"]')).forEach(function (b) {
      var k = keyOf(b);
      if (!m[k] || b.getAttribute("aria-checked") === "true" || restored[k]) return;
      restored[k] = 1;
      b.click();
    });
  }
  function bindSave() {
    [].slice.call(document.querySelectorAll('#root button[role="checkbox"]')).forEach(function (b) {
      if (b.__xnSave) return;
      b.__xnSave = true;
      b.addEventListener("click", function () { setTimeout(saveState, 90); });
      b.classList.add("xn-check");
    });
    [].slice.call(document.querySelectorAll("#root button")).forEach(function (b) {
      if (b.__xnClear || txt(b) !== "清空") return;
      b.__xnClear = true;
      b.addEventListener("click", function () {
        window.__xnClearing = true;
        setTimeout(saveState, 320);
        setTimeout(function () { window.__xnClearing = false; }, 900);
      });
    });
  }

  /* ---------- 总进度条 ---------- */
  function progressBar() {
    var el = [].slice.call(document.querySelectorAll("#root div, #root span")).find(function (x) {
      var t = txt(x);
      return /^\d+\s*\/\s*\d+\s*项/.test(t) && t.length < 30;
    });
    if (!el) return;
    var m = txt(el).match(/(\d+)\s*\/\s*(\d+)/);
    if (!m) return;
    var done = +m[1], total = +m[2];
    var pct = total ? Math.round((done / total) * 100) : 0;
    var host = el.parentElement;
    if (!host) return;
    var bar = host.querySelector(".xn-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "xn-progress";
      bar.innerHTML = '<i></i>';
      host.appendChild(bar);
    }
    var fill = bar.querySelector("i");
    if (fill) fill.style.width = pct + "%";
    bar.setAttribute("aria-label", "已完成 " + done + " / " + total + " 项（" + pct + "%）");
  }

  /* ---------- 分组计数强调 ---------- */
  function groupCounts() {
    [].slice.call(document.querySelectorAll("#root div, #root span")).forEach(function (el) {
      if (el.children.length) return;
      if (!/^\d+\/\d+$/.test(txt(el))) return;
      el.classList.add("xn-count");
      var m = txt(el).match(/^(\d+)\/(\d+)$/);
      el.classList.toggle("is-done", !!m && m[1] === m[2] && m[2] !== "0");
    });
  }

  function updateAll() {
    if (!document.getElementById("root")) return;
    if (!location.hash) {
      try { history.replaceState(null, "", "#/fire"); } catch (e) { location.hash = "#/fire"; }
    }
    hideRouteHints();
    [].slice.call(document.querySelectorAll("#root span, #root div")).forEach(function (el) {
      if (el.children.length) return;
      if (/^\d+\/\d+$/.test(txt(el))) ensureToggle(el);
    });
    syncToggles();
    bindSave();
    restoreState();
    progressBar();
    groupCounts();
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; try { updateAll(); } catch (e) {} }, 240);
  }

  function boot() {
    var root = document.getElementById("root");
    if (!root) { setTimeout(boot, 300); return; }
    updateAll();
    new MutationObserver(schedule).observe(root, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "aria-checked"]
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
