/* R1124 西装衬衫尺码换算合集 — 人用友好增强（幂等，不碰 React 状态） */
(function () {
  "use strict";
  if (window.__xnFit) return;
  window.__xnFit = true;

  var TXT = function (el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); };
  var VIS = function (el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  var UNITS = /^(cm|mm|kg|m|码|号|寸|英寸|%|元)$/;

  function stripToolPrefix(el) {
    [].slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        node.textContent = node.textContent
          .replace(/^\s*工具[A-Z]\s*·\s*/, "")
          .replace(/^\s*工具[A-Z]\s+/, "")
          .replace(/^\s*[①-⑩]\s*/, "");
      }
    });
  }

  function tabs() {
    var anchors = [].slice.call(document.querySelectorAll("#root a")).filter(function (a) {
      var p = a.parentElement;
      return p && p.className && p.className.indexOf("flex-wrap") >= 0 && p.querySelectorAll("a").length >= 4 && TXT(a).length >= 2 && TXT(a).length <= 20;
    });
    if (!anchors.length) return;
    var box = anchors[0].parentElement;
    if (box.getAttribute("data-xn-fit-tabs") !== "1") {
      box.setAttribute("data-xn-fit-tabs", "1");
      box.setAttribute("role", "tablist");
      box.setAttribute("aria-label", "正装尺码工具");
    }
    anchors.forEach(function (a) {
      stripToolPrefix(a);
      if (/^工具[A-Z]/.test(TXT(a))) a.textContent = TXT(a).replace(/^工具[A-Z]\s*[·・\-]?\s*/, "");
      var active = a.getAttribute("aria-current") === "page" || (a.className || "").indexOf("bg-slate-900") >= 0;
      a.classList.add("xn-fit-tab");
      a.setAttribute("role", "tab");
      a.setAttribute("aria-selected", active ? "true" : "false");
      if (active) a.setAttribute("aria-current", "page");
      var label = TXT(a);
      if (a.getAttribute("aria-label") !== label) a.setAttribute("aria-label", label);
    });
  }

  function options() {
    var byParent = {};
    [].slice.call(document.querySelectorAll("#root button[aria-pressed]")).forEach(function (b) {
      if (!VIS(b)) return;
      var r = b.getBoundingClientRect();
      if (r.height > 60 || r.width > 320) return;
      b.classList.add("xn-fit-opt");
      if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", TXT(b));
      var p = b.parentElement;
      (byParent[p.className || ""] = byParent[p.className || ""] || { p: p, n: 0 }).n++;
    });
    Object.keys(byParent).forEach(function (k) {
      var g = byParent[k];
      if (g.n < 2) return;
      if (g.p.getAttribute("data-xn-fit-group") === "1") return;
      g.p.setAttribute("data-xn-fit-group", "1");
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
        if (!s || s.length < 2 || s.length > 10) continue;
        if (UNITS.test(s)) continue;
        if (/^\d/.test(s)) continue;
        if (/^(范围|版型|参考)/.test(s)) continue;
        out.push(s);
      }
      n = n.parentElement;
    }
    if (!out.length) return "";
    out.sort(function (a, b) { return a.length - b.length; });
    return out[0];
  }

  function inputs() {
    [].slice.call(document.querySelectorAll("#root input:not([type=checkbox]):not([type=radio]):not([type=range])")).forEach(function (el) {
      if (!VIS(el)) return;
      var cur = el.getAttribute("aria-label") || "";
      var l = labelFor(el);
      if (l) el.setAttribute("aria-label", l + (UNITS.test(cur) ? "（" + cur + "）" : ""));
    });
  }

  function copies() {
    [].slice.call(document.querySelectorAll("#root button")).forEach(function (b) {
      var s = TXT(b);
      if (!/^一键复制|^复制/.test(s)) return;
      b.classList.add("xn-fit-copy");
      var label = "复制换算结果，复制到剪贴板";
      if (b.getAttribute("aria-label") !== label) b.setAttribute("aria-label", label);
      if (!b.getAttribute("title")) b.setAttribute("title", label);
    });
  }

  function headings() {
    [].slice.call(document.querySelectorAll("#root h1, #root h2, #root h3")).forEach(stripToolPrefix);
    [].slice.call(document.querySelectorAll("#root span, #root div")).forEach(function (el) {
      if (el.children.length) return;
      if (/^工具[A-Z]$/.test(TXT(el)) && el.getBoundingClientRect().width <= 60) el.style.display = "none";
    });
  }

  /* ---------- 范围文案去掉重复单位（输入框右侧已有单位） ---------- */
  function rangeLabels() {
    [].slice.call(document.querySelectorAll('#root span[class*="text-slate-400"]')).forEach(function (el) {
      if (el.children.length) return;
      var t = TXT(el);
      if (!/^范围\s/.test(t)) return;
      var next = t.replace(/\s(cm|kg|mm)$/, "");
      if (next !== t) el.textContent = next;
    });
  }

  /* ---------- 常用值胶囊 ---------- */
  var CHIP_RULES = [
    { re: /^身高/, unit: "cm", vals: [165, 175, 185] },
    { re: /^胸围/, unit: "cm", vals: [88, 96, 104] },
    { re: /^腰围/, unit: "cm", vals: [74, 82, 90] },
    { re: /^颈围/, unit: "cm", vals: [37, 39, 41] },
    { re: /^体重/, unit: "kg", vals: [60, 70, 80] },
    { re: /^脚长/, unit: "mm", vals: [240, 255, 270] }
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

  function chips() {
    [].slice.call(document.querySelectorAll("#root input")).forEach(function (el) {
      if (!VIS(el) || el.__xnFitChips) return;
      var label = el.getAttribute("aria-label") || "";
      var rule = null;
      for (var i = 0; i < CHIP_RULES.length; i++) if (CHIP_RULES[i].re.test(label)) { rule = CHIP_RULES[i]; break; }
      if (!rule) return;
      var host = el.closest("div.flex") || el.parentElement;
      var field = host && host.parentElement;
      if (!field) return;
      var wrap = document.createElement("div");
      wrap.className = "xn-fit-chips";
      rule.vals.forEach(function (v) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = v + rule.unit;
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () { setVal(el, v); setTimeout(function () { syncChips(el, wrap, rule); }, 40); });
        wrap.appendChild(b);
      });
      field.appendChild(wrap);
      el.__xnFitChips = true;
      el.addEventListener("input", function () { syncChips(el, wrap, rule); });
      syncChips(el, wrap, rule);
    });
  }

  /* ---------- 文案纠偏 ---------- */
  function copyText() {
    var walker = document.createTreeWalker(document.getElementById("root"), NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      var v = node.nodeValue || "";
      if (v.indexOf("尺寸/重量/水量等参数") >= 0) {
        node.nodeValue = v.replace("尺寸/重量/水量等参数", "身高 / 胸围 / 脚长等尺寸");
      }
    }
  }

  function run() {
    if (!location.hash) {
      try { history.replaceState(null, "", "#/suit"); } catch (e) { location.hash = "#/suit"; }
    }
    tabs();
    options();
    inputs();
    copies();
    headings();
    rangeLabels();
    chips();
    copyText();
  }

  var timer = null;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; run(); }, 90);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule);
  else schedule();
  window.addEventListener("load", schedule);
  window.addEventListener("hashchange", schedule);
  var mo = new MutationObserver(schedule);
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "aria-current"] });
  setTimeout(run, 700);
  setTimeout(run, 1500);
})();
