/* R1123 键鼠手感与灵敏度配置合集 — 人用友好增强（幂等，不碰 React 状态） */
(function () {
  "use strict";
  if (window.__xnKbm) return;
  window.__xnKbm = true;

  var TXT = function (el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); };
  var VIS = function (el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  var UNITS = /^(cm|mm|ms|Hz|hz|dpi|DPI|个|层|人|元|%|°|℃)$/;

  function tabs() {
    var btns = [].slice.call(document.querySelectorAll("#root button")).filter(function (b) {
      var p = b.parentElement;
      return (
        p &&
        p.className &&
        p.className.indexOf("grid-cols-3") >= 0 &&
        p.querySelectorAll("button").length >= 3 &&
        TXT(b).length >= 2 &&
        TXT(b).length <= 10
      );
    });
    if (!btns.length) return;
    var box = btns[0].parentElement;
    if (box.getAttribute("data-xn-kbm-tabs") !== "1") {
      box.setAttribute("data-xn-kbm-tabs", "1");
      box.setAttribute("role", "tablist");
      box.setAttribute("aria-label", "键鼠工具");
    }
    btns.forEach(function (b) {
      var active = (b.className || "").indexOf("from-cyan-500") >= 0;
      b.classList.add("xn-kbm-tab");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", active ? "true" : "false");
      if (active) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
      if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", TXT(b));
    });
  }

  function options() {
    var byParent = {};
    [].slice.call(document.querySelectorAll("#root button")).forEach(function (b) {
      if (!VIS(b)) return;
      if (b.classList.contains("xn-kbm-tab")) return;
      var s = TXT(b);
      if (!s || s.length > 12 || /^开始计算/.test(s)) return;
      var r = b.getBoundingClientRect();
      if (r.height < 40 || r.height > 60 || r.width < 40) return;
      var c = b.className || "";
      if (c.indexOf("bg-slate-900") < 0 && c.indexOf("bg-emerald-400") < 0) return;
      var on = c.indexOf("text-emerald-300") >= 0 || c.indexOf("bg-emerald-400") >= 0;
      b.classList.add("xn-kbm-opt");
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", s);
      var p = b.parentElement;
      (byParent[p.className || ""] = byParent[p.className || ""] || { p: p, n: 0 }).n++;
    });
    Object.keys(byParent).forEach(function (k) {
      var g = byParent[k];
      if (g.n < 2) return;
      if (g.p.getAttribute("data-xn-kbm-group") === "1") return;
      g.p.setAttribute("data-xn-kbm-group", "1");
      g.p.setAttribute("role", "group");
      g.p.setAttribute("aria-label", "选项");
    });
  }

  function labelFor(el) {
    var out = [];
    var n = el.parentElement;
    for (var i = 0; i < 3 && n; i++) {
      var kids = [].slice.call(n.querySelectorAll("div,label,span"));
      for (var k = 0; k < kids.length; k++) {
        var x = kids[k];
        if (x === el || x.contains(el)) continue;
        if (x.children.length) continue;
        var s = TXT(x);
        if (!s || s.length < 2 || s.length > 12) continue;
        if (UNITS.test(s)) continue;
        if (/^\d/.test(s)) continue;
        if (/^范围/.test(s)) continue;
        out.push(s);
      }
      n = n.parentElement;
    }
    if (!out.length) return "";
    out.sort(function (a, b) { return a.length - b.length; });
    return out[0];
  }

  var PH_LABEL = {
    "100–26000": "鼠标 DPI",
    "0.01–100": "游戏内灵敏度",
    "10–120": "鼠标垫宽度（cm）",
    "60–540": "显示器刷新率（Hz）",
    "0–500": "网络延迟（ms）",
    "13–23": "手长（cm）",
    "1–30": "宏数量（个）",
    "1–8": "按键层数（层）"
  };

  function inputs() {
    [].slice.call(document.querySelectorAll("#root input:not([type=checkbox]):not([type=radio]):not([type=range])")).forEach(function (el) {
      if (!VIS(el)) return;
      var own = PH_LABEL[(el.placeholder || "").trim()];
      if (own) {
        el.setAttribute("aria-label", own);
        return;
      }
      var cur = el.getAttribute("aria-label") || "";
      if (cur && !UNITS.test(cur)) return;
      var l = labelFor(el);
      if (l) el.setAttribute("aria-label", l);
    });
  }

  function headings() {
    [].slice.call(document.querySelectorAll("#root h1, #root h2, #root h3")).forEach(function (h) {
      [].slice.call(h.childNodes).forEach(function (node) {
        if (node.nodeType !== 3) return;
        node.textContent = node.textContent
          .replace(/^\s*工具[A-Z]\s+/, "")
          .replace(/^\s*[①-⑩]\s*/, "");
      });
    });
  }

  /* ---------- 常用值胶囊 ---------- */
  var CHIP_RULES = [
    { re: /^鼠标 DPI/, vals: [400, 800, 1600, 3200], unit: "" },
    { re: /^游戏内灵敏度/, vals: [0.5, 1, 1.5, 2], unit: "" },
    { re: /^鼠标垫宽度/, vals: [30, 45, 60], unit: "cm" },
    { re: /^显示器刷新率/, vals: [60, 144, 165, 240], unit: "Hz" },
    { re: /^网络延迟/, vals: [10, 30, 60], unit: "ms" },
    { re: /^手长/, vals: [17, 18, 19], unit: "cm" },
    { re: /^宏数量/, vals: [3, 5, 8], unit: "个" },
    { re: /^按键层数/, vals: [1, 2, 3], unit: "层" }
  ];

  function setVal(el, v) {
    var proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
    proto.set.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function syncChips(input, wrap, rule) {
    var cur = parseFloat(input.value);
    [].slice.call(wrap.children).forEach(function (b, i) {
      var on = !isNaN(cur) && cur === rule.vals[i];
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function presets() {
    [].slice.call(document.querySelectorAll("#root input")).forEach(function (el) {
      if (!VIS(el) || el.__xnKbmChips) return;
      var label = el.getAttribute("aria-label") || "";
      var rule = null;
      for (var i = 0; i < CHIP_RULES.length; i++) if (CHIP_RULES[i].re.test(label)) { rule = CHIP_RULES[i]; break; }
      if (!rule) return;
      var host = el.closest("label") || (el.parentElement && el.parentElement.parentElement);
      if (!host) return;
      var wrap = document.createElement("div");
      wrap.className = "xn-kbm-chips";
      rule.vals.forEach(function (v) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = v + rule.unit;
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () { setVal(el, v); setTimeout(function () { syncChips(el, wrap, rule); }, 40); });
        wrap.appendChild(b);
      });
      host.appendChild(wrap);
      el.__xnKbmChips = true;
      el.addEventListener("input", function () { syncChips(el, wrap, rule); });
      syncChips(el, wrap, rule);
    });
  }

  /* ---------- 范围文案去重（输入框右侧已有单位） ---------- */
  function rangeLabels() {
    [].slice.call(document.querySelectorAll("#root span")).forEach(function (el) {
      if (el.children.length) return;
      var t = TXT(el);
      if (!/^范围\s/.test(t)) return;
      var next = t.replace(/\s?(cm|mm|ms|Hz|hz|个|层)$/, "");
      if (next !== t) el.textContent = next;
    });
  }

  /* ---------- 即改即算：输入或选项变化后自动点「开始计算」 ---------- */
  var calcTimer = null;
  function clickCompute() {
    var btn = [].slice.call(document.querySelectorAll("#root button")).find(function (b) {
      return VIS(b) && /^开始计算/.test(TXT(b));
    });
    if (btn) btn.click();
  }
  function scheduleCalc() {
    if (calcTimer) clearTimeout(calcTimer);
    calcTimer = setTimeout(clickCompute, 320);
  }
  function autoCalc() {
    [].slice.call(document.querySelectorAll("#root input")).forEach(function (el) {
      if (!VIS(el) || el.__xnKbmCalc) return;
      el.__xnKbmCalc = true;
      el.addEventListener("input", scheduleCalc);
      el.addEventListener("change", scheduleCalc);
    });
    [].slice.call(document.querySelectorAll("#root button[role='radio']")).forEach(function (b) {
      if (b.__xnKbmCalc) return;
      b.__xnKbmCalc = true;
      b.addEventListener("click", scheduleCalc);
    });
    [].slice.call(document.querySelectorAll("#root button")).forEach(function (b) {
      if (!VIS(b) || b.__xnKbmTabCalc) return;
      if (!/^(DPI 灵敏度|回报率延迟|键位布局|宏键冲突|eDPI 换算)$/.test(TXT(b))) return;
      b.__xnKbmTabCalc = true;
      b.addEventListener("click", function () { setTimeout(clickCompute, 650); });
    });
  }

  /* ---------- 默认选项：打开标签即有一组可用组合，直接出结果 ---------- */
  var PREFS = {
    "回报率": "1000Hz",
    "键盘配列": "87 键",
    "使用场景": "游戏",
    "是否使用组合键": "否",
    "是否开启 ADS 倍率": "否"
  };
  function defaultSelections() {
    [].slice.call(document.querySelectorAll("#root [role='group']")).forEach(function (g) {
      if (!VIS(g)) return;
      if (g.querySelector('button[aria-checked="true"]')) return;
      var legend = g.parentElement && g.parentElement.querySelector("legend");
      var name = legend ? TXT(legend) : "";
      var pref = null;
      Object.keys(PREFS).forEach(function (k) { if (name.indexOf(k) >= 0) pref = PREFS[k]; });
      if (!pref) return;
      var b = [].slice.call(g.querySelectorAll("button")).find(function (x) { return TXT(x) === pref; });
      if (b) {
        b.click();
        scheduleCalc();
      }
    });
  }

  function run() {
    if (!location.hash) {
      try { history.replaceState(null, "", "#/dpi"); } catch (e) { location.hash = "#/dpi"; }
    }
    tabs();
    options();
    inputs();
    headings();
    presets();
    rangeLabels();
    autoCalc();
    defaultSelections();
    if (!window.__xnKbmFirstCalc) {
      window.__xnKbmFirstCalc = true;
      setTimeout(clickCompute, 900);
    }
  }

  var timer = null;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; run(); }, 90);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule);
  else schedule();
  window.addEventListener("load", schedule);
  var mo = new MutationObserver(schedule);
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  setTimeout(run, 700);
  setTimeout(run, 1500);
})();
