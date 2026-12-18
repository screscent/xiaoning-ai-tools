/* 小凝 AI 工具集 · 工具表单运行时（schema 驱动，渐进增强） */
(function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c];
    });
  }
  function escAttr(s) {
    return esc(s).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function compose(tpl, values, exact) {
    var out = String(tpl || "").replace(/\{(\w+)(?::(\d+))?\}/g, function (_, k, pad) {
      var v = values[k] == null ? "" : String(values[k]);
      if (pad && /^\d+$/.test(v)) v = v.length < Number(pad) ? ("0".repeat(Number(pad) - v.length) + v) : v;
      return v;
    });
    if (exact) return out;
    return out.replace(/,\s*$/, "").replace(/[ \t]+/g, " ").trim();
  }
  function isBad(text) {
    return /^(格式[:：]|未收录|\(参数无效\)|参数无效|失败[:：]|请输入)/.test(String(text || "").trim());
  }
  function defaultValue(f) {
    if (f && f.default === "today") {
      var d = new Date();
      return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    }
    return f && f.default != null ? f.default : "";
  }

  function init(cfg) {
    if (!cfg || !cfg.fields || !cfg.fields.length) return;
    var ws = cfg.workspace || {};
    var wsLiveWhen = ws.liveWhen ? new RegExp(ws.liveWhen) : null;
    var liveTimer = null;
    var submitSeq = 0, latestSubmit = 0;
    var root = $("toolFormFields");
    var run = $("formRun"), reset = $("formReset"), copy = $("formCopy");
    var msg = $("formMsg"), card = $("resultCard"), state = $("resultState"), preview = $("composePreview");
    if (!root || !run || !card) return;
    if (cfg.key === "clean" && cfg.copyLabel && copy) copy.textContent = cfg.copyLabel;
    if (cfg.viz === "swatches" && preview && preview.parentNode) {
      var vizBox = document.createElement("div");
      vizBox.className = "cf-swatches";
      vizBox.id = "vizSwatches";
      preview.parentNode.insertBefore(vizBox, preview.nextSibling);
    }
    if (cfg.viz === "meter" && preview && preview.parentNode) {
      var mBox = document.createElement("div");
      mBox.className = "cf-meter-box";
      mBox.id = "vizMeter";
      mBox.innerHTML = '<div class="cf-meter"><span class="cf-meter-fill"></span></div><span class="cf-meter-label"></span>';
      preview.parentNode.insertBefore(mBox, preview.nextSibling);
    }
    var gen = window.TOOLSET_GEN || {};
    var inputs = {};
    var syncers = {};
    function syncAll() {
      Object.keys(syncers).forEach(function (k) { syncers[k](); });
    }

    function clearFieldError() {
      Object.keys(inputs).forEach(function (k) {
        var el = inputs[k];
        if (!el || !el.getAttribute) return;
        el.removeAttribute("aria-invalid");
        el.removeAttribute("aria-describedby");
        el.classList.remove("is-invalid");
      });
    }
    function setFieldError(field) {
      clearFieldError();
      var el = field && inputs[field];
      if (!el) return;
      el.setAttribute("aria-invalid", "true");
      el.setAttribute("aria-describedby", "formError");
      el.classList.add("is-invalid");
    }
    function syncPresetSelection() {
      if (!ws.presetToggle || !presets || !cfg.presets) return;
      var buttons = presets.querySelectorAll(".preset-chip");
      [].forEach.call(buttons, function (b, i) {
        var p = cfg.presets[i] || {};
        var matched = Object.keys(p.values || {}).every(function (k) {
          return inputs[k] && String(inputs[k].value) === String(p.values[k]);
        });
        b.classList.toggle("active", matched);
        b.setAttribute("aria-pressed", matched ? "true" : "false");
      });
    }

    function values() {
      var o = {};
      cfg.fields.forEach(function (f) {
        var v = inputs[f.id] ? inputs[f.id].value : f.default;
        if (f.scale && v !== "" && isFinite(Number(v))) v = String(Number(v) * Number(f.scale));
        o[f.id] = v;
      });
      return o;
    }
    function swatchesFrom(text) {
      var seen = {}, out = [];
      (String(text).match(/#[0-9a-fA-F]{3,8}\b/g) || []).forEach(function (c) {
        var h = c.slice(1).toLowerCase();
        var key = h.length === 3 ? h.split("").map(function (x) { return x + x; }).join("") : h;
        if (!seen[key] && out.length < 8) { seen[key] = 1; out.push(c); }
      });
      return out;
    }
    function renderSwatches(text) {
      if (cfg.viz !== "swatches") return;
      var box = $("vizSwatches");
      if (!box) return;
      box.innerHTML = swatchesFrom(text).map(function (c) {
        return '<span class="cf-swatch" title="' + c + '" style="background:' + c + '"></span>';
      }).join("");
    }
    function renderMeter(text) {
      if (cfg.viz !== "meter") return;
      var box = $("vizMeter");
      if (!box) return;
      var fill = box.querySelector(".cf-meter-fill");
      var lab = box.querySelector(".cf-meter-label");
      var max = (cfg.meter && cfg.meter.max) || 4;
      var m = String(text).match(/份量\s*([\d.]+)\s*杯/);
      if (m) {
        var v = Number(m[1]);
        var pct = Math.max(0, Math.min(100, (v / max) * 100));
        fill.style.width = pct.toFixed(1) + "%";
        lab.textContent = "份量 " + v + " 杯 / 基准 " + max + " 杯";
        box.classList.add("is-on");
        box.setAttribute("role", "meter");
        box.setAttribute("aria-valuenow", String(v));
        box.setAttribute("aria-valuemin", "0");
        box.setAttribute("aria-valuemax", String(max));
      } else {
        fill.style.width = "0%";
        lab.textContent = "";
        box.classList.remove("is-on");
      }
    }
    function updatePreview() {
      var vals = values();
      var v = cfg.composeMode === "values" ? JSON.stringify(vals) : compose(cfg.compose, vals, cfg.composeMode === "raw");
      if (preview) preview.textContent = v || "…";
      renderSwatches(v);
      renderMeter(v);
      var raw = $("in");
      if (raw && cfg.composeMode !== "values" && !raw.dataset.userEdited) raw.value = v;
      clearFieldError();
      syncPresetSelection();
    }
    function liveComplete() {
      if (ws.liveSubmitIncomplete) return true;
      var ok = true;
      cfg.fields.forEach(function (f) {
        if (f.type !== "text" || f.multiline) return;
        var el = inputs[f.id];
        if (!el) return;
        var v = String(el.value || "").trim();
        if (!v) { ok = false; return; }
        if (wsLiveWhen && !wsLiveWhen.test(v)) ok = false;
      });
      return ok;
    }
    function scheduleLive() {
      if (!ws.live) return;
      clearTimeout(liveTimer);
      liveTimer = setTimeout(function () {
        if (liveComplete()) submit(true);
        else if (ws.emptyOnIncomplete) setEmpty();
      }, 240);
    }
    function renderSliderHex(raw) {
      var text = String(raw);
      var hex = (text.match(/颜色\s*(#[0-9a-fA-F]{3,8})/) || [])[1] || (text.match(/(#[0-9a-fA-F]{3,8})/) || [])[1];
      var hsl = (text.match(/hsl\([^)]*\)/) || [])[0];
      var rgb = (text.match(/rgb\([^)]*\)/) || [])[0];
      if (!hex) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      return '<div class="ws-slider-chip" style="background:' + esc(hex) + '" aria-label="颜色 ' + esc(hex) + '"></div>' +
        '<p class="ws-slider-hex">' + esc(hex) + "</p>" +
        '<p class="ws-slider-formula">' + [hsl, rgb].filter(Boolean).map(esc).join(" ｜ ") + "</p>";
    }
    function renderBitsInline(raw) {
      var text = String(raw);
      var m = text.match(/32\s*位:\s*([01\s]+)/);
      if (!m) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var bits = m[1].replace(/\s+/g, "").slice(-32).padStart(32, "0");
      var count = (text.match(/置位个数:\s*(\d+)/) || [])[1] || "0";
      var un = (text.match(/无符号值:\s*(\d+)/) || [])[1] || "";
      var idx = (text.match(/置位下标:\s*([^\n]+)/) || [])[1] || "";
      var highest = /^\d/.test(idx.trim()) ? idx.trim().split(/[,\s]+/)[0] : "无";
      var groups = [];
      for (var g = 0; g < 8; g++) {
        var cells = "";
        for (var i = 0; i < 4; i++) {
          var bit = bits.charAt(g * 4 + i);
          cells += '<i class="ws-bit' + (bit === "1" ? " on" : "") + '">' + bit + "</i>";
        }
        groups.push('<span class="ws-bits-group">' + cells + "</span>");
      }
      return '<div class="ws-bits" aria-label="无符号值 ' + esc(un) + '">' + groups.join("") + "</div>" +
        '<div class="ws-bits-facts"><span>置位 ' + esc(count) + "</span><span>无符号 " + esc(un) +
        "</span><span>最高位 " + esc(highest) + "</span></div>";
    }
    function renderBitrevMirror(raw) {
      var text = String(raw);
      var om = text.match(/原值\s*(-?\d+)（([01]+)）/);
      var rm = text.match(/反转\s*(-?\d+)（([01]+)）/);
      var hm = text.match(/十六进制\s*0x([0-9a-fA-F]+)/);
      if (!om || !rm) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var w = rm[2].length;
      var orig = om[2].slice(-w);
      var rev = rm[2];
      function cells(bits) {
        var groups = [];
        for (var g = 0; g < Math.ceil(bits.length / 4); g++) {
          var seg = bits.slice(g * 4, g * 4 + 4), cs = "";
          for (var i = 0; i < seg.length; i++) {
            cs += '<i class="ws-bit' + (seg.charAt(i) === "1" ? " on" : "") + '">' + seg.charAt(i) + "</i>";
          }
          groups.push('<span class="ws-mirror-group">' + cs + "</span>");
        }
        return groups.join("");
      }
      return '<div class="ws-mirror" role="img" aria-label="原值 ' + esc(om[1]) + ' 逐位反转为 ' + esc(rm[1]) + '">' +
        '<div class="ws-mirror-row"><span class="ws-mirror-label">原值</span><div class="ws-mirror-bits">' + cells(orig) + "</div></div>" +
        '<div class="ws-mirror-axis"><span>⇅ 逐位反转</span></div>' +
        '<div class="ws-mirror-row"><span class="ws-mirror-label">反转</span><div class="ws-mirror-bits">' + cells(rev) + "</div></div>" +
        "</div>" +
        '<div class="ws-mirror-facts"><span>原值 ' + esc(om[1]) + "</span><span>反转 " + esc(rm[1]) + "</span>" +
        (hm ? "<span>0x" + esc(hm[1].toLowerCase()) + "</span>" : "") +
        "<span>位宽 " + w + "</span></div>";
    }
    function renderArcRegister(raw) {
      var text = String(raw);
      var m = text.match(/^CRC-16\/ARC\s*([0-9A-Fa-f]{4})\s*\n十进制\s*(\d+)/);
      if (!m) {
        var lsArc = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsArc[0] || raw) + "</p>" +
          (lsArc.length > 1 ? '<p class="result-details">' + esc(lsArc.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toUpperCase(), decimal = m[2];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "CRC-16/ARC " + hex + "，十进制 " + decimal + "，输入 " + bytes +
        " 字节，init 0000，反射多项式 A001；与 MODBUS 的初值不同";
      return '<div class="ws-arc" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-arc-head"><span>CRC-16/ARC</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-arc-main"><code>' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-arc-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>初值 init</small><b>0x0000</b></span>' +
        '<span><small>反射多项式</small><b>0xA001</b></span>' +
        '<span><small>输入反射</small><b>refin/refout</b></span></div>' +
        '<p class="ws-arc-note">与 CRC16/MODBUS 使用相同多项式，但 ARC 初值为 0000、MODBUS 为 FFFF，所以同一文本结果不同；空格与换行按原文计入。</p></div>';
    }
    function renderCcittParams(raw) {
      var text = String(raw);
      var m = text.match(/^CRC16\/CCITT-FALSE\s*([0-9A-Fa-f]{4})\s*\n十进制\s*(\d+)/);
      if (!m) {
        var lsCc = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsCc[0] || raw) + "</p>" +
          (lsCc.length > 1 ? '<p class="result-details">' + esc(lsCc.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toUpperCase(), decimal = m[2];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "CRC-16/CCITT-FALSE " + hex + "，十进制 " + decimal + "，输入 " + bytes +
        " 字节，init FFFF，多项式 1021，无反射；标准样本 123456789 得 29B1";
      return '<div class="ws-ccitt" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-ccitt-head"><span>CRC-16/CCITT-FALSE</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-ccitt-main"><code>' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-ccitt-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>初值 init</small><b>0xFFFF</b></span>' +
        '<span><small>多项式 poly</small><b>0x1021</b></span>' +
        '<span><small>输入反射</small><b>无（MSB-first）</b></span></div>' +
        '<p class="ws-ccitt-note">与 CRC-16/XMODEM 同为多项式 1021，但 CCITT-FALSE 初值为 FFFF（XMODEM 为 0000）；与 MODBUS/ARC 的反射多项式 A001 也不同。空格与换行按原文计入。</p></div>';
    }
    function renderXmodemInit0(raw) {
      var text = String(raw);
      var m = text.match(/^CRC-16\/XMODEM\s*([0-9A-Fa-f]{4})\s*\n十进制\s*(\d+)/);
      if (!m) {
        var lsXm = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsXm[0] || raw) + "</p>" +
          (lsXm.length > 1 ? '<p class="result-details">' + esc(lsXm.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toUpperCase(), decimal = m[2];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "CRC-16/XMODEM " + hex + "，十进制 " + decimal + "，输入 " + bytes +
        " 字节，init 0000，多项式 1021，无反射；标准样本 123456789 得 31C3";
      return '<div class="ws-xmodem" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-xmodem-head"><span>CRC-16/XMODEM</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-xmodem-main"><code>' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-xmodem-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>初值 init</small><b>0x0000</b></span>' +
        '<span><small>多项式 poly</small><b>0x1021</b></span>' +
        '<span><small>输入反射</small><b>无（MSB-first）</b></span></div>' +
        '<p class="ws-xmodem-note">与 CRC-16/CCITT-FALSE 同为多项式 1021，但 XMODEM 初值为 0000（CCITT-FALSE 为 FFFF）；与 MODBUS/ARC 的反射多项式 A001 也不同。空格与换行按原文计入。</p></div>';
    }
    function renderDjb2Badge(raw) {
      var text = String(raw);
      var m = text.match(/^DJB2\s+([0-9a-fA-F]{8})\s*\n十进制\s*(\d+)/);
      if (!m) {
        var lsDj = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsDj[0] || raw) + "</p>" +
          (lsDj.length > 1 ? '<p class="result-details">' + esc(lsDj.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toLowerCase(), decimal = m[2];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "DJB2 " + hex + "，十进制 " + decimal + "，输入 " + bytes +
        " 字节，32 位散列，初值 5381，非加密哈希";
      return '<div class="ws-djb2" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-djb2-head"><span>DJB2 · 32 位字符串哈希</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-djb2-main"><code>' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-djb2-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>位宽</small><b>32</b></span>' +
        '<span><small>初始值</small><b>5381</b></span>' +
        '<span><small>每字节运算</small><b>h×33+b</b></span></div>' +
        '<p class="ws-djb2-note">DJB2 从 5381 开始逐字节乘 33 加字节值并取 32 位，没有多项式与反射；它只是非加密散列，不能当密码摘要使用。空格与换行按原文计入，空文本结果为初值 5381。</p></div>';
    }
    function renderSdbmBadge(raw) {
      var text = String(raw);
      var m = text.match(/^SDBM\s+([0-9a-fA-F]{8})\s*\n十进制\s*(\d+)/);
      if (!m) {
        var lsSd = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsSd[0] || raw) + "</p>" +
          (lsSd.length > 1 ? '<p class="result-details">' + esc(lsSd.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toLowerCase(), decimal = m[2];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "SDBM " + hex + "，十进制 " + decimal + "，输入 " + bytes +
        " 字节，32 位散列，初值 0，非加密哈希";
      return '<div class="ws-sdbm" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-sdbm-head"><span>SDBM · 32 位字符串哈希</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-sdbm-main"><code>' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-sdbm-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>位宽</small><b>32</b></span>' +
        '<span><small>初始值</small><b>0</b></span>' +
        '<span><small>每字节运算</small><b>h×65599+b</b></span></div>' +
        '<p class="ws-sdbm-note">SDBM 从 0 开始逐字节乘 65599 加字节值并取 32 位，没有多项式与反射；与 DJB2（初值 5381、乘 33）不同。它只是非加密散列；空格与换行按原文计入，空文本结果为 0。</p></div>';
    }
    function renderFnvDual(raw) {
      var text = String(raw);
      var m = text.match(/^输入字节\s*(\d+)\s*\nFNV-1a 32:\s*([0-9a-fA-F]{8})\s*\nFNV-1a 64:\s*([0-9a-fA-F]{16})/);
      if (!m) {
        var lsFv = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsFv[0] || raw) + "</p>" +
          (lsFv.length > 1 ? '<p class="result-details">' + esc(lsFv.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var bytes = m[1], h32 = m[2].toLowerCase(), h64 = m[3].toLowerCase();
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var standard = inputText === "123456789";
      var label = "FNV-1a 32 位 " + h32 + "，64 位 " + h64 + "，输入 " + bytes +
        " 字节，初值 811c9dc5 / cbf29ce484222325，非加密哈希";
      return '<div class="ws-fnv" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-fnv-head"><span>FNV-1a · 32/64 位</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<div class="ws-fnv-rows">' +
        '<p class="ws-fnv-row"><small>32 位</small><code>' + h32 + "</code></p>" +
        '<p class="ws-fnv-row is-64"><small>64 位</small><code>' + h64 + "</code></p>" +
        "</div>" +
        '<div class="ws-fnv-facts"><span><small>UTF-8 字节</small><b>' + esc(bytes) + "</b></span>" +
        '<span><small>32 位初值</small><b>811c9dc5</b></span>' +
        '<span><small>64 位初值</small><b>cbf29ce484222325</b></span>' +
        '<span><small>每字节</small><b>异或后乘质数</b></span></div>' +
        '<p class="ws-fnv-note">FNV-1a 每字节先与当前值异或、再乘质数（32 位 01000193、64 位 100000001b3）；两位宽初值不同但步进相同。它只是非加密散列；空格与换行按原文计入，空文本结果即两个初值。</p></div>';
    }
    function renderJavahashSign(raw) {
      var text = String(raw);
      var m = text.match(/^Java hashCode\s*(-?\d+)\s*\n十六进制\s*0x([0-9a-fA-F]+)/);
      if (!m) {
        var lsJv = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsJv[0] || raw) + "</p>" +
          (lsJv.length > 1 ? '<p class="result-details">' + esc(lsJv.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var decimal = m[1], hex = m[2].toLowerCase();
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var units = inputText.length;
      var standard = inputText === "123456789";
      var label = "Java hashCode " + decimal + "，十六进制 0x" + hex + "，输入 " + units +
        " 个 UTF-16 码元，有符号 32 位";
      return '<div class="ws-java" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-java-head"><span>Java hashCode · 有符号 32 位</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-16 原文</em>") + "</div>" +
        '<p class="ws-java-main"><code>' + esc(decimal) + "</code><span>十六进制 <b>0x" + hex + "</b></span></p>" +
        '<div class="ws-java-facts"><span><small>UTF-16 码元</small><b>' + units + "</b></span>" +
        '<span><small>位宽</small><b>32</b></span>' +
        '<span><small>数值范围</small><b>有符号</b></span>' +
        '<span><small>算法</small><b>h×31+c</b></span></div>' +
        '<p class="ws-java-note">Java String.hashCode 按 UTF-16 码元逐位 h×31+c，结果为有符号 32 位，可能为负；空文本为 0。中文通常占 1 个码元、emoji 占 2 个码元。空格与换行按原文计入。</p></div>';
    }
    function renderMurmur3Mix(raw) {
      var text = String(raw);
      var m = text.match(/^MurmurHash3 x86_32\s*([0-9a-fA-F]{8})\s*\n十进制\s*(\d+)/);
      if (!m) {
        var lsMu = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsMu[0] || raw) + "</p>" +
          (lsMu.length > 1 ? '<p class="result-details">' + esc(lsMu.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toLowerCase(), decimal = m[2];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "MurmurHash3 x86_32 " + hex + "，十进制 " + decimal + "，输入 " + bytes +
        " 字节，32 位散列，种子 0，非加密哈希";
      return '<div class="ws-murmur" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-murmur-head"><span>MurmurHash3 · x86_32</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-murmur-main"><code>' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-murmur-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>位宽</small><b>32</b></span>' +
        '<span><small>种子 seed</small><b>0</b></span>' +
        '<span><small>混洗</small><b>每 4 字节</b></span></div>' +
        '<p class="ws-murmur-note">MurmurHash3 x86_32 以 seed 0 起步，按 4 字节块乘常数、旋转、异或后再做尾部混洗与 fmix；它不是加密哈希，适合分桶与快速比对。空格与换行按原文计入，空文本结果为 0。</p></div>';
    }
    function renderXxhash32Block(raw) {
      var text = String(raw);
      var m = text.match(/^xxHash32\s*([0-9a-fA-F]{8})\s*\n十进制\s*(\d+)/);
      if (!m) {
        var lsXx = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsXx[0] || raw) + "</p>" +
          (lsXx.length > 1 ? '<p class="result-details">' + esc(lsXx.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toLowerCase(), decimal = m[2];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "xxHash32 " + hex + "，十进制 " + decimal + "，输入 " + bytes +
        " 字节，32 位散列，种子 0，16 字节分块，非加密哈希";
      return '<div class="ws-xxhash" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-xxhash-head"><span>xxHash32 · 16 字节分块</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-xxhash-main"><code>' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-xxhash-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>位宽</small><b>32</b></span>' +
        '<span><small>种子 seed</small><b>0</b></span>' +
        '<span><small>分块</small><b>16 字节</b></span></div>' +
        '<p class="ws-xxhash-note">xxHash32 以 seed 0 起步；长度 ≥16 时用 v1–v4 四通道累加，尾部按 4 字节/单字节处理，最后 avalanche。它不是加密哈希；空格与换行按原文计入，空文本经 avalanche 后为 02cc5d05。</p></div>';
    }
    function renderGitblobSeal(raw) {
      var text = String(raw);
      var m = text.match(/^Git Blob SHA-1\s*\n([0-9a-fA-F]{40})\s*\n说明：/);
      if (!m) {
        var lsGb = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsGb[0] || raw) + "</p>" +
          (lsGb.length > 1 ? '<p class="result-details">' + esc(lsGb.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toLowerCase();
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "Git blob SHA-1 " + hex + "，输入 " + bytes +
        " 字节，头 blob " + bytes + " 加 NUL，40 位十六进制，与 git hash-object 一致";
      return '<div class="ws-gitblob" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-gitblob-head"><span>Git blob · SHA-1 印章</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-gitblob-main"><code>' + hex + "</code></p>" +
        '<div class="ws-gitblob-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>摘要</small><b>SHA-1 / 160 位</b></span>' +
        '<span><small>blob 头</small><b>blob ' + bytes + ' + NUL</b></span>' +
        '<span><small>对照</small><b>git hash-object</b></span></div>' +
        '<p class="ws-gitblob-note">与 git 一致：先拼 <code>blob &lt;字节数&gt;\\0</code> 再加内容本体，对整体做 SHA-1；因此同一文本在不同长度下摘要不同。空格与换行按原文计入，空内容也有固定摘要（空 blob）。</p></div>';
    }
    function renderMd4Seal(raw) {
      var text = String(raw);
      var m = text.match(/^MD4\s+([0-9a-fA-F]{32})\s*\n长度/);
      if (!m) {
        var lsMd = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsMd[0] || raw) + "</p>" +
          (lsMd.length > 1 ? '<p class="result-details">' + esc(lsMd.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toLowerCase();
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "MD4 " + hex + "，输入 " + bytes + " 字节，128 位摘要，32 位十六进制，已不安全";
      return '<div class="ws-md4" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-md4-head"><span>MD4 · 128 位摘要</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-md4-main"><code>' + hex + "</code></p>" +
        '<div class="ws-md4-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>摘要</small><b>128 位</b></span>' +
        '<span><small>十六进制</small><b>32 位</b></span>' +
        '<span><small>安全性</small><b>已淘汰</b></span></div>' +
        '<p class="ws-md4-note">MD4 输出 128 位摘要，已被证明不安全（可构造碰撞），仅用于兼容旧系统或校验历史数据；不要用于密码或签名。空格与换行按原文计入，空文本为 31d6cfe0…。</p></div>';
    }
    function renderMd5Seal(raw) {
      var text = String(raw);
      var m = text.trim().match(/^([0-9a-fA-F]{32})$/);
      if (!m) return '<pre class="result-code"><code>' + esc(text) + "</code></pre>";
      var hex = m[1].toLowerCase();
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "MD5 " + hex + "，输入 " + bytes + " 字节，128 位摘要，32 位十六进制，已不安全";
      return '<div class="ws-md5" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-md5-head"><span>MD5 · 128 位摘要</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-md5-main"><code>' + hex + "</code></p>" +
        '<div class="ws-md5-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>摘要</small><b>128 位</b></span>' +
        '<span><small>十六进制</small><b>32 位</b></span>' +
        '<span><small>安全性</small><b>已不安全</b></span></div>' +
        '<p class="ws-md5-note">MD5 输出 128 位摘要，已存在实用碰撞攻击，不应再用于签名或口令存储；仅建议校验非对抗性数据完整性。空格与换行按原文计入，空文本为 d41d8cd9…。</p></div>';
    }
    function renderSha1Seal(raw) {
      var text = String(raw);
      var m = text.trim().match(/^([0-9a-fA-F]{40})$/);
      if (!m) return '<pre class="result-code"><code>' + esc(text) + "</code></pre>";
      var hex = m[1].toLowerCase();
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "SHA-1 " + hex + "，输入 " + bytes + " 字节，160 位摘要，40 位十六进制，已不推荐用于安全场景";
      return '<div class="ws-sha1" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-sha1-head"><span>SHA-1 · 160 位摘要</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-sha1-main"><code>' + hex + "</code></p>" +
        '<div class="ws-sha1-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>摘要</small><b>160 位</b></span>' +
        '<span><small>十六进制</small><b>40 位</b></span>' +
        '<span><small>安全性</small><b>已不推荐</b></span></div>' +
        '<p class="ws-sha1-note">SHA-1 输出 160 位摘要，已出现实用碰撞，不建议用于签名、证书或口令存储；可用于旧系统兼容与非对抗性校验。空格与换行按原文计入，空文本为 da39a3ee…。</p></div>';
    }
    function renderSha256Seal(raw) {
      var text = String(raw);
      var m = text.trim().match(/^([0-9a-fA-F]{64})$/);
      if (!m) return '<pre class="result-code"><code>' + esc(text) + "</code></pre>";
      var hex = m[1].toLowerCase();
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "SHA-256 " + hex + "，输入 " + bytes + " 字节，256 位摘要，64 位十六进制";
      return '<div class="ws-sha256" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-sha256-head"><span>SHA-256 · 256 位摘要</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-sha256-main"><code>' + hex + "</code></p>" +
        '<div class="ws-sha256-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>摘要</small><b>256 位</b></span>' +
        '<span><small>十六进制</small><b>64 位</b></span>' +
        '<span><small>状态</small><b>推荐</b></span></div>' +
        '<p class="ws-sha256-note">SHA-256 输出 256 位摘要，目前没有已知实用碰撞，适合校验完整性与一般安全用途；口令存储仍建议使用专用慢哈希。空格与换行按原文计入，空文本为 e3b0c442…。</p></div>';
    }
    function renderSha512Seal(raw) {
      var text = String(raw);
      var m = text.trim().match(/^([0-9a-fA-F]{128})$/);
      if (!m) return '<pre class="result-code"><code>' + esc(text) + "</code></pre>";
      var hex = m[1].toLowerCase();
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "SHA-512 " + hex + "，输入 " + bytes + " 字节，512 位摘要，128 位十六进制";
      return '<div class="ws-sha512" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-sha512-head"><span>SHA-512 · 512 位摘要</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-sha512-main"><code>' + hex + "</code></p>" +
        '<div class="ws-sha512-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>摘要</small><b>512 位</b></span>' +
        '<span><small>十六进制</small><b>128 位</b></span>' +
        '<span><small>状态</small><b>推荐</b></span></div>' +
        '<p class="ws-sha512-note">SHA-512 输出 512 位摘要，属于 SHA-2 家族，目前无已知实用碰撞；适合完整性校验与一般安全用途。空格与换行按原文计入，空文本为 cf83e135…。</p></div>';
    }
    function renderSha384Seal(raw) {
      var text = String(raw);
      var m = text.trim().match(/^([0-9a-fA-F]{96})$/);
      if (!m) return '<pre class="result-code"><code>' + esc(text) + "</code></pre>";
      var hex = m[1].toLowerCase();
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "SHA-384 " + hex + "，输入 " + bytes + " 字节，384 位摘要，96 位十六进制";
      return '<div class="ws-sha384" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-sha384-head"><span>SHA-384 · 384 位摘要</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-sha384-main"><code>' + hex + "</code></p>" +
        '<div class="ws-sha384-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>摘要</small><b>384 位</b></span>' +
        '<span><small>十六进制</small><b>96 位</b></span>' +
        '<span><small>状态</small><b>推荐</b></span></div>' +
        '<p class="ws-sha384-note">SHA-384 属于 SHA-2 家族（SHA-512 的截断变体，使用不同初值），输出 384 位摘要；目前无已知实用碰撞，适合完整性校验。空格与换行按原文计入，空文本为 38b060a7…。</p></div>';
    }
    function renderSum8Fold(raw) {
      var text = String(raw);
      var m = text.match(/^SUM8\s*([0-9A-Fa-f]{2})\s*\n十进制\s*(\d+)\s*\n字节数\s*(\d+)/);
      if (!m) {
        var lsSm = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsSm[0] || raw) + "</p>" +
          (lsSm.length > 1 ? '<p class="result-details">' + esc(lsSm.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toUpperCase(), decimal = m[2], bytes = m[3];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var standard = inputText === "123456789";
      var label = "SUM8 0x" + hex + "，十进制 " + decimal + "，输入 " + bytes +
        " 字节，8 位字节求和 mod 256";
      return '<div class="ws-sum8" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-sum8-head"><span>SUM8 · 8 位校验和</span>' + (standard ? "<em>9 字节样本</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-sum8-main"><code>0x' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-sum8-facts"><span><small>UTF-8 字节</small><b>' + esc(bytes) + "</b></span>" +
        '<span><small>校验和</small><b>0x' + hex + "</b></span>" +
        '<span><small>十进制</small><b>' + esc(decimal) + "</b></span>" +
        '<span><small>算法</small><b>Σ字节 mod 256</b></span></div>' +
        '<p class="ws-sum8-note">SUM8 把所有 UTF-8 字节相加并对 256 取模，只得到 8 位校验和；它不能发现顺序调换等错误，也不具备抗碰撞能力，仅适合简单完整性提示。空格与换行按原文字节计入，空文本为 0x00。</p></div>';
    }
    function renderXor8Fold(raw) {
      var text = String(raw);
      var m = text.match(/^XOR8\s*([0-9A-Fa-f]{2})\s*\n十进制\s*(\d+)\s*\n字节数\s*(\d+)/);
      if (!m) {
        var lsXo = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsXo[0] || raw) + "</p>" +
          (lsXo.length > 1 ? '<p class="result-details">' + esc(lsXo.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toUpperCase(), decimal = m[2], bytes = m[3];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var standard = inputText === "123456789";
      var label = "XOR8 0x" + hex + "，十进制 " + decimal + "，输入 " + bytes +
        " 字节，逐字节异或";
      return '<div class="ws-xor8" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-xor8-head"><span>XOR8 · 8 位异或校验</span>' + (standard ? "<em>9 字节样本</em>" : "<em>UTF-8 原文</em>") + "</div>" +
        '<p class="ws-xor8-main"><code>0x' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-xor8-facts"><span><small>UTF-8 字节</small><b>' + esc(bytes) + "</b></span>" +
        '<span><small>校验和</small><b>0x' + hex + "</b></span>" +
        '<span><small>十进制</small><b>' + esc(decimal) + "</b></span>" +
        '<span><small>算法</small><b>逐字节 XOR</b></span></div>' +
        '<p class="ws-xor8-note">XOR8 把全部 UTF-8 字节依次异或，只保留 8 位结果；它能发现单字节错误，但对成对字节变化、顺序调换不敏感，仅适合简单完整性提示。空格与换行按原文计入，空文本为 0x00。</p></div>';
    }
    function renderFormatStrip(raw) {
      var text = String(raw);
      if (/^请输入哈希值/.test(text)) {
        return '<p class="result-primary">请输入哈希值</p>' +
          '<p class="result-details">可粘贴带空格、短横或冒号的哈希，至少 8 位十六进制字符。</p>';
      }
      if (/^格式：/.test(text)) {
        return '<p class="result-primary">无法识别哈希</p><p class="result-details">' + esc(text) + "</p>";
      }
      var m = text.match(/^小写\s*([0-9a-f]+)\s*\n大写\s*([0-9A-F]+)\s*\n每 8 位\s*(.+)\s*\n长度\s*(\d+)\s*位/m);
      if (!m) {
        var lsFm = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsFm[0] || raw) + "</p>" +
          (lsFm.length > 1 ? '<p class="result-details">' + esc(lsFm.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var lower = m[1].toLowerCase(), upper = m[2].toUpperCase(), grouped = m[3].trim(), len = m[4];
      var groups = grouped.split(/\s+/).filter(Boolean);
      var label = "哈希格式化，" + len + " 位，共 " + groups.length + " 组，已去除分隔符";
      return '<div class="ws-format" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-format-head"><span>HASH FORMAT · 规范化</span><em>' + esc(len) + " 位 · " + groups.length + " 组</em></div>" +
        '<p class="ws-format-len"><code>' + esc(len) + " 位</code><span>已去除分隔符，统一为纯 HEX</span></p>" +
        '<div class="ws-format-rows">' +
        '<div class="ws-format-row"><small>小写</small><code>' + esc(lower) + "</code></div>" +
        '<div class="ws-format-row"><small>大写</small><code>' + esc(upper) + "</code></div>" +
        '<div class="ws-format-row"><small>每 8 位</small><code>' + esc(grouped) + "</code></div>" +
        "</div>" +
        '<p class="ws-format-note">仅做格式规范化，不校验哈希是否与某段原文匹配；长度按去除分隔符后的十六进制字符数计算。</p></div>';
    }
    function renderVerifyVerdict(raw) {
      var text = String(raw);
      if (/^首行写期望哈希/.test(text)) {
        return '<p class="result-primary">首行写期望哈希</p>' +
          '<p class="result-details">第一行粘贴期望哈希，其后换行写原文；末行换行会被去掉。</p>';
      }
      if (/^哈希长度\s*\d+\s*无法识别/.test(text)) {
        return '<p class="result-primary">无法识别哈希长度</p><p class="result-details">' + esc(text) + "</p>";
      }
      var m = text.match(/^([✓✗])\s*(匹配|不匹配)[｜|]\s*算法\s*([A-Za-z0-9-]+)\s*\n期望:\s*([0-9a-fA-F]+)\s*\n实际:\s*([0-9a-fA-F]+)/m);
      if (!m) {
        var lsVf = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsVf[0] || raw) + "</p>" +
          (lsVf.length > 1 ? '<p class="result-details">' + esc(lsVf.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var ok = m[1] === "✓", verdict = m[2], algo = m[3].toUpperCase(), want = m[4].toLowerCase(), got = m[5].toLowerCase();
      var label = "哈希比对，" + verdict + "，算法 " + algo + "，期望 " + want + "，实际 " + got;
      return '<div class="ws-verify' + (ok ? " ok" : " bad") + '" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-verify-head"><span>HASH VERIFY · 比对判定</span><em>' + esc(algo) + "</em></div>" +
        '<p class="ws-verify-verdict"><b>' + m[1] + "</b><span>" + esc(verdict) + "</span></p>" +
        '<div class="ws-verify-rows">' +
        '<div class="ws-verify-row"><small>期望</small><code>' + esc(want) + "</code></div>" +
        '<div class="ws-verify-row"><small>实际</small><code>' + esc(got) + "</code></div></div>" +
        '<p class="ws-verify-note">按首行哈希长度自动识别算法（8 CRC32 / 32 MD5 / 40 SHA-1 / 64 SHA-256 / 96 SHA-384 / 128 SHA-512）；原文保留内部换行、去掉末尾换行，期望值按小写比较。</p></div>';
    }
    function renderHmacSign(raw) {
      var text = String(raw);
      if (/^首行写密钥/.test(text)) {
        return '<p class="result-primary">首行写密钥，其后为消息</p>' +
          '<p class="result-details">第一行是密钥；第二行起为消息，内部换行会保留。</p>';
      }
      if (/WebCrypto/.test(text)) {
        return '<p class="result-primary">当前环境不支持 WebCrypto</p><p class="result-details">请使用较新的浏览器打开本页。</p>';
      }
      var m = text.match(/^算法\s*HMAC-SHA256\s*\n密钥长度\s*(\d+)[｜|]\s*消息长度\s*(\d+)\s*\n([0-9a-fA-F]{64})/m);
      if (!m) {
        var lsHm = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsHm[0] || raw) + "</p>" +
          (lsHm.length > 1 ? '<p class="result-details">' + esc(lsHm.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var keyLen = m[1], msgLen = m[2], sig = m[3].toLowerCase();
      var label = "HMAC-SHA256 签名，" + sig + "，密钥长度 " + keyLen + "，消息长度 " + msgLen;
      return '<div class="ws-hmac" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-hmac-head"><span>HMAC-SHA256 · 消息签名</span><em>256 位 · 64 HEX</em></div>' +
        '<code class="ws-hmac-sig">' + esc(sig) + "</code>" +
        '<div class="ws-hmac-facts"><span><small>密钥长度</small><b>' + esc(keyLen) + " 字符</b></span>" +
        '<span><small>消息长度</small><b>' + esc(msgLen) + " 字符</b></span>" +
        '<span><small>输出</small><b>256 位</b></span>' +
        '<span><small>编码</small><b>HEX（小写）</b></span></div>' +
        '<p class="ws-hmac-note">首行作为密钥，其余行作为消息并保留内部换行；长度按 JS 字符数计（中文按 1 字符）。签名用于验证消息完整性与来源，密钥需保密。</p></div>';
    }
    function renderHmacMd5Sign(raw) {
      var text = String(raw);
      if (/^首行写密钥/.test(text)) {
        return '<p class="result-primary">首行写密钥，其后为消息</p>' +
          '<p class="result-details">第一行是密钥；第二行起为消息，内部换行会保留。</p>';
      }
      var m = text.match(/^算法\s*HMAC-MD5\s*\n密钥长度\s*(\d+)[｜|]\s*消息长度\s*(\d+)\s*\n([0-9a-fA-F]{32})/m);
      if (!m) {
        var lsHm5 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsHm5[0] || raw) + "</p>" +
          (lsHm5.length > 1 ? '<p class="result-details">' + esc(lsHm5.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var keyLen = m[1], msgLen = m[2], sig = m[3].toLowerCase();
      var label = "HMAC-MD5 签名，" + sig + "，密钥长度 " + keyLen + "，消息长度 " + msgLen;
      return '<div class="ws-hmac md5" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-hmac-head"><span>HMAC-MD5 · 消息签名</span><em>128 位 · 32 HEX</em></div>' +
        '<code class="ws-hmac-sig">' + esc(sig) + "</code>" +
        '<div class="ws-hmac-facts"><span><small>密钥长度</small><b>' + esc(keyLen) + " 字符</b></span>" +
        '<span><small>消息长度</small><b>' + esc(msgLen) + " 字符</b></span>" +
        '<span><small>输出</small><b>128 位</b></span>' +
        '<span><small>编码</small><b>HEX（小写）</b></span></div>' +
        '<p class="ws-hmac-note">首行作为密钥，其余行作为消息并保留内部换行；长度按 JS 字符数计。MD5 仅用于兼容旧系统，新设计请优先 HMAC-SHA256。</p></div>';
    }
    function renderHmacSha1Sign(raw) {
      var text = String(raw);
      if (/^首行写密钥/.test(text)) {
        return '<p class="result-primary">首行写密钥，其后为消息</p>' +
          '<p class="result-details">第一行是密钥；第二行起为消息，内部换行会保留。</p>';
      }
      if (/WebCrypto/.test(text)) {
        return '<p class="result-primary">当前环境不支持 WebCrypto</p><p class="result-details">请使用较新的浏览器打开本页。</p>';
      }
      var m = text.match(/^算法\s*HMAC-SHA1\s*\n密钥长度\s*(\d+)[｜|]\s*消息长度\s*(\d+)\s*\n([0-9a-fA-F]{40})/m);
      if (!m) {
        var lsHs1 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsHs1[0] || raw) + "</p>" +
          (lsHs1.length > 1 ? '<p class="result-details">' + esc(lsHs1.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var keyLen = m[1], msgLen = m[2], sig = m[3].toLowerCase();
      var label = "HMAC-SHA1 签名，" + sig + "，密钥长度 " + keyLen + "，消息长度 " + msgLen;
      return '<div class="ws-hmac sha1" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-hmac-head"><span>HMAC-SHA1 · 消息签名</span><em>160 位 · 40 HEX</em></div>' +
        '<code class="ws-hmac-sig">' + esc(sig) + "</code>" +
        '<div class="ws-hmac-facts"><span><small>密钥长度</small><b>' + esc(keyLen) + " 字符</b></span>" +
        '<span><small>消息长度</small><b>' + esc(msgLen) + " 字符</b></span>" +
        '<span><small>输出</small><b>160 位</b></span>' +
        '<span><small>编码</small><b>HEX（小写）</b></span></div>' +
        '<p class="ws-hmac-note">首行作为密钥，其余行作为消息并保留内部换行；长度按 JS 字符数计。SHA-1 仅用于兼容旧系统，新设计请优先 HMAC-SHA256。</p></div>';
    }
    function renderHmacSha512Sign(raw) {
      var text = String(raw);
      if (/^首行写密钥/.test(text)) {
        return '<p class="result-primary">首行写密钥，其后为消息</p>' +
          '<p class="result-details">第一行是密钥；第二行起为消息，内部换行会保留。</p>';
      }
      if (/WebCrypto/.test(text)) {
        return '<p class="result-primary">当前环境不支持 WebCrypto</p><p class="result-details">请使用较新的浏览器打开本页。</p>';
      }
      var m = text.match(/^算法\s*HMAC-SHA512\s*\n密钥长度\s*(\d+)[｜|]\s*消息长度\s*(\d+)\s*\n([0-9a-fA-F]{128})/m);
      if (!m) {
        var lsHs5 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsHs5[0] || raw) + "</p>" +
          (lsHs5.length > 1 ? '<p class="result-details">' + esc(lsHs5.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var keyLen = m[1], msgLen = m[2], sig = m[3].toLowerCase();
      var label = "HMAC-SHA512 签名，" + sig + "，密钥长度 " + keyLen + "，消息长度 " + msgLen;
      return '<div class="ws-hmac sha512" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-hmac-head"><span>HMAC-SHA512 · 消息签名</span><em>512 位 · 128 HEX</em></div>' +
        '<code class="ws-hmac-sig">' + esc(sig) + "</code>" +
        '<div class="ws-hmac-facts"><span><small>密钥长度</small><b>' + esc(keyLen) + " 字符</b></span>" +
        '<span><small>消息长度</small><b>' + esc(msgLen) + " 字符</b></span>" +
        '<span><small>输出</small><b>512 位</b></span>' +
        '<span><small>编码</small><b>HEX（小写）</b></span></div>' +
        '<p class="ws-hmac-note">首行作为密钥，其余行作为消息并保留内部换行；长度按 JS 字符数计。SHA-512 适合高安全场景，签名较长，复制时注意完整 128 位 HEX。</p></div>';
    }
    function renderPbkdf2Derive(raw) {
      var text = String(raw);
      if (/^首行写/.test(text)) {
        return '<p class="result-primary">首行写「盐,迭代次数」</p>' +
          '<p class="result-details">第一行如 salt,100000；第二行起为密码，内部换行会保留。</p>';
      }
      if (/WebCrypto/.test(text)) {
        return '<p class="result-primary">当前环境不支持 WebCrypto</p><p class="result-details">请使用较新的浏览器打开本页。</p>';
      }
      var m = text.match(/^算法\s*PBKDF2-HMAC-SHA256\s*\n盐\s*(.+?)｜迭代\s*(\d+)｜长度\s*(\d+)\s*位\s*\n([0-9a-fA-F]{64})/m);
      if (!m) {
        var lsPb = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsPb[0] || raw) + "</p>" +
          (lsPb.length > 1 ? '<p class="result-details">' + esc(lsPb.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var salt = m[1], iter = m[2], bits = m[3], key = m[4].toLowerCase();
      var label = "PBKDF2-HMAC-SHA256 派生密钥，" + key + "，盐 " + salt + "，迭代 " + iter + "，长度 " + bits + " 位";
      return '<div class="ws-pbkdf2" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-pbkdf2-head"><span>PBKDF2-HMAC-SHA256 · 派生密钥</span><em>' + esc(bits) + " 位 · 64 HEX</em></div>" +
        '<code class="ws-pbkdf2-key">' + esc(key) + "</code>" +
        '<div class="ws-pbkdf2-facts"><span><small>盐</small><b>' + esc(salt) + "</b></span>" +
        '<span><small>迭代</small><b>' + esc(iter) + "</b></span>" +
        '<span><small>长度</small><b>' + esc(bits) + " 位</b></span>" +
        '<span><small>算法</small><b>PBKDF2-HMAC-SHA256</b></span></div>' +
        '<p class="ws-pbkdf2-note">首行「盐,迭代次数」，其后为密码并保留内部换行；迭代会被限制在 1000~1000000（缺省 100000），输出固定 256 位。低迭代仅用于测试，生产请使用较高迭代。</p></div>';
    }
    function renderUuidNameCard(raw) {
      var text = String(raw);
      if (/^格式：/.test(text)) {
        return '<p class="result-primary">格式：命名空间|名称</p>' +
          '<p class="result-details">命名空间可用 dns/url/oid/x500 或标准 UUID，例如 dns|example.com。</p>';
      }
      if (/^命名空间无效/.test(text)) {
        return '<p class="result-primary">命名空间无效</p><p class="result-details">' + esc(text) + "</p>";
      }
      var m = text.match(/^UUID v3：([0-9a-fA-F-]{36})\s*\n命名空间\s*(.+?)｜名称\s*([\s\S]*)$/m);
      if (!m) {
        var lsUu = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsUu[0] || raw) + "</p>" +
          (lsUu.length > 1 ? '<p class="result-details">' + esc(lsUu.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var uuid = m[1].toLowerCase(), ns = m[2], name = m[3];
      var label = "UUID v3，" + uuid + "，命名空间 " + ns + "，名称 " + name;
      return '<div class="ws-uuid" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-uuid-head"><span>UUID v3 · 命名空间哈希</span><em>v3 · MD5</em></div>' +
        '<code class="ws-uuid-main">' + esc(uuid) + "</code>" +
        '<div class="ws-uuid-facts"><span><small>命名空间</small><b>' + esc(ns) + "</b></span>" +
        '<span><small>名称</small><b>' + esc(name) + "</b></span>" +
        '<span><small>版本</small><b>3（MD5）</b></span>' +
        '<span><small>格式</small><b>8-4-4-4-12</b></span></div>' +
        '<p class="ws-uuid-note">UUID v3 由 MD5(命名空间字节 + 名称) 生成，并设置版本位 3 与变体位；同一命名空间与名称的结果稳定可复现。</p></div>';
    }
    function renderUuidV5Card(raw) {
      var text = String(raw);
      if (/^格式：/.test(text)) {
        return '<p class="result-primary">格式：命名空间|名称</p>' +
          '<p class="result-details">命名空间可用 dns/url/oid/x500 或标准 UUID，例如 dns|example.com。</p>';
      }
      if (/^命名空间无效/.test(text)) {
        return '<p class="result-primary">命名空间无效</p><p class="result-details">' + esc(text) + "</p>";
      }
      var m = text.match(/^UUID v5：([0-9a-fA-F-]{36})\s*\n命名空间\s*(.+?)｜名称\s*([\s\S]*)$/m);
      if (!m) {
        var lsU5 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsU5[0] || raw) + "</p>" +
          (lsU5.length > 1 ? '<p class="result-details">' + esc(lsU5.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var uuid = m[1].toLowerCase(), ns = m[2], name = m[3];
      var label = "UUID v5，" + uuid + "，命名空间 " + ns + "，名称 " + name;
      return '<div class="ws-uuid v5" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-uuid-head"><span>UUID v5 · 命名空间哈希</span><em>v5 · SHA-1</em></div>' +
        '<code class="ws-uuid-main">' + esc(uuid) + "</code>" +
        '<div class="ws-uuid-facts"><span><small>命名空间</small><b>' + esc(ns) + "</b></span>" +
        '<span><small>名称</small><b>' + esc(name) + "</b></span>" +
        '<span><small>版本</small><b>5（SHA-1）</b></span>' +
        '<span><small>格式</small><b>8-4-4-4-12</b></span></div>' +
        '<p class="ws-uuid-note">UUID v5 由 SHA-1(命名空间字节 + 名称) 生成，并设置版本位 5 与变体位；相比 v3 抗碰撞更强，同一命名空间与名称的结果稳定可复现。</p></div>';
    }
    function renderCrc32Seal(raw) {
      var text = String(raw).trim();
      var m = text.match(/^([0-9a-fA-F]{8})$/);
      if (!m) {
        var lsC32 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsC32[0] || raw) + "</p>" +
          (lsC32.length > 1 ? '<p class="result-details">' + esc(lsC32.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toUpperCase();
      var decimal = String(parseInt(hex, 16) >>> 0);
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "CRC32 " + hex + "，十进制 " + decimal + "，UTF-8 " + bytes + " 字节";
      return '<div class="ws-c32" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-c32-head"><span>CRC32 · 校验和</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 文本</em>") + "</div>" +
        '<p class="ws-c32-main"><code>' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-c32-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>多项式</small><b>0xEDB88320</b></span>' +
        '<span><small>初值 / 异或</small><b>0xFFFFFFFF</b></span>' +
        '<span><small>位宽</small><b>32 位</b></span></div>' +
        '<p class="ws-c32-note">CRC32 是 IEEE 802.3 校验和，用于完整性校验，不是加密哈希，不能用于口令或签名。</p></div>';
    }
    function renderCrc32cSeal(raw) {
      var text = String(raw).trim();
      var m = text.match(/^CRC32C \(Castagnoli\)\s*([0-9a-fA-F]{8})\s*\n十进制\s*(\d+)$/m);
      if (!m) {
        var lsC32C = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsC32C[0] || raw) + "</p>" +
          (lsC32C.length > 1 ? '<p class="result-details">' + esc(lsC32C.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toUpperCase(), decimal = m[2];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "CRC32C " + hex + "，十进制 " + decimal + "，UTF-8 " + bytes + " 字节";
      return '<div class="ws-c32 c32c" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-c32-head"><span>CRC32C · Castagnoli 校验和</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 文本</em>") + "</div>" +
        '<p class="ws-c32-main"><code>' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<div class="ws-c32-facts"><span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>多项式</small><b>0x82F63B78</b></span>' +
        '<span><small>初值 / 异或</small><b>0xFFFFFFFF</b></span>' +
        '<span><small>位宽</small><b>32 位</b></span></div>' +
        '<p class="ws-c32-note">CRC32C 是 Castagnoli 校验和，用于完整性校验（iSCSI/ext4 等），不是加密哈希，不能用于口令或签名。</p></div>';
    }
    function renderBacGauge(raw) {
      var text = String(raw);
      var m1 = text.match(/^([\d.]+) kg ｜ ([\d.]+) ml × ([\d.]+)% ｜ 纯酒精 ([\d.]+) g$/m);
      var m2 = text.match(/^峰值 BAC ≈ ([\d.]+)‰ ｜ 当前（([\d.]+) h）≈ ([\d.]+)‰$/m);
      var m3 = text.match(/^约 (\d+) 标准杯（10 g\/杯）｜ 完全代谢约 ([\d.]+) 小时$/m);
      if (!m1 || !m2 || !m3) {
        var lsBac = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsBac[0] || raw) + "</p>" +
          (lsBac.length > 1 ? '<p class="result-details">' + esc(lsBac.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var w = m1[1], vol = m1[2], abv = m1[3], pure = m1[4];
      var peak = m2[1], hours = m2[2], now = m2[3], cups = m3[1], meta = m3[2];
      var warn = /⚠ 当前仍高于 0\.2‰/.test(text);
      var ratio = parseFloat(peak) > 0 ? Math.min(100, Math.round(parseFloat(now) / parseFloat(peak) * 100)) : 0;
      var label = "当前 BAC " + now + "‰，峰值 " + peak + "‰，约 " + cups + " 标准杯，完全代谢约 " + meta + " 小时" + (warn ? "，高于 0.2‰ 请勿驾车" : "");
      return '<div class="ws-bac" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-bac-head"><span>血液酒精浓度 · BAC 估算</span>' + (warn ? "<em>高于 0.2‰ · 勿驾车</em>" : "<em>低于 0.2‰</em>") + "</div>" +
        '<p class="ws-bac-hero"><b>' + esc(now) + '</b><span>‰ 当前</span><small>峰值 ' + esc(peak) + "‰ · 已过 " + esc(hours) + " h</small></p>" +
        '<div class="ws-bac-bar" aria-hidden="true"><span class="ws-bac-fill" style="width:' + ratio + '%"></span><i class="ws-bac-limit" style="left:50%"></i></div>' +
        '<div class="ws-bac-marks"><span>0</span><span>0.2‰ 驾车线</span><span>' + esc(peak) + '‰ 峰值</span></div>' +
        '<div class="ws-bac-facts"><span><small>体重</small><b>' + esc(w) + ' kg</b></span>' +
        '<span><small>饮酒</small><b>' + esc(vol) + " ml × " + esc(abv) + "%</b></span>" +
        '<span><small>纯酒精</small><b>' + esc(pure) + ' g</b></span>' +
        '<span><small>标准杯</small><b>' + esc(cups) + ' 杯</b></span>' +
        '<span><small>完全代谢</small><b>' + esc(meta) + ' 小时</b></span></div>' +
        (warn ? '<p class="ws-bac-warn">当前仍高于 0.2‰，请勿驾车；酒精代谢因人而异，请以执法检测为准。</p>' : "") +
        '<p class="ws-bac-note">估算值，个体差异大（性别/肝功能/进食），不可作为执法依据。</p></div>';
    }
    function renderBmiBand(raw) {
      var text = String(raw).trim();
      var m = text.match(/^BMI ([\d.]+)（(偏瘦|正常|超重|肥胖)）$/);
      if (!m) return '<p class="result-primary">' + esc(text) + '</p>';
      var bmi = parseFloat(m[1]), tag = m[2];
      var category = window.XN_BMI_CATEGORY && window.XN_BMI_CATEGORY.categorize ? window.XN_BMI_CATEGORY.categorize(bmi) : null;
      var level = category ? category.level : (tag === "偏瘦" ? "thin" : tag === "正常" ? "ok" : tag === "超重" ? "over" : "obese");
      if (category) tag = category.tag;
      var pos = Math.max(0, Math.min(100, (bmi - 15) / 20 * 100));
      var parts = (($("in") || {}).value || "").split(/[\s,]+/);
      var hm = parseFloat(parts[0]), w = parseFloat(parts[1]);
      var hasBody = isFinite(hm) && hm > 0 && isFinite(w);
      var hcm = hasBody ? Math.round(hm * 100) : "—";
      var low = hasBody ? (18.5 * hm * hm).toFixed(1) : "—";
      var high = hasBody ? (23.9 * hm * hm).toFixed(1) : "—";
      var aria = "BMI " + m[1] + "，" + tag + (hasBody ? "，身高 " + hcm + " 厘米，体重 " + w + " 公斤，参考健康体重 " + low + " 至 " + high + " 公斤" : "");
      return '<div class="ws-bmiband" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="ws-bmiband-head"><small>BMI · 中国成人参考</small><em class="is-' + level + '">' + esc(tag) + '</em></div>' +
        '<div class="ws-bmiband-hero"><b>' + esc(m[1]) + '</b><span>BMI</span></div>' +
        '<div class="ws-bmiband-track" aria-hidden="true"><i class="z thin"></i><i class="z ok"></i><i class="z over"></i><i class="z obese"></i><i class="pin" style="left:' + pos.toFixed(1) + '%"></i></div>' +
        '<div class="ws-bmiband-zones"><span>&lt;18.5 偏瘦</span><span>18.5–23.9 正常</span><span>24–27.9 超重</span><span>≥28 肥胖</span></div>' +
        '<div class="ws-bmiband-facts"><span><small>身高</small><b>' + esc(hcm) + ' cm</b></span><span><small>体重</small><b>' + esc(w) + ' kg</b></span><span><small>健康体重参考</small><b>' + esc(low) + '–' + esc(high) + ' kg</b></span></div>' +
        '<p class="ws-bmiband-note">按 BMI 18.5–23.9 反推的体重区间，仅供参考；孕期、儿童、肌肉量高或有特殊疾病人群请以专业评估为准。档位按展示的一位小数 BMI 判定；健康体重按 BMI 18.5–23.9 反推并保留一位小数，边界附近可能存在小幅差异。</p></div>';
    }
    function renderBmiScale(raw) {
      var text = String(raw);
      var m1 = text.match(/^([\d.]+) kg × ([\d.]+) cm$/m);
      var m2 = text.match(/^BMI ([\d.]+)（(偏瘦|正常|超重|肥胖)）$/m);
      var m3 = text.match(/^健康体重区间 ([\d.]+)~([\d.]+) kg（BMI 18\.5~23\.9）$/m);
      var m4 = text.match(/^建议：(.+)$/m);
      if (!m1 || !m2 || !m3 || !m4) {
        var lsBmi = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsBmi[0] || raw) + "</p>" +
          (lsBmi.length > 1 ? '<p class="result-details">' + esc(lsBmi.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var w = m1[1], h = m1[2], bmi = m2[1], tag = m2[2];
      var lo = m3[1], hi = m3[2], advice = m4[1];
      var level = tag === "偏瘦" ? "thin" : tag === "正常" ? "ok" : tag === "超重" ? "over" : "obese";
      var pos = Math.max(0, Math.min(100, (parseFloat(bmi) - 15) / 17 * 100));
      var label = "BMI " + bmi + "，" + tag + "，健康体重区间 " + lo + "~" + hi + " kg，" + advice;
      return '<div class="ws-bmi" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-bmi-head"><span>BMI · 中国成人体型</span><em class="is-' + level + '">' + esc(tag) + "</em></div>" +
        '<p class="ws-bmi-hero"><b>' + esc(bmi) + '</b><span>BMI</span><small>' + esc(w) + " kg · " + esc(h) + " cm</small></p>" +
        '<div class="ws-bmi-track" aria-hidden="true">' +
        '<span class="z thin"></span><span class="z ok"></span><span class="z over"></span><span class="z obese"></span>' +
        '<i class="ws-bmi-pin" style="left:' + pos.toFixed(1) + '%"></i></div>' +
        '<div class="ws-bmi-marks"><span>18.5 偏瘦</span><span>24 超重</span><span>28 肥胖</span></div>' +
        '<div class="ws-bmi-facts"><span><small>体重</small><b>' + esc(w) + ' kg</b></span>' +
        '<span><small>身高</small><b>' + esc(h) + ' cm</b></span>' +
        '<span><small>健康下限</small><b>' + esc(lo) + ' kg</b></span>' +
        '<span><small>健康上限</small><b>' + esc(hi) + ' kg</b></span></div>' +
        '<p class="ws-bmi-advice">' + esc(advice) + "</p>" +
        '<p class="ws-bmi-note">中国成人标准：BMI &lt;18.5 偏瘦，18.5–23.9 正常，24–27.9 超重，≥28 肥胖；孕期、肌肉量高人群仅供参考。</p></div>';
    }
    function renderBmrCard(raw) {
      var text = String(raw);
      var m1 = text.match(/^(男|女) ｜ ([\d.]+) kg ｜ ([\d.]+) cm ｜ ([\d.]+) 岁$/m);
      var m2 = text.match(/^基础代谢 BMR (\d+) kcal\/天$/m);
      var m3 = text.match(/^活动消耗：久坐 (\d+) ｜ 中度 (\d+) ｜ 高强度 (\d+) kcal$/m);
      var m4 = text.match(/^减脂参考 (\d+) kcal（-500）｜增肌参考 (\d+) kcal（\+300）$/m);
      if (!m1 || !m2 || !m3) {
        var lsBmr = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsBmr[0] || raw) + "</p>" +
          (lsBmr.length > 1 ? '<p class="result-details">' + esc(lsBmr.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var sex = m1[1], w = m1[2], h = m1[3], age = m1[4], bmr = m2[1];
      var sed = m3[1], mid = m3[2], high = m3[3];
      var cut = m4 ? m4[1] : "", gain = m4 ? m4[2] : "";
      var hiN = parseFloat(high) || 1;
      function pct(v) { return Math.max(0, Math.min(100, Math.round(parseFloat(v) / hiN * 100))); }
      var label = sex + "，" + w + " kg，" + h + " cm，" + age + " 岁，BMR " + bmr + " kcal/天，中度活动 " + mid + " kcal，减脂 " + cut + " kcal，增肌 " + gain + " kcal";
      return '<div class="ws-bmr" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-bmr-head"><span>基础代谢 BMR · Mifflin-St Jeor</span><em>' + esc(sex) + "</em></div>" +
        '<p class="ws-bmr-hero"><b>' + esc(bmr) + '</b><span>kcal/天</span><small>' + esc(w) + " kg · " + esc(h) + " cm · " + esc(age) + " 岁</small></p>" +
        '<div class="ws-bmr-acts">' +
        '<div class="ws-bmr-row"><span>久坐 ×1.2</span><i><b style="width:' + pct(sed) + '%"></b></i><em>' + esc(sed) + "</em></div>" +
        '<div class="ws-bmr-row mid"><span>中度 ×1.55</span><i><b style="width:' + pct(mid) + '%"></b></i><em>' + esc(mid) + "</em></div>" +
        '<div class="ws-bmr-row high"><span>高强度 ×1.9</span><i><b style="width:' + pct(high) + '%"></b></i><em>' + esc(high) + "</em></div></div>" +
        '<div class="ws-bmr-goals"><span class="cut"><small>减脂参考 -500</small><b>' + esc(cut) + " kcal</b></span>" +
        '<span class="gain"><small>增肌参考 +300</small><b>' + esc(gain) + " kcal</b></span></div>" +
        '<div class="ws-bmr-facts"><span><small>性别</small><b>' + esc(sex) + "</b></span>" +
        '<span><small>体重</small><b>' + esc(w) + ' kg</b></span>' +
        '<span><small>身高</small><b>' + esc(h) + ' cm</b></span>' +
        '<span><small>年龄</small><b>' + esc(age) + ' 岁</b></span></div>' +
        '<p class="ws-bmr-note">Mifflin-St Jeor 估算，个体差异 ±10%；活动系数为常用参考，实际消耗受训练量、体成分与疾病影响。</p></div>';
    }
    function renderBpBand(raw) {
      var text = String(raw);
      var m1 = text.match(/^(\d+)\/(\d+) mmHg（诊室血压）$/m);
      var m2 = text.match(/^分级：(.+)$/m);
      var m3 = text.match(/^建议：(.+)$/m);
      var m4 = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3) {
        var lsBp = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsBp[0] || raw) + "</p>" +
          (lsBp.length > 1 ? '<p class="result-details">' + esc(lsBp.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var sbp = m1[1], dbp = m1[2], level = m2[1], advice = m3[1];
      var bands = [
        { key: "偏低血压", range: "<90/60" },
        { key: "正常", range: "<120/<80" },
        { key: "正常高值", range: "120–139/80–89" },
        { key: "1 级高血压（轻度）", range: "140–159/90–99" },
        { key: "2 级高血压（中度）", range: "160–179/100–109" },
        { key: "3 级高血压（重度）", range: "≥180/≥110" }
      ];
      var cls = level === "偏低血压" ? "low" : level === "正常" ? "ok" : level === "正常高值" ? "pre" : level.indexOf("1 级") === 0 ? "g1" : level.indexOf("2 级") === 0 ? "g2" : "g3";
      var rows = bands.map(function (b) {
        var on = b.key === level;
        return '<div class="ws-bp-row' + (on ? " is-active " + cls : "") + '"><span>' + esc(b.range) + "</span><b>" + esc(b.key) + "</b></div>";
      }).join("");
      var label = "血压 " + sbp + "/" + dbp + " mmHg，分级 " + level + "，" + advice;
      return '<div class="ws-bp" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-bp-head"><span>血压分级 · 中国指南</span><em class="is-' + cls + '">' + esc(level) + "</em></div>" +
        '<p class="ws-bp-hero"><b>' + esc(sbp) + '/' + esc(dbp) + '</b><span>mmHg</span><small>诊室血压 · 单次结果</small></p>' +
        '<div class="ws-bp-band">' + rows + "</div>" +
        '<p class="ws-bp-advice">' + esc(advice) + "</p>" +
        '<div class="ws-bp-facts"><span><small>收缩压</small><b>' + esc(sbp) + ' mmHg</b></span>' +
        '<span><small>舒张压</small><b>' + esc(dbp) + ' mmHg</b></span>' +
        '<span><small>分级</small><b>' + esc(level) + "</b></span>" +
        '<span><small>口径</small><b>诊室血压</b></span></div>' +
        '<p class="ws-bp-note">' + esc(m4 ? m4[1] : "单次测量不能诊断，请就医确认") + "</p></div>";
    }
    function renderBpavgSummary(raw) {
      var text = String(raw);
      var m1 = text.match(/^记录 (\d+) 条 ｜ 收缩 ([\d.]+)~([\d.]+) \/ 舒张 ([\d.]+)~([\d.]+) mmHg$/m);
      var m2 = text.match(/^平均 ([\d.]+)\/([\d.]+) mmHg$/m);
      var m3 = text.match(/^分级 (.+)$/m);
      var m4 = text.match(/^分级分布：(.+)$/m);
      var m5 = text.match(/^达 140\/90 次数 (\d+)\/(\d+)$/m);
      var m6 = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3) {
        var lsBpa = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsBpa[0] || raw) + "</p>" +
          (lsBpa.length > 1 ? '<p class="result-details">' + esc(lsBpa.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var n = m1[1], sLo = m1[2], sHi = m1[3], dLo = m1[4], dHi = m1[5];
      var avgS = m2[1], avgD = m2[2], level = m3[1];
      var high = m5 ? m5[1] : "0", total = m5 ? m5[2] : n;
      var cl = level === "正常" ? "ok" : level === "正常高值" ? "pre" : level.indexOf("1 级") === 0 ? "g1" : level.indexOf("2 级") === 0 ? "g2" : "g3";
      var chips = (m4 ? m4[1] : "").split("｜").map(function (x) {
        var t = x.trim().match(/^(.+?) (\d+)$/);
        return t ? '<span class="ws-bpa-chip"><b>' + esc(t[1]) + "</b><em>" + esc(t[2]) + "</em></span>" : "";
      }).filter(Boolean).join("");
      var label = "共 " + n + " 条记录，平均血压 " + avgS + "/" + avgD + " mmHg，分级 " + level + "，达标 " + high + "/" + total;
      return '<div class="ws-bpa" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-bpa-head"><span>多日血压 · 平均值</span><em class="is-' + cl + '">' + esc(level) + "</em></div>" +
        '<p class="ws-bpa-hero"><b>' + esc(avgS) + '/' + esc(avgD) + '</b><span>mmHg 平均</span><small>共 ' + esc(n) + " 条记录 · 达标 " + esc(high) + "/" + esc(total) + "</small></p>" +
        '<div class="ws-bpa-facts"><span><small>记录条数</small><b>' + esc(n) + " 条</b></span>" +
        '<span><small>收缩范围</small><b>' + esc(sLo) + "~" + esc(sHi) + ' mmHg</b></span>' +
        '<span><small>舒张范围</small><b>' + esc(dLo) + "~" + esc(dHi) + ' mmHg</b></span>' +
        '<span><small>达 140/90</small><b>' + esc(high) + "/" + esc(total) + "</b></span></div>" +
        (chips ? '<div class="ws-bpa-chips">' + chips + "</div>" : "") +
        '<p class="ws-bpa-note">' + esc(m6 ? m6[1] : "单次测量误差大，建议取 7 天早晚平均") + "</p></div>";
    }
    function renderBurnMeter(raw) {
      var text = String(raw);
      var m1 = text.match(/^(.+?) · ([\d.]+) kg × ([\d.]+) 分钟（MET ([\d.]+)）$/m);
      var m2 = text.match(/^消耗约 (\d+) kcal$/m);
      var m3 = text.match(/^≈ 米饭 ([\d.]+) 碗 ｜ ≈ 香蕉 ([\d.]+) 根$/m);
      var m4 = text.match(/^强度参考：MET ([\d.]+) 属(.+)$/m);
      var m5 = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m4) {
        var lsBurn = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsBurn[0] || raw) + "</p>" +
          (lsBurn.length > 1 ? '<p class="result-details">' + esc(lsBurn.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var act = m1[1], kg = m1[2], min = m1[3], met = m1[4], kcal = m2[1], level = m4[2];
      var rice = m3 ? m3[1] : "", banana = m3 ? m3[2] : "";
      var cl = level === "低强度" ? "low" : level === "中等强度" ? "mid" : "high";
      var label = act + "，" + kg + " kg，" + min + " 分钟，MET " + met + "，消耗约 " + kcal + " kcal，强度 " + level;
      return '<div class="ws-burn" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-burn-head"><span>运动热量 · MET 估算</span><em class="is-' + cl + '">' + esc(level) + "</em></div>" +
        '<p class="ws-burn-hero"><b>' + esc(kcal) + '</b><span>kcal</span><small>' + esc(act) + " · MET " + esc(met) + "</small></p>" +
        '<div class="ws-burn-facts"><span><small>项目</small><b>' + esc(act) + "</b></span>" +
        '<span><small>体重</small><b>' + esc(kg) + ' kg</b></span>' +
        '<span><small>时长</small><b>' + esc(min) + ' 分钟</b></span>' +
        '<span><small>MET</small><b>' + esc(met) + "</b></span></div>" +
        '<div class="ws-burn-eq"><span><small>≈ 米饭</small><b>' + esc(rice) + ' 碗</b></span>' +
        '<span><small>≈ 香蕉</small><b>' + esc(banana) + " 根</b></span></div>" +
        '<p class="ws-burn-note">' + esc(m5 ? m5[1] : "MET 估算，实际因强度与体型而异") + "</p></div>";
    }
    function renderBodyfatGauge(raw) {
      var text = String(raw);
      var m1 = text.match(/^(男|女) ｜ ([\d.]+) cm ｜ 腰 ([\d.]+) ｜ 颈 ([\d.]+)(?: ｜ 臀 ([\d.]+))?$/m);
      var m2 = text.match(/^体脂率 ([\d.]+)%（(.+)）$/m);
      var m3 = text.match(/^参考：(.+)$/m);
      var m4 = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2) {
        var lsFat = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsFat[0] || raw) + "</p>" +
          (lsFat.length > 1 ? '<p class="result-details">' + esc(lsFat.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var sex = m1[1], h = m1[2], waist = m1[3], neck = m1[4], hip = m1[5] || "";
      var bf = m2[1], tag = m2[2], ref = m3 ? m3[1] : "";
      var cl = tag === "偏低" ? "low" : tag === "正常" ? "ok" : tag === "偏高" ? "high" : "obese";
      var b = sex === "男" ? [10, 20, 25] : [18, 28, 33];
      var span = 35;
      var ws = [b[0] - 5, b[1] - b[0], b[2] - b[1], 40 - b[2]].map(function (x) { return (x / span * 100).toFixed(1) + "%"; });
      var pos = Math.max(0, Math.min(100, (parseFloat(bf) - 5) / span * 100));
      var facts = '<span><small>性别</small><b>' + esc(sex) + "</b></span>" +
        '<span><small>身高</small><b>' + esc(h) + ' cm</b></span>' +
        '<span><small>腰围</small><b>' + esc(waist) + ' cm</b></span>' +
        '<span><small>颈围</small><b>' + esc(neck) + ' cm</b></span>' +
        (hip ? '<span><small>臀围</small><b>' + esc(hip) + ' cm</b></span>' : "");
      var label = sex + "，身高 " + h + " cm，腰 " + waist + "，颈 " + neck + (hip ? "，臀 " + hip : "") + "，体脂率 " + bf + "%，" + tag;
      return '<div class="ws-fat" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-fat-head"><span>体脂率 · US Navy</span><em class="is-' + cl + '">' + esc(tag) + "</em></div>" +
        '<p class="ws-fat-hero"><b>' + esc(bf) + '</b><span>% 体脂率</span><small>' + esc(sex) + " · " + esc(h) + " cm · 腰 " + esc(waist) + " · 颈 " + esc(neck) + "</small></p>" +
        '<div class="ws-fat-track" aria-hidden="true"><span class="z low" style="width:' + ws[0] + '"></span><span class="z ok" style="width:' + ws[1] + '"></span><span class="z high" style="width:' + ws[2] + '"></span><span class="z obese" style="width:' + ws[3] + '"></span><i class="ws-fat-pin" style="left:' + pos.toFixed(1) + '%"></i></div>' +
        '<div class="ws-fat-marks"><span>' + b[0] + " " + (sex === "男" ? "偏低" : "偏低") + "</span><span>" + b[1] + " " + (sex === "男" ? "正常" : "正常") + "</span><span>" + b[2] + " " + (sex === "男" ? "偏高" : "偏高") + "</span></div>" +
        '<div class="ws-fat-facts">' + facts + "</div>" +
        '<p class="ws-fat-ref">' + esc(ref) + "</p>" +
        '<p class="ws-fat-note">' + esc(m4 ? m4[1] : "US Navy 公式估算，仅作趋势参考；围度需量水平位置") + "</p></div>";
    }
    function renderGlucoseDial(raw) {
      var text = String(raw);
      var m1 = text.match(/^([\d.]+) (mmol\/L|mg\/dL)$/m);
      var m2 = text.match(/^换算：([\d.]+) (mmol\/L|mg\/dL)$/m);
      var m3 = text.match(/^空腹分级：(.+)（3\.9~6\.1 mmol\/L 正常）$/m);
      var m4 = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3) {
        var lsGlu = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsGlu[0] || raw) + "</p>" +
          (lsGlu.length > 1 ? '<p class="result-details">' + esc(lsGlu.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var inV = m1[1], inU = m1[2], cvV = m2[1], cvU = m2[2], level = m3[1];
      var mmol = inU === "mmol/L" ? inV : cvV;
      var mg = inU === "mg/dL" ? inV : cvV;
      var cl = level === "偏低" ? "low" : level === "正常" ? "ok" : level === "空腹血糖受损" ? "pre" : "dm";
      var pos = Math.max(0, Math.min(100, (parseFloat(mmol) - 2) / 10 * 100));
      var label = "血糖 " + inV + " " + inU + "，换算 " + cvV + " " + cvU + "，空腹分级 " + level;
      return '<div class="ws-glu" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-glu-head"><span>血糖 · 双单位换算</span><em class="is-' + cl + '">' + esc(level) + "</em></div>" +
        '<p class="ws-glu-hero"><b>' + esc(mmol) + '</b><span>mmol/L</span><small>≈ ' + esc(mg) + " mg/dL · 输入 " + esc(inV) + " " + esc(inU) + "</small></p>" +
        '<div class="ws-glu-track" aria-hidden="true"><span class="z low" style="width:19%"></span><span class="z ok" style="width:22%"></span><span class="z pre" style="width:9%"></span><span class="z dm" style="width:50%"></span><i class="ws-glu-pin" style="left:' + pos.toFixed(1) + '%"></i></div>' +
        '<div class="ws-glu-marks"><span>3.9 偏低</span><span>6.1 受损</span><span>7.0 诊断线</span></div>' +
        '<div class="ws-glu-facts"><span><small>输入值</small><b>' + esc(inV) + " " + esc(inU) + "</b></span>" +
        '<span><small>换算值</small><b>' + esc(cvV) + " " + esc(cvU) + "</b></span>" +
        '<span><small>空腹参考</small><b>3.9~6.1 mmol/L</b></span>' +
        '<span><small>换算系数</small><b>18</b></span></div>' +
        '<p class="ws-glu-note">' + esc(m4 ? m4[1] : "仅空腹参考；餐后/随机血糖标准不同，确诊请就医") + "</p></div>";
    }
    function renderHrrZones(raw) {
      var text = String(raw);
      var m1 = text.match(/^最大心率 (\d+)（(.+)）｜静息 (\d+) ｜储备 (\d+)$/m);
      var adv = text.match(/^建议：日常有氧取 60-80% 区间（(\d+)~(\d+) bpm）$/m);
      var tip = text.match(/^提示：(.+)$/m);
      var zones = [], re = /^(\d+-\d+)% (热身|燃脂|有氧|无氧|极限) (\d+)~(\d+)$/gm, z;
      while ((z = re.exec(text))) zones.push({ pct: z[1], name: z[2], lo: z[3], hi: z[4] });
      if (!m1 || zones.length !== 5) {
        var lsHrr = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsHrr[0] || raw) + "</p>" +
          (lsHrr.length > 1 ? '<p class="result-details">' + esc(lsHrr.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var max = m1[1], source = m1[2], rest = m1[3], res = m1[4];
      var auto = source.indexOf("估算") === 0;
      var rows = zones.map(function (x) {
        var on = x.name === "有氧";
        return '<div class="ws-hrr-row' + (on ? " is-active" : "") + '"><span class="p">' + esc(x.pct) + '%</span><b>' + esc(x.name) + '</b><em>' + esc(x.lo) + "~" + esc(x.hi) + "</em></div>";
      }).join("");
      var segs = zones.map(function (x) {
        return '<span class="seg ' + (x.name === "有氧" ? "active " : "") + "z" + (zones.indexOf(x) + 1) + '"></span>';
      }).join("");
      var label = "最大心率 " + max + " bpm，" + source + "，静息 " + rest + "，储备 " + res + "，有氧区间 " + (adv ? adv[1] + "~" + adv[2] : "") + " bpm";
      return '<div class="ws-hrr" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-hrr-head"><span>心率储备 · Karvonen</span><em class="' + (auto ? "is-auto" : "is-custom") + '">' + (auto ? "估算" : "自定义") + "</em></div>" +
        '<p class="ws-hrr-hero"><b>' + esc(max) + '</b><span>bpm 最大心率</span><small>静息 ' + esc(rest) + " · 储备 " + esc(res) + " bpm</small></p>" +
        '<div class="ws-hrr-track" aria-hidden="true">' + segs + "</div>" +
        '<div class="ws-hrr-rows">' + rows + "</div>" +
        '<div class="ws-hrr-facts"><span><small>最大心率</small><b>' + esc(max) + ' bpm</b></span>' +
        '<span><small>静息心率</small><b>' + esc(rest) + ' bpm</b></span>' +
        '<span><small>储备</small><b>' + esc(res) + ' bpm</b></span>' +
        '<span><small>来源</small><b>' + esc(source) + "</b></span></div>" +
        (adv ? '<p class="ws-hrr-advice">日常有氧取 60–80% 区间：<b>' + esc(adv[1]) + "~" + esc(adv[2]) + " bpm</b></p>" : "") +
        '<p class="ws-hrr-note">' + esc(tip ? tip[1] : "Karvonen 公式，服用影响心率药物者请遵医嘱") + "</p></div>";
    }
    function renderHrzoneLadder(raw) {
      var text = String(raw);
      var m1 = text.match(/^(\d+) 岁 ｜ 最大心率 (\d+) bpm（220−年龄）$/m);
      var tip = text.match(/^提示：(.+)$/m);
      var zones = [], re = /^(热身|燃脂|有氧|无氧|极限) (\d+)–(\d+) bpm（(\d+)~(\d+)%）$/gm, z;
      while ((z = re.exec(text))) zones.push({ name: z[1], lo: z[2], hi: z[3], a: z[4], b: z[5] });
      if (!m1 || zones.length !== 5) {
        var lsHz = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsHz[0] || raw) + "</p>" +
          (lsHz.length > 1 ? '<p class="result-details">' + esc(lsHz.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var age = m1[1], max = m1[2];
      var rows = zones.map(function (x, i) {
        var on = x.name === "燃脂";
        return '<div class="ws-hrz-row' + (on ? " is-active" : "") + '"><span class="n">' + esc(x.name) + "</span>" +
          '<span class="p">' + esc(x.a) + "~" + esc(x.b) + '%</span>' +
          '<em>' + esc(x.lo) + "–" + esc(x.hi) + " bpm</em></div>";
      }).join("");
      var label = age + " 岁，最大心率 " + max + " bpm，五档区间 " + zones.map(function (x) { return x.name + " " + x.lo + "–" + x.hi; }).join("，");
      return '<div class="ws-hrz" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-hrz-head"><span>最大心率 · 五档区间</span><em>220−年龄</em></div>' +
        '<p class="ws-hrz-hero"><b>' + esc(max) + '</b><span>bpm 最大心率</span><small>' + esc(age) + " 岁 · 按最大心率百分比划分</small></p>" +
        '<div class="ws-hrz-facts"><span><small>年龄</small><b>' + esc(age) + ' 岁</b></span>' +
        '<span><small>最大心率</small><b>' + esc(max) + ' bpm</b></span>' +
        '<span><small>公式</small><b>220−年龄</b></span>' +
        '<span><small>档位</small><b>5 档</b></span></div>' +
        '<div class="ws-hrz-rows">' + rows + "</div>" +
        '<p class="ws-hrz-note">' + esc(tip ? tip[1] : "新手先练燃脂区；长期训练者可改用 208−0.7×年龄") + "</p></div>";
    }
    function renderIdealBand(raw) {
      var text = String(raw);
      var m1 = text.match(/^身高 ([\d.]+) cm$/m);
      var m2 = text.match(/^Broca 理想体重 ([\d.]+) kg$/m);
      var m3 = text.match(/^BMI 18\.5~24 对应 ([\d.]+)~([\d.]+) kg$/m);
      var m4 = text.match(/^BMI 22 对应 ([\d.]+) kg$/m);
      var m5 = text.match(/^注：(.+)$/m);
      if (!m1 || !m2 || !m3 || !m4) {
        var lsIdeal = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsIdeal[0] || raw) + "</p>" +
          (lsIdeal.length > 1 ? '<p class="result-details">' + esc(lsIdeal.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var h = m1[1], broca = m2[1], lo = m3[1], hi = m3[2], w22 = m4[1];
      var pct = parseFloat(hi) > parseFloat(lo) ? (parseFloat(w22) - parseFloat(lo)) / (parseFloat(hi) - parseFloat(lo)) * 100 : 50;
      pct = Math.max(0, Math.min(100, pct));
      var label = "身高 " + h + " cm，Broca 理想体重 " + broca + " kg，BMI 18.5~24 对应 " + lo + "~" + hi + " kg，BMI 22 对应 " + w22 + " kg";
      return '<div class="ws-ideal" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-ideal-head"><span>理想体重 · Broca / BMI</span><em>区间优先</em></div>' +
        '<p class="ws-ideal-hero"><b>' + esc(broca) + '</b><span>kg Broca</span><small>身高 ' + esc(h) + ' cm · BMI 22 点 ' + esc(w22) + ' kg</small></p>' +
        '<div class="ws-ideal-track" aria-hidden="true"><span class="ws-ideal-band"></span><i class="ws-ideal-pin" style="left:' + pct.toFixed(1) + '%"></i></div>' +
        '<div class="ws-ideal-marks"><span>' + esc(lo) + " kg · BMI18.5</span><span>" + esc(w22) + " kg · BMI22</span><span>" + esc(hi) + " kg · BMI24</span></div>" +
        '<div class="ws-ideal-facts"><span><small>身高</small><b>' + esc(h) + ' cm</b></span>' +
        '<span><small>Broca</small><b>' + esc(broca) + ' kg</b></span>' +
        '<span><small>BMI18.5 下限</small><b>' + esc(lo) + ' kg</b></span>' +
        '<span><small>BMI24 上限</small><b>' + esc(hi) + ' kg</b></span>' +
        '<span><small>BMI22 点</small><b>' + esc(w22) + ' kg</b></span></div>' +
        '<p class="ws-ideal-note">' + esc(m5 ? m5[1] : "区间比单点更实用；肌肉量/骨架差异较大") + "</p></div>";
    }
    function renderMacroStack(raw) {
      var text = String(raw);
      var m1 = text.match(/^([\d.]+) kg ｜ 目标 (\d+) kcal$/m);
      var mp = text.match(/^蛋白质 (\d+) g（(\d+) kcal，1\.6g\/kg）$/m);
      var mf = text.match(/^脂肪 (\d+) g（(\d+) kcal，25%）$/m);
      var mc = text.match(/^碳水 (\d+) g（(\d+) kcal）$/m);
      var mpct = text.match(/^占比：蛋白 (\d+)% ｜ 脂肪 (\d+)% ｜ 碳水 (\d+)%$/m);
      var note = text.match(/^注：(.+)$/m);
      if (!m1 || !mp || !mf || !mc || !mpct) {
        var lsMac = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsMac[0] || raw) + "</p>" +
          (lsMac.length > 1 ? '<p class="result-details">' + esc(lsMac.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var w = m1[1], kcal = m1[2];
      var pG = mp[1], pK = mp[2], fG = mf[1], fK = mf[2], cG = mc[1], cK = mc[2];
      var pP = mpct[1], fP = mpct[2], cP = mpct[3];
      var rows = [
        { name: "蛋白质", g: pG, k: pK, p: pP, cls: "p" },
        { name: "脂肪", g: fG, k: fK, p: fP, cls: "f" },
        { name: "碳水", g: cG, k: cK, p: cP, cls: "c" }
      ].map(function (r) {
        return '<div class="ws-mac-row ' + r.cls + '"><span class="n">' + r.name + "</span>" +
          '<span class="g">' + r.g + ' g</span><span class="k">' + r.k + ' kcal</span><span class="p">' + r.p + "%</span>" +
          '<i><b style="width:' + r.p + '%"></b></i></div>';
      }).join("");
      var label = w + " kg，目标 " + kcal + " kcal，蛋白质 " + pG + " g/" + pP + "%，脂肪 " + fG + " g/" + fP + "%，碳水 " + cG + " g/" + cP + "%";
      return '<div class="ws-mac" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-mac-head"><span>三大营养素 · 每日分配</span><em>按目标热量</em></div>' +
        '<p class="ws-mac-hero"><b>' + esc(kcal) + '</b><span>kcal 目标</span><small>' + esc(w) + " kg · 蛋白 1.6 g/kg · 脂肪 25%</small></p>" +
        '<div class="ws-mac-rows">' + rows + "</div>" +
        '<div class="ws-mac-facts"><span><small>体重</small><b>' + esc(w) + ' kg</b></span>' +
        '<span><small>蛋白质</small><b>' + esc(pG) + ' g</b></span>' +
        '<span><small>脂肪</small><b>' + esc(fG) + ' g</b></span>' +
        '<span><small>碳水</small><b>' + esc(cG) + ' g</b></span></div>' +
        '<p class="ws-mac-note">' + esc(note ? note[1] : "增肌可把蛋白提到 1.8-2.2g/kg；减脂保持蛋白、优先减碳水") + "</p></div>";
    }
    function renderOrmRange(raw) {
      var text = String(raw);
      var m1 = text.match(/^举重 ([\d.]+) kg × (\d+) 次 ｜ 1RM 约 ([\d.]+)~([\d.]+) kg$/m);
      var me = text.match(/^1RM（Epley）([\d.]+) kg$/m);
      var mb = text.match(/^1RM（Brzycki）([\d.]+) kg$/m);
      var mr = text.match(/^参考重量：(.+)$/m);
      var md = text.match(/^两公式差 ([\d.]+)%（(.+)）$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !me || !mb || !md) {
        var lsOrm = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsOrm[0] || raw) + "</p>" +
          (lsOrm.length > 1 ? '<p class="result-details">' + esc(lsOrm.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var w = m1[1], r = m1[2], lo = m1[3], hi = m1[4], epley = me[1], brzycki = mb[1], diff = md[1], trust = md[2];
      var good = trust.indexOf("可信") >= 0;
      var refs = (mr ? mr[1] : "").split("，").map(function (x) {
        var t = x.trim().match(/^([\d.]+) kg（(\d+)%）$/);
        return t ? { kg: t[1], pct: t[2] } : null;
      }).filter(Boolean);
      var chips = refs.map(function (x) {
        return '<span class="ws-orm-chip"><small>' + esc(x.pct) + '%</small><b>' + esc(x.kg) + " kg</b></span>";
      }).join("");
      var label = "举重 " + w + " kg × " + r + " 次，1RM " + lo + "~" + hi + " kg，Epley " + epley + "，Brzycki " + brzycki + "，差值 " + diff + "%";
      return '<div class="ws-orm" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-orm-head"><span>1RM · 双公式估算</span><em class="' + (good ? "is-good" : "is-warn") + '">' + esc(trust) + "</em></div>" +
        '<p class="ws-orm-hero"><b>' + esc(lo) + '–' + esc(hi) + '</b><span>kg 1RM 区间</span><small>举重 ' + esc(w) + " kg × " + esc(r) + " 次</small></p>" +
        '<div class="ws-orm-facts"><span><small>举重</small><b>' + esc(w) + ' kg</b></span>' +
        '<span><small>次数</small><b>' + esc(r) + ' 次</b></span>' +
        '<span><small>Epley</small><b>' + esc(epley) + ' kg</b></span>' +
        '<span><small>Brzycki</small><b>' + esc(brzycki) + " kg</b></span></div>" +
        (chips ? '<div class="ws-orm-refs">' + chips + "</div>" : "") +
        '<p class="ws-orm-diff">两公式差 <b>' + esc(diff) + "%</b>（" + esc(trust) + "）</p>" +
        '<p class="ws-orm-note">' + esc(tip ? tip[1] : "公式对 1~10 次较准，>12 次误差增大") + "</p></div>";
    }
    function renderPacePredict(raw) {
      var text = String(raw);
      var m1 = text.match(/^距离 ([\d.]+) km ｜ 用时 (.+)$/m);
      var m2 = text.match(/^配速 ([\d:]+) \/km ｜ 时速 ([\d.]+) km\/h$/m);
      var m3 = text.match(/^预测：5K (.+?) ｜ 10K (.+?) ｜ 半马 (.+?) ｜ 全马 (.+)$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3) {
        var lsPace = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsPace[0] || raw) + "</p>" +
          (lsPace.length > 1 ? '<p class="result-details">' + esc(lsPace.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var dist = m1[1], dur = m1[2], pace = m2[1], speed = m2[2];
      var preds = [
        { name: "5K", t: m3[1] }, { name: "10K", t: m3[2] },
        { name: "半马", t: m3[3] }, { name: "全马", t: m3[4] }
      ].map(function (p) {
        return '<span class="ws-pace-chip"><small>' + p.name + '</small><b>' + esc(p.t) + "</b></span>";
      }).join("");
      var label = "距离 " + dist + " km，用时 " + dur + "，配速 " + pace + " /km，时速 " + speed + " km/h，5K " + m3[1] + "，10K " + m3[2] + "，半马 " + m3[3] + "，全马 " + m3[4];
      return '<div class="ws-pace" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-pace-head"><span>配速 · 距离与用时</span><em>等配速预测</em></div>' +
        '<p class="ws-pace-hero"><b>' + esc(pace) + '</b><span>/km 配速</span><small>距离 ' + esc(dist) + " km · 用时 " + esc(dur) + " · 时速 " + esc(speed) + " km/h</small></p>" +
        '<div class="ws-pace-facts"><span><small>距离</small><b>' + esc(dist) + ' km</b></span>' +
        '<span><small>用时</small><b>' + esc(dur) + '</b></span>' +
        '<span><small>配速</small><b>' + esc(pace) + ' /km</b></span>' +
        '<span><small>时速</small><b>' + esc(speed) + ' km/h</b></span></div>' +
        '<div class="ws-pace-preds">' + preds + "</div>" +
        '<p class="ws-pace-note">' + esc(tip ? tip[1] : "按等配速估算，实际受坡度/天气/补给影响") + "</p></div>";
    }
    function renderPregainBand(raw) {
      var text = String(raw);
      var m1 = text.match(/^孕前 BMI ([\d.]+)（(.+)）$/m);
      var m2 = text.match(/^孕周 (\d+)（(.+)）$/m);
      var m3 = text.match(/^全孕期推荐增重 ([\d.]+)~([\d.]+) kg$/m);
      var m4 = text.match(/^当前周参考 ([\d.]+)~([\d.]+) kg$/m);
      var m5 = text.match(/^增重速度：(.+)$/m);
      var m6 = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3 || !m4) {
        var lsPg = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsPg[0] || raw) + "</p>" +
          (lsPg.length > 1 ? '<p class="result-details">' + esc(lsPg.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var bmi = m1[1], cat = m1[2], wk = m2[1], stage = m2[2], lo = m3[1], hi = m3[2], clo = m4[1], chi = m4[2];
      var curPct = parseFloat(hi) > 0 ? Math.min(100, parseFloat(chi) / parseFloat(hi) * 100) : 0;
      var label = "孕前 BMI " + bmi + "（" + cat + "），孕周 " + wk + "（" + stage + "），全孕期推荐 " + lo + "~" + hi + " kg，当前周参考 " + clo + "~" + chi + " kg";
      return '<div class="ws-pg" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-pg-head"><span>孕期增重 · 推荐区间</span><em>' + esc(cat) + "</em></div>" +
        '<p class="ws-pg-hero"><b>' + esc(lo) + '–' + esc(hi) + '</b><span>kg 全孕期</span><small>孕周 ' + esc(wk) + " · " + esc(stage) + "</small></p>" +
        '<div class="ws-pg-track" aria-hidden="true"><span class="ws-pg-band"></span><i class="ws-pg-pin" style="left:' + curPct.toFixed(1) + '%"></i></div>' +
        '<div class="ws-pg-marks"><span>0 kg</span><span>当前周参考 ' + esc(clo) + "~" + esc(chi) + ' kg</span><span>' + esc(hi) + ' kg</span></div>' +
        '<div class="ws-pg-facts"><span><small>孕前 BMI</small><b>' + esc(bmi) + "</b></span>" +
        '<span><small>孕周</small><b>' + esc(wk) + " 周</b></span>" +
        '<span><small>阶段</small><b>' + esc(stage) + "</b></span>" +
        '<span><small>当前周参考</small><b>' + esc(clo) + "~" + esc(chi) + " kg</b></span></div>" +
        '<p class="ws-pg-speed">' + esc(m5 ? m5[1] : "中晚孕期约 0.3~0.5 kg/周") + "</p>" +
        '<p class="ws-pg-note">' + esc(m6 ? m6[1] : "个体差异大，请以产检医生评估为准") + "</p></div>";
    }
    function renderProteinDaily(raw) {
      var text = String(raw);
      var m1 = text.match(/^([\d.]+) kg ｜ 系数 ([\d.]+)（(.+)）$/m);
      var m2 = text.match(/^每日蛋白质 (\d+) g（区间 (\d+)~(\d+) g）$/m);
      var m3 = text.match(/^三餐参考：早 (\d+) g ｜ 午 (\d+) g ｜ 晚 (\d+) g$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3) {
        var lsPr = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsPr[0] || raw) + "</p>" +
          (lsPr.length > 1 ? '<p class="result-details">' + esc(lsPr.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var w = m1[1], f = m1[2], level = m1[3], target = m2[1], lo = m2[2], hi = m2[3];
      var meals = [
        { n: "早餐", g: m3[1] }, { n: "午餐", g: m3[2] }, { n: "晚餐", g: m3[3] }
      ].map(function (x) {
        return '<span class="ws-pr-chip"><small>' + x.n + '</small><b>' + x.g + " g</b></span>";
      }).join("");
      var label = w + " kg，系数 " + f + "（" + level + "），每日蛋白质 " + target + " g，区间 " + lo + "~" + hi + " g，三餐 " + m3[1] + "/" + m3[2] + "/" + m3[3] + " g";
      return '<div class="ws-pr" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-pr-head"><span>每日蛋白质 · 目标与分配</span><em>' + esc(level) + " · 系数 " + esc(f) + "</em></div>" +
        '<p class="ws-pr-hero"><b>' + esc(target) + '</b><span>g / 天</span><small>' + esc(w) + " kg × " + esc(f) + " · 区间 " + esc(lo) + "~" + esc(hi) + " g</small></p>" +
        '<div class="ws-pr-facts"><span><small>体重</small><b>' + esc(w) + ' kg</b></span>' +
        '<span><small>系数</small><b>' + esc(f) + "</b></span>" +
        '<span><small>区间下限</small><b>' + esc(lo) + ' g</b></span>' +
        '<span><small>区间上限</small><b>' + esc(hi) + ' g</b></span></div>' +
        '<div class="ws-pr-meals">' + meals + "</div>" +
        '<p class="ws-pr-note">' + esc(tip ? tip[1] : "区间按 ±0.2 g/kg 估算，肾病患者请遵医嘱") + "</p></div>";
    }
    function renderSittingBreak(raw) {
      var text = String(raw);
      var m1 = text.match(/^久坐 ([\d.]+) 小时（(良好|一般|偏高|高)）$/m);
      var m2 = text.match(/^建议起身：每 45~60 分钟 1 次（约 (\d+)~(\d+) 次\/天）$/m);
      var m3 = text.match(/^抵消活动：每日中等强度 (\d+) 分钟（按每小时 5 分钟）$/m);
      var m4 = text.match(/^步数目标：(.+)$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3) {
        var lsSit = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsSit[0] || raw) + "</p>" +
          (lsSit.length > 1 ? '<p class="result-details">' + esc(lsSit.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var h = m1[1], level = m1[2], lo = m2[1], hi = m2[2], offset = m3[1], steps = m4 ? m4[1] : "6000~8000 步";
      var cl = level === "良好" ? "good" : level === "一般" ? "mid" : level === "偏高" ? "high" : "bad";
      var label = "久坐 " + h + " 小时（" + level + "），建议起身约 " + lo + "~" + hi + " 次/天，抵消活动 " + offset + " 分钟，步数目标 " + steps;
      return '<div class="ws-sit" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-sit-head"><span>久坐 · 起身建议</span><em class="is-' + cl + '">' + esc(level) + "</em></div>" +
        '<p class="ws-sit-hero"><b>' + esc(lo) + '–' + esc(hi) + '</b><span>次 / 天 起身</span><small>久坐 ' + esc(h) + " 小时 · 每 45~60 分钟 1 次" + "</small></p>" +
        '<div class="ws-sit-facts"><span><small>久坐</small><b>' + esc(h) + ' 小时</b></span>' +
        '<span><small>分级</small><b>' + esc(level) + "</b></span>" +
        '<span><small>抵消活动</small><b>' + esc(offset) + ' 分钟</b></span>' +
        '<span><small>步数目标</small><b>' + esc(steps) + "</b></span></div>" +
        '<p class="ws-sit-note">' + esc(tip ? tip[1] : "连续久坐 >90 分钟风险升高，设闹钟提醒") + "</p></div>";
    }
    function renderSodiumCap(raw) {
      var text = String(raw);
      var m1 = text.match(/^食盐 ([\d.]+) g（约 ([\d.]+) 茶匙）$/m);
      var m2 = text.match(/^钠 (\d+) mg$/m);
      var m3 = text.match(/^占每日上限（2000 mg）(\d+)%（(适宜|临界|超量)）$/m);
      var m4 = text.match(/^≈ 酱油 ([\d.]+) ml（按 150 mg 钠\/ml）$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3) {
        var lsNa = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsNa[0] || raw) + "</p>" +
          (lsNa.length > 1 ? '<p class="result-details">' + esc(lsNa.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var salt = m1[1], tsp = m1[2], mg = m2[1], pct = m3[1], level = m3[2], soy = m4 ? m4[1] : "";
      var cl = level === "适宜" ? "ok" : level === "临界" ? "edge" : "over";
      var fill = Math.min(100, parseFloat(pct) / 2);
      var label = "食盐 " + salt + " g，钠 " + mg + " mg，占每日上限 " + pct + "%（" + level + "），约酱油 " + soy + " ml";
      return '<div class="ws-na" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-na-head"><span>食盐 · 钠含量与上限</span><em class="is-' + cl + '">' + esc(level) + "</em></div>" +
        '<p class="ws-na-hero"><b>' + esc(mg) + '</b><span>mg 钠</span><small>食盐 ' + esc(salt) + " g · 约 " + esc(tsp) + " 茶匙</small></p>" +
        '<div class="ws-na-track" aria-hidden="true"><span class="ws-na-fill" style="width:' + fill.toFixed(1) + '%"></span><i class="ws-na-limit" style="left:50%"></i></div>' +
        '<div class="ws-na-marks"><span>0</span><span>100% 上限</span><span>200%</span></div>' +
        '<div class="ws-na-facts"><span><small>食盐</small><b>' + esc(salt) + ' g</b></span>' +
        '<span><small>茶匙</small><b>' + esc(tsp) + ' 茶匙</b></span>' +
        '<span><small>上限占比</small><b>' + esc(pct) + '%</b></span>' +
        '<span><small>酱油等价</small><b>' + esc(soy) + " ml</b></span></div>" +
        '<p class="ws-na-note">' + esc(tip ? tip[1] : "中国居民膳食建议每日食盐 ≤5 g（钠 ≤2000 mg）") + "</p></div>";
    }
    function renderStepsRoute(raw) {
      var text = String(raw);
      var m1 = text.match(/^步数 (\d+) ｜ 体重 ([\d.]+) kg ｜ 步幅 ([\d.]+) cm$/m);
      var m2 = text.match(/^距离 ([\d.]+) km$/m);
      var m3 = text.match(/^消耗约 (\d+) kcal$/m);
      var m4 = text.match(/^≈ 米饭 ([\d.]+) 碗 ｜ ≈ 香蕉 ([\d.]+) 根$/m);
      var m5 = text.match(/^步数分级 (偏少|一般|达标|活跃)（.+）$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3 || !m5) {
        var lsSt = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsSt[0] || raw) + "</p>" +
          (lsSt.length > 1 ? '<p class="result-details">' + esc(lsSt.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var steps = m1[1], kg = m1[2], stride = m1[3], dist = m2[1], kcal = m3[1], level = m5[1];
      var rice = m4 ? m4[1] : "", banana = m4 ? m4[2] : "";
      var cl = level === "偏少" ? "low" : level === "一般" ? "edge" : "ok";
      var fill = Math.min(100, parseFloat(steps) / 12000 * 100);
      var label = "步数 " + steps + " 步，距离 " + dist + " km，消耗约 " + kcal + " kcal，米饭 " + rice + " 碗、香蕉 " + banana + " 根，分级 " + level;
      return '<div class="ws-step" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-step-head"><span>步数 · 距离与热量</span><em class="is-' + cl + '">' + esc(level) + "</em></div>" +
        '<p class="ws-step-hero"><b>' + esc(dist) + '</b><span>km 距离</span><small>' + esc(steps) + " 步 · 步幅 " + esc(stride) + " cm · 体重 " + esc(kg) + " kg</small></p>" +
        '<div class="ws-step-track" aria-hidden="true"><span class="ws-step-fill" style="width:' + fill.toFixed(1) + '%"></span><i class="ws-step-mark" style="left:41.7%"></i><i class="ws-step-mark" style="left:66.7%"></i><i class="ws-step-mark" style="left:100%"></i></div>' +
        '<div class="ws-step-marks"><span>0</span><span>5k</span><span>8k</span><span>12k</span></div>' +
        '<div class="ws-step-burn"><span class="ws-step-kcal"><small>消耗</small><b>' + esc(kcal) + "</b> kcal</span>" +
        '<span class="ws-step-food"><span><small>≈ 米饭</small><b>' + esc(rice) + '</b> 碗</span><span><small>≈ 香蕉</small><b>' + esc(banana) + "</b> 根</span></span></div>" +
        '<div class="ws-step-facts"><span><small>步数</small><b>' + esc(steps) + ' 步</b></span><span><small>体重</small><b>' + esc(kg) + ' kg</b></span><span><small>步幅</small><b>' + esc(stride) + " cm</b></span></div>" +
        '<p class="ws-step-note">' + esc(tip ? tip[1] : "按步行估算，速度与地形会影响实际消耗") + "</p></div>";
    }
    function renderWaterCylinder(raw) {
      var text = String(raw);
      var m1 = text.match(/^([\d.]+) kg ｜ 运动 ([\d.]+) 分钟$/m);
      var m2 = text.match(/^建议饮水 (\d+) ml\/天（约 ([\d.]+) L）$/m);
      var m3 = text.match(/^参考区间 (\d+)~(\d+) ml（±15%）｜约 (\d+) 杯（250ml）$/m);
      var m4 = text.match(/^构成：(.+)$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3) {
        var lsWt = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsWt[0] || raw) + "</p>" +
          (lsWt.length > 1 ? '<p class="result-details">' + esc(lsWt.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var kg = m1[1], min = m1[2], ml = m2[1], l = m2[2], lo = m3[1], hi = m3[2], cups = m3[3];
      var formula = m4 ? m4[1] : (kg + " kg × 35 ml + " + min + " 分钟 × 12 ml");
      var fill = Math.min(100, parseFloat(ml) / 4000 * 100);
      var label = "体重 " + kg + " kg，运动 " + min + " 分钟，建议饮水 " + ml + " ml（约 " + l + " L），参考区间 " + lo + "~" + hi + " ml，约 " + cups + " 杯 250ml";
      return '<div class="ws-water" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-water-head"><span>饮水 · 每日建议量</span><em>≈ ' + esc(cups) + " 杯</em></div>" +
        '<div class="ws-water-body"><div class="ws-water-tankwrap" aria-hidden="true">' +
        '<div class="ws-water-tank"><div class="ws-water-fill" style="height:' + fill.toFixed(1) + '%"></div><i class="ws-water-mark" style="bottom:50%"></i><i class="ws-water-mark" style="bottom:75%"></i><i class="ws-water-mark" style="bottom:100%"></i></div>' +
        '<div class="ws-water-ticks"><span>4L</span><span>3L</span><span>2L</span><span>0</span></div></div>' +
        '<div class="ws-water-side"><p class="ws-water-hero"><b>' + esc(ml) + '</b><span>ml / 天</span><small>约 ' + esc(l) + " L · 建议总量</small></p>" +
        '<div class="ws-water-range"><small>参考区间 ±15%</small><b>' + esc(lo) + " ~ " + esc(hi) + ' ml</b></div>' +
        '<div class="ws-water-facts"><span><small>体重</small><b>' + esc(kg) + ' kg</b></span><span><small>运动</small><b>' + esc(min) + ' 分钟</b></span><span><small>杯数</small><b>' + esc(cups) + " 杯</b></span></div></div></div>" +
        '<p class="ws-water-formula">构成：' + esc(formula) + "</p>" +
        '<p class="ws-water-note">' + esc(tip ? tip[1] : "高温、哺乳期需额外增加；分次小口喝") + "</p></div>";
    }
    function renderWaterTimeline(raw) {
      var text = String(raw);
      var m1 = text.match(/^每日目标 (\d+) ml（([\d.]+) kg × 35 ml）｜约 (\d+) 杯（250ml）$/m);
      var list = [];
      var re = /^(\d{2}:\d{2}(?:（次日）)?)\s{2}(\S+)\s{2}(\d+) ml$/gm;
      var mm;
      while ((mm = re.exec(text))) { list.push({ time: mm[1], label: mm[2], ml: mm[3] }); }
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || list.length < 6) {
        var lsWp = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsWp[0] || raw) + "</p>" +
          (lsWp.length > 1 ? '<p class="result-details">' + esc(lsWp.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var total = m1[1], kg = m1[2], cups = m1[3], per = list[0].ml;
      var label = "体重 " + kg + " kg，每日目标 " + total + " ml，约 " + cups + " 杯，起床后 " + list[0].time + " 起每 2 小时 " + per + " ml";
      return '<div class="ws-waterplan" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-waterplan-head"><span>饮水 · 分时段计划</span><em>≈ ' + esc(cups) + " 杯</em></div>" +
        '<p class="ws-waterplan-hero"><b>' + esc(total) + '</b><span>ml / 天</span><small>' + esc(kg) + " kg × 35 ml · 每 2 小时 " + esc(per) + " ml</small></p>" +
        '<ol class="ws-waterplan-slots">' + list.map(function (x) {
          return '<li><span class="ws-waterplan-time">' + esc(x.time) + '</span><span class="ws-waterplan-label">' + esc(x.label) + '</span><b>' + esc(x.ml) + " ml</b></li>";
        }).join("") + "</ol>" +
        '<div class="ws-waterplan-facts"><span><small>体重</small><b>' + esc(kg) + ' kg</b></span><span><small>目标</small><b>' + esc(total) + ' ml</b></span><span><small>每段</small><b>' + esc(per) + ' ml</b></span><span><small>杯数</small><b>' + esc(cups) + " 杯</b></span></div>" +
        '<p class="ws-waterplan-note">' + esc(tip ? tip[1] : "运动或高温额外补充，睡前少量以免夜起") + "</p></div>";
    }
    function renderWhtrBand(raw) {
      var text = String(raw);
      var m1 = text.match(/^腰 ([\d.]+) cm ｜ 高 ([\d.]+) cm$/m);
      var m2 = text.match(/^腰高比 ([\d.]+)（(.+)）$/m);
      var m3 = text.match(/^参考：(.+)$/m);
      var m4 = text.match(/^腰臀比 ([\d.]+)（(.+)）$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2) {
        var lsWh = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsWh[0] || raw) + "</p>" +
          (lsWh.length > 1 ? '<p class="result-details">' + esc(lsWh.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var waist = m1[1], height = m1[2], ratio = m2[1], level = m2[2];
      var hip = m4 ? m4[1] : "", hipRef = m4 ? m4[2] : "";
      var cl = level === "偏低" ? "low" : level === "正常" ? "ok" : level.indexOf("高（") === 0 ? "over" : "edge";
      var pin = Math.max(0, Math.min(100, (parseFloat(ratio) - 0.3) / 0.4 * 100));
      var label = "腰围 " + waist + " cm，身高 " + height + " cm，腰高比 " + ratio + "，分级 " + level + (hip ? "，腰臀比 " + hip : "");
      var hipBlock = hip ? '<div class="ws-whtr-hip"><small>腰臀比</small><b>' + esc(hip) + '</b><span>' + esc(hipRef) + "</span></div>" : "";
      return '<div class="ws-whtr" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-whtr-head"><span>腰高比 · WHtR</span><em class="is-' + cl + '">' + esc(level) + "</em></div>" +
        '<p class="ws-whtr-hero"><b>' + esc(ratio) + '</b><span>腰高比</span><small>腰 ' + esc(waist) + " cm · 高 " + esc(height) + " cm</small></p>" +
        '<div class="ws-whtr-track" aria-hidden="true"><span class="ws-whtr-zone z-low"></span><span class="ws-whtr-zone z-ok"></span><span class="ws-whtr-zone z-edge"></span><span class="ws-whtr-zone z-over"></span><i class="ws-whtr-pin" style="left:' + pin.toFixed(1) + '%"></i></div>' +
        '<div class="ws-whtr-ticks"><span>0.3</span><span>0.4</span><span>0.5</span><span>0.6</span><span>0.7</span></div>' +
        '<div class="ws-whtr-facts"><span><small>腰围</small><b>' + esc(waist) + ' cm</b></span><span><small>身高</small><b>' + esc(height) + ' cm</b></span><span><small>腰高比</small><b>' + esc(ratio) + "</b></span></div>" +
        hipBlock +
        '<p class="ws-whtr-ref">参考：' + esc(m3 ? m3[1] : "<0.5 健康目标（WHO）；≥0.5 需关注，≥0.6 风险显著") + "</p>" +
        '<p class="ws-whtr-note">' + esc(tip ? tip[1] : "仅作筛查参考，不能替代医学诊断") + "</p></div>";
    }
    function renderSleepDebtBars(raw) {
      var text = String(raw);
      var m1 = text.match(/^记录 (\d+) 天 ｜ ([\d.]+)~([\d.]+) 小时$/m);
      var m2 = text.match(/^平均 ([\d.]+) 小时（目标 8）$/m);
      var m3d = text.match(/^累计睡眠债 ([\d.]+) 小时（(.+)）$/m);
      var m3s = text.match(/^累计盈余 ([\d.]+) 小时（充足）$/m);
      var m4 = text.match(/^达标 (\d+)\/(\d+) 天（≥8 小时）$/m);
      var m5 = text.match(/^(建议：.+)$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || (!m3d && !m3s) || !m4) {
        var lsSd = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsSd[0] || raw) + "</p>" +
          (lsSd.length > 1 ? '<p class="result-details">' + esc(lsSd.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var days = m1[1], min = m1[2], max = m1[3], avg = m2[1], enough = m4[1], total = m4[2];
      var level = m3d ? m3d[2] : "充足", surplus = m3s ? m3s[1] : "", debt = m3d ? m3d[1] : "";
      var debtLabel = m3d ? "睡眠债" : "盈余", debtValue = (m3d ? debt : surplus) + " 小时";
      var cl = level === "充足" ? "ok" : level === "轻度" ? "edge" : "over";
      var ta = document.getElementById("ff_v");
      var vals = [];
      if (ta) { vals = String(ta.value).split(/[\s,，]+/).filter(Boolean).map(Number).filter(function (n) { return isFinite(n) && n >= 0 && n <= 24; }); }
      if (vals.length > 31) { vals = vals.slice(0, 31); }
      var bars = vals.map(function (v) { return '<span class="ws-debt-bar' + (v >= 8 ? " is-ok" : "") + '" style="height:' + Math.min(100, v / 12 * 100).toFixed(1) + '%"></span>'; }).join("");
      var label = "记录 " + days + " 天，平均 " + avg + " 小时，" + (m3d ? "累计睡眠债 " + debt + " 小时（" + level + "）" : "累计盈余 " + surplus + " 小时（充足）") + "，达标 " + enough + "/" + total + " 天";
      return '<div class="ws-debt" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-debt-head"><span>睡眠 · 债务与达标</span><em class="is-' + cl + '">' + esc(level) + "</em></div>" +
        '<p class="ws-debt-hero"><b>' + esc(avg) + '</b><span>小时 / 天</span><small>记录 ' + esc(days) + " 天 · 范围 " + esc(min) + "~" + esc(max) + " 小时（目标 8）</small></p>" +
        '<div class="ws-debt-bars" aria-hidden="true">' + bars + '<i class="ws-debt-target" style="bottom:66.7%"></i></div>' +
        '<div class="ws-debt-legend"><span>0h</span><span>8h 目标</span><span>12h+</span></div>' +
        '<div class="ws-debt-facts"><span><small>平均</small><b>' + esc(avg) + ' 小时</b></span><span><small>达标</small><b>' + esc(enough) + "/" + esc(total) + ' 天</b></span><span><small>' + debtLabel + '</small><b>' + esc(debtValue) + '</b></span><span><small>范围</small><b>' + esc(min) + "~" + esc(max) + " 小时</b></span></div>" +
        '<p class="ws-debt-advice">' + esc(m5 ? m5[1] : "建议：保持规律作息") + "</p>" +
        '<p class="ws-debt-note">' + esc(tip ? tip[1] : "按 8 小时目标估算，个体需求有差异") + "</p></div>";
    }
    function renderSleepNeedRail(raw) {
      var text = String(raw);
      var m1 = text.match(/^年龄 ([\d.]+) 岁（(.+)）$/m);
      var m2 = text.match(/^建议睡眠 (.+) 小时$/m);
      var m3 = text.match(/^作息建议：(.+)$/m);
      var m4 = text.match(/^小睡：(.+)$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2) {
        var lsSn = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsSn[0] || raw) + "</p>" +
          (lsSn.length > 1 ? '<p class="result-details">' + esc(lsSn.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var age = m1[1], group = m1[2], range = m2[1];
      var groups = [["学龄前 <6", "10~13"], ["学龄 6~13", "9~11"], ["青少年 14~17", "8~10"], ["成人 18~64", "7~9"], ["老年 ≥65", "7~8"]];
      var chips = groups.map(function (g) {
        var active = group === g[0];
        return '<span class="ws-sneed-chip' + (active ? " is-active" : "") + '"><small>' + esc(g[0]) + '</small><b>' + esc(g[1]) + "</b></span>";
      }).join("");
      var label = "年龄 " + age + " 岁，" + group + "，建议睡眠 " + range + " 小时";
      return '<div class="ws-sneed" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-sneed-head"><span>睡眠 · 年龄建议</span><em>' + esc(group) + "</em></div>" +
        '<p class="ws-sneed-hero"><b>' + esc(range) + '</b><span>小时 / 天</span><small>年龄 ' + esc(age) + " 岁 · " + esc(group) + "</small></p>" +
        '<div class="ws-sneed-rail" aria-hidden="true">' + chips + "</div>" +
        '<div class="ws-sneed-advice"><p><small>作息</small>' + esc(m3 ? m3[1] : "固定起床时间，周末波动 ≤1 小时") + '</p><p><small>小睡</small>' + esc(m4 ? m4[1] : "午间 20~30 分钟，避免傍晚后小睡") + "</p></div>" +
        '<p class="ws-sneed-note">' + esc(tip ? tip[1] : "长期失眠或白天嗜睡请就医") + "</p></div>";
    }
    function renderTdeeTriptych(raw) {
      var text = String(raw);
      var m1 = text.match(/^(男|女) ｜ ([\d.]+) kg ｜ ([\d.]+) cm ｜ ([\d.]+) 岁 ｜ (\S+) ×([\d.]+)$/m);
      var m2 = text.match(/^每日消耗 TDEE (\d+) kcal（BMR (\d+)）$/m);
      var m3 = text.match(/^减脂 (\d+) kcal（-400）｜维持 (\d+) kcal｜增肌 (\d+) kcal（\+300）$/m);
      var m4 = text.match(/^活动系数 ([\d.]+)=(.+)$/m);
      var tip = text.match(/^提示：(.+)$/m);
      if (!m1 || !m2 || !m3) {
        var lsTd = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsTd[0] || raw) + "</p>" +
          (lsTd.length > 1 ? '<p class="result-details">' + esc(lsTd.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var sex = m1[1], w = m1[2], h = m1[3], age = m1[4], actShort = m1[5], af = m1[6];
      var tdee = m2[1], bmr = m2[2], cut = m3[1], keep = m3[2], gain = m3[3];
      var actFull = m4 ? m4[2] : actShort;
      var label = sex + " " + w + " kg，TDEE " + tdee + " kcal，BMR " + bmr + " kcal，减脂 " + cut + "、维持 " + keep + "、增肌 " + gain;
      return '<div class="ws-tdee" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-tdee-head"><span>消耗 · TDEE 与目标</span><em>' + esc(actShort) + "</em></div>" +
        '<p class="ws-tdee-hero"><b>' + esc(tdee) + '</b><span>kcal / 天</span><small>BMR ' + esc(bmr) + " kcal · " + esc(sex) + " " + esc(w) + " kg / " + esc(h) + " cm / " + esc(age) + " 岁</small></p>" +
        '<div class="ws-tdee-grid">' +
        '<div class="ws-tdee-card is-cut"><small>减脂</small><b>' + esc(cut) + '</b><span>-400 kcal</span></div>' +
        '<div class="ws-tdee-card is-base"><small>维持</small><b>' + esc(keep) + '</b><span>TDEE</span></div>' +
        '<div class="ws-tdee-card is-gain"><small>增肌</small><b>' + esc(gain) + '</b><span>+300 kcal</span></div></div>' +
        '<p class="ws-tdee-act">活动系数 ' + esc(af) + " · " + esc(actFull) + "</p>" +
        '<div class="ws-tdee-facts"><span><small>性别</small><b>' + esc(sex) + '</b></span><span><small>体重</small><b>' + esc(w) + ' kg</b></span><span><small>BMR</small><b>' + esc(bmr) + ' kcal</b></span><span><small>活动系数</small><b>' + esc(af) + "</b></span></div>" +
        '<p class="ws-tdee-note">' + esc(tip ? tip[1] : "Mifflin-St Jeor × 活动系数，估算值 ±10%") + "</p></div>";
    }
    function renderCrc16Frame(raw) {
      var text = String(raw);
      var m = text.match(/^CRC16\/MODBUS\s*([0-9A-Fa-f]{4})\s*\n高字节在前\s*([0-9A-Fa-f]{2})\s+([0-9A-Fa-f]{2})\s*\n十进制\s*(\d+)/);
      if (!m || (m[2] + m[3]).toUpperCase() !== m[1].toUpperCase()) {
        var lsC16 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsC16[0] || raw) + "</p>" +
          (lsC16.length > 1 ? '<p class="result-details">' + esc(lsC16.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toUpperCase(), hi = m[2].toUpperCase(), lo = m[3].toUpperCase(), decimal = m[4];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      var label = "CRC16/MODBUS " + hex + "，十进制 " + decimal + "，高字节在前 " + hi + " " + lo +
        "，RTU 低字节先发 " + lo + " " + hi + "，输入 " + bytes + " 字节";
      return '<div class="ws-crc16" role="img" aria-label="' + esc(label) + '">' +
        '<div class="ws-crc16-head"><span>CRC16/MODBUS</span>' + (standard ? "<em>标准样本 check</em>" : "<em>UTF-8 文本</em>") + "</div>" +
        '<p class="ws-crc16-main"><code>' + hex + "</code><span>十进制 <b>" + esc(decimal) + "</b></span></p>" +
        '<p class="ws-crc16-facts"><span>UTF-8 <b>' + bytes + "</b> 字节</span><span>init <b>0xFFFF</b></span><span>poly <b>0xA001</b></span></p>" +
        '<div class="ws-crc16-orders">' +
        '<div class="ws-crc16-order"><small>数值展示 · 高字节在前</small><p><code>' + hi + "</code><code>" + lo + "</code></p><em>raw 原文顺序</em></div>" +
        '<div class="ws-crc16-order rtu"><small>Modbus RTU · 低字节先发</small><p><code>' + lo + '</code><span aria-hidden="true">→</span><code>' + hi + "</code></p><em>线上 CRC 发送顺序</em></div>" +
        "</div>" +
        '<p class="ws-crc16-note">仅计算 CRC 校验值，不包含设备地址、功能码或寄存器数据；本工具不拼装完整报文。</p></div>';
    }
    function renderHashAllLedger(raw) {
      var text = String(raw);
      var bm = text.match(/UTF-8 字节:\s*(\d+)/);
      if (!bm) return '<pre class="result-code"><code>' + esc(text) + "</code></pre>";
      var tail = text.slice(bm.index + bm[0].length);
      var defs = [["MD5", 128, "摘要"], ["SHA-1", 160, "摘要"], ["SHA-256", 256, "摘要"], ["SHA-512", 512, "摘要"], ["CRC32", 32, "校验和"]];
      var rows = [];
      defs.forEach(function (d) {
        var re = new RegExp("(?:^|\\n)" + d[0].replace("-", "\\-") + ":\\s*([0-9a-fA-F]+)");
        var m = tail.match(re);
        if (m) rows.push({ name: d[0], bits: d[1], kind: d[2], hex: m[1] });
      });
      if (rows.length !== 5) return '<pre class="result-code"><code>' + esc(text) + "</code></pre>";
      var body = rows.map(function (r) {
        return '<div class="ws-hall-row' + (r.name === "CRC32" ? " crc" : "") + '" role="listitem">' +
          '<span class="ws-hall-name"><b>' + r.name + '</b><small>' + r.bits + " 位 · " + r.kind + "</small></span>" +
          '<code class="ws-hall-hex">' + esc(r.hex) + "</code></div>";
      }).join("");
      return '<div class="ws-hall" role="list" aria-label="五种哈希结果，UTF-8 ' + esc(bm[1]) + ' 字节，MD5/SHA-1 为兼容用途，CRC32 为校验和">' +
        '<p class="ws-hall-bytes">UTF-8 <b>' + esc(bm[1]) + "</b> 字节 · 完整 HEX，可整段复制</p>" + body +
        '<p class="ws-hall-note">MD5 / SHA-1 仅用于兼容与快速校验，不再适合安全场景；SHA-256 / SHA-512 为当前推荐摘要，CRC32 是 32 位校验和。</p></div>';
    }
    function renderAdlerSplit(raw) {
      var text = String(raw);
      var m = text.match(/^输入字节\s*(\d+)\s*\nAdler-32:\s*([0-9a-fA-F]{8})\s*\n十进制:\s*(\d+)\s*\n提示：\s*(.+)$/m);
      if (!m) {
        var lsAd = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsAd[0] || raw) + "</p>" +
          (lsAd.length > 1 ? '<p class="result-details">' + esc(lsAd.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var bytes = m[1], hex = m[2].toUpperCase(), decimal = m[3], note = m[4];
      var value = parseInt(hex, 16) >>> 0;
      var a = value & 0xffff, b = (value >>> 16) & 0xffff;
      function h16(n) { return n.toString(16).toUpperCase().padStart(4, "0"); }
      return '<div class="ws-adler" role="img" aria-label="Adler-32 ' + hex + '，十进制 ' + decimal + '，A ' + a + '，B ' + b + '">' +
        '<p class="ws-adler-main"><code>' + hex + "</code><span>十进制 " + esc(decimal) + "</span><span>" + bytes + " 字节</span></p>" +
        '<div class="ws-adler-parts"><span class="a"><small>A · 低 16 位</small><b>' + h16(a) + '</b><em>' + a + "</em></span>" +
        '<span class="b"><small>B · 高 16 位</small><b>' + h16(b) + '</b><em>' + b + "</em></span></div>" +
        '<p class="ws-adler-note">' + esc(note) + " · 模数 65521</p></div>";
    }
    function renderHashBatchRows(raw) {
      var text = String(raw);
      if (/^请输入至少一条文本/.test(text)) {
        return '<p class="result-primary">请输入至少一条文本</p>' +
          '<p class="result-details">算法由上方下拉框选择；每行一条文本，空行会自动忽略。</p>';
      }
      if (/^参数无效/.test(text)) {
        return '<p class="result-primary">参数无效</p><p class="result-details">' + esc(text) + "</p>";
      }
      var lines = text.split(/\r?\n/);
      var rows = [];
      for (var i = 0; i < lines.length; i++) {
        var m = lines[i].match(/^([0-9a-f]{12})  (.*)$/);
        if (m) rows.push({ hash: m[1], text: m[2] });
      }
      var cm = text.match(/共\s*(\d+)\s*条（显示前\s*12\s*位）/);
      if (!rows.length || !cm) {
        return '<pre class="result-code"><code>' + esc(text) + "</code></pre>";
      }
      var algEl = document.getElementById("ff_alg");
      var alg = "HASH";
      if (algEl) {
        var algOp = algEl.options && algEl.options[algEl.selectedIndex];
        alg = (algOp && algOp.textContent ? algOp.textContent : algEl.value).trim().toUpperCase();
      }
      var body = rows.map(function (r, i) {
        return '<div class="ws-hb-row" role="row"><span class="ws-hb-index" role="cell">' + String(i + 1).padStart(2, "0") + '</span>' +
          '<span class="ws-hb-text" role="cell">' + esc(r.text) + '</span>' +
          '<code class="ws-hb-hash" role="cell">' + esc(r.hash) + "</code></div>";
      }).join("");
      return '<div class="ws-hbatch" role="table" aria-label="批量哈希结果，算法 ' + esc(alg) + "，共 " + esc(cm[1]) + ' 条，仅显示前 12 位">' +
        '<div class="ws-hb-head" role="row"><span>#</span><span>原文摘要（最多 40 字）</span><span>哈希前 12 位</span></div>' + body +
        '<p class="ws-hb-facts"><span>共 <b>' + esc(cm[1]) + "</b> 条</span><span>" + esc(alg) + "</span><span>仅显示前 12 位，非完整哈希</span></p>" +
        '<p class="ws-hb-note">每行按 trim 后的原文计算，空行忽略；超过 40 字只展示前 40 字。需要完整 32/40/64 位哈希请使用对应单算法页面。</p></div>';
    }
    function renderHashCrcSeal(raw) {
      var text = String(raw);
      var m = text.match(/^CRC-8\/ATM\s*([0-9A-Fa-f]{2})\s*\n十进制\s*(\d+)/m);
      if (!m) {
        var lsHc = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsHc[0] || raw) + "</p>" +
          (lsHc.length > 1 ? '<p class="result-details">' + esc(lsHc.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toUpperCase(), decimal = m[2];
      var inputEl = document.getElementById("ff_value");
      var inputText = inputEl ? String(inputEl.value) : "";
      var bytes = Array.from(new TextEncoder().encode(inputText)).length;
      var standard = inputText === "123456789";
      return '<div class="ws-hcrc" role="img" aria-label="CRC-8 ATM 校验值 ' + hex + '，十进制 ' + decimal + '，输入 ' + bytes + ' 字节">' +
        '<div class="ws-hcrc-seal"><small>CRC-8/ATM</small><b>' + hex + "</b>" + (standard ? '<em>标准样本 check</em>' : "") + "</div>" +
        '<div class="ws-hcrc-facts"><span><small>十进制</small><b>' + esc(decimal) + "</b></span>" +
        '<span><small>UTF-8 字节</small><b>' + bytes + "</b></span>" +
        '<span><small>多项式</small><b>0x07</b></span><span><small>初值</small><b>0x00</b></span></div></div>';
    }
    function renderPopcountPositions(raw) {
      var text = String(raw);
      var m = text.match(/^二进制\s*([01]+)\s*\n置位\s*(\d+)\s*个｜位置\s*([0-9,\s]*)\s*\n十六进制\s*(0x[0-9a-fA-F]+)/m);
      if (!m) {
        var lsPc = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsPc[0] || raw) + "</p>" +
          (lsPc.length > 1 ? '<p class="result-details">' + esc(lsPc.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var bits = m[1], count = parseInt(m[2], 10), posText = m[3].trim(), hex = m[4];
      var positions = posText ? posText.split(/\s*,\s*/).filter(Boolean) : [];
      var limit = 256;
      var cells = "";
      for (var i = 0; i < bits.length && i < limit; i++) {
        if (i % 4 === 0 && i !== 0) cells += '<span class="ws-pc-gap"></span>';
        cells += '<i class="ws-pc-bit' + (bits.charAt(i) === "1" ? " on" : "") + '">' + bits.charAt(i) + "</i>";
      }
      var chips = positions.slice(0, limit).map(function (n) { return '<span class="ws-pc-chip">bit <b>' + esc(n) + "</b></span>"; }).join("");
      return '<div class="ws-popcount" role="img" aria-label="置位 ' + count + ' 个，位置 ' + esc(posText || "无") + '，' + esc(hex) + '">' +
        '<p class="ws-pc-main"><b>' + count + '</b><span>个置位</span><code>' + esc(hex) + "</code></p>" +
        '<div class="ws-pc-bits">' + cells + (bits.length > limit ? '<span class="ws-pc-more">仅显示前 ' + limit + " 位，完整内容可复制</span>" : "") + "</div>" +
        '<div class="ws-pc-positions">' + (chips || '<span class="ws-pc-empty">无置位（数值为 0）</span>') +
        (positions.length > limit ? '<span class="ws-pc-more">仅显示前 ' + limit + " 个位置</span>" : "") + "</div></div>";
    }
    function renderRotateOrbit(raw) {
      var text = String(raw);
      var m = text.match(/^(.+?)\s*=\s*(-?\d+)（0x([0-9A-Fa-f]+)）/m);
      if (!m) {
        var lsRot = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsRot[0] || raw) + "</p>" +
          (lsRot.length > 1 ? '<p class="result-details">' + esc(lsRot.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var result = m[2], hex = m[3];
      var vEl = document.getElementById("ff_value"), opEl = document.getElementById("ff_op"), bEl = document.getElementById("ff_bits");
      var beforeNum = vEl ? Number(vEl.value) : NaN;
      var op = opEl ? opEl.value : "rol";
      var originalK = bEl ? Number(bEl.value) : NaN;
      var validInput = Number.isInteger(beforeNum) && Number.isInteger(originalK) && originalK >= 0;
      var before = validInput ? (beforeNum >>> 0) : 0;
      var k = validInput ? originalK % 32 : 0;
      var after = Number(result) >>> 0;
      function bits32(n) { return n.toString(2).padStart(32, "0"); }
      var bb = bits32(before), ab = bits32(after);
      function lane(label, bits, isResult) {
        var cells = "";
        for (var i = 0; i < 32; i++) {
          var changed = isResult && bb.charAt(i) !== ab.charAt(i);
          cells += '<i class="ws-rot-bit' + (bits.charAt(i) === "1" ? " on" : "") + (changed ? " changed" : "") + '">' + bits.charAt(i) + "</i>";
          if ((i + 1) % 4 === 0 && i !== 31) cells += '<span class="ws-rot-gap"></span>';
        }
        return '<div class="ws-rot-lane' + (isResult ? " result" : "") + '"><span class="ws-rot-label">' + label + "</span><div class=\"ws-rot-bits\">" + cells + "</div></div>";
      }
      return '<div class="ws-rotate" role="img" aria-label="' + esc(op) + ' 循环移位，有效 ' + k + ' 位，结果 ' + result + '，0x' + esc(hex) + '">' +
        '<p class="ws-rot-main"><code>' + esc(m[1]) + '</code><b>= ' + esc(result) + "</b><span>0x" + esc(hex.toUpperCase()) + "</span></p>" +
        lane("原值", bb, false) + lane(op === "rol" ? "结果 ↺ 左" : "结果 ↻ 右", ab, true) +
        '<div class="ws-rot-facts"><span>方向 ' + esc(op) + "</span><span>原始位数 " + (validInput ? originalK : "—") + "</span><span>有效位数 " + k + "（k%32）</span>" +
        (k === 0 ? "<small>有效位数为 0，结果与原值相同。</small>" : "<small>高亮格为本次发生变化的位；越过边界的位绕回另一端。</small>") + "</div></div>";
    }
    function renderBitsetChips(raw) {
      var text = String(raw);
      var m = text.match(/^置位\s*(\d+)\s*个\s*\n十进制\s*(\d+)\s*\n十六进制\s*(0x[0-9A-Fa-f]+)\s*\n二进制\s*0b([01]+)/m);
      if (!m) {
        var lsBs = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsBs[0] || raw) + "</p>" +
          (lsBs.length > 1 ? '<p class="result-details">' + esc(lsBs.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var count = parseInt(m[1], 10), decimal = m[2], hex = m[3], bin = m[4];
      var inputEl = document.getElementById("ff_n");
      var tokens = inputEl ? String(inputEl.value).trim().split(/[,，\s]+/).filter(Boolean) : [];
      var positions = [];
      tokens.forEach(function (t) { var n = Number(t); if (Number.isInteger(n) && n >= 0 && n <= 31 && positions.indexOf(n) < 0) positions.push(n); });
      positions.sort(function (a, b) { return a - b; });
      if (positions.length !== count) positions = [];
      var chips = positions.map(function (n) { return '<span class="ws-bs-chip">bit <b>' + n + "</b></span>"; }).join("");
      var bits = BigInt(decimal).toString(2).padStart(32, "0");
      var groups = "";
      for (var i = 0; i < 32; i += 4) {
        var cells = "";
        for (var j = i; j < i + 4; j++) cells += '<i class="ws-bs-bit' + (bits.charAt(j) === "1" ? " on" : "") + '">' + bits.charAt(j) + "</i>";
        groups += '<span class="ws-bs-group">' + cells + "</span>";
      }
      return '<div class="ws-bitset" role="img" aria-label="置位 ' + count + ' 个，十进制 ' + decimal + '，' + hex + '">' +
        '<div class="ws-bs-chips">' + chips + "</div>" +
        '<p class="ws-bs-count">去重 <b>' + count + "</b> 个位置" + (tokens.length > count ? '<span>原始输入 ' + tokens.length + " 项，重复项已合并</span>" : "") + "</p>" +
        '<div class="ws-bs-bits">' + groups + "</div>" +
        '<div class="ws-bs-values"><span><small>十进制</small><b>' + esc(decimal) + '</b></span><span><small>HEX</small><b>' + esc(hex) + "</b></span></div></div>";
    }
    function renderChmodMatrix(raw) {
      var text = String(raw);
      var om = text.match(/^所有者\s+([r-][w-][x-])｜组\s+([r-][w-][x-])｜其他\s+([r-][w-][x-])/m);
      var sm = text.match(/^符号:\s*([r-]{1}[w-]{1}[x-]{1}[r-]{1}[w-]{1}[x-]{1}[r-]{1}[w-]{1}[x-]{1})/m);
      var oct = text.match(/^八进制:\s*([0-7]{3,4})/m);
      var sp = text.match(/^特殊位:\s*(.+)$/m);
      if (!om) {
        var lsCh = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsCh[0] || raw) + "</p>" +
          (lsCh.length > 1 ? '<p class="result-details">' + esc(lsCh.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var roles = [["所有者", om[1]], ["组", om[2]], ["其他", om[3]]];
      function roleValue(g) { return (g.charAt(0) === "r" ? 4 : 0) | (g.charAt(1) === "w" ? 2 : 0) | (g.charAt(2) === "x" ? 1 : 0); }
      var rows = roles.map(function (role) {
        var name = role[0], g = role[1], cells = "";
        ["r", "w", "x"].forEach(function (perm, i) {
          var on = g.charAt(i) === perm;
          cells += '<span class="ws-chmod-perm' + (on ? " on" : " off") + '">' + (on ? perm : "–") + "</span>";
        });
        return '<div class="ws-chmod-row"><span class="ws-chmod-role">' + name + '</span><span class="ws-chmod-perms">' + cells + '</span><b class="ws-chmod-num">' + roleValue(g) + "</b></div>";
      }).join("");
      var special = sp ? sp[1].trim() : "未提供（9 位符号模式不含 s/t）";
      return '<div class="ws-chmod" role="group" aria-label="权限矩阵 ' + esc(sm ? sm[1] : om[1] + om[2] + om[3]) + '">' +
        '<p class="ws-chmod-head"><code>' + esc(oct ? oct[1] : "") + "</code><span>" + esc(sm ? sm[1] : om[1] + om[2] + om[3]) + "</span></p>" +
        '<div class="ws-chmod-cols"><span>角色</span><span>读 / 写 / 执行</span><span>值</span></div>' + rows +
        '<p class="ws-chmod-special"><small>特殊位</small><b>' + esc(special) + "</b></p></div>";
    }
    function renderClzZeroRange(raw) {
      var text = String(raw);
      var m = text.match(/^32 位\s*([01\s]+)\s*\n前导零\s*(\d+)\s*位/m);
      if (!m) {
        var lsClz = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsClz[0] || raw) + "</p>" +
          (lsClz.length > 1 ? '<p class="result-details">' + esc(lsClz.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var bits = m[1].replace(/\s+/g, ""), count = parseInt(m[2], 10);
      if (bits.length !== 32 || !/^[01]+$/.test(bits)) {
        return '<p class="result-primary">前导零 ' + esc(m[2]) + " 位</p><p class=\"result-details\">32 位 " + esc(m[1].trim()) + "</p>";
      }
      var first = bits.indexOf("1");
      var firstBit = first >= 0 ? 31 - first : null;
      var cells = "";
      for (var i = 0; i < 32; i++) {
        var isLead = i < count;
        var isFirst = i === first;
        cells += '<i class="ws-clz-bit' + (isLead ? " lead" : " valid") + (bits.charAt(i) === "1" ? " on" : "") + (isFirst ? " first" : "") + '">' + bits.charAt(i) + "</i>";
        if ((i + 1) % 8 === 0 && i !== 31) cells += '<span class="ws-clz-gap"></span>';
      }
      var hex = "0x" + parseInt(bits.slice(0, 16), 2).toString(16).padStart(8, "0") + parseInt(bits.slice(16), 2).toString(16).padStart(8, "0");
      return '<div class="ws-clz" role="img" aria-label="前导零 ' + count + ' 位，首个 1 位置 ' + (firstBit == null ? "无（全零）" : "bit " + firstBit) + '">' +
        '<p class="ws-clz-main"><b>' + count + '</b><span>个前导零</span><code>' + esc(hex.toUpperCase()) + "</code></p>" +
        '<div class="ws-clz-bits">' + cells + "</div>" +
        '<div class="ws-clz-facts"><span>' + (firstBit == null ? "全零：没有首个 1" : "首个 1 位于 bit " + firstBit + "（从 0 开始）") + "</span>" +
        '<span>有效位 ' + (32 - count) + "</span></div>" +
        '<p class="ws-clz-legend"><span class="lead">前导零</span><span class="first">首个 1</span><span class="valid">其余有效位</span></p></div>';
    }
    function renderZigzagMap(raw) {
      var text = String(raw);
      var em = text.match(/^ZigZag 编码\s*\n(-?\d+)\s*→\s*(\d+)\s*\n十六进制\s*(0x[0-9A-Fa-f]+)/m);
      var dm = text.match(/^ZigZag 解码\s*\n(\d+)\s*→\s*(-?\d+)/m);
      var input, output, hex, mode;
      if (em) { input = em[1]; output = em[2]; hex = em[3]; mode = "编码"; }
      else if (dm) { input = dm[1]; output = dm[2]; mode = "解码"; }
      if (input == null || output == null) {
        var lsZz = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsZz[0] || raw) + "</p>" +
          (lsZz.length > 1 ? '<p class="result-details">' + esc(lsZz.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var u32 = Number(output) >>> 0;
      var bits = u32.toString(2).padStart(32, "0");
      var groups = "";
      for (var i = 0; i < 32; i += 4) {
        var cells = "";
        for (var j = i; j < i + 4; j++) cells += '<i class="ws-zz-bit' + (bits.charAt(j) === "1" ? " on" : "") + '">' + bits.charAt(j) + "</i>";
        groups += '<span class="ws-zz-group">' + cells + "</span>";
      }
      var hex32 = hex ? hex : "0x" + u32.toString(16).toUpperCase().padStart(8, "0");
      return '<div class="ws-zz" role="img" aria-label="ZigZag ' + mode + '，' + input + ' 到 ' + output + '，32 位十六进制 ' + esc(hex32) + '">' +
        '<p class="ws-zz-map"><span>' + esc(input) + '</span><b>→</b><strong>' + esc(output) + "</strong></p>" +
        '<p class="ws-zz-hex">' + esc(hex32) + "<span>" + mode + " · 结果 32 位表示</span></p>" +
        '<div class="ws-zz-bits">' + groups + "</div>" +
        '<div class="ws-zz-facts"><span>方向 ' + mode + "</span><span>无符号 32 位 " + u32 + "</span>" +
        "<small>ZigZag 将有符号整数映射为非负整数；本工具使用 JavaScript 32 位位运算。</small></div></div>";
    }
    function renderXorKeycycle(raw) {
      var text = String(raw);
      var hm = text.match(/^HEX\s*([0-9a-fA-F ]*)$/m);
      if (!hm) {
        var lsXor = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsXor[0] || raw) + "</p>" +
          (lsXor.length > 1 ? '<p class="result-details">' + esc(lsXor.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hexText = hm[1].trim();
      var bytes = hexText ? hexText.split(/\s+/) : [];
      var bm = text.match(/^Base64\s*(.*)$/m);
      var keyEl = document.getElementById("ff_key");
      var keyText = keyEl ? String(keyEl.value) : "";
      var keyBytes = keyText ? Array.from(new TextEncoder().encode(keyText)) : [];
      var validBytes = bytes.every(function (b) { return /^[0-9a-fA-F]{2}$/.test(b); });
      if (!validBytes || (bytes.length && !keyBytes.length)) {
        return '<pre class="result-code"><code>' + esc(text) + "</code></pre>";
      }
      var limit = 256;
      var cards = bytes.slice(0, limit).map(function (b, i) {
        var ki = i % keyBytes.length;
        var kh = keyBytes[ki].toString(16).padStart(2, "0");
        return '<span class="ws-xor-byte"><b>' + b.toLowerCase() + "</b><small>密钥 " + kh + "·" + ki + "</small></span>";
      }).join("");
      var base64 = bm ? bm[1].trim() : "";
      return '<div class="ws-xor" role="img" aria-label="XOR 结果 ' + bytes.length + ' 字节，密钥 ' + keyBytes.length + ' 字节循环">' +
        '<div class="ws-xor-track">' + cards + (bytes.length ? "" : '<span class="ws-xor-emptybytes">0 字节（空文本）</span>') + "</div>" +
        '<p class="ws-xor-facts"><span>' + bytes.length + " 字节</span><span>密钥 " + keyBytes.length + " 字节循环</span>" +
        (bytes.length > limit ? '<span>仅显示前 ' + limit + " 张字节卡，完整 HEX 可复制</span>" : "") + "</p>" +
        '<div class="ws-xor-encoding"><span><small>HEX</small><code>' + esc(hexText || "（空）") + "</code></span>" +
        '<span><small>Base64</small><code>' + esc(base64 || (bytes.length > 4096 ? "超过 4096 字节，不生成 Base64" : "（空）")) + "</code></span></div>" +
        '<p class="ws-xor-note">XOR 仅用于简单编码/混淆，不提供现代加密安全性。</p></div>';
    }
    function renderTwosWall(raw) {
      var text = String(raw);
      var m = text.match(/^位宽\s*(\d+)\s*\n无符号:\s*(\d+)\s*\n有符号\(补码\):\s*(-?\d+)\s*\n二进制:\s*([01\s]+)/m);
      if (!m) {
        var lsTw = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsTw[0] || raw) + "</p>" +
          (lsTw.length > 1 ? '<p class="result-details">' + esc(lsTw.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var width = parseInt(m[1], 10), unsigned = m[2], signed = m[3], bits = m[4].replace(/\s+/g, "");
      if (bits.length !== width || !/^[01]+$/.test(bits)) {
        return '<p class="result-primary">无符号 ' + esc(unsigned) + "｜有符号补码 " + esc(signed) + "</p>" +
          '<p class="result-details">位宽 ' + width + "｜二进制 " + esc(m[4].trim()) + "</p>";
      }
      var cells = "";
      for (var i = 0; i < bits.length; i++) {
        cells += '<i class="ws-tw-bit' + (bits.charAt(i) === "1" ? " on" : "") + (i === 0 ? " sign" : "") + '">' + bits.charAt(i) + "</i>";
        if ((i + 1) % 4 === 0 && i !== bits.length - 1) cells += '<span class="ws-tw-gap"></span>';
      }
      return '<div class="ws-twos" role="img" aria-label="位宽 ' + width + '，符号位 ' + bits.charAt(0) + '，无符号 ' + unsigned + '，有符号补码 ' + signed + '">' +
        '<p class="ws-tw-meta"><span>位宽 <b>' + width + "</b> 位</span><span>符号位 <b>" + bits.charAt(0) + "</b></span><small>位宽 = HEX 字符数 × 4</small></p>" +
        '<div class="ws-tw-bits">' + cells + "</div>" +
        '<div class="ws-tw-values"><span><small>无符号</small><b>' + esc(unsigned) + "</b></span>" +
        '<span class="signed"><small>有符号补码</small><b>' + esc(signed) + "</b></span></div></div>";
    }
    function renderSignextFill(raw) {
      var text = String(raw);
      var m = text.match(/^符号位\s*([01])｜扩展到\s*(\d+)\s*位\s*\n无符号\s*(\d+)（0x([0-9A-Fa-f]+)）\s*\n有符号\s*(-?\d+)\s*\n二进制\s*([01]+)/m);
      if (!m) {
        var lsSx = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsSx[0] || raw) + "</p>" +
          (lsSx.length > 1 ? '<p class="result-details">' + esc(lsSx.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var sign = m[1], target = parseInt(m[2], 10), unsigned = m[3], hex = m[4], signed = m[5], bits = m[6];
      var wEl = document.getElementById("ff_w");
      var sourceWidth = wEl ? parseInt(wEl.value, 10) : NaN;
      var canSplit = bits.length === target && sourceWidth >= 1 && sourceWidth < target && (target - sourceWidth) > 0;
      if (!canSplit) {
        return '<p class="result-primary">无符号 ' + esc(unsigned) + "（0x" + esc(hex) + "）｜有符号 " + esc(signed) + "</p>" +
          '<p class="result-details">符号位 ' + sign + "｜二进制 " + esc(bits) + "</p>";
      }
      var extCount = target - sourceWidth;
      var cells = "";
      for (var i = 0; i < bits.length; i++) {
        var area = i < extCount ? "ext" : "orig";
        var isSign = i === extCount;
        cells += '<i class="ws-sx-bit ' + area + (bits.charAt(i) === "1" ? " on" : "") + (isSign ? " sign" : "") + '">' + bits.charAt(i) + "</i>";
        if ((i + 1) % 4 === 0 && i !== bits.length - 1) cells += '<span class="ws-sx-gap"></span>';
      }
      return '<div class="ws-signext" role="img" aria-label="符号位 ' + sign + '，从 ' + sourceWidth + ' 位扩展到 ' + target + ' 位，新增 ' + extCount + ' 位，无符号 ' + unsigned + '，有符号 ' + signed + '">' +
        '<p class="ws-sx-summary">符号位 <b>' + sign + "</b><span>新增 " + extCount + " 位，全部填 " + sign + "</span></p>" +
        '<div class="ws-sx-bits">' + cells + "</div>" +
        '<div class="ws-sx-legend"><span class="ext">新增高位 ' + extCount + " 位</span><span class=\"orig\">原始 " + sourceWidth + " 位（首格为原符号位）</span></div>" +
        '<div class="ws-sx-values"><span><small>无符号</small><b>' + esc(unsigned) + '</b><code>0x' + esc(hex) + "</code></span>" +
        '<span class="signed"><small>有符号</small><b>' + esc(signed) + "</b></span></div></div>";
    }
    function renderParityCheckbits(raw) {
      var text = String(raw);
      var m = text.match(/^1 的个数\s*(\d+)（位宽\s*(\d+)）\s*\n偶校验位\s*([01])｜奇校验位\s*([01])\s*\n二进制\s*([01]+)/m);
      if (!m) {
        var lsParity = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsParity[0] || raw) + "</p>" +
          (lsParity.length > 1 ? '<p class="result-details">' + esc(lsParity.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var count = parseInt(m[1], 10), width = parseInt(m[2], 10), even = m[3], odd = m[4], bits = m[5];
      if (bits.length !== width || !/^[01]+$/.test(bits)) {
        return '<p class="result-primary">1 的个数 ' + esc(m[1]) + "（位宽 " + esc(m[2]) + "）</p>" +
          '<p class="result-details">偶校验位 ' + esc(even) + "｜奇校验位 " + esc(odd) + "<br>二进制 " + esc(bits) + "</p>";
      }
      var groups = [];
      for (var end = bits.length; end > 0; end -= 4) {
        var start = Math.max(0, end - 4), cells = "";
        for (var i = start; i < end; i++) cells += '<i class="ws-parity-bit' + (bits.charAt(i) === "1" ? " on" : "") + '">' + bits.charAt(i) + "</i>";
        groups.unshift('<span class="ws-parity-group">' + cells + "</span>");
      }
      return '<div class="ws-parity" role="img" aria-label="位宽 ' + width + '，1 的个数 ' + count + '，偶校验位 ' + even + '，奇校验位 ' + odd + '">' +
        '<div class="ws-parity-bits">' + groups.join("") + "</div>" +
        '<p class="ws-parity-count">1 的个数 <b>' + count + "</b><span>/ 位宽 " + width + "</span></p>" +
        '<div class="ws-parity-cards"><span class="even"><small>偶校验位</small><b>' + even + "</b><em>使 1 的总数保持偶数</em></span>" +
        '<span class="odd"><small>奇校验位</small><b>' + odd + "</b><em>使 1 的总数保持奇数</em></span></div>" +
        '<p class="ws-parity-note">仅统计位宽内的低位；超出部分先被掩码截断。</p></div>';
    }
    function renderOpsBitlanes(raw) {
      var text = String(raw);
      var m = text.match(/^(-?\d+)\s*(<<|>>>|>>|\^|&|\||~)\s*(-?\d*)\s*=\s*(-?\d+)（0x([0-9a-fA-F]+)）/);
      if (!m) {
        var lsOps = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsOps[0] || raw) + "</p>" +
          (lsOps.length > 1 ? '<p class="result-details">' + esc(lsOps.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var a = m[1], op = m[2], b = m[3], signed = m[4], hex = m[5];
      function bits32(n) { return (Number(n) >>> 0).toString(2).padStart(32, "0"); }
      function groups(bits) {
        var out = "";
        for (var i = 0; i < 32; i += 4) {
          var cells = "";
          for (var j = i; j < i + 4; j++) cells += '<i class="ws-ops-bit' + (bits.charAt(j) === "1" ? " on" : "") + '">' + bits.charAt(j) + "</i>";
          out += '<span class="ws-ops-group">' + cells + "</span>";
        }
        return out;
      }
      var aBits = bits32(a), bBits = bits32(b || 0), rBits = bits32(signed);
      var bLabel = op === "~" ? "B 忽略" : ((op === "<<" || op === ">>" || op === ">>>") ? "B 移位量" : "B");
      var lanes = [
        { label: "A", bits: aBits, cls: "a" },
        { label: bLabel, bits: bBits, cls: "b" + (op === "~" ? " ignored" : "") },
        { label: "结果", bits: rBits, cls: "r" }
      ].map(function (lane) {
        return '<div class="ws-ops-lane ' + lane.cls + '"><span class="ws-ops-label">' + esc(lane.label) + "</span>" +
          '<div class="ws-ops-bits">' + groups(lane.bits) + "</div></div>";
      }).join("");
      var hint = op === "~" ? "按位取反只使用 A，B 不参与运算" :
        (op === ">>" ? "算术右移保留符号位；移位计数按 JavaScript 32 位规则处理" :
          op === ">>>" ? "无符号右移高位补 0；移位计数按 JavaScript 32 位规则处理" :
            op === "<<" ? "左移按 32 位整数处理；移位计数按 JavaScript 规则取低 5 位" :
              "逐位运算：A 与 B 的每一位按运算符得到结果");
      return '<div class="ws-ops" role="img" aria-label="' + esc(a + " " + op + " " + b) + ' = ' + signed + '，十六进制 0x' + esc(hex) + '">' +
        '<p class="ws-ops-main"><code>' + esc(a + " " + op + " " + b) + '</code><b>= ' + esc(signed) + "</b><span>0x" + esc(hex.padStart(8, "0").toUpperCase()) + "</span></p>" +
        lanes +
        '<div class="ws-ops-facts"><span>有符号结果 ' + esc(signed) + "</span><span>无符号 32 位 " + (Number(signed) >>> 0) + "</span><span>运算符 " + esc(op) + "</span>" +
        '<small>' + esc(hint) + "</small></div></div>";
    }
    function renderMaskBitwall(raw) {
      var text = String(raw);
      var m = text.match(/^位宽\s*(\d+)\s*\n掩码:\s*(0x[0-9A-Fa-f]+)（十进制\s*(\d+)）\s*\n无符号上限:\s*(\d+)\s*\n有符号范围:\s*(-?\d+)\s*~\s*(-?\d+)\s*\n二进制:\s*([01]+)/m);
      if (!m) {
        var lsMask = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsMask[0] || raw) + "</p>" +
          (lsMask.length > 1 ? '<p class="result-details">' + esc(lsMask.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var width = parseInt(m[1], 10), bits = m[7], groups = [];
      for (var end = bits.length; end > 0; end -= 4) {
        var start = Math.max(0, end - 4);
        var cells = "";
        for (var i = start; i < end; i++) cells += '<i class="ws-mask-bit on">' + bits.charAt(i) + "</i>";
        groups.unshift('<span class="ws-mask-group">' + cells + "</span>");
      }
      return '<div class="ws-mask" role="img" aria-label="位宽 ' + width + '，掩码 ' + esc(m[2]) + '，无符号上限 ' + m[4] + '，有符号范围 ' + m[5] + ' 到 ' + m[6] + '">' +
        '<p class="ws-mask-hex">' + esc(m[2]) + '<small>十进制 ' + esc(m[3]) + "</small></p>" +
        '<div class="ws-mask-bits">' + groups.join("") + "</div>" +
        '<div class="ws-mask-ranges"><span><small>无符号范围</small><b>0 ~ ' + esc(m[4]) + "</b></span>" +
        '<span class="signed"><small>有符号范围</small><b>' + esc(m[5]) + " ~ " + esc(m[6]) + "</b></span></div>" +
        '<div class="ws-mask-facts"><span>位宽 ' + width + " 位</span><span>" + bits.length + " 个置位</span></div></div>";
    }
    function renderLeb128Chain(raw) {
      var text = String(raw);
      var em = text.match(/^LEB128 编码\s*(\d+)\s*字节\s*\n([0-9A-Fa-f]{2}(?:\s+[0-9A-Fa-f]{2})*)\s*\n十进制\s*(\S+)/m);
      var dm = text.match(/^LEB128 解码\s*\n(\d+)\s*\n字节\s*(\d+)/m);
      var bytes = [], value = "", count = 0, mode = "";
      if (em) {
        bytes = em[2].trim().split(/\s+/);
        count = parseInt(em[1], 10) || bytes.length;
        value = em[3]; mode = "编码";
      } else if (dm) {
        value = dm[1]; count = parseInt(dm[2], 10) || 0; mode = "解码";
        var inputEl = document.getElementById("ff_value");
        var hex = inputEl ? String(inputEl.value).replace(/0x/gi, "").replace(/[^0-9a-f]/gi, "") : "";
        for (var i = 0; i + 1 < hex.length && bytes.length < count; i += 2) bytes.push(hex.slice(i, i + 2));
      }
      if (!bytes.length || (em && bytes.length !== count) || (dm && bytes.length < count)) {
        var lsLeb = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsLeb[0] || raw) + "</p>" +
          (lsLeb.length > 1 ? '<p class="result-details">' + esc(lsLeb.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var cells = bytes.map(function (h, i) {
        var b = parseInt(h, 16);
        var cont = (b & 0x80) !== 0;
        var low = (b & 0x7f).toString(2).padStart(7, "0");
        return '<span class="ws-leb-byte' + (cont ? " cont" : " stop") + '">' +
          "<small>" + String(i + 1).padStart(2, "0") + "</small><b>" + h.toUpperCase() + "</b>" +
          '<em>' + (cont ? "续" : "止") + "</em><code>" + low + "</code></span>";
      }).join("");
      return '<div class="ws-leb" role="img" aria-label="LEB128 ' + mode + '，' + count + ' 字节，数值 ' + esc(value) + '">' +
        '<div class="ws-leb-chain">' + cells + "</div>" +
        '<div class="ws-leb-facts"><span>' + (mode === "编码" ? count + " 字节" : "消费 " + count + " 字节") + "</span>" +
        '<span>十进制 ' + esc(value) + "</span><span>方向 " + mode + "</span>" +
        '<span class="ws-leb-hint">最高位 1=继续，0=终止；低 7 位为载荷</span></div></div>';
    }
    function renderIpv6Octets(raw) {
      var text = String(raw);
      var m = text.match(/^完整\s+([0-9a-fA-F]{1,4}(?::[0-9a-fA-F]{1,4}){7})\s*\n压缩\s+(\S+)/m);
      if (!m) {
        var ls6 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls6[0] || raw) + "</p>" +
          (ls6.length > 1 ? '<p class="result-details">' + esc(ls6.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var groups = m[1].split(":").map(function (g) { return g.padStart(4, "0").toLowerCase(); });
      var cells = groups.map(function (g, i) {
        return '<span class="ws-ip-group' + (/^0{4}$/.test(g) ? " zero" : "") + '">' +
          "<small>" + String(i + 1).padStart(2, "0") + "</small><b>" + g + "</b></span>";
      }).join("");
      return '<div class="ws-ipv6" role="img" aria-label="完整 IPv6 ' + esc(groups.join(":")) + '，压缩形式 ' + esc(m[2]) + '">' +
        '<div class="ws-ip-groups">' + cells + "</div>" +
        '<p class="ws-ip-compress"><span>压缩</span><code>' + esc(m[2]) + "</code></p>" +
        '<div class="ws-ip-facts"><span>8 组</span><span>128 位</span><span>每组 16 位</span></div></div>';
    }
    function renderHexdumpGrid(raw) {
      var text = String(raw);
      var lines = text.split(/\r?\n/);
      var rows = [];
      for (var li = 0; li < lines.length; li++) {
        var line = lines[li];
        if (!/^[0-9a-fA-F]{8}\s/.test(line)) continue;
        var off = line.slice(0, 8);
        var rest = line.slice(8);
        var pipe = rest.indexOf("|");
        if (pipe < 0) continue;
        var hexPart = rest.slice(0, pipe).trim();
        var lastPipe = rest.lastIndexOf("|");
        var ascii = rest.slice(pipe + 1, lastPipe > pipe ? lastPipe : rest.length);
        var bytes = hexPart ? hexPart.split(/\s+/).filter(function (b) { return /^[0-9a-fA-F]{2}$/.test(b); }) : [];
        if (!bytes.length && hexPart) continue;
        rows.push({ off: off, bytes: bytes, ascii: ascii });
      }
      if (!rows.length) {
        var lsHd = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsHd[0] || raw) + "</p>" +
          (lsHd.length > 1 ? '<p class="result-details">' + esc(lsHd.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var tm = text.match(/共\s*(\d+)\s*字节/);
      var total = tm ? parseInt(tm[1], 10) : rows.reduce(function (n, r) { return n + r.bytes.length; }, 0);
      var limit = 64;
      var shown = rows.slice(0, limit);
      var body = shown.map(function (r) {
        var cells = r.bytes.map(function (b) { return '<i class="ws-hd-byte">' + esc(b.toLowerCase()) + "</i>"; }).join("");
        return '<div class="ws-hd-row">' +
          '<span class="ws-hd-off">' + esc(r.off) + "</span>" +
          '<span class="ws-hd-hex">' + cells + "</span>" +
          '<span class="ws-hd-asc">' + esc(r.ascii) + "</span></div>";
      }).join("");
      return '<div class="ws-hexdump" role="img" aria-label="HEX 转储，共 ' + total + " 字节，" + rows.length + ' 行">' +
        '<div class="ws-hd-head"><span>偏移</span><span>HEX（UTF-8 字节）</span><span>ASCII</span></div>' +
        body +
        '<div class="ws-hd-facts"><span>' + total + " 字节</span><span>" + rows.length + " 行</span>" +
        (rows.length > limit ? '<span class="ws-hd-more">仅显示前 ' + limit + " 行，完整转储可复制</span>" : "") +
        "</div></div>";
    }
    function renderHexByteTrack(raw) {
      var text = String(raw);
      var m = text.match(/^分组\s+([0-9a-f]{2}(?:\s+[0-9a-f]{2})*)\s*\n共\s*(\d+)\s*字节/m);
      if (!m) {
        var lsHex = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lsHex[0] || raw) + "</p>" +
          (lsHex.length > 1 ? '<p class="result-details">' + esc(lsHex.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var bytes = m[1].trim().split(/\s+/);
      var total = parseInt(m[2], 10) || bytes.length;
      var inputEl = document.getElementById("ff_value");
      var compact = inputEl ? String(inputEl.value).trim().replace(/^0x/i, "").replace(/[\s:_-]/g, "") : "";
      var odd = /^[0-9a-f]+$/i.test(compact) && compact.length % 2 === 1;
      var limit = 256;
      var shown = bytes.slice(0, limit);
      var cards = shown.map(function (b, i) {
        return '<span class="ws-hex-byte' + (odd && i === 0 ? " pad" : "") + '">' +
          "<small>" + String(i).padStart(2, "0") + "</small><b>" + esc(b) + "</b></span>";
      }).join("");
      return '<div class="ws-hexbytes" role="img" aria-label="分组 ' + esc(m[1].trim()) + '，共 ' + total + ' 字节">' +
        '<div class="ws-hex-track">' + cards + "</div>" +
        '<div class="ws-hex-facts"><span>' + total + " 字节</span><span>" + (total * 8) + " 位</span>" +
        (odd ? '<span class="ws-hex-padnote">奇数位，首个字节由左侧补 0 得到</span>' : "") +
        (bytes.length > limit ? '<span class="ws-hex-more">仅显示前 ' + limit + " 字节，完整分组可复制</span>" : "") +
        "</div></div>";
    }
    function renderGrayBitpair(raw) {
      var text = String(raw);
      var em = text.match(/^二进制\s*([01]+)\s*\n格雷码\s*(\d+)（0b([01]+)）/m);
      var dm = text.match(/^格雷码\s*(\d+)\s*→\s*二进制\s*([01]+)/m);
      var bin, gray, bDec, gDec, mode;
      if (em) { bin = em[1]; gDec = em[2]; gray = em[3]; bDec = parseInt(bin, 2); mode = "编码"; }
      else if (dm) { gDec = dm[1]; bin = dm[2]; gray = Number(gDec).toString(2); bDec = parseInt(bin, 2); mode = "解码"; }
      if (!bin || !gray) {
        var ls10 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls10[0] || raw) + "</p>" +
          (ls10.length > 1 ? '<p class="result-details">' + esc(ls10.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var w = Math.max(bin.length, gray.length);
      function cells(bits, cls) {
        bits = bits.padStart(w, "0");
        var out = "";
        for (var i = 0; i < bits.length; i++) out += '<i class="ws-gray-bit ' + cls + (bits.charAt(i) === "1" ? " on" : "") + '">' + bits.charAt(i) + "</i>";
        return out;
      }
      return '<div class="ws-gray" role="img" aria-label="二进制 ' + esc(bin) + '，格雷码 ' + esc(gray) + '">' +
        '<div class="ws-gray-row"><span class="ws-gray-label">二进制</span><div class="ws-gray-bits">' + cells(bin, "bin") + "</div></div>" +
        '<div class="ws-gray-row"><span class="ws-gray-label">格雷码</span><div class="ws-gray-bits">' + cells(gray, "gray") + "</div></div></div>" +
        '<div class="ws-gray-facts"><span>二进制 ' + bDec + "</span><span>格雷码 " + esc(gDec) + "</span><span>方向 " + mode + "</span></div>";
    }
    function renderF16Word(raw) {
      var text = String(raw);
      var hm = text.match(/(?:float16 位模式|半精度)\s*0x([0-9A-Fa-f]{4})/);
      var bm = text.match(/^二进制\s*([01]{16})/m);
      var dm = text.match(/^十进制\s*(\S+)/m);
      var sm = text.match(/符号\s*(\d+)｜指数\s*(\d+)｜尾数\s*(\d+)/);
      if (!hm) {
        var ls9 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls9[0] || raw) + "</p>" +
          (ls9.length > 1 ? '<p class="result-details">' + esc(ls9.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = hm[1].toUpperCase();
      var bits = bm ? bm[1] : parseInt(hex, 16).toString(2).padStart(16, "0");
      var groups = [];
      for (var g = 0; g < 4; g++) {
        var cells = "";
        for (var i = 0; i < 4; i++) {
          var bit = bits.charAt(g * 4 + i);
          cells += '<i class="ws-f16-bit' + (bit === "1" ? " on" : "") + '">' + bit + "</i>";
        }
        groups.push('<span class="ws-f16-group">' + cells + "</span>");
      }
      return '<div class="ws-f16" role="img" aria-label="float16 0x' + esc(hex) + '">' +
        '<p class="ws-f16-hex">0x' + esc(hex) + "</p>" +
        '<div class="ws-f16-word">' + groups.join("") + "</div>" +
        '<div class="ws-f16-facts">' + (dm ? "<span>十进制 " + esc(dm[1]) + "</span>" : "") +
        (sm ? "<span>符号 " + sm[1] + "</span><span>指数 " + sm[2] + "</span><span>尾数 " + sm[3] + "</span>" : "") +
        "</div></div>";
    }
    function renderFloatSegments(raw) {
      var text = String(raw);
      var lines = text.split(/\r?\n/);
      var hexRows = [];
      for (var i = 0; i < lines.length; i++) {
        var hm = lines[i].match(/^(?:单精度\s+)?(float32|float64)\s*(0x[0-9A-F]+)?(?:\s*=\s*([^（]+?))?(?:（还原\s*([^）]+)）)?$/i);
        if (hm && (hm[2] || hm[3])) hexRows.push({ kind: hm[1].toLowerCase(), hex: hm[2] || "", restore: (hm[4] || hm[3] || "").trim() });
      }
      var sm = text.match(/(float32|float64)\s*段：符号\s*(\d+)｜指数\s*(0x[0-9A-F]+)（(\d+)）｜尾数\s*(0x[0-9A-F]+)/i);
      if (!hexRows.length || !sm) {
        var ls8 = lines.map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls8[0] || raw) + "</p>" +
          (ls8.length > 1 ? '<p class="result-details">' + esc(ls8.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var main = hexRows[0];
      var segs = [["符号", sm[2], "sign"], ["指数", sm[3] + "（" + sm[4] + "）", "exp"], ["尾数", sm[5], "mant"]];
      return '<div class="ws-float" role="img" aria-label="' + esc(sm[1]) + " 符号 " + sm[2] + " 指数 " + esc(sm[3]) + " 尾数 " + esc(sm[5]) + '">' +
        (main.restore ? '<p class="ws-float-main">' + esc(main.restore) + "</p>" : "") +
        '<div class="ws-float-hexes">' + hexRows.map(function (r) {
          return '<span><small>' + r.kind + "</small>" + (r.hex ? "<code>" + esc(r.hex) + "</code>" : "") + "</span>";
        }).join("") + "</div>" +
        '<div class="ws-float-segs">' + segs.map(function (s) {
          return '<figure class="ws-float-seg ' + s[2] + '"><figcaption>' + s[0] + "</figcaption><b>" + esc(s[1]) + "</b></figure>";
        }).join("") + "</div></div>";
    }
    function renderExprEquation(raw) {
      var text = String(raw);
      var first = text.split(/\r?\n/)[0] || "";
      var m = first.match(/^(.*?)\s*=\s*([^（]+)（0x([0-9a-fA-F]+)）/);
      var dm = text.match(/^DEC:\s*(\S+)/m);
      var bm = text.match(/^BIN:\s*([01]+)/m);
      if (!m || !dm || !bm) {
        var ls7 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls7[0] || raw) + "</p>" +
          (ls7.length > 1 ? '<p class="result-details">' + esc(ls7.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      return '<div class="ws-expr" role="img" aria-label="' + esc(m[1].trim()) + ' 等于 ' + esc(m[2].trim()) + '">' +
        '<p class="ws-expr-eq"><span>' + esc(m[1].trim()) + ' =</span> <b>' + esc(m[2].trim()) + "</b></p>" +
        '<div class="ws-expr-facts"><span><small>HEX</small>0x' + esc(m[3]) + "</span>" +
        "<span><small>DEC</small>" + esc(dm[1]) + "</span>" +
        '<span class="ws-expr-bin"><small>BIN</small>' + esc(bm[1]) + "</span></div></div>";
    }
    function renderEndianBytes(raw) {
      var text = String(raw);
      var om = text.match(/原始:\s*0x([0-9a-f]+)/i);
      var hm = text.match(/高字节在前:\s*([0-9a-f ]+)/i);
      var lm = text.match(/低字节在前:\s*([0-9a-f ]+)/i);
      var rm = text.match(/反转后:\s*0x([0-9a-f]+)/i);
      var bm = text.match(/字节数\s*(\d+)/);
      if (!om || !hm || !lm || !rm) {
        var ls6 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls6[0] || raw) + "</p>" +
          (ls6.length > 1 ? '<p class="result-details">' + esc(ls6.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      function bytes(line, cls) {
        return line.trim().split(/\s+/).map(function (b) {
          return '<i class="ws-endian-byte ' + cls + '">' + esc(b.toUpperCase()) + "</i>";
        }).join("");
      }
      var n = bm ? bm[1] : "0";
      return '<div class="ws-endian" role="img" aria-label="原始 0x' + esc(om[1]) + '，反转后 0x' + esc(rm[1]) + '">' +
        '<p class="ws-endian-rev">反转后 <b>0x' + esc(rm[1].toUpperCase()) + "</b></p>" +
        '<div class="ws-endian-row"><span class="ws-endian-label">高字节在前</span><div class="ws-endian-bytes">' + bytes(hm[1], "hi") + "</div></div>" +
        '<div class="ws-endian-row"><span class="ws-endian-label">低字节在前</span><div class="ws-endian-bytes">' + bytes(lm[1], "lo") + "</div></div></div>" +
        '<div class="ws-endian-facts"><span>字节数 ' + esc(n) + "</span><span>原始 0x" + esc(om[1].toUpperCase()) +
        "</span><span>反转 0x" + esc(rm[1].toUpperCase()) + "</span></div>";
    }
    function renderDatasizeGrid(raw) {
      var text = String(raw);
      var im = text.match(/^输入\s+(\S+)\s+(\S+)/m);
      var rows = [];
      var re = /^(bit|B|KB|MB|GB|KiB|MiB|GiB)\s+(\S+)$/gm, m;
      while ((m = re.exec(text))) rows.push([m[1], m[2]]);
      if (!im || rows.length < 8) {
        var ls5 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls5[0] || raw) + "</p>" +
          (ls5.length > 1 ? '<p class="result-details">' + esc(ls5.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var active = im[2];
      var cards = rows.map(function (r) {
        return '<figure class="ws-ds-cell' + (r[0] === active ? " is-active" : "") + '"><figcaption>' + r[0] +
          '</figcaption><b>' + esc(r[1]) + "</b></figure>";
      }).join("");
      var bytes = (rows.filter(function (r) { return r[0] === "B"; })[0] || [])[1] || "";
      return '<div class="ws-ds" role="img" aria-label="' + esc(im[1] + " " + active) + ' 的单位换算">' +
        '<p class="ws-ds-hero">' + esc(im[1]) + " " + esc(active) + "</p>" +
        '<div class="ws-ds-grid">' + cards + "</div></div>" +
        '<div class="ws-ds-facts"><span>输入 ' + esc(im[1] + " " + active) + "</span><span>字节 " + esc(bytes) +
        "</span><span>口径 1000 / 1024</span></div>";
    }
    function renderCrcBadge(raw) {
      var text = String(raw);
      var m = text.match(/CRC-8\s*0x([0-9a-fA-F]+)（(\d+)）/);
      var bm = text.match(/字节数\s*(\d+)/);
      if (!m) {
        var ls4 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls4[0] || raw) + "</p>" +
          (ls4.length > 1 ? '<p class="result-details">' + esc(ls4.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var hex = m[1].toUpperCase();
      return '<div class="ws-crc" role="img" aria-label="CRC-8 校验值 0x' + esc(hex) + '，' + esc(m[2]) + '">' +
        '<span class="ws-crc-badge"><b>0x' + esc(hex) + '</b><small>' + esc(m[2]) + '</small></span>' +
        '<span class="ws-crc-label">CRC-8 校验值</span></div>' +
        '<div class="ws-crc-facts"><span>字节数 ' + (bm ? esc(bm[1]) : "0") + "</span>" +
        "<span>多项式 0x07</span><span>MSB-first</span></div>";
    }
    function renderCpTiles(raw) {
      var text = String(raw);
      var cm = text.match(/字符数:\s*(\d+)/);
      var dm = text.match(/码点\(十进制\):\s*([^\n]*)/);
      var hm = text.match(/码点\(十六进制\):\s*([^\n]*)/);
      var bm = text.match(/UTF-8 字节:\s*([^\n]*)/);
      if (!cm || !dm || !hm) {
        var ls3 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls3[0] || raw) + "</p>" +
          (ls3.length > 1 ? '<p class="result-details">' + esc(ls3.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var decs = dm[1].trim().split(/\s+/).filter(Boolean);
      var hexs = hm[1].trim().split(/\s+/).filter(Boolean);
      var tiles = "";
      for (var i = 0; i < hexs.length; i++) {
        var code = parseInt(hexs[i].replace("U+", ""), 16);
        var ch = String.fromCodePoint(code);
        tiles += '<figure class="ws-cp-tile"><b>' + esc(ch) + '</b><code>' + esc(hexs[i]) + "</code><small>" + esc(decs[i] || "") + "</small></figure>";
      }
      var bytes = bm && bm[1].trim() ? bm[1].trim().split(/\s+/).length : 0;
      var range = hexs.length ? (hexs.length > 1 ? hexs[0] + "–" + hexs[hexs.length - 1] : hexs[0]) : "—";
      return '<div class="ws-cp" role="img" aria-label="' + esc(cm[1]) + ' 个字符的码点视图">' + tiles + "</div>" +
        '<div class="ws-cp-facts"><span>字符数 ' + esc(cm[1]) + "</span><span>UTF-8 字节 " + bytes +
        "</span><span>范围 " + esc(range) + "</span></div>";
    }
    function renderConvPipe(raw) {
      var text = String(raw).trim();
      var m = text.match(/^(\S+)\s*\((\d+)\)\s*=\s*(\S+)\s*\((\d+)\)$/);
      if (!m) {
        var ls2 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls2[0] || raw) + "</p>" +
          (ls2.length > 1 ? '<p class="result-details">' + esc(ls2.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      return '<div class="ws-conv" role="img" aria-label="' + esc(m[1]) + "（" + m[2] + " 进制）转换为 " + esc(m[3]) + "（" + m[4] + ' 进制）">' +
        '<span class="ws-conv-src"><b>' + esc(m[1]) + '</b><small>源 ' + m[2] + " 进制</small></span>" +
        '<span class="ws-conv-arrow"><i>→</i><small>' + m[2] + " → " + m[4] + "</small></span>" +
        '<span class="ws-conv-dst"><b>' + esc(m[3]) + '</b><small>目标 ' + m[4] + " 进制</small></span>" +
        "</div>" +
        '<div class="ws-conv-facts"><span>源 ' + m[2] + " 进制</span><span>目标 " + m[4] + " 进制</span>" +
        "<span>结果位数 " + m[3].length + "</span></div>";
    }
    function renderRadixCards(raw) {
      var text = String(raw);
      var lines = text.split(/\r?\n/), map = {};
      for (var i = 0; i < lines.length; i++) {
        var m = lines[i].match(/^(DEC|HEX|BIN|OCT):\s*(.+)$/);
        if (m) map[m[1]] = m[2].trim();
      }
      if (!map.DEC || !map.HEX || !map.BIN || !map.OCT) {
        var ls1 = lines.map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls1[0] || raw) + "</p>" +
          (ls1.length > 1 ? '<p class="result-details">' + esc(ls1.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var defs = [["DEC", "10"], ["HEX", "16"], ["BIN", "2"], ["OCT", "8"]];
      var cards = defs.map(function (d) {
        return '<figure class="ws-radix-card"><figcaption><span class="ws-radix-name">' + d[0] +
          '</span><span class="ws-radix-base">' + d[1] + '</span></figcaption><b class="ws-radix-val">' +
          esc(map[d[0]]) + "</b></figure>";
      }).join("");
      var neg = map.DEC.charAt(0) === "-";
      var width = map.BIN.replace("-", "").length;
      return '<div class="ws-radix" role="img" aria-label="' + esc(map.DEC) + ' 的多进制视图">' + cards + "</div>" +
        '<div class="ws-radix-facts"><span>输入 ' + esc(map.DEC) + "</span><span>符号 " + (neg ? "负" : "正") +
        "</span><span>位宽 " + width + "</span></div>";
    }
    function renderBatchTable(raw) {
      var text = String(raw);
      var hm = text.match(/^目标\s*(\d+)\s*进制（(\d+)\s*个）：/m);
      if (!hm) {
        var ls0 = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls0[0] || raw) + "</p>" +
          (ls0.length > 1 ? '<p class="result-details">' + esc(ls0.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var to = hm[1], total = hm[2], rowsHtml = "", ok = 0, bad = 0;
      var lines = text.split(/\r?\n/).slice(1).filter(function (l) { return l.trim(); });
      for (var i = 0; i < lines.length; i++) {
        var m = lines[i].match(/^(.*?)\s*→\s*(.*)$/);
        if (!m) continue;
        var out = m[2].trim(), isBad = out.indexOf("无法解析") >= 0;
        if (isBad) bad++; else ok++;
        rowsHtml += "<tr><td>" + esc(m[1]) + '</td><td class="ws-batch-out' + (isBad ? " is-bad" : "") + '">' + esc(out) + "</td></tr>";
      }
      return '<div class="ws-batch" role="img" aria-label="目标 ' + esc(to) + " 进制，" + esc(total) + ' 项结果">' +
        '<div class="ws-batch-head"><span class="ws-batch-badge">目标 ' + esc(to) + ' 进制</span><span class="ws-batch-count">' + esc(total) + " 项</span></div>" +
        '<table class="ws-batch-table"><thead><tr><th>输入</th><th>结果</th></tr></thead><tbody>' + rowsHtml + "</tbody></table>" +
        "</div>" +
        '<div class="ws-batch-facts"><span>目标 ' + esc(to) + "</span><span>输入 " + esc(total) + "</span>" +
        "<span>成功 " + ok + "</span><span>失败 " + bad + "</span></div>";
    }
    function renderUtf8ByteRows(raw) {
      var text = String(raw == null ? "" : raw), rows = [], format = "TSV", summary = "";
      try {
        if (text.charAt(0) === "[") {
          var parsed = JSON.parse(text);
          if (!Array.isArray(parsed)) throw new Error("not-array");
          rows = parsed.map(function (r) {
            if (!r || typeof r.cp !== "string" || typeof r.hex !== "string" || typeof r.char !== "string") throw new Error("bad-row");
            return { cp: r.cp, hex: r.hex, char: r.char };
          });
          format = "JSON";
        } else {
          var tableMatch = text.match(/^字符\s+\d+\s*个，字节\s+\d+\s*个\n/);
          if (tableMatch) {
            format = "表格";
            var nl = text.indexOf("\n");
            summary = text.slice(0, nl);
            text.slice(nl + 1).split("\n").forEach(function (line) {
              var m = line.match(/^(U\+[0-9A-F]{4,})  ([0-9A-F]{2}(?: [0-9A-F]{2})*)  ([\s\S]*)$/);
              if (m) rows.push({ cp: m[1], hex: m[2], char: m[3] });
            });
          } else {
            var re = /(?:^|\n)(U\+[0-9A-F]{4,})\t([0-9A-F]{2}(?: [0-9A-F]{2})*)\t/g, match, starts = [];
            while ((match = re.exec(text))) starts.push({ index: match.index, charStart: re.lastIndex, cp: match[1], hex: match[2] });
            for (var si = 0; si < starts.length; si++) {
              var item = starts[si], end = si + 1 < starts.length ? starts[si + 1].index : text.length;
              rows.push({ cp: item.cp, hex: item.hex, char: text.slice(item.charStart, end) });
            }
          }
        }
      } catch (e) { rows = []; }
      if (!rows.length) {
        var lines = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lines[0] || text) + "</p>" +
          (lines.length > 1 ? '<p class="result-details">' + esc(lines.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var limit = 200, shown = rows.slice(0, limit);
      var body = shown.map(function (r) {
        var visibleChar = String(r.char).replace(/\r/g, "\\r").replace(/\n/g, "\\n").replace(/\t/g, "\\t");
        return "<tr><td>" + esc(r.cp) + "</td><td>" + esc(r.hex) + '</td><td class="ws-utf8-char">' + esc(visibleChar) + "</td></tr>";
      }).join("");
      var sm = summary.match(/字符\s+(\d+)\s*个，字节\s+(\d+)\s*个/);
      var facts = "<span>记录 " + rows.length + "</span>" + (sm ? "<span>字符 " + esc(sm[1]) + "</span><span>UTF-8 字节 " + esc(sm[2]) + "</span>" : "<span>完整结果可复制</span>");
      if (rows.length > limit) facts += '<span class="ws-utf8-more">仅显示前 ' + limit + " 条；完整 " + rows.length + " 条可复制</span>";
      var regionLabel = "UTF-8 码点字节字符表，共 " + rows.length + " 条记录" + (rows.length > limit ? "，当前显示前 " + limit + " 条，完整结果可复制" : "");
      return '<div class="ws-batch-head"><span class="ws-batch-badge">UTF-8 字节表</span><span class="ws-batch-count">' + esc(format) + " · " + rows.length + ' 条</span></div>' +
        '<div class="ws-utf8-scroll" role="region" tabindex="0" aria-label="' + esc(regionLabel) + '">' +
        '<table class="ws-batch-table ws-utf8-table"><thead><tr><th scope="col">码点</th><th scope="col">UTF-8 字节</th><th scope="col">字符</th></tr></thead><tbody>' +
        body + "</tbody></table></div>" + '<div class="ws-batch-facts">' + facts + "</div>";
    }
    function renderBcdPair(raw) {
      var text = String(raw).trim();
      var dm = text.match(/^十进制\s*(\d+)\s*→\s*BCD\s*0x([0-9a-fA-F]+)/);
      var bm = text.match(/^BCD\s*0x([0-9a-fA-F]+)\s*→\s*十进制\s*(\d+)/);
      if (!dm && !bm) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var dec = dm ? dm[1] : bm[2];
      var bcd = dm ? dm[2] : bm[1];
      if (bcd.length % 2) bcd = "0" + bcd;
      var dir = dm ? "十进制→BCD" : "BCD→十进制";
      var glyph = dm ? "→" : "←";
      function chips(str, cls) {
        var out = "";
        for (var i = 0; i < str.length; i++) out += '<i class="' + cls + '">' + esc(str.charAt(i)) + "</i>";
        return out;
      }
      return '<div class="ws-bcd" role="img" aria-label="十进制 ' + esc(dec) + ' 与 BCD 0x' + esc(bcd) + ' 对照，方向 ' + dir + '">' +
        '<div class="ws-bcd-side"><span class="ws-bcd-label">十进制</span><div class="ws-bcd-chips">' + chips(dec, "ws-bcd-chip") + "</div></div>" +
        '<div class="ws-bcd-arrow"><span class="ws-bcd-glyph">' + glyph + '</span><span class="ws-bcd-dir">' + dir + "</span></div>" +
        '<div class="ws-bcd-side"><span class="ws-bcd-label">BCD</span><div class="ws-bcd-chips">' + chips(bcd, "ws-bcd-chip hex") + "</div></div>" +
        "</div>" +
        '<div class="ws-bcd-facts"><span>十进制 ' + esc(dec) + "</span><span>BCD 0x" + esc(bcd) + "</span>" +
        "<span>位数 " + dec.length + "</span><span>方向 " + dir + "</span></div>";
    }
    function renderDiffRows(raw) {
      var text = String(raw);
      var ab = text.match(/A\s*0x([0-9a-fA-F]+)[｜|]B\s*0x([0-9a-fA-F]+)/);
      var xm = text.match(/XOR\s*0x([0-9a-fA-F]+)（(-?\d+)）/);
      var dm = text.match(/差异位\s*(\d+)\s*个(?:：([^\n]+))?/);
      var bin = text.match(/二进制\s*([01]{32})/);
      if (!ab || !xm || !bin) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var aBits = (parseInt(ab[1], 16) >>> 0).toString(2).padStart(32, "0");
      var bBits = (parseInt(ab[2], 16) >>> 0).toString(2).padStart(32, "0");
      var xBits = bin[1];
      function row(label, bits) {
        var groups = [];
        for (var g = 0; g < 8; g++) {
          var cs = "";
          for (var i = 0; i < 4; i++) {
            var pos = g * 4 + i, bit = bits.charAt(pos), diff = xBits.charAt(pos) === "1";
            cs += '<i class="ws-bit' + (bit === "1" ? " on" : "") + (diff ? " diff" : "") + '">' + bit + "</i>";
          }
          groups.push('<span class="ws-diff-group">' + cs + "</span>");
        }
        return '<div class="ws-diff-row"><span class="ws-diff-label">' + label + '</span><div class="ws-diff-bits">' + groups.join("") + "</div></div>";
      }
      var diffN = dm ? dm[1] : "0";
      var posText = dm && dm[2] ? dm[2].trim() : "—";
      return '<div class="ws-diff" role="img" aria-label="A 0x' + esc(ab[1]) + ' 与 B 0x' + esc(ab[2]) + ' 差异 ' + diffN + ' 位，XOR 0x' + esc(xm[1]) + '">' +
        row("A", aBits) + row("B", bBits) + row("XOR", xBits) + "</div>" +
        '<div class="ws-diff-facts"><span>XOR 0x' + esc(xm[1]) + "（" + esc(xm[2]) + "）</span>" +
        "<span>差异位 " + esc(diffN) + " 个</span><span>位置 " + esc(posText) + "</span></div>";
    }
    function renderExtractChip(raw) {
      var text = String(raw);
      var fm = text.match(/字段值\s*(-?\d+)（0x([0-9a-fA-F]+)）/);
      var bm = text.match(/二进制\s*([01]+)/);
      var mm = text.match(/掩码\s*0x([0-9a-fA-F]+)/);
      if (!fm || !bm) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      function parseToken(s) {
        var t = String(s == null ? "" : s).trim();
        if (/^0x[0-9a-f]+$/i.test(t)) return parseInt(t.slice(2), 16);
        if (/^0b[01]+$/i.test(t)) return parseInt(t.slice(2), 2);
        if (/^0o[0-7]+$/i.test(t)) return parseInt(t.slice(2), 8);
        if (/^-?\d+$/.test(t)) return parseInt(t, 10);
        return NaN;
      }
      var bits = bm[1], width = bits.length;
      var shiftEl = document.getElementById("ff_shift"), nEl = document.getElementById("ff_n");
      var shift = shiftEl && shiftEl.value !== "" ? Number(shiftEl.value) : null;
      var srcNum = nEl ? parseToken(nEl.value) : NaN;
      var srcHtml = "";
      if (!isNaN(srcNum)) {
        var srcBits = (srcNum >>> 0).toString(2).padStart(32, "0"), groups = [];
        for (var g = 0; g < 8; g++) {
          var cs = "";
          for (var i = 0; i < 4; i++) {
            var pos = g * 4 + i, bit = srcBits.charAt(pos), b = 31 - pos;
            var hit = shift != null && b >= shift && b < shift + width;
            cs += '<i class="ws-bit' + (bit === "1" ? " on" : "") + (hit ? " hit" : "") + '">' + bit + "</i>";
          }
          groups.push('<span class="ws-bits-group">' + cs + "</span>");
        }
        srcHtml = '<div class="ws-extract-src"><span class="ws-extract-label">源值</span><div class="ws-bits">' + groups.join("") + "</div></div>";
      }
      var out = "";
      for (var k = 0; k < bits.length; k++) {
        out += '<i class="ws-bit' + (bits.charAt(k) === "1" ? " on" : "") + '">' + bits.charAt(k) + "</i>";
      }
      var posText = shift != null ? "位置 " + shift + "–" + (shift + width - 1) : "位置 —";
      return '<div class="ws-extract" role="img" aria-label="提取字段 0x' + esc(fm[2]) + '，' + posText + '">' +
        srcHtml +
        '<div class="ws-extract-card"><span class="ws-extract-hex">0x' + esc(fm[2]) + '</span><div class="ws-extract-out">' + out + "</div></div>" +
        "</div>" +
        '<div class="ws-extract-facts"><span>字段 ' + esc(fm[1]) + "</span><span>位宽 " + width + "</span>" +
        "<span>" + posText + "</span>" + (mm ? "<span>掩码 0x" + esc(mm[1]) + "</span>" : "") + "</div>";
    }
    function renderBitFlipPair(raw) {
      var text = String(raw);
      var bm = text.match(/位号\s*(\d+)[｜|]\s*([A-Za-z]+)/);
      var before = text.match(/原值\s*0x([0-9a-fA-F]+)（(-?\d+)）/);
      var after = text.match(/结果\s*0x([0-9a-fA-F]+)（(-?\d+)）/);
      var bin = text.match(/二进制\s*([01]{32})/);
      if (!bm || !before || !after || !bin) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var b = Number(bm[1]), act = bm[2];
      var beforeBits = (Number(before[2]) >>> 0).toString(2).padStart(32, "0");
      var afterBits = bin[1];
      var beforeBit = beforeBits.charAt(31 - b);
      var afterBit = afterBits.charAt(31 - b);
      function strip(bits) {
        var groups = [];
        for (var g = 0; g < 8; g++) {
          var cs = "";
          for (var i = 0; i < 4; i++) {
            var pos = g * 4 + i;
            cs += '<i class="ws-bit' + (bits.charAt(pos) === "1" ? " on" : "") + (31 - pos === b ? " target" : "") + '">' + bits.charAt(pos) + "</i>";
          }
          groups.push('<span class="ws-flip-group">' + cs + "</span>");
        }
        return groups.join("");
      }
      return '<div class="ws-flip" role="img" aria-label="第 ' + b + ' 位 ' + esc(act) + '，原值 ' + esc(before[2]) + ' 结果 ' + esc(after[2]) + '">' +
        '<div class="ws-flip-head"><span>位 <b>' + b + "</b> · " + esc(act) + "</span>" +
        '<div class="ws-flip-cards"><span class="ws-flip-cell"><small>原值位</small><span class="ws-flip-card' + (beforeBit === "1" ? " on" : "") + '">' + beforeBit + "</span></span>" +
        '<span class="ws-flip-arrow">→</span>' +
        '<span class="ws-flip-cell"><small>结果位</small><span class="ws-flip-card' + (afterBit === "1" ? " on" : "") + '">' + afterBit + "</span></span></div></div>" +
        '<div class="ws-flip-row"><span class="ws-flip-label">原值</span><div class="ws-flip-bits">' + strip(beforeBits) + "</div></div>" +
        '<div class="ws-flip-row"><span class="ws-flip-label">结果</span><div class="ws-flip-bits">' + strip(afterBits) + "</div></div>" +
        "</div>" +
        '<div class="ws-flip-facts"><span>原值 0x' + esc(before[1]) + "（" + esc(before[2]) + "）</span>" +
        "<span>结果 0x" + esc(after[1]) + "（" + esc(after[2]) + "）</span>" +
        "<span>位号 " + b + "</span><span>操作 " + esc(act) + "</span></div>";
    }
    function renderFieldWindow(raw) {
      var text = String(raw);
      var mm = text.match(/掩码\s*0x([0-9a-fA-F]+)[｜|]\s*起始位\s*(\d+)[｜|]\s*位宽\s*(\d+)/);
      var fm = text.match(/字段值\s*0x([0-9a-fA-F]+)/);
      var rm = text.match(/结果\s*0x([0-9a-fA-F]+)（(-?\d+)）/);
      var bm = text.match(/二进制\s*([01]{32})/);
      if (!mm || !rm || !bm) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var sh = Number(mm[2]), w = Number(mm[3]), bits = bm[1], groups = [];
      for (var g = 0; g < 8; g++) {
        var cs = "";
        for (var i = 0; i < 4; i++) {
          var pos = g * 4 + i, b = 31 - pos, bit = bits.charAt(pos);
          var inWin = b >= sh && b < sh + w;
          cs += '<i class="ws-bit' + (bit === "1" ? " on" : "") + (inWin ? " field" : "") + '">' + bit + "</i>";
        }
        groups.push('<span class="ws-bits-group">' + cs + "</span>");
      }
      return '<div class="ws-bits ws-field" role="img" aria-label="结果 0x' + esc(rm[1]) + '，插入窗口 第 ' + sh + ' 位起 ' + w + ' 位">' +
        groups.join("") + "</div>" +
        '<div class="ws-field-facts"><span>结果 0x' + esc(rm[1]) + "（" + esc(rm[2]) + "）</span>" +
        (fm ? "<span>字段 0x" + esc(fm[1]) + "</span>" : "") +
        "<span>起始位 " + sh + "</span><span>位宽 " + w + "</span>" +
        "<span>掩码 0x" + esc(mm[1]) + "</span></div>";
    }
    function renderRgbTriple(raw) {
      var text = String(raw);
      var hex = (text.match(/颜色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var rgb = (text.match(/rgb\(([^)]+)\)/) || [])[1];
      if (!hex || !rgb) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var vals = rgb.split(",").map(function (s) { return parseInt(s, 10) || 0; });
      var ch = ["R", "G", "B"], cols = ["rgb(255,59,48)", "rgb(52,199,89)", "rgb(0,122,255)"];
      return '<div class="ws-triple-head"><span class="ws-triple-swatch" style="background:' + esc(hex) +
        '" aria-label="' + esc(hex) + '"></span><code class="ws-triple-hex">' + esc(hex) + "</code></div>" +
        '<div class="ws-triple">' + vals.slice(0, 3).map(function (v, i) {
          return '<figure class="ws-triple-cell"><span class="ws-triple-chip" style="background:' + cols[i] +
            '"></span><figcaption><span class="ws-triple-name">' + ch[i] + "</span><b>" + v + "</b></figcaption></figure>";
        }).join("") + "</div>";
    }
    function renderInvert(raw) {
      var text = String(raw);
      var old = (text.match(/原色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var inv = (text.match(/反色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var rgb = (text.match(/RGB\s*([\d,\s]+)/) || [])[1];
      if (!old || !inv) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      return '<p class="ws-invert-primary">反色 ' + esc(inv) + "</p>" +
        '<div class="ws-invert-pair">' +
        '<span class="ws-invert-item"><i class="ws-invert-chip" style="background:' + esc(old) + '" aria-label="原色 ' + esc(old) + '"></i>原色 ' + esc(old) + "</span>" +
        '<span class="ws-invert-item"><i class="ws-invert-chip" style="background:' + esc(inv) + '" aria-label="反色 ' + esc(inv) + '"></i>反色 ' + esc(inv) + "</span>" +
        "</div>" + (rgb ? '<p class="ws-invert-rgb">RGB ' + esc(rgb.trim()) + "</p>" : "");
    }
    function renderDarkenScale(raw) {
      var text = String(raw);
      var nu = (text.match(/颜色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var old = (text.match(/原色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var rgb = (text.match(/rgb\(([^)]+)\)/) || [])[1];
      if (!nu || !old) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var amtEl = document.getElementById("ff_amount");
      var amt = amtEl ? Math.max(0, Math.min(100, Number(amtEl.value || 0))) : 0;
      return '<div class="ws-darken-chip" style="background:' + esc(nu) + '" aria-label="' + esc(nu) + '"></div>' +
        '<div class="ws-darken-scale" role="meter" aria-label="压暗幅度" aria-valuenow="' + amt +
        '" aria-valuemin="0" aria-valuemax="100"><span class="ws-darken-fill" style="width:' + amt + '%"></span></div>' +
        '<div class="ws-darken-meta"><span>幅度 ' + amt + '%</span><span>原色 <i class="ws-darken-origin" style="background:' +
        esc(old) + '"></i>' + esc(old) + "</span>" +
        (rgb ? "<span>" + esc(nu) + " ｜ rgb(" + esc(rgb) + ")</span>" : "") + "</div>";
    }
    function renderAlphaStage(raw) {
      var text = String(raw);
      var rgba = (text.match(/rgba\([^)]*\)/) || [])[0];
      var old = (text.match(/原色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var h8 = (text.match(/hex8\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      if (!rgba) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      return '<div class="ws-alpha-stage"><div class="ws-alpha-chip" style="background:' + esc(rgba) +
        '" aria-label="' + esc(rgba) + '"></div></div>' +
        '<div class="ws-alpha-facts"><span>' + esc(rgba) + "</span>" +
        (old ? "<span>原色 " + esc(old) + "</span>" : "") +
        (h8 ? "<span>hex8 " + esc(h8) + "</span>" : "") + "</div>";
    }
    function renderLightenPair(raw) {
      var text = String(raw);
      var nu = (text.match(/颜色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var old = (text.match(/原色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var rgb = (text.match(/rgb\(([^)]+)\)/) || [])[1];
      if (!nu || !old) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      function cell(label, hex) {
        return '<figure class="ws-gray-cell"><span class="ws-gray-chip" style="background:' + esc(hex) +
          '"></span><figcaption><span class="ws-gray-label">' + esc(label) + '</span><code class="ws-gray-hex">' + esc(hex) + "</code></figcaption></figure>";
      }
      return '<div class="ws-gray">' + cell("原色", old) + cell("变亮", nu) + "</div>" +
        '<div class="ws-gray-facts">' + (rgb ? "<span>rgb(" + esc(rgb) + ")</span>" : "") + "</div>";
    }
    function renderHslGauge(raw) {
      var text = String(raw);
      var hex = (text.match(/颜色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var hm = text.match(/色相\s*(\d+)°/);
      var sm = text.match(/饱和度\s*(\d+)%/);
      var lm = text.match(/亮度\s*(\d+)%/);
      if (!hex || !hm || !sm || !lm) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var rows = [
        { name: "色相", val: hm[1] + "°", pct: Number(hm[1]) / 359 * 100, bg: "linear-gradient(90deg,rgb(255,59,48),rgb(255,204,0),rgb(52,199,89),rgb(0,122,255),rgb(175,82,222),rgb(255,59,48))" },
        { name: "饱和度", val: sm[1] + "%", pct: Number(sm[1]), bg: esc(hex) },
        { name: "亮度", val: lm[1] + "%", pct: Number(lm[1]), bg: esc(hex) }
      ];
      return '<div class="ws-gauge-chip" style="background:' + esc(hex) + '" aria-label="颜色 ' + esc(hex) + '"></div>' +
        rows.map(function (r) {
          return '<div class="ws-gauge-row"><span class="ws-gauge-name">' + r.name + "</span>" +
            '<span class="ws-gauge-track"><span class="ws-gauge-fill" style="width:' + r.pct.toFixed(1) + "%;background:" + r.bg + '"></span></span>' +
            '<span class="ws-gauge-val">' + esc(r.val) + "</span></div>";
        }).join("");
    }
    function renderVarBand(raw) {
      var text = String(raw), cells = [], m;
      var re = /--color-(\d+):\s*(#[0-9a-fA-F]{3,8})/g;
      while ((m = re.exec(text))) cells.push({ name: "--color-" + m[1], hex: m[2] });
      if (!cells.length) {
        var re2 = /"(\d+)":"(#[0-9a-fA-F]{3,8})"/g;
        while ((m = re2.exec(text))) cells.push({ name: "--color-" + m[1], hex: m[2] });
      }
      if (!cells.length) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      return '<div class="ws-vars">' + cells.map(function (c) {
        return '<figure class="ws-vars-cell"><span class="ws-vars-chip" style="background:' + esc(c.hex) +
          '"></span><figcaption><span class="ws-vars-name">' + esc(c.name) + '</span><code class="ws-vars-hex">' +
          esc(c.hex) + "</code></figcaption></figure>";
      }).join("") + "</div>";
    }
    function renderKelvin(raw) {
      var text = String(raw);
      var km = text.match(/(\d+)K\s*近似色\s*(#[0-9a-fA-F]{3,8})/);
      if (!km) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var k = km[1], hex = km[2];
      var scene = (text.match(/场景\s*(\S+)/) || [])[1] || "";
      var rgb = (text.match(/RGB\s*([\d,\s]+)/) || [])[1] || "";
      return '<div class="ws-kelvin-chip" style="background:' + esc(hex) + '" aria-label="' + esc(k) + "K " + esc(scene) + '"></div>' +
        '<p class="ws-kelvin-title">' + esc(k) + "K" + (scene ? " · " + esc(scene) : "") + "</p>" +
        '<p class="ws-kelvin-meta">' + esc(hex) + (rgb ? " ｜ RGB " + esc(rgb.trim()) : "") + "</p>";
    }
    function renderShortPair(raw) {
      var text = String(raw);
      var orig = (text.match(/原输入\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var expanded = (text.match(/展开\s*(#[0-9a-fA-F]{3,8})/) || text.match(/保持\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var shortV = (text.match(/简写\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      if (!expanded) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var cells = [];
      if (orig) { cells.push({ label: "原输入", hex: orig }); cells.push({ label: "展开", hex: expanded }); }
      else if (shortV) { cells.push({ label: "展开", hex: expanded }); cells.push({ label: "简写", hex: shortV }); }
      else { cells.push({ label: "保持", hex: expanded }); }
      var fail = /不可简写/.test(text);
      var note = (text.match(/说明：\s*([^\n]+)/) || [])[1] || "";
      return '<div class="ws-short">' + cells.map(function (c) {
        return '<figure class="ws-short-cell"><span class="ws-short-chip" style="background:' + esc(c.hex) +
          '"></span><figcaption><span class="ws-short-label">' + esc(c.label) + '</span><code class="ws-short-hex">' + esc(c.hex) + "</code></figcaption></figure>";
      }).join("") + "</div>" +
        '<div class="ws-short-status"><span class="ws-short-tag ' + (fail ? "is-fail" : "is-pass") + '">' +
        (fail ? "不可简写" : "可简写") + "</span>" + (note ? "<span>" + esc(note) + "</span>" : "") + "</div>";
    }
    function renderGrayPair(raw) {
      var text = String(raw);
      var orig = (text.match(/原色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var gray = (text.match(/灰度色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var gv = (text.match(/灰度值\s*([\d.]+)/) || [])[1];
      var pct = (text.match(/灰度值\s*[\d.]+\s*[（(]([\d.]+)%/) || [])[1];
      var tip = (text.match(/建议文字色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var ratio = (text.match(/对比度\s*([\d.]+)\s*:\s*1/) || [])[1];
      var lvl = (text.match(/·\s*(AAA 通过|AA 通过|未达标)/) || [])[1];
      if (!orig || !gray) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      function cell(label, hex) {
        return '<figure class="ws-gray-cell"><span class="ws-gray-chip" style="background:' + esc(hex) +
          '"></span><figcaption><span class="ws-gray-label">' + esc(label) + '</span><code class="ws-gray-hex">' + esc(hex) + "</code></figcaption></figure>";
      }
      var fail = lvl === "未达标";
      return '<div class="ws-gray">' + cell("原色", orig) + cell("灰度色", gray) + "</div>" +
        '<div class="ws-gray-facts">' +
        (gv ? "<span>灰度值 " + esc(gv) + (pct ? "（" + esc(pct) + "%）" : "") + "</span>" : "") +
        (tip ? "<span>建议文字色 <code>" + esc(tip) + "</code></span>" : "") +
        (ratio ? "<span>对比度 " + esc(ratio) + " : 1</span>" : "") +
        (lvl ? '<span class="ws-gray-tag ' + (fail ? "is-fail" : "is-pass") + '">' + esc(lvl) + "</span>" : "") +
        "</div>";
    }
    function renderHarmony(raw) {
      var text = String(raw), cells = [], m;
      var re = /(原色|补色|三元色)\s*(#[0-9a-fA-F]{3,8})/g;
      while ((m = re.exec(text))) cells.push({ label: m[1], hex: m[2] });
      if (!cells.length) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      return '<div class="ws-harmony">' + cells.map(function (c) {
        return '<figure class="ws-harmony-cell"><span class="ws-harmony-chip" style="background:' + esc(c.hex) +
          '"></span><figcaption><span class="ws-harmony-label">' + esc(c.label) + '</span><code class="ws-harmony-hex">' +
          esc(c.hex) + "</code></figcaption></figure>";
      }).join("") + "</div>";
    }
    function renderMix(raw) {
      var text = String(raw);
      var res = (text.match(/颜色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var ab = text.match(/A\s*(#[0-9a-fA-F]{3,8})[^\n]*?B\s*(#[0-9a-fA-F]{3,8})[^\n]*?([\d.]+)%/);
      var rgb = (text.match(/rgb\(([^)]+)\)/) || [])[1];
      if (!res || !ab) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var w = Math.max(0, Math.min(100, Number(ab[3])));
      function cell(label, hex, isRes) {
        return '<figure class="ws-mix-cell' + (isRes ? " is-result" : "") + '">' +
          '<span class="ws-mix-chip" style="background:' + esc(hex) + '"></span>' +
          '<figcaption><span class="ws-mix-label">' + esc(label) + '</span><code class="ws-mix-hex">' + esc(hex) + "</code></figcaption></figure>";
      }
      return '<div class="ws-mix">' + cell("A", ab[1]) + cell("B", ab[2]) + cell("混合", res, true) + "</div>" +
        '<div class="ws-mix-weight"><span class="ws-mix-weight-track" role="meter" aria-label="B 权重" aria-valuenow="' + w +
        '" aria-valuemin="0" aria-valuemax="100"><span class="ws-mix-weight-fill" style="width:' + w +
        '%"></span></span><span class="ws-mix-weight-label">B 权重 ' + w + "%</span></div>" +
        (rgb ? '<p class="ws-mix-rgb">rgb(' + esc(rgb) + ")</p>" : "");
    }
    function renderShadow(raw) {
      var text = String(raw);
      var m = text.match(/box-shadow:\s*([^;\n]+);?/);
      var value = m ? m[1].trim() : "";
      var lines = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!value && lines.length && /^-?\d/.test(lines[0])) value = lines[0];
      if (!value) {
        return '<p class="result-primary">' + esc(lines[0] || raw) + "</p>" +
          (lines.length > 1 ? '<p class="result-details">' + esc(lines.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var facts = lines.filter(function (l) { return !/^box-shadow:/.test(l) && l !== value && !/^\{/.test(l); });
      return '<div class="rv-shadow-stage"><div class="rv-shadow-card" style="box-shadow:' + esc(value) +
        '" aria-label="阴影预览 ' + esc(value) + '"></div></div>' +
        '<pre class="rv-code">box-shadow: ' + esc(value) + ";</pre>" +
        (facts.length ? '<div class="rv-shadow-facts">' + facts.map(function (f) { return "<span>" + esc(f) + "</span>"; }).join("") + "</div>" : "");
    }
    function renderGradient(raw) {
      var text = String(raw);
      var gradM = text.match(/linear-gradient\([^)]*\)/);
      if (!gradM) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var grad = gradM[0];
      var facts = text.split(/\r?\n/).map(function (s) { return s.trim(); })
        .filter(function (l) { return l && !/^linear-gradient/.test(l); });
      return '<div class="rv-grad-band" style="background:' + esc(grad) + '" aria-label="渐变预览 ' + esc(grad) + '"></div>' +
        '<pre class="rv-code">' + esc(grad) + "</pre>" +
        (facts.length ? '<div class="rv-grad-facts">' + facts.map(function (f) { return "<span>" + esc(f) + "</span>"; }).join("") + "</div>" : "");
    }
    function renderBand(raw) {
      var text = String(raw), stops = [], m;
      var re = /(-?\d+)%\s+(#[0-9a-fA-F]{3,8})/g;
      while ((m = re.exec(text))) stops.push({ label: m[1] + "%", hex: m[2] });
      if (!stops.length) {
        var re2 = /(--p-\d+):\s*(#[0-9a-fA-F]{3,8})/g;
        while ((m = re2.exec(text))) stops.push({ label: m[1], hex: m[2] });
      }
      if (!stops.length) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      return '<div class="rv-band' + (stops.length > 5 ? " is-nine" : "") + '">' + stops.map(function (s) {
        return '<figure class="rv-band-cell"><span class="rv-band-chip" style="background:' + esc(s.hex) +
          '"></span><figcaption><span class="rv-band-pct">' + esc(s.label) + '</span><code class="rv-band-hex">' +
          esc(s.hex) + "</code></figcaption></figure>";
      }).join("") + "</div>";
    }
    function renderBars(raw) {
      var text = String(raw);
      var hm = text.match(/颜色\s*(#[0-9a-fA-F]{3,8})/) || text.match(/(#[0-9a-fA-F]{3,8})/);
      var hex = hm ? hm[1] : "";
      var rgb = (text.match(/rgb\(([^)]+)\)/) || [])[1] || "";
      var shortM = text.match(/简写\s*(#[0-9a-fA-F]{3,8}|不可简写)/);
      var short = shortM ? shortM[1] : "";
      if (!hex && !rgb) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var vals = rgb ? rgb.split(",").map(function (s) { return parseInt(s, 10); }) : [];
      var chan = ["R", "G", "B"], cols = ["rgb(255,59,48)", "rgb(52,199,89)", "rgb(0,122,255)"];
      var html = '<div class="rv-hero-row">';
      if (hex) html += '<span class="rv-swatch" style="background:' + esc(hex) + '" aria-label="颜色 ' + esc(hex) + '"></span>';
      html += '<div class="rv-hero-meta"><p class="rv-hex">' + esc(hex || "—") + "</p>";
      if (short) html += '<span class="rv-short">简写 ' + esc(short) + "</span>";
      if (rgb) html += '<p class="rv-rgb">rgb(' + esc(rgb) + ")</p>";
      html += "</div></div>";
      if (vals.length === 3) {
        html += '<div class="rv-bars">' + vals.map(function (v, i) {
          v = isNaN(v) ? 0 : Math.max(0, Math.min(255, v));
          var w = (v / 255) * 100;
          return '<div class="rv-bar" role="meter" aria-label="' + chan[i] + ' 通道" aria-valuenow="' + v +
            '" aria-valuemin="0" aria-valuemax="255"><span class="rv-bar-label">' + chan[i] +
            '</span><span class="rv-bar-track"><span class="rv-bar-fill" style="width:' + w.toFixed(1) +
            "%;background:" + cols[i] + '"></span></span><span class="rv-bar-val">' + v + "</span></div>";
        }).join("") + "</div>";
      }
      return html;
    }
    function renderHero(raw) {
      var text = String(raw);
      var hex = swatchesFrom(text)[0] || "";
      var rgb = (text.match(/rgb\(([^)]+)\)/) || [])[1] || "";
      if (!hex && !rgb) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var parts = rgb ? rgb.split(",").map(function (s) { return s.trim(); }) : [];
      var html = "";
      if (hex) html += '<div class="ws-hero-chip" style="background:' + esc(hex) + '" aria-label="颜色 ' + esc(hex) + '"></div>';
      if (hex) html += '<p class="ws-hero-hex">' + esc(hex) + "</p>";
      if (rgb) html += '<p class="ws-hero-rgb">rgb(<b>' + esc(rgb) + "</b>)</p>";
      if (parts.length === 3) html += '<div class="ws-hero-parts">' + ["R", "G", "B"].map(function (k, i) {
        return '<span class="ws-hero-part"><em>' + k + "</em>" + esc(parts[i]) + "</span>";
      }).join("") + "</div>";
      return html;
    }
    function renderRuler(raw) {
      var text = String(raw);
      var lumM = text.match(/相对亮度\s*([\d.]+)/);
      if (!lumM) {
        var ls = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(ls[0] || raw) + "</p>" +
          (ls.length > 1 ? '<p class="result-details">' + esc(ls.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var v = Number(lumM[1]);
      var pct = (text.match(/百分比\s*([\d.]+)%/) || [])[1];
      var tip = (text.match(/建议文字\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var hex = (text.match(/色值\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var p = Math.max(0, Math.min(100, v * 100)).toFixed(1);
      var html = '<p class="rv-primary">相对亮度 <b>' + esc(lumM[1]) + "</b></p>" +
        '<div class="rv-scale" role="meter" aria-valuenow="' + v + '" aria-valuemin="0" aria-valuemax="1" aria-label="相对亮度">' +
        '<span class="rv-scale-fill" style="width:' + p + '%"></span>' +
        '<span class="rv-scale-mark" style="left:17.9%"></span>' +
        '<span class="rv-scale-dot" style="left:' + p + '%"></span></div>' +
        '<p class="rv-scale-note">阈值 0.179 ｜ 当前在阈值' + (v > 0.179 ? "右侧（建议深色文字）" : "左侧（建议浅色文字）") + "</p>";
      if (hex || pct || tip) {
        html += '<dl class="rv-facts">' +
          (hex ? "<div><dt>色值</dt><dd>" + esc(hex) + "</dd></div>" : "") +
          (pct ? "<div><dt>百分比</dt><dd>" + esc(pct) + "%</dd></div>" : "") +
          (tip ? "<div><dt>建议文字</dt><dd>" + esc(tip) + ' <span class="rv-chip" style="background:' + esc(tip) + '"></span></dd></div>' : "") +
          "</dl>";
      }
      return html;
    }
    function renderDecision(raw) {
      var text = String(raw);
      var bg = (text.match(/背景\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var best = (text.match(/建议文字色\s*(#[0-9a-fA-F]{3,8})/) || [])[1];
      var options = [], m;
      var re = /(黑字|白字)\s*([\d.]+)\s*[:：]\s*1\s*[（(]([^）)]+)[）)]/g;
      while ((m = re.exec(text))) options.push({ name: m[1], ratio: m[2], grade: m[3], hex: m[1] === "黑字" ? "#000000" : "#ffffff" });
      if (!bg || !best || !options.length) {
        var lines = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        return '<p class="result-primary">' + esc(lines[0] || raw) + "</p>" +
          (lines.length > 1 ? '<p class="result-details">' + esc(lines.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      return '<div class="ws-decision">' +
        '<div class="ws-decision-sample" style="background:' + esc(bg) + ';color:' + esc(best) +
        '" aria-label="推荐文字色 ' + esc(best) + ' 在背景 ' + esc(bg) + ' 上的示例"><span>示例文字 Aa 123</span></div>' +
        '<p class="ws-decision-verdict" role="status">建议文字色 <code>' + esc(best) + "</code></p>" +
        '<ul class="ws-options">' + options.map(function (o) {
          var isBest = o.hex.toLowerCase() === best.toLowerCase();
          var fail = /未/.test(o.grade);
          return '<li class="ws-option' + (isBest ? " is-best" : "") + '">' +
            '<span class="ws-chip-sm" style="background:' + esc(o.hex) + '"></span>' +
            '<span class="ws-option-name">' + esc(o.name) + " <b>" + esc(o.ratio) + '</b> : 1</span>' +
            '<span class="ws-grade ' + (fail ? "is-fail" : "is-pass") + '">' + esc(o.grade) + "</span></li>";
        }).join("") + "</ul></div>";
    }
    function renderKeyPathList(raw) {
      var text=String(raw),splitAt=text.indexOf("\n\n"),head=splitAt>=0?text.slice(0,splitAt):"";
      var paths=head.match(/^路径 = (\d+) 条/m),containers=head.match(/^容器 = (\d+) 个/m),depth=head.match(/^最大深度 = (\d+)/m);
      var total=paths?Number(paths[1]):0;
      card.dataset.paths=String(total);card.dataset.containers=containers?containers[1]:"";card.dataset.depth=depth?depth[1]:"";
      var summary='<div class="keypath-summary"><span>路径 <b>'+esc(paths?paths[1]:"0")+'</b> 条</span><span>容器 <b>'+esc(containers?containers[1]:"0")+'</b> 个</span><span>最大深度 <b>'+esc(depth?depth[1]:"0")+'</b></span></div>';
      return summary+'<div class="keypath-list" role="list" data-rendered="0"></div>'+(total>500?'<button type="button" id="keypathMore" class="ghost keypath-more" hidden></button>':'');
    }
    function mountKeyPathRows(raw,start,count){
      var list=card.querySelector(".keypath-list"),more=card.querySelector("#keypathMore");if(!list)return;
      var lines=String(raw).split("\n").slice(4),end=Math.min(lines.length,start+count),frag=document.createDocumentFragment();
      for(var i=start;i<end;i++){
        var row=document.createElement("div");row.className="keypath-row";row.setAttribute("role","listitem");
        var code=document.createElement("code");code.textContent=lines[i];
        var button=document.createElement("button");button.type="button";button.className="keypath-copy";button.setAttribute("data-keypath-copy",String(i));button.setAttribute("aria-label","复制路径 "+lines[i]);button.textContent="复制";
        row.appendChild(code);row.appendChild(button);frag.appendChild(row);
      }
      list.appendChild(frag);list.dataset.rendered=String(end);
      if(more){if(end<lines.length){more.hidden=false;more.textContent="显示其余 "+(lines.length-end)+" 行";}else more.hidden=true;}
    }
    function renderStrip(raw) {
      var text = String(raw);
      var lines = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      var re = /([\u4e00-\u9fa5A-Za-z]{2,6})\s*(#[0-9a-fA-F]{3,8})/g;
      var m, cells = [], seen = {};
      while ((m = re.exec(text))) {
        var key = m[1] + m[2];
        if (seen[key]) continue;
        seen[key] = 1;
        cells.push({ label: m[1], hex: m[2] });
        if (cells.length >= 3) break;
      }
      var facts = lines.filter(function (l) { return !/#[0-9a-fA-F]{3,8}/.test(l); });
      if (!cells.length) {
        return '<p class="result-primary">' + esc(lines[0] || raw) + "</p>" +
          (lines.length > 1 ? '<p class="result-details">' + esc(lines.slice(1).join("\n")).replace(/\n/g, "<br>") + "</p>" : "");
      }
      var html = '<div class="ws-strip">' + cells.map(function (c, i) {
        return '<figure class="ws-cell' + (i === 0 ? " is-result" : "") + '">' +
          '<span class="ws-chip-lg" style="background:' + esc(c.hex) + '"></span>' +
          '<figcaption><span class="ws-cell-label">' + esc(c.label) + '</span>' +
          '<code class="ws-cell-hex">' + esc(c.hex) + "</code></figcaption></figure>";
      }).join("") + "</div>";
      if (facts.length) html += '<p class="ws-formula">' + esc(facts[facts.length - 1]) + "</p>";
      return html;
    }
    function renderSocialSpec(raw) {
      var lines = String(raw).split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      var head = lines[0] || "";
      var m = head.match(/^(.+?)：(\d+)\s*[×x]\s*(\d+)\s*px（(.+?)）$/);
      var plat = m ? m[1] : head, w = m ? m[2] : "—", h = m ? m[3] : "—", ratio = m ? m[4] : "—";
      var note = lines.slice(1).join(" ");
      var size = w + " × " + h + " px";
      return '<div class="ws-social" role="group" aria-label="' + esc(plat + " " + size + "，" + ratio + (note ? "，" + note : "")) + '">' +
        '<div class="ws-social-hero"><small>' + esc(plat) + '</small><b>' + esc(size) + '</b><i>' + esc(ratio) + '</i></div>' +
        (note ? '<div class="ws-social-note">' + esc(note) + '</div>' : '') +
        '</div>';
    }
    function renderSpriteGrid(raw) {
      var text = String(raw);
      var gm = text.match(/网格\s*(\d+)\s*[×x]\s*(\d+)/);
      var cm = text.match(/画布\s*(\d+)\s*[×x]\s*(\d+)\s*px/);
      var lm = text.match(/最后一行使用\s*(\d+)\s*格/);
      var cols = gm ? Number(gm[1]) : 0, rows = gm ? Number(gm[2]) : 0;
      var cw = cm ? Number(cm[1]) : 0, ch = cm ? Number(cm[2]) : 0;
      var last = lm ? Number(lm[1]) : 0;
      var size = cm ? cw + " × " + ch + " px" : "—";
      var gridTxt = cols + " × " + rows;
      var total = cols * rows, filled = (rows - 1) * cols + last;
      var LIMIT = 480, shown = Math.min(total, LIMIT);
      var cells = "";
      for (var i = 0; i < shown; i++) {
        cells += i < filled ? "<i></i>" : '<i class="is-gap"></i>';
      }
      var extra = total > LIMIT ? '<span class="ws-sprite-cap">仅示意前 ' + shown + ' 格（共 ' + total + ' 格）</span>' : "";
      return '<div class="ws-sprite" role="group" aria-label="网格 ' + esc(gridTxt) + "，画布 " + esc(size) + "，最后一行 " + esc(last) + ' 格">' +
        '<div class="ws-sprite-hero"><small>画布</small><b>' + esc(size) + '</b><span>网格 ' + esc(gridTxt) + ' · 最后一行 ' + esc(last) + ' 格</span></div>' +
        '<div class="ws-sprite-grid" role="img" aria-label="网格示意 ' + esc(cols) + " 列 " + esc(rows) + " 行，末行 " + esc(last) + ' 格" style="grid-template-columns:repeat(' + cols + ',minmax(10px,1fr))">' + cells + '</div>' + extra +
        '<div class="ws-sprite-facts"><span><small>网格</small><b>' + esc(gridTxt) + '</b></span><span><small>最后一行</small><b>' + esc(last) + ' 格</b></span></div>' +
        '</div>';
    }
    function renderTileGrid(raw) {
      var text = String(raw);
      var im = text.match(/整图\s*(\d+)\s*[×x]\s*(\d+)/);
      var bm = text.match(/单块\s*(\d+)\s*[×x]\s*(\d+)/);
      var re = /第\s*(\d+)\s*块\s*x=(-?\d+)\s*y=(-?\d+)\s*(\d+)\s*[×x]\s*(\d+)/g, m, cells = "", n = 0;
      while ((m = re.exec(text))) {
        n++;
        cells += '<span class="ws-tile-cell"><b>' + esc(m[1]) + '</b><small>x=' + esc(m[2]) + ' y=' + esc(m[3]) + '</small></span>';
      }
      var whole = im ? im[1] + " × " + im[2] : "—";
      var block = bm ? bm[1] + " × " + bm[2] + " px" : "—";
      return '<div class="ws-tile" role="group" aria-label="单块 ' + esc(block) + "，整图 " + esc(whole) + " px，" + n + ' 块">' +
        '<div class="ws-tile-hero"><small>单块</small><b>' + esc(block) + '</b><span>整图 ' + esc(whole) + ' px</span></div>' +
        '<div class="ws-tile-grid" role="img" aria-label="九宫格切块示意，' + n + ' 块">' + cells + '</div>' +
        '<div class="ws-tile-facts"><span><small>整图</small><b>' + esc(whole) + ' px</b></span><span><small>单块</small><b>' + esc(block) + '</b></span><span><small>块数</small><b>' + n + ' 块</b></span></div>' +
        '</div>';
    }
    function renderWmFrame(raw) {
      var text = String(raw);
      var cm = text.match(/画布\s*(\d+)\s*[×x]\s*(\d+)/);
      var wm = text.match(/水印\s*(\d+)\s*[×x]\s*(\d+)/);
      var pm = text.match(/位置\s*([a-z]+)/i);
      var zm = text.match(/坐标\s*x=(-?\d+),\s*y=(-?\d+)/);
      var rm = text.match(/右下角版权位\s*x=(-?\d+),\s*y=(-?\d+)/);
      var W = cm ? Number(cm[1]) : 0, H = cm ? Number(cm[2]) : 0;
      var ww = wm ? Number(wm[1]) : 0, wh = wm ? Number(wm[2]) : 0;
      var pos = pm ? pm[1].toLowerCase() : "—";
      var coord = zm ? "x=" + zm[1] + ", y=" + zm[2] : "—";
      var copy = rm ? "x=" + rm[1] + ", y=" + rm[2] : "—";
      var lp = W > 0 && zm ? Math.max(0, Math.min(100, Number(zm[1]) / W * 100)).toFixed(1) : "0.0";
      var tp = H > 0 && zm ? Math.max(0, Math.min(100, Number(zm[2]) / H * 100)).toFixed(1) : "0.0";
      var wp = W > 0 ? Math.min(100, ww / W * 100).toFixed(1) : "0.0";
      var hp = H > 0 ? Math.min(100, wh / H * 100).toFixed(1) : "0.0";
      var sub = cm && wm ? "画布 " + W + " × " + H + " px · 水印 " + ww + " × " + wh + " px · 位置 " + pos : "—";
      return '<div class="ws-wm" role="group" aria-label="坐标 ' + esc(coord) + "，位置 " + esc(pos) + "，画布 " + esc(W + " × " + H) + " px，水印 " + esc(ww + " × " + wh) + ' px">' +
        '<div class="ws-wm-hero"><small>坐标</small><b>' + esc(coord) + '</b><span>' + esc(sub) + '</span></div>' +
        '<div class="ws-wm-canvas" role="img" aria-label="画布 ' + esc(W + " × " + H) + '，水印位于 ' + esc(pos) + '"><span class="ws-wm-block" style="left:' + lp + '%;top:' + tp + '%;width:' + wp + '%;height:' + hp + '%">水印</span></div>' +
        '<div class="ws-wm-facts"><span><small>位置</small><b>' + esc(pos) + '</b></span><span><small>版权位</small><b>' + esc(copy) + '</b></span></div>' +
        '</div>';
    }
    function renderTileRepeat(raw) {
      var text = String(raw);
      var hm = text.match(/可平铺\s*(\d+)\s*列\s*[×x]\s*(\d+)\s*行\s*=\s*(\d+)\s*个/);
      var xm = text.match(/X 起点\s*(.+)/);
      var ym = text.match(/Y 起点\s*(.+)/);
      var cols = hm ? Number(hm[1]) : 0, rows = hm ? Number(hm[2]) : 0, total = hm ? Number(hm[3]) : 0;
      var xs = xm ? xm[1].trim() : "—", ys = ym ? ym[1].trim() : "—";
      var LIMIT = 400, shown = Math.min(cols * rows, LIMIT), cells = "";
      for (var i = 0; i < shown; i++) cells += "<i></i>";
      var extra = cols * rows > LIMIT ? '<span class="ws-rep-cap">仅示意前 ' + shown + ' 格（共 ' + total + ' 个）</span>' : "";
      return '<div class="ws-rep" role="group" aria-label="可平铺 ' + esc(cols + " 列 × " + rows + " 行 = " + total + " 个") + "，X 起点 " + esc(xs) + "，Y 起点 " + esc(ys) + '">' +
        '<div class="ws-rep-hero"><small>平铺</small><b>' + esc(cols + " 列 × " + rows + " 行") + '</b><span>共 ' + esc(total) + ' 个</span></div>' +
        '<div class="ws-rep-grid" role="img" aria-label="平铺示意 ' + esc(cols + " 列 " + rows + " 行，共 " + total + " 个") + '" style="grid-template-columns:repeat(' + cols + ',minmax(8px,1fr))">' + cells + '</div>' + extra +
        '<div class="ws-rep-facts"><span><small>平铺数</small><b>' + esc(total) + ' 个</b></span><span><small>X 起点</small><b>' + esc(xs) + '</b></span><span><small>Y 起点</small><b>' + esc(ys) + '</b></span></div>' +
        '</div>';
    }
    function renderPercentMeter(raw) {
      var text = String(raw).trim();
      var m = text.match(/^([\d.]+)\s*是\s*([\d.]+)\s*的\s*([\d.]+)%/);
      var a = m ? m[1] : "—", b = m ? m[2] : "—", pct = m ? m[3] : "—";
      var w = m ? Math.max(0, Math.min(100, Number(pct))).toFixed(1) : "0.0";
      return '<div class="ws-pct" role="group" aria-label="' + esc(text) + "，占比 " + esc(pct === "—" ? "—" : pct + "%") + '">' +
        '<div class="ws-pct-hero"><small>占比</small><b>' + esc(pct === "—" ? "—" : pct + "%") + '</b><span>' + esc(text) + '</span></div>' +
        '<div class="ws-pct-bar" role="img" aria-label="占比条 ' + esc(pct) + ' / 100"><div class="ws-pct-track"><i style="width:' + w + '%"></i></div><span>' + esc(pct === "—" ? "—" : pct + "%") + '</span></div>' +
        '<div class="ws-pct-facts"><span><small>份数</small><b>' + esc(a) + '</b></span><span><small>总数</small><b>' + esc(b) + '</b></span></div>' +
        '</div>';
    }
    function renderTakeAmount(raw) {
      var text = String(raw).trim();
      var m = text.match(/^([\d.]+)\s*的\s*([\d.]+)%\s*=\s*([\d.]+)$/);
      var b = m ? m[1] : "—", p = m ? m[2] : "—", val = m ? m[3] : "—";
      return '<div class="ws-take" role="group" aria-label="' + esc(text) + "，取数 " + esc(val) + '">' +
        '<div class="ws-take-hero"><small>取数</small><b>' + esc(val) + '</b><span>' + esc(text) + '</span></div>' +
        '<div class="ws-take-facts"><span><small>基数</small><b>' + esc(b) + '</b></span><span><small>百分比</small><b>' + esc(p === "—" ? "—" : p + "%") + '</b></span></div>' +
        '</div>';
    }
    function renderPayVerdict(raw) {
      var text = String(raw).trim();
      var m = text.match(/原价\s*([\d.]+)\s*·\s*([\d.]+)\s*折\s*→\s*到手\s*([\d.]+)（省\s*([\d.]+)）/);
      var price = m ? m[1] : "—", off = m ? m[2] : "—", pay = m ? m[3] : "—", save = m ? m[4] : "—";
      return '<div class="ws-pay" role="group" aria-label="' + esc(text) + '">' +
        '<div class="ws-pay-hero"><small>到手</small><b>' + esc(pay) + '</b><span>省 ' + esc(save) + '</span></div>' +
        '<div class="ws-pay-facts"><span><small>原价</small><b>' + esc(price) + '</b></span><span><small>折扣</small><b>' + esc(off) + ' 折</b></span></div>' +
        '</div>';
    }
    function renderTipSplit(raw) {
      var text = String(raw).trim();
      var m = text.match(/小费\s*([\d.]+)\s*·\s*合计\s*([\d.]+)/);
      var tip = m ? m[1] : "—", total = m ? m[2] : "—";
      var amt = m ? (Number(total) - Number(tip)).toFixed(2) : "—";
      return '<div class="ws-tip" role="group" aria-label="' + esc(text) + '">' +
        '<div class="ws-tip-hero"><small>合计</small><b>' + esc(total) + '</b><span>小费 ' + esc(tip) + '</span></div>' +
        '<div class="ws-tip-facts"><span><small>消费</small><b>' + esc(amt) + '</b></span><span><small>小费</small><b>' + esc(tip) + '</b></span></div>' +
        '</div>';
    }
    function renderSumProduct(raw) {
      var text = String(raw);
      var nm = text.match(/个数\s*(\d+)/);
      var sm = text.match(/求和\s*(-?[\d.]+)/);
      var pm = text.match(/求积\s*(-?[\d.]+)/);
      var n = nm ? nm[1] : "—", sum = sm ? sm[1] : "—", prod = pm ? pm[1] : "—";
      return '<div class="ws-sum" role="group" aria-label="个数 ' + esc(n) + "，求和 " + esc(sum) + "，求积 " + esc(prod) + '">' +
        '<div class="ws-sum-hero"><small>求和</small><b>' + esc(sum) + '</b><span>求积 ' + esc(prod) + '</span></div>' +
        '<div class="ws-sum-facts"><span><small>个数</small><b>' + esc(n) + '</b></span><span><small>求积</small><b>' + esc(prod) + '</b></span></div>' +
        '</div>';
    }
    function renderStatsLedger(raw) {
      var text = String(raw);
      var nm = text.match(/个数\s*(\d+)/);
      var sm = text.match(/(?:^|\n)和\s*(-?[\d.]+)/);
      var am = text.match(/均值\s*(-?[\d.]+)/);
      var mm = text.match(/中位数\s*(-?[\d.]+)/);
      var em = text.match(/最小\s*(-?[\d.]+)\s*\/\s*最大\s*(-?[\d.]+)/);
      var n = nm ? nm[1] : "—", sum = sm ? sm[1] : "—", avg = am ? am[1] : "—";
      var med = mm ? mm[1] : "—", range = em ? em[1] + "–" + em[2] : "—";
      return '<div class="ws-stats" role="group" aria-label="个数 ' + esc(n) + "，和 " + esc(sum) + "，均值 " + esc(avg) + "，中位数 " + esc(med) + "，最小 " + esc(em ? em[1] : "—") + " 最大 " + esc(em ? em[2] : "—") + '">' +
        '<div class="ws-stats-hero"><small>均值</small><b>' + esc(avg) + '</b><span>中位数 ' + esc(med) + '</span></div>' +
        '<div class="ws-stats-facts"><span><small>个数</small><b>' + esc(n) + '</b></span><span><small>和</small><b>' + esc(sum) + '</b></span><span><small>极值</small><b>' + esc(range) + '</b></span></div>' +
        '</div>';
    }
    function renderVarianceSplit(raw) {
      var text = String(raw);
      var nm = text.match(/样本数\s*(\d+)/);
      var mm = text.match(/均值\s*([-\d.eE+]+)/);
      var pm = text.match(/总体方差\s*([-\d.eE+]+)/);
      var pd = text.match(/总体标准差\s*([-\d.eE+]+)/);
      var sm = text.match(/样本方差\s*([-\d.eE+]+)/);
      var sd = text.match(/样本标准差\s*([-\d.eE+]+)/);
      var n = nm ? nm[1] : "—", mean = mm ? mm[1] : "—", pv = pm ? pm[1] : "—";
      var psd = pd ? pd[1] : "—", sv = sm ? sm[1] : "—", ssd = sd ? sd[1] : "—";
      return '<div class="ws-var" role="group" aria-label="样本数 ' + esc(n) + "，均值 " + esc(mean) + "，总体标准差 " + esc(psd) + "，样本标准差 " + esc(ssd) + '">' +
        '<div class="ws-var-hero"><small>总体标准差</small><b>' + esc(psd) + '</b><span>样本标准差 ' + esc(ssd) + '</span></div>' +
        '<div class="ws-var-facts"><span><small>样本数</small><b>' + esc(n) + '</b></span><span><small>均值</small><b>' + esc(mean) + '</b></span><span><small>方差</small><b>' + esc(pv + " · " + sv) + '</b></span></div>' +
        '</div>';
    }
    function renderCombBadge(raw) {
      var text = String(raw).trim();
      var m = text.match(/C\((\d+),\s*(\d+)\)\s*=\s*(-?\d+)/);
      var n = m ? m[1] : "—", k = m ? m[2] : "—", v = m ? m[3] : "—";
      return '<div class="ws-comb" role="group" aria-label="' + esc(text) + "，组合数 " + esc(v) + '">' +
        '<div class="ws-comb-hero"><small>组合数</small><b>' + esc(v) + '</b><span>C(' + esc(n) + ',' + esc(k) + ')</span></div>' +
        '<div class="ws-comb-facts"><span><small>n</small><b>' + esc(n) + '</b></span><span><small>k</small><b>' + esc(k) + '</b></span></div>' +
        '</div>';
    }
    function renderPermBadge(raw) {
      var text = String(raw).trim();
      var m = text.match(/P\((\d+),\s*(\d+)\)\s*=\s*(-?\d+)/);
      var n = m ? m[1] : "—", k = m ? m[2] : "—", v = m ? m[3] : "—";
      return '<div class="ws-perm" role="group" aria-label="' + esc(text) + "，排列数 " + esc(v) + '">' +
        '<div class="ws-perm-hero"><small>排列数</small><b>' + esc(v) + '</b><span>P(' + esc(n) + ',' + esc(k) + ')</span></div>' +
        '<div class="ws-perm-facts"><span><small>n</small><b>' + esc(n) + '</b></span><span><small>k</small><b>' + esc(k) + '</b></span></div>' +
        '</div>';
    }
    function renderFibSeal(raw) {
      var text = String(raw).trim();
      var m = text.match(/F\((\d+)\)\s*=\s*(\d+)/);
      var n = m ? m[1] : "—", v = m ? m[2] : "—";
      var digits = m ? String(v.length) : "—", last = m ? v.slice(-1) : "—";
      return '<div class="ws-fib" role="group" aria-label="' + esc(text) + "，位数 " + esc(digits) + "，末位 " + esc(last) + '">' +
        '<div class="ws-fib-hero"><small>F(n)</small><b>' + esc(v) + '</b><span>F(' + esc(n) + ')</span></div>' +
        '<div class="ws-fib-facts"><span><small>位数</small><b>' + esc(digits) + '</b></span><span><small>末位</small><b>' + esc(last) + '</b></span></div>' +
        '</div>';
    }
    function renderPrimeRange(raw) {
      var text = String(raw);
      var hm = text.match(/区间\s*(-?\d+)–(-?\d+)\s*质数\s*(\d+)\s*个/);
      var lines = text.split("\n");
      var list = lines.slice(1).join("\n").trim();
      var items = list ? list.split(/,\s*/).map(function (s) { return s.trim(); }).filter(function (s) { return s && s !== "…"; }) : [];
      var count = hm ? hm[3] : "—", lo = hm ? hm[1] : "—", hi = hm ? hm[2] : "—";
      var first = items.length ? items[0] : "—", last = items.length ? items[items.length - 1] : "—";
      return '<div class="ws-prime" role="group" aria-label="区间 ' + esc(lo + "–" + hi) + " 质数 " + esc(count) + " 个，首质数 " + esc(first) + "，末质数 " + esc(last) + '">' +
        '<div class="ws-prime-hero"><small>质数个数</small><b>' + esc(count) + '</b><span>区间 ' + esc(lo + "–" + hi) + '</span></div>' +
        '<div class="ws-prime-facts"><span><small>首质数</small><b>' + esc(first) + '</b></span><span><small>末质数</small><b>' + esc(last) + '</b></span></div>' +
        '<div class="ws-prime-list">' + esc(list || "（区间内无质数）") + '</div>' +
        '</div>';
    }
    function renderSciCard(raw) {
      var text = String(raw).trim();
      var parts = text.split("=").map(function (s) { return s.trim(); });
      var lhs = parts[0] || "—", rhs = parts.slice(1).join("=").trim() || "—";
      var sm = rhs.match(/^([\d.]+)\s*×\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)$/);
      var mant = sm ? sm[1] : "—", exp = sm ? sm[2] : "—";
      var hero = sm ? mant + " × 10" + exp : rhs;
      var chip = sm ? "10" + exp : lhs;
      return '<div class="ws-sci" role="group" aria-label="' + esc(text) + '">' +
        '<div class="ws-sci-hero"><small>转换结果</small><b>' + esc(hero) + '</b><span>' + esc(chip) + '</span></div>' +
        '<div class="ws-sci-facts"><span><small>输入</small><b>' + esc(lhs) + '</b></span><span><small>尾数</small><b>' + esc(mant) + '</b></span></div>' +
        '</div>';
    }
    function renderRoundResult(raw) {
      var text = String(raw).trim();
      var m = text.match(/^(-?[\d.eE+]+)\s*保留\s*(\d+)\s*位\s*=\s*(-?[\d.]+)$/);
      var v = m ? m[1] : "—", d = m ? m[2] : "—", val = m ? m[3] : "—";
      return '<div class="ws-round" role="group" aria-label="' + esc(text) + '">' +
        '<div class="ws-round-hero"><small>舍入结果</small><b>' + esc(val) + '</b><span>保留 ' + esc(d) + ' 位</span></div>' +
        '<div class="ws-round-facts"><span><small>原值</small><b>' + esc(v) + '</b></span><span><small>位数</small><b>' + esc(d) + '</b></span></div>' +
        '</div>';
    }
    function renderChangeRate(raw) {
      var text = String(raw);
      var lm = text.match(/^(增长|下降)\s*([\d.]+)%/m);
      var vm = text.match(/原值\s*(-?[\d.eE+]+)\s*→\s*新值\s*(-?[\d.eE+]+)/);
      var dir = lm ? lm[1] : "—", pct = lm ? lm[2] + "%" : "—";
      var oldV = vm ? vm[1] : "—", newV = vm ? vm[2] : "—";
      return '<div class="ws-chg" role="group" aria-label="' + esc(text.replace(/\n/g, "，")) + '">' +
        '<div class="ws-chg-hero"><small>变化幅度</small><b>' + esc(pct) + '</b><span>' + esc(dir) + '</span></div>' +
        '<div class="ws-chg-facts"><span><small>原值</small><b>' + esc(oldV) + '</b></span><span><small>新值</small><b>' + esc(newV) + '</b></span></div>' +
        '</div>';
    }
    function renderFracReduce(raw) {
      var text = String(raw).trim();
      var m = text.match(/^(-?\d+)\/(-?\d+)\s*=\s*(-?\d+)\/(-?\d+)(?:\s*=\s*(-?\d+))?$/);
      var oa = m ? m[1] : "—", ob = m ? m[2] : "—", na = m ? m[3] : "—", nb = m ? m[4] : "—", integer = m ? m[5] : "";
      return '<div class="ws-frac" role="group" aria-label="' + esc(text) + '">' +
        '<div class="ws-frac-hero"><small>最简分数</small><b>' + esc(na + "/" + nb) + '</b><span>' + esc(oa + "/" + ob) + '</span>' +
        (integer != null && integer !== "" ? '<i class="ws-frac-int">= ' + esc(integer) + '</i>' : '') + '</div>' +
        '<div class="ws-frac-facts"><span><small>分子</small><b>' + esc(na) + '</b></span><span><small>分母</small><b>' + esc(nb) + '</b></span></div>' +
        '</div>';
    }
    function renderQuadRoots(raw) {
      var text = String(raw).trim();
      var dm = text.match(/判别式\s*(-?[\d.eE+]+)/);
      var linear = /^a 不能为 0/.test(text);
      var d = dm ? dm[1] : "—";
      var kind = linear ? "一次方程" : (d === "—" ? "—" : (Number(d) > 0 ? "两实根" : Number(d) === 0 ? "重根" : "无实根"));
      var roots = text.split("\n").slice(1).filter(Boolean).map(function (line) {
        return '<div class="ws-quad-root">' + esc(line) + '</div>';
      }).join("");
      var rem = text.match(/判别式\s*[-\d.eE+]+\s*[^\n：]*：\s*(重根 x = [-\d.eE+]+)/);
      if (rem) roots = '<div class="ws-quad-root">' + esc(rem[1]) + '</div>';
      var am = text.match(/a 不能为 0（降为一次方程：x = ([-\d.eE+]+)/);
      if (am) roots = '<div class="ws-quad-root">x = ' + esc(am[1]) + '</div>';
      return '<div class="ws-quad" role="group" aria-label="' + esc(text.replace(/\n/g, "，")) + '">' +
        '<div class="ws-quad-hero"><small>判别式</small><b>' + esc(linear ? "a = 0" : d) + '</b><span>' + esc(kind) + '</span></div>' +
        (roots ? '<div class="ws-quad-roots">' + roots + '</div>' : '') +
        '</div>';
    }
    function renderLcmBadge(raw) {
      var text = String(raw).trim();
      var m = text.match(/^最小公倍数\s*(-?[\d.eE+]+)$/);
      var v = m ? m[1] : "—";
      var input = "";
      try { input = (document.getElementById("ff_nums") || {}).value || ""; } catch (e) {}
      var n = input ? input.split(/[\s,，]+/).filter(Boolean).length : 0;
      return '<div class="ws-lcm" role="group" aria-label="最小公倍数 ' + esc(v) + '，' + esc(n) + ' 个数">' +
        '<div class="ws-lcm-hero"><small>最小公倍数</small><b>' + esc(v) + '</b><span>' + esc(n) + ' 个数</span></div>' +
        '<div class="ws-lcm-facts"><span><small>输入</small><b>' + esc(input || "—") + '</b></span><span><small>个数</small><b>' + esc(n) + '</b></span></div>' +
        '</div>';
    }
    function renderPrimeVerdict(raw) {
      var text = String(raw).trim();
      var m = text.match(/^(-?\d+)\s+(是质数|不是质数)(?:（可被\s*(\d+)\s*整除）)?$/);
      var n = m ? m[1] : "—", verdict = m ? m[2] : "—", factor = m && m[3] ? "可被 " + m[3] + " 整除" : "";
      var isPrime = verdict === "是质数";
      return '<div class="ws-pv" role="group" aria-label="' + esc(text) + '">' +
        '<div class="ws-pv-hero"><small>判定</small><b>' + esc(verdict) + '</b><span>' + esc(n) + '</span>' +
        (factor ? '<i class="ws-pv-factor">' + esc(factor) + '</i>' : '') + '</div>' +
        '<div class="ws-pv-facts"><span><small>输入</small><b>' + esc(n) + '</b></span><span><small>结论</small><b>' + esc(isPrime ? "质数" : (factor ? "合数" : "偶数/合数")) + '</b></span></div>' +
        '</div>';
    }
    function renderSideRows(raw) {
      var text = String(raw).replace(/\s+$/, "");
      var lines = text.split("\n");
      var summary = text.match(/共\s*(\d+)\s*行（\*\s*标为不同行，按行号对齐）\s*$/);
      if (!summary || lines.length < 3) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var total = Number(summary[1]);
      var rows = [];
      for (var i = 1; i < lines.length; i++) {
        var line = lines[i];
        if (/^共\s*\d+\s*行/.test(line) || line === "") continue;
        var prefix = line.match(/^\s*(\d+)([* ])([\s\S]*)$/);
        if (!prefix) continue;
        var rest = prefix[3];
        var sep = rest.indexOf(" │ ", 20);
        if (sep < 0) continue;
        var left = rest.slice(0, sep).replace(/\s+$/, "");
        var right = rest.slice(sep + 3);
        var diff = prefix[2] === "*";
        rows.push({ n: prefix[1], diff: diff, a: left, b: right });
      }
      if (!rows.length && total !== 0) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var rowHtml = rows.map(function (r) {
        var aLabel = r.a === "" ? "空" : r.a;
        var bLabel = r.b === "" ? "空" : r.b;
        var aria = "第 " + r.n + " 行，" + (r.diff ? "不同" : "相同") + "；原文 " + aLabel + "；新文 " + bLabel;
        var ariaAttr = esc(aria).replace(/"/g, "&quot;");
        return '<tr class="' + (r.diff ? "diff" : "same") + '" aria-label="' + ariaAttr + '"><td class="num">' + esc(r.n) + '</td><td class="mark" aria-hidden="true">' + (r.diff ? "*" : "") + '</td><td class="left' + (r.a === "" ? " is-empty" : "") + '"' + (r.a === "" ? ' data-empty="true"' : "") + '><code>' + (r.a === "" ? "—" : esc(r.a)) + '</code></td><td class="right' + (r.b === "" ? " is-empty" : "") + '"' + (r.b === "" ? ' data-empty="true"' : "") + '><code>' + (r.b === "" ? "—" : esc(r.b)) + '</code></td></tr>';
      }).join("");
      var truncated = total > rows.length;
      var aria = "按行号并排比较，共 " + total + " 行，当前显示 " + rows.length + " 行；星号表示不同行";
      var ariaAttr = esc(aria).replace(/"/g, "&quot;");
      return '<div class="ws-side" role="group" aria-label="' + ariaAttr + '">' +
        '<div class="ws-side-scroll"><table><caption>按行号对齐的原文与新文</caption><thead><tr><th scope="col">#</th><th scope="col">状态</th><th scope="col">原文</th><th scope="col">新文</th></tr></thead><tbody>' + rowHtml + '</tbody></table></div>' +
        '<div class="ws-side-foot"><span>共 <b>' + total + '</b> 行</span><span>* 为不同行</span><span>按行号对齐，不是 LCS 行对齐</span>' + (truncated ? '<strong>仅显示前 ' + rows.length + ' 行；完整内容可复制</strong>' : '') + '</div></div>';
    }
    function renderDistanceHero(raw) {
      var text = String(raw).trim();
      var m = text.match(/^编辑距离\s+(\d+)（字符级）\n相似度\s+([\d.]+)%\n长度\s+(\d+)\s+vs\s+(\d+)(?:\n\n([\s\S]*))?$/);
      if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var distance = m[1], pct = m[2], a = m[3], b = m[4], rawNote = m[5] || "新增/删除/替换各计 1 步";
      var maxLen = Math.max(Number(a), Number(b));
      var width = Math.max(0, Math.min(100, parseFloat(pct) || 0));
      var emptyBoth = maxLen === 0;
      var denomText = emptyBoth
        ? "两段长度均为 0；算法分母兜底为 1，距离 0，因此相似度为 100.00%。"
        : "相似度 = (1 − " + distance + " / " + maxLen + ") × 100%，分母为较长文本 " + maxLen + " 个字符。";
      var aria = "编辑距离 " + distance + " 步，相似度 " + pct + "%，原文长度 " + a + " 个字符，新文长度 " + b + " 个字符；" + denomText;
      var ariaAttr = esc(aria).replace(/"/g, "&quot;");
      return '<div class="ws-lev" role="group" aria-label="' + ariaAttr + '">' +
        '<div class="ws-lev-main">' +
          '<div class="ws-lev-distance"><small>编辑距离</small><b data-distance="' + esc(distance) + '">' + esc(distance) + '<span> 步</span></b><em>字符级 · 增 / 删 / 替各 1 步</em></div>' +
          '<div class="ws-lev-sim"><div class="ws-lev-sim-head"><small>相似度</small><b data-pct="' + esc(pct) + '">' + esc(pct) + '%</b></div>' +
            '<div class="ws-lev-track" role="img" aria-label="相似度 ' + esc(pct) + '%"><i data-width="' + width.toFixed(2) + '" style="width:' + width.toFixed(2) + '%"></i></div>' +
            '<p class="ws-lev-denom">' + esc(denomText) + '</p></div>' +
        '</div>' +
        '<div class="ws-lev-facts"><span><small>原文长度</small><b data-a="' + esc(a) + '">' + esc(a) + ' 字符</b></span><span><small>新文长度</small><b data-b="' + esc(b) + '">' + esc(b) + ' 字符</b></span></div>' +
        '<p class="ws-lev-note">' + esc(rawNote) + '；长度按 trim 后的 Unicode 码点计数，每段最多 400 码点。</p>' +
        '</div>';
    }
    function splitJsonDiffBody(body) {
      var quote = false;
      for (var i = 0; i < body.length - 1; i++) {
        var c = body[i];
        if (quote) { if (c === "\\") i++; else if (c === '"') quote = false; continue; }
        if (c === '"') { quote = true; continue; }
        if (c === ":" && body[i + 1] === " ") return { path: body.slice(0, i), detail: body.slice(i + 2) };
      }
      return { path: body, detail: "" };
    }
    function renderJsonDiff(raw) {
      var text = String(raw).trim();
      var summary = !!(cfg.result && cfg.result.summaryLine);
      if (text === "结构完全一致" || (summary && text === "两份 JSON 完全一致")) {
        var sameStats = summary ? '<div class="ws-json-stats"><span class="total"><small>总变更</small><b data-total="0">0</b></span><span class="added"><small>新增 +</small><b data-added="0">0</b></span><span class="removed"><small>删除 −</small><b data-removed="0">0</b></span><span class="changed"><small>修改 ~</small><b data-changed="0">0</b></span></div>' : '';
        return '<div class="ws-json">' + sameStats + '<p class="same" role="status"><strong>' + esc(text) + '</strong><span>对象键、数组长度、类型和值均未发现差异。</span></p></div>';
      }
      var allLines = text.split("\n"), totalCount = null;
      if (summary) {
        var sm = allLines.length >= 3 && allLines[allLines.length - 2] === "" ? allLines[allLines.length - 1].match(/^共 (\d+) 处差异$/) : null;
        if (!sm) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
        totalCount = Number(sm[1]);
        allLines = allLines.slice(0, -2);
      }
      var lines = allLines.filter(function (line) { return /^[+\-~] /.test(line); });
      if (!lines.length || lines.length !== allLines.length || (summary && totalCount !== lines.length)) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var counts = { added: 0, removed: 0, changed: 0 };
      function eventHtml(line, index) {
        var sign = line.charAt(0);
        var kind = sign === "+" ? "added" : sign === "-" ? "removed" : "changed";
        if (index !== undefined) counts[kind]++;
        var body = line.slice(2), path = body, detail = "";
        if (summary) {
          var parsedBody = splitJsonDiffBody(body);
          path = parsedBody.path; detail = parsedBody.detail;
        } else {
          var pm = body.match(/^(\$[\s\S]*?)(?:：| = )([\s\S]*)$/);
          if (pm) { path = pm[1]; detail = pm[2]; }
        }
        var typeLabel = kind === "added" ? "新增" : kind === "removed" ? "删除" : "修改";
        var aria = "第 " + ((index === undefined ? 0 : index) + 1) + " 项，" + typeLabel + "，路径 " + path + (detail ? "，详情 " + detail : "");
        return '<li class="event ' + kind + '" data-kind="' + kind + '" data-path="' + esc(path).replace(/"/g, "&quot;") + '" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
          '<span class="sign" aria-hidden="true">' + sign + '</span><div class="event-body"><code class="path">' + esc(path) + '</code>' +
          (detail ? '<code class="detail">' + esc(detail) + '</code>' : '') + '</div></li>';
      }
      var shown = summary ? lines.slice(0, 500) : lines;
      var events = shown.map(function (line, index) { return eventHtml(line, index); });
      if (summary) lines.forEach(function (line, index) { if (index >= 500) { var sign = line.charAt(0), kind = sign === "+" ? "added" : sign === "-" ? "removed" : "changed"; counts[kind]++; } });
      var aria = "共 " + lines.length + " 项变更；新增 " + counts.added + "，删除 " + counts.removed + "，修改 " + counts.changed;
      var pagingAttrs = summary ? ' data-jsondiff-total="' + lines.length + '" data-jsondiff-rendered="' + shown.length + '"' : '';
      var note = summary ? '路径以 $ 为根：对象使用 .key 或 ["特殊键"]，数组使用 [i]；共同下标逐项比较，尾部新增/删除分别列出。完整结果可直接复制。' : '路径以 $ 为根：对象使用 .key，数组使用 [i]；数组长度变化与共同索引变化分别列出。对象键按排序后递归，不忽略数组顺序。';
      return '<div class="ws-json" role="group" aria-label="' + esc(aria) + '"' + pagingAttrs + '>' +
        '<div class="ws-json-stats"><span class="total"><small>总变更</small><b data-total="' + lines.length + '">' + lines.length + '</b></span>' +
          '<span class="added"><small>新增 +</small><b data-added="' + counts.added + '">' + counts.added + '</b></span>' +
          '<span class="removed"><small>删除 −</small><b data-removed="' + counts.removed + '">' + counts.removed + '</b></span>' +
          '<span class="changed"><small>修改 ~</small><b data-changed="' + counts.changed + '">' + counts.changed + '</b></span></div>' +
        '<ol class="ws-json-events">' + events.join("") + '</ol>' +
        (summary && lines.length > 500 ? '<button type="button" class="ghost ws-json-more" data-jsondiff-more>展开更多（已显示 500 / ' + lines.length + '）</button>' : '') +
        '<p class="ws-json-note">' + esc(note) + '</p></div>';
    }
    function appendJsonDiffRows() {
      var root = card.querySelector(".ws-json"), list = card.querySelector(".ws-json-events"), button = card.querySelector("[data-jsondiff-more]");
      if (!root || !list) return;
      var lines = String(card.dataset.raw || "").trim().split("\n");
      if (lines.length >= 2 && lines[lines.length - 2] === "") lines = lines.slice(0, -2);
      var start = Number(root.getAttribute("data-jsondiff-rendered") || 0), end = Math.min(lines.length, start + 1000);
      for (var i = start; i < end; i++) {
        var line = lines[i], sign = line.charAt(0), kind = sign === "+" ? "added" : sign === "-" ? "removed" : "changed";
        var body = line.slice(2), parsedBody = splitJsonDiffBody(body), path = parsedBody.path, detail = parsedBody.detail;
        var li = document.createElement("li"); li.className = "event " + kind; li.setAttribute("data-kind", kind); li.setAttribute("data-path", path);
        li.setAttribute("aria-label", "第 " + (i + 1) + " 项，路径 " + path + (detail ? "，详情 " + detail : ""));
        var span = document.createElement("span"); span.className = "sign"; span.setAttribute("aria-hidden", "true"); span.textContent = sign;
        var div = document.createElement("div"); div.className = "event-body";
        var pc = document.createElement("code"); pc.className = "path"; pc.textContent = path; div.appendChild(pc);
        if (detail) { var dc = document.createElement("code"); dc.className = "detail"; dc.textContent = detail; div.appendChild(dc); }
        li.appendChild(span); li.appendChild(div); list.appendChild(li);
      }
      root.setAttribute("data-jsondiff-rendered", String(end));
      if (end >= lines.length) { if (button) button.remove(); }
      else if (button) button.textContent = "展开更多（已显示 " + end + " / " + lines.length + "）";
    }
    function renderNumberRows(raw) {
      var text = String(raw);
      var lines = text.split(/\r?\n/);
      var sm = lines[0].match(/^行数 (\d+) \/ (\d+)$/);
      if (!sm) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      if (lines.length === 2 && lines[1] === "两侧都没有有效数字") {
        return '<div class="ws-num"><p class="num-empty" role="status"><strong>两侧都没有有效数字</strong>' +
          '<span>空行不计入行数；请在任一侧填入数字后再比较。</span></p></div>';
      }
      var counts = { changed: 0, added: 0, removed: 0, same: 0 };
      var rows = [];
      for (var i = 1; i < lines.length; i++) {
        var line = lines[i];
        if (!line) continue;
        var m = line.match(/^([~ +\-])(\d+): ([\s\S]*)$/);
        if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
        var sign = m[1], no = m[2], body = m[3];
        var kind = sign === "+" ? "added" : sign === "-" ? "removed" : sign === "~" ? "changed" : "same";
        counts[kind]++;
        var label = kind === "added" ? "新增" : kind === "removed" ? "删除" : kind === "changed" ? "修改" : "相同";
        var pair = body, delta = "", pct = "", zeroBase = false;
        var dm = body.match(/^([\s\S]*?)（Δ([^，]+)，([^）]+)）$/);
        if (dm) {
          pair = dm[1]; delta = dm[2]; pct = dm[3];
          zeroBase = pct === "—";
        } else {
          var am = body.match(/^([\s\S]*?)（(新增|删除)）$/);
          if (am) pair = am[1];
        }
        var pm = pair.split(" → ");
        var oldV = pm.length === 2 ? pm[0] : pair, newV = pm.length === 2 ? pm[1] : "";
        var aria = "第 " + no + " 行，" + label + "，" + oldV + " 变为 " + newV +
          (delta ? "，差值 " + delta : "") + (pct ? "，变化率 " + (zeroBase ? "不计算，原值为0" : pct) : "");
        rows.push('<li class="num-row ' + kind + '" data-kind="' + kind + '" data-line="' + no + '" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
          '<span class="row-no">#' + no + '</span><span class="tag">' + label + '</span>' +
          '<span class="pair"><code class="old">' + esc(oldV) + '</code><span class="arrow" aria-hidden="true">→</span><code class="new">' + esc(newV) + '</code></span>' +
          (delta ? '<span class="delta" data-delta="' + esc(delta) + '">Δ' + esc(delta) + '</span>' : '<span class="delta na">—</span>') +
          (pct ? '<span class="pct' + (zeroBase ? ' zero' : '') + '" data-pct="' + esc(pct) + '"' + (zeroBase ? ' title="原值为 0，不计算百分比"' : '') + '>' + esc(pct) + (zeroBase ? '<small>基数0</small>' : '') + '</span>' : '<span class="pct na">—</span>') +
          '</li>');
      }
      var total = rows.length;
      var ariaAll = "原有效行数 " + sm[1] + "，新有效行数 " + sm[2] + "；共 " + total +
        " 行；修改 " + counts.changed + "，新增 " + counts.added + "，删除 " + counts.removed + "，相同 " + counts.same;
      function stat(cls, label, value, attr) {
        return '<span class="' + cls + '"><small>' + label + '</small><b ' + attr + '>' + value + '</b></span>';
      }
      return '<div class="ws-num" role="group" aria-label="' + esc(ariaAll) + '">' +
        '<div class="ws-num-stats">' +
          '<span class="rows"><small>有效行数 原 / 新</small><b><i data-a="' + sm[1] + '">' + sm[1] + '</i><em>/</em><i data-b="' + sm[2] + '">' + sm[2] + '</i></b></span>' +
          stat("changed", "修改 ~", counts.changed, 'data-changed="' + counts.changed + '"') +
          stat("added", "新增 +", counts.added, 'data-added="' + counts.added + '"') +
          stat("removed", "删除 −", counts.removed, 'data-removed="' + counts.removed + '"') +
          stat("same", "相同 =", counts.same, 'data-same="' + counts.same + '"') +
        '</div>' +
        '<ol class="ws-num-rows">' + rows.join("") + '</ol>' +
        '<p class="ws-num-note">行号为原始文本行号：空行不计入有效行数，也不会产生事件；两侧按相同行号比较，不做自动行对齐。变化率 = 差值 ÷ |原值|，原值为 0 时显示 —。</p></div>';
    }
    function renderUrlDiff(raw) {
      var lines = String(raw).split("\n");
      var pm = lines[0].match(/^路径(一致|不同)：([\s\S]*)$/);
      if (!pm || !/^参数差异：/.test(lines[1] || "")) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var samePath = pm[1] === "一致";
      var oldPath = pm[2], newPath = "";
      if (!samePath) {
        var arrow = oldPath.indexOf(" → ");
        if (arrow < 0) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
        newPath = oldPath.slice(arrow + 3); oldPath = oldPath.slice(0, arrow);
      }
      var noDiff = lines[1] === "参数差异：无";
      var counts = { added: 0, removed: 0, changed: 0 };
      var rows = [];
      for (var i = 2; i < lines.length; i++) {
        var line = lines[i];
        if (!line) continue;
        var em = line.match(/^([+\-~]) ([\s\S]*)$/);
        if (!em) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
        var sign = em[1], rest = em[2], key = "", oldVals = null, newVals = null, parsed = null;
        try {
          if (sign === "~") {
            var cm = rest.match(/^("(?:[^"\\]|\\.)*") = ([\s\S]*)$/);
            if (!cm) throw new Error("bad changed grammar");
            key = JSON.parse(cm[1]); parsed = JSON.parse(cm[2]);
            oldVals = parsed.a; newVals = parsed.b;
          } else {
            var am = rest.match(/^("(?:[^"\\]|\\.)*") = ([\s\S]*)$/);
            if (!am) throw new Error("bad list grammar");
            key = JSON.parse(am[1]); var vals = JSON.parse(am[2]);
            if (sign === "+") { newVals = vals; oldVals = null; } else { oldVals = vals; newVals = null; }
          }
        } catch (e) { return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>'; }
        var kind = sign === "+" ? "added" : sign === "-" ? "removed" : "changed";
        counts[kind]++;
        var label = kind === "added" ? "新增" : kind === "removed" ? "删除" : "修改";
        function valsHtml(vals, side) {
          if (vals === null) return '<span class="vals missing" data-side="' + side + '">—</span>';
          if (!vals.length) return '<span class="vals" data-side="' + side + '"><span class="pval empty">(无值)</span></span>';
          return '<span class="vals" data-side="' + side + '" data-count="' + vals.length + '">' +
            vals.map(function (v, vi) { return '<code class="pval" data-index="' + vi + '">' + esc(v) + '</code>'; }).join("") + '</span>';
        }
        var aria = "参数 " + key + "，" + label + "；原值 " + (oldVals === null ? "不存在" : JSON.stringify(oldVals)) +
          "；新值 " + (newVals === null ? "不存在" : JSON.stringify(newVals));
        rows.push('<li class="param-row ' + kind + '" data-kind="' + kind + '" data-key="' + esc(key).replace(/"/g, "&quot;") + '" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
          '<span class="tag">' + label + '</span><code class="pkey">' + esc(key) + '</code>' +
          '<span class="value-grid"><span class="side"><small>原</small>' + valsHtml(oldVals, "a") + '</span>' +
          '<span class="path-arrow" aria-hidden="true">→</span>' +
          '<span class="side"><small>新</small>' + valsHtml(newVals, "b") + '</span></span></li>');
      }
      var total = rows.length;
      var ariaAll = (samePath ? "地址路径一致 " + oldPath : "地址路径不同，原 " + oldPath + "，新 " + newPath) +
        "；参数变更 " + total + "，新增 " + counts.added + "，删除 " + counts.removed + "，修改 " + counts.changed;
      return '<div class="ws-url" role="group" aria-label="' + esc(ariaAll) + '">' +
        '<div class="url-path ' + (samePath ? "same" : "different") + '" data-path="' + (samePath ? "same" : "different") + '">' +
          '<span class="path-state">' + (samePath ? "路径一致" : "路径不同") + '</span>' +
          '<div class="path-urls"><code class="old-path">' + esc(oldPath) + '</code>' +
          (samePath ? "" : '<span class="path-arrow" aria-hidden="true">→</span><code class="new-path">' + esc(newPath) + '</code>') + '</div></div>' +
        (noDiff ? '<p class="url-no-diff" role="status"><strong>参数差异：无</strong><span>所有同名参数的值及顺序均一致。</span></p>' :
          '<div class="url-stats">' +
            '<span class="total"><small>参数变更</small><b data-total="' + total + '">' + total + '</b></span>' +
            '<span class="added"><small>新增 +</small><b data-added="' + counts.added + '">' + counts.added + '</b></span>' +
            '<span class="removed"><small>删除 −</small><b data-removed="' + counts.removed + '">' + counts.removed + '</b></span>' +
            '<span class="changed"><small>修改 ~</small><b data-changed="' + counts.changed + '">' + counts.changed + '</b></span></div>' +
          '<ol class="url-params">' + rows.join("") + '</ol>') +
        '<p class="url-note">仅比较 http(s) 的 origin + pathname 与查询参数；参数键排序，同名值按出现顺序全部保留。hash、账号密码不参与比较；?a 与 ?a= 视为相同空值。</p></div>';
    }
    function renderEnvDiff(raw, headerMode) {
      var text = String(raw);
      var cfg = headerMode ? {
        sameRaw: "头完全一致", sameTitle: "头完全一致", sameDesc: "头名与每个字段的重复值顺序均一致；空行、头名大小写和值首尾空白不影响比较。",
        headRe: /^HTTP 头 (\d+) \/ (\d+)$/, unit: "头字段", countLabel: "唯一头名 原 / 新",
        ariaA: "原唯一头名 ", ariaB: "，新唯一头名 ", wrap: "ws-env ws-header",
        note: "头名统一小写并按排序比较；重复头按出现顺序全部保留，不合并 Cookie。仅支持 Name: value 行，不支持状态行、注释或 HTTP/2 伪头；值内冒号保留。"
      } : {
        sameRaw: ".env 完全一致", sameTitle: ".env 完全一致", sameDesc: "变量键与每个键的赋值顺序均一致；空行、整行注释和 export 写法不影响比较。",
        headRe: /^环境变量 (\d+) \/ (\d+)$/, unit: "变量", countLabel: "唯一键 原 / 新",
        ariaA: "原变量键 ", ariaB: "，新变量键 ", wrap: "ws-env",
        note: "按变量键排序，同键多次赋值按出现顺序全部比较，不模拟 shell 的“最后值生效”；值保留引号与 $VAR 原文，不做插值。行内 # 注释属于值；无等号或空变量名会报错。"
      };
      if (text.trim() === cfg.sameRaw) {
        return '<div class="' + cfg.wrap + '"><p class="env-same" role="status"><strong>' + cfg.sameTitle + '</strong>' +
          '<span>' + cfg.sameDesc + '</span></p></div>';
      }
      var lines = text.split("\n");
      var km = lines[0].match(cfg.headRe);
      if (!km) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var aCount = Number(km[1]), bCount = Number(km[2]);
      var counts = { added: 0, removed: 0, changed: 0 };
      var rows = [];
      for (var i = 1; i < lines.length; i++) {
        var line = lines[i];
        if (!line) continue;
        var em = line.match(/^([+\-~]) ([\s\S]*)$/);
        if (!em) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
        var sign = em[1], rest = em[2], oldVals = null, newVals = null, key;
        try {
          var gm = rest.match(/^("(?:[^"\\]|\\.)*") = ([\s\S]*)$/);
          if (!gm) throw new Error("bad grammar");
          key = JSON.parse(gm[1]);
          var data = JSON.parse(gm[2]);
          if (sign === "~") { oldVals = data.a; newVals = data.b; }
          else if (sign === "+") newVals = data;
          else oldVals = data;
        } catch (e) { return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>'; }
        var kind = sign === "+" ? "added" : sign === "-" ? "removed" : "changed";
        counts[kind]++;
        var label = kind === "added" ? "新增" : kind === "removed" ? "删除" : "修改";
        function chips(vals, side) {
          if (vals === null) return '<span class="vals missing" data-side="' + side + '">—</span>';
          return '<span class="vals" data-side="' + side + '" data-count="' + vals.length + '">' +
            vals.map(function (v, vi) { return '<code class="eval" data-index="' + vi + '">' + esc(v) + '</code>'; }).join("") + '</span>';
        }
        var aria = cfg.unit + " " + key + "，" + label + "；原值 " + (oldVals === null ? "不存在" : JSON.stringify(oldVals)) +
          "；新值 " + (newVals === null ? "不存在" : JSON.stringify(newVals));
        rows.push('<li class="env-row ' + kind + '" data-kind="' + kind + '" data-key="' + esc(key).replace(/"/g, "&quot;") + '" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
          '<span class="tag">' + label + '</span><code class="ekey">' + esc(key) + '</code>' +
          '<span class="value-grid"><span class="side"><small>原</small>' + chips(oldVals, "a") + '</span>' +
          '<span class="path-arrow" aria-hidden="true">→</span>' +
          '<span class="side"><small>新</small>' + chips(newVals, "b") + '</span></span></li>');
      }
      var same = aCount - counts.removed - counts.changed;
      var total = rows.length;
      var ariaAll = cfg.ariaA + aCount + cfg.ariaB + bCount + "；变更 " + total +
        "，修改 " + counts.changed + "，新增 " + counts.added + "，删除 " + counts.removed + "，相同 " + same;
      function stat(cls, label, value, attr) { return '<span class="' + cls + '"><small>' + label + '</small><b ' + attr + '>' + value + '</b></span>'; }
      return '<div class="' + cfg.wrap + '" role="group" aria-label="' + esc(ariaAll) + '">' +
        '<div class="env-stats">' +
          '<span class="keys"><small>' + cfg.countLabel + '</small><b><i data-a="' + aCount + '">' + aCount + '</i><em>/</em><i data-b="' + bCount + '">' + bCount + '</i></b></span>' +
          stat("changed", "修改 ~", counts.changed, 'data-changed="' + counts.changed + '"') +
          stat("added", "新增 +", counts.added, 'data-added="' + counts.added + '"') +
          stat("removed", "删除 −", counts.removed, 'data-removed="' + counts.removed + '"') +
          stat("same", "相同 =", same, 'data-same="' + same + '"') +
        '</div><ol class="env-rows">' + rows.join("") + '</ol>' +
        '<p class="env-note">' + cfg.note + '</p></div>';
    }
    function renderExactLines(raw) {
      var lines = String(raw).split("\n");
      var counts = { added: 0, removed: 0, same: 0 };
      var rows = [];
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        var m = line.match(/^([+\-=])( [\s\S]*)$/);
        if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
        var sign = m[1], text = line.slice(2);
        var kind = sign === "+" ? "added" : sign === "-" ? "removed" : "same";
        counts[kind]++;
        var label = kind === "added" ? "新增" : kind === "removed" ? "删除" : "相同";
        var empty = text === "";
        var aria = "第 " + (i + 1) + " 条结果，" + label + "，" + (empty ? "空行" : "内容 " + text);
        rows.push('<li class="exact-row ' + kind + '" data-kind="' + kind + '" data-index="' + (i + 1) + '" data-empty="' + (empty ? "1" : "0") + '" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
          '<span class="sign" aria-hidden="true">' + sign + '</span><span class="tag">' + label + '</span>' +
          '<code class="line-text' + (empty ? ' is-empty' : '') + '">' + (empty ? '<span class="empty-mark">空行</span>' : esc(text)) + '</code></li>');
      }
      var total = rows.length;
      var allSame = counts.added === 0 && counts.removed === 0;
      var ariaAll = "结果共 " + total + " 行；新增 " + counts.added + "，删除 " + counts.removed + "，相同 " + counts.same + (allSame ? "；所有行一致" : "");
      function stat(cls, label, value, attr) { return '<span class="' + cls + '"><small>' + label + '</small><b ' + attr + '>' + value + '</b></span>'; }
      return '<div class="ws-lines" role="group" aria-label="' + esc(ariaAll) + '">' +
        (allSame ? '<p class="lines-same" role="status"><strong>所有行一致</strong><span>没有新增或删除行；下方仍按原顺序显示全部相同行。</span></p>' : '') +
        '<div class="line-stats">' +
          stat("total", "结果行", total, 'data-total="' + total + '"') +
          stat("added", "新增 +", counts.added, 'data-added="' + counts.added + '"') +
          stat("removed", "删除 −", counts.removed, 'data-removed="' + counts.removed + '"') +
          stat("same", "相同 =", counts.same, 'data-same="' + counts.same + '"') +
        '</div><ol class="exact-lines">' + rows.join("") + '</ol>' +
        '<p class="lines-note">精确逐行 LCS：保留顺序、重复行、空行和行首/行尾空白；不做忽略空白、行号或 unified hunk。</p></div>';
    }
    function renderBase64Hero(raw) {
      var b64 = String(raw);
      if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(b64)) {
        return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      }
      var padding = b64.slice(-2) === "==" ? 2 : b64.slice(-1) === "=" ? 1 : 0;
      var bytes = b64.length ? (b64.length / 4) * 3 - padding : 0;
      var ratio = bytes ? ((b64.length / bytes) * 100).toFixed(2) + "%" : "—";
      var aria = "Base64 字符 " + b64.length + "，UTF-8 字节 " + bytes + "，体积比 " + (bytes ? ratio : "空输入不计算");
      return '<div class="ws-b64" role="group" aria-label="' + esc(aria) + '">' +
        (b64 ? '<div class="b64-hero"><small>BASE64 · UTF-8</small><code class="b64-value">' + esc(b64) + '</code></div>' :
          '<p class="b64-empty" role="status"><strong>空字符串的 Base64 仍为空字符串</strong><span>编码已完成；可以使用“复制结果”复制空内容。</span></p>') +
        '<div class="b64-stats">' +
          '<span><small>UTF-8 字节</small><b data-bytes="' + bytes + '">' + bytes + '</b></span>' +
          '<span><small>Base64 字符</small><b data-chars="' + b64.length + '">' + b64.length + '</b></span>' +
          '<span><small>体积比</small><b data-ratio="' + ratio + '">' + ratio + '</b></span></div>' +
        '<p class="b64-note">标准 Base64（含 + / = 填充），不折行、不做 URL-safe 替换；只改变表示，不加密。解码请使用 Base64 解码页。</p></div>';
    }
    function renderDecodedText(raw, mode) {
      var urlMode = mode === "url";
      var text = String(raw);
      var bytes = new TextEncoder().encode(text).length;
      var points = [...text].length;
      var lines = text === "" ? 0 : text.split("\n").length;
      var aria = "解码文本，UTF-8 字节 " + bytes + "，Unicode 码点 " + points + "，行数 " + lines;
      return '<div class="ws-b64d' + (urlMode ? ' ws-urld' : '') + '" role="group" aria-label="' + esc(aria) + '">' +
        (text === "" ? '<p class="decoded-empty" role="status"><strong>解码结果为空字符串</strong><span>' + (urlMode ? "输入为空；已作为成功结果处理，可复制空内容。" : "输入为空或仅含空白；已作为成功结果处理，可复制空内容。") + '</span></p>' :
          '<div class="decoded-card"><small>DECODED TEXT · UTF-8</small><pre class="decoded-text"><code>' + esc(text) + '</code></pre></div>') +
        '<div class="decoded-stats">' +
          '<span><small>UTF-8 字节</small><b data-bytes="' + bytes + '">' + bytes + '</b></span>' +
          '<span><small>Unicode 码点</small><b data-points="' + points + '">' + points + '</b></span>' +
          '<span><small>行数</small><b data-lines="' + lines + '">' + lines + '</b></span></div>' +
        '<p class="decoded-note">' + (urlMode ? "按 decodeURIComponent 还原百分号序列：%20 是空格，+ 保持加号；非法 % 或无效 UTF-8 会报错，不自动修补。" : "已忽略 ASCII 空白并兼容标准/URL-safe 字母表，自动补 =；非法字符或非法 UTF-8 会报错，不以替换字符掩盖损坏。") + '</p></div>';
    }
    function renderUrlEncode(raw) {
      var encoded = String(raw);
      if (!/^[\x00-\x7F]*$/.test(encoded)) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var sourceEl = $("ff_a") || $("in");
      var source = sourceEl ? sourceEl.value : "";
      var bytes = new TextEncoder().encode(source).length;
      var ratio = bytes ? ((encoded.length / bytes) * 100).toFixed(2) + "%" : "—";
      var aria = "UTF-8 字节 " + bytes + "，编码字符 " + encoded.length + "，体积比 " + (bytes ? ratio : "空输入不计算");
      return '<div class="ws-urlenc" data-encoded="' + esc(encoded).replace(/"/g, "&quot;") + '" role="group" aria-label="' + esc(aria) + '">' +
        (encoded ? '<div class="urlenc-hero"><small>ENCODED · UTF-8</small><code class="urlenc-value">' + esc(encoded) + '</code></div>' :
          '<p class="urlenc-empty" role="status"><strong>空字符串的编码结果仍为空</strong><span>编码已完成；可使用“复制结果”复制空内容。</span></p>') +
        '<div class="urlenc-stats"><span><small>原 UTF-8 字节</small><b data-bytes="' + bytes + '">' + bytes + '</b></span>' +
          '<span><small>编码字符</small><b data-chars="' + encoded.length + '">' + encoded.length + '</b></span>' +
          '<span><small>体积比</small><b data-ratio="' + ratio + '">' + ratio + '</b></span></div>' +
        '<p class="urlenc-note">按 encodeURIComponent 编码整个文本为一个 URL 组件：空格 %20，= &amp; / ? 等也会编码；!\u0027()* 等保留字符以标准函数结果为准。</p></div>';
    }
    function renderHexStream(raw) {
      var hex = String(raw);
      if (hex && !/^(?:[0-9a-f]{2})(?: [0-9a-f]{2})*$/.test(hex)) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var tokens = hex ? hex.split(" ") : [];
      var bytes = tokens.length;
      var chips = bytes && bytes <= 4000 ? '<div class="hex-bytes" data-count="' + bytes + '">' +
        tokens.map(function (h, i) { return '<code class="hex-byte" data-index="' + i + '">' + h + '</code>'; }).join("") + '</div>' :
        '<pre class="hex-full"><code>' + esc(hex) + '</code></pre>';
      if (!hex) chips = "";
      var aria = "UTF-8 字节 " + bytes + "，Hex 字符 " + hex.length + (bytes > 4000 ? "，长结果使用完整文本" : "，逐字节显示");
      return '<div class="ws-hex" role="group" aria-label="' + esc(aria) + '">' +
        (hex ? '<div class="hex-hero"><small>HEX · UTF-8 BYTES</small>' + chips + '</div>' :
          '<p class="hex-empty" role="status"><strong>空字符串的 Hex 结果为空</strong><span>编码已完成；可复制空内容。</span></p>') +
        '<div class="hex-stats"><span><small>UTF-8 字节</small><b data-bytes="' + bytes + '">' + bytes + '</b></span>' +
          '<span><small>Hex 字符（含空格）</small><b data-chars="' + hex.length + '">' + hex.length + '</b></span>' +
          '<span><small>字节 token</small><b data-tokens="' + bytes + '">' + bytes + '</b></span></div>' +
        '<p class="hex-note">每个 UTF-8 字节两位小写 hex，字节间一个空格；不加 0x。' + (bytes > 4000 ? "结果较长，已改用完整文本显示，复制内容不变。" : "逐字节 chip 与原始输出一一对应。") + '</p></div>';
    }
    function renderSizeGauge(raw) {
      var lines = String(raw).split("\n");
      var lm = lines[0].match(/^Base64 长度 (\d+)（填充 (\d+)）$/);
      var bm = lines[1].match(/^原始大小 (\d+) 字节（([^）]+)）$/);
      var rm = lines[2].match(/^体积膨胀 (.+)$/);
      if (!lm || !bm || !rm || lines.length !== 3) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var chars = Number(lm[1]), pad = Number(lm[2]), bytes = Number(bm[1]), human = bm[2], ratio = rm[1];
      var aria = "原始大小 " + bytes + " 字节，" + human + "；Base64 长度 " + chars + "，填充 " + pad + "，体积膨胀 " + ratio;
      return '<div class="ws-size" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="size-hero"><small>原始大小 · 解码后字节</small><strong data-bytes="' + bytes + '">' + bytes + '<em>B</em></strong><span data-human="' + esc(human) + '">' + esc(human) + '</span></div>' +
        '<div class="size-stats"><span><small>Base64 字符</small><b data-chars="' + chars + '">' + chars + '</b></span>' +
          '<span><small>填充 =</small><b data-pad="' + pad + '">' + pad + '</b></span>' +
          '<span><small>体积膨胀</small><b data-ratio="' + esc(ratio) + '">' + esc(ratio) + '</b></span></div>' +
        (bytes === 0 ? '<p class="size-zero" role="status">空 Base64 的原始字节为 0；膨胀率不适用。</p>' : '') +
        '<p class="size-note">按严格 Base64 解码后的字节计数，不做 UTF-8 文本解码；data URI 仅取 ;base64 后的内容，空白与 URL-safe 字符会先归一。KB/MB 按 1024 进制。</p></div>';
    }
    function renderHexPretty(raw) {
      var lines = String(raw).split("\n");
      var hm = lines[0].match(/^(十六进制|文本转十六进制)（(\d+) 字节）$/);
      if (!hm || lines.length < 2) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var textMode = hm[1] === "文本转十六进制";
      var bytes = Number(hm[2]);
      var rows = lines.slice(1).filter(Boolean);
      var rowBytes = rows.map(function (r) { return r.split(" ").filter(Boolean).length; });
      var aria = (textMode ? "文本 UTF-8 模式" : "Hex 模式") + "，共 " + bytes + " 字节，" + rows.length + " 行，每行最多 8 字节";
      return '<div class="ws-hexpretty' + (textMode ? ' text-mode' : ' hex-mode') + '" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="hp-head"><span class="hp-mode">' + (textMode ? '文本模式 · UTF-8 回退' : 'HEX 模式') + '</span>' +
          '<span class="hp-count" data-bytes="' + bytes + '">' + bytes + ' 字节 · ' + rows.length + ' 行</span></div>' +
        (textMode ? '<p class="hp-notice">输入不是偶数位 Hex，已将原始文本按 UTF-8 编码后整理；这不代表 Hex 校验通过。</p>' : '') +
        '<pre class="hp-rows">' + rows.map(function (r, i) { return '<code class="hp-row" data-row="' + (i + 1) + '" data-count="' + rowBytes[i] + '">' + esc(r) + '</code>'; }).join("\n") + '</pre>' +
        '<p class="hp-note">每行最多 8 字节；Hex 模式去除 0x、空白、逗号、冒号和连字符，保留原字母大小写；文本回退使用原始输入。</p></div>';
    }
    function renderAutoResult(raw) {
      var text = String(raw);
      var lines = text.split("\n");
      var mode = "", title = "", body = "", warning = "";
      if (lines[0] === "未识别为编码串，按原文编码") mode = "fallback";
      else {
        var m = lines[0].match(/^识别为\s*(URL 编码|十六进制（\d+ 字节）|Base64)$/);
        if (!m || lines[1] !== "解码结果") return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
        title = m[1]; mode = title.indexOf("URL") === 0 ? "url" : title.indexOf("十六进制") === 0 ? "hex" : "base64";
        var hintAt = lines.indexOf("提示：字节不是有效 UTF-8，显示中可能含替换字符。");
        if (hintAt >= 0) { warning = lines[hintAt]; lines.splice(hintAt, 1); }
        body = lines.slice(2).join("\n");
      }
      if (mode === "fallback") {
        var values = {};
        for (var i = 2; i < lines.length; i++) {
          var fm = lines[i].match(/^(Base64|URL|Hex): ([\s\S]*)$/);
          if (fm) values[fm[1]] = fm[2];
        }
        if (!("Base64" in values && "URL" in values && "Hex" in values)) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
        var cards = ["Base64", "URL", "Hex"].map(function (k) {
          return '<article class="auto-encode-card"><small>' + k + '</small><code>' + esc(values[k]) + '</code></article>';
        }).join("");
        return '<div class="ws-auto fallback" role="group" aria-label="未识别为单一编码；同时给出 Base64、URL、Hex 三种编码">' +
          '<div class="auto-head"><span class="auto-mode">未识别 · 三种编码回退</span></div>' +
          '<p class="auto-note">未命中 URL / Hex / Base64 的识别条件；以下均按原文计算，不代表原文一定不是某种编码。</p>' +
          '<div class="auto-encode-grid">' + cards + '</div></div>';
      }
      var aria = "识别为 " + title + (warning ? "；含非 UTF-8 替换字符警告" : "");
      return '<div class="ws-auto ' + mode + '" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="auto-head"><span class="auto-mode">' + esc(title) + '</span></div>' +
        (warning ? '<p class="auto-warning" role="status">' + esc(warning) + '</p>' : '') +
        '<pre class="auto-decoded"><code>' + esc(body) + '</code></pre>' +
        '<p class="auto-note">识别顺序：URL %XX → 偶数 Hex（≥2字节）→ Base64（≥8字符）；短串可能有歧义，专用编码页可精确处理。</p></div>';
    }
    function renderBase32Hero(raw) {
      var encoded = String(raw);
      if (encoded && !/^[A-Z2-7]+={0,6}$/.test(encoded)) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var pad = (encoded.match(/=+$/) || [""])[0].length;
      var sourceEl = $("ff_a") || $("in");
      var source = sourceEl ? sourceEl.value : "";
      var bytes = new TextEncoder().encode(source).length;
      var aria = "UTF-8 字节 " + bytes + "，Base32 字符 " + encoded.length + "，填充 " + pad;
      return '<div class="ws-b32" role="group" aria-label="' + esc(aria) + '">' +
        (encoded ? '<div class="b32-hero"><small>BASE32 · RFC4648</small><code class="b32-value">' + esc(encoded) + '</code></div>' :
          '<p class="b32-empty" role="status"><strong>空字符串的 Base32 仍为空</strong><span>编码已完成；可复制空内容。</span></p>') +
        '<div class="b32-stats"><span><small>UTF-8 字节</small><b data-bytes="' + bytes + '">' + bytes + '</b></span>' +
          '<span><small>Base32 字符</small><b data-chars="' + encoded.length + '">' + encoded.length + '</b></span>' +
          '<span><small>填充 =</small><b data-pad="' + pad + '">' + pad + '</b></span></div>' +
        '<p class="b32-note">RFC4648 大写 A–Z2–7，按 UTF-8 字节编码，末尾按 8 字符组补 =；不做解码或 Base32hex 变体。</p></div>';
    }
    function renderBase32Decode(raw, warning) {
      var text = String(raw);
      var bytes = new TextEncoder().encode(text).length;
      var points = [...text].length;
      var lines = text === "" ? 0 : text.split("\n").length;
      var aria = "Base32 解码文本，UTF-8 字节 " + bytes + "，码点 " + points + "，行数 " + lines + (warning ? "；含替换字符警告" : "");
      return '<div class="ws-b32d" role="group" aria-label="' + esc(aria) + '">' +
        (warning ? '<p class="b32d-warning" role="status">' + esc(warning) + '</p>' : '') +
        '<div class="b32d-card"><small>DECODED TEXT</small><pre class="b32d-text"><code>' + esc(text) + '</code></pre></div>' +
        '<div class="b32d-stats"><span><small>UTF-8 字节</small><b data-bytes="' + bytes + '">' + bytes + '</b></span>' +
          '<span><small>Unicode 码点</small><b data-points="' + points + '">' + points + '</b></span>' +
          '<span><small>行数</small><b data-lines="' + lines + '">' + lines + '</b></span></div>' +
        '<p class="b32d-note">支持小写、ASCII 空白和省略末尾 =；仅 A–Z2–7 合法，填充只能位于末尾。非 UTF-8 字节按替换字符显示并提示。</p></div>';
    }
    function renderBase58Token(raw) {
      var token = String(raw);
      if (token && !/^[1-9A-HJ-NP-Za-km-z]+$/.test(token)) return '<pre class="result-code"><code>' + esc(token) + '</code></pre>';
      var sourceEl = $("ff_a") || $("in");
      var source = sourceEl ? sourceEl.value : "";
      var bytes = new TextEncoder().encode(source).length;
      var leading = (token.match(/^1+/) || [""])[0].length;
      var aria = "Base58 编码，UTF-8 字节 " + bytes + "，Base58 字符 " + token.length + "，开头连续 1 " + leading;
      return '<div class="ws-b58" role="group" aria-label="' + esc(aria) + '">' +
        (token ? '<div class="b58-hero"><small>BASE58 · BITCOIN ALPHABET</small><code class="b58-value">' + esc(token) + '</code></div>' :
          '<p class="b58-empty" role="status"><strong>空字符串的 Base58 仍为空</strong><span>空字节串不产生前导 1；只有输入中的 0x00 字节才编码为开头的 1。可复制空内容。</span></p>') +
        '<div class="b58-stats"><span><small>UTF-8 字节</small><b data-bytes="' + bytes + '">' + bytes + '</b></span>' +
          '<span><small>Base58 字符</small><b data-chars="' + token.length + '">' + token.length + '</b></span>' +
          '<span><small>开头连续 1</small><b data-leading="' + leading + '">' + leading + '</b></span></div>' +
        '<p class="b58-note">按 UTF-8 字节进行大端 BigInt 转换；无填充，字母表不含 0/O/I/l。每个前导 0x00 字节补一个开头 1；不包含 Base58Check 校验和。</p></div>';
    }
    function renderBase58Decode(raw, warning) {
      var text = String(raw);
      var display = text.replace(/\0/g, "\u2400");
      var bytes = new TextEncoder().encode(text).length;
      var points = [...text].length;
      var lines = text === "" ? 0 : text.split("\n").length;
      var aria = "Base58 解码文本，UTF-8 字节 " + bytes + "，码点 " + points + "，行数 " + lines + (warning ? "；含替换字符警告" : "");
      return '<div class="ws-b58d" role="group" aria-label="' + esc(aria) + '">' +
        (warning ? '<p class="b58d-warning" role="status">' + esc(warning) + '</p>' : '') +
        '<div class="b58d-card"><small>DECODED TEXT · NUL 显示为 ␀</small><pre class="b58d-text"><code>' + esc(display) + '</code></pre></div>' +
        '<div class="b58d-stats"><span><small>UTF-8 字节</small><b data-bytes="' + bytes + '">' + bytes + '</b></span>' +
          '<span><small>Unicode 码点</small><b data-points="' + points + '">' + points + '</b></span>' +
          '<span><small>行数</small><b data-lines="' + lines + '">' + lines + '</b></span></div>' +
        '<p class="b58d-note">仅容忍首尾 ASCII 空白，内部空白不忽略；开头每个 1 对应一个 0x00 字节。NUL 在可见区显示为 ␀，复制结果仍为原始文本；非 UTF-8 字节按替换字符显示并提示；不校验 Base58Check。</p></div>';
    }
    function renderRot13Text(raw) {
      var text = String(raw);
      var display = text.replace(/\0/g, "\u2400");
      var letters = (text.match(/[A-Za-z]/g) || []).length;
      var points = [...text].length;
      var others = points - letters;
      var lines = text === "" ? 0 : text.split("\n").length;
      var aria = "ROT13 转换结果，ASCII 字母 " + letters + "，其他字符 " + others + "，行数 " + lines;
      return '<div class="ws-rot13" role="group" aria-label="' + esc(aria) + '">' +
        (text ? '<div class="rot13-card"><small>ROT13 RESULT · 再执行一次还原</small><pre class="rot13-text"><code>' + esc(display) + '</code></pre></div>' :
          '<p class="rot13-empty" role="status"><strong>空字符串转换后仍为空</strong><span>没有字母可映射；可复制空内容。</span></p>') +
        '<div class="rot13-stats"><span><small>ASCII 字母</small><b data-letters="' + letters + '">' + letters + '</b></span>' +
          '<span><small>其他字符</small><b data-others="' + others + '">' + others + '</b></span>' +
          '<span><small>行数</small><b data-lines="' + lines + '">' + lines + '</b></span></div>' +
        '<p class="rot13-note">仅对 A–Z / a–z 循环位移 13；中文、é 等非 ASCII 字母、数字、标点、emoji 与空白保持不变。ROT13 自反，但不是加密；NUL 显示为 ␀，复制保留原值。</p></div>';
    }
    function renderCaesarShift(raw) {
      var text = String(raw);
      var display = text.replace(/\0/g, "\u2400");
      var letters = (text.match(/[A-Za-z]/g) || []).length;
      var points = [...text].length;
      var others = points - letters;
      var lines = text === "" ? 0 : text.split("\n").length;
      var aria = "Caesar 位移 +3 结果，ASCII 字母 " + letters + "，其他字符 " + others + "，行数 " + lines;
      return '<div class="ws-caesar" role="group" aria-label="' + esc(aria) + '">' +
        (text ? '<div class="caesar-card"><small>CAESAR · SHIFT +3</small><pre class="caesar-text"><code>' + esc(display) + '</code></pre></div>' :
          '<p class="caesar-empty" role="status"><strong>空字符串转换后仍为空</strong><span>没有字母可位移；可复制空内容。</span></p>') +
        '<div class="caesar-stats"><span><small>ASCII 字母</small><b data-letters="' + letters + '">' + letters + '</b></span>' +
          '<span><small>其他字符</small><b data-others="' + others + '">' + others + '</b></span>' +
          '<span><small>行数</small><b data-lines="' + lines + '">' + lines + '</b></span></div>' +
        '<p class="caesar-note">固定 +3：X/Y/Z 回绕为 A/B/C（小写同理）；中文、é 等非 ASCII 字母、数字、标点、emoji 与空白不变。还原需反向位移 3（−3），连续 +3 不会解密；不是安全加密。</p></div>';
    }
    function renderUnicodeEscape(raw) {
      var text = String(raw);
      var escapes = text ? text.match(/\\u(?:\{[0-9a-f]+\}|[0-9a-f]{4})/g) || [] : [];
      var expected = 0;
      var sourceEl = $("ff_a");
      if (sourceEl) expected = [...sourceEl.value].length;
      var aria = "Unicode 转义结果，源码点 " + expected + "，转义序列 " + escapes.length + "，输出字符 " + text.length;
      return '<div class="ws-unie" role="group" aria-label="' + esc(aria) + '">' +
        (text ? '<div class="unie-card"><small>UNICODE ESCAPE · BMP \\uXXXX / 增补平面 \\u{...}</small><pre class="unie-text"><code>' + esc(text) + '</code></pre></div>' :
          '<p class="unie-empty" role="status"><strong>空字符串的转义结果仍为空</strong><span>没有码点需要转义；可复制空内容。</span></p>') +
        '<div class="unie-stats"><span><small>Unicode 码点</small><b data-points="' + expected + '">' + expected + '</b></span>' +
          '<span><small>转义序列</small><b data-escapes="' + escapes.length + '">' + escapes.length + '</b></span>' +
          '<span><small>输出字符</small><b data-chars="' + text.length + '">' + text.length + '</b></span></div>' +
        '<p class="unie-note">每个码点都转义，ASCII 也不例外；BMP 为 \\uXXXX（小写、至少 4 位），emoji 等增补平面为 \\u{XXXXX}，不拆 UTF-16 代理对。不做 NFC 规范化；孤立代理按自身码元转义；外层不加引号。</p></div>';
    }
    function renderUnicodeDecode(raw, warning, meta) {
      var text = String(raw);
      var display = text.replace(/\0/g, "\u2400");
      var points = [...text].length;
      var decoded = meta && meta.decoded != null ? meta.decoded : 0;
      var unresolved = meta && meta.unresolved != null ? meta.unresolved : 0;
      var aria = "Unicode 还原文本，码点 " + points + "，已解序列 " + decoded + "，未解析片段 " + unresolved + (warning ? "；含保留片段警告" : "");
      return '<div class="ws-unid" role="group" aria-label="' + esc(aria) + '">' +
        (warning ? '<p class="unid-warning" role="status">' + esc(warning) + '</p>' : '') +
        '<div class="unid-card"><small>DECODED TEXT</small><pre class="unid-text"><code>' + esc(display) + '</code></pre></div>' +
        '<div class="unid-stats"><span><small>Unicode 码点</small><b data-points="' + points + '">' + points + '</b></span>' +
          '<span><small>已解序列</small><b data-decoded="' + decoded + '">' + decoded + '</b></span>' +
          '<span><small>未解析片段</small><b data-unresolved="' + unresolved + '">' + unresolved + '</b></span></div>' +
        '<p class="unid-note">支持 \\uXXXX 与 \\u{...}（hex 大小写均可）；不做完整 JSON/JS 反转义，\\n、\\t、\\\\ 不特殊处理。非法、不完整或超范围的 \\u 片段原样保留并警告；NUL 显示为 ␀，复制保留原值。</p></div>';
    }
    function renderBomText(raw, warning, meta) {
      var text = String(raw);
      var bom = meta && meta.bom ? meta.bom : null;
      var op = bom ? bom.op : "detect";
      var leading = bom ? bom.remainingLeading : 0;
      var total = bom ? bom.remainingTotal : (text.match(/\uFEFF/g) || []).length;
      var points = [...text].length;
      var opLabels = { detect: "检测 BOM", add: "添加 BOM", remove: "移除开头 BOM" };
      var badge = op === "add" ? (bom && bom.changed ? "已添加 BOM" : "已有 BOM，未重复添加")
        : op === "remove" ? (bom && bom.changed ? "已移除开头 BOM" : "未检测到 BOM，内容未变")
        : (leading > 0 ? "检测到 BOM" : "未检测到 BOM");
      var display = text.replace(/\uFEFF/g, "[FEFF]");
      var aria = "BOM " + (opLabels[op] || op) + "，结果开头 BOM " + leading + "，全文 U+FEFF " + total + "，码点 " + points + (warning ? "；另有保留提示" : "");
      return '<div class="ws-bom" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="bom-head"><span class="bom-badge">' + esc(badge) + '</span><small>UTF-8 BOM = U+FEFF = EF BB BF</small></div>' +
        (warning ? '<p class="bom-warning" role="status">' + esc(warning) + '</p>' : '') +
        '<div class="bom-stats"><span><small>结果开头 BOM</small><b data-leading="' + leading + '">' + leading + '</b></span>' +
          '<span><small>结果全文 U+FEFF</small><b data-total="' + total + '">' + total + '</b></span>' +
          '<span><small>Unicode 码点</small><b data-points="' + points + '">' + points + '</b></span></div>' +
        '<div class="bom-card"><small>TEXT PREVIEW · [FEFF] 仅为可见标记</small><pre class="bom-text"><code>' + esc(display) + '</code></pre></div>' +
        '<p class="bom-note">只处理正文最前面的一个 BOM；添加时已有 BOM 不会重复，移除时开头连续多个只去第一个，正文中间的 U+FEFF 保留。复制结果为原始文本（含真实 U+FEFF），不含 [FEFF] 标记。</p></div>';
    }
    function visualizeNewlines(text) {
      return text.replace(/\r\n/g, "\u240d\u240a").replace(/\r/g, "\u240d").replace(/\n/g, "\u240a");
    }
    function renderNewlineText(raw, warning, meta) {
      var text = String(raw);
      var nl = meta && meta.newline ? meta.newline : null;
      var after = nl ? nl.after : { crlf: 0, lf: 0, cr: 0, total: 0, main: "none" };
      var before = nl ? nl.before : after;
      var op = nl ? nl.op : "detect";
      var labels = { detect: "换行检测", lf: "已转为 LF", crlf: "已转为 CRLF", cr: "已转为 CR" };
      var mainLabel = after.main === "none" ? "无换行" : after.main;
      var changedNote = op !== "detect" && before.total !== after.total ? "换行总数由 " + before.total + " 变为 " + after.total : "";
      var aria = (labels[op] || op) + "，CRLF " + after.crlf + "，LF " + after.lf + "，CR " + after.cr + "，主换行 " + mainLabel;
      return '<div class="ws-newline" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="nl-head"><span class="nl-badge">' + esc(labels[op] || op) + '</span><small>主换行：' + esc(mainLabel) + ' ｜ 总计 ' + after.total + ' 处</small></div>' +
        (warning ? '<p class="nl-warning" role="status">' + esc(warning) + '</p>' : '') +
        '<div class="nl-stats"><span><small>CRLF</small><b data-crlf="' + after.crlf + '">' + after.crlf + '</b></span>' +
          '<span><small>LF</small><b data-lf="' + after.lf + '">' + after.lf + '</b></span>' +
          '<span><small>CR</small><b data-cr="' + after.cr + '">' + after.cr + '</b></span></div>' +
        '<p class="nl-meta" data-before-crlf="' + before.crlf + '" data-before-lf="' + before.lf + '" data-before-cr="' + before.cr + '">转换前 CRLF ' + before.crlf + ' / LF ' + before.lf + ' / CR ' + before.cr + (changedNote ? '；' + esc(changedNote) : '') + '</p>' +
        '<div class="nl-card"><small>TEXT PREVIEW · ␍␊=CRLF · ␍=CR · ␊=LF</small><pre class="nl-text"><code>' + esc(visualizeNewlines(text)) + '</code></pre></div>' +
        '<p class="nl-note">浏览器 textarea 会把输入的 CRLF/CR 归一为 LF，因此页面输入通常只检测到 LF；直接原始输入/API 中的 CRLF 计一次、不重复计 LF。主换行平票按 CRLF → LF → CR，0 处显示“无换行”。不处理 U+2028/U+2029，不 trim、不补末尾换行；输出可为真实 CRLF/CR，复制不含可见符号。</p></div>';
    }
    function renderSurrogateLedger(raw, warning, meta) {
      var m = meta && meta.surrogate ? meta.surrogate : { units: 0, points: 0, pairs: 0, lone: 0, positions: [], remaining: 0 };
      var aria = "代理对检查，UTF-16 码元 " + m.units + "，码点 " + m.points + "，代理对 " + m.pairs + "，孤立代理 " + m.lone;
      var positions = (m.positions || []).map(function (p) {
        return '<li><span class="sur-pos">第 ' + p.index + ' 码元</span><span class="sur-kind ' + (p.kind === "high" ? "high" : "low") + '">' + (p.kind === "high" ? "高代理" : "低代理") + '</span></li>';
      }).join("");
      return '<div class="ws-sur" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="sur-head"><span class="sur-badge ' + (m.lone ? "bad" : "ok") + '">' + (m.lone ? "发现 " + m.lone + " 处孤立代理" : "未发现孤立代理") + '</span>' +
          '<small>位置按 UTF-16 码元从 1 开始</small></div>' +
        (warning ? '<p class="sur-warning" role="status">' + esc(warning) + '</p>' : '') +
        '<div class="sur-stats"><span><small>UTF-16 码元</small><b data-units="' + m.units + '">' + m.units + '</b></span>' +
          '<span><small>Unicode 码点</small><b data-points="' + m.points + '">' + m.points + '</b></span>' +
          '<span><small>合法代理对</small><b data-pairs="' + m.pairs + '">' + m.pairs + '</b></span>' +
          '<span><small>孤立代理</small><b data-lone="' + m.lone + '">' + m.lone + '</b></span></div>' +
        (positions ? '<ol class="sur-positions">' + positions + '</ol>' : '') +
        (m.remaining ? '<p class="sur-more">另有 ' + m.remaining + ' 处未列出（最多显示前 8 处）</p>' : '') +
        '<details class="sur-raw"><summary>查看可复制的文本报告</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="sur-note">合法 emoji 的两个 UTF-16 码元计 1 组代理对、1 个码点；家庭 emoji 等 ZWJ 序列含多个码点，不按一个字形计数。孤立代理只报告，不自动修复。</p></div>';
    }
    function renderCsvFieldRows(raw, warning, meta) {
      var m = meta && meta.csv ? meta.csv : { op: "escape", lines: 0, fields: 0, quoted: 0, unterminated: 0 };
      var un = m.op === "unescape";
      var aria = (un ? "CSV 转竖线" : "竖线转 CSV") + "，" + m.lines + " 行，" + m.fields + " 字段" + (warning ? "；有未闭合引号警告" : "");
      return '<div class="ws-csvq" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="csvq-head"><span class="csvq-badge">' + (un ? 'CSV → |' : '| → CSV') + '</span><small>行级转换 · 不支持引号内换行的多行记录</small></div>' +
        (warning ? '<p class="csvq-warning" role="status">' + esc(warning) + '</p>' : '') +
        '<div class="csvq-stats"><span><small>行数</small><b data-lines="' + m.lines + '">' + m.lines + '</b></span>' +
          '<span><small>字段数</small><b data-fields="' + m.fields + '">' + m.fields + '</b></span>' +
          '<span><small>' + (un ? "未闭合引号行" : "加引号字段") + '</small><b data-metric="' + (un ? m.unterminated : m.quoted) + '">' + (un ? m.unterminated : m.quoted) + '</b></span></div>' +
        '<div class="csvq-card"><small>CONVERTED TEXT</small><pre class="csvq-text"><code>' + esc(raw) + '</code></pre></div>' +
        '<p class="csvq-note">' + (un ? "逐行解析逗号与双引号，“”→\"，字段用 | 连接；引号外的普通字符按原样保留。" : "每行按 | 拆字段；含逗号、双引号或换行的字段加双引号，内部 \" 翻倍；| 本身无需 CSV 转义。") + '空行计 1 行 1 个空字段；复制只含转换结果，不含统计。</p></div>';
    }
    function renderZeroWidthLedger(raw, warning, meta) {
      var m = meta && meta.zero ? meta.zero : { op: "detect", counts: {}, total: 0, positions: [], remaining: 0, removed: 0, chars: 0 };
      var defs = [["200B", "U+200B", "零宽空格"], ["200C", "U+200C", "零宽非连接符"], ["200D", "U+200D", "零宽连接符"], ["2060", "U+2060", "词连接符"], ["FEFF", "U+FEFF", "BOM"]];
      var rows = defs.map(function (d) {
        var n = m.counts[d[0]] || 0;
        return '<span class="zw-row' + (n ? ' hit' : '') + '"><code>' + d[1] + '</code><small>' + d[2] + '</small><b data-count="' + d[0] + '">' + n + '</b></span>';
      }).join("");
      var positions = (m.positions || []).map(function (p) { return '<li>第 ' + p.index + ' 码元 · U+' + p.code.toString(16).toUpperCase().padStart(4, "0") + '</li>'; }).join("");
      var clean = m.op === "clean";
      var aria = (clean ? "清理零宽字符" : "检测零宽字符") + "，共 " + m.total + " 处";
      return '<div class="ws-zw" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="zw-head"><span class="zw-badge ' + (m.total ? "bad" : "ok") + '">' + (clean ? (m.removed ? "已移除 " + m.removed + " 处" : "没有可移除字符") : (m.total ? "发现 " + m.total + " 处隐藏字符" : "未发现目标零宽字符")) + '</span>' +
          '<small>仅检测 U+200B / 200C / 200D / 2060 / FEFF</small></div>' +
        (warning ? '<p class="zw-warning" role="status">' + esc(warning) + '</p>' : '') +
        '<div class="zw-counts">' + rows + '</div>' +
        (positions ? '<div class="zw-positions"><small>位置（UTF-16 码元，从 1 开始）</small><ul>' + positions + '</ul></div>' : '') +
        (m.remaining ? '<p class="zw-more">另有 ' + m.remaining + ' 个位置未列出（最多前 12 个）</p>' : '') +
        (clean ? '<div class="zw-card"><small>CLEANED TEXT · ' + m.chars + ' 个 Unicode 码点</small><pre class="zw-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<details class="zw-raw" open><summary>检测报告</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>') +
        '<p class="zw-note">不清理 U+00A0、普通空格、换行、Tab 或其它 Unicode 空白；正文中的 FEFF 也按目标字符处理。删除 U+200D 可能改变 emoji 组合显示；复制 clean 结果只含清理后文本。</p></div>';
    }
    function renderHomoglyphLedger(raw, warning, meta) {
      var m = meta && meta.homo ? meta.homo : { op: "detect", hits: 0, positions: [], remaining: 0, distinct: 0, changed: false, chars: 0 };
      var replace = m.op === "replace";
      var rows = (m.positions || []).map(function (h) {
        return '<li><span class="hg-pos">第 ' + h.index + ' 码元</span><code>' + esc(h.char) + ' U+' + h.cp.toString(16).toUpperCase().padStart(4, "0") + '</code><span class="hg-arrow">→</span><b>' + esc(h.suggestion) + '</b></li>';
      }).join("");
      var aria = (replace ? "按有限映射替换" : "同形字符检测") + "，命中 " + m.hits + " 处";
      return '<div class="ws-hg" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="hg-head"><span class="hg-badge ' + (m.hits ? "bad" : "ok") + '">' + (replace ? (m.changed ? "已替换 " + m.hits + " 处" : "没有可替换命中") : (m.hits ? "命中 " + m.hits + " 处" : "本表未发现命中")) + '</span>' +
          '<small>仅 17 个西里尔/希腊字符的小样本映射</small></div>' +
        '<div class="hg-stats"><span><small>命中总数</small><b data-hits="' + m.hits + '">' + m.hits + '</b></span><span><small>不同字符</small><b data-distinct="' + m.distinct + '">' + m.distinct + '</b></span>' +
          '<span><small>' + (replace ? "结果码点" : "未列出") + '</small><b>' + (replace ? m.chars : m.remaining) + '</b></span></div>' +
        (rows ? '<ol class="hg-positions">' + rows + '</ol>' : '') +
        (m.remaining ? '<p class="hg-more">…其余 ' + m.remaining + ' 处（最多显示前 20 处）</p>' : '') +
        (replace ? '<div class="hg-card"><small>REPLACED TEXT</small><pre class="hg-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<details class="hg-raw"><summary>查看文本报告</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>') +
        '<p class="hg-note">这不是全量 Unicode 同形字库，不能据此判定钓鱼或恶意；未列出的字符不检测、不替换。位置按 UTF-16 码元从 1 开始，替换仅按本表逐字符映射。</p></div>';
    }
    function renderUrlSafeLedger(raw, warning, meta) {
      var m = meta && meta.url ? meta.url : { chars: 0, unreserved: 0, nonUnreserved: 0, reserved: [], other: [], encodedLength: 0, changed: false };
      var chips = function (list) {
        return (list || []).map(function (r) {
          var shown = r.char === " " ? "␠" : r.char;
          return '<span class="url-chip"><code>' + esc(shown) + '</code><small>U+' + r.cp.toString(16).toUpperCase().padStart(4, "0") + '</small></span>';
        }).join("");
      };
      var aria = "URL 组件字符检查，码点 " + m.chars + "，unreserved " + m.unreserved + "，非 unreserved " + m.nonUnreserved;
      return '<div class="ws-urlsafe" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="urlsafe-head"><span class="urlsafe-badge ' + (m.changed ? "warn" : "ok") + '">' + (m.changed ? "编码后有变化" : "编码结果与原文相同") + '</span>' +
          '<small>语境：作为 URL 组件值，不是完整 URL 合法性/安全校验</small></div>' +
        '<div class="urlsafe-stats"><span><small>Unicode 码点</small><b data-chars="' + m.chars + '">' + m.chars + '</b></span>' +
          '<span><small>unreserved</small><b data-unreserved="' + m.unreserved + '">' + m.unreserved + '</b></span>' +
          '<span><small>非 unreserved</small><b data-non="' + m.nonUnreserved + '">' + m.nonUnreserved + '</b></span>' +
          '<span><small>编码后字符</small><b data-encoded-length="' + m.encodedLength + '">' + m.encodedLength + '</b></span></div>' +
        '<div class="urlsafe-groups"><div><small>保留/子分隔字符（完整 URL 中可有结构作用）</small><div class="url-chips">' + (chips(m.reserved) || '<span class="url-none">无</span>') + '</div></div>' +
          '<div><small>其它非 unreserved 字符（去重）</small><div class="url-chips">' + (chips(m.other) || '<span class="url-none">无</span>') + '</div></div></div>' +
        '<div class="urlsafe-card"><small>encodeURIComponent 结果 · 复制即此文本</small><pre class="urlsafe-text"><code>' + esc(raw) + '</code></pre></div>' +
        '<p class="urlsafe-note">unreserved 仅 A–Z a–z 0–9 - . _ ~。:/?#[]@!$&amp;\'()*+,;= 是保留字符，不等于非法或危险；作为组件值时通常需编码。以运行时为准：!\'()* 虽非 unreserved，但 encodeURIComponent 仍保留。</p></div>';
    }
    function renderRegexEscaped(raw, warning, meta) {
      var m = meta && meta.regex ? meta.regex : { count: 0, sourceLength: 0, outputLength: 0, changed: false };
      var aria = "正则转义结果，元字符 " + m.count + "，原字符 " + m.sourceLength + "，输出字符 " + m.outputLength;
      return '<div class="ws-regex" role="group" aria-label="' + esc(aria) + '">' +
        (raw ? '<div class="regex-card"><small>REGEX ESCAPED · 复制仅含结果</small><pre class="regex-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="regex-empty" role="status"><strong>空字符串无需转义</strong><span>结果仍为空，可复制空内容。</span></p>') +
        '<div class="regex-stats"><span><small>转义元字符</small><b data-count="' + m.count + '">' + m.count + '</b></span>' +
          '<span><small>原字符（码点）</small><b data-source="' + m.sourceLength + '">' + m.sourceLength + '</b></span>' +
          '<span><small>输出字符</small><b data-output="' + m.outputLength + '">' + m.outputLength + '</b></span></div>' +
        '<p class="regex-note">转义 . * + ? ^ $ { } ( ) | [ ] \\ 共 14 个元字符；不转义 - 与 /，也不处理字符类内部的特殊位置规则。/ 作为正则字面量定界符时需按宿主语言另行处理；本页不做正则匹配测试。</p></div>';
    }
    function renderRoundtripSeal(raw, warning, meta) {
      var m = meta && meta.round ? meta.round : { utf8: { ok: false, bytes: 0 }, utf16: { ok: false, bytes: 0 }, base64: { ok: false, chars: 0 }, units: 0, points: 0 };
      var paths = [
        { key: "utf8", name: "UTF-8", ok: m.utf8.ok, metric: m.utf8.bytes + " 字节", note: "非 fatal UTF-8 解码" },
        { key: "utf16", name: "UTF-16LE", ok: m.utf16.ok, metric: m.utf16.bytes + " 字节", note: "按 UTF-16 码元还原" },
        { key: "base64", name: "Base64", ok: m.base64.ok, metric: m.base64.chars + " 字符", note: "UTF-8 字节 → Base64 → UTF-8" }
      ];
      var cards = paths.map(function (p) {
        return '<article class="rt-card ' + (p.ok ? "ok" : "bad") + '" data-path="' + p.key + '" data-ok="' + (p.ok ? "1" : "0") + '">' +
          '<div><strong>' + p.name + '</strong><span class="rt-state">' + (p.ok ? "✓ 一致" : "✗ 有差异") + '</span></div>' +
          '<b>' + p.metric + '</b><small>' + p.note + '</small></article>';
      }).join("");
      var allOk = paths.every(function (p) { return p.ok; });
      var aria = "编码往返校验，" + paths.map(function (p) { return p.name + (p.ok ? "一致" : "有差异"); }).join("，");
      return '<div class="ws-round" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="rt-head"><span class="rt-badge ' + (allOk ? "ok" : "warn") + '">' + (allOk ? "三条路径均逐字还原" : "存在未逐字还原的路径") + '</span>' +
          '<small>' + m.units + ' UTF-16 码元 ｜ ' + m.points + ' Unicode 码点</small></div>' +
        (warning ? '<p class="rt-warning" role="status">' + esc(warning) + '</p>' : '') +
        '<div class="rt-grid">' + cards + '</div>' +
        '<details class="rt-raw"><summary>查看/复制文本报告</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="rt-note">UTF-8 与 Base64 使用非 fatal 解码，孤立代理可能被替换为 U+FFFD 而显示 ✗；UTF-16LE 按码元保留，即使文本不是合法 Unicode 也可能 ✓。不做 NFC/NFD 规范化或字形一致性检查。</p></div>';
    }
    function renderCharsetProfile(raw, warning, meta) {
      var m = meta && meta.charset ? meta.charset : { ascii: 0, cjk: 0, emoji: 0, ctrl: 0, other: 0, total: 0, asciiOnly: true, recommendation: "ASCII", bytes: 0 };
      var rows = [["ascii", "ASCII 可见", "U+0020–007E", m.ascii], ["cjk", "CJK 基本汉字", "U+4E00–9FFF", m.cjk], ["emoji", "Emoji 区段", "U+1F000–1FAFF", m.emoji], ["ctrl", "控制字符", "U+0000–001F / 007F", m.ctrl], ["other", "其他非 ASCII", "其它码点", m.other]];
      var bars = rows.map(function (r) {
        var pct = m.total ? Math.round(r[3] / m.total * 100) : 0;
        return '<div class="cs-row" data-kind="' + r[0] + '"><div><strong>' + r[1] + '</strong><small>' + r[2] + '</small></div>' +
          '<div class="cs-track" aria-hidden="true"><i style="width:' + pct + '%"></i></div><b data-count="' + r[0] + '">' + r[3] + '</b><span>' + pct + '%</span></div>';
      }).join("");
      var aria = "字符集分析，总码点 " + m.total + "，ASCII " + m.ascii + "，CJK " + m.cjk + "，Emoji " + m.emoji + "，控制 " + m.ctrl + "，其他 " + m.other + "，建议 " + m.recommendation;
      return '<div class="ws-charset" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="cs-head"><span class="cs-badge ' + (m.asciiOnly ? "ascii" : "utf8") + '">建议编码 ' + m.recommendation + '</span>' +
          '<small>UTF-8 编码后 ' + m.bytes + ' 字节 ｜ 总码点 ' + m.total + '</small></div>' +
        '<div class="cs-rows">' + bars + '</div>' +
        '<details class="cs-raw"><summary>查看/复制文本报告</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="cs-note">分类为互斥码点区间：CJK 仅 U+4E00–9FFF，Emoji 仅 U+1F000–1FAFF；日文假名、CJK 扩展、é、ZWJ、© 等计入“其他”。这不是语言识别或完整 Unicode Script/Emoji 属性；控制字符仍属于 ASCII 兼容范围，因此含换行不改变 ASCII 建议。</p></div>';
    }
    function renderTrimLinesResult(raw, warning, meta) {
      var m = meta && meta.trim ? meta.trim : { lines: 0, changedLines: 0, emptyLines: 0 };
      var aria = "逐行 trim 结果，" + m.lines + " 行，变更 " + m.changedLines + " 行，空行 " + m.emptyLines;
      return '<div class="ws-trim" role="group" aria-label="' + esc(aria) + '">' +
        (raw ? '<div class="trim-card"><small>TRIMMED TEXT · 空行保留</small><pre class="trim-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="trim-empty" role="status"><strong>结果为空文本</strong><span>原有空行仍按行计数；可复制空内容。</span></p>') +
        '<div class="trim-stats"><span><small>总行数</small><b data-lines="' + m.lines + '">' + m.lines + '</b></span>' +
          '<span><small>变更行</small><b data-changed="' + m.changedLines + '">' + m.changedLines + '</b></span>' +
          '<span><small>空行</small><b data-empty="' + m.emptyLines + '">' + m.emptyLines + '</b></span></div>' +
        '<p class="trim-note">仅去掉每行开头/结尾的空白（含 Tab、NBSP 与全角空格），行内空格不变；不删除空行、不排序、不去重。CRLF 归一为 LF，末尾换行形成的空行也保留；复制只含清理后文本。</p></div>';
    }
    function renderRemoveBlankLines(raw, warning, meta) {
      var m = meta && meta.rmblank ? meta.rmblank : { original: 0, deleted: 0, remaining: 0 };
      var aria = "删除空白行结果，原始 " + m.original + " 行，删除 " + m.deleted + " 行，剩余 " + m.remaining + " 行";
      return '<div class="ws-rmblank" role="group" aria-label="' + esc(aria) + '">' +
        (raw ? '<div class="rmblank-card"><small>REMAINING LINES · 非空行内容原样保留</small><pre class="rmblank-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="rmblank-empty" role="status"><strong>没有剩余行</strong><span>所有行都是空行或纯空白行；可复制空内容。</span></p>') +
        '<div class="rmblank-stats"><span><small>原始行数</small><b data-original="' + m.original + '">' + m.original + '</b></span>' +
          '<span><small>删除空白行</small><b data-deleted="' + m.deleted + '">' + m.deleted + '</b></span>' +
          '<span><small>剩余行数</small><b data-remaining="' + m.remaining + '">' + m.remaining + '</b></span></div>' +
        '<p class="rmblank-note">空行、空格/Tab 行、NBSP 与全角空格行都会删除；非空行的首尾空白不做 trim。剩余行以 LF 连接，末尾换行形成的空行也会被删除，因此结果不保留末尾换行。</p></div>';
    }
    function renderBlankLinesToOne(raw, warning, meta) {
      var m = meta && meta.blank2one ? meta.blank2one : { matches: 0, beforeLines: 0, afterLines: 0, changed: false };
      var aria = "连续空行压缩，匹配 " + m.matches + " 处，原 " + m.beforeLines + " 行，结果 " + m.afterLines + " 行";
      return '<div class="ws-b2one" role="group" aria-label="' + esc(aria) + '">' +
        (raw ? '<div class="b2one-card"><small>COMPACTED TEXT · 多个空行压为一个</small><pre class="b2one-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="b2one-empty" role="status"><strong>空文本</strong><span>没有可压缩的连续空行；可复制空内容。</span></p>') +
        '<div class="b2one-stats"><span><small>匹配段数</small><b data-matches="' + m.matches + '">' + m.matches + '</b></span>' +
          '<span><small>原始行数</small><b data-before="' + m.beforeLines + '">' + m.beforeLines + '</b></span>' +
          '<span><small>结果行数</small><b data-after="' + m.afterLines + '">' + m.afterLines + '</b></span></div>' +
        '<p class="b2one-note">仅匹配连续两个及以上“换行 + 空格/全角空格”的空行段，并替换为一个空行（\\n\\n）。Tab、NBSP 与其它空白行不参与匹配，会阻断连续段；非空行首尾空白不处理。唯一空行也可能计入匹配数，但文本不变。</p></div>';
    }
    function renderSqueezeSpaces(raw, warning, meta) {
      var m = meta && meta.squeeze ? meta.squeeze : { matches: 0, lines: 0, changed: false };
      var aria = "连续空格压缩，替换 " + m.matches + " 段，" + m.lines + " 行，" + (m.changed ? "有变化" : "无变化");
      return '<div class="ws-squeeze" role="group" aria-label="' + esc(aria) + '">' +
        (raw ? '<div class="squeeze-card"><small>COMPACTED SPACES · 行首行尾只压不删</small><pre class="squeeze-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="squeeze-empty" role="status"><strong>空文本</strong><span>没有需要压缩的空格；可复制空内容。</span></p>') +
        '<div class="squeeze-stats"><span><small>替换段数</small><b data-matches="' + m.matches + '">' + m.matches + '</b></span>' +
          '<span><small>行数</small><b data-lines="' + m.lines + '">' + m.lines + '</b></span>' +
          '<span><small>是否变化</small><b data-changed="' + (m.changed ? "1" : "0") + '">' + (m.changed ? "有变化" : "无变化") + '</b></span></div>' +
        '<p class="squeeze-note">仅把每行 2 个及以上普通空格或全角空格压成 1 个普通空格；Tab、NBSP 与其它空白不匹配，不跨行、不删除换行。行首/行尾空格同样只压缩，不做 trim；复制只含结果文本。</p></div>';
    }
    function renderQuoteRows(raw, warning, meta) {
      var m = meta && meta.quote ? meta.quote : { lines: 0, escapedQuotes: 0, emptyLines: 0 };
      var rows = raw === "" ? [] : raw.split("\n");
      var limit = 50;
      var visible = rows.slice(0, limit);
      var list = visible.map(function (line, i) {
        var isEmpty = line === '""';
        return '<div class="quote-row' + (isEmpty ? ' is-empty' : '') + '" data-row="' + (i + 1) + '" aria-label="第 ' + (i + 1) + ' 行字段">' +
          '<span class="quote-no" aria-hidden="true">' + (i + 1) + '</span>' +
          '<code>' + esc(line) + '</code>' +
          (isEmpty ? '<small class="quote-empty-tag">空行</small>' : '') + '</div>';
      }).join("");
      var aria = "逐行引号字段，共 " + m.lines + " 行，双写引号 " + m.escapedQuotes + " 个，空行 " + m.emptyLines + " 行" + (rows.length > limit ? "，仅显示前 " + limit + " 行，完整结果可展开或复制" : "");
      return '<div class="ws-quote" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="quote-list-head"><small>CSV FIELDS · 行号对应原始行</small><span data-visible="' + visible.length + '">可见 ' + visible.length + ' / ' + rows.length + ' 行</span></div>' +
        '<div class="quote-list" data-rows="' + rows.length + '">' + list + '</div>' +
        (rows.length > limit ? '<p class="quote-more">仅渲染前 ' + limit + ' 行；完整 ' + rows.length + ' 行仍在下方文本与复制结果中，不会截断。</p>' : '') +
        '<div class="quote-stats"><span><small>字段行数</small><b data-lines="' + m.lines + '">' + m.lines + '</b></span>' +
          '<span><small>双写引号</small><b data-escaped="' + m.escapedQuotes + '">' + m.escapedQuotes + '</b></span>' +
          '<span><small>原始空行</small><b data-empty="' + m.emptyLines + '">' + m.emptyLines + '</b></span></div>' +
        '<details class="quote-raw"><summary>查看完整 quoted 文本</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="quote-note">每个物理行（包括空行与末尾换行产生的最后一个空行）生成一个双引号字段；内部每个 <code>"</code> 双写为 <code>""</code>。不 trim、不改 Tab，输出行以 LF 连接且不额外添加末尾换行；复制只含字段文本，不含行号、统计与报告。</p></div>';
    }
    function renderUnquoteRows(raw, warning, meta) {
      var m = meta && meta.unquote ? meta.unquote : { lines: 0, restored: 0, unchanged: 0, emptied: 0, flags: [] };
      var rows = raw.split("\n");
      var flags = Array.isArray(m.flags) ? m.flags : [];
      var pct = m.lines ? Math.round(m.restored / m.lines * 100) : 0;
      var limit = 50;
      var visible = rows.slice(0, limit);
      var list = visible.map(function (line, i) {
        var done = flags[i] === 1;
        var emptyOut = line === "";
        var tag = done && emptyOut ? "还原为空" : (!done && emptyOut ? "空行" : (done ? "已还原" : "原样保留"));
        return '<div class="unq-row' + (done ? ' is-restored' : ' is-kept') + '" data-row="' + (i + 1) + '" data-restored="' + (done ? "1" : "0") + '" aria-label="第 ' + (i + 1) + ' 行，' + tag + '">' +
          '<span class="unq-no" aria-hidden="true">' + (i + 1) + '</span>' +
          '<span class="unq-state">' + tag + '</span>' +
          '<code>' + esc(line) + '</code></div>';
      }).join("");
      var aria = "逐行去引号，共 " + m.lines + " 行，已还原 " + m.restored + " 行，原样保留 " + m.unchanged + " 行，还原为空 " + m.emptied + " 行，还原率 " + pct + "%" + (rows.length > limit ? "，仅显示前 50 行" : "");
      return '<div class="ws-unq" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="unq-progress"><div class="unq-progress-head"><strong data-pct="' + pct + '">还原率 ' + pct + '%</strong><span data-emptied="' + m.emptied + '">已还原 ' + m.restored + ' / ' + m.lines + ' 行 ｜ 还原为空 ' + m.emptied + ' 行</span></div>' +
          '<div class="unq-track" role="img" aria-label="还原率 ' + pct + '%"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="unq-list" data-rows="' + rows.length + '">' + list + '</div>' +
        (rows.length > limit ? '<p class="unq-more">仅渲染前 ' + limit + ' 行；完整 ' + rows.length + ' 行仍在下方文本与复制结果中，不会截断。</p>' : '') +
        '<div class="unq-stats"><span><small>总行数</small><b data-lines="' + m.lines + '">' + m.lines + '</b></span>' +
          '<span><small>已还原</small><b data-restored="' + m.restored + '">' + m.restored + '</b></span>' +
          '<span><small>原样保留</small><b data-unchanged="' + m.unchanged + '">' + m.unchanged + '</b></span></div>' +
        '<details class="unq-raw"><summary>查看完整还原文本</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="unq-note">仅处理整行以 <code>"</code> 开头并以 <code>"</code> 结尾的行：去掉外层引号，并把内部 <code>""</code> 还原为 <code>"</code>。行首/行尾空格或额外字符会使该行原样保留；不 trim、不合并跨行 CSV 字段。空字段 <code>""</code> 会还原为空文本，复制只含最终文本。</p></div>';
    }
    function renderLineNumbers(raw, warning, meta) {
      var m = meta && meta.linenum ? meta.linenum : { lines: 0, width: 1, last: 0, emptyLines: 0, emptyFlags: [] };
      var rows = raw.split("\n");
      var flags = Array.isArray(m.emptyFlags) ? m.emptyFlags : [];
      var limit = 50;
      var visible = rows.slice(0, limit);
      var list = visible.map(function (line, i) {
        var isEmpty = flags[i] === 1;
        return '<div class="ln-row' + (isEmpty ? ' is-empty' : '') + '" data-row="' + (i + 1) + '" aria-label="第 ' + (i + 1) + ' 行' + (isEmpty ? '，空行' : '') + '">' +
          '<code>' + esc(line) + '</code>' + (isEmpty ? '<small class="ln-empty-tag">空行</small>' : '') + '</div>';
      }).join("");
      var aria = "行号结果，共 " + m.lines + " 行，序号宽度 " + m.width + " 位，末行编号 " + m.last + "，空行 " + m.emptyLines + " 行" + (rows.length > limit ? "，仅显示前 50 行，完整结果可展开或复制" : "");
      return '<div class="ws-ln" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="ln-head"><small>NUMBERED LINES · 行号属于复制内容</small><span data-visible="' + visible.length + '">可见 ' + visible.length + ' / ' + rows.length + ' 行 ｜ 空行 ' + m.emptyLines + '</span></div>' +
        '<div class="ln-list" data-rows="' + rows.length + '">' + list + '</div>' +
        (rows.length > limit ? '<p class="ln-more">仅渲染前 ' + limit + ' 行；完整 ' + rows.length + ' 行仍在下方文本与复制结果中，不会截断。</p>' : '') +
        '<div class="ln-stats"><span><small>总行数</small><b data-lines="' + m.lines + '">' + m.lines + '</b></span>' +
          '<span><small>序号宽度</small><b data-width="' + m.width + '">' + m.width + ' 位</b></span>' +
          '<span><small>末行编号</small><b data-last="' + m.last + '">' + m.last + '</b></span></div>' +
        '<details class="ln-raw"><summary>查看完整编号文本</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="ln-note">每个物理行都编号，包括空行和末尾换行产生的最后一个空行；序号按总行数右对齐，后接 <code>. </code>。不 trim、不展开 Tab，原文行首/行尾空格保留；输出不额外添加末尾换行。复制内容包含行号，不含统计与报告。</p></div>';
    }
    function renderSubstResult(raw, warning, meta) {
      var m = meta && meta.subst ? meta.subst : { from: "", to: "", matches: 0, bodyLines: 0, changed: false };
      var aria = "字面量替换结果，匹配 " + m.matches + " 处，正文 " + m.bodyLines + " 行，" + (m.changed ? "有变化" : "无变化");
      return '<div class="ws-subst" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="subst-query"><span><small>查找</small><code data-from="' + esc(m.from).replace(/"/g, "&quot;") + '">' + esc(m.from) + '</code></span>' +
          '<b aria-hidden="true">→</b>' +
          '<span><small>替换为</small><code data-to="' + esc(m.to).replace(/"/g, "&quot;") + '">' + (m.to === "" ? "（空字符串）" : esc(m.to)) + '</code></span></div>' +
        (raw ? '<div class="subst-card"><small>REPLACED TEXT · 字面量全局替换</small><pre class="subst-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="subst-empty" role="status"><strong>替换结果为空文本</strong><span>正文或替换结果为空；可复制空内容。</span></p>') +
        '<div class="subst-stats"><span><small>匹配处数</small><b data-matches="' + m.matches + '">' + m.matches + '</b></span>' +
          '<span><small>正文行数</small><b data-lines="' + m.bodyLines + '">' + m.bodyLines + '</b></span>' +
          '<span><small>是否变化</small><b data-changed="' + (m.changed ? "1" : "0") + '">' + (m.changed ? "有变化" : "无变化") + '</b></span></div>' +
        (m.matches === 0 ? '<p class="subst-zero" role="status">没有找到匹配，正文保持不变。查找按区分大小写的完整字面量进行。</p>' : '') +
        '<p class="subst-note">查找词与替换词都按普通字符串处理：<code>.</code>、<code>*</code>、<code>[</code> 不是正则；<code>$&amp;</code>、<code>$1</code> 也不会被展开。查找词不能为空，替换词与正文可以为空；不自动 trim 首尾空格。</p></div>';
    }
    function renderWrapRows(raw, warning, meta) {
      var m = meta && meta.wrap ? meta.wrap : { original: 0, kept: 0, deleted: 0, sourceRows: [], prefix: "", suffix: "" };
      var rows = raw === "" ? [] : raw.split("\n");
      var sources = Array.isArray(m.sourceRows) ? m.sourceRows : [];
      var limit = 50, visible = rows.slice(0, limit);
      var list = visible.map(function (line, i) {
        return '<div class="wrap-row" data-row="' + (i + 1) + '" data-source="' + (sources[i] || "") + '" aria-label="来源第 ' + (sources[i] || "?") + ' 行，包裹结果">' +
          '<span class="wrap-source">来源 ' + (sources[i] || "?") + '</span><code>' + esc(line) + '</code></div>';
      }).join("");
      var aria = "逐行包裹结果，原始 " + m.original + " 行，保留 " + m.kept + " 行，删除空白 " + m.deleted + " 行";
      return '<div class="ws-wrap" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="wrap-query"><span><small>前缀</small><code data-prefix="' + esc(m.prefix).replace(/"/g, "&quot;") + '">' + (m.prefix === "" ? "（空）" : esc(m.prefix)) + '</code></span>' +
          '<span><small>后缀</small><code data-suffix="' + esc(m.suffix).replace(/"/g, "&quot;") + '">' + (m.suffix === "" ? "（空）" : esc(m.suffix)) + '</code></span></div>' +
        (rows.length ? '<div class="wrap-list" data-rows="' + rows.length + '">' + list + '</div>' :
          '<p class="wrap-empty" role="status"><strong>没有可包裹的非空行</strong><span>原文 ' + m.original + ' 行均为空行或纯空白行，已全部删除；可复制空内容。</span></p>') +
        (rows.length > limit ? '<p class="wrap-more">仅渲染前 ' + limit + ' 行；完整 ' + rows.length + ' 行仍在下方文本与复制结果中，不会截断。</p>' : '') +
        '<div class="wrap-stats"><span><small>原始行数</small><b data-original="' + m.original + '">' + m.original + '</b></span>' +
          '<span><small>保留行数</small><b data-kept="' + m.kept + '">' + m.kept + '</b></span>' +
          '<span><small>删除空白行</small><b data-deleted="' + m.deleted + '">' + m.deleted + '</b></span></div>' +
        (rows.length ? '<details class="wrap-raw"><summary>查看完整包裹文本</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' : '') +
        '<p class="wrap-note">正文每行先去掉首尾空白（含 Tab、NBSP、全角空格），纯空白行删除，再添加原样前缀与后缀；前后缀不会 trim。输出以 LF 连接且不额外添加末尾换行，复制只含包裹文本。</p></div>';
    }
    function renderUniqueLines(raw, warning, meta) {
      var m = meta && meta.unique ? meta.unique : { original: 0, kept: 0, removed: 0, groups: 0, flags: [], firstOf: [] };
      var flags = Array.isArray(m.flags) ? m.flags : [], firstOf = Array.isArray(m.firstOf) ? m.firstOf : [];
      var rows = raw.split("\n");
      var originalRows = m.original || rows.length;
      var pct = originalRows ? Math.round(m.kept / originalRows * 100) : 0;
      var limit = 50, count = Math.min(limit, originalRows);
      var list = [];
      var rawParts = rows;
      var keptIdx = 0;
      for (var i = 0; i < count; i++) {
        var kept = flags[i] === 1;
        var text = kept ? (rawParts[keptIdx++] || "") : "";
        var first = firstOf[i] || i + 1;
        var empty = kept && text === "";
        var tag = kept ? (empty ? "保留空行" : "保留") : ("删除 · 重复自原 " + first + " 行");
        list.push('<div class="uniq-row ' + (kept ? "is-kept" : "is-removed") + '" data-original="' + (i + 1) + '" data-kept="' + (kept ? "1" : "0") + '" data-first="' + first + '" aria-label="原第 ' + (i + 1) + ' 行，' + tag + '">' +
          '<span class="uniq-no">原 ' + (i + 1) + '</span><span class="uniq-state">' + tag + '</span>' +
          (kept ? '<code>' + esc(text) + '</code>' : '<span class="uniq-dropped">同键内容不再保留</span>') + '</div>');
      }
      var aria = "行去重结果，原始 " + m.original + " 行，保留 " + m.kept + " 行，删除 " + m.removed + " 行，重复组 " + m.groups + " 个";
      return '<div class="ws-uniq" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="uniq-progress"><div><strong data-pct="' + pct + '">保留率 ' + pct + '%</strong><span>重复组 ' + m.groups + ' 个 ｜ 首次原始行保留</span></div>' +
          '<div class="uniq-track" role="img" aria-label="保留率 ' + pct + '%"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="uniq-list" data-original="' + originalRows + '">' + list.join("") + '</div>' +
        (originalRows > limit ? '<p class="uniq-more">仅显示前 ' + limit + ' 个原始行；完整 ' + m.kept + ' 行保留结果在下方文本与复制内容中。</p>' : '') +
        '<div class="uniq-stats"><span><small>原始行数</small><b data-original="' + m.original + '">' + m.original + '</b></span>' +
          '<span><small>保留行数</small><b data-kept="' + m.kept + '">' + m.kept + '</b></span>' +
          '<span><small>删除重复</small><b data-removed="' + m.removed + '">' + m.removed + '</b></span>' +
          '<span><small>重复组</small><b data-groups="' + m.groups + '">' + m.groups + '</b></span></div>' +
        (m.removed === 0 ? '<p class="uniq-zero" role="status">没有发现 trim 后相同的重复行；原文已完整保留。</p>' : '') +
        '<details class="uniq-raw"><summary>查看完整保留文本</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="uniq-note">判重键是每行 <code>trim()</code> 后的文本，因此首尾空格、Tab、NBSP 与全角空格不影响相等判断；但保留的是第一次出现的原始行，不会 trim 输出。大小写敏感，空行也参与去重。</p></div>';
    }
    function renderSortLines(raw, warning, meta) {
      var m = meta && meta.sort ? meta.sort : { mode: "asc", original: 0, emptyLines: 0, sourceRows: [], changedPositions: 0 };
      var rows = raw.split("\n"), sources = Array.isArray(m.sourceRows) ? m.sourceRows : [];
      var limit = 50, visible = rows.slice(0, limit);
      var list = visible.map(function (line, i) {
        var src = sources[i] || i + 1, moved = src !== i + 1, empty = line === "";
        return '<div class="sort-row' + (moved ? ' is-moved' : '') + '" data-new="' + (i + 1) + '" data-source="' + src + '" data-moved="' + (moved ? "1" : "0") + '" aria-label="新位置第 ' + (i + 1) + ' 行，来自原第 ' + src + ' 行' + (empty ? '，空行' : '') + '">' +
          '<span class="sort-pos">新 ' + (i + 1) + '</span><span class="sort-src">原 ' + src + (moved ? " · 移动" : " · 未变") + '</span>' +
          (empty ? '<span class="sort-empty">空行</span>' : '<code>' + esc(line) + '</code>') + '</div>';
      }).join("");
      var modeName = { asc: "字典升序", desc: "字典降序", len: "长度优先" }[m.mode] || m.mode;
      var aria = "行排序结果，" + modeName + "，共 " + m.original + " 行，空行 " + m.emptyLines + "，位置变化 " + m.changedPositions + " 行";
      return '<div class="ws-sort" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="sort-head"><span class="sort-mode" data-mode="' + esc(m.mode) + '">' + esc(modeName) + '</span><small>行数 ' + m.original + ' ｜ 空行 ' + m.emptyLines + ' ｜ 位置变化 ' + m.changedPositions + '</small></div>' +
        '<div class="sort-list" data-rows="' + rows.length + '">' + list + '</div>' +
        (rows.length > limit ? '<p class="sort-more">仅显示前 ' + limit + ' 个输出行；完整 ' + rows.length + ' 行仍在下方文本与复制结果中。</p>' : '') +
        '<div class="sort-stats"><span><small>总行数</small><b data-lines="' + m.original + '">' + m.original + '</b></span>' +
          '<span><small>空行</small><b data-empty="' + m.emptyLines + '">' + m.emptyLines + '</b></span>' +
          '<span><small>位置变化</small><b data-moved="' + m.changedPositions + '">' + m.changedPositions + '</b></span>' +
          '<span><small>排序模式</small><b class="sort-mode-value" data-mode-value="' + esc(m.mode) + '">' + esc(modeName) + '</b></span></div>' +
        '<details class="sort-raw"><summary>查看完整排序文本</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="sort-note">不 trim、不去重、不删除空行；字典序使用 <code>localeCompare(..., "zh")</code>，长度按 UTF-16 码元计算，同长度再按字典序。排序规则与当前浏览器 locale 相关；复制只含排序后的文本。</p></div>';
    }
    function renderCaseText(raw, warning, meta) {
      var m = meta && meta.case ? meta.case : { mode: "", inputLines: 0, outputLines: 0, flattened: false };
      var names = { lower: "全部小写", upper: "全部大写", title: "英文标题式", sentence: "句首大写", snake: "snake_case", kebab: "kebab-case", camel: "camelCase" };
      var name = names[m.mode] || m.mode;
      var aria = "大小写与命名转换，" + name + "，输入 " + m.inputLines + " 行，输出 " + m.outputLines + " 行" + (m.flattened ? "，命名模式已压平为一行" : "，保留换行");
      return '<div class="ws-case" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="case-head"><span class="case-mode" data-mode="' + esc(m.mode) + '">' + esc(name) + '</span><span class="case-shape">' + (m.flattened ? "分隔符分词 · 多行压平为一行" : "保留原文换行与空格") + '</span></div>' +
        (raw ? '<div class="case-card"><small>CONVERTED TEXT · 复制不含模式前缀</small><pre class="case-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="case-empty" role="status"><strong>转换结果为空文本</strong><span>当前转换没有产生字符；可复制空内容，或调整模式与正文。</span></p>') +
        '<div class="case-stats"><span><small>输入行数</small><b data-input-lines="' + m.inputLines + '">' + m.inputLines + '</b></span>' +
          '<span><small>输出行数</small><b data-output-lines="' + m.outputLines + '">' + m.outputLines + '</b></span>' +
          '<span><small>结构变化</small><b data-flattened="' + (m.flattened ? "1" : "0") + '">' + (m.flattened ? "已压平" : "保留换行") + '</b></span></div>' +
        '<p class="case-note">title 只把 ASCII 字母词的首字母大写、其余小写；sentence 识别 <code>. ! ? 。 ！ ？</code> 后的 ASCII 字母。snake/kebab/camel 会把空白、下划线、连字符及小写/数字后的大写边界作为分词依据，不保留多行结构。</p></div>';
    }
    function renderWidthText(raw, warning, meta) {
      var m = meta && meta.width ? meta.width : { direction: "f2h", matched: 0, length: 0, lines: 0, changed: false };
      var name = m.direction === "h2f" ? "半角 → 全角" : "全角 → 半角";
      var aria = "全角半角转换，" + name + "，匹配 " + m.matched + " 个字符，原文 " + m.length + " 个 UTF-16 码元，" + (m.changed ? "有变化" : "无变化");
      return '<div class="ws-width" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="width-head"><span class="width-mode" data-direction="' + esc(m.direction) + '">' + esc(name) + '</span><span>' + (m.changed ? "已生成对应宽度字符" : "没有匹配字符，原文保持不变") + '</span></div>' +
        '<div class="width-card"><small>CONVERTED TEXT · 中文与换行按原样保留</small><pre class="width-text"><code>' + esc(raw) + '</code></pre></div>' +
        '<div class="width-stats"><span><small>匹配字符</small><b data-matched="' + m.matched + '">' + m.matched + '</b></span>' +
          '<span><small>原文 UTF-16 码元</small><b data-length="' + m.length + '">' + m.length + '</b></span>' +
          '<span><small>行数</small><b data-lines="' + m.lines + '">' + m.lines + '</b></span>' +
          '<span><small>是否变化</small><b data-changed="' + (m.changed ? "1" : "0") + '">' + (m.changed ? "有变化" : "无变化") + '</b></span></div>' +
        (m.matched === 0 ? '<p class="width-zero" role="status">没有可转换字符：中文汉字、。、Tab、NBSP 与换行不在本工具范围内。</p>' : '') +
        '<p class="width-note">f2h 仅处理 U+FF01–FF5E 与 U+3000 全角空格；h2f 仅处理 U+0021–007E 与普通空格。中文汉字和“。、”等区段外字符不变，“，；！？”等全角 ASCII 标点会转换；空格在 U+0020 与 U+3000 之间映射。复制只含结果文本。</p></div>';
    }
    function renderByteStats(raw, warning, meta) {
      var m = meta && meta.bytes ? meta.bytes : { chars: 0, utf8: 0, utf16: 0, cjk: 0, lines: 0, weiboOk: true, weiboOver: 0, sms: 1 };
      var pct = Math.min(100, Math.round(m.chars / 140 * 100));
      var weiboText = m.weiboOk ? ("140 字内可取 · 剩余 " + Math.max(0, 140 - m.chars) + " 码点") : ("超出 " + m.weiboOver + " 码点");
      var aria = "字符字节统计，码点 " + m.chars + "，UTF-8 " + m.utf8 + " 字节，UTF-16 " + m.utf16 + " 字节，CJK 基本汉字 " + m.cjk + "，" + m.lines + " 行；微博" + weiboText + "；短信估算 " + m.sms + " 条";
      return '<div class="ws-bytes" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="byte-hero"><span><small>Unicode 码点</small><b data-chars="' + m.chars + '">' + m.chars + '</b><em>字符数（非视觉字素）</em></span>' +
          '<span><small>UTF-8</small><b data-utf8="' + m.utf8 + '">' + m.utf8 + '</b><em>字节</em></span>' +
          '<span><small>UTF-16</small><b data-utf16="' + m.utf16 + '">' + m.utf16 + '</b><em>字节（码元 ×2）</em></span></div>' +
        '<div class="byte-facts"><span><small>CJK 基本汉字</small><b data-cjk="' + m.cjk + '">' + m.cjk + '</b></span>' +
          '<span><small>行数</small><b data-lines="' + m.lines + '">' + m.lines + '</b></span>' +
          '<span><small>短信估算</small><b data-sms="' + m.sms + '">' + m.sms + ' 条</b></span></div>' +
        '<div class="byte-weibo' + (m.weiboOk ? '' : ' is-over') + '"><div><strong data-weibo="' + (m.weiboOk ? "ok" : "over") + '">微博 140 字：' + esc(weiboText) + '</strong><b>' + m.chars + ' / 140</b></div>' +
          '<div class="byte-track" role="img" aria-label="微博 140 码点使用 ' + pct + '%' + (m.weiboOk ? '' : '，已超出') + '"><i style="width:' + pct + '%"></i></div></div>' +
        '<details class="byte-raw" open><summary>查看/复制完整统计报告</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="byte-note">码点数使用 <code>[...text]</code>，ZWJ 表情等可能含多个码点；UTF-16 字节按 <code>text.length × 2</code>。中文仅统计 U+4E00–9FA5 基本区；短信为 <code>ceil(码点数 / 70)</code> 的粗估，不代表运营商真实分段或费用。</p></div>';
    }
    function renderPunctText(raw, warning, meta) {
      var m = meta && meta.punct ? meta.punct : { matches: 0, lines: 0, changed: false };
      var aria = "重复标点压缩，匹配 " + m.matches + " 段，" + m.lines + " 行，" + (m.changed ? "有变化" : "无变化");
      return '<div class="ws-punct" role="group" aria-label="' + esc(aria) + '">' +
        (raw ? '<div class="punct-card"><small>COMPACTED PUNCTUATION · 同一标点连续段压成一个</small><pre class="punct-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="punct-empty" role="status"><strong>空文本</strong><span>没有可压缩的标点；可复制空内容。</span></p>') +
        '<div class="punct-stats"><span><small>匹配段数</small><b data-matches="' + m.matches + '">' + m.matches + '</b></span>' +
          '<span><small>行数</small><b data-lines="' + m.lines + '">' + m.lines + '</b></span>' +
          '<span><small>是否变化</small><b data-changed="' + (m.changed ? "1" : "0") + '">' + (m.changed ? "有变化" : "无变化") + '</b></span></div>' +
        (m.matches === 0 ? '<p class="punct-zero" role="status">没有发现同一标点的连续重复；不同标点交替（如 !?!?）不会合并。</p>' : '') +
        '<p class="punct-note">仅处理 <code>，。！？；：、… , . ! ? ; :</code> 的同字符连续段；不 trim、不跨行。注意 <code>……</code> 会压成单个 <code>…</code>，如需保留六点省略号请先确认后再复制。</p></div>';
    }
    function renderDenumberRows(raw, warning, meta) {
      var m = meta && meta.denumber ? meta.denumber : { original: 0, changed: 0, unchanged: 0, flags: [] };
      var flags = Array.isArray(m.flags) ? m.flags : [];
      var rows = raw.split("\n"), keptIdx = 0, limit = 50, count = Math.min(limit, m.original || rows.length);
      var list = [];
      for (var i = 0; i < count; i++) {
        var changed = flags[i] === 1;
        var text = rows[keptIdx++] || "";
        var empty = text === "";
        var tag = changed ? "已清理" : (empty ? "空行保留" : "原样保留");
        list.push('<div class="denum-row ' + (changed ? "is-changed" : "is-kept") + '" data-original="' + (i + 1) + '" data-changed="' + (changed ? "1" : "0") + '" aria-label="原第 ' + (i + 1) + ' 行，' + tag + '">' +
          '<span class="denum-no">原 ' + (i + 1) + '</span><span class="denum-state">' + tag + '</span>' +
          (empty ? '<span class="denum-empty">（空行）</span>' : '<code>' + esc(text) + '</code>') + '</div>');
      }
      var aria = "去除行首编号，原始 " + m.original + " 行，已清理 " + m.changed + " 行，原样保留 " + m.unchanged + " 行";
      return '<div class="ws-denum" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="denum-warning" role="note">数字编号后的空格可选：<code>1.5 版本</code> 也可能被清理为 <code>5 版本</code>，请核对版本号与年份。</div>' +
        '<div class="denum-list" data-original="' + (m.original || rows.length) + '">' + list.join("") + '</div>' +
        ((m.original || rows.length) > limit ? '<p class="denum-more">仅显示前 ' + limit + ' 行；完整结果在下方文本与复制内容中。</p>' : '') +
        '<div class="denum-stats"><span><small>原始行数</small><b data-original="' + m.original + '">' + m.original + '</b></span>' +
          '<span><small>已清理</small><b data-changed="' + m.changed + '">' + m.changed + '</b></span>' +
          '<span><small>原样保留</small><b data-unchanged="' + m.unchanged + '">' + m.unchanged + '</b></span></div>' +
        (m.changed === 0 ? '<p class="denum-zero" role="status">没有发现可去除的行首编号；普通行与空行保持原样。</p>' : '') +
        '<details class="denum-raw"><summary>查看完整清理文本</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="denum-note">支持 <code>1.</code>、<code>1、</code>、<code>1)</code>、<code>（1）</code>、<code>(1)</code> 与 <code>- * • ·</code> 项目符号；项目符号后需要空白。只处理行首，不删除空行、不改行中内容。</p></div>';
    }
    function renderStripMarks(raw, warning, meta) {
      var m = meta && meta.strip ? meta.strip : { inputLines: 0, outputLines: 0, inputLength: 0, outputLength: 0, changed: false };
      var aria = "去除 HTML Markdown 标记，结果 " + m.outputLines + " 行，" + m.outputLength + " 个 UTF-16 码元，" + (m.changed ? "有变化" : "仅空白规范化");
      return '<div class="ws-strip" role="group" aria-label="' + esc(aria) + '">' +
        (raw ? '<div class="strip-card"><small>PLAIN TEXT · 标记已按内置规则清理</small><pre class="strip-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="strip-empty" role="status"><strong>清理结果为空文本</strong><span>正文可能只有 script/style 等被整段删除的内容；可复制空内容。</span></p>') +
        '<div class="strip-stats"><span><small>输入行数</small><b data-input-lines="' + m.inputLines + '">' + m.inputLines + '</b></span>' +
          '<span><small>结果行数</small><b data-output-lines="' + m.outputLines + '">' + m.outputLines + '</b></span>' +
          '<span><small>结果 UTF-16 码元</small><b data-length="' + m.outputLength + '">' + m.outputLength + '</b></span></div>' +
        '<div class="strip-limits" role="note"><strong>范围提示</strong><span>只还原 nbsp、amp、lt、gt、quot 五个实体；代码围栏可能留下语言名，Markdown 表格管道与分隔行基本保留。不是完整 HTML/Markdown 解析器。</span></div>' +
        '<p class="strip-note">script/style 整段删除，其它标签替换为空格；链接保留文字、图片保留 alt；标题、强调、行内代码、列表与引用按旧规则清理；连续空格/Tab 折叠，最多保留一个空行并 trim。</p></div>';
    }
    function renderIniJson(raw, warning, meta) {
      var m = meta && meta.ini ? meta.ini : { direction: "ini2json", sections: 0, keys: 0 };
      var isJson = m.direction === "ini2json";
      var name = isJson ? "INI → JSON" : "JSON → INI";
      var aria = "配置转换方向 " + name + "，节 " + m.sections + "，键 " + m.keys;
      return '<div class="ws-ini" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="ini-head"><span class="ini-direction" data-direction="' + esc(m.direction) + '">' + esc(name) + '</span><small>按输入首字符自动识别；不以 { 开头均按 INI 解析</small></div>' +
        (raw ? '<div class="ini-card"><small>' + (isJson ? 'JSON OUTPUT · 值均为字符串' : 'INI OUTPUT · 仅展开一层对象') + '</small><pre class="ini-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="ini-empty" role="status"><strong>转换结果为空文本</strong><span>空 JSON 对象等输入不会生成配置行；可复制空内容。</span></p>') +
        '<div class="ini-stats"><span><small>节 / 对象数</small><b data-sections="' + m.sections + '">' + m.sections + '</b></span>' +
          '<span><small>键数</small><b data-keys="' + m.keys + '">' + m.keys + '</b></span>' +
          '<span><small>结果格式</small><b class="ini-format">' + (isJson ? "JSON" : "INI") + '</b></span></div>' +
        '<div class="ini-limits" role="note"><strong>解析边界</strong><span>INI 值不做数字/布尔推断，行内 # 与后续 = 保留；重复节合并、重复键后者覆盖。JSON 深层对象会变成 [object Object]，数组按字符串拼接；不是完整配置标准实现。</span></div>' +
        '<p class="ini-note">仅整行 <code>;</code>/<code>#</code> 注释会跳过；顶层键在没有 section 时直接进入 JSON 根对象。错误会指出 JSON 语法原因或无法解析的 INI 段。</p></div>';
    }
    function renderResolvedUrl(raw, warning, meta) {
      if (!meta || !meta.resolve) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.resolve;
      return '<div class="ws-resolve" role="group" aria-label="解析后 URL，协议 ' + esc(m.protocol) + '，主机 ' + esc(m.hostname || "(空)") + '">' +
        '<div class="resolve-card"><small>RESOLVED ABSOLUTE URL</small><pre><code>' + esc(m.href) + '</code></pre></div>' +
        '<dl class="resolve-facts"><div><dt>协议</dt><dd>' + esc(m.protocol) + '</dd></div><div><dt>主机</dt><dd>' + esc(m.hostname || "(空)") + '</dd></div><div class="is-wide"><dt>连接后的相对引用</dt><dd>' + esc(m.relative) + '</dd></div></dl>' +
        '<p class="resolve-note">多行相对内容会去掉换行并直接连接，不自动补 <code>/</code>；本页只解析一个引用，不是批量任务。结果仅为文本，不会自动打开。</p></div>';
    }
    function renderBaseParts(raw, warning, meta) {
      if (!meta || !meta.base) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.base;
      return '<div class="ws-base" role="group" aria-label="URL 目录基准，' + (m.hasOrigin ? '有 origin' : '无 origin') + '，文件名 ' + (m.file || '(无)') + '">' +
        '<div class="base-card"><div class="base-head"><small>RELATIVE BASE · ORIGIN + 目录</small>' + (m.hasOrigin ? '<button type="button" class="base-copy" data-base-copy aria-label="复制相对基准 URL">复制基准</button>' : '') + '</div>' +
          (m.baseUrl ? '<pre class="base-url"><code>' + esc(m.baseUrl) + '</code></pre>' : '<p class="base-na">不适用：该 scheme 没有 origin，不能生成 HTTP 风格相对基准。</p>') + '</div>' +
        '<dl class="base-facts"><div><dt>Origin</dt><dd>' + esc(m.originText) + '</dd></div><div><dt>目录</dt><dd>' + esc(m.dir || '(不适用)') + '</dd></div><div><dt>文件名 / 末段</dt><dd>' + esc(m.file || '(无)') + '</dd></div></dl>' +
        '<details class="base-original"><summary>查看原始输入</summary><code>' + esc(m.original) + '</code></details>' +
        '<p class="base-note">query 与 hash 不参与目录/文件名计算；端口保留在 Origin 中。末尾斜杠表示文件名（末段）为空。复制全部报告仍使用旧版五行文本。</p></div>';
    }
    function renderGlobHits(raw, warning, meta) {
      if (!meta || !meta.glob) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.glob, rows = m.rows || [], hits = rows.filter(function (r) { return r.hit; });
      var aria = "通配符筛选，总路径 " + m.total + "，命中 " + m.hits + "，未命中 " + m.misses;
      return '<div class="ws-glob" role="group" data-total="' + m.total + '" data-hits="' + m.hits + '" data-misses="' + m.misses + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="glob-stats"><span><small>候选路径</small><b>' + m.total + '</b></span><span><small>命中</small><b data-hits="' + m.hits + '">' + m.hits + '</b></span><span><small>未命中</small><b data-misses="' + m.misses + '">' + m.misses + '</b></span></div>' +
        (hits.length ? '<ol class="glob-hits">' + hits.map(function (r) {
          return '<li data-path-index="' + (r.index - 1) + '"><b>' + r.index + '</b><code>' + esc(r.source) + '</code></li>';
        }).join("") + '</ol>' : '<p class="glob-empty" role="status"><strong>(无匹配)</strong><span>没有路径符合当前 pattern；未命中数为 ' + m.misses + '，原始结果与复制内容都保留“(无匹配)”占位。</span></p>') +
        '<details class="glob-all"><summary>查看全部候选与命中状态</summary><ol>' + rows.map(function (r) {
          return '<li class="' + (r.hit ? 'is-hit' : 'is-miss') + '" data-path-index="' + (r.index - 1) + '"><span>' + (r.hit ? '命中' : '未命中') + '</span><code>' + esc(r.source) + '</code></li>';
        }).join("") + '</ol></details>' +
        '<p class="glob-note">旧匹配器：<code>*</code> 不跨 <code>/</code>，<code>**</code> 可跨任意字符，<code>?</code> 匹配一个非斜杠字符；其它正则字符按字面处理，<code>[ab]</code> 不是字符类。模式首尾锚定，<code>src/**/*.js</code> 不会匹配缺少中间目录的 <code>src/a.js</code>。只筛选文本，不扫描磁盘。</p></div>';
    }
    function renderExtHits(raw, warning, meta) {
      if (!meta || !meta.ext) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.ext, rows = m.rows || [], hits = rows.filter(function (r) { return r.hit; });
      var aria = "扩展名筛选，总路径 " + m.total + "，命中 " + m.hits + "，未命中 " + m.misses;
      var requested = m.exts.length ? '<ol class="ext-chips" aria-label="请求的扩展名集合">' + m.exts.map(function (e, i) {
        return '<li data-ext-index="' + i + '">.' + esc(e) + '</li>';
      }).join("") + '</ol>' : '<strong class="ext-empty-set">未解析出扩展名（空集合）</strong>';
      return '<div class="ws-ext" role="group" data-total="' + m.total + '" data-hits="' + m.hits + '" data-misses="' + m.misses + '" data-empty-set="' + (m.emptySet ? "1" : "0") + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="ext-request"><span>请求集合</span>' + requested + '</div>' +
        '<div class="ext-stats"><span><small>候选路径</small><b>' + m.total + '</b></span><span><small>命中</small><b data-hits="' + m.hits + '">' + m.hits + '</b></span><span><small>未命中</small><b data-misses="' + m.misses + '">' + m.misses + '</b></span></div>' +
        (m.emptySet ? '<p class="ext-warning" role="status"><strong>扩展名集合为空</strong><span>首行只含点、逗号或空白时会出现此状态。旧算法不会猜测默认扩展名，因此保留“命中 0 / N（）”的原始结果；请填写至少一个扩展名，例如 md,txt。</span></p>' : '') +
        (hits.length ? '<ol class="ext-hits">' + hits.map(function (r) {
          return '<li data-path-index="' + (r.index - 1) + '" data-ext="' + escAttr(r.ext) + '"><b>' + r.index + '</b><code>' + esc(r.source) + '</code><span>.' + esc(r.ext) + '</span></li>';
        }).join("") + '</ol>' : '<p class="ext-empty" role="status"><strong>(无匹配)</strong><span>没有路径的末尾扩展名属于请求集合；未命中数为 ' + m.misses + '。原始结果与复制内容都保留“(无匹配)”占位。</span></p>') +
        '<details class="ext-all"><summary>查看全部候选与末尾扩展名</summary><ol>' + rows.map(function (r) {
          return '<li class="' + (r.hit ? 'is-hit' : 'is-miss') + '" data-path-index="' + (r.index - 1) + '" data-ext="' + escAttr(r.ext) + '"><span>' + (r.hit ? '命中' : '未命中') + '</span><code>' + esc(r.source) + '</code><b>' + (r.ext ? '.' + esc(r.ext) : '无合法末尾扩展名') + '</b></li>';
        }).join("") + '</ol></details>' +
        '<p class="ext-note">只检查路径末尾的 <code>.字母或数字</code> 扩展名并转小写比较；目录名中的点不参与，<code>archive.tar.md</code> 取 <code>.md</code>，<code>a.md.bak</code> 取 <code>.bak</code>。<code>a.md/</code>、<code>a.md?x</code>、<code>a.中</code> 和 <code>a.</code> 均不匹配。命中行保留原始文本，不做路径规范化。</p></div>';
    }
    function renderTreeLines(raw, warning, meta) {
      if (!meta || !meta.tree) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.tree, rows = m.rows || [];
      var aria = "路径树，输入 " + m.count + " 行，唯一节点 " + m.nodes + "，目录 " + m.dirs + "，叶子 " + m.leaves;
      var tree = rows.length ? '<ol class="tree-lines">' + rows.map(function (r) {
        var dir = r.kind === "dir";
        return '<li class="tree-line is-' + (dir ? "dir" : "leaf") + '" data-depth="' + r.depth + '" data-kind="' + r.kind + '" style="--tree-depth:' + r.depth + '">' +
          '<span class="tree-marker" aria-hidden="true">' + (dir ? "▸" : "·") + '</span><code>' + esc(r.name) + '</code><small>' + (dir ? "目录 · " + r.children + " 项" : "叶子") + '</small></li>';
      }).join("") + '</ol>' : '<p class="tree-empty" role="status"><strong>没有可显示的路径段</strong><span>输入行只有 `/` 或重复斜杠时会得到 0 个节点；路径行数仍计入统计，原始文本保留“共 N 个路径”和末尾换行。</span></p>';
      return '<div class="ws-tree" role="group" data-count="' + m.count + '" data-nodes="' + m.nodes + '" data-dirs="' + m.dirs + '" data-leaves="' + m.leaves + '" data-max-depth="' + m.maxDepth + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="tree-stats"><span><small>路径行数</small><b>' + m.count + '</b></span><span><small>唯一节点</small><b>' + m.nodes + '</b></span><span><small>目录</small><b>' + m.dirs + '</b></span><span><small>叶子</small><b>' + m.leaves + '</b></span></div>' +
        tree +
        '<p class="tree-note">节点按名称的默认字典序排序（区分大小写），不是目录优先。目录仅因存在子节点而显示 <code>▸</code>，尾斜杠不会单独创建目录；重复路径计入“路径行数”，但不会重复生成节点。前导与重复 <code>/</code> 会被丢弃，<code>.</code> 和 <code>..</code> 作为普通名称保留。最大层级：' + (m.maxDepth >= 0 ? m.maxDepth + 1 : 0) + '。</p></div>';
    }
    function renderExtStatBars(raw, warning, meta) {
      if (!meta || !meta.extstat) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.extstat, rows = m.rows || [];
      var all = rows.map(function (r) { return { ext: r.ext, count: r.count, none: false }; });
      if (m.none > 0) all.push({ ext: "", count: m.none, none: true });
      var max = Math.max.apply(null, all.map(function (r) { return r.count; }).concat([1]));
      var aria = "扩展名统计，文件 " + m.total + "，扩展名种类 " + m.kinds + "，无扩展名 " + m.none;
      return '<div class="ws-extstat" role="group" data-total="' + m.total + '" data-kinds="' + m.kinds + '" data-none="' + m.none + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="extstat-stats"><span><small>文件行数</small><b>' + m.total + '</b></span><span><small>扩展名种类</small><b>' + m.kinds + '</b></span><span><small>无扩展名</small><b>' + m.none + '</b></span></div>' +
        '<ol class="extstat-list">' + all.map(function (r) {
          var name = r.none ? "(无扩展名)" : "." + r.ext;
          var width = Math.max(4, Math.round(r.count / max * 100));
          return '<li class="extstat-row' + (r.none ? ' is-none' : '') + '" data-ext="' + escAttr(r.ext) + '" data-count="' + r.count + '">' +
            '<code class="extstat-name">' + esc(name) + '</code><span class="extstat-track" aria-hidden="true"><i style="width:' + width + '%"></i></span><b class="extstat-count">×' + r.count + '</b></li>';
        }).join("") + '</ol>' +
        '<p class="extstat-note">“扩展名种类”只统计成功提取的末尾 ASCII 扩展名，不含无扩展名；无扩展名行始终在最后。数量按降序排列，同次数保持首次出现顺序。重复路径逐行计数，空行忽略。条形长度仅相对当前最大数量，不代表占总文件数的百分比。</p></div>';
    }
    function renderRelStrip(raw, warning, meta) {
      if (!meta || !meta.rel) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.rel, rows = m.rows || [], abnormal = rows.filter(function (r) { return r.leadingSlash; }).length;
      var aria = "公共前缀 " + m.prefix + "，比较 " + m.n + " 段，共 " + m.count + " 行，前导斜杠结果 " + abnormal + " 行";
      return '<div class="ws-rel" role="group" data-prefix="' + escAttr(m.prefix) + '" data-n="' + m.n + '" data-count="' + m.count + '" data-leading="' + abnormal + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="rel-summary"><span><small>公共前缀</small><b>' + esc(m.prefix) + '</b></span><span><small>比较段数</small><b>' + m.n + '</b></span><span><small>路径行数</small><b>' + m.count + '</b></span></div>' +
        (abnormal ? '<p class="rel-warning" role="status"><strong>' + abnormal + ' 行结果带前导斜杠</strong><span>这是旧版按固定字符数切片的结果，不自动修复；相对路径、绝对/相对混合、重复斜杠或 Windows 盘符都可能触发。请对照原路径与实际结果，不要把它当作标准 path.relative。</span></p>' : '') +
        '<ol class="rel-list">' + rows.map(function (r) {
          return '<li class="rel-row' + (r.leadingSlash ? ' is-leading' : '') + '" data-row-index="' + (r.index - 1) + '" data-rel="' + escAttr(r.rel) + '"><b>' + r.index + '</b><div><code class="rel-source">' + esc(r.source) + '</code><span class="rel-arrow" aria-hidden="true">→</span><code class="rel-result">' + esc(r.rel || "(空字符串)") + '</code></div>' + (r.leadingSlash ? '<em>前导斜杠</em>' : '') + '</li>';
        }).join("") + '</ol>' +
        '<p class="rel-note">先按目录段求公共前缀，再按 <code>prefix.length + 1</code> 对原字符串切片；无公共段时不删除任何字符。反斜杠已在计算前归一为 <code>/</code>，点段与重复斜杠不做规范化，raw 保留旧箭头文本。</p></div>';
    }
    function renderRelcalcRows(raw, warning, meta) {
      if (!meta || !meta.relcalc) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.relcalc, rows = m.rows || [];
      var baseText = m.base || "(空基准 · 0 段)";
      var aria = "相对路径计算，归一基准 " + baseText + "，目标 " + m.count + "，同路径 " + m.same;
      return '<div class="ws-relcalc" role="group" data-base="' + escAttr(m.base) + '" data-segments="' + m.baseSegments + '" data-count="' + m.count + '" data-same="' + m.same + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="relcalc-summary"><span class="relcalc-base"><small>归一基准 · ' + m.baseSegments + ' 段</small><b>' + esc(baseText) + '</b></span><span><small>目标行数</small><b>' + m.count + '</b></span><span><small>同路径</small><b>' + m.same + '</b></span></div>' +
        '<ol class="relcalc-list">' + rows.map(function (r) {
          var badge = r.same ? "同路径" : (r.up ? "回退 " + r.up + " 级" : "向下");
          return '<li class="relcalc-row' + (r.up ? ' is-up' : '') + (r.same ? ' is-same' : '') + '" data-row-index="' + (r.index - 1) + '" data-rel="' + escAttr(r.rel) + '" data-up="' + r.up + '"><b class="relcalc-no">' + r.index + '</b><div class="relcalc-body"><code class="relcalc-source">' + esc(r.source) + '</code>' + (r.normalized !== r.source ? '<small>计算用：' + esc(r.normalized || "(空)") + '</small>' : '') + '<div class="relcalc-result"><span aria-hidden="true">→</span><code>' + esc(r.rel) + '</code></div></div><em>' + badge + '</em></li>';
        }).join("") + '</ol>' +
        '<p class="relcalc-note">基准的所有段都按目录处理，不会自动弹出最后的文件名；绝对根与盘符也只是普通段。计算前会归一 <code>\\</code>、空段和 <code>.</code>，绝对路径越界 <code>..</code> 丢弃，相对路径保留；raw 左侧仍显示目标原文本。此工具不访问文件系统，也不解析符号链接。</p></div>';
    }
    function renderRenumPreview(raw, warning, meta) {
      if (!meta || !meta.renum) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.renum, rows = m.rows || [];
      var padText = m.firstPad ? String(m.firstPad) + " 位" : "未使用补零";
      var aria = "批量重命名预览，文件 " + m.count + "，首个补零宽度 " + (m.firstPad || "无") + "，仅预览不修改文件";
      return '<div class="ws-renum" role="group" data-count="' + m.count + '" data-pad="' + (m.firstPad || "") + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="renum-stats"><span><small>文件数</small><b>' + m.count + '</b></span><span><small>首个补零宽度</small><b>' + esc(padText) + '</b></span><span><small>执行方式</small><b>仅预览</b></span></div>' +
        '<ol class="renum-list">' + rows.map(function (r) {
          return '<li class="renum-row" data-row-index="' + (r.index - 1) + '" data-output="' + escAttr(r.output) + '"><b class="renum-no">' + r.index + '</b><div class="renum-body"><code class="renum-source">' + esc(r.source) + '</code><span class="renum-arrow" aria-hidden="true">→</span><code class="renum-output">' + esc(r.output) + '</code><small>主名 ' + esc(r.stem) + ' · 扩展名 ' + esc(r.ext || "(空)") + '</small></div></li>';
        }).join("") + '</ol>' +
        '<p class="renum-note">模板支持 <code>{name}</code>、<code>{ext}</code>、<code>{i}</code> 与 <code>{i:03d}</code>；补零宽度取模板中<b>第一个</b>补零占位，因此多个不同宽度的占位会共用该宽度。只有最后一个点的位置大于 0 时才拆分扩展名，<code>.env</code> 整体作为主名；未知占位保持字面。每行前的 <code>N. </code> 与末尾汇总也是旧版输出的一部分。本工具不会修改磁盘文件。</p></div>';
    }
    function renderSanitizeRows(raw, warning, meta) {
      if (!meta || !meta.sanitize) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.sanitize, rows = m.rows || [];
      var aria = "文件名清洗预览，共 " + m.total + " 行，已修改 " + m.changed + "，未变化 " + m.unchanged;
      return '<div class="ws-sanitize" role="group" data-total="' + m.total + '" data-changed="' + m.changed + '" data-unchanged="' + m.unchanged + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="sanitize-stats"><span><small>文件行数</small><b>' + m.total + '</b></span><span><small>已修改</small><b>' + m.changed + '</b></span><span><small>未变化</small><b>' + m.unchanged + '</b></span></div>' +
        '<ol class="sanitize-list">' + rows.map(function (r) {
          return '<li class="sanitize-row' + (r.changed ? ' is-changed' : ' is-clean') + '" data-row-index="' + (r.index - 1) + '" data-result="' + escAttr(r.result) + '" data-changed="' + (r.changed ? "1" : "0") + '"><b>' + r.index + '</b><div><code class="sanitize-source">' + esc(r.source) + '</code><span aria-hidden="true">→</span><code class="sanitize-result">' + esc(r.result) + '</code></div><em>' + (r.changed ? "已修改" : "未变化") + '</em></li>';
        }).join("") + '</ol>' +
        '<p class="sanitize-note">主名中的 <code>\\ / : * ? " &lt; &gt; |</code> 和控制符替换为 <code>_</code>，连续空白压缩，并去掉主名首尾点/空格；扩展名中的同类非法字符直接删除。Windows 保留名前加 <code>_</code>，纯点主名回退为 <code>untitled</code>。本工具<b>不截断超长名称</b>、不处理重名冲突，也不会修改磁盘文件。</p></div>';
    }
    function renderNatsortRows(raw, warning, meta) {
      if (!meta || !meta.natsort) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.natsort, rows = m.rows || [];
      var aria = "自然排序结果，共 " + m.total + " 行，原文唯一 " + m.uniqueExact + "，重复行 " + m.duplicateRows;
      return '<div class="ws-natsort" role="group" data-total="' + m.total + '" data-unique="' + m.uniqueExact + '" data-duplicates="' + m.duplicateRows + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="natsort-stats"><span><small>总行数</small><b>' + m.total + '</b></span><span><small>原文唯一</small><b>' + m.uniqueExact + '</b></span><span><small>重复行</small><b>' + m.duplicateRows + '</b></span></div>' +
        '<ol class="natsort-list">' + rows.map(function (r) {
          return '<li class="natsort-row' + (r.duplicate ? ' is-duplicate' : '') + '" data-position="' + r.position + '" data-source-index="' + r.sourceIndex + '"><b>' + r.position + '</b><code>' + esc(r.text) + '</code><span>原 #' + r.sourceIndex + (r.duplicate ? ' · 重复' : '') + '</span></li>';
        }).join("") + '</ol>' +
        '<p class="natsort-note">排序使用 <code>Intl.Collator("zh", {numeric:true, sensitivity:"base"})</code>：数字按数值比较，大小写不敏感但<b>不合并</b>；前导零或大小写等价项保持输入相对顺序。空行忽略，重复行全部保留；“原文唯一”按 trim 后完全相同的文本计数，不等同于排序等价类数量。原 # 指过滤空行后的非空行号。</p></div>';
    }
    function renderPrefixRows(raw, warning, meta) {
      if (!meta || !meta.prefix) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.prefix, rows = m.rows || [];
      var aria = "路径前缀替换，旧前缀 " + m.oldPrefix + "，新前缀 " + m.newPrefix + "，共 " + m.total + " 行，命中 " + m.hit + "，未命中 " + m.miss;
      return '<div class="ws-prefix" role="group" data-total="' + m.total + '" data-hit="' + m.hit + '" data-miss="' + m.miss + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="prefix-map"><span><small>旧前缀</small><code>' + esc(m.oldPrefix) + '</code></span><b aria-hidden="true">→</b><span><small>新前缀</small><code>' + esc(m.newPrefix || "(空)") + '</code></span></div>' +
        '<div class="prefix-stats"><span><small>路径行数</small><b>' + m.total + '</b></span><span><small>已替换</small><b>' + m.hit + '</b></span><span><small>未命中</small><b>' + m.miss + '</b></span></div>' +
        '<ol class="prefix-list">' + rows.map(function (r) {
          return '<li class="prefix-row ' + (r.hit ? 'is-hit' : 'is-miss') + '" data-row-index="' + (r.index - 1) + '" data-hit="' + (r.hit ? "1" : "0") + '" data-result="' + escAttr(r.result) + '"><b>' + r.index + '</b><div><code class="prefix-source">' + esc(r.source) + '</code><span aria-hidden="true">→</span><code class="prefix-result">' + esc(r.result) + '</code></div><em>' + (r.hit ? "已替换" : "未命中") + '</em></li>';
        }).join("") + '</ol>' +
        '<p class="prefix-note">只有以旧前缀<b>开头</b>的行才会替换，文中出现不匹配；匹配区分大小写，反斜杠不归一。非空路径行不会自动 trim，行首或行尾空格会参与匹配并保留；新前缀可以为空。多个 <code>=&gt;</code> 按第一个分隔，剩余箭头属于新前缀。本工具不移动文件。</p></div>';
    }
    function renderPathCheck(raw, warning, meta) {
      if (!meta || !meta.pathcheck) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.pathcheck, rows = m.rows || [];
      var aria = "路径检查，输入 " + m.total + " 行，已检查 " + m.checked + "，问题 " + m.issueRows + "，通过 " + m.cleanRows + "，未检查 " + m.omitted;
      return '<div class="ws-pathcheck" role="group" data-total="' + m.total + '" data-checked="' + m.checked + '" data-issues="' + m.issueRows + '" data-clean="' + m.cleanRows + '" data-omitted="' + m.omitted + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="pathcheck-stats"><span><small>输入行数</small><b>' + m.total + '</b></span><span><small>已检查</small><b>' + m.checked + '</b></span><span><small>问题行</small><b>' + m.issueRows + '</b></span><span><small>通过</small><b>' + m.cleanRows + '</b></span></div>' +
        (m.omitted ? '<p class="pathcheck-truncated" role="status"><strong>另有 ' + m.omitted + ' 行未检查</strong><span>旧实现只处理前 100 行，raw 也只包含这 100 行；请分批检查剩余路径。未检查行不计入“通过”。</span></p>' : '') +
        '<ol class="pathcheck-list">' + rows.map(function (r) {
          return '<li class="pathcheck-row ' + (r.clean ? 'is-clean' : 'is-issue') + '" data-row-index="' + (r.index - 1) + '" data-clean="' + (r.clean ? "1" : "0") + '"><b>' + r.index + '</b><div><code class="pathcheck-path">' + esc(r.path) + '</code>' + (r.clean ? '<span class="pathcheck-ok">✓ 未触发规则</span>' : '<ul>' + r.issues.map(function (issue) { return '<li>' + esc(issue) + '</li>'; }).join("") + '</ul>') + '</div><em>' + (r.clean ? "通过" : "✗ " + r.issues.length + " 项") + '</em></li>';
        }).join("") + '</ol>' +
        '<p class="pathcheck-note">这是文本启发式检查，不验证文件是否存在、权限或真实跨平台可用性。<code>C:/</code> 的冒号会触发旧“Windows 非法字符”规则；末尾 <code>..</code> 不一定触发点段提示；长度阈值为 <code>&gt;260</code>。检查不会修改路径，最多处理前 100 行。</p></div>';
    }
    function renderDirList(raw, warning, meta) {
      if (!meta || !meta.dirs) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.dirs, rows = m.rows || [];
      var aria = "目录提取，" + m.count + " 个目录，来自 " + m.total + " 条路径";
      return '<div class="ws-dirs" role="group" data-count="' + m.count + '" data-total="' + m.total + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="dirs-stats"><span><small>目录数</small><b>' + m.count + '</b></span><span><small>路径数</small><b>' + m.total + '</b></span></div>' +
        '<ol class="dirs-list">' + rows.map(function (r) {
          return '<li data-dir-index="' + (r.index - 1) + '" data-sources="' + r.sources + '"><b>' + r.index + '</b><code>' + esc(r.dir) + '</code><em>' + r.sources + ' 条来源</em></li>';
        }).join("") + '</ol>' +
        '<p class="dirs-note">目录按首次出现顺序排列，不排序；反斜杠先归一为 <code>/</code>。无斜杠路径归入 <code>(当前目录)</code>；<code>/a</code> 的目录是 <code>/</code>，<code>/a/</code> 的目录是 <code>/a</code>。同一目录的多条路径与重复路径只占一个目录项，来源数仍逐行累计。</p></div>';
    }
    function renderExtSwapRows(raw, warning, meta) {
      if (!meta || !meta.extswap) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.extswap, rows = m.rows || [];
      var aria = "扩展名替换为 " + (m.ext || "空") + "，输入 " + m.total + " 行，已处理 " + m.processed + "，未处理 " + m.omitted;
      return '<div class="ws-extswap" role="group" data-ext="' + escAttr(m.ext) + '" data-total="' + m.total + '" data-processed="' + m.processed + '" data-omitted="' + m.omitted + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="extswap-stats"><span><small>新扩展名</small><b>' + esc(m.ext || "(空 · 去掉)") + '</b></span><span><small>输入 / 已处理</small><b>' + m.total + ' / ' + m.processed + '</b></span><span><small>未处理</small><b>' + m.omitted + '</b></span></div>' +
        (m.omitted ? '<p class="extswap-truncated" role="status"><strong>另有 ' + m.omitted + ' 行未处理</strong><span>旧实现最多生成前 200 行结果，但 raw 汇总仍写全部 ' + m.total + ' 条；请分批处理，避免把汇总数误认为已输出条数。</span></p>' : '') +
        '<ol class="extswap-list">' + rows.map(function (r) {
          return '<li data-row-index="' + (r.index - 1) + '" data-result="' + escAttr(r.result) + '"><b>' + r.index + '</b><div><code class="extswap-source">' + esc(r.source) + '</code><span aria-hidden="true">→</span><code class="extswap-result">' + esc(r.result) + '</code></div></li>';
        }).join("") + '</ol>' +
        '<p class="extswap-note">只替换最后一段中不含斜杠的扩展名；新扩展名自动补点但保留大小写，留空表示删除普通扩展名。<code>.env</code> 因主名回退会变成 <code>.env.md</code>，<code>name.</code> 会变成 <code>name..md</code>，目录中的点不受影响。仅预览，不修改文件；最多处理前 200 行。</p></div>';
    }
    function renderDepthFacts(raw, warning, meta) {
      if (!meta || !meta.depth) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.depth;
      var aria = "路径深度，目录深度 " + m.depth + "，总段数 " + m.segments + "，" + (m.absolute ? "绝对路径" : "相对路径");
      return '<div class="ws-depth" role="group" data-depth="' + m.depth + '" data-segments="' + m.segments + '" data-absolute="' + (m.absolute ? "1" : "0") + '" data-deep="' + (m.deep ? "1" : "0") + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="depth-hero"><small>目录深度</small><strong>' + m.depth + '</strong><span>' + (m.absolute ? "绝对路径" : "相对路径") + ' · ' + (m.directory ? "尾斜杠按目录" : "按文件路径") + '</span></div>' +
        '<dl class="depth-facts"><div><dt>总段数</dt><dd>' + m.segments + '</dd></div><div><dt>文件名</dt><dd>' + esc(m.file) + '</dd></div><div class="depth-dir"><dt>目录部分</dt><dd>' + esc(m.dirPart || "(空)") + '</dd></div></dl>' +
        (m.deep ? '<p class="depth-warning" role="status">⚠ 层级较深（&gt;8），注意 Windows 260 字符上限。该提醒只看目录段数，并未实测路径长度或系统限制。</p>' : '') +
        '<p class="depth-note">深度按目录段数计算，空段和 <code>.</code> 忽略，<code>..</code>、<code>~</code> 与盘符段保留；不折叠 <code>..</code>、不展开 <code>~</code>。Windows 绝对路径的目录部分按旧规则显示前导 <code>/C:/</code>，不是标准 realpath。</p></div>';
    }
    function renderCsvPathRows(raw, warning, meta) {
      if (!meta || !meta.tocsv) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.tocsv, rows = m.rows || [];
      var aria = "路径 CSV，共 " + m.total + " 条，五列 path dir name stem ext";
      function val(v) { return v ? esc(v) : '<span class="csv-empty">(空)</span>'; }
      return '<div class="ws-csvpaths" role="group" data-total="' + m.total + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="csvpaths-head"><span><small>记录数</small><b>' + m.total + '</b></span><code>path,dir,name,stem,ext</code></div>' +
        '<ol class="csvpaths-list">' + rows.map(function (r) {
          return '<li data-row-index="' + (r.index - 1) + '"><b class="csvpaths-no">' + r.index + '</b><div class="csvpaths-body"><dl><div class="csvpaths-path"><dt>path · 原文</dt><dd>' + val(r.path) + '</dd></div><div><dt>dir</dt><dd>' + val(r.dir) + '</dd></div><div><dt>name</dt><dd>' + val(r.name) + '</dd></div><div><dt>stem</dt><dd>' + val(r.stem) + '</dd></div><div><dt>ext · 不含点</dt><dd>' + val(r.ext) + '</dd></div></dl></div></li>';
        }).join("") + '</ol>' +
        '<p class="csvpaths-note"><code>path</code> 保留输入原文（包括反斜杠），其余四列先把 <code>\\</code> 归一为 <code>/</code>；<code>ext</code> 不含点。CSV 字段含逗号或双引号时按标准方式加引号并把双引号 doubling；本页不添加 BOM，也不处理 Excel 公式风险。</p></div>';
    }
    function renderJsonTableSummary(raw, meta) {
      if (!meta || !Array.isArray(meta.headers) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats, renamed = meta.renamed || [];
      var stats = '<dl class="ws-jsonfrom-stats">' +
        '<div><dt>记录</dt><dd>' + Number(meta.dataRows || 0) + '</dd></div>' +
        '<div><dt>字段</dt><dd>' + Number(meta.columns || 0) + '</dd></div>' +
        '<div><dt>数字 / 布尔</dt><dd>' + Number(st.numbers || 0) + ' / ' + Number(st.booleans || 0) + '</dd></div>' +
        '<div><dt>null / 长数字</dt><dd>' + Number(st.nulls || 0) + ' / ' + Number(st.largeNumbers || 0) + '</dd></div></dl>';
      var shown = meta.headers.slice(0, 100);
      var fields = '<div class="ws-jsonfrom-fields" aria-label="JSON 字段列表">' + shown.map(function (h, i) {
        return '<code data-json-field="' + i + '"></code>';
      }).join("") + '</div>';
      var more = meta.headers.length > shown.length ? '<p class="ws-jsonfrom-limit">摘要仅显示前 100 个字段；另有 ' + (meta.headers.length - shown.length) + ' 个字段，JSON 保留全部。</p>' : '';
      var renames = renamed.length ? '<ul class="ws-jsonfrom-renames">' + renamed.slice(0, 20).map(function (r, ri) {
        return '<li data-json-rename="' + ri + '"></li>';
      }).join("") + '</ul>' : '<p class="ws-jsonfrom-note">没有重复表头被改名。</p>';
      return '<div class="ws-jsonfrom" data-rows="' + Number(meta.dataRows || 0) + '" data-columns="' + Number(meta.columns || 0) + '" data-renamed="' + renamed.length + '">' +
        stats + '<h3>字段</h3>' + fields + more + '<h3>重复表头处理</h3>' + renames +
        '<pre class="result-code"><code data-json-raw="1"></code></pre>' +
        '<p class="ws-jsonfrom-note">未加引号的空值/缺失尾格为 null；带引号的标量始终是字符串；超出安全范围的整数与非有限数字保留原文。字段名不会展开为嵌套对象。</p></div>';
    }
    function renderJsonTreeShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-jsontree" data-nodes="' + Number(st.nodes || 0) + '" data-duplicates="' + Number(st.duplicateKeys || 0) + '" data-unsafe="' + Number(st.unsafeNumbers || 0) + '" data-shown="0" data-matches="0">' +
        '<div class="ws-jsontree-head"><div><h3>JSON 结构树</h3><p>源码成员顺序 · 数字保留原文 · 重复成员不覆盖</p></div><div class="ws-jsontree-tags"><span class="ws-jsontree-mode">源码顺序 · 数字原文</span><span class="ws-jsontree-root">根：' + esc(st.rootType || "") + '</span></div></div>' +
        '<dl class="ws-jsontree-stats">' +
          '<div><dt>节点</dt><b data-tree-stat="nodes">' + Number(st.nodes || 0) + '</b></div>' +
          '<div><dt>对象 / 数组</dt><b>' + Number(st.objects || 0) + ' / ' + Number(st.arrays || 0) + '</b></div>' +
          '<div><dt>最大深度</dt><b>' + Number(st.maxDepth || 0) + '</b></div>' +
          '<div><dt>重复成员</dt><b data-tree-stat="duplicates">' + Number(st.duplicateKeys || 0) + '</b></div>' +
        '</dl>' +
        (Number(st.unsafeNumbers || 0) ? '<p class="ws-jsontree-warning" role="status"><strong>' + Number(st.unsafeNumbers || 0) + ' 个数字有 Number 视图精度/有限性风险</strong><span>其中 ' + Number(st.overflowNumbers || 0) + ' 个转为 Number 后非有限；树中仍显示原始数字，未做精度转换。</span></p>' : '') +
        '<div class="ws-jsontree-toolbar"><label class="ws-jsontree-search"><span>筛选节点</span><input type="search" data-json-tree-search placeholder="键、值或 $[&quot;路径&quot;]" autocomplete="off"></label>' +
          '<div class="ws-jsontree-actions"><button type="button" class="ghost" data-json-tree-expand>全部展开</button><button type="button" class="ghost" data-json-tree-collapse>全部收起</button></div></div>' +
        '<p class="ws-jsontree-summary" data-json-tree-summary aria-live="polite"></p>' +
        '<div class="ws-jsontree-rows" role="list" aria-label="JSON 结构节点"></div>' +
        '<p class="ws-jsontree-empty" data-json-tree-empty hidden><strong>没有匹配节点</strong><span>可清空筛选查看完整结构；完整 JSON 树和复制内容仍保留。</span></p>' +
        '<button type="button" class="ghost ws-jsontree-more" data-json-tree-more hidden>再显示 300 行</button>' +
        '<details class="ws-jsontree-raw"><summary>查看完整树形文本（与复制结果一致）</summary><pre class="result-code"><code data-json-tree-raw="1"></code></pre></details>' +
        '<p class="ws-jsontree-note">路径形如 <code>$["a.b"][0]</code>；重复成员共享同一路径，以“重复 #N”区分出现次序。每次最多渲染 300 行，展开、筛选和“显示更多”都不会改变完整复制内容。</p></div>';
    }
    function mountJsonTree(raw, meta) {
      var box = card.querySelector(".ws-jsontree");
      if (!box) return;
      var rows = meta.rows, byId = rows, PAGE = 300;
      var state = { query: "", collapsed: new Set(), limit: PAGE };
      var list = box.querySelector(".ws-jsontree-rows");
      var search = box.querySelector("[data-json-tree-search]");
      var summary = box.querySelector("[data-json-tree-summary]");
      var empty = box.querySelector("[data-json-tree-empty]");
      var more = box.querySelector("[data-json-tree-more]");
      var expand = box.querySelector("[data-json-tree-expand]");
      var collapse = box.querySelector("[data-json-tree-collapse]");
      function visibleRows() {
        var q = state.query.trim().toLowerCase();
        if (q) {
          var matched = new Set(), included = new Set();
          rows.forEach(function (r) {
            var hay = (r.label + "\n" + r.valueText + "\n" + r.path).toLowerCase();
            if (hay.indexOf(q) < 0) return;
            matched.add(r.id);
            var cur = r;
            while (cur) {
              included.add(cur.id);
              cur = cur.parent === null || cur.parent === undefined ? null : byId[cur.parent];
            }
          });
          return { rows: rows.filter(function (r) { return included.has(r.id); }), matches: matched.size, query: true };
        }
        var visible = [], hideDepth = -1;
        rows.forEach(function (r) {
          if (hideDepth >= 0 && r.depth > hideDepth) return;
          hideDepth = -1;
          visible.push(r);
          if (r.childCount > 0 && state.collapsed.has(r.id)) hideDepth = r.depth;
        });
        return { rows: visible, matches: 0, query: false };
      }
      function copyText(text, okMessage) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = okMessage; })
            .catch(function () { if (msg) msg.textContent = "复制失败"; });
        } else if (msg) msg.textContent = "复制不可用";
      }
      function makeRow(r, expanded) {
        var el = document.createElement("div");
        el.className = "ws-jsontree-row is-" + r.kind + (r.duplicate ? " is-duplicate" : "") + (r.numberUnsafe ? " is-number-warning" : "");
        el.setAttribute("role", "listitem");
        el.dataset.nodeId = String(r.id);
        el.dataset.depth = String(r.depth);
        el.dataset.kind = r.kind;
        el.style.setProperty("--json-tree-depth", String(r.depth));
        var toggle;
        if (r.childCount > 0) {
          toggle = document.createElement("button");
          toggle.type = "button";
          toggle.className = "ws-jsontree-toggle";
          toggle.dataset.nodeToggle = String(r.id);
          toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
          toggle.setAttribute("aria-label", (expanded ? "收起 " : "展开 ") + r.path);
          toggle.textContent = expanded ? "▾" : "▸";
        } else {
          toggle = document.createElement("span");
          toggle.className = "ws-jsontree-branch";
          toggle.setAttribute("aria-hidden", "true");
          toggle.textContent = "·";
        }
        var label = document.createElement("code");
        label.className = "ws-jsontree-key";
        label.textContent = r.label;
        var type = document.createElement("span");
        type.className = "ws-jsontree-type";
        type.textContent = r.kind === "object" ? "object · " + r.childCount : r.kind === "array" ? "array · " + r.childCount : r.kind;
        var value = document.createElement("code");
        value.className = "ws-jsontree-value";
        value.textContent = r.valueText || "";
        var badges = document.createElement("span");
        badges.className = "ws-jsontree-badges";
        if (r.duplicate) {
          var dup = document.createElement("em");
          dup.className = "is-duplicate";
          dup.textContent = "重复 #" + r.memberIndex;
          badges.appendChild(dup);
        }
        if (r.numberUnsafe) {
          var num = document.createElement("em");
          num.className = "is-number-warning";
          num.textContent = r.numberFinite ? "超安全整数" : "Number 非有限";
          badges.appendChild(num);
        }
        var copy = document.createElement("button");
        copy.type = "button";
        copy.className = "ws-jsontree-copy";
        copy.dataset.nodeCopy = String(r.id);
        copy.setAttribute("aria-label", "复制当前节点路径");
        copy.textContent = "复制路径";
        el.appendChild(toggle); el.appendChild(label); el.appendChild(type); el.appendChild(value); el.appendChild(badges); el.appendChild(copy);
        return el;
      }
      function render(focusToggleId) {
        var view = visibleRows(), shown = view.rows.slice(0, state.limit);
        list.textContent = "";
        var fragment = document.createDocumentFragment();
        shown.forEach(function (r) {
          var expanded = view.query || !state.collapsed.has(r.id);
          fragment.appendChild(makeRow(r, expanded));
        });
        list.appendChild(fragment);
        box.dataset.shown = String(shown.length);
        box.dataset.matches = String(view.matches);
        box.dataset.query = state.query;
        empty.hidden = view.rows.length !== 0;
        more.hidden = view.rows.length <= shown.length;
        more.textContent = "再显示 300 行（剩余 " + (view.rows.length - shown.length) + "）";
        summary.textContent = view.query
          ? "匹配 " + view.matches + " 个节点；显示匹配及其祖先共 " + view.rows.length + " 个，当前渲染 " + shown.length + " 个。"
          : "当前可见 " + view.rows.length + " / " + rows.length + " 个节点；当前渲染 " + shown.length + " 个。";
        if (focusToggleId != null) {
          var next = list.querySelector('[data-node-toggle="' + focusToggleId + '"]');
          if (next) next.focus();
        }
      }
      search.addEventListener("input", function () { state.query = search.value; state.limit = PAGE; render(); });
      expand.addEventListener("click", function () {
        state.query = ""; search.value = ""; state.collapsed.clear(); state.limit = PAGE; render();
      });
      collapse.addEventListener("click", function () {
        state.query = ""; search.value = ""; state.collapsed = new Set(rows.filter(function (r) { return r.childCount > 0; }).map(function (r) { return r.id; })); state.limit = PAGE; render();
      });
      more.addEventListener("click", function () { state.limit += PAGE; render(); });
      list.addEventListener("click", function (event) {
        var t = event.target, toggleButton = t && t.closest ? t.closest("[data-node-toggle]") : null;
        var copyButton = t && t.closest ? t.closest("[data-node-copy]") : null;
        if (toggleButton && list.contains(toggleButton)) {
          var id = Number(toggleButton.dataset.nodeToggle);
          if (state.query.trim()) { state.query = ""; search.value = ""; state.collapsed.add(id); }
          else if (state.collapsed.has(id)) state.collapsed.delete(id); else state.collapsed.add(id);
          render(id);
          return;
        }
        if (copyButton && list.contains(copyButton)) {
          var node = rows[Number(copyButton.dataset.nodeCopy)];
          if (node) copyText(node.path, "已复制路径");
        }
      });
      render();
    }
    function renderJsonFlatShell(raw, meta) {
      if (!meta || !Array.isArray(meta.leaves) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-jsonflat" data-leaves="' + Number(st.leaves || 0) + '" data-nodes="' + Number(st.nodes || 0) + '" data-path-chars="' + Number(st.pathChars || 0) + '" data-duplicates="' + Number(st.duplicateKeys || 0) + '" data-unsafe="' + Number(st.unsafeNumbers || 0) + '" data-shown="0" data-matches="0">' +
        '<div class="ws-jsonflat-head"><div><h3>JSON 扁平结果</h3><p>路径直达叶子 · 空容器保留 · 数字显示原文</p></div><span class="ws-jsonflat-mode">路径表 · 数字原文</span></div>' +
        '<dl class="ws-jsonflat-stats">' +
          '<div><dt>叶子</dt><b data-flat-stat="leaves">' + Number(st.leaves || 0) + '</b></div>' +
          '<div><dt>源节点</dt><b>' + Number(st.nodes || 0) + '</b></div>' +
          '<div><dt>路径字符</dt><b>' + Number(st.pathChars || 0) + '</b></div>' +
          '<div><dt>重复成员</dt><b>' + Number(st.duplicateKeys || 0) + '</b></div>' +
        '</dl>' +
        (Number(st.unsafeNumbers || 0) ? '<p class="ws-jsonflat-warning" role="status"><strong>' + Number(st.unsafeNumbers || 0) + ' 个数字有 Number 视图风险</strong><span>其中 ' + Number(st.overflowNumbers || 0) + ' 个转为 Number 后非有限；结果仍保留原始数字，不做精度转换。</span></p>' : '') +
        '<label class="ws-jsonflat-search"><span>筛选路径或值</span><input type="search" data-flat-search placeholder="例如 a.b、[0]、9007199254740993" autocomplete="off"></label>' +
        '<p class="ws-jsonflat-summary" data-flat-summary aria-live="polite"></p>' +
        '<div class="ws-jsonflat-rows" role="list" aria-label="扁平化路径与值"></div>' +
        '<p class="ws-jsonflat-empty" data-flat-empty hidden><strong>没有匹配的叶子</strong><span>可清空筛选；完整 JSON 与复制内容不受影响。</span></p>' +
        '<button type="button" class="ghost ws-jsonflat-more" data-flat-more hidden>再显示 300 行</button>' +
        '<details class="ws-jsonflat-raw"><summary>查看完整扁平 JSON（与复制结果一致）</summary><pre class="result-code"><code data-flat-raw="1"></code></pre></details>' +
        '<p class="ws-jsonflat-note">标识符键使用 <code>.key</code>，特殊键使用 <code>["key"]</code>，数组使用 <code>[i]</code>；字面 <code>a.b</code> 键与嵌套 <code>a.b</code> 路径可共存。重复成员若生成相同路径会明确报错，不静默覆盖。</p></div>';
    }
    function mountJsonFlat(raw, meta) {
      var box = card.querySelector(".ws-jsonflat");
      if (!box) return;
      var leaves = meta.leaves, PAGE = 300, query = "", limit = PAGE;
      var list = box.querySelector(".ws-jsonflat-rows"), search = box.querySelector("[data-flat-search]");
      var summary = box.querySelector("[data-flat-summary]"), empty = box.querySelector("[data-flat-empty]");
      var more = box.querySelector("[data-flat-more]");
      function copyText(text, ok) {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; });
        else if (msg) msg.textContent = "复制不可用";
      }
      function makeRow(leaf) {
        var row = document.createElement("div");
        row.className = "ws-jsonflat-row is-" + leaf.kind + (leaf.duplicate ? " is-duplicate" : "") + (leaf.numberUnsafe ? " is-number-warning" : "");
        row.setAttribute("role", "listitem"); row.dataset.sourceNode = String(leaf.sourceNode);
        var path = document.createElement("code"); path.className = "ws-jsonflat-path"; path.textContent = leaf.path;
        var kind = document.createElement("span"); kind.className = "ws-jsonflat-kind"; kind.textContent = leaf.kind;
        var value = document.createElement("code"); value.className = "ws-jsonflat-value"; value.textContent = leaf.valueText;
        var badges = document.createElement("span"); badges.className = "ws-jsonflat-badges";
        if (leaf.duplicate) { var dup = document.createElement("em"); dup.textContent = "重复 #" + leaf.memberIndex; badges.appendChild(dup); }
        if (leaf.numberUnsafe) { var num = document.createElement("em"); num.textContent = leaf.numberFinite ? "超安全整数" : "Number 非有限"; badges.appendChild(num); }
        var copy = document.createElement("button"); copy.type = "button"; copy.className = "ws-jsonflat-copy"; copy.dataset.flatCopy = String(leaf.sourceNode); copy.setAttribute("aria-label", "复制当前叶子路径"); copy.textContent = "复制路径";
        row.appendChild(path); row.appendChild(kind); row.appendChild(value); row.appendChild(badges); row.appendChild(copy);
        return row;
      }
      function render() {
        var q = query.trim().toLowerCase();
        var matched = leaves.filter(function (leaf) { return !q || (leaf.path + "\n" + leaf.valueText).toLowerCase().indexOf(q) >= 0; });
        var shown = matched.slice(0, limit);
        list.textContent = "";
        var frag = document.createDocumentFragment(); shown.forEach(function (leaf) { frag.appendChild(makeRow(leaf)); }); list.appendChild(frag);
        box.dataset.shown = String(shown.length); box.dataset.matches = q ? String(matched.length) : "0";
        empty.hidden = matched.length !== 0; more.hidden = matched.length <= shown.length;
        more.textContent = "再显示 300 行（剩余 " + (matched.length - shown.length) + "）";
        summary.textContent = q ? "匹配 " + matched.length + " 个叶子；当前显示 " + shown.length + " 个。" : "共 " + leaves.length + " 个叶子；当前显示 " + shown.length + " 个。";
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      list.addEventListener("click", function (event) {
        var button = event.target && event.target.closest ? event.target.closest("[data-flat-copy]") : null;
        if (!button || !list.contains(button)) return;
        var leaf = leaves.find(function (x) { return String(x.sourceNode) === button.dataset.flatCopy; });
        if (leaf) copyText(leaf.path, "已复制路径");
      });
      render();
    }
    function renderJsonUnflatShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnunflat" data-members="' + Number(st.inputMembers || 0) + '" data-segments="' + Number(st.pathSegments || 0) + '" data-arrays="' + Number(st.arrayCount || 0) + '" data-unsafe="' + Number(st.unsafeNumbers || 0) + '" data-output-chars="' + Number(st.outputChars || 0) + '" data-shown="0" data-matches="0">' +
        '<div class="ws-xnunflat-head"><div><h3>JSON 还原结构</h3><p>源成员 → 目标路径 · 数组连续检查 · 数字保留原文</p></div><span class="ws-xnunflat-mode">路径映射 · 安全冲突检查</span></div>' +
        '<dl class="ws-xnunflat-stats"><div><dt>源成员</dt><b>' + Number(st.inputMembers || 0) + '</b></div><div><dt>路径段</dt><b>' + Number(st.pathSegments || 0) + '</b></div><div><dt>数组</dt><b>' + Number(st.arrayCount || 0) + '</b></div><div><dt>输出字符</dt><b>' + Number(st.outputChars || 0) + '</b></div></dl>' +
        (Number(st.unsafeNumbers || 0) ? '<p class="ws-xnunflat-warning" role="status"><strong>' + Number(st.unsafeNumbers || 0) + ' 个数字有 Number 视图风险</strong><span>其中 ' + Number(st.overflowNumbers || 0) + ' 个转为 Number 后非有限；完整 JSON 保留原始数字词法。</span></p>' : '') +
        '<label class="ws-xnunflat-search"><span>筛选源键或目标路径</span><input type="search" data-unflat-search placeholder="例如 a.b、[0]、a[&quot;特殊键&quot;]" autocomplete="off"></label>' +
        '<p class="ws-xnunflat-summary" data-unflat-summary aria-live="polite"></p><div class="ws-xnunflat-rows" role="list" aria-label="源成员到目标路径的映射"></div>' +
        '<p class="ws-xnunflat-empty" data-unflat-empty hidden><strong>没有匹配的成员</strong><span>可清空筛选；完整 JSON 与复制内容不受影响。</span></p>' +
        '<button type="button" class="ghost ws-xnunflat-more" data-unflat-more hidden>再显示 300 行</button>' +
        '<details class="ws-xnunflat-raw"><summary>查看完整还原 JSON（与复制结果一致）</summary><pre class="result-code"><code data-unflat-raw="1"></code></pre></details>' +
        '<p class="ws-xnunflat-note">点号用于普通对象键，<code>[0]</code> 表示数组，含点号或方括号的字面键使用 <code>["key"]</code>；字面 <code>$</code> 首段规范为 <code>["$"]</code>。路径重叠、同路径多值和数组缺口会明确报错，不静默覆盖。</p></div>';
    }
    function mountJsonUnflat(raw, meta) {
      var box = card.querySelector(".ws-xnunflat"); if (!box) return;
      var rows = meta.rows, PAGE = 300, query = "", limit = PAGE, list = box.querySelector(".ws-xnunflat-rows"), search = box.querySelector("[data-unflat-search]"), summary = box.querySelector("[data-unflat-summary]"), empty = box.querySelector("[data-unflat-empty]"), more = box.querySelector("[data-unflat-more]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function makeRow(row, index) {
        var el = document.createElement("div"); el.className = "ws-xnunflat-row"; el.setAttribute("role", "listitem"); el.dataset.memberIndex = String(index);
        var source = document.createElement("code"); source.className = "ws-xnunflat-source"; source.textContent = row.sourceKey;
        var arrow = document.createElement("span"); arrow.className = "ws-xnunflat-arrow"; arrow.textContent = "→"; arrow.setAttribute("aria-hidden", "true");
        var target = document.createElement("span"); target.className = "ws-xnunflat-target";
        row.segments.forEach(function (seg, si) { var chip = document.createElement("code"); chip.className = "ws-xnunflat-seg is-" + seg.kind; chip.textContent = seg.kind === "index" ? "[" + seg.name + "]" : (si ? "." : "") + seg.name; target.appendChild(chip); });
        var kind = document.createElement("span"); kind.className = "ws-xnunflat-kind"; kind.textContent = row.valueKind;
        var copy = document.createElement("button"); copy.type = "button"; copy.className = "ws-xnunflat-copy"; copy.dataset.unflatCopy = String(index); copy.setAttribute("aria-label", "复制第 " + (index + 1) + " 个成员的规范化路径"); copy.textContent = "复制路径";
        el.appendChild(source); el.appendChild(arrow); el.appendChild(target); el.appendChild(kind); el.appendChild(copy); return el;
      }
      function render() {
        var q = query.trim().toLowerCase(), matched = rows.map(function (row, index) { return { row: row, index: index }; }).filter(function (entry) { if (!q) return true; var row = entry.row; return (row.sourceKey + "\n" + row.normalizedPath + "\n" + row.valueKind + "\n" + row.segments.map(function (s) { return s.name; }).join("\n")).toLowerCase().indexOf(q) >= 0; });
        var shown = matched.slice(0, limit); list.textContent = ""; var frag = document.createDocumentFragment(); shown.forEach(function (entry) { frag.appendChild(makeRow(entry.row, entry.index)); }); list.appendChild(frag);
        box.dataset.shown = String(shown.length); box.dataset.matches = q ? String(matched.length) : "0"; empty.hidden = matched.length !== 0; more.hidden = matched.length <= shown.length; more.textContent = "再显示 300 行（剩余 " + (matched.length - shown.length) + "）";
        summary.textContent = q ? "匹配 " + matched.length + " 个源成员；当前显示 " + shown.length + " 个。" : "共 " + rows.length + " 个源成员；当前显示 " + shown.length + " 个。";
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); }); more.addEventListener("click", function () { limit += PAGE; render(); });
      list.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-unflat-copy]") : null; if (!button || !list.contains(button)) return; var row = rows[Number(button.dataset.unflatCopy)]; if (row) copyText(row.normalizedPath, "已复制路径"); }); render();
    }
    function renderJsonSchemaShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnschema" data-fields="' + Number(st.fields || 0) + '" data-required="' + Number(st.requiredFields || 0) + '" data-optional="' + Number(st.optionalFields || 0) + '" data-conflicts="' + Number(st.typeConflictLocations || 0) + '" data-nullable="' + Number(st.nullableLocations || 0) + '" data-shown="0" data-matches="0">' +
        '<div class="ws-xnschema-head"><div><h3>字段覆盖与类型合并</h3><p>数组合并全部元素 · required 按对象实例计算 · 样例未覆盖不代表禁止额外字段</p></div><span class="ws-xnschema-mode">Draft 2020-12 · 单文档推断</span></div>' +
        '<dl class="ws-xnschema-stats"><div><dt>字段</dt><b>' + Number(st.fields || 0) + '</b></div><div><dt>required / optional</dt><b>' + Number(st.requiredFields || 0) + ' / ' + Number(st.optionalFields || 0) + '</b></div><div><dt>类型冲突位置</dt><b>' + Number(st.typeConflictLocations || 0) + '</b></div><div><dt>可空位置</dt><b>' + Number(st.nullableLocations || 0) + '</b></div></dl>' +
        (Number(st.unsafeNumbers || 0) ? '<p class="ws-xnschema-warning" role="status"><strong>' + Number(st.unsafeNumbers || 0) + ' 个数字有 Number 视图风险</strong><span>其中 ' + Number(st.overflowNumbers || 0) + ' 个转为 Number 后非有限；Schema 保留词法推断，不修改原始样例。</span></p>' : '') +
        '<label class="ws-xnschema-search"><span>筛选字段路径或类型</span><input type="search" data-schema-search placeholder="例如 items[].a、string、required" autocomplete="off"></label>' +
        '<p class="ws-xnschema-summary" data-schema-summary aria-live="polite"></p>' +
        '<div class="ws-xnschema-rows" role="list" aria-label="字段路径、类型与出现次数"></div>' +
        '<p class="ws-xnschema-empty" data-schema-empty hidden><strong>没有匹配的字段</strong><span>清空筛选可恢复全部字段；完整 Schema 与复制内容不受影响。</span></p>' +
        '<button type="button" class="ghost ws-xnschema-more" data-schema-more hidden>再显示 300 行</button>' +
        '<details class="ws-xnschema-raw"><summary>查看完整 JSON Schema（与复制结果一致）</summary><pre class="result-code"><code data-schema-raw="1"></code></pre></details>' +
        '<p class="ws-xnschema-note">required 分母是该位置的对象实例数；null 和标量进入类型联合，但不参与字段缺失计数。integer 与 number 合并提升为 number；空数组不限制 items。</p></div>';
    }
    function mountJsonSchema(raw, meta) {
      var box = card.querySelector(".ws-xnschema"); if (!box) return;
      var rows = meta.rows, PAGE = 300, query = "", limit = PAGE, list = box.querySelector(".ws-xnschema-rows"), search = box.querySelector("[data-schema-search]"), summary = box.querySelector("[data-schema-summary]"), empty = box.querySelector("[data-schema-empty]"), more = box.querySelector("[data-schema-more]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function makeRow(row, index) {
        var el = document.createElement("div"); el.className = "ws-xnschema-row" + (row.required ? " is-required" : " is-optional"); el.setAttribute("role", "listitem"); el.dataset.rowId = row.rowId;
        var path = document.createElement("code"); path.className = "ws-xnschema-path"; path.textContent = row.path;
        var types = document.createElement("span"); types.className = "ws-xnschema-types"; (row.types.length ? row.types : ["unconstrained"]).forEach(function (t) { var chip = document.createElement("code"); chip.className = "ws-xnschema-type is-" + t; chip.textContent = t; types.appendChild(chip); });
        var coverage = document.createElement("span"); coverage.className = "ws-xnschema-coverage"; coverage.textContent = row.observed + "/" + row.instances + " 对象实例";
        var req = document.createElement("span"); req.className = "ws-xnschema-required"; req.textContent = row.required ? "required" : "optional";
        var copy = document.createElement("button"); copy.type = "button"; copy.className = "ws-xnschema-copy"; copy.dataset.schemaCopy = String(index); copy.setAttribute("aria-label", "复制字段 " + row.path + " 的规范化路径"); copy.textContent = "复制路径";
        el.appendChild(path); el.appendChild(types); el.appendChild(coverage); el.appendChild(req); el.appendChild(copy); return el;
      }
      function render() {
        var q = query.trim().toLowerCase(), matched = rows.map(function (row, index) { return { row: row, index: index }; }).filter(function (entry) { if (!q) return true; var r = entry.row; return (r.rowId + "\n" + r.path + "\n" + r.types.join(" ") + "\n" + (r.required ? "required" : "optional") + "\n" + r.observed + "/" + r.instances).toLowerCase().indexOf(q) >= 0; });
        var shown = matched.slice(0, limit); list.textContent = ""; var frag = document.createDocumentFragment(); shown.forEach(function (entry) { frag.appendChild(makeRow(entry.row, entry.index)); }); list.appendChild(frag);
        box.dataset.shown = String(shown.length); box.dataset.matches = q ? String(matched.length) : "0"; empty.hidden = matched.length !== 0; more.hidden = matched.length <= shown.length; more.textContent = "再显示 300 行（剩余 " + (matched.length - shown.length) + "）";
        summary.textContent = q ? "匹配 " + matched.length + " 个字段；当前显示 " + shown.length + " 个。" : "共 " + rows.length + " 个字段；当前显示 " + shown.length + " 个。";
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); }); more.addEventListener("click", function () { limit += PAGE; render(); });
      list.addEventListener("click", function (event) { var b = event.target && event.target.closest ? event.target.closest("[data-schema-copy]") : null; if (!b || !list.contains(b)) return; var row = rows[Number(b.dataset.schemaCopy)]; if (row) copyText(row.path, "已复制路径"); }); render();
    }
    function renderJsonSortShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats, tc = st.typeCounts || {};
      return '<div class="ws-xnsort" data-total="' + Number(st.total || 0) + '" data-moved="' + Number(st.moved || 0) + '" data-shown="0" data-matches="0" data-move-only="0">' +
        '<div class="ws-xnsort-head"><div><h3>排序位置对照</h3><p>原位置 → 新位置；缺失与 null 始终在最后，并列保持原顺序</p></div><span class="ws-xnsort-mode">稳定排序 · 精确数字</span></div>' +
        '<dl class="ws-xnsort-stats"><div><dt>总数 / 移动</dt><b>' + Number(st.total || 0) + ' / ' + Number(st.moved || 0) + '</b></div><div><dt>缺失 / null</dt><b>' + Number(st.missing || 0) + ' / ' + Number(st.nulls || 0) + '</b></div><div><dt>number / string</dt><b>' + Number(tc.number || 0) + ' / ' + Number(tc.string || 0) + '</b></div><div><dt>boolean</dt><b>' + Number(tc.boolean || 0) + '</b></div></dl>' +
        '<div class="ws-xnsort-tools"><label class="ws-xnsort-search"><span>筛选位置、类型或排序值</span><input type="search" data-sort-search placeholder="例如 01→03、number、null" autocomplete="off"></label><button type="button" class="ghost ws-xnsort-filter" data-sort-move-only aria-pressed="false">仅看移动</button></div>' +
        '<p class="ws-xnsort-summary" data-sort-summary aria-live="polite"></p>' +
        '<div class="ws-xnsort-rows" role="list" aria-label="原位置到新位置、排序值与移动状态"></div>' +
        '<p class="ws-xnsort-empty" data-sort-empty hidden><strong>没有匹配的行</strong><span>清空筛选或关闭“仅看移动”；完整 JSON 与复制内容不受影响。</span></p>' +
        '<button type="button" class="ghost ws-xnsort-more" data-sort-more hidden>再显示 300 行</button>' +
        '<details class="ws-xnsort-raw"><summary>查看完整排序 JSON（与复制结果一致）</summary><pre class="result-code"><code data-sort-raw="1"></code></pre></details>' +
        '<p class="ws-xnsort-note">number → string → boolean；missing 然后 null，均不受升降序影响。数字按原文做精确十进制比较，不经过浮点或 BigInt。</p></div>';
    }
    function mountJsonSort(raw, meta) {
      var box = card.querySelector(".ws-xnsort"); if (!box) return;
      var rows = meta.rows, PAGE = 300, query = "", moveOnly = false, limit = PAGE;
      var list = box.querySelector(".ws-xnsort-rows"), search = box.querySelector("[data-sort-search]"), filter = box.querySelector("[data-sort-move-only]"), summary = box.querySelector("[data-sort-summary]"), empty = box.querySelector("[data-sort-empty]"), more = box.querySelector("[data-sort-more]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function makeRow(row) {
        var el = document.createElement("div"); el.className = "ws-xnsort-row" + (row.moved ? " is-moved" : " is-stable"); el.setAttribute("role", "listitem"); el.dataset.rowId = row.rowId;
        var pos = document.createElement("code"); pos.className = "ws-xnsort-pos"; pos.textContent = String(row.to).padStart(2, "0") + " ← " + String(row.from).padStart(2, "0");
        var type = document.createElement("span"); type.className = "ws-xnsort-type is-" + row.keyType; type.textContent = row.keyType;
        var value = document.createElement("code"); value.className = "ws-xnsort-value"; value.textContent = row.keyType === "missing" ? "（路径缺失）" : row.keyPreview;
        var state = document.createElement("span"); state.className = "ws-xnsort-state"; state.textContent = row.moved ? "已移动" : "原位置";
        var copy = document.createElement("button"); copy.type = "button"; copy.className = "ws-xnsort-copy"; copy.dataset.sortCopy = row.rowId; copy.setAttribute("aria-label", "复制第 " + row.from + " 项到第 " + row.to + " 项的位置结果"); copy.textContent = "复制位置";
        el.appendChild(pos); el.appendChild(type); el.appendChild(value); el.appendChild(state); el.appendChild(copy); return el;
      }
      function render() {
        var q = query.trim().toLowerCase();
        var matched = rows.filter(function (r) {
          if (moveOnly && !r.moved) return false;
          if (!q) return true;
          return [r.rowId, r.from, r.to, r.keyType, r.keyPreview, r.moved ? "已移动" : "原位置"].join(" ").toLowerCase().indexOf(q) >= 0;
        });
        var shown = matched.slice(0, limit); list.textContent = ""; var frag = document.createDocumentFragment(); shown.forEach(function (r) { frag.appendChild(makeRow(r)); }); list.appendChild(frag);
        box.dataset.shown = String(shown.length); box.dataset.matches = String(matched.length); box.dataset.moveOnly = moveOnly ? "1" : "0";
        empty.hidden = matched.length !== 0; more.hidden = matched.length <= shown.length; more.textContent = "再显示 300 行（剩余 " + (matched.length - shown.length) + "）";
        filter.setAttribute("aria-pressed", moveOnly ? "true" : "false"); filter.classList.toggle("active", moveOnly);
        summary.textContent = (moveOnly ? "仅移动：" : "") + "匹配 " + matched.length + " 项；当前显示 " + shown.length + " 项。";
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      filter.addEventListener("click", function () { moveOnly = !moveOnly; limit = PAGE; render(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      list.addEventListener("click", function (event) { var b = event.target && event.target.closest ? event.target.closest("[data-sort-copy]") : null; if (!b || !list.contains(b)) return; var row = rows.find(function (r) { return r.rowId === b.dataset.sortCopy; }); if (row) copyText("原位置 " + row.from + " → 新位置 " + row.to + "｜" + row.keyType + "｜" + (row.keyPreview || "路径缺失"), "已复制位置"); });
      render();
    }
    function renderJsonCleanShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnclean" data-total="' + Number(st.removed || 0) + '" data-direct="' + Number(st.direct || 0) + '" data-pruned="' + Number(st.pruned || 0) + '" data-shown="0" data-matches="0" data-origin="all">' +
        '<div class="ws-xnclean-head"><div><h3>删除路径台账</h3><p>路径使用删除前的原数组下标；数组保留项会压缩保序</p></div><span class="ws-xnclean-mode">原路径 · 幂等清理</span></div>' +
        '<dl class="ws-xnclean-stats"><div><dt>删除总数</dt><b>' + Number(st.removed || 0) + '</b></div><div><dt>直接 / 级联</dt><b>' + Number(st.direct || 0) + ' / ' + Number(st.pruned || 0) + '</b></div><div><dt>保留节点</dt><b>' + Number(st.retainedNodes || 0) + '</b></div><div><dt>二次清理</dt><b>' + Number(st.secondPassRemoved || 0) + ' 处</b></div></dl>' +
        '<div class="ws-xnclean-tools"><label class="ws-xnclean-search"><span>筛选路径或原因</span><input type="search" data-clean-search placeholder="例如 $.a、null、pruned" autocomplete="off"></label><label class="ws-xnclean-origin"><span>删除来源</span><select data-clean-origin><option value="all">全部记录</option><option value="direct">直接发现</option><option value="pruned">级联剪枝</option></select></label><button type="button" class="ghost ws-xnclean-export" data-clean-export>导出当前筛选 TSV</button></div>' +
        '<p class="ws-xnclean-summary" data-clean-summary aria-live="polite"></p>' +
        '<div class="ws-xnclean-rows" role="list" aria-label="被删除项的原路径、原因、来源与父容器类型"></div>' +
        '<p class="ws-xnclean-empty" data-clean-empty hidden><strong>没有匹配的删除记录</strong><span>清空搜索或切换为全部来源；完整 JSON 与复制内容不受筛选影响。</span></p>' +
        '<button type="button" class="ghost ws-xnclean-more" data-clean-more hidden>再显示 300 行</button>' +
        '<details class="ws-xnclean-raw"><summary>查看完整清理 JSON（与复制结果一致）</summary><pre class="result-code"><code data-clean-raw="1"></code></pre></details>' +
        '<p class="ws-xnclean-note">空白字符串、0、false 会保留；根节点永不删除。nullString/null 不级联删除因此变空的容器。导出包含当前筛选的全部记录，不受分批显示限制。</p></div>';
    }
    function mountJsonClean(raw, meta) {
      var box = card.querySelector(".ws-xnclean"); if (!box) return;
      var rows = meta.rows, PAGE = 300, query = "", origin = "all", limit = PAGE;
      var list = box.querySelector(".ws-xnclean-rows"), search = box.querySelector("[data-clean-search]"), originSelect = box.querySelector("[data-clean-origin]"), summary = box.querySelector("[data-clean-summary]"), empty = box.querySelector("[data-clean-empty]"), more = box.querySelector("[data-clean-more]"), exportButton = box.querySelector("[data-clean-export]");
      var reasonLabels = {null:"null",emptyString:"空字符串",emptyArray:"空数组",emptyObject:"空对象",prunedArray:"子项清空后的数组",prunedObject:"子项清空后的对象"};
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function filtered() {
        var q = query.trim().toLowerCase();
        return rows.filter(function (r) {
          if (origin !== "all" && r.origin !== origin) return false;
          if (!q) return true;
          return [r.rowId, r.path, r.reason, r.origin, r.parentKind, reasonLabels[r.reason] || ""].join(" ").toLowerCase().indexOf(q) >= 0;
        });
      }
      function makeRow(row) {
        var el = document.createElement("div"); el.className = "ws-xnclean-row"; el.setAttribute("role", "listitem"); el.dataset.rowId = row.rowId;
        var path = document.createElement("code"); path.className = "ws-xnclean-path"; path.textContent = row.path;
        var reason = document.createElement("span"); reason.className = "ws-xnclean-reason is-" + row.reason; reason.textContent = reasonLabels[row.reason] || row.reason;
        var source = document.createElement("span"); source.className = "ws-xnclean-origin-tag"; source.textContent = row.origin === "pruned" ? "级联剪枝" : "直接发现";
        var parent = document.createElement("span"); parent.className = "ws-xnclean-parent"; parent.textContent = row.parentKind === "array" ? "原数组项" : "对象成员";
        var copy = document.createElement("button"); copy.type = "button"; copy.className = "ws-xnclean-copy"; copy.dataset.xncleanPath = row.rowId; copy.setAttribute("aria-label", "复制删除路径 " + row.path); copy.textContent = "复制路径";
        el.appendChild(path); el.appendChild(reason); el.appendChild(source); el.appendChild(parent); el.appendChild(copy); return el;
      }
      function render() {
        var matched = filtered(), shown = matched.slice(0, limit); list.textContent = ""; var frag = document.createDocumentFragment(); shown.forEach(function (r) { frag.appendChild(makeRow(r)); }); list.appendChild(frag);
        box.dataset.shown = String(shown.length); box.dataset.matches = String(matched.length); box.dataset.origin = origin;
        empty.hidden = matched.length !== 0; more.hidden = matched.length <= shown.length; more.textContent = "再显示 300 行（剩余 " + (matched.length - shown.length) + "）";
        summary.textContent = "匹配 " + matched.length + " 条；当前显示 " + shown.length + " 条。";
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      originSelect.addEventListener("change", function () { origin = originSelect.value; limit = PAGE; render(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      list.addEventListener("click", function (event) { var b = event.target && event.target.closest ? event.target.closest("[data-xnclean-path]") : null; if (!b || !list.contains(b)) return; event.preventDefault(); event.stopPropagation(); var row = rows.find(function (r) { return r.rowId === b.dataset.xncleanPath; }); if (row) copyText(row.path, "已复制路径"); });
      exportButton.addEventListener("click", function () {
        var matched = filtered();
        if (!matched.length) { if (msg) msg.textContent = "当前筛选没有可导出的删除记录"; return; }
        var lines = ["path\treason\torigin\tparentKind"];
        matched.forEach(function (r) { lines.push([r.path, r.reason, r.origin, r.parentKind].join("\t")); });
        copyText(lines.join("\n"), "已导出删除清单");
      });
      render();
    }

    function renderJsonKeyStatsShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnkeys" data-total-rows="' + Number(st.totalRows || 0) + '" data-total-keys="' + Number(st.totalKeys || 0) + '" data-shown="0" data-matches="0" data-mode="all">' +
        '<div class="ws-xnkeys-head"><div><h3>键覆盖矩阵</h3><p>出现包含 null；缺失只表示键不存在。覆盖率按对象行数计算</p></div><span class="ws-xnkeys-mode">UTF-16 排序 · 固定类型序</span></div>' +
        '<dl class="ws-xnkeys-stats"><div><dt>对象 / 键</dt><b>' + Number(st.totalRows || 0) + ' / ' + Number(st.totalKeys || 0) + '</b></div><div><dt>完整 / 部分覆盖</dt><b>' + Number(st.fullCoverageKeys || 0) + ' / ' + Number(st.partialKeys || 0) + '</b></div><div><dt>缺失 / null 单元格</dt><b>' + Number(st.missingCells || 0) + ' / ' + Number(st.nullCells || 0) + '</b></div><div><dt>混合类型键</dt><b>' + Number(st.mixedKeys || 0) + '</b></div></dl>' +
        '<div class="ws-xnkeys-tools"><label class="ws-xnkeys-search"><span>搜索键名或类型</span><input type="search" data-keystats-search placeholder="例如 name、a.b、number" autocomplete="off"></label><label class="ws-xnkeys-mode-select"><span>覆盖 / 类型筛选</span><select data-keystats-mode><option value="all">全部键</option><option value="full">完整覆盖</option><option value="partial">部分缺失</option><option value="mixed">混合类型</option></select></label><button type="button" class="ghost ws-xnkeys-export" data-keystats-export>导出当前筛选 TSV</button></div>' +
        '<p class="ws-xnkeys-summary" data-keystats-summary aria-live="polite"></p>' +
        '<div class="ws-xnkeys-rows" role="list" aria-label="键覆盖率、缺失、null 与类型"></div>' +
        '<p class="ws-xnkeys-empty" data-keystats-empty hidden><strong>没有匹配的键</strong><span>清空搜索或切换筛选；完整统计文本与复制内容不受影响。</span></p>' +
        '<button type="button" class="ghost ws-xnkeys-more" data-keystats-more hidden>再显示 300 个键</button>' +
        '<details class="ws-xnkeys-raw"><summary>查看完整键统计文本（与复制结果一致）</summary><pre class="result-code"><code data-keystats-raw="1"></code></pre></details>' +
        '<p class="ws-xnkeys-note">类型顺序固定为 number / string / boolean / array / object / null；同出现数按 UTF-16 键名排序。嵌套值只统计为 array/object，不展开路径。</p></div>';
    }
    function mountJsonKeyStats(raw, meta) {
      var box = card.querySelector(".ws-xnkeys"); if (!box) return;
      var rows = meta.rows, totalRows = Number(meta.stats.totalRows || 0), PAGE = 300, query = "", mode = "all", limit = PAGE;
      var list = box.querySelector(".ws-xnkeys-rows"), search = box.querySelector("[data-keystats-search]"), modeSelect = box.querySelector("[data-keystats-mode]"), summary = box.querySelector("[data-keystats-summary]"), empty = box.querySelector("[data-keystats-empty]"), more = box.querySelector("[data-keystats-more]"), exportButton = box.querySelector("[data-keystats-export]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function filtered() {
        var q = query.trim().toLowerCase();
        return rows.filter(function (r) {
          if (mode === "full" && r.missing !== 0) return false;
          if (mode === "partial" && !(r.present > 0 && r.present < totalRows)) return false;
          if (mode === "mixed" && !r.mixed) return false;
          if (q && [r.key, r.rawKey, r.typeSummary].join(" ").toLowerCase().indexOf(q) < 0) return false;
          return true;
        });
      }
      function pct(r) { return (Number(r.coverageTenths || 0) / 10).toFixed(1) + "%"; }
      function makeRow(r) {
        var el = document.createElement("div"); el.className = "ws-xnkeys-row"; el.setAttribute("role", "listitem"); el.dataset.keyId = r.keyId;
        var main = document.createElement("div"); main.className = "ws-xnkeys-keywrap";
        var key = document.createElement("code"); key.className = "ws-xnkeys-key"; key.textContent = r.rawKey;
        var sub = document.createElement("span"); sub.className = "ws-xnkeys-first"; sub.textContent = "首次出现于第 " + r.firstRow + " 行";
        main.appendChild(key); main.appendChild(sub);
        var coverage = document.createElement("div"); coverage.className = "ws-xnkeys-coverage";
        var track = document.createElement("span"); track.className = "ws-xnkeys-track"; track.setAttribute("aria-hidden", "true");
        var fill = document.createElement("i"); fill.style.width = Math.max(0, Math.min(100, Number(r.coverageTenths || 0) / 10)) + "%"; track.appendChild(fill);
        var pctText = document.createElement("b"); pctText.textContent = pct(r); coverage.appendChild(track); coverage.appendChild(pctText);
        var present = document.createElement("span"); present.className = "ws-xnkeys-present"; present.textContent = r.present + "/" + totalRows + " 出现";
        var missing = document.createElement("span"); missing.className = "ws-xnkeys-missing" + (r.missing ? " has-missing" : ""); missing.textContent = "缺失 " + r.missing;
        var nulls = document.createElement("span"); nulls.className = "ws-xnkeys-nulls"; nulls.textContent = "null " + r.nulls;
        var types = document.createElement("span"); types.className = "ws-xnkeys-types" + (r.mixed ? " is-mixed" : ""); types.textContent = r.typeSummary;
        var copy = document.createElement("button"); copy.type = "button"; copy.className = "ws-xnkeys-copy"; copy.dataset.xnkeysKey = r.keyId; copy.setAttribute("aria-label", "复制键名 " + r.rawKey); copy.textContent = "复制键";
        el.appendChild(main); el.appendChild(coverage); el.appendChild(present); el.appendChild(missing); el.appendChild(nulls); el.appendChild(types); el.appendChild(copy); return el;
      }
      function render() {
        var matched = filtered(), shown = matched.slice(0, limit); list.textContent = ""; var frag = document.createDocumentFragment(); shown.forEach(function (r) { frag.appendChild(makeRow(r)); }); list.appendChild(frag);
        box.dataset.shown = String(shown.length); box.dataset.matches = String(matched.length); box.dataset.mode = mode;
        empty.hidden = matched.length !== 0; more.hidden = matched.length <= shown.length; more.textContent = "再显示 300 个键（剩余 " + (matched.length - shown.length) + "）";
        summary.textContent = "匹配 " + matched.length + " 个键；当前显示 " + shown.length + " 个。";
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      modeSelect.addEventListener("change", function () { mode = modeSelect.value; limit = PAGE; render(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      list.addEventListener("click", function (event) { var b = event.target && event.target.closest ? event.target.closest("[data-xnkeys-key]") : null; if (!b || !list.contains(b)) return; event.preventDefault(); event.stopPropagation(); var row = rows.find(function (r) { return r.keyId === b.dataset.xnkeysKey; }); if (row) copyText(row.key, "已复制键名"); });
      exportButton.addEventListener("click", function () {
        var matched = filtered(); if (!matched.length) { if (msg) msg.textContent = "当前筛选没有可导出的键"; return; }
        var lines = ["key\tpresent\ttotal\tmissing\tnulls\tcoverageTenths\ttypes"];
        matched.forEach(function (r) { lines.push([JSON.stringify(r.key), r.present, totalRows, r.missing, r.nulls, r.coverageTenths, r.typeSummary].join("\t")); });
        copyText(lines.join("\n"), "已导出键统计 TSV");
      });
      render();
    }

    function renderJsonTypeStatsShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xntypes" data-total="' + Number(st.totalNodes || 0) + '" data-depth="' + Number(st.maxDepth || 0) + '" data-root="' + esc(st.rootType || "") + '">' +
        '<div class="ws-xntypes-head"><div><h3>节点类型分布</h3><p>每个 JSON 值计一个节点；对象键名不计。分项独立四舍五入，合计可能为 99.9% 或 100.1%。</p></div><span class="ws-xntypes-tag">六类节点 · 精确占比</span></div>' +
        '<dl class="ws-xntypes-stats"><div><dt>节点总数</dt><b data-types-summary="total">' + Number(st.totalNodes || 0) + '</b></div><div><dt>最大深度</dt><b data-types-summary="depth">' + Number(st.maxDepth || 0) + '</b></div><div><dt>容器 / 标量</dt><b data-types-summary="containers">' + Number(st.containerNodes || 0) + ' / ' + Number(st.scalarNodes || 0) + '</b></div><div><dt>根类型</dt><b data-types-summary="root">' + esc(st.rootType || "") + '</b></div></dl>' +
        '<div class="ws-xntypes-tablewrap"><table class="ws-xntypes-table"><caption>六类节点数量与占比</caption><thead><tr><th scope="col">类型</th><th scope="col">数量</th><th scope="col">占比</th><th scope="col">比例条（辅助）</th></tr></thead><tbody>' +
        meta.rows.map(function (r) { return '<tr data-type-id="' + esc(r.typeId) + '" data-type="' + esc(r.type) + '" data-count="' + Number(r.count) + '" data-tenths="' + Number(r.percentTenths) + '"><th scope="row">' + esc(r.type) + '</th><td data-types-count>' + Number(r.count) + '</td><td data-types-percent>' + esc(r.percent) + '</td><td><span class="ws-xntypes-track" aria-hidden="true"><i style="width:' + Math.max(0, Math.min(100, Number(r.percentTenths || 0) / 10)) + '%"></i></span></td></tr>'; }).join('') +
        '</tbody></table></div>' +
        '<button type="button" class="ghost ws-xntypes-export" data-typestats-export>复制六类 TSV</button>' +
        '<details class="ws-xntypes-raw"><summary>查看原始七行统计（与复制结果一致）</summary><pre class="result-code"><code data-typestats-raw="1"></code></pre></details></div>';
    }
    function mountJsonTypeStats(raw, meta) {
      var box = card.querySelector(".ws-xntypes"); if (!box) return;
      var exportButton = box.querySelector("[data-typestats-export]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        var lines = ["type\tcount\tpercentTenths\tpercent"];
        meta.rows.forEach(function (r) { lines.push([r.type, r.count, r.percentTenths, r.percent].join("\t")); });
        copyText(lines.join("\n"), "已导出六类 TSV");
      });
    }

    function renderJsonPathValuesShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths" data-total="' + Number(st.totalLeaves || 0) + '" data-matches="0" data-shown="0">' +
        '<div class="ws-xnpaths-head"><div><h3>叶子路径与值</h3><p>每个标量叶子一行；特殊键使用 ["键名"]。路径是定位文本，不支持 JSONPath 查询。</p></div><span class="ws-xnpaths-tag">完整清单 · 数字保留源文</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>叶子总数</dt><b data-pathvals-stat="total">' + Number(st.totalLeaves || 0) + '</b></div><div><dt>最大深度</dt><b data-pathvals-stat="depth">' + Number(st.maxDepth || 0) + '</b></div><div><dt>路径字符</dt><b data-pathvals-stat="pathchars">' + Number(st.pathChars || 0) + '</b></div><div><dt> unsafe / 溢出数字</dt><b data-pathvals-stat="numbers">' + Number(st.unsafeNumbers || 0) + ' / ' + Number(st.overflowNumbers || 0) + '</b></div></dl>' +
        '<div class="ws-xnpaths-tools"><label class="ws-xnpaths-search"><span>搜索路径、值或类型</span><input type="search" data-pathvals-search placeholder="例如 b.c、10、string" autocomplete="off"></label><button type="button" class="ghost" data-pathvals-clear>清空搜索</button><button type="button" class="ghost ws-xnpaths-export" data-pathvals-export>复制筛选 TSV</button></div>' +
        '<p class="ws-xnpaths-status" data-pathvals-status aria-live="polite"></p>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table"><caption>叶子路径、JSON 值与单行复制操作</caption><thead><tr><th scope="col">#</th><th scope="col">路径</th><th scope="col">值</th><th scope="col">操作</th></tr></thead><tbody data-pathvals-rows></tbody></table></div>' +
        '<p class="ws-xnpaths-empty" data-pathvals-empty hidden><strong>没有匹配的叶子</strong><span>清空搜索可恢复全部路径；完整原始文本与复制结果不受筛选影响。</span></p>' +
        '<button type="button" class="ghost ws-xnpaths-more" data-pathvals-more hidden>再显示 300 条</button>' +
        '<details class="ws-xnpaths-raw"><summary>查看完整叶子文本（与复制结果一致）</summary><pre class="result-code"><code data-pathvals-raw="1"></code></pre></details>' +
        '<p class="ws-xnpaths-note">数字按输入原文显示；对象保持源文顺序。TSV 会转义反斜杠、Tab 和换行，导出当前筛选的全部行，不受分批显示限制。</p></div>';
    }
    function mountJsonPathValues(raw, meta) {
      var box = card.querySelector(".ws-xnpaths"); if (!box) return;
      var allRows = meta.rows, PAGE = 300, query = "", limit = PAGE, matched = [];
      var tbody = box.querySelector("[data-pathvals-rows]"), search = box.querySelector("[data-pathvals-search]"), clear = box.querySelector("[data-pathvals-clear]"), exportButton = box.querySelector("[data-pathvals-export]"), more = box.querySelector("[data-pathvals-more]"), status = box.querySelector("[data-pathvals-status]"), empty = box.querySelector("[data-pathvals-empty]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function filtered() {
        var q = query.trim().toLowerCase();
        return q ? allRows.filter(function (r) { return [r.path, r.value, r.kind].join(" ").toLowerCase().indexOf(q) >= 0; }) : allRows;
      }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row"; tr.dataset.leafId = r.leafId; tr.dataset.index = String(r.index); tr.dataset.kind = r.kind;
        var no = document.createElement("td"); no.className = "ws-xnpaths-no"; no.textContent = String(r.index); tr.appendChild(no);
        var pathCell = document.createElement("td"); pathCell.className = "ws-xnpaths-path"; var pathCode = document.createElement("code"); pathCode.textContent = r.path; pathCell.appendChild(pathCode); tr.appendChild(pathCell);
        var valueCell = document.createElement("td"); valueCell.className = "ws-xnpaths-value"; var valueCode = document.createElement("code"); valueCode.textContent = r.value; valueCell.appendChild(valueCode); tr.appendChild(valueCell);
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions";
        var pathButton = document.createElement("button"); pathButton.type = "button"; pathButton.dataset.xnpathsPath = r.leafId; pathButton.textContent = "复制路径"; pathButton.setAttribute("aria-label", "复制第 " + r.index + " 条路径");
        var valueButton = document.createElement("button"); valueButton.type = "button"; valueButton.dataset.xnpathsValue = r.leafId; valueButton.textContent = "复制值"; valueButton.setAttribute("aria-label", "复制第 " + r.index + " 条值");
        actions.appendChild(pathButton); actions.appendChild(valueButton); tr.appendChild(actions); return tr;
      }
      function render() {
        matched = filtered(); var shown = Math.min(limit, matched.length);
        var fragment = document.createDocumentFragment(); for (var i = 0; i < shown; i++) fragment.appendChild(makeRow(matched[i]));
        tbody.replaceChildren(fragment);
        box.dataset.matches = String(matched.length); box.dataset.shown = String(shown);
        status.textContent = allRows.length ? "显示 " + shown + " / " + matched.length + " 条匹配（全部共 " + allRows.length + " 叶）" : "无叶子节点：空对象和空数组不生成路径";
        empty.hidden = !(matched.length === 0 && allRows.length > 0);
        more.hidden = shown >= matched.length; more.textContent = "再显示 300 条（剩余 " + Math.max(0, matched.length - shown) + "）";
        exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
        search.disabled = allRows.length === 0; clear.disabled = allRows.length === 0;
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      clear.addEventListener("click", function () { query = ""; search.value = ""; limit = PAGE; render(); search.focus(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      tbody.addEventListener("click", function (event) {
        var pathButton = event.target && event.target.closest ? event.target.closest("[data-xnpaths-path]") : null;
        var valueButton = event.target && event.target.closest ? event.target.closest("[data-xnpaths-value]") : null;
        var button = pathButton || valueButton; if (!button || !tbody.contains(button)) return;
        event.preventDefault(); event.stopPropagation();
        var id = pathButton ? pathButton.dataset.xnpathsPath : valueButton.dataset.xnpathsValue;
        var row = allRows.find(function (r) { return r.leafId === id; }); if (!row) return;
        if (pathButton) copyText(row.path, "已复制路径"); else copyText(row.value, "已复制值");
      });
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!matched.length) { if (msg) msg.textContent = "没有可导出的叶子"; return; }
        var lines = ["index\tpath\tvalue\tkind"];
        matched.forEach(function (r) { lines.push([r.index, r.path, r.value, r.kind].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出筛选 TSV");
      });
      render();
    }

    function renderJsonRenameKeysShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !Array.isArray(meta.mappings) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      var mappingItems = meta.mappings.map(function (m, i) {
        return '<li data-rename-mapping="' + i + '"><code class="ws-xnrename-old"></code><span aria-hidden="true">→</span><code class="ws-xnrename-new"></code></li>';
      }).join("");
      return '<div class="ws-xnpaths ws-xnrename" data-total="' + Number(st.renamed || 0) + '" data-matches="0" data-shown="0">' +
        '<div class="ws-xnpaths-head"><div><h3>改名结果与命中明细</h3><p>每个对象成员只按原始键查一次映射；新键不会再次改名。不同对象允许同名，同一对象内的键冲突会被拦截。</p></div><span class="ws-xnpaths-tag">递归改名 · 源文数字</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>实际改名</dt><b data-rename-stat="renamed">' + Number(st.renamed || 0) + '</b></div><div><dt>有效映射</dt><b data-rename-stat="mappings">' + Number(st.mappingCount || 0) + '</b></div><div><dt>重复 old / 空新键</dt><b data-rename-stat="duplicates">' + Number(st.duplicateMappings || 0) + ' / ' + Number(st.ignoredEmptyTargets || 0) + '</b></div><div><dt>无效段 / 数字提醒</dt><b data-rename-stat="invalid">' + Number(st.invalidMappingSegments || 0) + ' / ' + (Number(st.unsafeNumbers || 0) + Number(st.overflowNumbers || 0)) + '</b></div></dl>' +
        '<details class="ws-xnrename-mappings"><summary>查看映射清单（' + meta.mappings.length + ' 个有效 old，重复项显示最后生效的新键）</summary><ol>' + mappingItems + '</ol></details>' +
        '<div class="ws-xnrename-json"><h4>改名后 JSON</h4><pre class="result-code"><code data-xnrename-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><label class="ws-xnpaths-search"><span>搜索 old、new 或路径</span><input type="search" data-xnrename-search placeholder="例如 name、title、users[0]" autocomplete="off"></label><button type="button" class="ghost" data-xnrename-clear>清空搜索</button><button type="button" class="ghost" data-xnrename-json-copy>复制 JSON</button><button type="button" class="ghost ws-xnpaths-export" data-xnrename-export>复制筛选 TSV</button></div>' +
        '<p class="ws-xnpaths-status" data-xnrename-status aria-live="polite"></p>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnrename-table"><caption>每次实际改名一行；路径用于定位，不支持 JSONPath 查询</caption><thead><tr><th scope="col">#</th><th scope="col">原键 → 新键</th><th scope="col">路径</th><th scope="col">操作</th></tr></thead><tbody data-xnrename-rows></tbody></table></div>' +
        '<p class="ws-xnpaths-empty" data-xnrename-empty hidden><strong>没有匹配的改名记录</strong><span>清空搜索可恢复全部命中；完整 JSON 与复制结果不受筛选影响。</span></p>' +
        '<button type="button" class="ghost ws-xnpaths-more" data-xnrename-more hidden>再显示 300 条</button>' +
        '<p class="ws-xnpaths-note">JSON 保留对象源顺序和数字原文。TSV 表头为 index/oldKey/newKey/path，转义反斜杠、Tab、CR 和 LF，导出当前筛选的全部行，不受分批显示限制。</p></div>';
    }
    function mountJsonRenameKeys(raw, meta) {
      var box = card.querySelector(".ws-xnrename"); if (!box) return;
      var allRows = meta.rows, PAGE = 300, query = "", limit = PAGE, matched = [];
      var tbody = box.querySelector("[data-xnrename-rows]"), search = box.querySelector("[data-xnrename-search]"), clear = box.querySelector("[data-xnrename-clear]"), exportButton = box.querySelector("[data-xnrename-export]"), jsonButton = box.querySelector("[data-xnrename-json-copy]"), more = box.querySelector("[data-xnrename-more]"), status = box.querySelector("[data-xnrename-status]"), empty = box.querySelector("[data-xnrename-empty]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function jsonOnly() { var suffix = "\n\n改名 " + Number(meta.stats.renamed || 0) + " 处", at = raw.lastIndexOf(suffix); return at >= 0 ? raw.slice(0, at) : raw; }
      function filtered() { var q = query.trim().toLowerCase(); return q ? allRows.filter(function (r) { return [r.oldKey, r.newKey, r.path].join(" ").toLowerCase().indexOf(q) >= 0; }) : allRows; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnrename-row"; tr.dataset.rowId = r.rowId; tr.dataset.index = String(r.index);
        var no = document.createElement("td"); no.className = "ws-xnpaths-no"; no.textContent = String(r.index); tr.appendChild(no);
        var keys = document.createElement("td"); keys.className = "ws-xnrename-keys"; var oldCode = document.createElement("code"); oldCode.className = "ws-xnrename-old"; oldCode.textContent = r.oldKey; var arrow = document.createElement("span"); arrow.setAttribute("aria-hidden", "true"); arrow.textContent = " → "; var newCode = document.createElement("code"); newCode.className = "ws-xnrename-new"; newCode.textContent = r.newKey; keys.appendChild(oldCode); keys.appendChild(arrow); keys.appendChild(newCode); tr.appendChild(keys);
        var pathCell = document.createElement("td"); pathCell.className = "ws-xnpaths-path"; var pathCode = document.createElement("code"); pathCode.textContent = r.path; pathCell.appendChild(pathCode); tr.appendChild(pathCell);
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions"; var pathButton = document.createElement("button"); pathButton.type = "button"; pathButton.dataset.xnrenamePath = r.rowId; pathButton.textContent = "复制路径"; pathButton.setAttribute("aria-label", "复制第 " + r.index + " 条改名路径"); actions.appendChild(pathButton); tr.appendChild(actions); return tr;
      }
      function render() {
        matched = filtered(); var shown = Math.min(limit, matched.length);
        var fragment = document.createDocumentFragment(); for (var i = 0; i < shown; i++) fragment.appendChild(makeRow(matched[i]));
        tbody.replaceChildren(fragment);
        box.dataset.matches = String(matched.length); box.dataset.shown = String(shown);
        status.textContent = allRows.length ? "显示 " + shown + " / " + matched.length + " 条匹配（全部实际改名 " + allRows.length + " 处）" : "没有命中任何对象键；JSON 已保留，可复制后继续核对";
        empty.hidden = !(matched.length === 0 && allRows.length > 0);
        more.hidden = shown >= matched.length; more.textContent = "再显示 300 条（剩余 " + Math.max(0, matched.length - shown) + "）";
        exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
        search.disabled = allRows.length === 0; clear.disabled = allRows.length === 0;
        jsonButton.disabled = false; jsonButton.setAttribute("aria-disabled", "false");
        box.querySelectorAll("[data-rename-mapping]").forEach(function (li) { var m = meta.mappings[Number(li.dataset.renameMapping)]; li.querySelector(".ws-xnrename-old").textContent = m.oldKey; li.querySelector(".ws-xnrename-new").textContent = m.newKey || "（空：保留原键）"; });
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      clear.addEventListener("click", function () { query = ""; search.value = ""; limit = PAGE; render(); search.focus(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      jsonButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); copyText(jsonOnly(), "已复制 JSON"); });
      tbody.addEventListener("click", function (event) {
        var button = event.target && event.target.closest ? event.target.closest("[data-xnrename-path]") : null; if (!button || !tbody.contains(button)) return;
        event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnrenamePath; }); if (row) copyText(row.path, "已复制路径");
      });
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!matched.length) { if (msg) msg.textContent = allRows.length ? "没有可导出的命中" : "还没有改名记录可导出"; return; }
        var lines = ["index\toldKey\tnewKey\tpath"]; matched.forEach(function (r) { lines.push([r.index, r.oldKey, r.newKey, r.path].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出筛选 TSV");
      });
      render();
    }

    function renderJsonSortKeysShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnsort" data-total="' + Number(st.changedObjects || 0) + '" data-matches="0" data-shown="0">' +
        '<div class="ws-xnpaths-head"><div><h3>排序 JSON 与键序变化</h3><p>数组顺序不变；仅当对象排序前后成员位置不同才进入下表。路径用于定位，不支持 JSONPath 查询。</p></div><span class="ws-xnpaths-tag">UTF-16 键序 · 数字保留原文</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>变化对象</dt><b data-xnsort-stat="changed">' + Number(st.changedObjects || 0) + '</b></div><div><dt>移动键位</dt><b data-xnsort-stat="moved">' + Number(st.movedKeys || 0) + '</b></div><div><dt>对象 / 已有序</dt><b data-xnsort-stat="objects">' + Number(st.objects || 0) + ' / ' + Number(st.unchangedObjects || 0) + '</b></div><div><dt> unsafe / 溢出数字</dt><b data-xnsort-stat="numbers">' + Number(st.unsafeNumbers || 0) + ' / ' + Number(st.overflowNumbers || 0) + '</b></div></dl>' +
        '<div class="ws-xnsort-json"><h4>排序后的完整 JSON</h4><pre class="result-code"><code data-xnsort-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><label class="ws-xnpaths-search"><span>搜索路径或键名</span><input type="search" data-xnsort-search placeholder="例如 users、name、a.b" autocomplete="off"></label><button type="button" class="ghost" data-xnsort-clear>清空搜索</button><button type="button" class="ghost" data-xnsort-json-copy>复制 JSON</button><button type="button" class="ghost ws-xnpaths-export" data-xnsort-export>复制顺序 TSV</button></div>' +
        '<p class="ws-xnpaths-status" data-xnsort-status aria-live="polite"></p>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnsort-table"><caption>每个键序变化对象一行；before/after 为完整成员顺序</caption><thead><tr><th scope="col">#</th><th scope="col">对象路径</th><th scope="col">原顺序 → 新顺序</th><th scope="col">移动 / 键数</th><th scope="col">操作</th></tr></thead><tbody data-xnsort-rows></tbody></table></div>' +
        '<p class="ws-xnpaths-empty" data-xnsort-empty hidden><strong>没有匹配的键序变化对象</strong><span>清空搜索可恢复全部对象；完整排序 JSON 与复制结果不受筛选影响。</span></p>' +
        '<button type="button" class="ghost ws-xnpaths-more" data-xnsort-more hidden>再显示 300 条</button>' +
        '<p class="ws-xnpaths-note">before/after 使用紧凑 JSON 数组文本；TSV 转义反斜杠、Tab、CR 和 LF，导出当前筛选的全部行，不受分批显示限制。</p></div>';
    }
    function mountJsonSortKeys(raw, meta) {
      var box = card.querySelector(".ws-xnsort"); if (!box) return;
      var allRows = meta.rows, PAGE = 300, query = "", limit = PAGE, matched = [];
      var tbody = box.querySelector("[data-xnsort-rows]"), search = box.querySelector("[data-xnsort-search]"), clear = box.querySelector("[data-xnsort-clear]"), exportButton = box.querySelector("[data-xnsort-export]"), jsonButton = box.querySelector("[data-xnsort-json-copy]"), more = box.querySelector("[data-xnsort-more]"), status = box.querySelector("[data-xnsort-status]"), empty = box.querySelector("[data-xnsort-empty]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function filtered() { var q = query.trim().toLowerCase(); return q ? allRows.filter(function (r) { return [r.path, r.beforeKeys.join(" "), r.afterKeys.join(" ")].join(" ").toLowerCase().indexOf(q) >= 0; }) : allRows; }
      function keysText(keys) { return JSON.stringify(keys); }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnsort-row"; tr.dataset.rowId = r.rowId; tr.dataset.index = String(r.index); tr.dataset.path = r.path; tr.dataset.moved = String(r.movedCount);
        var no = document.createElement("td"); no.className = "ws-xnpaths-no"; no.dataset.label = "序号"; no.textContent = String(r.index); tr.appendChild(no);
        var pathCell = document.createElement("td"); pathCell.className = "ws-xnpaths-path"; pathCell.dataset.label = "对象路径"; var pathCode = document.createElement("code"); pathCode.textContent = r.path; pathCell.appendChild(pathCode); tr.appendChild(pathCell);
        var order = document.createElement("td"); order.className = "ws-xnsort-order"; order.dataset.label = "原顺序 → 新顺序"; var before = document.createElement("code"); before.className = "ws-xnsort-before"; before.textContent = keysText(r.beforeKeys); var arrow = document.createElement("span"); arrow.setAttribute("aria-hidden", "true"); arrow.textContent = " → "; var after = document.createElement("code"); after.className = "ws-xnsort-after"; after.textContent = keysText(r.afterKeys); order.appendChild(before); order.appendChild(arrow); order.appendChild(after); tr.appendChild(order);
        var counts = document.createElement("td"); counts.className = "ws-xnsort-counts"; counts.dataset.label = "移动 / 键数"; counts.textContent = r.movedCount + " / " + r.keyCount; tr.appendChild(counts);
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions"; actions.dataset.label = "操作"; var pathButton = document.createElement("button"); pathButton.type = "button"; pathButton.dataset.xnsortPath = r.rowId; pathButton.textContent = "复制路径"; pathButton.setAttribute("aria-label", "复制第 " + r.index + " 个变化对象路径"); actions.appendChild(pathButton); tr.appendChild(actions); return tr;
      }
      function render() {
        matched = filtered(); var shown = Math.min(limit, matched.length);
        var fragment = document.createDocumentFragment(); for (var i = 0; i < shown; i++) fragment.appendChild(makeRow(matched[i]));
        tbody.replaceChildren(fragment); box.dataset.matches = String(matched.length); box.dataset.shown = String(shown);
        status.textContent = allRows.length ? (matched.length ? "显示 " + shown + " / " + matched.length + " 个匹配对象（全部变化对象 " + allRows.length + "）" : "没有可导出的顺序变化：当前筛选为 0 个对象") : "所有对象已有序；完整排序 JSON 可直接复制";
        empty.hidden = !(matched.length === 0 && allRows.length > 0);
        more.hidden = shown >= matched.length; more.textContent = "再显示 300 条（剩余 " + Math.max(0, matched.length - shown) + "）";
        exportButton.disabled = matched.length === 0; exportButton.setAttribute("aria-disabled", matched.length === 0 ? "true" : "false");
        search.disabled = allRows.length === 0; clear.disabled = allRows.length === 0;
        jsonButton.disabled = false; jsonButton.setAttribute("aria-disabled", "false");
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      clear.addEventListener("click", function () { query = ""; search.value = ""; limit = PAGE; render(); search.focus(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      jsonButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); copyText(raw, "已复制 JSON"); });
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnsort-path]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnsortPath; }); if (row) copyText(row.path, "已复制路径"); });
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      exportButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); if (!matched.length) { if (msg) msg.textContent = "没有可导出的顺序变化"; return; } var lines = ["index\tpath\tdepth\tmovedCount\tkeyCount\tbeforeKeys\tafterKeys"]; matched.forEach(function (r) { lines.push([r.index, r.path, r.depth, r.movedCount, r.keyCount, keysText(r.beforeKeys), keysText(r.afterKeys)].map(tsvCell).join("\t")); }); copyText(lines.join("\n"), "已导出筛选 TSV"); });
      render();
    }

    function renderJsonUniqShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !Array.isArray(meta.groups) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      var options = '<option value="">全部重复组</option>' + meta.groups.map(function (g) {
        return '<option value="' + esc(g.groupId) + '">' + esc(g.groupId + '（保留第 ' + g.keptIndex + ' 项，共 ' + g.count + ' 项）') + '</option>';
      }).join('');
      return '<div class="ws-xnpaths ws-xnuniq" data-total="' + Number(st.removed || 0) + '" data-matches="0" data-shown="0">' +
        '<div class="ws-xnpaths-head"><div><h3>去重结果与重复位置</h3><p>每组只保留首次出现项；对象按键名集合比较，数组顺序敏感；数字按 JSON 值精确相等并保留首次原文。位置为 1-based 原数组下标。</p></div><span class="ws-xnpaths-tag">首次保留 · 结构相等</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>总元素</dt><b data-xnuniq-stat="total">' + Number(st.total || 0) + '</b></div><div><dt>保留</dt><b data-xnuniq-stat="kept">' + Number(st.kept || 0) + '</b></div><div><dt>删除</dt><b data-xnuniq-stat="removed">' + Number(st.removed || 0) + '</b></div><div><dt>重复组</dt><b data-xnuniq-stat="groups">' + Number(st.duplicateGroups || 0) + '</b></div></dl>' +
        '<div class="ws-xnuniq-json"><h4>保留的 JSON</h4><pre class="result-code"><code data-xnuniq-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><label class="ws-xnpaths-search"><span>搜索位置、类型或值预览</span><input type="search" data-xnuniq-search placeholder="例如 G00001、object、group" autocomplete="off"></label><label class="ws-xnuniq-group"><span>按重复组筛选</span><select data-xnuniq-group>' + options + '</select></label><button type="button" class="ghost" data-xnuniq-clear>清空搜索</button><button type="button" class="ghost" data-xnuniq-json-copy>复制 JSON</button><button type="button" class="ghost" data-xnuniq-kept-copy>复制保留 JSON</button><button type="button" class="ghost ws-xnpaths-export" data-xnuniq-export>复制筛选 TSV</button></div>' +
        '<p class="ws-xnpaths-status" data-xnuniq-status aria-live="polite"></p>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnuniq-table"><caption>每个被删除的重复元素一行；原位置与保留位置均为 1-based 原数组下标</caption><thead><tr><th scope="col">原位置</th><th scope="col">保留位置</th><th scope="col">组</th><th scope="col">类型</th><th scope="col">值预览</th><th scope="col">操作</th></tr></thead><tbody data-xnuniq-rows></tbody></table></div>' +
        '<p class="ws-xnpaths-empty" data-xnuniq-empty hidden><strong>没有匹配的重复位置</strong><span>清空搜索或切换全部重复组可恢复；保留 JSON 与复制结果不受筛选影响。</span></p>' +
        '<button type="button" class="ghost ws-xnpaths-more" data-xnuniq-more hidden>再显示 300 条</button>' +
        '<p class="ws-xnpaths-note">TSV 表头 index / keptIndex / groupId / kind / preview；导出当前搜索与组筛选后的全部行，不受分批显示限制；预览按 UTF-16 最多 80 码元截断。</p></div>';
    }
    function mountJsonUniq(raw, meta) {
      var box = card.querySelector(".ws-xnuniq"); if (!box) return;
      var allRows = meta.rows, PAGE = 300, query = "", group = "", limit = PAGE, matched = [];
      var tbody = box.querySelector("[data-xnuniq-rows]"), search = box.querySelector("[data-xnuniq-search]"), groupSelect = box.querySelector("[data-xnuniq-group]"), clear = box.querySelector("[data-xnuniq-clear]"), exportButton = box.querySelector("[data-xnuniq-export]"), jsonButton = box.querySelector("[data-xnuniq-json-copy]"), keptButton = box.querySelector("[data-xnuniq-kept-copy]"), more = box.querySelector("[data-xnuniq-more]"), status = box.querySelector("[data-xnuniq-status]"), empty = box.querySelector("[data-xnuniq-empty]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function filtered() {
        var q = query.trim().toLowerCase();
        return allRows.filter(function (r) {
          if (group && r.groupId !== group) return false;
          if (!q) return true;
          return [r.index, r.keptIndex, r.groupId, r.kind, r.preview].join(" ").toLowerCase().indexOf(q) >= 0;
        });
      }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnuniq-row"; tr.dataset.rowId = r.rowId; tr.dataset.index = String(r.index); tr.dataset.kept = String(r.keptIndex); tr.dataset.groupId = r.groupId; tr.dataset.kind = r.kind;
        var idx = document.createElement("td"); idx.className = "ws-xnuniq-index"; idx.dataset.label = "原位置"; idx.textContent = String(r.index); tr.appendChild(idx);
        var kept = document.createElement("td"); kept.className = "ws-xnuniq-kept"; kept.dataset.label = "保留位置"; kept.textContent = String(r.keptIndex); tr.appendChild(kept);
        var gid = document.createElement("td"); gid.className = "ws-xnuniq-groupid"; gid.dataset.label = "组"; var gcode = document.createElement("code"); gcode.textContent = r.groupId; gid.appendChild(gcode); tr.appendChild(gid);
        var kd = document.createElement("td"); kd.className = "ws-xnuniq-kind"; kd.dataset.label = "类型"; kd.textContent = r.kind; tr.appendChild(kd);
        var pv = document.createElement("td"); pv.className = "ws-xnuniq-preview"; pv.dataset.label = "值预览"; var pcode = document.createElement("code"); pcode.textContent = r.preview; pv.appendChild(pcode); tr.appendChild(pv);
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions"; actions.dataset.label = "操作"; var posButton = document.createElement("button"); posButton.type = "button"; posButton.dataset.xnuniqPos = r.rowId; posButton.textContent = "复制位置"; posButton.setAttribute("aria-label", "复制第 " + r.index + " 项位置（保留在第 " + r.keptIndex + " 项）"); actions.appendChild(posButton); tr.appendChild(actions); return tr;
      }
      function render() {
        matched = filtered(); var shown = Math.min(limit, matched.length);
        var fragment = document.createDocumentFragment(); for (var i = 0; i < shown; i++) fragment.appendChild(makeRow(matched[i]));
        tbody.replaceChildren(fragment); box.dataset.matches = String(matched.length); box.dataset.shown = String(shown);
        status.textContent = !allRows.length ? "没有删除任何元素" : (matched.length ? "显示 " + shown + " / " + matched.length + " 个匹配位置（全部重复位置 " + allRows.length + "）" : "没有可导出的重复位置：当前筛选为 0 个重复位置");
        empty.hidden = !(matched.length === 0 && allRows.length > 0);
        more.hidden = shown >= matched.length; more.textContent = "再显示 300 条（剩余 " + Math.max(0, matched.length - shown) + "）";
        exportButton.disabled = matched.length === 0; exportButton.setAttribute("aria-disabled", matched.length === 0 ? "true" : "false");
        search.disabled = allRows.length === 0; clear.disabled = allRows.length === 0; groupSelect.disabled = allRows.length === 0;
        jsonButton.disabled = false; jsonButton.setAttribute("aria-disabled", "false"); keptButton.disabled = false; keptButton.setAttribute("aria-disabled", "false");
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      groupSelect.addEventListener("change", function () { group = groupSelect.value; limit = PAGE; render(); });
      clear.addEventListener("click", function () { query = ""; search.value = ""; limit = PAGE; render(); search.focus(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      jsonButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); copyText(raw, "已复制 JSON"); });
      keptButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); var at = raw.indexOf("\n"); copyText(at >= 0 ? raw.slice(at + 1) : raw, "已复制 JSON"); });
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnuniq-pos]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnuniqPos; }); if (row) copyText(row.index + "→" + row.keptIndex, "已复制位置"); });
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      exportButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); if (!matched.length) { if (msg) msg.textContent = "没有可导出的重复位置"; return; } var lines = ["index\tkeptIndex\tgroupId\tkind\tpreview"]; matched.forEach(function (r) { lines.push([r.index, r.keptIndex, r.groupId, r.kind, r.preview].map(tsvCell).join("\t")); }); copyText(lines.join("\n"), "已导出筛选 TSV"); });
      render();
    }

    function renderJsonJsonlShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      var dirText = meta.dir === "toArray" ? "JSON Lines → 数组" : "数组 → JSON Lines";
      var linesText = meta.dir === "toArray" ? (Number(st.physicalLines || 0) + " 行（空行 " + Number(st.blankLines || 0) + "）") : (Number(st.records || 0) + " 行");
      return '<div class="ws-xnpaths ws-xnjsonl" data-total="' + Number(st.records || 0) + '" data-dir="' + esc(meta.dir || "") + '" data-matches="0" data-shown="0">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与逐记录账本</h3><p>数组转行按每项一行，行转数组按每个非空行一行；严格解析保留数字原文与成员顺序，空行忽略但保留物理行号。</p></div><span class="ws-xnpaths-tag">双向识别 · 原文数字</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>方向</dt><b data-xnjsonl-stat="dir">' + esc(dirText) + '</b></div><div><dt>记录</dt><b data-xnjsonl-stat="records">' + Number(st.records || 0) + '</b></div><div><dt>行数</dt><b data-xnjsonl-stat="lines">' + esc(linesText) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnjsonl-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnjsonl-raw"><h4>完整结果</h4><pre class="result-code"><code data-xnjsonl-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><label class="ws-xnpaths-search"><span>搜索记录、类型或预览</span><input type="search" data-xnjsonl-search placeholder="例如 L00001、object、i" autocomplete="off"></label><button type="button" class="ghost" data-xnjsonl-clear>清空搜索</button><button type="button" class="ghost" data-xnjsonl-payload-copy>复制内容</button><button type="button" class="ghost ws-xnpaths-export" data-xnjsonl-export>复制筛选 TSV</button></div>' +
        '<p class="ws-xnpaths-status" data-xnjsonl-status aria-live="polite"></p>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnjsonl-table"><caption>数组转行每项一行；行转数组每个非空行一行；位置为数组下标或原始物理行号</caption><thead><tr><th scope="col">记录</th><th scope="col">位置</th><th scope="col">类型</th><th scope="col">字符数</th><th scope="col">值预览</th><th scope="col">操作</th></tr></thead><tbody data-xnjsonl-rows></tbody></table></div>' +
        '<p class="ws-xnpaths-empty" data-xnjsonl-empty hidden><strong>没有匹配的记录</strong><span>清空搜索可恢复全部记录；完整转换结果与复制结果不受筛选影响。</span></p>' +
        '<button type="button" class="ghost ws-xnpaths-more" data-xnjsonl-more hidden>再显示 300 条</button>' +
        '<p class="ws-xnpaths-note">TSV 表头 rowId / pos / kind / chars / text；导出当前搜索筛选后的全部行，不受分批显示限制；预览按 UTF-16 最多 80 码元截断。</p></div>';
    }
    function mountJsonJsonl(raw, meta) {
      var box = card.querySelector(".ws-xnjsonl"); if (!box) return;
      var allRows = meta.rows, PAGE = 300, query = "", limit = PAGE, matched = [];
      var tbody = box.querySelector("[data-xnjsonl-rows]"), search = box.querySelector("[data-xnjsonl-search]"), clear = box.querySelector("[data-xnjsonl-clear]"), exportButton = box.querySelector("[data-xnjsonl-export]"), payloadButton = box.querySelector("[data-xnjsonl-payload-copy]"), more = box.querySelector("[data-xnjsonl-more]"), status = box.querySelector("[data-xnjsonl-status]"), empty = box.querySelector("[data-xnjsonl-empty]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function filtered() { var q = query.trim().toLowerCase(); return q ? allRows.filter(function (r) { return [r.rowId, r.pos, r.kind, r.preview].join(" ").toLowerCase().indexOf(q) >= 0; }) : allRows; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnjsonl-row"; tr.dataset.rowId = r.rowId; tr.dataset.pos = String(r.pos); tr.dataset.kind = r.kind; tr.dataset.chars = String(r.chars);
        var rid = document.createElement("td"); rid.className = "ws-xnjsonl-rowid"; rid.dataset.label = "记录"; var ridCode = document.createElement("code"); ridCode.textContent = r.rowId; rid.appendChild(ridCode); tr.appendChild(rid);
        var pos = document.createElement("td"); pos.className = "ws-xnjsonl-pos"; pos.dataset.label = "位置"; pos.textContent = String(r.pos); tr.appendChild(pos);
        var kd = document.createElement("td"); kd.className = "ws-xnjsonl-kind"; kd.dataset.label = "类型"; kd.textContent = r.kind; tr.appendChild(kd);
        var ch = document.createElement("td"); ch.className = "ws-xnjsonl-chars"; ch.dataset.label = "字符数"; ch.textContent = String(r.chars); tr.appendChild(ch);
        var pv = document.createElement("td"); pv.className = "ws-xnjsonl-preview"; pv.dataset.label = "值预览"; var pcode = document.createElement("code"); pcode.textContent = r.preview; pv.appendChild(pcode); tr.appendChild(pv);
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions"; actions.dataset.label = "操作"; var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnjsonlPos = r.rowId; btn.textContent = "复制记录"; btn.setAttribute("aria-label", "复制第 " + r.pos + " 条记录"); actions.appendChild(btn); tr.appendChild(actions); return tr;
      }
      function render() {
        matched = filtered(); var shown = Math.min(limit, matched.length);
        var fragment = document.createDocumentFragment(); for (var i = 0; i < shown; i++) fragment.appendChild(makeRow(matched[i]));
        tbody.replaceChildren(fragment); box.dataset.matches = String(matched.length); box.dataset.shown = String(shown);
        status.textContent = !allRows.length ? "没有可导出的记录" : (matched.length ? "显示 " + shown + " / " + matched.length + " 条记录（全部 " + allRows.length + " 条）" : "没有可导出的记录：当前筛选为 0 条");
        empty.hidden = !(matched.length === 0 && allRows.length > 0);
        more.hidden = shown >= matched.length; more.textContent = "再显示 300 条（剩余 " + Math.max(0, matched.length - shown) + "）";
        exportButton.disabled = matched.length === 0; exportButton.setAttribute("aria-disabled", matched.length === 0 ? "true" : "false");
        search.disabled = allRows.length === 0; clear.disabled = allRows.length === 0;
        payloadButton.disabled = false; payloadButton.setAttribute("aria-disabled", "false");
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      clear.addEventListener("click", function () { query = ""; search.value = ""; limit = PAGE; render(); search.focus(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      payloadButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); var at = raw.indexOf("\n"); copyText(at >= 0 ? raw.slice(at + 1) : "", "已复制内容"); });
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnjsonl-pos]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnjsonlPos; }); if (row) copyText(row.text, "已复制记录"); });
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      exportButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); if (!matched.length) { if (msg) msg.textContent = "没有可导出的记录"; return; } var lines = ["rowId\tpos\tkind\tchars\ttext"]; matched.forEach(function (r) { lines.push([r.rowId, r.pos, r.kind, r.chars, r.text].map(tsvCell).join("\t")); }); copyText(lines.join("\n"), "已导出筛选 TSV"); });
      render();
    }

    function renderJsonPtrShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnjsonptr" data-total="' + Number(st.segments || 0) + '" data-matches="0" data-shown="0">' +
        '<div class="ws-xnpaths-head"><div><h3>取值结果与路径步骤</h3><p>首行 Pointer 以 / 分隔层级并支持 ~0/~1 转义；空或 / 取整份 JSON。严格解析保留数字原文与成员顺序。</p></div><span class="ws-xnpaths-tag">RFC6901 · 步骤账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>指针</dt><b data-xnjsonptr-stat="pointer">' + esc(st.pointer || "/") + '</b></div><div><dt>结果类型</dt><b data-xnjsonptr-stat="resultKind">' + esc(st.resultKind || "") + '</b></div><div><dt>步数</dt><b data-xnjsonptr-stat="segments">' + Number(st.segments || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnjsonptr-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnjsonptr-raw"><h4>完整结果</h4><pre class="result-code"><code data-xnjsonptr-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><label class="ws-xnpaths-search"><span>搜索步骤、解码值或类型</span><input type="search" data-xnjsonptr-search placeholder="例如 S00001、array、users" autocomplete="off"></label><button type="button" class="ghost" data-xnjsonptr-clear>清空搜索</button><button type="button" class="ghost" data-xnjsonptr-payload-copy>复制内容</button><button type="button" class="ghost ws-xnpaths-export" data-xnjsonptr-export>复制筛选 TSV</button></div>' +
        '<p class="ws-xnpaths-status" data-xnjsonptr-status aria-live="polite"></p>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnjsonptr-table"><caption>每个 Pointer 步骤一行；原始段为未解码输入，解码值为 ~0/~1 还原后的键或下标，累计路径可复制复用</caption><thead><tr><th scope="col">步骤</th><th scope="col">原始段</th><th scope="col">解码值</th><th scope="col">累计路径</th><th scope="col">类型</th><th scope="col">字符数</th><th scope="col">值预览</th><th scope="col">操作</th></tr></thead><tbody data-xnjsonptr-rows></tbody></table></div>' +
        '<p class="ws-xnpaths-empty" data-xnjsonptr-empty hidden><strong>没有匹配的步骤</strong><span>清空搜索可恢复全部步骤；完整结果与复制结果不受筛选影响。</span></p>' +
        '<button type="button" class="ghost ws-xnpaths-more" data-xnjsonptr-more hidden>再显示 300 条</button>' +
        '<p class="ws-xnpaths-note">TSV 表头 step / raw / decoded / pointer / kind / chars / preview；导出当前搜索筛选后的全部行，不受分批显示限制；预览按 UTF-16 最多 80 码元截断。</p></div>';
    }
    function mountJsonPtr(raw, meta) {
      var box = card.querySelector(".ws-xnjsonptr"); if (!box) return;
      var allRows = meta.rows, PAGE = 300, query = "", limit = PAGE, matched = [];
      var tbody = box.querySelector("[data-xnjsonptr-rows]"), search = box.querySelector("[data-xnjsonptr-search]"), clear = box.querySelector("[data-xnjsonptr-clear]"), exportButton = box.querySelector("[data-xnjsonptr-export]"), payloadButton = box.querySelector("[data-xnjsonptr-payload-copy]"), more = box.querySelector("[data-xnjsonptr-more]"), status = box.querySelector("[data-xnjsonptr-status]"), empty = box.querySelector("[data-xnjsonptr-empty]");
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function filtered() { var q = query.trim().toLowerCase(); if (!q) return allRows; return allRows.filter(function (r) { return [r.rowId, r.step, r.raw, r.decoded, r.pointer, r.kind, r.preview].join(" ").toLowerCase().indexOf(q) >= 0; }); }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnjsonptr-row"; tr.dataset.rowId = r.rowId; tr.dataset.step = String(r.step); tr.dataset.kind = r.kind; tr.dataset.chars = String(r.chars);
        tr.appendChild(cell("td", "ws-xnjsonptr-step", "步骤", String(r.step), false));
        tr.appendChild(cell("td", "ws-xnjsonptr-rawcell", "原始段", r.raw, true));
        tr.appendChild(cell("td", "ws-xnjsonptr-decoded", "解码值", r.decoded, true));
        tr.appendChild(cell("td", "ws-xnjsonptr-pointer", "累计路径", r.pointer, true));
        tr.appendChild(cell("td", "ws-xnjsonptr-kind", "类型", r.kind, false));
        tr.appendChild(cell("td", "ws-xnjsonptr-chars", "字符数", String(r.chars), false));
        tr.appendChild(cell("td", "ws-xnjsonptr-preview", "值预览", r.preview, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnjsonptrPos = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制第 " + r.step + " 步路径"); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      function render() {
        matched = filtered(); var shown = Math.min(limit, matched.length);
        var fragment = document.createDocumentFragment(); for (var i = 0; i < shown; i++) fragment.appendChild(makeRow(matched[i]));
        tbody.replaceChildren(fragment); box.dataset.matches = String(matched.length); box.dataset.shown = String(shown);
        status.textContent = !allRows.length ? "没有可导出的步骤" : (matched.length ? "显示 " + shown + " / " + matched.length + " 条步骤（全部 " + allRows.length + " 条）" : "没有可导出的步骤：当前筛选为 0 条");
        empty.hidden = !(matched.length === 0 && allRows.length > 0);
        more.hidden = shown >= matched.length; more.textContent = "再显示 300 条（剩余 " + Math.max(0, matched.length - shown) + "）";
        exportButton.disabled = matched.length === 0; exportButton.setAttribute("aria-disabled", matched.length === 0 ? "true" : "false");
        search.disabled = allRows.length === 0; clear.disabled = allRows.length === 0;
        payloadButton.disabled = false; payloadButton.setAttribute("aria-disabled", "false");
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      clear.addEventListener("click", function () { query = ""; search.value = ""; limit = PAGE; render(); search.focus(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      payloadButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); var at = raw.indexOf("\n"); copyText(at >= 0 ? raw.slice(at + 1) : "", "已复制内容"); });
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnjsonptr-pos]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnjsonptrPos; }); if (row) copyText(row.pointer, "已复制路径"); });
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      exportButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); if (!matched.length) { if (msg) msg.textContent = "没有可导出的步骤"; return; } var lines = ["step\traw\tdecoded\tpointer\tkind\tchars\tpreview"]; matched.forEach(function (r) { lines.push([r.step, r.raw, r.decoded, r.pointer, r.kind, r.chars, r.preview].map(tsvCell).join("\t")); }); copyText(lines.join("\n"), "已导出筛选 TSV"); });
      render();
    }

    function renderJsonPickKeysShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnpickkeys" data-total="' + Number(st.kept || 0) + '" data-matches="0" data-shown="0">' +
        '<div class="ws-xnpaths-head"><div><h3>裁剪结果与成员账本</h3><p>白名单键递归保留，未命中的对象成员整棵子树裁剪；路径为 RFC6901 格式（~0/~1 转义），删除的成员不再递归。</p></div><span class="ws-xnpaths-tag">白名单 · 成员账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>保留键</dt><b data-xnpickkeys-stat="keys"></b></div><div><dt>保留</dt><b data-xnpickkeys-stat="kept">' + Number(st.kept || 0) + '</b></div><div><dt>删除</dt><b data-xnpickkeys-stat="dropped">' + Number(st.dropped || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnpickkeys-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnpickkeys-raw"><h4>裁剪后的 JSON</h4><pre class="result-code"><code data-xnpickkeys-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><label class="ws-xnpaths-search"><span>搜索路径、键或类型</span><input type="search" data-xnpickkeys-search placeholder="例如 /name、drop、string" autocomplete="off"></label><button type="button" class="ghost" data-xnpickkeys-clear>清空搜索</button><button type="button" class="ghost" data-xnpickkeys-compact-copy>复制紧凑 JSON</button><button type="button" class="ghost ws-xnpaths-export" data-xnpickkeys-export>复制筛选 TSV</button></div>' +
        '<p class="ws-xnpaths-status" data-xnpickkeys-status aria-live="polite"></p>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnpickkeys-table"><caption>每个被检查的对象成员一行；路径为 RFC6901 格式（~0/~1 转义），动作记录保留或删除，删除的成员不再递归</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">键</th><th scope="col">动作</th><th scope="col">类型</th><th scope="col">字符数</th><th scope="col">值预览</th><th scope="col">操作</th></tr></thead><tbody data-xnpickkeys-rows></tbody></table></div>' +
        '<p class="ws-xnpaths-empty" data-xnpickkeys-empty hidden><strong>没有匹配的成员</strong><span>清空搜索可恢复全部成员；裁剪结果与复制结果不受筛选影响。</span></p>' +
        '<button type="button" class="ghost ws-xnpaths-more" data-xnpickkeys-more hidden>再显示 300 条</button>' +
        '<p class="ws-xnpaths-note">TSV 表头 rowId / path / key / action / kind / chars / preview；导出当前搜索筛选后的全部行，不受分批显示限制；预览按 UTF-16 最多 80 码元截断。</p></div>';
    }
    function compactJsonText(s) {
      var out = "", inStr = false, esc = false;
      for (var i = 0; i < s.length; i++) { var ch = s[i]; if (inStr) { out += ch; if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; continue; } if (ch === '"') { inStr = true; out += ch; continue; } if (ch === " " || ch === "\n" || ch === "\r" || ch === "\t") continue; out += ch; }
      return out;
    }
    function mountJsonPickKeys(raw, meta) {
      var box = card.querySelector(".ws-xnpickkeys"); if (!box) return;
      var allRows = meta.rows, PAGE = 300, query = "", limit = PAGE, matched = [];
      var tbody = box.querySelector("[data-xnpickkeys-rows]"), search = box.querySelector("[data-xnpickkeys-search]"), clear = box.querySelector("[data-xnpickkeys-clear]"), exportButton = box.querySelector("[data-xnpickkeys-export]"), compactButton = box.querySelector("[data-xnpickkeys-compact-copy]"), more = box.querySelector("[data-xnpickkeys-more]"), status = box.querySelector("[data-xnpickkeys-status]"), empty = box.querySelector("[data-xnpickkeys-empty]");
      var srcField = document.getElementById("ff_value"), srcVal = srcField ? String(srcField.value || "") : "";
      var keyText = "";
      if (srcVal.length && srcVal.charCodeAt(0) === 0xFEFF) srcVal = srcVal.slice(1);
      var nlAt = srcVal.indexOf("\n");
      if (nlAt >= 0) {
        var kl = srcVal.slice(0, nlAt); if (kl.slice(-1) === "\r") kl = kl.slice(0, -1); kl = kl.replace(/^[ \t\r]+|[ \t\r]+$/g, "");
        var seen = new Set(), list = [];
        kl.split(/[,，]/).forEach(function (part) { var k = part.replace(/^[ \t\r]+|[ \t\r]+$/g, ""); if (k && !seen.has(k)) { seen.add(k); list.push(k); } });
        keyText = list.join(", ");
      }
      var keysNode = box.querySelector('[data-xnpickkeys-stat="keys"]'); if (keysNode) keysNode.textContent = keyText;
      var compactRaw = compactJsonText(raw);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function filtered() { var q = query.trim().toLowerCase(); if (!q) return allRows; return allRows.filter(function (r) { return [r.rowId, r.path, r.key, r.action, r.kind, r.preview].join(" ").toLowerCase().indexOf(q) >= 0; }); }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnpickkeys-row"; tr.dataset.rowId = r.rowId; tr.dataset.action = r.action; tr.dataset.kind = r.kind; tr.dataset.chars = String(r.chars);
        tr.appendChild(cell("td", "ws-xnpickkeys-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnpickkeys-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnpickkeys-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnpickkeys-action", "动作", r.action, false));
        tr.appendChild(cell("td", "ws-xnpickkeys-kind", "类型", r.kind, false));
        tr.appendChild(cell("td", "ws-xnpickkeys-chars", "字符数", String(r.chars), false));
        tr.appendChild(cell("td", "ws-xnpickkeys-preview", "值预览", r.preview, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnpickkeysPos = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      function render() {
        matched = filtered(); var shown = Math.min(limit, matched.length);
        var fragment = document.createDocumentFragment(); for (var i = 0; i < shown; i++) fragment.appendChild(makeRow(matched[i]));
        tbody.replaceChildren(fragment); box.dataset.matches = String(matched.length); box.dataset.shown = String(shown);
        status.textContent = !allRows.length ? "没有可导出的成员" : (matched.length ? "显示 " + shown + " / " + matched.length + " 条成员（全部 " + allRows.length + " 条）" : "没有可导出的成员：当前筛选为 0 条");
        empty.hidden = !(matched.length === 0 && allRows.length > 0);
        more.hidden = shown >= matched.length; more.textContent = "再显示 300 条（剩余 " + Math.max(0, matched.length - shown) + "）";
        exportButton.disabled = matched.length === 0; exportButton.setAttribute("aria-disabled", matched.length === 0 ? "true" : "false");
        search.disabled = allRows.length === 0; clear.disabled = allRows.length === 0;
        compactButton.disabled = false; compactButton.setAttribute("aria-disabled", "false");
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      clear.addEventListener("click", function () { query = ""; search.value = ""; limit = PAGE; render(); search.focus(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      compactButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); copyText(compactRaw, "已复制紧凑 JSON"); });
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnpickkeys-pos]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnpickkeysPos; }); if (row) copyText(row.path, "已复制路径"); });
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      exportButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); if (!matched.length) { if (msg) msg.textContent = "没有可导出的成员"; return; } var lines = ["rowId\tpath\tkey\taction\tkind\tchars\tpreview"]; matched.forEach(function (r) { lines.push([r.rowId, r.path, r.key, r.action, r.kind, r.chars, r.preview].map(tsvCell).join("\t")); }); copyText(lines.join("\n"), "已导出筛选 TSV"); });
      render();
    }

    function renderJsonDropKeysShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xndropkeys" data-total="' + Number(st.kept || 0) + '" data-matches="0" data-shown="0">' +
        '<div class="ws-xnpaths-head"><div><h3>删除结果与成员账本</h3><p>按黑名单递归删除键并计数，删除的成员整棵子树不再递归；路径为 RFC6901 格式（~0/~1 转义），严格解析保留数字原文与成员顺序。</p></div><span class="ws-xnpaths-tag">黑名单 · 成员账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>删除键</dt><b data-xndropkeys-stat="keys"></b></div><div><dt>保留</dt><b data-xndropkeys-stat="kept">' + Number(st.kept || 0) + '</b></div><div><dt>删除</dt><b data-xndropkeys-stat="dropped">' + Number(st.dropped || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xndropkeys-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xndropkeys-raw"><h4>删除后的 JSON</h4><pre class="result-code"><code data-xndropkeys-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><label class="ws-xnpaths-search"><span>搜索路径、键或类型</span><input type="search" data-xndropkeys-search placeholder="例如 /name、drop、string" autocomplete="off"></label><button type="button" class="ghost" data-xndropkeys-clear>清空搜索</button><button type="button" class="ghost" data-xndropkeys-compact-copy>复制紧凑 JSON</button><button type="button" class="ghost ws-xnpaths-export" data-xndropkeys-export>复制筛选 TSV</button></div>' +
        '<p class="ws-xnpaths-status" data-xndropkeys-status aria-live="polite"></p>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xndropkeys-table"><caption>每个被检查的对象成员一行；路径为 RFC6901 格式（~0/~1 转义），动作记录保留或删除，删除的成员不再递归</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">键</th><th scope="col">动作</th><th scope="col">类型</th><th scope="col">字符数</th><th scope="col">值预览</th><th scope="col">操作</th></tr></thead><tbody data-xndropkeys-rows></tbody></table></div>' +
        '<p class="ws-xnpaths-empty" data-xndropkeys-empty hidden><strong>没有匹配的成员</strong><span>清空搜索可恢复全部成员；删除结果与复制结果不受筛选影响。</span></p>' +
        '<button type="button" class="ghost ws-xnpaths-more" data-xndropkeys-more hidden>再显示 300 条</button>' +
        '<p class="ws-xnpaths-note">TSV 表头 rowId / path / key / action / kind / chars / preview；导出当前搜索筛选后的全部行，不受分批显示限制；预览按 UTF-16 最多 80 码元截断。</p></div>';
    }
    function mountJsonDropKeys(raw, meta) {
      var box = card.querySelector(".ws-xndropkeys"); if (!box) return;
      var allRows = meta.rows, PAGE = 300, query = "", limit = PAGE, matched = [];
      var tbody = box.querySelector("[data-xndropkeys-rows]"), search = box.querySelector("[data-xndropkeys-search]"), clear = box.querySelector("[data-xndropkeys-clear]"), exportButton = box.querySelector("[data-xndropkeys-export]"), compactButton = box.querySelector("[data-xndropkeys-compact-copy]"), more = box.querySelector("[data-xndropkeys-more]"), status = box.querySelector("[data-xndropkeys-status]"), empty = box.querySelector("[data-xndropkeys-empty]");
      var srcField = document.getElementById("ff_value"), srcVal = srcField ? String(srcField.value || "") : "";
      var keyText = "";
      if (srcVal.length && srcVal.charCodeAt(0) === 0xFEFF) srcVal = srcVal.slice(1);
      var nlAt = srcVal.indexOf("\n");
      if (nlAt >= 0) {
        var kl = srcVal.slice(0, nlAt); if (kl.slice(-1) === "\r") kl = kl.slice(0, -1); kl = kl.replace(/^[ \t\r]+|[ \t\r]+$/g, "");
        var seen = new Set(), list = [];
        kl.split(/[,，]/).forEach(function (part) { var k = part.replace(/^[ \t\r]+|[ \t\r]+$/g, ""); if (k && !seen.has(k)) { seen.add(k); list.push(k); } });
        keyText = list.join(", ");
      }
      var keysNode = box.querySelector('[data-xndropkeys-stat="keys"]'); if (keysNode) keysNode.textContent = keyText;
      var rawJson = raw, footAt = raw.lastIndexOf("\n\n删除键 ");
      if (footAt >= 0) rawJson = raw.slice(0, footAt);
      var compactRaw = compactJsonText(rawJson);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function filtered() { var q = query.trim().toLowerCase(); if (!q) return allRows; return allRows.filter(function (r) { return [r.rowId, r.path, r.key, r.action, r.kind, r.preview].join(" ").toLowerCase().indexOf(q) >= 0; }); }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xndropkeys-row"; tr.dataset.rowId = r.rowId; tr.dataset.action = r.action; tr.dataset.kind = r.kind; tr.dataset.chars = String(r.chars);
        tr.appendChild(cell("td", "ws-xndropkeys-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xndropkeys-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xndropkeys-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xndropkeys-action", "动作", r.action, false));
        tr.appendChild(cell("td", "ws-xndropkeys-kind", "类型", r.kind, false));
        tr.appendChild(cell("td", "ws-xndropkeys-chars", "字符数", String(r.chars), false));
        tr.appendChild(cell("td", "ws-xndropkeys-preview", "值预览", r.preview, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xndropkeysPos = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      function render() {
        matched = filtered(); var shown = Math.min(limit, matched.length);
        var fragment = document.createDocumentFragment(); for (var i = 0; i < shown; i++) fragment.appendChild(makeRow(matched[i]));
        tbody.replaceChildren(fragment); box.dataset.matches = String(matched.length); box.dataset.shown = String(shown);
        status.textContent = !allRows.length ? "没有可导出的成员" : (matched.length ? "显示 " + shown + " / " + matched.length + " 条成员（全部 " + allRows.length + " 条）" : "没有可导出的成员：当前筛选为 0 条");
        empty.hidden = !(matched.length === 0 && allRows.length > 0);
        more.hidden = shown >= matched.length; more.textContent = "再显示 300 条（剩余 " + Math.max(0, matched.length - shown) + "）";
        exportButton.disabled = matched.length === 0; exportButton.setAttribute("aria-disabled", matched.length === 0 ? "true" : "false");
        search.disabled = allRows.length === 0; clear.disabled = allRows.length === 0;
        compactButton.disabled = false; compactButton.setAttribute("aria-disabled", "false");
      }
      search.addEventListener("input", function () { query = search.value; limit = PAGE; render(); });
      clear.addEventListener("click", function () { query = ""; search.value = ""; limit = PAGE; render(); search.focus(); });
      more.addEventListener("click", function () { limit += PAGE; render(); });
      compactButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); copyText(compactRaw, "已复制紧凑 JSON"); });
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xndropkeys-pos]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xndropkeysPos; }); if (row) copyText(row.path, "已复制路径"); });
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      exportButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); if (!matched.length) { if (msg) msg.textContent = "没有可导出的成员"; return; } var lines = ["rowId\tpath\tkey\taction\tkind\tchars\tpreview"]; matched.forEach(function (r) { lines.push([r.rowId, r.path, r.key, r.action, r.kind, r.chars, r.preview].map(tsvCell).join("\t")); }); copyText(lines.join("\n"), "已导出筛选 TSV"); });
      render();
    }

    function renderJsonBase64Shell(raw, meta) {
      if (!meta || !Array.isArray(meta.steps) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnbase64">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与步骤账本</h3><p>首行指定 encode 或 decode；encode 严格解析 JSON 并保留数字原文与成员顺序，decode 校验标准 Base64 与 UTF-8，JSON 自动美化、纯文本原样返回。</p></div><span class="ws-xnpaths-tag">编码 · 转换步骤</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>模式</dt><b data-xnbase64-stat="mode"></b></div><div><dt>输入 / 输出字符</dt><b data-xnbase64-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div><div><dt>字节数</dt><b data-xnbase64-stat="bytes">' + Number(st.byteLength || 0) + '</b></div><div><dt>填充（=）</dt><b data-xnbase64-stat="padding">' + Number(st.padding || 0) + ' 个 =</b></div></dl>' +
        '<div class="ws-xnbase64-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnbase64-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnbase64-export>复制步骤 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnbase64-table"><caption>每次转换固定四步：模式识别、严格解析或 Base64 校验、UTF-8 编码或解码、结果识别；明细记录字符数用于核对转换过程</caption><thead><tr><th scope="col">步骤</th><th scope="col">阶段</th><th scope="col">明细</th><th scope="col">字符数</th></tr></thead><tbody data-xnbase64-rows></tbody></table></div></div>';
    }
    function mountJsonBase64(raw, meta) {
      var box = card.querySelector(".ws-xnbase64"); if (!box) return;
      var stats = meta.stats || {}, allSteps = meta.steps || [];
      var tbody = box.querySelector("[data-xnbase64-rows]"), exportButton = box.querySelector("[data-xnbase64-export]");
      var modeNode = box.querySelector('[data-xnbase64-stat="mode"]'); if (modeNode) modeNode.textContent = String(stats.mode || "");
      var charsNode = box.querySelector('[data-xnbase64-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      var bytesNode = box.querySelector('[data-xnbase64-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.byteLength || 0));
      var paddingNode = box.querySelector('[data-xnbase64-stat="padding"]'); if (paddingNode) paddingNode.textContent = Number(stats.padding || 0) + " 个 =";
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnbase64-row"; tr.dataset.stepId = r.stepId;
        tr.appendChild(cell("td", "ws-xnbase64-step", "步骤", r.stepId, true));
        tr.appendChild(cell("td", "ws-xnbase64-stage", "阶段", r.stage, false));
        tr.appendChild(cell("td", "ws-xnbase64-detail", "明细", r.detail, false));
        tr.appendChild(cell("td", "ws-xnbase64-chars", "字符数", String(r.chars), false));
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allSteps.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = false; exportButton.setAttribute("aria-disabled", "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        var lines = ["stepId\tstage\tdetail\tchars"];
        allSteps.forEach(function (r) { lines.push([r.stepId, r.stage, r.detail, r.chars].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出步骤 TSV");
      });
    }

    function renderJsonGroupByShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xngroupby">' +
        '<div class="ws-xnpaths-head"><div><h3>分组结果与分组账本</h3><p>按点分路径把数组分组，缺失路径或标量项记为 undefined；严格解析保留数字原文与成员顺序，组名按首次出现顺序输出，数字组名保留原文。</p></div><span class="ws-xnpaths-tag">分组 · 组账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>分组键</dt><b data-xngroupby-stat="key"></b></div><div><dt>分组数</dt><b data-xngroupby-stat="groups">' + Number(st.groups || 0) + '</b></div><div><dt>成员数</dt><b data-xngroupby-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xngroupby-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xngroupby-raw"><h4>分组后的 JSON</h4><pre class="result-code"><code data-xngroupby-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xngroupby-export>复制分组 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xngroupby-table"><caption>每个分组一行；组名按首次出现顺序，索引为该组元素在原数组中的 0 基下标（半角逗号分隔）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">成员数</th><th scope="col">索引</th><th scope="col">操作</th></tr></thead><tbody data-xngroupby-rows></tbody></table></div></div>';
    }
    function mountJsonGroupBy(raw, meta) {
      var box = card.querySelector(".ws-xngroupby"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xngroupby-rows]"), exportButton = box.querySelector("[data-xngroupby-export]");
      var keyNode = box.querySelector('[data-xngroupby-stat="key"]'); if (keyNode) keyNode.textContent = String(stats.keyPath || "");
      var groupsNode = box.querySelector('[data-xngroupby-stat="groups"]'); if (groupsNode) groupsNode.textContent = String(Number(stats.groups || 0));
      var itemsNode = box.querySelector('[data-xngroupby-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var charsNode = box.querySelector('[data-xngroupby-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xngroupby-row"; tr.dataset.rowId = r.rowId; tr.dataset.count = String(r.count);
        tr.appendChild(cell("td", "ws-xngroupby-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xngroupby-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xngroupby-count", "成员数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xngroupby-indices", "索引", r.indices, false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xngroupby-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xngroupbyPos = r.rowId; btn.textContent = "复制键"; btn.setAttribute("aria-label", "复制键 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xngroupby-pos]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xngroupbyPos; }); if (row) copyText(row.key, "已复制键"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的分组"; return; }
        var lines = ["rowId\tkey\tcount\tindices"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.count, r.indices].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出分组 TSV");
      });
    }

    function renderJsonAggregateShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnaggregate">' +
        '<div class="ws-xnpaths-head"><div><h3>聚合结果与分组账本</h3><p>按分组键与数值键聚合：仅有限 JSON number 计入，缺失/字符串/布尔/null 忽略；count 统计组内全部成员；严格解析保留数字原文与成员顺序，组名按首次出现顺序输出。</p></div><span class="ws-xnpaths-tag">聚合 · 组账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>分组键</dt><b data-xnaggregate-stat="key"></b></div><div><dt>数值键</dt><b data-xnaggregate-stat="valueKey"></b></div><div><dt>操作</dt><b data-xnaggregate-stat="op"></b></div><div><dt>输入 / 输出字符</dt><b data-xnaggregate-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnaggregate-raw"><h4>聚合结果</h4><pre class="result-code"><code data-xnaggregate-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnaggregate-export>复制分组 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnaggregate-table"><caption>每个分组一行；组名按首次出现顺序，成员数为组内全部元素，数值数为有效有限数字元素，结果为聚合标量（无有效数值显示 null）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">成员数</th><th scope="col">数值数</th><th scope="col">结果</th><th scope="col">操作</th></tr></thead><tbody data-xnaggregate-rows></tbody></table></div></div>';
    }
    function mountJsonAggregate(raw, meta) {
      var box = card.querySelector(".ws-xnaggregate"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnaggregate-rows]"), exportButton = box.querySelector("[data-xnaggregate-export]");
      var keyNode = box.querySelector('[data-xnaggregate-stat="key"]'); if (keyNode) keyNode.textContent = String(stats.groupKey || "");
      var valNode = box.querySelector('[data-xnaggregate-stat="valueKey"]'); if (valNode) valNode.textContent = String(stats.valueKey || "");
      var opNode = box.querySelector('[data-xnaggregate-stat="op"]'); if (opNode) opNode.textContent = String(stats.op || "");
      var charsNode = box.querySelector('[data-xnaggregate-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnaggregate-row"; tr.dataset.rowId = r.rowId;
        tr.appendChild(cell("td", "ws-xnaggregate-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnaggregate-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnaggregate-count", "成员数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xnaggregate-numeric", "数值数", String(r.numeric), false));
        tr.appendChild(cell("td", "ws-xnaggregate-result", "结果", r.result, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnaggregate-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnaggregatePos = r.rowId; btn.textContent = "复制键"; btn.setAttribute("aria-label", "复制键 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnaggregate-pos]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnaggregatePos; }); if (row) copyText(row.key, "已复制键"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的分组"; return; }
        var lines = ["rowId\tkey\tcount\tnumeric\tresult"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.count, r.numeric, r.result].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出分组 TSV");
      });
    }

    function renderJsonPatchShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      var modeText = st.mode === "apply" ? "应用补丁" : "生成补丁";
      return '<div class="ws-xnpaths ws-xnjsonpatch">' +
        '<div class="ws-xnpaths-head"><div><h3>补丁结果与操作账本</h3><p>生成补丁：两版 JSON 用单独一行 --- 分隔，数组按位置逐项比较；应用补丁：原 JSON 与补丁数组用单独一行 --- patch --- 分隔，支持 add/remove/replace/move/copy/test，全部成功才输出，失败不保留半成品。</p></div><span class="ws-xnpaths-tag">补丁 · 操作账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>模式</dt><b data-xnjsonpatch-stat="mode">' + esc(modeText) + '</b></div><div><dt>操作数</dt><b data-xnjsonpatch-stat="ops">' + Number(st.ops || 0) + '</b></div><div><dt>节点</dt><b data-xnjsonpatch-stat="nodes">' + Number(st.nodes || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnjsonpatch-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnjsonpatch-raw"><h4>补丁结果</h4><pre class="result-code"><code data-xnjsonpatch-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnjsonpatch-export>复制操作 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnjsonpatch-table"><caption>每条操作一行；生成补丁模式列出 add/remove/replace，应用补丁模式列出全部补丁操作（全部成功才输出，失败不保留半成品）</caption><thead><tr><th scope="col">记录</th><th scope="col">操作</th><th scope="col">路径</th><th scope="col">来源</th><th scope="col">值</th><th scope="col">状态</th></tr></thead><tbody data-xnjsonpatch-rows></tbody></table></div></div>';
    }
    function mountJsonPatch(raw, meta) {
      var box = card.querySelector(".ws-xnjsonpatch"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnjsonpatch-rows]"), exportButton = box.querySelector("[data-xnjsonpatch-export]");
      var modeNode = box.querySelector('[data-xnjsonpatch-stat="mode"]'); if (modeNode) modeNode.textContent = stats.mode === "apply" ? "应用补丁" : "生成补丁";
      var opsNode = box.querySelector('[data-xnjsonpatch-stat="ops"]'); if (opsNode) opsNode.textContent = String(Number(stats.ops || 0));
      var nodesNode = box.querySelector('[data-xnjsonpatch-stat="nodes"]'); if (nodesNode) nodesNode.textContent = String(Number(stats.nodes || 0));
      var charsNode = box.querySelector('[data-xnjsonpatch-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnjsonpatch-row"; tr.dataset.rowId = r.rowId;
        tr.appendChild(cell("td", "ws-xnjsonpatch-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnjsonpatch-op", "操作", r.op, true));
        var pathCell = cell("td", "ws-xnjsonpatch-path", "路径", r.path, true);
        var actions = document.createElement("span"); actions.className = "ws-xnpaths-actions ws-xnjsonpatch-actions";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnjsonpatchPos = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.path); actions.appendChild(btn); pathCell.appendChild(actions);
        tr.appendChild(pathCell);
        tr.appendChild(cell("td", "ws-xnjsonpatch-from", "来源", r.from || "", true));
        tr.appendChild(cell("td", "ws-xnjsonpatch-value", "值", r.value || "", true));
        tr.appendChild(cell("td", "ws-xnjsonpatch-status", "状态", r.status, false));
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnjsonpatch-pos]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnjsonpatchPos; }); if (row) copyText(row.path, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的操作"; return; }
        var lines = ["rowId\top\tpath\tfrom\tvalue\tstatus"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.op, r.path, r.from, r.value, r.status].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出操作 TSV");
      });
    }

    function renderJsoncShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnjsonc">' +
        '<div class="ws-xnpaths-head"><div><h3>去注释结果与移除账本</h3><p>去掉 // 与 /* */ 注释并清理尾逗号，输出标准 JSON；字符串内的注释符号不受影响，多行注释替换为一个空格，尾部逗号仅在忽略空白与注释后紧跟 } 或 ] 时移除。严格解析保留数字原文与成员顺序。</p></div><span class="ws-xnpaths-tag">去注释 · 移除账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>注释</dt><b data-xnjsonc-stat="comments">' + Number(st.comments || 0) + '</b></div><div><dt>尾逗号</dt><b data-xnjsonc-stat="trailing">' + Number(st.trailingCommas || 0) + '</b></div><div><dt>节点</dt><b data-xnjsonc-stat="nodes">' + Number(st.nodes || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnjsonc-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnjsonc-raw"><h4>去注释结果</h4><pre class="result-code"><code data-xnjsonc-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnjsonc-export>复制移除 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnjsonc-table"><caption>每条被移除的注释或尾逗号一行；行/列为源文本（去 BOM 后）的 1 起始位置，列按 UTF-16 码元计；字符串内的 // 与 /* */ 不会被移除</caption><thead><tr><th scope="col">记录</th><th scope="col">类型</th><th scope="col">行</th><th scope="col">列</th><th scope="col">文本</th><th scope="col">操作</th></tr></thead><tbody data-xnjsonc-rows></tbody></table></div></div>';
    }
    function mountJsonc(raw, meta) {
      var box = card.querySelector(".ws-xnjsonc"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnjsonc-rows]"), exportButton = box.querySelector("[data-xnjsonc-export]");
      var commentsNode = box.querySelector('[data-xnjsonc-stat="comments"]'); if (commentsNode) commentsNode.textContent = String(Number(stats.comments || 0));
      var trailingNode = box.querySelector('[data-xnjsonc-stat="trailing"]'); if (trailingNode) trailingNode.textContent = String(Number(stats.trailingCommas || 0));
      var nodesNode = box.querySelector('[data-xnjsonc-stat="nodes"]'); if (nodesNode) nodesNode.textContent = String(Number(stats.nodes || 0));
      var charsNode = box.querySelector('[data-xnjsonc-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnjsonc-row"; tr.dataset.rowId = r.rowId;
        tr.appendChild(cell("td", "ws-xnjsonc-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnjsonc-kind", "类型", r.kind, false));
        tr.appendChild(cell("td", "ws-xnjsonc-line", "行", String(r.line), false));
        tr.appendChild(cell("td", "ws-xnjsonc-column", "列", String(r.column), false));
        tr.appendChild(cell("td", "ws-xnjsonc-text", "文本", r.text, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnjsonc-actions"; actions.dataset.label = "操作";
        var pos = r.line + ":" + r.column;
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnjsoncPos = r.rowId; btn.textContent = "复制位置"; btn.setAttribute("aria-label", "复制位置 " + pos); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnjsonc-pos]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnjsoncPos; }); if (row) copyText(row.line + ":" + row.column, "已复制位置"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的移除"; return; }
        var lines = ["rowId\tkind\tline\tcolumn\ttext"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.kind, r.line, r.column, r.text].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出移除 TSV");
      });
    }

    function renderJson2tsShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnjson2ts">' +
        '<div class="ws-xnpaths-head"><div><h3>TS 接口结果与接口账本</h3><p>由 JSON 样例推断 TypeScript interface/type；嵌套对象提升为独立接口，数组项合并并标注可选字段，非法键自动加引号，同名接口追加序号；严格解析与预算保护。</p></div><span class="ws-xnpaths-tag">TS 接口 · 接口账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>接口</dt><b data-xnjson2ts-stat="interfaces">' + Number(st.interfaces || 0) + '</b></div><div><dt>字段</dt><b data-xnjson2ts-stat="fields">' + Number(st.fields || 0) + '</b></div><div><dt>可选</dt><b data-xnjson2ts-stat="optional">' + Number(st.optional || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnjson2ts-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnjson2ts-raw"><h4>TS 接口结果</h4><pre class="result-code"><code data-xnjson2ts-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnjson2ts-export>复制接口 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnjson2ts-table"><caption>每个 export interface 一行；字段为成员数，可选为带 ? 的成员数；接口按首次出现顺序输出</caption><thead><tr><th scope="col">记录</th><th scope="col">接口</th><th scope="col">类型</th><th scope="col">字段</th><th scope="col">可选</th><th scope="col">操作</th></tr></thead><tbody data-xnjson2ts-rows></tbody></table></div></div>';
    }
    function mountJson2ts(raw, meta) {
      var box = card.querySelector(".ws-xnjson2ts"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnjson2ts-rows]"), exportButton = box.querySelector("[data-xnjson2ts-export]");
      var interfacesNode = box.querySelector('[data-xnjson2ts-stat="interfaces"]'); if (interfacesNode) interfacesNode.textContent = String(Number(stats.interfaces || 0));
      var fieldsNode = box.querySelector('[data-xnjson2ts-stat="fields"]'); if (fieldsNode) fieldsNode.textContent = String(Number(stats.fields || 0));
      var optionalNode = box.querySelector('[data-xnjson2ts-stat="optional"]'); if (optionalNode) optionalNode.textContent = String(Number(stats.optional || 0));
      var charsNode = box.querySelector('[data-xnjson2ts-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnjson2ts-row"; tr.dataset.rowId = r.rowId;
        tr.appendChild(cell("td", "ws-xnjson2ts-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnjson2ts-name", "接口", r.name, true));
        tr.appendChild(cell("td", "ws-xnjson2ts-kind", "类型", r.kind, false));
        tr.appendChild(cell("td", "ws-xnjson2ts-fields", "字段", String(r.fields), false));
        tr.appendChild(cell("td", "ws-xnjson2ts-optional", "可选", String(r.optional), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnjson2ts-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnjson2tsName = r.rowId; btn.textContent = "复制名称"; btn.setAttribute("aria-label", "复制名称 " + r.name); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnjson2ts-name]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnjson2tsName; }); if (row) copyText(row.name, "已复制名称"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的接口"; return; }
        var lines = ["rowId\tname\tkind\tfields\toptional"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.name, r.kind, r.fields, r.optional].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出接口 TSV");
      });
    }

    function renderJsonNumShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnjsonnum">' +
        '<div class="ws-xnpaths-head"><div><h3>大整数检测结果与风险账本</h3><p>严格解析 JSON 并保留数字原文，按精确十进制判定超出 ±2^53-1 的整数；小数不算整数，零与负零安全；路径按键类型转义，风险账本给出源文本行号与列号。</p></div><span class="ws-xnpaths-tag">大整数 · 风险账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>不安全</dt><b data-xnjsonnum-stat="unsafe">' + Number(st.unsafe || 0) + '</b></div><div><dt>整数</dt><b data-xnjsonnum-stat="integers">' + Number(st.integers || 0) + '</b></div><div><dt>节点</dt><b data-xnjsonnum-stat="nodes">' + Number(st.nodes || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnjsonnum-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnjsonnum-raw"><h4>检测结果</h4><pre class="result-code"><code data-xnjsonnum-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnjsonnum-export>复制风险 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnjsonnum-table"><caption>每个超出安全整数范围的数值一行；行/列为源文本（去 BOM 后）的 1 起始位置，列按 UTF-16 码元计；数值保留原文</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">数值</th><th scope="col">行</th><th scope="col">列</th><th scope="col">操作</th></tr></thead><tbody data-xnjsonnum-rows></tbody></table></div></div>';
    }
    function mountJsonNum(raw, meta) {
      var box = card.querySelector(".ws-xnjsonnum"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnjsonnum-rows]"), exportButton = box.querySelector("[data-xnjsonnum-export]");
      var unsafeNode = box.querySelector('[data-xnjsonnum-stat="unsafe"]'); if (unsafeNode) unsafeNode.textContent = String(Number(stats.unsafe || 0));
      var integersNode = box.querySelector('[data-xnjsonnum-stat="integers"]'); if (integersNode) integersNode.textContent = String(Number(stats.integers || 0));
      var nodesNode = box.querySelector('[data-xnjsonnum-stat="nodes"]'); if (nodesNode) nodesNode.textContent = String(Number(stats.nodes || 0));
      var charsNode = box.querySelector('[data-xnjsonnum-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnjsonnum-row"; tr.dataset.rowId = r.rowId;
        tr.appendChild(cell("td", "ws-xnjsonnum-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnjsonnum-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnjsonnum-value", "数值", r.value, true));
        tr.appendChild(cell("td", "ws-xnjsonnum-line", "行", String(r.line), false));
        tr.appendChild(cell("td", "ws-xnjsonnum-column", "列", String(r.column), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnjsonnum-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnjsonnumPath = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnjsonnum-path]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnjsonnumPath; }); if (row) copyText(row.path, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的风险"; return; }
        var lines = ["rowId\tpath\tvalue\tline\tcolumn"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.path, r.value, r.line, r.column].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出风险 TSV");
      });
    }

    function renderJsonFmtShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnfmt">' +
        '<div class="ws-xnpaths-head"><div><h3>格式化结果与键序账本</h3><p>严格解析 JSON 并保留数字原文，按所选缩进与键顺序输出美化 JSON；键序账本逐键给出路径、原序、现序与是否移动，字母序按 UTF-16 码元升序。</p></div><span class="ws-xnpaths-tag">格式化 · 键序账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>键</dt><b data-xnfmt-stat="keys">' + Number(st.keys || 0) + '</b></div><div><dt>移动</dt><b data-xnfmt-stat="moved">' + Number(st.moved || 0) + '</b></div><div><dt>行数</dt><b data-xnfmt-stat="lines">' + Number(st.lines || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnfmt-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnfmt-raw"><h4>格式化结果</h4><pre class="result-code"><code data-xnfmt-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnfmt-export>复制键序 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnfmt-table"><caption>每个对象键一行；路径按键类型转义（普通键 .key，特殊键 ["..."]，数组 [i]）；原序/现序为该键在所属对象内的 1 起始位置；字母序按 UTF-16 码元升序</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">原序</th><th scope="col">现序</th><th scope="col">变化</th><th scope="col">操作</th></tr></thead><tbody data-xnfmt-rows></tbody></table></div></div>';
    }
    function mountJsonFmt(raw, meta) {
      var box = card.querySelector(".ws-xnfmt"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnfmt-rows]"), exportButton = box.querySelector("[data-xnfmt-export]");
      var keysNode = box.querySelector('[data-xnfmt-stat="keys"]'); if (keysNode) keysNode.textContent = String(Number(stats.keys || 0));
      var movedNode = box.querySelector('[data-xnfmt-stat="moved"]'); if (movedNode) movedNode.textContent = String(Number(stats.moved || 0));
      var linesNode = box.querySelector('[data-xnfmt-stat="lines"]'); if (linesNode) linesNode.textContent = String(Number(stats.lines || 0));
      var charsNode = box.querySelector('[data-xnfmt-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnfmt-row"; tr.dataset.rowId = r.rowId; tr.dataset.from = String(r.from); tr.dataset.to = String(r.to); tr.dataset.moved = r.moved ? "true" : "false";
        tr.appendChild(cell("td", "ws-xnfmt-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnfmt-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnfmt-from", "原序", String(r.from), false));
        tr.appendChild(cell("td", "ws-xnfmt-to", "现序", String(r.to), false));
        tr.appendChild(cell("td", "ws-xnfmt-moved", "变化", r.moved ? "已移动" : "未移动", false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnfmt-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnfmtPath = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnfmt-path]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnfmtPath; }); if (row) copyText(row.path, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的键序"; return; }
        var lines = ["rowId\tpath\tfrom\tto\tmoved"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.path, r.from, r.to, r.moved].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出键序 TSV");
      });
    }

    function renderY2jShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xny2j">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与类型账本</h3><p>YAML 映射/列表/标量按严格子集转标准 JSON，可选美化或单行；类型账本逐标量叶子给出路径、JSON 类型与字面值，便于核对引号、数字、布尔与 null。</p></div><span class="ws-xnpaths-tag">YAML → JSON · 类型账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>键</dt><b data-xny2j-stat="keys">' + Number(st.keys || 0) + '</b></div><div><dt>叶子</dt><b data-xny2j-stat="leaves">' + Number(st.leaves || 0) + '</b></div><div><dt>行数</dt><b data-xny2j-stat="lines">' + Number(st.lines || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xny2j-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xny2j-raw"><h4>转换结果</h4><pre class="result-code"><code data-xny2j-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xny2j-export>复制类型 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xny2j-table"><caption>每个标量叶子一行；路径按 JSON 键类型转义（普通键 .key，特殊键 ["..."]，数组 [i]）；类型为输出 JSON 标量类型；值按 JSON 字面量显示</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">操作</th></tr></thead><tbody data-xny2j-rows></tbody></table></div></div>';
    }
    function mountY2j(raw, meta) {
      var box = card.querySelector(".ws-xny2j"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xny2j-rows]"), exportButton = box.querySelector("[data-xny2j-export]");
      var keysNode = box.querySelector('[data-xny2j-stat="keys"]'); if (keysNode) keysNode.textContent = String(Number(stats.keys || 0));
      var leavesNode = box.querySelector('[data-xny2j-stat="leaves"]'); if (leavesNode) leavesNode.textContent = String(Number(stats.leaves || 0));
      var linesNode = box.querySelector('[data-xny2j-stat="lines"]'); if (linesNode) linesNode.textContent = String(Number(stats.lines || 0));
      var charsNode = box.querySelector('[data-xny2j-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xny2j-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.jsonType;
        tr.appendChild(cell("td", "ws-xny2j-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xny2j-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xny2j-type", "类型", r.jsonType, false));
        tr.appendChild(cell("td", "ws-xny2j-value", "值", r.value, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xny2j-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xny2jPath = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xny2j-path]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xny2jPath; }); if (row) copyText(row.path, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的类型"; return; }
        var lines = ["rowId\tpath\tjsonType\tvalue"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.path, r.jsonType, r.value].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出类型 TSV");
      });
    }

    function renderJ2yShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnj2y">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与结构账本</h3><p>严格解析 JSON 并按 YAML 块格式输出，保留数字原文与字符串转义；结构账本逐标量叶子给出路径、JSON 类型与 YAML 字面量，便于核对键序与类型。</p></div><span class="ws-xnpaths-tag">JSON → YAML · 结构账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>键</dt><b data-xnj2y-stat="keys">' + Number(st.keys || 0) + '</b></div><div><dt>叶子</dt><b data-xnj2y-stat="leaves">' + Number(st.leaves || 0) + '</b></div><div><dt>行数</dt><b data-xnj2y-stat="lines">' + Number(st.lines || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnj2y-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnj2y-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnj2y-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnj2y-export>复制结构 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnj2y-table"><caption>每个标量叶子一行；路径按 JSON 键类型转义（普通键 .key，特殊键 ["..."]，数组 [i]）；类型为 JSON 标量类型；值按输出 YAML 标量字面量显示</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">类型</th><th scope="col">YAML 值</th><th scope="col">操作</th></tr></thead><tbody data-xnj2y-rows></tbody></table></div></div>';
    }
    function mountJ2y(raw, meta) {
      var box = card.querySelector(".ws-xnj2y"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnj2y-rows]"), exportButton = box.querySelector("[data-xnj2y-export]");
      var keysNode = box.querySelector('[data-xnj2y-stat="keys"]'); if (keysNode) keysNode.textContent = String(Number(stats.keys || 0));
      var leavesNode = box.querySelector('[data-xnj2y-stat="leaves"]'); if (leavesNode) leavesNode.textContent = String(Number(stats.leaves || 0));
      var linesNode = box.querySelector('[data-xnj2y-stat="lines"]'); if (linesNode) linesNode.textContent = String(Number(stats.lines || 0));
      var charsNode = box.querySelector('[data-xnj2y-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var td = document.createElement(tag); td.className = cls; td.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; td.appendChild(c); } else td.textContent = text; return td; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnj2y-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.jsonType;
        tr.appendChild(cell("td", "ws-xnj2y-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnj2y-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnj2y-type", "类型", r.jsonType, false));
        tr.appendChild(cell("td", "ws-xnj2y-value", "YAML 值", r.yamlScalar, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnj2y-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnj2yPath = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnj2y-path]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnj2yPath; }); if (row) copyText(row.path, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的结构"; return; }
        var lines = ["rowId\tpath\tjsonType\tyamlScalar"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.path, r.jsonType, r.yamlScalar].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出结构 TSV");
      });
    }

    function renderKeycaseShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnkc">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与改名账本</h3><p>严格解析 JSON 并按目标风格批量改键名，保留数字原文与成员顺序；改名账本逐对象键给出路径、原键、新键与是否变化，便于核对冲突与嵌套改名。</p></div><span class="ws-xnpaths-tag">键名风格 · 改名账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>键</dt><b data-xnkc-stat="keys">' + Number(st.keys || 0) + '</b></div><div><dt>改名</dt><b data-xnkc-stat="changed">' + Number(st.changed || 0) + '</b></div><div><dt>行数</dt><b data-xnkc-stat="lines">' + Number(st.lines || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnkc-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnkc-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnkc-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnkc-export>复制改名 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnkc-table"><caption>每个对象键一行；路径按改名后键类型转义（普通键 .key，特殊键 ["..."]，数组 [i]）；原键为输入键，新键为目标风格键，变化为是否改名</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">原键</th><th scope="col">新键</th><th scope="col">变化</th><th scope="col">操作</th></tr></thead><tbody data-xnkc-rows></tbody></table></div></div>';
    }
    function mountKeycase(raw, meta) {
      var box = card.querySelector(".ws-xnkc"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnkc-rows]"), exportButton = box.querySelector("[data-xnkc-export]");
      var keysNode = box.querySelector('[data-xnkc-stat="keys"]'); if (keysNode) keysNode.textContent = String(Number(stats.keys || 0));
      var changedNode = box.querySelector('[data-xnkc-stat="changed"]'); if (changedNode) changedNode.textContent = String(Number(stats.changed || 0));
      var linesNode = box.querySelector('[data-xnkc-stat="lines"]'); if (linesNode) linesNode.textContent = String(Number(stats.lines || 0));
      var charsNode = box.querySelector('[data-xnkc-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnkc-row"; tr.dataset.rowId = r.rowId; tr.dataset.changed = r.changed ? "true" : "false";
        tr.appendChild(cell("td", "ws-xnkc-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnkc-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnkc-original", "原键", r.original, true));
        tr.appendChild(cell("td", "ws-xnkc-renamed", "新键", r.renamed, true));
        tr.appendChild(cell("td", "ws-xnkc-changed", "变化", r.changed ? "是" : "否", false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnkc-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnkcPath = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnkc-path]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnkcPath; }); if (row) copyText(row.path, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的改名"; return; }
        var lines = ["rowId\tpath\toriginal\trenamed\tchanged"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.path, r.original, r.renamed, r.changed].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出改名 TSV");
      });
    }

    function renderFromenvShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnenv">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与变量账本</h3><p>严格解析 .env（export、引号、转义与 # 注释），可选自动推断或全部字符串；变量账本逐变量给出键名、推断类型、JSON 值与源行号，便于核对版本号与引号。</p></div><span class="ws-xnpaths-tag">.env → JSON · 变量账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>变量</dt><b data-xnenv-stat="vars">' + Number(st.vars || 0) + '</b></div><div><dt>数字</dt><b data-xnenv-stat="numbers">' + Number(st.numbers || 0) + '</b></div><div><dt>布尔</dt><b data-xnenv-stat="booleans">' + Number(st.booleans || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnenv-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnenv-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnenv-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnenv-export>复制变量 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnenv-table"><caption>每个变量一行；键为解析后的键名原文；类型为自动推断或全部字符串后的 JSON 标量类型；值为该变量输出的 JSON 字面量；行号为 .env 正文内 1 起始行号</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">行号</th><th scope="col">操作</th></tr></thead><tbody data-xnenv-rows></tbody></table></div></div>';
    }
    function mountFromenv(raw, meta) {
      var box = card.querySelector(".ws-xnenv"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnenv-rows]"), exportButton = box.querySelector("[data-xnenv-export]");
      var varsNode = box.querySelector('[data-xnenv-stat="vars"]'); if (varsNode) varsNode.textContent = String(Number(stats.vars || 0));
      var numbersNode = box.querySelector('[data-xnenv-stat="numbers"]'); if (numbersNode) numbersNode.textContent = String(Number(stats.numbers || 0));
      var booleansNode = box.querySelector('[data-xnenv-stat="booleans"]'); if (booleansNode) booleansNode.textContent = String(Number(stats.booleans || 0));
      var charsNode = box.querySelector('[data-xnenv-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnenv-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.jsonType;
        tr.appendChild(cell("td", "ws-xnenv-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnenv-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnenv-type", "类型", r.jsonType, false));
        tr.appendChild(cell("td", "ws-xnenv-value", "值", r.value, true));
        tr.appendChild(cell("td", "ws-xnenv-line", "行号", String(r.line), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnenv-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnenvKey = r.rowId; btn.textContent = "复制键名"; btn.setAttribute("aria-label", "复制键名 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnenv-key]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnenvKey; }); if (row) copyText(row.key, "已复制键名"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的变量"; return; }
        var lines = ["rowId\tkey\tjsonType\tvalue\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.jsonType, r.value, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出变量 TSV");
      });
    }

    function renderToenvShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xntenv">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与变量账本</h3><p>严格解析 JSON（源码成员顺序/数字原文/重复成员与预算），按键名大小写扁平化为 .env 键并自动加引号；变量账本逐变量给出 JSON 路径、导出键、源类型、值与输出行号。</p></div><span class="ws-xnpaths-tag">JSON → .env · 变量账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>变量</dt><b data-xntenv-stat="vars">' + Number(st.vars || 0) + '</b></div><div><dt>数字</dt><b data-xntenv-stat="numbers">' + Number(st.numbers || 0) + '</b></div><div><dt>布尔</dt><b data-xntenv-stat="booleans">' + Number(st.booleans || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xntenv-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xntenv-raw"><h4>转换结果</h4><pre class="result-code"><code data-xntenv-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xntenv-export>复制变量 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xntenv-table"><caption>每个变量一行；路径为 JSON 源路径（$.key、[i] 或 ["特殊键"]）；键为规范化后的 .env 键名；类型为 JSON 源类型（string/number/boolean/null）；值为 = 后的输出文本（含自动加引号与转义）；行号为 .env 输出内 1 起始行号</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">键</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">行号</th><th scope="col">操作</th></tr></thead><tbody data-xntenv-rows></tbody></table></div></div>';
    }
    function mountToenv(raw, meta) {
      var box = card.querySelector(".ws-xntenv"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xntenv-rows]"), exportButton = box.querySelector("[data-xntenv-export]");
      var varsNode = box.querySelector('[data-xntenv-stat="vars"]'); if (varsNode) varsNode.textContent = String(Number(stats.vars || 0));
      var numbersNode = box.querySelector('[data-xntenv-stat="numbers"]'); if (numbersNode) numbersNode.textContent = String(Number(stats.numbers || 0));
      var booleansNode = box.querySelector('[data-xntenv-stat="booleans"]'); if (booleansNode) booleansNode.textContent = String(Number(stats.booleans || 0));
      var charsNode = box.querySelector('[data-xntenv-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xntenv-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.sourceType;
        tr.appendChild(cell("td", "ws-xntenv-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xntenv-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xntenv-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xntenv-type", "类型", r.sourceType, false));
        tr.appendChild(cell("td", "ws-xntenv-value", "值", r.envValue, true));
        tr.appendChild(cell("td", "ws-xntenv-line", "行号", String(r.line), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xntenv-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xntenvKey = r.rowId; btn.textContent = "复制键名"; btn.setAttribute("aria-label", "复制键名 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xntenv-key]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xntenvKey; }); if (row) copyText(row.key, "已复制键名"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的变量"; return; }
        var lines = ["rowId\tpath\tkey\tsourceType\tenvValue\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.path, r.key, r.sourceType, r.envValue, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出变量 TSV");
      });
    }

    function renderPropsShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnprops">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与键值账本</h3><p>双向解析 .properties 与 JSON：支持 # / ! 注释、= / : 分隔、布尔与数字原文推断、严格 JSON AST；键值账本逐项给出键、类型、值与源/输出行号。</p></div><span class="ws-xnpaths-tag">properties ↔ JSON · 键值账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>项数</dt><b data-xnprops-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>数字</dt><b data-xnprops-stat="numbers">' + Number(st.numbers || 0) + '</b></div><div><dt>布尔</dt><b data-xnprops-stat="booleans">' + Number(st.booleans || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnprops-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnprops-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnprops-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnprops-export>复制键值 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnprops-table"><caption>每项一行；键为 properties 键名或扁平化后的点号键；类型为推断/源 JSON 类型（string/number/boolean/null）；值为 JSON 字面量或 properties 值文本；行号为源 properties 行号或输出行号（1 起始）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">行号</th><th scope="col">操作</th></tr></thead><tbody data-xnprops-rows></tbody></table></div></div>';
    }
    function mountProps(raw, meta) {
      var box = card.querySelector(".ws-xnprops"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnprops-rows]"), exportButton = box.querySelector("[data-xnprops-export]");
      var itemsNode = box.querySelector('[data-xnprops-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var numbersNode = box.querySelector('[data-xnprops-stat="numbers"]'); if (numbersNode) numbersNode.textContent = String(Number(stats.numbers || 0));
      var booleansNode = box.querySelector('[data-xnprops-stat="booleans"]'); if (booleansNode) booleansNode.textContent = String(Number(stats.booleans || 0));
      var charsNode = box.querySelector('[data-xnprops-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnprops-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.type;
        tr.appendChild(cell("td", "ws-xnprops-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnprops-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnprops-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xnprops-value", "值", r.value, true));
        tr.appendChild(cell("td", "ws-xnprops-line", "行号", String(r.line), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnprops-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnpropsKey = r.rowId; btn.textContent = "复制键名"; btn.setAttribute("aria-label", "复制键名 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnprops-key]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnpropsKey; }); if (row) copyText(row.key, "已复制键名"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的项"; return; }
        var lines = ["rowId\tkey\ttype\tvalue\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出键值 TSV");
      });
    }

    function renderTomlShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xntoml">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与键值账本</h3><p>双向解析 TOML 与 JSON：支持 # 注释、[a.b] 嵌套表、引号与数组、数字原文推断、严格 JSON AST；键值账本逐项给出键、类型、值与源/输出行号。</p></div><span class="ws-xnpaths-tag">TOML ↔ JSON · 键值账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>项数</dt><b data-xntoml-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>数字</dt><b data-xntoml-stat="numbers">' + Number(st.numbers || 0) + '</b></div><div><dt>布尔</dt><b data-xntoml-stat="booleans">' + Number(st.booleans || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xntoml-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xntoml-raw"><h4>转换结果</h4><pre class="result-code"><code data-xntoml-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xntoml-export>复制键值 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xntoml-table"><caption>每项一行；键为 TOML 节路径或扁平化点号/数组索引键；类型为 string/number/boolean/array；值为 JSON 字面量或 TOML 值文本；行号为源 TOML 行号或输出 TOML 行号（1 起始）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">行号</th><th scope="col">操作</th></tr></thead><tbody data-xntoml-rows></tbody></table></div></div>';
    }
    function mountToml(raw, meta) {
      var box = card.querySelector(".ws-xntoml"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xntoml-rows]"), exportButton = box.querySelector("[data-xntoml-export]");
      var itemsNode = box.querySelector('[data-xntoml-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var numbersNode = box.querySelector('[data-xntoml-stat="numbers"]'); if (numbersNode) numbersNode.textContent = String(Number(stats.numbers || 0));
      var booleansNode = box.querySelector('[data-xntoml-stat="booleans"]'); if (booleansNode) booleansNode.textContent = String(Number(stats.booleans || 0));
      var charsNode = box.querySelector('[data-xntoml-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xntoml-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.type;
        tr.appendChild(cell("td", "ws-xntoml-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xntoml-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xntoml-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xntoml-value", "值", r.value, true));
        tr.appendChild(cell("td", "ws-xntoml-line", "行号", String(r.line), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xntoml-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xntomlKey = r.rowId; btn.textContent = "复制键名"; btn.setAttribute("aria-label", "复制键名 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xntoml-key]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xntomlKey; }); if (row) copyText(row.key, "已复制键名"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的项"; return; }
        var lines = ["rowId\tkey\ttype\tvalue\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出键值 TSV");
      });
    }

    function renderJ2tShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnt2t">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与列账本</h3><p>严格解析对象数组并生成 Markdown 表格：列取并集、竖线转义、换行 &lt;br&gt;、嵌套对象紧凑 JSON 保数字原文；列账本逐列给出类型并集、示例与列序。</p></div><span class="ws-xnpaths-tag">JSON → Markdown · 列账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>行数</dt><b data-xnt2t-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>列数</dt><b data-xnt2t-stat="columns">' + Number(st.columns || 0) + '</b></div><div><dt>数字</dt><b data-xnt2t-stat="numbers">' + Number(st.numbers || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnt2t-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnt2t-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnt2t-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnt2t-export>复制列 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnt2t-table"><caption>每列一行；列名为表头并集顺序；类型为列内值类型并集（string/number/boolean/object/array，空列 empty）；示例为首个非空单元格渲染文本；列序为 1 起始列序号</caption><thead><tr><th scope="col">记录</th><th scope="col">列名</th><th scope="col">类型</th><th scope="col">示例</th><th scope="col">列序</th><th scope="col">操作</th></tr></thead><tbody data-xnt2t-rows></tbody></table></div></div>';
    }
    function mountJ2t(raw, meta) {
      var box = card.querySelector(".ws-xnt2t"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnt2t-rows]"), exportButton = box.querySelector("[data-xnt2t-export]");
      var itemsNode = box.querySelector('[data-xnt2t-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var colsNode = box.querySelector('[data-xnt2t-stat="columns"]'); if (colsNode) colsNode.textContent = String(Number(stats.columns || 0));
      var numbersNode = box.querySelector('[data-xnt2t-stat="numbers"]'); if (numbersNode) numbersNode.textContent = String(Number(stats.numbers || 0));
      var charsNode = box.querySelector('[data-xnt2t-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnt2t-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.type;
        tr.appendChild(cell("td", "ws-xnt2t-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnt2t-key", "列名", r.key, true));
        tr.appendChild(cell("td", "ws-xnt2t-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xnt2t-value", "示例", r.value, true));
        tr.appendChild(cell("td", "ws-xnt2t-line", "列序", String(r.line), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnt2t-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnt2tKey = r.rowId; btn.textContent = "复制列名"; btn.setAttribute("aria-label", "复制列名 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnt2t-key]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnt2tKey; }); if (row) copyText(row.key, "已复制列名"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的列"; return; }
        var lines = ["rowId\tkey\ttype\tvalue\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出列 TSV");
      });
    }

    function renderYamlFrontMatterShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnfrontmatter">' +
        '<div class="ws-xnpaths-head"><div><h3>Front Matter 结果与字段账本</h3><p>自动/提取把 --- 头里的 YAML 转成纯 JSON（复制即用），自动/生成把 JSON 对象变成 --- 头；正文行数、字段数在统计区展示，字段账本逐项列出键/类型/紧凑 JSON 值，可复制字段或导出 TSV。</p></div><span class="ws-xnpaths-tag">Front Matter · 字段账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>方向</dt><b data-xnfrontmatter-stat="kind">' + esc(String(st.kind || "").toLowerCase() === "generate" ? "生成" : "提取") + '</b></div><div><dt>字段数</dt><b data-xnfrontmatter-stat="fields">' + Number(st.fields || 0) + '</b></div><div><dt>正文行数</dt><b data-xnfrontmatter-stat="bodyLines">' + Number(st.bodyLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnfrontmatter-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnfrontmatter-raw"><h4>Front Matter 结果</h4><pre class="result-code"><code data-xnfrontmatter-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnfrontmatter-export>复制字段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnfrontmatter-table"><caption>每行一个顶层字段；键为 front matter YAML 映射或输入 JSON 对象的顶层键，类型为 null/array/object/boolean/number/string，值为该字段的紧凑 JSON 文本；字段超过 50 个时追加 overflow 行（其余项省略），可复制整行字段（键: 值）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">操作</th></tr></thead><tbody data-xnfrontmatter-rows></tbody></table></div></div>';
    }
    function mountYamlFrontMatter(raw, meta) {
      var box = card.querySelector(".ws-xnfrontmatter"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnfrontmatter-rows]"), exportButton = box.querySelector("[data-xnfrontmatter-export]");
      var kindNode = box.querySelector('[data-xnfrontmatter-stat="kind"]'); if (kindNode) kindNode.textContent = String(stats.kind || "").toLowerCase() === "generate" ? "生成" : "提取";
      var fieldsNode = box.querySelector('[data-xnfrontmatter-stat="fields"]'); if (fieldsNode) fieldsNode.textContent = String(Number(stats.fields || 0));
      var bodyNode = box.querySelector('[data-xnfrontmatter-stat="bodyLines"]'); if (bodyNode) bodyNode.textContent = String(Number(stats.bodyLines || 0));
      var charsNode = box.querySelector('[data-xnfrontmatter-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnfrontmatter-row"; tr.dataset.rowId = r.rowId; tr.dataset.key = r.key; tr.dataset.type = r.type; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnfrontmatter-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnfrontmatter-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnfrontmatter-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xnfrontmatter-value", "值", r.value, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnfrontmatter-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnfrontmatterIndex = String(i + 1); btn.textContent = "复制字段"; btn.setAttribute("aria-label", "复制字段 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnfrontmatter-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnfrontmatterIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.key + ": " + row.value, "已复制字段"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的字段"; return; }
        var lines = ["rowId\tkey\ttype\tvalue"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出字段 TSV");
      });
    }

    function renderJson5Shell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      var rootLabel = String(st.rootType || "") === "array" ? "数组" : String(st.rootType || "") === "scalar" ? "标量" : "对象";
      return '<div class="ws-xnpaths ws-xnjson5">' +
        '<div class="ws-xnpaths-head"><div><h3>标准 JSON 结果与转换账本</h3><p>去掉 // 与 /* */ 注释和尾逗号，单引号与无引号键转标准 JSON，0x 十六进制转十进制；输出为可直接复制的纯标准 JSON（无前缀），根类型、字段数、输出行数与字符数在统计区展示；转换账本逐项列出键/类型/紧凑 JSON 值，可复制字段或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON5 → JSON · 转换账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>根类型</dt><b data-xnjson5-stat="rootType">' + esc(rootLabel) + '</b></div><div><dt>字段数</dt><b data-xnjson5-stat="fields">' + Number(st.fields || 0) + '</b></div><div><dt>输出行数</dt><b data-xnjson5-stat="outputLines">' + Number(st.outputLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnjson5-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnjson5-raw"><h4>标准 JSON 结果</h4><pre class="result-code"><code data-xnjson5-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnjson5-export>复制字段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnjson5-table"><caption>每行一个顶层字段或元素；对象按键序、数组按元素下标、标量根记 (root)；类型为 null/array/object/boolean/number/string，值为该项紧凑 JSON 文本；超过 50 项时追加 overflow 行（其余项省略），可复制整行字段（键: 值）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">操作</th></tr></thead><tbody data-xnjson5-rows></tbody></table></div></div>';
    }
    function mountJson5(raw, meta) {
      var box = card.querySelector(".ws-xnjson5"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnjson5-rows]"), exportButton = box.querySelector("[data-xnjson5-export]");
      var rootNode = box.querySelector('[data-xnjson5-stat="rootType"]'); if (rootNode) rootNode.textContent = String(stats.rootType || "") === "array" ? "数组" : String(stats.rootType || "") === "scalar" ? "标量" : "对象";
      var fieldsNode = box.querySelector('[data-xnjson5-stat="fields"]'); if (fieldsNode) fieldsNode.textContent = String(Number(stats.fields || 0));
      var linesNode = box.querySelector('[data-xnjson5-stat="outputLines"]'); if (linesNode) linesNode.textContent = String(Number(stats.outputLines || 0));
      var charsNode = box.querySelector('[data-xnjson5-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnjson5-row"; tr.dataset.rowId = r.rowId; tr.dataset.key = r.key; tr.dataset.type = r.type; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnjson5-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnjson5-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnjson5-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xnjson5-value", "值", r.value, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnjson5-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnjson5Index = String(i + 1); btn.textContent = "复制字段"; btn.setAttribute("aria-label", "复制字段 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnjson5-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnjson5Index || 0); var row = allRows[idx - 1]; if (row) copyText(row.key + ": " + row.value, "已复制字段"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的字段"; return; }
        var lines = ["rowId\tkey\ttype\tvalue"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出字段 TSV");
      });
    }

    function renderYdocs2JsonShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      var modeLabel = String(st.mode || "") === "ndjson" ? "NDJSON" : "数组";
      return '<div class="ws-xnpaths ws-xnydocs2json">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与文档账本</h3><p>按整行 --- 拆分多文档 YAML，逐文档预检后转成纯 JSON 数组或每文档一行 NDJSON（无附加尾巴）；文档数、输出模式、输出行数与字符数在统计区展示；文档账本逐份列出文档的根类型与紧凑 JSON 值，可复制文档或导出 TSV。</p></div><span class="ws-xnpaths-tag">YAML 多文档 → JSON · 文档账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>文档数</dt><b data-xnydocs2json-stat="docs">' + Number(st.docs || 0) + '</b></div><div><dt>输出模式</dt><b data-xnydocs2json-stat="mode">' + esc(modeLabel) + '</b></div><div><dt>输出行数</dt><b data-xnydocs2json-stat="outputLines">' + Number(st.outputLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnydocs2json-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnydocs2json-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnydocs2json-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnydocs2json-export>复制文档 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnydocs2json-table"><caption>每份文档一行；键为文档 N（按出现顺序，1 起始），类型为该文档 JSON 根的 null/array/object/boolean/number/string，值为该文档紧凑 JSON 文本；ndjson 模式每份文档输出一行 JSON，array 模式输出两空格缩进 JSON 数组；超过 50 份时追加 overflow 行（其余省略），可复制整行文档（文档 N: 紧凑 JSON）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">操作</th></tr></thead><tbody data-xnydocs2json-rows></tbody></table></div></div>';
    }
    function mountYdocs2Json(raw, meta) {
      var box = card.querySelector(".ws-xnydocs2json"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnydocs2json-rows]"), exportButton = box.querySelector("[data-xnydocs2json-export]");
      var docsNode = box.querySelector('[data-xnydocs2json-stat="docs"]'); if (docsNode) docsNode.textContent = String(Number(stats.docs || 0));
      var modeNode = box.querySelector('[data-xnydocs2json-stat="mode"]'); if (modeNode) modeNode.textContent = String(stats.mode || "") === "ndjson" ? "NDJSON" : "数组";
      var linesNode = box.querySelector('[data-xnydocs2json-stat="outputLines"]'); if (linesNode) linesNode.textContent = String(Number(stats.outputLines || 0));
      var charsNode = box.querySelector('[data-xnydocs2json-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnydocs2json-row"; tr.dataset.rowId = r.rowId; tr.dataset.key = r.key; tr.dataset.type = r.type; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnydocs2json-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnydocs2json-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnydocs2json-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xnydocs2json-value", "值", r.value, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnydocs2json-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnydocs2jsonIndex = String(i + 1); btn.textContent = "复制文档"; btn.setAttribute("aria-label", "复制 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnydocs2json-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnydocs2jsonIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.key + ": " + row.value, "已复制文档"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的文档"; return; }
        var lines = ["rowId\tkey\ttype\tvalue"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出文档 TSV");
      });
    }

    function renderKeysortShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      var dirLabel = String(st.mode || "") === "desc" ? "降序" : "升序";
      return '<div class="ws-xnpaths ws-xnkeysort">' +
        '<div class="ws-xnpaths-head"><div><h3>排序结果与键序账本</h3><p>递归按码点升序/降序重排对象键（数组元素逐项递归），以 null 原型对象重建保留特殊键，输出为可直接复制的纯 JSON；排序方向、对象数、输出行数与字符数在统计区展示；键序账本逐对象列出排序前/排序后键序，可复制键序或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON 键排序 · 键序账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>排序方向</dt><b data-xnkeysort-stat="mode">' + esc(dirLabel) + '</b></div><div><dt>对象数</dt><b data-xnkeysort-stat="objects">' + Number(st.objects || 0) + '</b></div><div><dt>输出行数</dt><b data-xnkeysort-stat="outputLines">' + Number(st.outputLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnkeysort-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnkeysort-raw"><h4>排序结果</h4><pre class="result-code"><code data-xnkeysort-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnkeysort-export>复制键序 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnkeysort-table"><caption>每个有键对象一行；路径 (root) 为根对象、嵌套键用 .key 或 ["..."]、数组元素用 [i]；排序前/排序后为该对象键的顺序（逗号分隔，排序按码点升降序）；空对象/空数组不单独成行；超过 50 个对象时追加 overflow 行（其余省略），可复制整行键序（路径: 排序后）</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">排序前</th><th scope="col">排序后</th><th scope="col">操作</th></tr></thead><tbody data-xnkeysort-rows></tbody></table></div></div>';
    }
    function mountKeysort(raw, meta) {
      var box = card.querySelector(".ws-xnkeysort"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnkeysort-rows]"), exportButton = box.querySelector("[data-xnkeysort-export]");
      var modeNode = box.querySelector('[data-xnkeysort-stat="mode"]'); if (modeNode) modeNode.textContent = String(stats.mode || "") === "desc" ? "降序" : "升序";
      var objectsNode = box.querySelector('[data-xnkeysort-stat="objects"]'); if (objectsNode) objectsNode.textContent = String(Number(stats.objects || 0));
      var linesNode = box.querySelector('[data-xnkeysort-stat="outputLines"]'); if (linesNode) linesNode.textContent = String(Number(stats.outputLines || 0));
      var charsNode = box.querySelector('[data-xnkeysort-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnkeysort-row"; tr.dataset.rowId = r.rowId; tr.dataset.path = r.path; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnkeysort-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnkeysort-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnkeysort-before", "排序前", r.before, true));
        tr.appendChild(cell("td", "ws-xnkeysort-after", "排序后", r.after, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnkeysort-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnkeysortIndex = String(i + 1); btn.textContent = "复制键序"; btn.setAttribute("aria-label", "复制键序 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnkeysort-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnkeysortIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.path + ": " + row.after, "已复制键序"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的键序"; return; }
        var lines = ["rowId\tpath\tbefore\tafter"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.path, r.before, r.after].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出键序 TSV");
      });
    }

    function renderMergePatchShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnmergepatch">' +
        '<div class="ws-xnpaths-head"><div><h3>合并补丁与变更账本</h3><p>按 RFC 7386 生成左右两份 JSON 的合并补丁（缺失键 null 删除、新增键直接给值、嵌套对象递归子补丁、数组/标量整体替换），以 null 原型重建保留特殊键，输出为可直接复制的纯补丁 JSON；变更数、新增/删除/替换、输出行数与字符数在统计区展示；变更账本逐条列出叶子变更路径、变更类型与紧凑补丁值，可复制变更或导出 TSV。</p></div><span class="ws-xnpaths-tag">Merge Patch · 变更账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>变更数</dt><b data-xnmergepatch-stat="ops">' + Number(st.ops || 0) + '</b></div><div><dt>新增/删除/替换</dt><b data-xnmergepatch-stat="counts">新增 ' + Number(st.added || 0) + ' / 删除 ' + Number(st.removed || 0) + ' / 替换 ' + Number(st.replaced || 0) + '</b></div><div><dt>输出行数</dt><b data-xnmergepatch-stat="outputLines">' + Number(st.outputLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnmergepatch-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnmergepatch-raw"><h4>合并补丁结果</h4><pre class="result-code"><code data-xnmergepatch-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnmergepatch-export>复制变更 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnmergepatch-table"><caption>每条补丁叶子变更一行；路径 (root) 为根替换、嵌套键用 .key 或 ["..."]、数组元素用 [i]；变更为 新增/删除/替换（补丁值 null 记为删除，根非对象补丁记为替换）；补丁值为该变更的紧凑 JSON 文本；超过 50 条时追加 overflow 行（其余省略），可复制整行变更（路径: 变更 补丁值）</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">变更</th><th scope="col">补丁值</th><th scope="col">操作</th></tr></thead><tbody data-xnmergepatch-rows></tbody></table></div></div>';
    }
    function mountMergePatch(raw, meta) {
      var box = card.querySelector(".ws-xnmergepatch"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnmergepatch-rows]"), exportButton = box.querySelector("[data-xnmergepatch-export]");
      var opsNode = box.querySelector('[data-xnmergepatch-stat="ops"]'); if (opsNode) opsNode.textContent = String(Number(stats.ops || 0));
      var countsNode = box.querySelector('[data-xnmergepatch-stat="counts"]'); if (countsNode) countsNode.textContent = "新增 " + String(Number(stats.added || 0)) + " / 删除 " + String(Number(stats.removed || 0)) + " / 替换 " + String(Number(stats.replaced || 0));
      var linesNode = box.querySelector('[data-xnmergepatch-stat="outputLines"]'); if (linesNode) linesNode.textContent = String(Number(stats.outputLines || 0));
      var charsNode = box.querySelector('[data-xnmergepatch-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnmergepatch-row"; tr.dataset.rowId = r.rowId; tr.dataset.path = r.path; tr.dataset.action = r.action; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnmergepatch-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnmergepatch-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnmergepatch-action", "变更", r.action, false));
        tr.appendChild(cell("td", "ws-xnmergepatch-value", "补丁值", r.value, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnmergepatch-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnmergepatchIndex = String(i + 1); btn.textContent = "复制变更"; btn.setAttribute("aria-label", "复制变更 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnmergepatch-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnmergepatchIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.path + ": " + row.action + " " + row.value, "已复制变更"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的变更"; return; }
        var lines = ["rowId\tpath\taction\tvalue"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.path, r.action, r.value].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出变更 TSV");
      });
    }

    function renderMultiPathShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnmultipath">' +
        '<div class="ws-xnpaths-head"><div><h3>取值结果与取值账本</h3><p>按首行逗号分隔的多个路径（点号 a.b 与 JSON Pointer /a/b，~1/~0 解码，/ 为根）从 JSON 中一次性取值；仅沿自有属性下钻，缺失显示（缺失）与 null 明确区分；路径数、命中/缺失、输出行数与字符数在统计区展示；取值账本逐路径列出状态与紧凑 JSON 值，可复制取值或导出 TSV。</p></div><span class="ws-xnpaths-tag">多路径取值 · 取值账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>路径数</dt><b data-xnmultipath-stat="paths">' + Number(st.paths || 0) + '</b></div><div><dt>命中/缺失</dt><b data-xnmultipath-stat="counts">命中 ' + Number(st.found || 0) + ' / 缺失 ' + Number(st.missing || 0) + '</b></div><div><dt>输出行数</dt><b data-xnmultipath-stat="outputLines">' + Number(st.outputLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnmultipath-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnmultipath-raw"><h4>取值结果</h4><pre class="result-code"><code data-xnmultipath-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnmultipath-export>复制取值 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnmultipath-table"><caption>每个请求路径一行；路径为输入首行按逗号拆分的原始路径（支持点号 a.b 与 JSON Pointer /a/b，~1/~0 解码，/ 为根）；状态为 命中/缺失；值为该路径的紧凑 JSON 值（null 显示 null，缺失显示 (缺失)）；超过 50 条时追加 overflow 行（其余省略），可复制整行取值（路径 = 值）</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">状态</th><th scope="col">值</th><th scope="col">操作</th></tr></thead><tbody data-xnmultipath-rows></tbody></table></div></div>';
    }
    function mountMultiPath(raw, meta) {
      var box = card.querySelector(".ws-xnmultipath"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnmultipath-rows]"), exportButton = box.querySelector("[data-xnmultipath-export]");
      var pathsNode = box.querySelector('[data-xnmultipath-stat="paths"]'); if (pathsNode) pathsNode.textContent = String(Number(stats.paths || 0));
      var countsNode = box.querySelector('[data-xnmultipath-stat="counts"]'); if (countsNode) countsNode.textContent = "命中 " + String(Number(stats.found || 0)) + " / 缺失 " + String(Number(stats.missing || 0));
      var linesNode = box.querySelector('[data-xnmultipath-stat="outputLines"]'); if (linesNode) linesNode.textContent = String(Number(stats.outputLines || 0));
      var charsNode = box.querySelector('[data-xnmultipath-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnmultipath-row"; tr.dataset.rowId = r.rowId; tr.dataset.path = r.path; tr.dataset.status = r.status; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnmultipath-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnmultipath-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnmultipath-status", "状态", r.status, false));
        tr.appendChild(cell("td", "ws-xnmultipath-value", "值", r.value, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnmultipath-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnmultipathIndex = String(i + 1); btn.textContent = "复制取值"; btn.setAttribute("aria-label", "复制取值 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnmultipath-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnmultipathIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.path + " = " + row.value, "已复制取值"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的取值"; return; }
        var lines = ["rowId\tpath\tstatus\tvalue"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.path, r.status, r.value].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出取值 TSV");
      });
    }

    function renderPatchApplyShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnpatchapply">' +
        '<div class="ws-xnpaths-head"><div><h3>应用结果与操作账本</h3><p>按 RFC 6902 把 Patch 数组应用到 JSON 文档（replace/add/remove，根路径 "" 整体替换/新增，~1/~0 解码），仅沿自有键遍历与写入，输出应用后的纯 JSON；操作数、替换/新增/删除、输出行数与字符数在统计区展示；操作账本逐项列出操作、路径与结果摘要，可复制操作或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON Patch · 操作账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>操作数</dt><b data-xnpatchapply-stat="ops">' + Number(st.ops || 0) + '</b></div><div><dt>替换/新增/删除</dt><b data-xnpatchapply-stat="counts">替换 ' + Number(st.replace || 0) + ' / 新增 ' + Number(st.add || 0) + ' / 删除 ' + Number(st.remove || 0) + '</b></div><div><dt>输出行数</dt><b data-xnpatchapply-stat="outputLines">' + Number(st.outputLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnpatchapply-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnpatchapply-raw"><h4>应用结果</h4><pre class="result-code"><code data-xnpatchapply-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnpatchapply-export>复制操作 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnpatchapply-table"><caption>每个 Patch 操作一行；变更为 replace/add/remove；路径为原路径（根路径显示 (root)，其余保留 / 与 ~1/~0 写法）；结果为该项操作的变更摘要（replace/add 显示紧凑值，remove 显示删除）；超过 50 条时追加 overflow 行（其余省略），可复制整行操作（操作 路径 → 结果）</caption><thead><tr><th scope="col">记录</th><th scope="col">变更</th><th scope="col">路径</th><th scope="col">结果</th><th scope="col">操作</th></tr></thead><tbody data-xnpatchapply-rows></tbody></table></div></div>';
    }
    function mountPatchApply(raw, meta) {
      var box = card.querySelector(".ws-xnpatchapply"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnpatchapply-rows]"), exportButton = box.querySelector("[data-xnpatchapply-export]");
      var opsNode = box.querySelector('[data-xnpatchapply-stat="ops"]'); if (opsNode) opsNode.textContent = String(Number(stats.ops || 0));
      var countsNode = box.querySelector('[data-xnpatchapply-stat="counts"]'); if (countsNode) countsNode.textContent = "替换 " + String(Number(stats.replace || 0)) + " / 新增 " + String(Number(stats.add || 0)) + " / 删除 " + String(Number(stats.remove || 0));
      var linesNode = box.querySelector('[data-xnpatchapply-stat="outputLines"]'); if (linesNode) linesNode.textContent = String(Number(stats.outputLines || 0));
      var charsNode = box.querySelector('[data-xnpatchapply-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnpatchapply-row"; tr.dataset.rowId = r.rowId; tr.dataset.op = r.op; tr.dataset.path = r.path; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnpatchapply-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnpatchapply-op", "变更", r.op, true));
        tr.appendChild(cell("td", "ws-xnpatchapply-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnpatchapply-result", "结果", r.result, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnpatchapply-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnpatchapplyIndex = String(i + 1); btn.textContent = "复制操作"; btn.setAttribute("aria-label", "复制操作 " + r.rowId + " " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnpatchapply-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnpatchapplyIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.op + " " + row.path + " → " + row.result, "已复制操作"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的操作"; return; }
        var lines = ["rowId\top\tpath\tresult"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.op, r.path, r.result].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出操作 TSV");
      });
    }

    function renderPtrSetShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats, opLabel = st.op === 'remove' ? '删除' : '设置';
      return '<div class="ws-xnpaths ws-xnptrset">' +
        '<div class="ws-xnpaths-head"><div><h3>修改结果与修改账本</h3><p>按 JSON Pointer 对 JSON 文档执行 set/remove（支持对象键、数组下标与 - 追加、~1/~0 转义、根路径 / 整体替换；删除需存在且拒绝 -），仅沿自有键遍历与写入，输出修改后的纯 JSON；操作、路径、输出行数与字符数在统计区展示；修改账本记录本次操作、路径与写入新值或删除前旧值，可复制修改或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON Pointer · 修改账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>操作</dt><b data-xnptrset-stat="op">' + opLabel + '</b></div><div><dt>路径</dt><b data-xnptrset-stat="path">' + esc(String(st.path || '')) + '</b></div><div><dt>输出行数</dt><b data-xnptrset-stat="outputLines">' + Number(st.outputLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnptrset-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnptrset-raw"><h4>修改结果</h4><pre class="result-code"><code data-xnptrset-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnptrset-export>复制修改 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnptrset-table"><caption>仅一条修改记录：操作为 设置/删除；路径为输入的 JSON Pointer（/ 表示根文档，~1/~0 已解码生效）；值为设置后的紧凑 JSON 值（删除时为被删除值的紧凑 JSON）；可复制该行修改（操作 路径 → 值）</caption><thead><tr><th scope="col">记录</th><th scope="col">操作</th><th scope="col">路径</th><th scope="col">值</th><th scope="col">操作</th></tr></thead><tbody data-xnptrset-rows></tbody></table></div></div>';
    }
    function mountPtrSet(raw, meta) {
      var box = card.querySelector(".ws-xnptrset"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnptrset-rows]"), exportButton = box.querySelector("[data-xnptrset-export]");
      var opNode = box.querySelector('[data-xnptrset-stat="op"]'); if (opNode) opNode.textContent = stats.op === "remove" ? "删除" : "设置";
      var pathNode = box.querySelector('[data-xnptrset-stat="path"]'); if (pathNode) pathNode.textContent = String(stats.path || "");
      var linesNode = box.querySelector('[data-xnptrset-stat="outputLines"]'); if (linesNode) linesNode.textContent = String(Number(stats.outputLines || 0));
      var charsNode = box.querySelector('[data-xnptrset-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnptrset-row"; tr.dataset.rowId = r.rowId; tr.dataset.op = r.op; tr.dataset.path = r.path; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnptrset-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnptrset-op", "操作", r.op, false));
        tr.appendChild(cell("td", "ws-xnptrset-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnptrset-value", "值", r.value, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnptrset-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnptrsetIndex = String(i + 1); btn.textContent = "复制修改"; btn.setAttribute("aria-label", "复制修改 " + r.rowId + " " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnptrset-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnptrsetIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.op + " " + row.path + " → " + row.value, "已复制修改"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的修改"; return; }
        var lines = ["rowId\top\tpath\tvalue"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.op, r.path, r.value].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出修改 TSV");
      });
    }

    function renderSchema2MdShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnschema2md">' +
        '<div class="ws-xnpaths-head"><div><h3>字段说明表与字段账本</h3><p>把 JSON Schema 转成 Markdown 字段说明表（字段/类型/必填/说明）：嵌套对象展开为 父.子，数组元素对象展开为 父[].子，逐层按自己的 required 判定必填，类型显示 array&lt;T&gt;、enum(...)、const、A | B、$ref 名，字段名与说明中的 | 与换行自动转义；字段数、必填/可选、输出行数与字符数在统计区展示；字段账本逐字段列出可复制的表格行并支持导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON Schema · 字段账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>字段数</dt><b data-xnschema2md-stat="fields">' + Number(st.fields || 0) + '</b></div><div><dt>必填/可选</dt><b data-xnschema2md-stat="counts">必填 ' + Number(st.required || 0) + ' / 可选 ' + Number(st.optional || 0) + '</b></div><div><dt>输出行数</dt><b data-xnschema2md-stat="outputLines">' + Number(st.outputLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnschema2md-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnschema2md-raw"><h4>字段说明表</h4><pre class="result-code"><code data-xnschema2md-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnschema2md-export>复制字段表 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnschema2md-table"><caption>每个字段一行（与输出表格单元格逐字一致）：字段为层级路径（嵌套对象用 父.子，数组元素对象用 父[].子）；类型为 Schema 推导标签；必填按各层 required 判定为 是/否；说明为 description（| 与换行已转义）；超过 50 行时追加 overflow 行（其余省略），可复制该行 Markdown 字段行</caption><thead><tr><th scope="col">记录</th><th scope="col">字段</th><th scope="col">类型</th><th scope="col">必填</th><th scope="col">说明</th><th scope="col">操作</th></tr></thead><tbody data-xnschema2md-rows></tbody></table></div></div>';
    }
    function mountSchema2Md(raw, meta) {
      var box = card.querySelector(".ws-xnschema2md"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnschema2md-rows]"), exportButton = box.querySelector("[data-xnschema2md-export]");
      var fieldsNode = box.querySelector('[data-xnschema2md-stat="fields"]'); if (fieldsNode) fieldsNode.textContent = String(Number(stats.fields || 0));
      var countsNode = box.querySelector('[data-xnschema2md-stat="counts"]'); if (countsNode) countsNode.textContent = "必填 " + String(Number(stats.required || 0)) + " / 可选 " + String(Number(stats.optional || 0));
      var linesNode = box.querySelector('[data-xnschema2md-stat="outputLines"]'); if (linesNode) linesNode.textContent = String(Number(stats.outputLines || 0));
      var charsNode = box.querySelector('[data-xnschema2md-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnschema2md-row"; tr.dataset.rowId = r.rowId; tr.dataset.field = r.field; tr.dataset.type = r.type; tr.dataset.required = r.required; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnschema2md-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnschema2md-field", "字段", r.field, true));
        tr.appendChild(cell("td", "ws-xnschema2md-type", "类型", r.type, true));
        tr.appendChild(cell("td", "ws-xnschema2md-required", "必填", r.required, false));
        tr.appendChild(cell("td", "ws-xnschema2md-desc", "说明", r.desc, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnschema2md-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnschema2mdIndex = String(i + 1); btn.textContent = "复制字段"; btn.setAttribute("aria-label", "复制字段 " + r.rowId + " " + r.field); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnschema2md-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnschema2mdIndex || 0); var row = allRows[idx - 1]; if (row) copyText("| " + row.field + " | " + row.type + " | " + row.required + " | " + row.desc + " |", "已复制字段"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的字段"; return; }
        var lines = ["rowId\tfield\ttype\trequired\tdescription"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.field, r.type, r.required, r.desc].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出字段表 TSV");
      });
    }

    function renderSchema2TsShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnschema2ts">' +
        '<div class="ws-xnpaths-head"><div><h3>生成代码与声明账本</h3><p>把 JSON Schema 转成 TypeScript 接口/类型：支持嵌套接口、必填/可选、联合类型、枚举/常量、$ref 与 $defs/definitions 预生成、additionalProperties 索引签名、同名冲突自动编号（User2）与同构 schema 去重；声明数、接口/类型、输出行数与字符数在统计区展示；声明账本逐条列出类型名/形态/字段数，可复制声明原文或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON Schema · 声明账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>声明数</dt><b data-xnschema2ts-stat="declarations">' + Number(st.declarations || 0) + '</b></div><div><dt>接口/类型</dt><b data-xnschema2ts-stat="counts">接口 ' + Number(st.interfaces || 0) + ' / 类型 ' + Number(st.types || 0) + '</b></div><div><dt>输出行数</dt><b data-xnschema2ts-stat="outputLines">' + Number(st.outputLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnschema2ts-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnschema2ts-raw"><h4>生成代码</h4><pre class="result-code"><code data-xnschema2ts-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnschema2ts-export>复制声明 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnschema2ts-table"><caption>每条输出声明一行（按输出顺序：$defs/definitions 先、嵌套子接口次、根接口最后；纯 type 别名仅一行）：类型名为生成/指定的接口或类型名；形态为 interface 或 type；字段数为接口的属性与索引签名行数（type 别名为 —）；可复制该条声明原文（含 export 关键字）</caption><thead><tr><th scope="col">记录</th><th scope="col">类型名</th><th scope="col">形态</th><th scope="col">字段数</th><th scope="col">操作</th></tr></thead><tbody data-xnschema2ts-rows></tbody></table></div></div>';
    }
    function mountSchema2Ts(raw, meta) {
      var box = card.querySelector(".ws-xnschema2ts"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnschema2ts-rows]"), exportButton = box.querySelector("[data-xnschema2ts-export]");
      var decNode = box.querySelector('[data-xnschema2ts-stat="declarations"]'); if (decNode) decNode.textContent = String(Number(stats.declarations || 0));
      var countsNode = box.querySelector('[data-xnschema2ts-stat="counts"]'); if (countsNode) countsNode.textContent = "接口 " + String(Number(stats.interfaces || 0)) + " / 类型 " + String(Number(stats.types || 0));
      var linesNode = box.querySelector('[data-xnschema2ts-stat="outputLines"]'); if (linesNode) linesNode.textContent = String(Number(stats.outputLines || 0));
      var charsNode = box.querySelector('[data-xnschema2ts-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnschema2ts-row"; tr.dataset.rowId = r.rowId; tr.dataset.name = r.name; tr.dataset.kind = r.kind; tr.dataset.fields = String(r.fields); tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnschema2ts-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnschema2ts-name", "类型名", r.name, true));
        tr.appendChild(cell("td", "ws-xnschema2ts-kind", "形态", r.kind, true));
        tr.appendChild(cell("td", "ws-xnschema2ts-fields", "字段数", String(r.fields), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnschema2ts-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnschema2tsIndex = String(i + 1); btn.textContent = "复制声明"; btn.setAttribute("aria-label", "复制声明 " + r.rowId + " " + r.name); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnschema2ts-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnschema2tsIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.declaration, "已复制声明"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的声明"; return; }
        var lines = ["rowId\tname\tkind\tfields\tdeclaration"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.name, r.kind, r.fields, r.declaration].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出声明 TSV");
      });
    }

    function renderSizemapShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnsizemap">' +
        '<div class="ws-xnpaths-head"><div><h3>体积分析清单与占比账本</h3><p>按顶层字段统计 UTF-8 字节与占比：对象字段计入键名、冒号与值，数组按下标 [i]，末尾给出键名与结构开销；汇总行展示总体积、顶层项数与覆盖率；占比账本逐条列出字段/字节/占比，可复制该行原文或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON 体积 · 占比账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>总体积</dt><b data-xnsizemap-stat="bytes">' + Number(st.totalBytes || 0) + '</b></div><div><dt>顶层项</dt><b data-xnsizemap-stat="items">' + Number(st.topItems || 0) + '</b></div><div><dt>结构开销</dt><b data-xnsizemap-stat="structure">' + Number(st.structureBytes || 0) + ' B（' + String(st.structurePercent || '0.0%') + '）</b></div><div><dt>字符数</dt><b data-xnsizemap-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnsizemap-raw"><h4>体积清单</h4><pre class="result-code"><code data-xnsizemap-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnsizemap-export>复制体积 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnsizemap-table"><caption>每条分析项一行（按输出顺序：顶层字段或元素按字节降序，末尾为键名与结构开销；超过 50 条时保留前 50 条并追加 overflow 行）：字段为顶层键名或数组下标 [i]，结构行为键名与结构；字节为该项 UTF-8 字节数（对象字段含键名、冒号与值；结构开销为整份体积减去各项和）；占比为该项字节占总体积的百分比（保留 1 位小数）；可复制该条分析行原文</caption><thead><tr><th scope="col">记录</th><th scope="col">字段</th><th scope="col">字节</th><th scope="col">占比</th><th scope="col">操作</th></tr></thead><tbody data-xnsizemap-rows></tbody></table></div></div>';
    }
    function mountSizemap(raw, meta) {
      var box = card.querySelector(".ws-xnsizemap"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnsizemap-rows]"), exportButton = box.querySelector("[data-xnsizemap-export]");
      var bytesNode = box.querySelector('[data-xnsizemap-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.totalBytes || 0));
      var itemsNode = box.querySelector('[data-xnsizemap-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.topItems || 0));
      var structNode = box.querySelector('[data-xnsizemap-stat="structure"]'); if (structNode) structNode.textContent = String(Number(stats.structureBytes || 0)) + " B（" + String(stats.structurePercent || "0.0%") + "）";
      var charsNode = box.querySelector('[data-xnsizemap-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnsizemap-row"; tr.dataset.rowId = r.rowId; tr.dataset.field = r.field; tr.dataset.bytes = String(r.bytes); tr.dataset.percent = r.percent; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnsizemap-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnsizemap-field", "字段", r.field, true));
        tr.appendChild(cell("td", "ws-xnsizemap-bytes", "字节", String(r.bytes), false));
        tr.appendChild(cell("td", "ws-xnsizemap-percent", "占比", r.percent, false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnsizemap-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnsizemapIndex = String(i + 1); btn.textContent = "复制项"; btn.setAttribute("aria-label", "复制项 " + r.rowId + " " + r.field); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnsizemap-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnsizemapIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.line, "已复制项"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tfield\tbytes\tpercent\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.field, r.bytes, r.percent, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出体积 TSV");
      });
    }

    function renderB64eShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnb64e">' +
        '<div class="ws-xnpaths-head"><div><h3>Base64 编码结果与片段账本</h3><p>按 3 字节一组列出 UTF-8 字节与 Base64 片段：字节段为起止范围，十六进制为该组字节，片段拼接即完整结果；URL-safe 模式把 +→-、/→_ 并去掉尾部填充；统计四宫格展示模式、输入字符、UTF-8 字节与 Base64 字符。</p></div><span class="ws-xnpaths-tag">Base64 · 片段账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>模式</dt><b data-xnb64e-stat="mode">' + esc(String(st.modeLabel || '标准')) + '</b></div><div><dt>输入字符</dt><b data-xnb64e-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>UTF-8 字节</dt><b data-xnb64e-stat="bytes">' + Number(st.utf8Bytes || 0) + ' B</b></div><div><dt>Base64 字符</dt><b data-xnb64e-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnb64e-raw"><h4>Base64 结果</h4><pre class="result-code"><code data-xnb64e-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnb64e-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnb64e-table"><caption>每条片段一行（按 3 字节一组：每组 1–3 个 UTF-8 字节对应 4 位标准 Base64 字符；URL-safe 模式把 +→-、/→_ 并去掉尾部填充；超过 50 组时保留前 50 组并追加 overflow 行）：字节段为从 1 开始的字节起止范围（末组可能不足 3 字节）；十六进制为该组 UTF-8 字节（空格分隔大写）；字节数为该组字节个数；片段为该组对应的 Base64 片段，拼接即完整结果；可复制该片段</caption><thead><tr><th scope="col">记录</th><th scope="col">字节段</th><th scope="col">十六进制</th><th scope="col">字节数</th><th scope="col">片段</th><th scope="col">操作</th></tr></thead><tbody data-xnb64e-rows></tbody></table></div></div>';
    }
    function mountB64e(raw, meta) {
      var box = card.querySelector(".ws-xnb64e"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnb64e-rows]"), exportButton = box.querySelector("[data-xnb64e-export]");
      var modeNode = box.querySelector('[data-xnb64e-stat="mode"]'); if (modeNode) modeNode.textContent = String(stats.modeLabel || "标准");
      var charsNode = box.querySelector('[data-xnb64e-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var bytesNode = box.querySelector('[data-xnb64e-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.utf8Bytes || 0)) + " B";
      var outNode = box.querySelector('[data-xnb64e-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnb64e-row"; tr.dataset.rowId = r.rowId; tr.dataset.segment = r.segment; tr.dataset.hex = r.hex; tr.dataset.count = String(r.count); tr.dataset.fragment = r.fragment; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnb64e-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnb64e-segment", "字节段", r.segment, true));
        tr.appendChild(cell("td", "ws-xnb64e-hex", "十六进制", r.hex, true));
        tr.appendChild(cell("td", "ws-xnb64e-count", "字节数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xnb64e-fragment", "片段", r.fragment, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnb64e-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnb64eIndex = String(i + 1); btn.textContent = "复制片段"; btn.setAttribute("aria-label", "复制片段 " + r.rowId + " " + r.segment); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnb64e-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnb64eIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.fragment, "已复制片段"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tsegment\thex\tcount\tfragment"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.segment, r.hex, r.count, r.fragment].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderUrleShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnurle">' +
        '<div class="ws-xnpaths-head"><div><h3>URL 编码结果与片段账本</h3><p>按 Unicode 码点逐个列出 UTF-8 字节与编码片段：保留字符原样输出，其余按 UTF-8 字节百分号编码，片段拼接即完整结果；统计四宫格展示模式、输入字符、UTF-8 字节与编码字符。</p></div><span class="ws-xnpaths-tag">URL 编码 · 片段账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>模式</dt><b data-xnurle-stat="mode">' + esc(String(st.modeLabel || '组件')) + '</b></div><div><dt>输入字符</dt><b data-xnurle-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>UTF-8 字节</dt><b data-xnurle-stat="bytes">' + Number(st.utf8Bytes || 0) + ' B</b></div><div><dt>编码字符</dt><b data-xnurle-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnurle-raw"><h4>URL 编码结果</h4><pre class="result-code"><code data-xnurle-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnurle-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnurle-table"><caption>每个码点一行（按 Unicode 码点逐个列出：码点为 U+XXXX 形式；字符为该码点原文；UTF-8 十六进制为该码点的 UTF-8 字节（空格分隔大写）；字节数为该码点的 UTF-8 字节个数；片段为该码点在当前范围（组件或整条 URL）下的编码结果，保留字符原样输出、其余按 UTF-8 字节百分号编码，拼接即完整结果；超过 50 个码点时保留前 50 行并追加 overflow 行；可复制该片段</caption><thead><tr><th scope="col">记录</th><th scope="col">码点</th><th scope="col">字符</th><th scope="col">UTF-8 十六进制</th><th scope="col">字节数</th><th scope="col">片段</th><th scope="col">操作</th></tr></thead><tbody data-xnurle-rows></tbody></table></div></div>';
    }
    function mountUrle(raw, meta) {
      var box = card.querySelector(".ws-xnurle"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnurle-rows]"), exportButton = box.querySelector("[data-xnurle-export]");
      var modeNode = box.querySelector('[data-xnurle-stat="mode"]'); if (modeNode) modeNode.textContent = String(stats.modeLabel || "组件");
      var charsNode = box.querySelector('[data-xnurle-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var bytesNode = box.querySelector('[data-xnurle-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.utf8Bytes || 0)) + " B";
      var outNode = box.querySelector('[data-xnurle-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnurle-row"; tr.dataset.rowId = r.rowId; tr.dataset.codepoint = r.codepoint; tr.dataset.char = r.char; tr.dataset.hex = r.hex; tr.dataset.count = String(r.count); tr.dataset.fragment = r.fragment; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnurle-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnurle-codepoint", "码点", r.codepoint, true));
        tr.appendChild(cell("td", "ws-xnurle-char", "字符", r.char, true));
        tr.appendChild(cell("td", "ws-xnurle-hex", "UTF-8 十六进制", r.hex, true));
        tr.appendChild(cell("td", "ws-xnurle-count", "字节数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xnurle-fragment", "片段", r.fragment, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnurle-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnurleIndex = String(i + 1); btn.textContent = "复制片段"; btn.setAttribute("aria-label", "复制片段 " + r.rowId + " " + r.codepoint); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnurle-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnurleIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.fragment, "已复制片段"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tcodepoint\tchar\thex\tcount\tfragment"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.codepoint, r.char, r.hex, r.count, r.fragment].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderUrldShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnurld">' +
        '<div class="ws-xnpaths-head"><div><h3>URL 解码结果与片段账本</h3><p>按解码片段逐个列出输入来源与解码结果：来源片段保留原文大小写，类型为转义/字面/加号，UTF-8 十六进制与字节数给出结果字节，所有结果拼接即完整原文；统计四宫格展示模式、输入字符、UTF-8 字节与解码字符。</p></div><span class="ws-xnpaths-tag">URL 解码 · 片段账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>模式</dt><b data-xnurld-stat="mode">' + esc(String(st.modeLabel || '标准')) + '</b></div><div><dt>输入字符</dt><b data-xnurld-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>UTF-8 字节</dt><b data-xnurld-stat="bytes">' + Number(st.utf8Bytes || 0) + ' B</b></div><div><dt>解码字符</dt><b data-xnurld-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnurld-raw"><h4>URL 解码结果</h4><pre class="result-code"><code data-xnurld-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnurld-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnurld-table"><caption>每个片段一行（按解码片段逐个列出：来源片段为输入中的原文（百分号转义保留原大小写、字面为字符、表单加号为 +）；类型为转义/字面/加号；UTF-8 十六进制为解码结果码点的 UTF-8 字节（空格分隔大写）；字节数为该码点字节数；解码结果为该片段解码出的字符，所有结果拼接即完整原文；超过 50 个片段时保留前 50 行并追加 overflow 行；可复制该结果</caption><thead><tr><th scope="col">记录</th><th scope="col">来源片段</th><th scope="col">类型</th><th scope="col">UTF-8 十六进制</th><th scope="col">字节数</th><th scope="col">解码结果</th><th scope="col">操作</th></tr></thead><tbody data-xnurld-rows></tbody></table></div></div>';
    }
    function mountUrld(raw, meta) {
      var box = card.querySelector(".ws-xnurld"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnurld-rows]"), exportButton = box.querySelector("[data-xnurld-export]");
      var modeNode = box.querySelector('[data-xnurld-stat="mode"]'); if (modeNode) modeNode.textContent = String(stats.modeLabel || "标准");
      var charsNode = box.querySelector('[data-xnurld-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var bytesNode = box.querySelector('[data-xnurld-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.utf8Bytes || 0)) + " B";
      var outNode = box.querySelector('[data-xnurld-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnurld-row"; tr.dataset.rowId = r.rowId; tr.dataset.source = r.source; tr.dataset.kind = r.kind; tr.dataset.hex = r.hex; tr.dataset.count = String(r.count); tr.dataset.result = r.result; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnurld-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnurld-source", "来源片段", r.source, true));
        tr.appendChild(cell("td", "ws-xnurld-kind", "类型", r.kind, false));
        tr.appendChild(cell("td", "ws-xnurld-hex", "UTF-8 十六进制", r.hex, true));
        tr.appendChild(cell("td", "ws-xnurld-count", "字节数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xnurld-result", "解码结果", r.result, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnurld-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnurldIndex = String(i + 1); btn.textContent = "复制结果"; btn.setAttribute("aria-label", "复制结果 " + r.rowId + " " + r.kind); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnurld-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnurldIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.result, "已复制结果"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tsource\tkind\thex\tcount\tresult"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.source, r.kind, r.hex, r.count, r.result].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderHexeShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnhexe">' +
        '<div class="ws-xnpaths-head"><div><h3>十六进制编码结果与片段账本</h3><p>按 Unicode 码点逐个列出 UTF-8 字节与十六进制片段：带空格模式字节间以空格分隔、连写模式直接拼接，片段按模式拼接即完整结果；统计四宫格展示模式、输入字符、UTF-8 字节与编码字符。</p></div><span class="ws-xnpaths-tag">十六进制 · 片段账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>模式</dt><b data-xnhexe-stat="mode">' + esc(String(st.modeLabel || '带空格')) + '</b></div><div><dt>输入字符</dt><b data-xnhexe-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>UTF-8 字节</dt><b data-xnhexe-stat="bytes">' + Number(st.utf8Bytes || 0) + ' B</b></div><div><dt>编码字符</dt><b data-xnhexe-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnhexe-raw"><h4>十六进制结果</h4><pre class="result-code"><code data-xnhexe-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnhexe-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnhexe-table"><caption>每个字符一行（按 Unicode 码点逐个列出：字符为该码点原文（孤立代理项按 TextEncoder 替换为 U+FFFD）；码点为 U+XXXX 形式；UTF-8 字节为该码点的 UTF-8 字节（小写十六进制、空格分隔）；字节数为该码点的 UTF-8 字节个数；片段为该码点在当前输出格式下的十六进制片段（带空格模式字节间以空格分隔、连写模式直接拼接），所有片段按模式拼接即完整结果；超过 50 个字符时保留前 50 行并追加 overflow 行；可复制该片段</caption><thead><tr><th scope="col">记录</th><th scope="col">字符</th><th scope="col">码点</th><th scope="col">UTF-8 字节</th><th scope="col">字节数</th><th scope="col">片段</th><th scope="col">操作</th></tr></thead><tbody data-xnhexe-rows></tbody></table></div></div>';
    }
    function mountHexe(raw, meta) {
      var box = card.querySelector(".ws-xnhexe"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnhexe-rows]"), exportButton = box.querySelector("[data-xnhexe-export]");
      var modeNode = box.querySelector('[data-xnhexe-stat="mode"]'); if (modeNode) modeNode.textContent = String(stats.modeLabel || "带空格");
      var charsNode = box.querySelector('[data-xnhexe-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var bytesNode = box.querySelector('[data-xnhexe-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.utf8Bytes || 0)) + " B";
      var outNode = box.querySelector('[data-xnhexe-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnhexe-row"; tr.dataset.rowId = r.rowId; tr.dataset.char = r.char; tr.dataset.codepoint = r.codepoint; tr.dataset.bytes = r.bytes; tr.dataset.count = String(r.count); tr.dataset.fragment = r.fragment; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnhexe-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnhexe-char", "字符", r.char, true));
        tr.appendChild(cell("td", "ws-xnhexe-codepoint", "码点", r.codepoint, true));
        tr.appendChild(cell("td", "ws-xnhexe-bytes", "UTF-8 字节", r.bytes, true));
        tr.appendChild(cell("td", "ws-xnhexe-count", "字节数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xnhexe-fragment", "片段", r.fragment, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnhexe-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnhexeIndex = String(i + 1); btn.textContent = "复制片段"; btn.setAttribute("aria-label", "复制片段 " + r.rowId + " " + r.codepoint); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnhexe-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnhexeIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.fragment, "已复制片段"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tchar\tcodepoint\tbytes\tcount\tfragment"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.char, r.codepoint, r.bytes, r.count, r.fragment].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderHexdShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnhexd">' +
        '<div class="ws-xnpaths-head"><div><h3>十六进制解码结果与片段账本</h3><p>按 Unicode 码点逐个列出字节来源与解码字符：来源字节为小写十六进制（空格分隔），输入开头的 BOM 按 TextDecoder 默认剥离；统计四宫格展示输入字符、有效字节、解码字符与码点。</p></div><span class="ws-xnpaths-tag">UTF-8 · 片段账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>输入字符</dt><b data-xnhexd-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>有效字节</dt><b data-xnhexd-stat="bytes">' + Number(st.byteCount || 0) + ' B</b></div><div><dt>解码字符</dt><b data-xnhexd-stat="output">' + Number(st.outputChars || 0) + '</b></div><div><dt>码点</dt><b data-xnhexd-stat="codepoints">' + Number(st.codepoints || 0) + '</b></div></dl>' +
        '<div class="ws-xnhexd-raw"><h4>解码结果</h4><pre class="result-code"><code data-xnhexd-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnhexd-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnhexd-table"><caption>每个字符一行（按 Unicode 码点逐个列出：来源字节为该码点的 UTF-8 字节（小写十六进制、空格分隔；输入开头的 BOM EF BB BF 按 TextDecoder 默认剥离、不入账本）；字节数为该码点字节数；码点为 U+XXXX 形式；解码字符为该码点解码出的字符，所有字符拼接即完整原文；超过 50 个字符时保留前 50 行并追加 overflow 行；可复制该字符</caption><thead><tr><th scope="col">记录</th><th scope="col">来源字节</th><th scope="col">字节数</th><th scope="col">码点</th><th scope="col">解码字符</th><th scope="col">操作</th></tr></thead><tbody data-xnhexd-rows></tbody></table></div></div>';
    }
    function mountHexd(raw, meta) {
      var box = card.querySelector(".ws-xnhexd"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnhexd-rows]"), exportButton = box.querySelector("[data-xnhexd-export]");
      var charsNode = box.querySelector('[data-xnhexd-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var bytesNode = box.querySelector('[data-xnhexd-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.byteCount || 0)) + " B";
      var outNode = box.querySelector('[data-xnhexd-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      var cpsNode = box.querySelector('[data-xnhexd-stat="codepoints"]'); if (cpsNode) cpsNode.textContent = String(Number(stats.codepoints || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnhexd-row"; tr.dataset.rowId = r.rowId; tr.dataset.source = r.source; tr.dataset.count = String(r.count); tr.dataset.codepoint = r.codepoint; tr.dataset.char = r.char; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnhexd-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnhexd-source", "来源字节", r.source, true));
        tr.appendChild(cell("td", "ws-xnhexd-count", "字节数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xnhexd-codepoint", "码点", r.codepoint, true));
        tr.appendChild(cell("td", "ws-xnhexd-char", "解码字符", r.char, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnhexd-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnhexdIndex = String(i + 1); btn.textContent = "复制字符"; btn.setAttribute("aria-label", "复制字符 " + r.rowId + " " + r.codepoint); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment(); allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnhexd-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnhexdIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.char, "已复制字符"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tsource\tcount\tcodepoint\tchar"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.source, r.count, r.codepoint, r.char].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderBineShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnbine">' +
        '<div class="ws-xnpaths-head"><div><h3>二进制编码结果与片段账本</h3><p>按 Unicode 码点逐个列出 UTF-8 字节与 8 位二进制片段：带空格模式字节间以空格分隔、连写模式直接拼接，片段按模式拼接即完整结果；统计四宫格展示模式、输入字符、UTF-8 字节与编码字符。</p></div><span class="ws-xnpaths-tag">二进制 · 片段账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>模式</dt><b data-xnbine-stat="mode">' + esc(String(st.modeLabel || '带空格')) + '</b></div><div><dt>输入字符</dt><b data-xnbine-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>UTF-8 字节</dt><b data-xnbine-stat="bytes">' + Number(st.utf8Bytes || 0) + ' B</b></div><div><dt>编码字符</dt><b data-xnbine-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnbine-raw"><h4>二进制结果</h4><pre class="result-code"><code data-xnbine-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnbine-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnbine-table"><caption>每个字符一行（按 Unicode 码点逐个列出：字符为该码点原文（孤立代理项按 TextEncoder 替换为 U+FFFD）；码点为 U+XXXX 形式；UTF-8 字节为该码点的 UTF-8 字节（小写十六进制、空格分隔）；字节数为该码点的 UTF-8 字节个数；片段为该码点在当前输出格式下的 8 位二进制片段（带空格模式字节间以空格分隔、连写模式直接拼接），所有片段按模式拼接即完整结果；超过 50 个字符时保留前 50 行并追加 overflow 行；可复制该片段</caption><thead><tr><th scope="col">记录</th><th scope="col">字符</th><th scope="col">码点</th><th scope="col">UTF-8 字节</th><th scope="col">字节数</th><th scope="col">片段</th><th scope="col">操作</th></tr></thead><tbody data-xnbine-rows></tbody></table></div></div>';
    }
    function mountBine(raw, meta) {
      var box = card.querySelector(".ws-xnbine"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnbine-rows]"), exportButton = box.querySelector("[data-xnbine-export]");
      var modeNode = box.querySelector('[data-xnbine-stat="mode"]'); if (modeNode) modeNode.textContent = String(stats.modeLabel || "带空格");
      var charsNode = box.querySelector('[data-xnbine-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var bytesNode = box.querySelector('[data-xnbine-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.utf8Bytes || 0)) + " B";
      var outNode = box.querySelector('[data-xnbine-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnbine-row"; tr.dataset.rowId = r.rowId; tr.dataset.char = r.char; tr.dataset.codepoint = r.codepoint; tr.dataset.bytes = r.bytes; tr.dataset.count = String(r.count); tr.dataset.fragment = r.fragment; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnbine-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnbine-char", "字符", r.char, true));
        tr.appendChild(cell("td", "ws-xnbine-codepoint", "码点", r.codepoint, true));
        tr.appendChild(cell("td", "ws-xnbine-bytes", "UTF-8 字节", r.bytes, true));
        tr.appendChild(cell("td", "ws-xnbine-count", "字节数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xnbine-fragment", "片段", r.fragment, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnbine-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnbineIndex = String(i + 1); btn.textContent = "复制片段"; btn.setAttribute("aria-label", "复制片段 " + r.rowId + " " + r.codepoint); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment(); allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnbine-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnbineIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.fragment, "已复制片段"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tchar\tcodepoint\tbytes\tcount\tfragment"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.char, r.codepoint, r.bytes, r.count, r.fragment].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderBindShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnbind">' +
        '<div class="ws-xnpaths-head"><div><h3>二进制解码结果与片段账本</h3><p>按 Unicode 码点逐个列出来源位与解码字符：来源位为 8 位二进制组（空格分隔），开头 BOM 按 TextDecoder 默认剥离，无效 UTF-8 按最大子部替换为 U+FFFD；统计四宫格展示输入字符、有效字节、解码字符与码点。</p></div><span class="ws-xnpaths-tag">二进制 · 片段账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>输入字符</dt><b data-xnbind-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>有效字节</dt><b data-xnbind-stat="bytes">' + Number(st.byteCount || 0) + ' B</b></div><div><dt>解码字符</dt><b data-xnbind-stat="output">' + Number(st.outputChars || 0) + '</b></div><div><dt>码点</dt><b data-xnbind-stat="codepoints">' + Number(st.codepoints || 0) + '</b></div></dl>' +
        '<div class="ws-xnbind-raw"><h4>解码结果</h4><pre class="result-code"><code data-xnbind-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnbind-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnbind-table"><caption>每个字符一行（按 Unicode 码点逐个列出：来源位为该码点解码所消耗的 8 位二进制组（空格分隔；输入开头的 BOM 11101111 10111011 10111111 按 TextDecoder 默认剥离、不入账本；无效 UTF-8 按最大子部替换为 U+FFFD 并记录所消耗位组）；字节数为消耗字节数；码点为 U+XXXX 形式；解码字符为该码点解码出的字符，所有字符拼接即完整原文；超过 50 个字符时保留前 50 行并追加 overflow 行；可复制该字符</caption><thead><tr><th scope="col">记录</th><th scope="col">来源位</th><th scope="col">字节数</th><th scope="col">码点</th><th scope="col">解码字符</th><th scope="col">操作</th></tr></thead><tbody data-xnbind-rows></tbody></table></div></div>';
    }
    function mountBind(raw, meta) {
      var box = card.querySelector(".ws-xnbind"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnbind-rows]"), exportButton = box.querySelector("[data-xnbind-export]");
      var charsNode = box.querySelector('[data-xnbind-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var bytesNode = box.querySelector('[data-xnbind-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.byteCount || 0)) + " B";
      var outNode = box.querySelector('[data-xnbind-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      var cpsNode = box.querySelector('[data-xnbind-stat="codepoints"]'); if (cpsNode) cpsNode.textContent = String(Number(stats.codepoints || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnbind-row"; tr.dataset.rowId = r.rowId; tr.dataset.source = r.source; tr.dataset.count = String(r.count); tr.dataset.codepoint = r.codepoint; tr.dataset.char = r.char; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnbind-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnbind-source", "来源位", r.source, true));
        tr.appendChild(cell("td", "ws-xnbind-count", "字节数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xnbind-codepoint", "码点", r.codepoint, true));
        tr.appendChild(cell("td", "ws-xnbind-char", "解码字符", r.char, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnbind-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnbindIndex = String(i + 1); btn.textContent = "复制字符"; btn.setAttribute("aria-label", "复制字符 " + r.rowId + " " + r.codepoint); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment(); allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnbind-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnbindIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.char, "已复制字符"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tsource\tcount\tcodepoint\tchar"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.source, r.count, r.codepoint, r.char].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderRot13Shell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnrot13">' +
        '<div class="ws-xnpaths-head"><div><h3>字母数字位移结果与映射账本</h3><p>按 Unicode 码点逐个列出原字符、位移规则与结果字符：字母 ROT13 循环后移 13 位、数字 ROT5 循环后移 5 位、不变表示该模式不处理并原样保留；首行 r13/r5/r18 前缀已剥离；统计四宫格展示输入字符、字母、数字与结果字符。</p></div><span class="ws-xnpaths-tag">字母数字 · 映射账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>输入字符</dt><b data-xnrot13-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>字母</dt><b data-xnrot13-stat="letters">' + Number(st.letters || 0) + '</b></div><div><dt>数字</dt><b data-xnrot13-stat="digits">' + Number(st.digits || 0) + '</b></div><div><dt>结果字符</dt><b data-xnrot13-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnrot13-raw"><h4>位移结果</h4><pre class="result-code"><code data-xnrot13-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnrot13-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnrot13-table"><caption>每个字符一行（按 Unicode 码点逐个列出：原字符为输入中的字符；码点为 U+XXXX 形式（非 BMP 字符按单个码点一行，U+1F600 等）；规则为对该字符应用的位移规则：字母 ROT13 表示英文字母循环后移 13 位、数字 ROT5 表示 ASCII 数字循环后移 5 位、不变表示该模式不处理该字符且原样保留；结果字符为该字符位移后的字符，所有字符拼接即完整原文；首行 r13/r5/r18 前缀已剥离、不入账本；超过 50 个字符时保留前 50 行并追加 overflow 行；可复制该字符</caption><thead><tr><th scope="col">记录</th><th scope="col">原字符</th><th scope="col">码点</th><th scope="col">规则</th><th scope="col">结果字符</th><th scope="col">操作</th></tr></thead><tbody data-xnrot13-rows></tbody></table></div></div>';
    }
    function mountRot13(raw, meta) {
      var box = card.querySelector(".ws-xnrot13"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnrot13-rows]"), exportButton = box.querySelector("[data-xnrot13-export]");
      var charsNode = box.querySelector('[data-xnrot13-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var lettersNode = box.querySelector('[data-xnrot13-stat="letters"]'); if (lettersNode) lettersNode.textContent = String(Number(stats.letters || 0));
      var digitsNode = box.querySelector('[data-xnrot13-stat="digits"]'); if (digitsNode) digitsNode.textContent = String(Number(stats.digits || 0));
      var outNode = box.querySelector('[data-xnrot13-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnrot13-row"; tr.dataset.rowId = r.rowId; tr.dataset.original = r.original; tr.dataset.codepoint = r.codepoint; tr.dataset.rule = r.rule; tr.dataset.result = r.result; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnrot13-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnrot13-original", "原字符", r.original, true));
        tr.appendChild(cell("td", "ws-xnrot13-codepoint", "码点", r.codepoint, true));
        tr.appendChild(cell("td", "ws-xnrot13-rule", "规则", r.rule, false));
        tr.appendChild(cell("td", "ws-xnrot13-result", "结果字符", r.result, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnrot13-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnrot13Index = String(i + 1); btn.textContent = "复制字符"; btn.setAttribute("aria-label", "复制字符 " + r.rowId + " " + r.codepoint); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment(); allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnrot13-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnrot13Index || 0); var row = allRows[idx - 1]; if (row) copyText(row.result, "已复制字符"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\toriginal\tcodepoint\trule\tresult"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.original, r.codepoint, r.rule, r.result].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderCaesarShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xncaesar">' +
        '<div class="ws-xnpaths-head"><div><h3>凯撒位移结果与映射账本</h3><p>按 Unicode 码点逐个列出原字符、位移规则与结果字符：字母 +N 表示 ASCII 字母按生效位移量 N 向后循环移动，不变表示非字母原样保留；首行 1–25 的数字前缀已剥离，范围外前缀保留为原文；统计四宫格展示输入字符、字母、位移量与结果字符。</p></div><span class="ws-xnpaths-tag">凯撒位移 · 映射账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>输入字符</dt><b data-xncaesar-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>字母</dt><b data-xncaesar-stat="letters">' + Number(st.letters || 0) + '</b></div><div><dt>位移量</dt><b data-xncaesar-stat="shift">' + Number(st.shift || 0) + '</b></div><div><dt>结果字符</dt><b data-xncaesar-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xncaesar-raw"><h4>位移结果</h4><pre class="result-code"><code data-xncaesar-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xncaesar-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xncaesar-table"><caption>每个字符一行（按 Unicode 码点逐个列出：原字符为输入中的字符；码点为 U+XXXX 形式（非 BMP 字符按单个码点一行，U+1F600 等）；规则为对该字符应用的位移规则：字母 +N 表示英文字母按生效位移量 N 向后循环移动（Z 之后回到 A），不变表示该字符不是 ASCII 字母且原样保留；结果字符为该字符位移后的字符，所有字符拼接即完整原文；首行 1–25 的数字前缀已剥离、不入账本（范围外数字前缀保留为原文）；超过 50 个字符时保留前 50 行并追加 overflow 行；可复制该字符</caption><thead><tr><th scope="col">记录</th><th scope="col">原字符</th><th scope="col">码点</th><th scope="col">规则</th><th scope="col">结果字符</th><th scope="col">操作</th></tr></thead><tbody data-xncaesar-rows></tbody></table></div></div>';
    }
    function mountCaesar(raw, meta) {
      var box = card.querySelector(".ws-xncaesar"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xncaesar-rows]"), exportButton = box.querySelector("[data-xncaesar-export]");
      var charsNode = box.querySelector('[data-xncaesar-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var lettersNode = box.querySelector('[data-xncaesar-stat="letters"]'); if (lettersNode) lettersNode.textContent = String(Number(stats.letters || 0));
      var shiftNode = box.querySelector('[data-xncaesar-stat="shift"]'); if (shiftNode) shiftNode.textContent = String(Number(stats.shift || 0));
      var outNode = box.querySelector('[data-xncaesar-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xncaesar-row"; tr.dataset.rowId = r.rowId; tr.dataset.original = r.original; tr.dataset.codepoint = r.codepoint; tr.dataset.rule = r.rule; tr.dataset.result = r.result; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xncaesar-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xncaesar-original", "原字符", r.original, true));
        tr.appendChild(cell("td", "ws-xncaesar-codepoint", "码点", r.codepoint, true));
        tr.appendChild(cell("td", "ws-xncaesar-rule", "规则", r.rule, false));
        tr.appendChild(cell("td", "ws-xncaesar-result", "结果字符", r.result, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xncaesar-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xncaesarIndex = String(i + 1); btn.textContent = "复制字符"; btn.setAttribute("aria-label", "复制字符 " + r.rowId + " " + r.codepoint); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment(); allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xncaesar-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xncaesarIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.result, "已复制字符"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\toriginal\tcodepoint\trule\tresult"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.original, r.codepoint, r.rule, r.result].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderMorseShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnmorse">' +
        '<div class="ws-xnpaths-head"><div><h3>摩斯电码编码结果与符号账本</h3><p>按输出词元逐个列出原字符、类型与摩斯码：字母（A–Z）与数字（0–9）给出摩斯符号，空格按所选分隔符输出；未映射字符（标点、中文、emoji）按原算法丢弃；首行 slash/pipe 前缀已剥离；统计四宫格展示输入字符、编码字符、输出词元与结果字符。</p></div><span class="ws-xnpaths-tag">摩斯电码 · 符号账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>输入字符</dt><b data-xnmorse-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>编码字符</dt><b data-xnmorse-stat="encoded">' + Number(st.encoded || 0) + '</b></div><div><dt>输出词元</dt><b data-xnmorse-stat="tokens">' + Number(st.tokens || 0) + '</b></div><div><dt>结果字符</dt><b data-xnmorse-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnmorse-raw"><h4>电码结果</h4><pre class="result-code"><code data-xnmorse-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnmorse-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnmorse-table"><caption>每个词元一行（按输出词元逐个列出：原字符为大写后的输入字符（空格显示空格）；码点为 U+XXXX 形式（空格 U+0020）；类型为字母（A–Z）、数字（0–9）或空格（按所选分隔符输出 / 或 |）；摩斯码为该字符对应的摩斯符号或分隔符；所有词元以单空格拼接即完整电码；未映射字符（标点、中文、emoji 等）按原算法丢弃、不出现在账本；首行 slash/pipe 前缀已剥离、不入账本；超过 50 个词元时保留前 50 行并追加 overflow 行；可复制该符号</caption><thead><tr><th scope="col">记录</th><th scope="col">原字符</th><th scope="col">码点</th><th scope="col">类型</th><th scope="col">摩斯码</th><th scope="col">操作</th></tr></thead><tbody data-xnmorse-rows></tbody></table></div></div>';
    }
    function mountMorse(raw, meta) {
      var box = card.querySelector(".ws-xnmorse"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnmorse-rows]"), exportButton = box.querySelector("[data-xnmorse-export]");
      var charsNode = box.querySelector('[data-xnmorse-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var encNode = box.querySelector('[data-xnmorse-stat="encoded"]'); if (encNode) encNode.textContent = String(Number(stats.encoded || 0));
      var tokNode = box.querySelector('[data-xnmorse-stat="tokens"]'); if (tokNode) tokNode.textContent = String(Number(stats.tokens || 0));
      var outNode = box.querySelector('[data-xnmorse-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnmorse-row"; tr.dataset.rowId = r.rowId; tr.dataset.original = r.original; tr.dataset.codepoint = r.codepoint; tr.dataset.type = r.type; tr.dataset.symbol = r.symbol; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnmorse-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnmorse-original", "原字符", r.original, true));
        tr.appendChild(cell("td", "ws-xnmorse-codepoint", "码点", r.codepoint, true));
        tr.appendChild(cell("td", "ws-xnmorse-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xnmorse-symbol", "摩斯码", r.symbol, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnmorse-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnmorseIndex = String(i + 1); btn.textContent = "复制字符"; btn.setAttribute("aria-label", "复制字符 " + r.rowId + " " + r.codepoint); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment(); allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnmorse-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnmorseIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.symbol, "已复制字符"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\toriginal\tcodepoint\ttype\tsymbol"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.original, r.codepoint, r.type, r.symbol].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderRomanShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnroman">' +
        '<div class="ws-xnpaths-head"><div><h3>罗马数字转换结果与分解账本</h3><p>按 13 级贪心表逐项列出数值、罗马符号、加法/减法组合类型与累计值：1969 分解为 M(1000) → CM(900) → L(50) → X(10) → IX(9)，累计最终等于原数字；统计四宫格展示输入字符、数值、符号数与结果长度。</p></div><span class="ws-xnpaths-tag">罗马数字 · 分解账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>输入字符</dt><b data-xnroman-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>数值</dt><b data-xnroman-stat="number">' + Number(st.number || 0) + '</b></div><div><dt>符号数</dt><b data-xnroman-stat="tokens">' + Number(st.tokens || 0) + '</b></div><div><dt>结果长度</dt><b data-xnroman-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnroman-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnroman-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnroman-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnroman-table"><caption>每项分解一行（按 13 级贪心表逐项列出：数值为该档对应的数值（1000/900/500/400/100/90/50/40/10/9/5/4/1）；符号为该档的罗马符号（M/CM/D/CD/C/XC/L/XL/X/IX/V/IV/I）；类型为加法（单字符）或减法组合（双字符）；累计为按顺序应用该项后的数值累计，最终累计等于原数字；所有符号拼接即完整罗马数字；超过 50 项时保留前 50 行并追加 overflow 行（1–3999 最多 15 项，此上限不可达）；可复制该符号</caption><thead><tr><th scope="col">记录</th><th scope="col">数值</th><th scope="col">符号</th><th scope="col">类型</th><th scope="col">累计</th><th scope="col">操作</th></tr></thead><tbody data-xnroman-rows></tbody></table></div></div>';
    }
    function mountRoman(raw, meta) {
      var box = card.querySelector(".ws-xnroman"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnroman-rows]"), exportButton = box.querySelector("[data-xnroman-export]");
      var charsNode = box.querySelector('[data-xnroman-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var numNode = box.querySelector('[data-xnroman-stat="number"]'); if (numNode) numNode.textContent = String(Number(stats.number || 0));
      var tokNode = box.querySelector('[data-xnroman-stat="tokens"]'); if (tokNode) tokNode.textContent = String(Number(stats.tokens || 0));
      var outNode = box.querySelector('[data-xnroman-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnroman-row"; tr.dataset.rowId = r.rowId; tr.dataset.value = String(r.value); tr.dataset.symbol = r.symbol; tr.dataset.kind = r.kind; tr.dataset.cumulative = String(r.cumulative); tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnroman-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnroman-value", "数值", String(r.value), false));
        tr.appendChild(cell("td", "ws-xnroman-symbol", "符号", r.symbol, true));
        tr.appendChild(cell("td", "ws-xnroman-kind", "类型", r.kind, false));
        tr.appendChild(cell("td", "ws-xnroman-cumulative", "累计", String(r.cumulative), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnroman-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnromanIndex = String(i + 1); btn.textContent = "复制符号"; btn.setAttribute("aria-label", "复制符号 " + r.rowId + " " + r.symbol); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment(); allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnroman-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnromanIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.symbol, "已复制符号"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tvalue\tsymbol\tkind\tcumulative"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.value, r.symbol, r.kind, r.cumulative].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderBase32eShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnb32e">' +
        '<div class="ws-xnpaths-head"><div><h3>Base32 编码结果与片段账本</h3><p>按 UTF-8 字节每 5 字节一块逐块列出字节段、UTF-8 字节、字节数与 Base32 片段：标准模式含 = 填充，无填充模式仅末块去尾部 =，8 字符分组模式各块以单空格拼接；仅去前缀后为空才报错，空白字符按 UTF-8 正常编码；统计四宫格展示输入字符、UTF-8 字节、Base32 块与结果字符。</p></div><span class="ws-xnpaths-tag">Base32 · 片段账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>输入字符</dt><b data-xnb32e-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>UTF-8 字节</dt><b data-xnb32e-stat="bytes">' + Number(st.utf8Bytes || 0) + ' B</b></div><div><dt>Base32 块</dt><b data-xnb32e-stat="quantums">' + Number(st.quantums || 0) + '</b></div><div><dt>结果字符</dt><b data-xnb32e-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnb32e-raw"><h4>换算结果</h4><pre class="result-code"><code data-xnb32e-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnb32e-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnb32e-table"><caption>每个字节段一行（按 UTF-8 字节每 5 字节一块逐块列出：字节段为 1-based 起止字节区间（如 1–5）；UTF-8 字节为块内字节的大写十六进制（空格分隔）；字节数为块内字节数（1–5）；Base32 片段为该块编码出的 8 字符片段（标准模式含 = 填充；无填充模式仅末块去掉尾部 =；8 字符分组模式各块以单空格拼接即完整输出）；所有片段按所选模式拼接即完整结果；只去掉首行 pad/nopad/group8 前缀后为空才报错，空白字符按 UTF-8 正常编码；超过 50 块时保留前 50 行并追加 overflow 行；可复制该片段</caption><thead><tr><th scope="col">记录</th><th scope="col">字节段</th><th scope="col">UTF-8 字节</th><th scope="col">字节数</th><th scope="col">Base32 片段</th><th scope="col">操作</th></tr></thead><tbody data-xnb32e-rows></tbody></table></div></div>';
    }
    function mountBase32e(raw, meta) {
      var box = card.querySelector(".ws-xnb32e"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnb32e-rows]"), exportButton = box.querySelector("[data-xnb32e-export]");
      var charsNode = box.querySelector('[data-xnb32e-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var bytesNode = box.querySelector('[data-xnb32e-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.utf8Bytes || 0)) + " B";
      var qNode = box.querySelector('[data-xnb32e-stat="quantums"]'); if (qNode) qNode.textContent = String(Number(stats.quantums || 0));
      var outNode = box.querySelector('[data-xnb32e-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnb32e-row"; tr.dataset.rowId = r.rowId; tr.dataset.segment = r.segment; tr.dataset.hex = r.hex; tr.dataset.count = String(r.count); tr.dataset.fragment = r.fragment; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnb32e-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnb32e-segment", "字节段", r.segment, false));
        tr.appendChild(cell("td", "ws-xnb32e-hex", "UTF-8 字节", r.hex, true));
        tr.appendChild(cell("td", "ws-xnb32e-count", "字节数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xnb32e-fragment", "Base32 片段", r.fragment, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnb32e-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnb32eIndex = String(i + 1); btn.textContent = "复制片段"; btn.setAttribute("aria-label", "复制片段 " + r.rowId + " " + r.segment); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment(); allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnb32e-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnb32eIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.fragment, "已复制片段"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tsegment\thex\tcount\tfragment"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.segment, r.hex, r.count, r.fragment].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderBase32dShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnb32d">' +
        '<div class="ws-xnpaths-head"><div><h3>Base32 解码结果与字节账本</h3><p>按清理后的 Base32 字符每 8 字符一块逐块列出区段、片段、字节数与 UTF-8 字节：先删全部空白再剥尾部 =（R1033 清理顺序），因此尾部空白与任意位置空白均容忍；非法字符位号为清理后位号；所有块字节拼接后经 UTF-8 非 fatal 解码即完整结果；统计四宫格展示输入字符、Base32 字符、字节数与结果字符。</p></div><span class="ws-xnpaths-tag">Base32 解码 · 字节账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>输入字符</dt><b data-xnb32d-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>Base32 字符</dt><b data-xnb32d-stat="base32">' + Number(st.base32Chars || 0) + '</b></div><div><dt>字节数</dt><b data-xnb32d-stat="bytes">' + Number(st.bytes || 0) + ' B</b></div><div><dt>结果字符</dt><b data-xnb32d-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnb32d-raw"><h4>换算结果</h4><pre class="result-code"><code data-xnb32d-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnb32d-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnb32d-table"><caption>每个 Base32 块一行（按清理后 Base32 字符每 8 字符一块逐块列出：区段为 1-based 字符区间（如 1–8，尾块不足 8 字符按补 = 后的 8 字符计）；Base32 片段为该块 8 字符（不足处以 = 补齐还原）；字节数为该块解码出的字节数（1–5）；UTF-8 字节为该块字节的大写十六进制（空格分隔）；所有块字节拼接后经 UTF-8 非 fatal 解码即完整结果；清理顺序为先删全部空白再剥尾部 =，因此空白可在任意位置、尾部空白容忍（R1033）；非法字符位号为清理后字符位号；超过 50 块时保留前 50 行并追加 overflow 行；可复制该块字节</caption><thead><tr><th scope="col">记录</th><th scope="col">区段</th><th scope="col">Base32 片段</th><th scope="col">字节数</th><th scope="col">UTF-8 字节</th><th scope="col">操作</th></tr></thead><tbody data-xnb32d-rows></tbody></table></div></div>';
    }
    function mountBase32d(raw, meta) {
      var box = card.querySelector(".ws-xnb32d"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnb32d-rows]"), exportButton = box.querySelector("[data-xnb32d-export]");
      var charsNode = box.querySelector('[data-xnb32d-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var b32Node = box.querySelector('[data-xnb32d-stat="base32"]'); if (b32Node) b32Node.textContent = String(Number(stats.base32Chars || 0));
      var bytesNode = box.querySelector('[data-xnb32d-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.bytes || 0)) + " B";
      var outNode = box.querySelector('[data-xnb32d-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnb32d-row"; tr.dataset.rowId = r.rowId; tr.dataset.segment = r.segment; tr.dataset.fragment = r.fragment; tr.dataset.count = String(r.count); tr.dataset.hex = r.hex; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnb32d-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnb32d-segment", "区段", r.segment, false));
        tr.appendChild(cell("td", "ws-xnb32d-fragment", "Base32 片段", r.fragment, true));
        tr.appendChild(cell("td", "ws-xnb32d-count", "字节数", String(r.count), false));
        tr.appendChild(cell("td", "ws-xnb32d-hex", "UTF-8 字节", r.hex, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnb32d-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnb32dIndex = String(i + 1); btn.textContent = "复制字节"; btn.setAttribute("aria-label", "复制字节 " + r.rowId + " " + r.segment); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment(); allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnb32d-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnb32dIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.hex, "已复制字节"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tsegment\tfragment\tcount\thex"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.segment, r.fragment, r.count, r.hex].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderBase58eShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnb58e">' +
        '<div class="ws-xnpaths-head"><div><h3>Base58 编码结果与字符账本</h3><p>逐 Unicode 码点列出原字符、码点、UTF-8 字节与字节数：所有字符 UTF-8 字节合并后按 BigInt 转 Base58，前导零字节按字母表首字符重复；空白字符正常编码，仅去前缀后为空才报错；统计四宫格展示输入字符、UTF-8 字节、前导零与结果字符。</p></div><span class="ws-xnpaths-tag">Base58 · 字符账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>输入字符</dt><b data-xnb58e-stat="chars">' + Number(st.inputChars || 0) + '</b></div><div><dt>UTF-8 字节</dt><b data-xnb58e-stat="bytes">' + Number(st.utf8Bytes || 0) + ' B</b></div><div><dt>前导零</dt><b data-xnb58e-stat="zeros">' + Number(st.leadingZeros || 0) + '</b></div><div><dt>结果字符</dt><b data-xnb58e-stat="output">' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnb58e-raw"><h4>换算结果</h4><pre class="result-code"><code data-xnb58e-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnb58e-export>复制片段 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnb58e-table"><caption>每个字符一行（按 Unicode 码点逐个列出：原字符为去前缀后的输入字符；码点为 U+XXXX 形式（非 BMP 字符按单个码点一行，U+1F600 等）；UTF-8 字节为该字符 UTF-8 编码的大写十六进制（空格分隔）；字节数为该字符 UTF-8 字节数；所有字符 UTF-8 字节合并后按 BigInt 转 Base58，前导零字节按字母表首字符重复，空内容或仅去前缀后为空才报错，空白字符正常编码；超过 50 个字符时保留前 50 行并追加 overflow 行；可复制该字节</caption><thead><tr><th scope="col">记录</th><th scope="col">原字符</th><th scope="col">码点</th><th scope="col">UTF-8 字节</th><th scope="col">字节数</th><th scope="col">操作</th></tr></thead><tbody data-xnb58e-rows></tbody></table></div></div>';
    }
    function mountBase58e(raw, meta) {
      var box = card.querySelector(".ws-xnb58e"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnb58e-rows]"), exportButton = box.querySelector("[data-xnb58e-export]");
      var charsNode = box.querySelector('[data-xnb58e-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0));
      var bytesNode = box.querySelector('[data-xnb58e-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.utf8Bytes || 0)) + " B";
      var zerosNode = box.querySelector('[data-xnb58e-stat="zeros"]'); if (zerosNode) zerosNode.textContent = String(Number(stats.leadingZeros || 0));
      var outNode = box.querySelector('[data-xnb58e-stat="output"]'); if (outNode) outNode.textContent = String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnb58e-row"; tr.dataset.rowId = r.rowId; tr.dataset.char = r.char; tr.dataset.codepoint = r.codepoint; tr.dataset.hex = r.hex; tr.dataset.count = String(r.count); tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnb58e-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnb58e-char", "原字符", r.char, true));
        tr.appendChild(cell("td", "ws-xnb58e-codepoint", "码点", r.codepoint, true));
        tr.appendChild(cell("td", "ws-xnb58e-hex", "UTF-8 字节", r.hex, true));
        tr.appendChild(cell("td", "ws-xnb58e-count", "字节数", String(r.count), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnb58e-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnb58eIndex = String(i + 1); btn.textContent = "复制字节"; btn.setAttribute("aria-label", "复制字节 " + r.rowId + " " + r.codepoint); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment(); allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnb58e-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnb58eIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.hex, "已复制字节"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的账本"; return; }
        var lines = ["rowId\tcodepoint\tchar\thex\tcount"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.codepoint, r.char, r.hex, r.count].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出片段 TSV");
      });
    }

    function renderYamlFromIniShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnfromini">' +
        '<div class="ws-xnpaths-head"><div><h3>JSON 结果与配置账本</h3><p>[节] 变嵌套对象、节外 k=v 归顶层，; / # 注释跳过，整数/小数/true/false 自动转类型；配置账本逐项列出节、键、原始值与推断后输出值，可复制单个配置或导出 TSV。</p></div><span class="ws-xnpaths-tag">INI 解析 · 配置账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>节数</dt><b data-xnfromini-stat="sections">' + Number(st.sections || 0) + '</b></div><div><dt>配置项</dt><b data-xnfromini-stat="assignments">' + Number(st.assignments || 0) + '</b></div><div><dt>账本行数</dt><b data-xnfromini-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>字符数</dt><b data-xnfromini-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnfromini-raw"><h4>JSON 结果</h4><pre class="result-code"><code data-xnfromini-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnfromini-export>复制配置 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnfromini-table"><caption>每行一条解析赋值；节为当前 [节] 名或 (顶层)（节外 k=v 归顶层），键为节内或顶层键，原始值为 = 后去首尾空白原文（含引号），输出值为类型推断后的 JSON 文本（整数/小数/true/false/去引号字符串）；配置项超过 50 个时追加 overflow 行（其余项省略），可复制整行配置（键=输出值）</caption><thead><tr><th scope="col">记录</th><th scope="col">节</th><th scope="col">键</th><th scope="col">原始值</th><th scope="col">输出值</th><th scope="col">操作</th></tr></thead><tbody data-xnfromini-rows></tbody></table></div></div>';
    }
    function mountYamlFromIni(raw, meta) {
      var box = card.querySelector(".ws-xnfromini"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnfromini-rows]"), exportButton = box.querySelector("[data-xnfromini-export]");
      var secNode = box.querySelector('[data-xnfromini-stat="sections"]'); if (secNode) secNode.textContent = String(Number(stats.sections || 0));
      var asgNode = box.querySelector('[data-xnfromini-stat="assignments"]'); if (asgNode) asgNode.textContent = String(Number(stats.assignments || 0));
      var itemsNode = box.querySelector('[data-xnfromini-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var charsNode = box.querySelector('[data-xnfromini-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnfromini-row"; tr.dataset.rowId = r.rowId; tr.dataset.section = r.section; tr.dataset.key = r.key; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnfromini-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnfromini-section", "节", r.section, false));
        tr.appendChild(cell("td", "ws-xnfromini-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnfromini-rawvalue", "原始值", r.rawValue, true));
        tr.appendChild(cell("td", "ws-xnfromini-value", "输出值", r.value, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnfromini-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnfrominiIndex = String(i + 1); btn.textContent = "复制配置"; btn.setAttribute("aria-label", "复制配置 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnfromini-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnfrominiIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.key + "=" + row.value, "已复制配置"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的配置"; return; }
        var lines = ["rowId\tsection\tkey\trawValue\tvalue"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.section, r.key, r.rawValue, r.value].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出配置 TSV");
      });
    }

    function renderYamlToIniShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xntoini">' +
        '<div class="ws-xnpaths-head"><div><h3>INI 结果与配置账本</h3><p>顶层对象键变 [节]、节内逐行 k=v，其余标量/数组/null 收进 [default]；末尾给出节数。配置账本逐项列出节、键、原始值与输出值，可复制单个配置或导出 TSV。</p></div><span class="ws-xnpaths-tag">INI 分区 · 配置账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>节数</dt><b data-xntoini-stat="sections">' + Number(st.sections || 0) + '</b></div><div><dt>配置项</dt><b data-xntoini-stat="assignments">' + Number(st.assignments || 0) + '</b></div><div><dt>账本行数</dt><b data-xntoini-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>字符数</dt><b data-xntoini-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xntoini-raw"><h4>INI 结果</h4><pre class="result-code"><code data-xntoini-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xntoini-export>复制配置 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xntoini-table"><caption>每行一条配置赋值；节为顶层对象键名或 default（标量/数组/null 归 [default]），键为节内或顶层标量键，原始值为 null 记 null/对象与数组记紧凑 JSON/其余原值，输出值为实际写入 INI 的 k=v 值（null 为空串）；配置项超过 50 个时追加 overflow 行（其余项省略），可复制整行配置（键=输出值）</caption><thead><tr><th scope="col">记录</th><th scope="col">节</th><th scope="col">键</th><th scope="col">原始值</th><th scope="col">输出值</th><th scope="col">操作</th></tr></thead><tbody data-xntoini-rows></tbody></table></div></div>';
    }
    function mountYamlToIni(raw, meta) {
      var box = card.querySelector(".ws-xntoini"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xntoini-rows]"), exportButton = box.querySelector("[data-xntoini-export]");
      var secNode = box.querySelector('[data-xntoini-stat="sections"]'); if (secNode) secNode.textContent = String(Number(stats.sections || 0));
      var asgNode = box.querySelector('[data-xntoini-stat="assignments"]'); if (asgNode) asgNode.textContent = String(Number(stats.assignments || 0));
      var itemsNode = box.querySelector('[data-xntoini-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var charsNode = box.querySelector('[data-xntoini-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xntoini-row"; tr.dataset.rowId = r.rowId; tr.dataset.section = r.section; tr.dataset.key = r.key; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xntoini-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xntoini-section", "节", r.section, false));
        tr.appendChild(cell("td", "ws-xntoini-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xntoini-rawvalue", "原始值", r.rawValue, true));
        tr.appendChild(cell("td", "ws-xntoini-value", "输出值", r.value, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xntoini-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xntoiniIndex = String(i + 1); btn.textContent = "复制配置"; btn.setAttribute("aria-label", "复制配置 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xntoini-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xntoiniIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.key + "=" + row.value, "已复制配置"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的配置"; return; }
        var lines = ["rowId\tsection\tkey\trawValue\tvalue"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.section, r.key, r.rawValue, r.value].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出配置 TSV");
      });
    }

    function renderYamlQueryShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnquery">' +
        '<div class="ws-xnpaths-head"><div><h3>查询串结果与参数账本</h3><p>JSON 对象按点号扁平化为 k=v 查询串：编码模式可直接拼接 URL，可读模式不编码便于核对；参数账本逐项列出键/原始值/输出键/输出值，可复制参数或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON 查询串 · 参数账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>模式</dt><b data-xnquery-stat="mode">' + esc(st.mode === "raw" ? "可读" : "编码") + '</b></div><div><dt>参数个数</dt><b data-xnquery-stat="params">' + Number(st.params || 0) + '</b></div><div><dt>账本行数</dt><b data-xnquery-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>字符数</dt><b data-xnquery-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnquery-raw"><h4>查询串结果</h4><pre class="result-code"><code data-xnquery-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnquery-export>复制参数 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnquery-table"><caption>每行一个查询参数；键为点号扁平路径（嵌套空对象按路径留空、数组按紧凑 JSON 字符串、根对象为空时报错不产生行），原始值为扁平后的值（null 记 null 且输出空串），输出键/输出值为按模式编码或不编码后的实际 k 与 v；参数超过 50 个时追加 overflow 行（其余项省略），可复制整行输出参数（输出键=输出值）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">原始值</th><th scope="col">输出键</th><th scope="col">输出值</th><th scope="col">操作</th></tr></thead><tbody data-xnquery-rows></tbody></table></div></div>';
    }
    function mountYamlQuery(raw, meta) {
      var box = card.querySelector(".ws-xnquery"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnquery-rows]"), exportButton = box.querySelector("[data-xnquery-export]");
      var modeNode = box.querySelector('[data-xnquery-stat="mode"]'); if (modeNode) modeNode.textContent = stats.mode === "raw" ? "可读" : "编码";
      var paramsNode = box.querySelector('[data-xnquery-stat="params"]'); if (paramsNode) paramsNode.textContent = String(Number(stats.params || 0));
      var itemsNode = box.querySelector('[data-xnquery-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var charsNode = box.querySelector('[data-xnquery-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnquery-row"; tr.dataset.rowId = r.rowId; tr.dataset.key = r.key; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnquery-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnquery-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnquery-rawvalue", "原始值", r.rawValue, true));
        tr.appendChild(cell("td", "ws-xnquery-outkey", "输出键", r.outKey, true));
        tr.appendChild(cell("td", "ws-xnquery-outvalue", "输出值", r.outValue, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnquery-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnqueryIndex = String(i + 1); btn.textContent = "复制参数"; btn.setAttribute("aria-label", "复制参数 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnquery-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnqueryIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.outKey + "=" + row.outValue, "已复制参数"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的参数"; return; }
        var lines = ["rowId\tkey\trawValue\toutKey\toutValue"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.rawValue, r.outKey, r.outValue].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出参数 TSV");
      });
    }

    function renderYamlDiffShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnydiff">' +
        '<div class="ws-xnpaths-head"><div><h3>差异结果与变更账本</h3><p>旧 JSON 与新 JSON 按扁平路径比对：首行给新增/删除/变更计数，分段列出逐项差异；变更账本逐项给出类别、路径、旧值、新值与说明，可复制说明或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON 差异 · 变更账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>新增</dt><b data-xnydiff-stat="adds">' + Number(st.adds || 0) + '</b></div><div><dt>删除</dt><b data-xnydiff-stat="dels">' + Number(st.dels || 0) + '</b></div><div><dt>变更</dt><b data-xnydiff-stat="chgs">' + Number(st.chgs || 0) + '</b></div><div><dt>合计</dt><b data-xnydiff-stat="total">' + Number(st.total || 0) + '</b></div></dl>' +
        '<div class="ws-xnydiff-raw"><h4>差异结果</h4><pre class="result-code"><code data-xnydiff-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnydiff-export>复制变更 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnydiff-table"><caption>每行一项差异；类别为新增/删除/变更或 overflow（超过 50 项省略），路径为对象键用 . 连接的扁平路径（空对象/数组按整体、根用 (root)），旧值/新值为 JSON 文本（缺失侧记 —），说明为对应结果行（新增 k = 值 / 删除 k (旧 值) / 变更 k: 旧 → 新），可复制整行说明</caption><thead><tr><th scope="col">记录</th><th scope="col">类别</th><th scope="col">路径</th><th scope="col">旧值</th><th scope="col">新值</th><th scope="col">说明</th><th scope="col">操作</th></tr></thead><tbody data-xnydiff-rows></tbody></table></div></div>';
    }
    function mountYamlDiff(raw, meta) {
      var box = card.querySelector(".ws-xnydiff"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var KIND_LABEL = { add: "新增", del: "删除", chg: "变更", overflow: "overflow" };
      var tbody = box.querySelector("[data-xnydiff-rows]"), exportButton = box.querySelector("[data-xnydiff-export]");
      var addNode = box.querySelector('[data-xnydiff-stat="adds"]'); if (addNode) addNode.textContent = String(Number(stats.adds || 0));
      var delNode = box.querySelector('[data-xnydiff-stat="dels"]'); if (delNode) delNode.textContent = String(Number(stats.dels || 0));
      var chgNode = box.querySelector('[data-xnydiff-stat="chgs"]'); if (chgNode) chgNode.textContent = String(Number(stats.chgs || 0));
      var totalNode = box.querySelector('[data-xnydiff-stat="total"]'); if (totalNode) totalNode.textContent = String(Number(stats.total || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnydiff-row"; tr.dataset.rowId = r.rowId; tr.dataset.kind = r.kind; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnydiff-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnydiff-kind", "类别", KIND_LABEL[r.kind] || r.kind, false));
        tr.appendChild(cell("td", "ws-xnydiff-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnydiff-oldvalue", "旧值", r.oldValue, true));
        tr.appendChild(cell("td", "ws-xnydiff-newvalue", "新值", r.newValue, true));
        tr.appendChild(cell("td", "ws-xnydiff-text", "说明", r.text, false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnydiff-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnydiffIndex = String(i + 1); btn.textContent = "复制变更"; btn.setAttribute("aria-label", "复制变更 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnydiff-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnydiffIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.text, "已复制变更"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的差异"; return; }
        var lines = ["rowId\tkind\tpath\toldValue\tnewValue\ttext"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.kind, r.path, r.oldValue, r.newValue, r.text].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出变更 TSV");
      });
    }

    function renderYamlMergeShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnmerge">' +
        '<div class="ws-xnpaths-head"><div><h3>合并结果与合并账本</h3><p>后者覆盖前者、数组拼接、对象递归合并；输出纯 JSON 可直接使用；合并账本逐路径给出 deep/concat/replace/add/keep 动作与类型，可复制路径或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON 深合并 · 合并账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>结果类型</dt><b data-xnmerge-stat="resultType">' + esc(st.resultType || "") + '</b></div><div><dt>合并动作</dt><b data-xnmerge-stat="ops">' + Number(st.ops || 0) + '</b></div><div><dt>数组拼接</dt><b data-xnmerge-stat="concat">' + Number(st.concat || 0) + '</b></div><div><dt>覆盖替换</dt><b data-xnmerge-stat="replace">' + Number(st.replace || 0) + '</b></div></dl>' +
        '<div class="ws-xnmerge-raw"><h4>合并结果</h4><pre class="result-code"><code data-xnmerge-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnmerge-export>复制路径 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnmerge-table"><caption>每行一项合并动作；路径为 $ 起始的位置（对象子键用 .key），动作为 deep（双方对象递归）/concat（双方数组拼接）/replace（后者覆盖）/add（仅覆盖侧新增）/keep（仅基础侧保留）/overflow（超 50 行省略）；类型为 object/array/string/number/boolean/null 或 missing（该侧缺失），overflow 行类型记 —；记录 M00001 起按动作发生顺序编号，可复制路径</caption><thead><tr><th scope="col">记录</th><th scope="col">路径</th><th scope="col">动作</th><th scope="col">基础类型</th><th scope="col">覆盖类型</th><th scope="col">结果类型</th><th scope="col">操作</th></tr></thead><tbody data-xnmerge-rows></tbody></table></div></div>';
    }
    function mountYamlMerge(raw, meta) {
      var box = card.querySelector(".ws-xnmerge"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnmerge-rows]"), exportButton = box.querySelector("[data-xnmerge-export]");
      var rtNode = box.querySelector('[data-xnmerge-stat="resultType"]'); if (rtNode) rtNode.textContent = String(stats.resultType || "");
      var opsNode = box.querySelector('[data-xnmerge-stat="ops"]'); if (opsNode) opsNode.textContent = String(Number(stats.ops || 0));
      var concatNode = box.querySelector('[data-xnmerge-stat="concat"]'); if (concatNode) concatNode.textContent = String(Number(stats.concat || 0));
      var replaceNode = box.querySelector('[data-xnmerge-stat="replace"]'); if (replaceNode) replaceNode.textContent = String(Number(stats.replace || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnmerge-row"; tr.dataset.rowId = r.rowId; tr.dataset.action = r.action; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnmerge-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnmerge-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnmerge-action", "动作", r.action, false));
        tr.appendChild(cell("td", "ws-xnmerge-basetype", "基础类型", r.baseType, false));
        tr.appendChild(cell("td", "ws-xnmerge-overlaytype", "覆盖类型", r.overlayType, false));
        tr.appendChild(cell("td", "ws-xnmerge-resulttype", "结果类型", r.resultType, false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnmerge-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnmergeIndex = String(i + 1); btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnmerge-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnmergeIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.path, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的路径"; return; }
        var lines = ["rowId\tpath\taction\tbaseType\toverlayType\tresultType"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.path, r.action, r.baseType, r.overlayType, r.resultType].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出路径 TSV");
      });
    }

    function renderYamlStatsShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnystats">' +
        '<div class="ws-xnpaths-head"><div><h3>统计结果与指标账本</h3><p>一次看清 JSON 结构：顶层类型、顶层键/元素、键总数、数组个数、叶子值、最大深度与 UTF-8 原文字节/KB；指标账本逐项给出单位与口径，可复制指标或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON 结构 · 指标账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>顶层类型</dt><b data-xnystats-stat="topType">' + esc(st.topType || "") + '</b></div><div><dt>键总数</dt><b data-xnystats-stat="keys">' + Number(st.keys || 0) + '</b></div><div><dt>最大深度</dt><b data-xnystats-stat="maxDepth">' + Number(st.maxDepth || 0) + '</b></div><div><dt>原文字节</dt><b data-xnystats-stat="bytes">' + Number(st.bytes || 0) + '（' + esc(String(st.kb || "0.00")) + ' KB）</b></div></dl>' +
        '<div class="ws-xnystats-raw"><h4>统计结果</h4><pre class="result-code"><code data-xnystats-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnystats-export>复制指标 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnystats-table"><caption>每行一项指标；指标为顶层类型/顶层键（数组为顶层元素）/键总数/数组个数/叶子值/最大深度/原文字节，值为对应数值或类型（字节含 KB），单位与说明见列，原文字节按 UTF-8 计；记录 T00001–T00007 对应原始结果 7 行，可复制单行指标（指标: 值）</caption><thead><tr><th scope="col">记录</th><th scope="col">指标</th><th scope="col">值</th><th scope="col">单位</th><th scope="col">说明</th><th scope="col">操作</th></tr></thead><tbody data-xnystats-rows></tbody></table></div></div>';
    }
    function mountYamlStats(raw, meta) {
      var box = card.querySelector(".ws-xnystats"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnystats-rows]"), exportButton = box.querySelector("[data-xnystats-export]");
      var topNode = box.querySelector('[data-xnystats-stat="topType"]'); if (topNode) topNode.textContent = String(stats.topType || "");
      var keysNode = box.querySelector('[data-xnystats-stat="keys"]'); if (keysNode) keysNode.textContent = String(Number(stats.keys || 0));
      var depthNode = box.querySelector('[data-xnystats-stat="maxDepth"]'); if (depthNode) depthNode.textContent = String(Number(stats.maxDepth || 0));
      var bytesNode = box.querySelector('[data-xnystats-stat="bytes"]'); if (bytesNode) bytesNode.textContent = String(Number(stats.bytes || 0)) + "（" + String(stats.kb || "0.00") + " KB）";
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r, i) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnystats-row"; tr.dataset.rowId = r.rowId; tr.dataset.metric = r.metric; tr.dataset.index = String(i + 1);
        tr.appendChild(cell("td", "ws-xnystats-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnystats-metric", "指标", r.metric, false));
        tr.appendChild(cell("td", "ws-xnystats-value", "值", r.value, true));
        tr.appendChild(cell("td", "ws-xnystats-unit", "单位", r.unit, false));
        tr.appendChild(cell("td", "ws-xnystats-note", "说明", r.note, false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnystats-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnystatsIndex = String(i + 1); btn.textContent = "复制指标"; btn.setAttribute("aria-label", "复制指标 " + r.metric); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r, i) { fragment.appendChild(makeRow(r, i)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnystats-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var idx = Number(button.dataset.xnystatsIndex || 0); var row = allRows[idx - 1]; if (row) copyText(row.metric + ": " + row.value, "已复制指标"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的指标"; return; }
        var lines = ["rowId\tmetric\tvalue\tunit\tnote"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.metric, r.value, r.unit, r.note].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出指标 TSV");
      });
    }

    function renderYamlSchemaShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnyschema">' +
        '<div class="ws-xnpaths-head"><div><h3>校验结果与校验账本</h3><p>Schema 与数据分区校验：支持 type/required/enum/properties/items 子集；通过给结论，未通过逐条给 $ 路径与原因，校验账本可复制问题或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON Schema · 校验账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>结论</dt><b data-xnyschema-stat="conclusion">' + esc(st.pass ? "通过" : "未通过") + '</b></div><div><dt>问题数</dt><b data-xnyschema-stat="issues">' + Number(st.issues || 0) + '</b></div><div><dt>账本行数</dt><b data-xnyschema-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>字符数</dt><b data-xnyschema-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnyschema-raw"><h4>校验结果</h4><pre class="result-code"><code data-xnyschema-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnyschema-export>复制问题 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnyschema-table"><caption>通过时一行结论；未通过时每个问题一行（最多前 20 项），超出追加一行省略说明；序号为问题序号（通过记 0，省略行记 21），路径为 $ 起始的数据位置，规则为 type/required/enum 或 pass/overflow，详情为对应中文消息，可直接复制</caption><thead><tr><th scope="col">记录</th><th scope="col">序号</th><th scope="col">路径</th><th scope="col">规则</th><th scope="col">详情</th><th scope="col">操作</th></tr></thead><tbody data-xnyschema-rows></tbody></table></div></div>';
    }
    function mountYamlSchema(raw, meta) {
      var box = card.querySelector(".ws-xnyschema"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnyschema-rows]"), exportButton = box.querySelector("[data-xnyschema-export]");
      var conclusionNode = box.querySelector('[data-xnyschema-stat="conclusion"]'); if (conclusionNode) conclusionNode.textContent = stats.pass ? "通过" : "未通过";
      var issuesNode = box.querySelector('[data-xnyschema-stat="issues"]'); if (issuesNode) issuesNode.textContent = String(Number(stats.issues || 0));
      var itemsNode = box.querySelector('[data-xnyschema-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var charsNode = box.querySelector('[data-xnyschema-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var isPass = r.rule === "pass";
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnyschema-row"; tr.dataset.rowId = r.rowId; tr.dataset.rule = r.rule; tr.dataset.index = String(r.index);
        tr.appendChild(cell("td", "ws-xnyschema-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnyschema-index", "序号", String(r.index), false));
        tr.appendChild(cell("td", "ws-xnyschema-path", "路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnyschema-rule", "规则", r.rule, false));
        tr.appendChild(cell("td", "ws-xnyschema-message", "详情", r.message, false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnyschema-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnyschemaIndex = String(r.index); btn.textContent = isPass ? "复制结论" : "复制问题"; btn.setAttribute("aria-label", (isPass ? "复制结论 " : "复制问题 ") + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnyschema-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return String(r.index) === button.dataset.xnyschemaIndex; }); if (row) copyText(row.message, row.rule === "pass" ? "已复制结论" : "已复制问题"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的事项"; return; }
        var lines = ["rowId\tindex\tpath\trule\tmessage"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.index, r.path, r.rule, r.message].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出问题 TSV");
      });
    }

    function renderYamlDocsShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnydocs">' +
        '<div class="ws-xnpaths-head"><div><h3>拆分结果与文档账本</h3><p>按单独一行 --- 拆分多文档 YAML；先看文档数与摘要，明细模式看每份顶层键；文档账本逐份列起始行、行数、类型、名称与顶层键，可复制摘要或导出 TSV。</p></div><span class="ws-xnpaths-tag">YAML 多文档 · 文档账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>文档数</dt><b data-xnydocs-stat="docs">' + Number(st.docs || 0) + '</b></div><div><dt>顶层键合计</dt><b data-xnydocs-stat="keys">' + Number(st.keys || 0) + '</b></div><div><dt>最大行数</dt><b data-xnydocs-stat="maxLines">' + Number(st.maxLines || 0) + '</b></div><div><dt>字符数</dt><b data-xnydocs-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnydocs-raw"><h4>拆分结果</h4><pre class="result-code"><code data-xnydocs-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnydocs-export>复制文档 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnydocs-table"><caption>每份文档一行；序号为出现顺序（1 起始），起始行为该文档在 YAML 中的起始行号，行数为该文档内容行数，类型为 object/list/string/number/boolean/null，名称为 name 或 object N 键或 list N 项或标量类型，顶层键为前 6 个键（超出注明总数），非对象为空</caption><thead><tr><th scope="col">记录</th><th scope="col">序号</th><th scope="col">起始行</th><th scope="col">行数</th><th scope="col">类型</th><th scope="col">名称</th><th scope="col">顶层键</th><th scope="col">操作</th></tr></thead><tbody data-xnydocs-rows></tbody></table></div></div>';
    }
    function mountYamlDocs(raw, meta) {
      var box = card.querySelector(".ws-xnydocs"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnydocs-rows]"), exportButton = box.querySelector("[data-xnydocs-export]");
      var docsNode = box.querySelector('[data-xnydocs-stat="docs"]'); if (docsNode) docsNode.textContent = String(Number(stats.docs || 0));
      var keysNode = box.querySelector('[data-xnydocs-stat="keys"]'); if (keysNode) keysNode.textContent = String(Number(stats.keys || 0));
      var maxNode = box.querySelector('[data-xnydocs-stat="maxLines"]'); if (maxNode) maxNode.textContent = String(Number(stats.maxLines || 0));
      var charsNode = box.querySelector('[data-xnydocs-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function summaryText(r) { return "第 " + r.index + " 个文档｜" + r.kind + "｜" + r.name + "｜" + r.lines + " 行｜第 " + r.start + " 行起｜顶层键：" + (r.keys || "—"); }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnydocs-row"; tr.dataset.rowId = r.rowId; tr.dataset.kind = r.kind; tr.dataset.index = String(r.index);
        tr.appendChild(cell("td", "ws-xnydocs-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnydocs-index", "序号", String(r.index), false));
        tr.appendChild(cell("td", "ws-xnydocs-start", "起始行", String(r.start), false));
        tr.appendChild(cell("td", "ws-xnydocs-lines", "行数", String(r.lines), false));
        tr.appendChild(cell("td", "ws-xnydocs-kind", "类型", r.kind, false));
        tr.appendChild(cell("td", "ws-xnydocs-name", "名称", r.name, false));
        tr.appendChild(cell("td", "ws-xnydocs-keys", "顶层键", r.keys, true));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnydocs-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnydocsIndex = String(r.index); btn.textContent = "复制摘要"; btn.setAttribute("aria-label", "复制第 " + r.index + " 个文档摘要"); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnydocs-index]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return String(r.index) === button.dataset.xnydocsIndex; }); if (row) copyText(summaryText(row), "已复制摘要"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的文档"; return; }
        var lines = ["rowId\tindex\tstart\tlines\tkind\tname\tkeys"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.index, r.start, r.lines, r.kind, r.name, r.keys].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出文档 TSV");
      });
    }

    function renderYamlPtrShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnyptr">' +
        '<div class="ws-xnpaths-head"><div><h3>查询结果与路径账本</h3><p>按 JSON Pointer 逐段查询 JSON；根指针 / 或空路径返回整份文档；路径账本逐步列出原始段、解码段、累计路径与节点类型，可复制路径或导出 TSV。</p></div><span class="ws-xnpaths-tag">JSON Pointer · 路径账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>指针</dt><b data-xnyptr-stat="pointer">' + esc(st.pointer || "/") + '</b></div><div><dt>结果类型</dt><b data-xnyptr-stat="kind">' + esc(st.resultKind || "") + '</b></div><div><dt>步数</dt><b data-xnyptr-stat="steps">' + Number(st.steps || 0) + '</b></div><div><dt>字符数</dt><b data-xnyptr-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnyptr-raw"><h4>查询结果</h4><pre class="result-code"><code data-xnyptr-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnyptr-export>复制路径 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnyptr-table"><caption>每步一行；原始段为输入路径中的未解码段，解码段为 ~1→/ 与 ~0→~ 还原后的键或下标，累计路径为可复用的 JSON Pointer，类型为节点值类型（object/array/string/number/boolean/null）；根指针记一行 (根)，步骤为 0</caption><thead><tr><th scope="col">记录</th><th scope="col">步骤</th><th scope="col">原始段</th><th scope="col">解码段</th><th scope="col">累计路径</th><th scope="col">类型</th><th scope="col">操作</th></tr></thead><tbody data-xnyptr-rows></tbody></table></div></div>';
    }
    function mountYamlPtr(raw, meta) {
      var box = card.querySelector(".ws-xnyptr"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnyptr-rows]"), exportButton = box.querySelector("[data-xnyptr-export]");
      var ptrNode = box.querySelector('[data-xnyptr-stat="pointer"]'); if (ptrNode) ptrNode.textContent = String(stats.pointer || "/");
      var kindNode = box.querySelector('[data-xnyptr-stat="kind"]'); if (kindNode) kindNode.textContent = String(stats.resultKind || "");
      var stepsNode = box.querySelector('[data-xnyptr-stat="steps"]'); if (stepsNode) stepsNode.textContent = String(Number(stats.steps || 0));
      var charsNode = box.querySelector('[data-xnyptr-stat="chars"]'); if (charsNode) charsNode.textContent = String(Number(stats.inputChars || 0)) + " / " + String(Number(stats.outputChars || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnyptr-row"; tr.dataset.rowId = r.rowId; tr.dataset.kind = r.kind; tr.dataset.step = String(r.step);
        tr.appendChild(cell("td", "ws-xnyptr-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnyptr-step", "步骤", String(r.step), false));
        tr.appendChild(cell("td", "ws-xnyptr-rawseg", "原始段", r.raw, true));
        tr.appendChild(cell("td", "ws-xnyptr-decoded", "解码段", r.decoded, true));
        tr.appendChild(cell("td", "ws-xnyptr-path", "累计路径", r.path, true));
        tr.appendChild(cell("td", "ws-xnyptr-kind", "类型", r.kind, false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnyptr-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnyptrPath = r.path; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.path); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnyptr-path]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); copyText(button.dataset.xnyptrPath, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的路径"; return; }
        var lines = ["rowId\tstep\traw\tdecoded\tpath\tkind"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.step, r.raw, r.decoded, r.path, r.kind].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出路径 TSV");
      });
    }

    function renderYamlCheckShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnycheck">' +
        '<div class="ws-xnpaths-head"><div><h3>校验结果与项账本</h3><p>严格校验 YAML 并统计结构：键/列表/最大深度/空值四项指标；明细模式列顶层项目类型与数量（超 20 项省略）；项账本逐行给出指标/明细来源与行号。</p></div><span class="ws-xnpaths-tag">YAML 校验 · 项账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>键</dt><b data-xnycheck-stat="keys">' + Number(st.keys || 0) + '</b></div><div><dt>列表</dt><b data-xnycheck-stat="lists">' + Number(st.lists || 0) + '</b></div><div><dt>最大深度</dt><b data-xnycheck-stat="depth">' + Number(st.maxDepth || 0) + '</b></div><div><dt>空值</dt><b data-xnycheck-stat="nulls">' + Number(st.nulls || 0) + '</b></div></dl>' +
        '<div class="ws-xnycheck-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnycheck-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnycheck-export>复制项 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnycheck-table"><caption>每行一项；键为指标名（键/列表/最大深度/空值）或明细顶层键/下标；类型为 metric（结构指标）/明细类型（string/number/boolean/null/object/list）或 overflow；值为指标数字或 类型（数量）或省略说明；行号为输出行号（1 起始）</caption><thead><tr><th scope="col">记录</th><th scope="col">项目</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">行号</th><th scope="col">操作</th></tr></thead><tbody data-xnycheck-rows></tbody></table></div></div>';
    }
    function mountYamlCheck(raw, meta) {
      var box = card.querySelector(".ws-xnycheck"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnycheck-rows]"), exportButton = box.querySelector("[data-xnycheck-export]");
      var keysNode = box.querySelector('[data-xnycheck-stat="keys"]'); if (keysNode) keysNode.textContent = String(Number(stats.keys || 0));
      var listsNode = box.querySelector('[data-xnycheck-stat="lists"]'); if (listsNode) listsNode.textContent = String(Number(stats.lists || 0));
      var depthNode = box.querySelector('[data-xnycheck-stat="depth"]'); if (depthNode) depthNode.textContent = String(Number(stats.maxDepth || 0));
      var nullsNode = box.querySelector('[data-xnycheck-stat="nulls"]'); if (nullsNode) nullsNode.textContent = String(Number(stats.nulls || 0));
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnycheck-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.type;
        tr.appendChild(cell("td", "ws-xnycheck-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnycheck-key", "项目", r.key, true));
        tr.appendChild(cell("td", "ws-xnycheck-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xnycheck-value", "值", r.value, true));
        tr.appendChild(cell("td", "ws-xnycheck-line", "行号", String(r.line), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnycheck-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnycheckKey = r.rowId; btn.textContent = "复制项"; btn.setAttribute("aria-label", "复制项目 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnycheck-key]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnycheckKey; }); if (row) copyText(row.value, "已复制项"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的项"; return; }
        var lines = ["rowId\tkey\ttype\tvalue\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出项 TSV");
      });
    }

    function renderYamlFmtShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnyfmt">' +
        '<div class="ws-xnpaths-head"><div><h3>格式化结果与行账本</h3><p>严格校验 YAML 并重排缩进（2/4 空格）：流式写法展开为块式、字符串双引号转义、注释剥离；行账本逐行给出缩进空格数、行类型、去缩进文本与行号。</p></div><span class="ws-xnpaths-tag">YAML 格式化 · 行账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>行数</dt><b data-xnyfmt-stat="lines">' + Number(st.lines || 0) + '</b></div><div><dt>对象</dt><b data-xnyfmt-stat="objects">' + Number(st.objects || 0) + '</b></div><div><dt>数字</dt><b data-xnyfmt-stat="numbers">' + Number(st.numbers || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnyfmt-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnyfmt-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnyfmt-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnyfmt-export>复制行 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnyfmt-table"><caption>每输出行一行；键为行首缩进空格数；类型为 mapping（键值行）/sequence（列表项）/scalar（其他）；值为去行首空格的文本；行号为输出行号（1 起始）</caption><thead><tr><th scope="col">记录</th><th scope="col">缩进</th><th scope="col">类型</th><th scope="col">内容</th><th scope="col">行号</th><th scope="col">操作</th></tr></thead><tbody data-xnyfmt-rows></tbody></table></div></div>';
    }
    function mountYamlFmt(raw, meta) {
      var box = card.querySelector(".ws-xnyfmt"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnyfmt-rows]"), exportButton = box.querySelector("[data-xnyfmt-export]");
      var linesNode = box.querySelector('[data-xnyfmt-stat="lines"]'); if (linesNode) linesNode.textContent = String(Number(stats.lines || 0));
      var objectsNode = box.querySelector('[data-xnyfmt-stat="objects"]'); if (objectsNode) objectsNode.textContent = String(Number(stats.objects || 0));
      var numbersNode = box.querySelector('[data-xnyfmt-stat="numbers"]'); if (numbersNode) numbersNode.textContent = String(Number(stats.numbers || 0));
      var charsNode = box.querySelector('[data-xnyfmt-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnyfmt-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.type;
        tr.appendChild(cell("td", "ws-xnyfmt-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnyfmt-indent ws-xnyfmt-key", "缩进", r.key, false));
        tr.appendChild(cell("td", "ws-xnyfmt-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xnyfmt-value", "内容", r.value, true));
        tr.appendChild(cell("td", "ws-xnyfmt-line", "行号", String(r.line), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnyfmt-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnyfmtKey = r.rowId; btn.textContent = "复制行"; btn.setAttribute("aria-label", "复制第 " + r.line + " 行"); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnyfmt-key]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnyfmtKey; }); if (row) copyText(row.value, "已复制行"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的项"; return; }
        var lines = ["rowId\tkey\ttype\tvalue\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出行 TSV");
      });
    }

    function renderUnflatShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnyunflat">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与映射账本</h3><p>严格解析扁平 JSON 并还原嵌套：分隔符可选点号/下划线/斜杠，数字段还原数组、空位补 null、冲突按源顺序替换、数字保原文；映射账本逐条给出输入键、类型、值 token 与序号。</p></div><span class="ws-xnpaths-tag">JSON → 嵌套结构 · 映射账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>映射项</dt><b data-xnyunflat-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>对象</dt><b data-xnyunflat-stat="objects">' + Number(st.objects || 0) + '</b></div><div><dt>数字</dt><b data-xnyunflat-stat="numbers">' + Number(st.numbers || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnyunflat-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnyunflat-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnyunflat-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnyunflat-export>复制映射 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnyunflat-table"><caption>每条扁平键一行；键为输入扁平键原文；类型为输入值类型（string/number/boolean/null/object/array）；值为输入值 JSON token；序号为扁平键在对象中的出现顺序（1 起始）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">序号</th><th scope="col">操作</th></tr></thead><tbody data-xnyunflat-rows></tbody></table></div></div>';
    }
    function mountUnflat(raw, meta) {
      var box = card.querySelector(".ws-xnyunflat"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnyunflat-rows]"), exportButton = box.querySelector("[data-xnyunflat-export]");
      var itemsNode = box.querySelector('[data-xnyunflat-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var objectsNode = box.querySelector('[data-xnyunflat-stat="objects"]'); if (objectsNode) objectsNode.textContent = String(Number(stats.objects || 0));
      var numbersNode = box.querySelector('[data-xnyunflat-stat="numbers"]'); if (numbersNode) numbersNode.textContent = String(Number(stats.numbers || 0));
      var charsNode = box.querySelector('[data-xnyunflat-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnyunflat-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.type;
        tr.appendChild(cell("td", "ws-xnyunflat-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnyunflat-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnyunflat-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xnyunflat-value", "值", r.value, true));
        tr.appendChild(cell("td", "ws-xnyunflat-line", "序号", String(r.line), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnyunflat-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnyunflatKey = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnyunflat-key]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnyunflatKey; }); if (row) copyText(row.key, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的项"; return; }
        var lines = ["rowId\tkey\ttype\tvalue\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出映射 TSV");
      });
    }

    function renderFlatShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xnflat">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与项账本</h3><p>严格解析 JSON 并扁平为单层键：分隔符可选点号/下划线/斜杠，空容器保留 {} / []，数字保原文，键冲突明确提示；项账本逐项给出路径、类型、值 token 与输出行号。</p></div><span class="ws-xnpaths-tag">JSON → 扁平键 · 项账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>扁平项</dt><b data-xnflat-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>对象</dt><b data-xnflat-stat="objects">' + Number(st.objects || 0) + '</b></div><div><dt>数字</dt><b data-xnflat-stat="numbers">' + Number(st.numbers || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xnflat-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xnflat-raw"><h4>转换结果</h4><pre class="result-code"><code data-xnflat-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xnflat-export>复制项 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xnflat-table"><caption>每项一行；键为扁平路径（对象键与数组下标用分隔符连接）；类型为 string/number/boolean/null/object/array（空容器为 {} 或 []）；值为输出 JSON token；行号为输出行号（1 起始）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">行号</th><th scope="col">操作</th></tr></thead><tbody data-xnflat-rows></tbody></table></div></div>';
    }
    function mountFlat(raw, meta) {
      var box = card.querySelector(".ws-xnflat"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xnflat-rows]"), exportButton = box.querySelector("[data-xnflat-export]");
      var itemsNode = box.querySelector('[data-xnflat-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var objectsNode = box.querySelector('[data-xnflat-stat="objects"]'); if (objectsNode) objectsNode.textContent = String(Number(stats.objects || 0));
      var numbersNode = box.querySelector('[data-xnflat-stat="numbers"]'); if (numbersNode) numbersNode.textContent = String(Number(stats.numbers || 0));
      var charsNode = box.querySelector('[data-xnflat-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xnflat-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.type;
        tr.appendChild(cell("td", "ws-xnflat-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xnflat-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xnflat-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xnflat-value", "值", r.value, true));
        tr.appendChild(cell("td", "ws-xnflat-line", "行号", String(r.line), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xnflat-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xnflatKey = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xnflat-key]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xnflatKey; }); if (row) copyText(row.key, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的项"; return; }
        var lines = ["rowId\tkey\ttype\tvalue\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出项 TSV");
      });
    }

    function renderTomdShell(raw, meta) {
      if (!meta || !Array.isArray(meta.rows) || !meta.stats) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var st = meta.stats;
      return '<div class="ws-xnpaths ws-xntomd">' +
        '<div class="ws-xnpaths-head"><div><h3>转换结果与项账本</h3><p>严格解析 JSON 并生成 Markdown 大纲：缩进 2/4 空格、对象键加粗、数组逐项、空容器标注（空）、数字保原文、换行转义 &lt;br&gt;；项账本逐行给出路径、类型、行文本与行号。</p></div><span class="ws-xnpaths-tag">JSON → Markdown 大纲 · 项账本</span></div>' +
        '<dl class="ws-xnpaths-stats"><div><dt>大纲项</dt><b data-xntomd-stat="items">' + Number(st.items || 0) + '</b></div><div><dt>对象</dt><b data-xntomd-stat="objects">' + Number(st.objects || 0) + '</b></div><div><dt>数字</dt><b data-xntomd-stat="numbers">' + Number(st.numbers || 0) + '</b></div><div><dt>输入 / 输出字符</dt><b data-xntomd-stat="chars">' + Number(st.inputChars || 0) + ' / ' + Number(st.outputChars || 0) + '</b></div></dl>' +
        '<div class="ws-xntomd-raw"><h4>转换结果</h4><pre class="result-code"><code data-xntomd-raw="1"></code></pre></div>' +
        '<div class="ws-xnpaths-tools"><button type="button" class="ghost ws-xnpaths-export" data-xntomd-export>复制项 TSV</button></div>' +
        '<div class="ws-xnpaths-tablewrap"><table class="ws-xnpaths-table ws-xntomd-table"><caption>每行一项；键为对象键路径或数组下标路径；类型为 string/number/boolean/null/object/array；值为大纲行文本（去缩进）；行号为大纲行号（1 起始）</caption><thead><tr><th scope="col">记录</th><th scope="col">键</th><th scope="col">类型</th><th scope="col">值</th><th scope="col">行号</th><th scope="col">操作</th></tr></thead><tbody data-xntomd-rows></tbody></table></div></div>';
    }
    function mountTomd(raw, meta) {
      var box = card.querySelector(".ws-xntomd"); if (!box) return;
      var allRows = meta.rows || [], stats = meta.stats || {};
      var tbody = box.querySelector("[data-xntomd-rows]"), exportButton = box.querySelector("[data-xntomd-export]");
      var itemsNode = box.querySelector('[data-xntomd-stat="items"]'); if (itemsNode) itemsNode.textContent = String(Number(stats.items || 0));
      var objectsNode = box.querySelector('[data-xntomd-stat="objects"]'); if (objectsNode) objectsNode.textContent = String(Number(stats.objects || 0));
      var numbersNode = box.querySelector('[data-xntomd-stat="numbers"]'); if (numbersNode) numbersNode.textContent = String(Number(stats.numbers || 0));
      var charsNode = box.querySelector('[data-xntomd-stat="chars"]'); if (charsNode) charsNode.textContent = Number(stats.inputChars || 0) + " / " + Number(stats.outputChars || 0);
      function copyText(text, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = ok; }).catch(function () { if (msg) msg.textContent = "复制失败"; }); else if (msg) msg.textContent = "复制不可用"; }
      function cell(tag, cls, label, text, code) { var content = document.createElement(tag); content.className = cls; content.dataset.label = label; if (code) { var c = document.createElement("code"); c.textContent = text; content.appendChild(c); } else content.textContent = text; return content; }
      function makeRow(r) {
        var tr = document.createElement("tr"); tr.className = "ws-xnpaths-row ws-xntomd-row"; tr.dataset.rowId = r.rowId; tr.dataset.type = r.type;
        tr.appendChild(cell("td", "ws-xntomd-rowid", "记录", r.rowId, true));
        tr.appendChild(cell("td", "ws-xntomd-key", "键", r.key, true));
        tr.appendChild(cell("td", "ws-xntomd-type", "类型", r.type, false));
        tr.appendChild(cell("td", "ws-xntomd-value", "值", r.value, true));
        tr.appendChild(cell("td", "ws-xntomd-line", "行号", String(r.line), false));
        var actions = document.createElement("td"); actions.className = "ws-xnpaths-actions ws-xntomd-actions"; actions.dataset.label = "操作";
        var btn = document.createElement("button"); btn.type = "button"; btn.dataset.xntomdKey = r.rowId; btn.textContent = "复制路径"; btn.setAttribute("aria-label", "复制路径 " + r.key); actions.appendChild(btn); tr.appendChild(actions);
        return tr;
      }
      var fragment = document.createDocumentFragment();
      allRows.forEach(function (r) { fragment.appendChild(makeRow(r)); });
      tbody.replaceChildren(fragment);
      exportButton.disabled = allRows.length === 0; exportButton.setAttribute("aria-disabled", allRows.length === 0 ? "true" : "false");
      function tsvCell(v) { return typeof v === "boolean" ? (v ? "true" : "false") : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n"); }
      tbody.addEventListener("click", function (event) { var button = event.target && event.target.closest ? event.target.closest("[data-xntomd-key]") : null; if (!button || !tbody.contains(button)) return; event.preventDefault(); event.stopPropagation(); var row = allRows.find(function (r) { return r.rowId === button.dataset.xntomdKey; }); if (row) copyText(row.key, "已复制路径"); });
      exportButton.addEventListener("click", function (event) {
        event.preventDefault(); event.stopPropagation();
        if (!allRows.length) { if (msg) msg.textContent = "没有可导出的项"; return; }
        var lines = ["rowId\tkey\ttype\tvalue\tline"];
        allRows.forEach(function (r) { lines.push([r.rowId, r.key, r.type, r.value, r.line].map(tsvCell).join("\t")); });
        copyText(lines.join("\n"), "已导出项 TSV");
      });
    }

    function renderCsvTable(raw, meta) {
      if (!meta || !Array.isArray(meta.header) || !Array.isArray(meta.rows)) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var stats = '<dl class="ws-csvtable-stats">' +
        '<div><dt>数据行</dt><dd>' + Number(meta.dataRows || 0) + '</dd></div>' +
        '<div><dt>列</dt><dd>' + Number(meta.columns || 0) + '</dd></div>' +
        '<div><dt>公式前缀已防护</dt><dd>' + Number(meta.formulaGuarded || 0) + '</dd></div></dl>';
      var special = meta.special ? '<p class="ws-csvtable-special" data-csv-special></p>' : '';
      var table = '';
      if (!meta.special && meta.header.length) {
        table = '<div class="ws-csvtable-scroll" tabindex="0" role="region" aria-label="CSV 表格预览，可横向和纵向滚动"><table class="ws-csvtable-grid"><caption>CSV 表格预览；空单元格在视觉上标记为“空”，复制内容仍为空值</caption><thead><tr>' +
          meta.header.map(function (h, i) { return '<th scope="col" data-csv-head="' + i + '"></th>'; }).join("") + '</tr></thead><tbody>' +
          meta.rows.map(function (row, ri) {
            return '<tr>' + row.map(function (v, ci) { return v === '' ? '<td data-empty="1" aria-label="空"></td>' : '<td data-csv-cell="' + ri + ':' + ci + '"></td>'; }).join("") + '</tr>';
          }).join("") + '</tbody></table></div>';
      }
      var truncated = (meta.truncatedRows > 0 || meta.truncatedColumns > 0)
        ? '<p class="ws-csvtable-limit">预览仅显示前 50 行 × 20 列；另有 ' + Number(meta.truncatedRows || 0) + ' 行、' + Number(meta.truncatedColumns || 0) + ' 列未在预览中展开。完整 CSV 与复制内容不受影响。</p>' : '';
      return '<div class="ws-csvtable" role="group" data-rows="' + Number(meta.dataRows || 0) + '" data-columns="' + Number(meta.columns || 0) + '" data-guarded="' + Number(meta.formulaGuarded || 0) + '" data-preview-rows="' + meta.rows.length + '" data-preview-columns="' + meta.header.length + '">' +
        stats + special + table + truncated +
        '<details class="ws-csvtable-raw"><summary>查看完整 CSV 文本（与复制内容一致）</summary><pre class="result-code"><code data-csv-raw="1"></code></pre></details>' +
        '<p class="ws-csvtable-note">默认仅给以 <code>= + - @ Tab CR NUL</code> 开头的字符串和表头加 ASCII 单引号，数字负数不改；这不是所有表格软件的绝对安全保证。CSV 使用标准双引号转义，统计行不会写入复制内容。</p></div>';
    }
    function renderSizeSumTotal(raw, warning, meta) {
      if (!meta || !meta.sizesum) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.sizesum;
      var aria = "大小合计，条目 " + m.count + "，合计 " + m.total + " 字节";
      return '<div class="ws-sizesum" role="group" data-count="' + m.count + '" data-total="' + m.total + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="sizesum-hero"><small>合计字节 · ' + m.count + ' 条</small><strong>' + m.total + '</strong><span>Bytes · 1024 进制</span></div>' +
        '<dl class="sizesum-facts"><div><dt>KB</dt><dd>' + m.kb + '</dd></div><div><dt>MB</dt><dd>' + m.mb + '</dd></div><div><dt>GB</dt><dd>' + m.gb + '</dd></div></dl>' +
        '<p class="sizesum-note">支持 B、KB、MB、GB、TB 与 字节/千字节/兆/吉；英文单位不区分大小写，无单位按字节。输入可用换行或英文逗号分隔。不支持负数、科学计数法、PB 与额外文字；非法或非有限数字会明确报错，不显示 NaN/Infinity。</p></div>';
    }
    function renderFileUrl(raw, warning, meta) {
      if (!meta || !meta.pathUrl) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.pathUrl;
      var decode = m.mode === "decode";
      var primary = String(m.primary == null ? "" : m.primary);
      var direction = decode ? "file URL → 本地路径" : "本地路径 → file URL";
      var copyLabel = decode ? "复制路径" : "复制 URL";
      var facts = decode ? [
        ["解码状态", m.decodeFailed ? "失败，保留原文" : "成功"],
        ["Windows 盘符", m.windows ? "是，见下方提示" : "否"],
        ["首段保留", m.authority ? m.authority : "无"]
      ] : [
        ["前导斜杠", m.slashAdded ? "已补 /" : "原有 /"],
        ["反斜杠归一", m.backslashes + " 个"],
        ["额外编码", "# → %23；? → %3F"]
      ];
      var aria = direction + "，主结果 " + primary;
      return '<div class="ws-fileurl" role="group" data-mode="' + escAttr(m.mode) + '" data-primary="' + escAttr(primary) + '" data-slash-added="' + (m.slashAdded ? "1" : "0") + '" data-backslashes="' + m.backslashes + '" data-decode-failed="' + (m.decodeFailed ? "1" : "0") + '" data-authority="' + escAttr(m.authority || "") + '" data-windows="' + (m.windows ? "1" : "0") + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="fileurl-head"><span class="fileurl-direction">' + direction + '</span><span class="fileurl-mode">' + (decode ? "decodeURIComponent 整段解码" : "encodeURI + # ? 额外编码") + '</span></div>' +
        '<section class="fileurl-primary-card"><h3>' + (decode ? "本地路径" : "file URL") + '<button type="button" data-fileurl-copy="primary" aria-label="' + escAttr(copyLabel + "（不含标签）") + '">' + copyLabel + '</button></h3><code class="fileurl-primary">' + esc(primary) + '</code></section>' +
        '<dl class="fileurl-facts">' + facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join("") + '</dl>' +
        (m.decodeFailed ? '<p class="fileurl-warn" role="status"><strong>解码未完成，已保留原文</strong><span>存在畸形百分号或不完整 UTF-8；旧实现会捕获错误并保留去掉 <code>file://</code> 后的整段文本。</span></p>' : '') +
        (m.authority ? '<p class="fileurl-warn" role="status"><strong>首段 <code>' + esc(m.authority) + '</code> 未剥离</strong><span>旧规则不解析标准 URL host，因此它仍保留在路径中；本页不会自动删除。</span></p>' : '') +
        (m.windows ? '<p class="fileurl-warn" role="status"><strong>Windows 提示</strong><span>如需 <code>C:/Users/...</code>，请手动去掉开头的 <code>/</code>；本页不会自动删除。</span></p>' : '') +
        '<details class="fileurl-raw"><summary>完整旧版报告</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="fileurl-note">仅做文本转换，不检查文件是否存在；不改成 <code>new URL</code>，不剥离 host，也不解析 query/hash。</p></div>';
    }
    function renderPathLevels(raw, warning, meta) {
      if (!meta || !meta.pathLevelStat) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.pathLevelStat, levels = m.levels || [];
      var aria = "路径层级分布，共 " + m.total + " 条，最大深度 " + m.max;
      var tsv = "层级\t路径数\t到达占比\n" + levels.map(function (x) { return x.level + "\t" + x.count + "\t" + x.percent.toFixed(1) + "%"; }).join("\n");
      return '<div class="ws-pathlevels" role="group" data-total="' + m.total + '" data-max="' + m.max + '" data-tsv="' + escAttr(tsv) + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="levels-hero"><span><small>路径总数</small><strong>' + m.total + '</strong></span><span><small>最大深度</small><strong>' + m.max + '</strong></span><em>按非空路径段计算</em></div>' +
        (levels.length ? '<ol class="level-list">' + levels.map(function (x) {
          var pct = Math.max(0, Math.min(100, x.percent));
          return '<li class="level-row" data-level="' + x.level + '" data-count="' + x.count + '" data-percent="' + x.percent.toFixed(1) + '"><b>第 ' + x.level + ' 层</b><span class="level-count">' + x.count + ' 条</span><span class="level-pct">' + x.percent.toFixed(1) + '%</span><span class="level-track" aria-hidden="true"><i style="width:' + pct.toFixed(1) + '%"></i></span></li>';
        }).join("") + '</ol>' : '<p class="levels-empty" role="status">最大深度 0：路径中只有斜杠或空段，没有可统计的层级。</p>') +
        '<div class="levels-actions"><button type="button" data-level-copy="tsv"' + (levels.length ? '' : ' disabled') + '>复制层级表 TSV</button></div>' +
        '<details class="levels-raw"><summary>完整旧版报告</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="levels-note">第 i 层统计<strong>深度至少为 i</strong> 的路径数，同一路径会在多个层级出现，因此各层数量不能相加当作互斥分组。<code>.</code>、<code>..</code>、<code>~</code> 和盘符均按普通段计数，不折叠路径。</p></div>';
    }
    function renderPathQuote(raw, warning, meta) {
      if (!meta || !meta.pathQuote) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.pathQuote, rows = m.rows || [];
      var plain = m.total - m.quoted;
      var aria = "路径 shell 引号，共 " + m.total + " 条，需加引号 " + m.quoted + " 条";
      return '<div class="ws-pathquote" role="group" data-total="' + m.total + '" data-quoted="' + m.quoted + '" aria-label="' + escAttr(aria) + '">' +
        '<dl class="pathquote-stats"><div><dt>总路径</dt><dd>' + m.total + '</dd></div><div><dt>需加引号</dt><dd>' + m.quoted + '</dd></div><div><dt>原样保留</dt><dd>' + plain + '</dd></div></dl>' +
        '<ol class="pathquote-list">' + rows.map(function (r) {
          var escapedQuote = r.source.indexOf("'") >= 0;
          var badge = escapedQuote ? "含单引号转义" : (r.quoted ? "已加引号" : "原样");
          return '<li class="pathquote-row' + (r.quoted ? ' is-quoted' : '') + '" data-row-index="' + (r.index - 1) + '" data-quoted="' + (r.quoted ? "1" : "0") + '">' +
            '<b class="pathquote-no">' + r.index + '</b><div class="pathquote-body"><div class="pathquote-source"><span>原文</span><code>' + esc(r.source) + '</code></div>' +
            '<div class="pathquote-output"><span>shell</span><code>' + esc(r.output) + '</code></div></div>' +
            '<div class="pathquote-side"><em>' + badge + '</em><button type="button" data-pathquote-copy="' + (r.index - 1) + '" aria-label="复制第 ' + r.index + ' 行 shell 结果">复制</button></div></li>';
        }).join("") + '</ol>' +
        '<details class="pathquote-raw"><summary>完整旧版报告</summary><pre class="result-code"><code>' + esc(raw) + '</code></pre></details>' +
        '<p class="pathquote-note">仅按旧版白名单 <code>[A-Za-z0-9_./@%+=:,~-]</code> 判断；非空行不做 trim。单引号写作 <code>\'\\\'\'</code>，双引号不转义。仅生成文本，不执行命令、不检查文件是否存在。</p></div>';
    }
    function renderDupGroups(raw, warning, meta) {
      if (!meta || !meta.dupbase) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.dupbase, rows = m.rows || [];
      var aria = "同名文件检测，路径 " + m.total + "，重复组 " + m.groups + "，组内路径 " + m.duplicatePaths;
      return '<div class="ws-dups" role="group" data-total="' + m.total + '" data-groups="' + m.groups + '" data-duplicate-paths="' + m.duplicatePaths + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="dups-stats"><span><small>路径总数</small><b>' + m.total + '</b></span><span><small>重复组</small><b>' + m.groups + '</b></span><span><small>组内路径</small><b>' + m.duplicatePaths + '</b></span></div>' +
        (m.groups ? rows.map(function (g) {
          return '<section class="dups-group" data-group-index="' + (g.index - 1) + '" data-name="' + escAttr(g.name) + '" data-count="' + g.count + '"><h3><code>' + esc(g.name || "(空名称 · 尾斜杠)") + '</code><em>×' + g.count + '</em></h3><ul>' + g.paths.map(function (p) { return '<li><code>' + esc(p) + '</code></li>'; }).join("") + '</ul></section>';
        }).join("") : '<p class="dups-clean" role="status">✓ 未发现同名文件<span>共 ' + m.total + ' 条路径；名称比较区分大小写，唯一名称不会列入报告。</span></p>') +
        '<p class="dups-note">按最后一个斜杠后的完整名称分组，<b>区分大小写</b>，不去扩展名；完全相同的路径出现两次也算重复。反斜杠仅用于提取名称，下方路径保留原文；尾斜杠会形成空名称组。只比较文本，不检查文件内容或是否真实存在。</p></div>';
    }
    function renderJoinRows(raw, warning, meta) {
      if (!meta || !meta.join) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.join, rows = m.rows || [];
      var labels = { joined: "已拼接", missing: "缺逗号", "absolute-rel": "首斜杠直通" };
      var aria = "路径拼接共 " + m.count + " 行，成功 " + m.ok + "，首斜杠直通 " + m.absolute + "，缺逗号 " + m.missing;
      return '<div class="ws-joinrows" role="group" data-count="' + m.count + '" data-ok="' + m.ok + '" data-missing="' + m.missing + '" data-absolute="' + m.absolute + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="joinrows-stats"><span><small>总行数</small><b>' + m.count + '</b></span><span><small>已拼接</small><b data-ok="' + m.ok + '">' + m.ok + '</b></span>' +
          '<span><small>首斜杠直通</small><b data-absolute="' + m.absolute + '">' + m.absolute + '</b></span><span><small>缺逗号</small><b data-missing="' + m.missing + '">' + m.missing + '</b></span></div>' +
        '<ol class="joinrows-list">' + rows.map(function (r) {
          return '<li class="is-' + escAttr(r.status) + '" data-row-index="' + (r.index - 1) + '" data-status="' + escAttr(r.status) + '" data-result="' + escAttr(r.result) + '">' +
            '<b class="joinrows-no">' + r.index + '</b><div class="joinrows-body"><code class="joinrows-source">' + esc(r.source) + '</code>' +
            '<div class="joinrows-result"><span aria-hidden="true">→</span><code>' + esc(r.result) + '</code></div></div><span class="joinrows-badge">' + labels[r.status] + '</span></li>';
        }).join("") + '</ol>' +
        '<p class="joinrows-note">每行按<strong>第一个英文或中文逗号</strong>分割；空行忽略。相对段中的 <code>.</code> 跳过，<code>..</code> 弹出已有目录段，越界后不保留 <code>..</code>；若相对段以 <code>/</code> 开头则直接采用该值。这是文本段处理，不是 <code>new URL</code>，旧版 Windows 盘符结果可能带 <code>/C:/</code> 前缀。</p></div>';
    }
    function renderPathSize(raw, warning, meta) {
      if (!meta || !meta.size) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.size;
      var aria = "文件大小 " + m.bytes + " 字节，自动格式 " + m.formatted + "，统一 KB " + m.kbText;
      return '<div class="ws-pathsize" role="group" data-bytes="' + m.bytes + '" data-unit="' + escAttr(m.inputUnit) + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="pathsize-hero"><small>BYTES · 四舍五入整数</small><strong>' + esc(String(m.bytes)) + ' <span>B</span></strong><b>' + esc(m.formatted) + '</b></div>' +
        '<dl class="pathsize-facts"><div><dt>输入</dt><dd>' + esc(m.inputNumber) + ' ' + esc(m.inputUnit) + '</dd></div>' +
          '<div><dt>统一折算为 KB</dt><dd>' + esc(m.kbText) + '</dd></div>' +
          '<div><dt>精确字节（未取整）</dt><dd>' + esc(String(m.exactBytes)) + '</dd></div></dl>' +
        (m.exactBytes < 1024 && m.exactBytes % 1 !== 0 ? '<p class="pathsize-note" role="status">输入小于 1 KB 且含小数：字节主值按旧版 <code>Math.round</code> 取整，但自动格式仍使用未取整数值，因此可能同时出现“1 B”和“0.5 B”。</p>' : '') +
        '<p class="pathsize-note">全部使用 <strong>1024 进制</strong>（KB/MB/GB/TB），不是 1000 进制；“统一折算为 KB”始终除以 1024，与输入单位无关。字节报告取整，自动单位格式保留两位小数（不足 1 KB 的 B 除外）。不支持负数、科学计数法或 BigInt。</p></div>';
    }
    function renderSlashPair(raw, warning, meta) {
      if (!meta || !meta.slash) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.slash;
      var aria = "斜杠转换，合并连续分隔符 " + m.collapsedRuns + " 段";
      return '<div class="ws-slash" role="group" data-collapsed="' + m.collapsedRuns + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="slash-grid">' +
          '<section class="slash-card" data-kind="unix"><div class="slash-head"><h3>Unix 风格</h3><button type="button" class="slash-copy" data-slash-copy="unix" aria-label="只复制 Unix 路径">复制 Unix</button></div><pre><code>' + esc(m.unix) + '</code></pre></section>' +
          '<section class="slash-card" data-kind="windows"><div class="slash-head"><h3>Windows 风格</h3><button type="button" class="slash-copy" data-slash-copy="windows" aria-label="只复制 Windows 路径">复制 Windows</button></div><pre><code>' + esc(m.windows) + '</code></pre></section>' +
        '</div>' +
        '<div class="slash-facts"><span><small>连续分隔符段</small><b data-collapsed="' + m.collapsedRuns + '">' + m.collapsedRuns + '</b></span><span><small>转换状态</small><b>' + (m.changed ? "已规范化" : "形式未变化") + '</b></span></div>' +
        (m.original.indexOf("\\\\") === 0 ? '<p class="slash-warn" role="status"><strong>UNC 前导双斜杠也会被合并</strong><span>旧逻辑不保留 <code>\\\\server\\share</code> 的双前导，结果会成为单前导路径；这里不是完整 UNC 规范化。</span></p>' : '') +
        '<details class="slash-original"><summary>查看 trim 后的原始输入</summary><code>' + esc(m.original) + '</code></details>' +
        '<p class="slash-note">先把所有反斜杠换成 <code>/</code>，再把连续多个 <code>/</code> 合并为一个；Windows 版基于合并后的结果反向替换。尾斜杠、盘符与 <code>..</code> 均保留，不做平台判断或路径存在性检查。复制全部仍为旧版 <code>Unix:</code> / <code>Windows:</code> 两行文本。</p></div>';
    }
    function renderRenamePreview(raw, warning, meta) {
      if (!meta || !meta.rename) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.rename, items = m.items || [], dupes = m.duplicateNames || [];
      var aria = "重命名预览，共 " + m.count + " 项，变化 " + m.changed + " 项，重复新名 " + dupes.length + " 个";
      return '<div class="ws-rename" role="group" data-count="' + m.count + '" data-changed="' + m.changed + '" data-duplicates="' + dupes.length + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="rename-stats"><span><small>预览文件数</small><b data-count="' + m.count + '">' + m.count + '</b></span><span><small>名称有变化</small><b data-changed="' + m.changed + '">' + m.changed + '</b></span><span><small>重复新名</small><b data-duplicates="' + dupes.length + '">' + dupes.length + '</b></span></div>' +
        '<ol class="rename-list">' + items.map(function (r) {
          return '<li data-rename-index="' + (r.index - 1) + '" data-original="' + escAttr(r.original) + '" data-renamed="' + escAttr(r.renamed) + '">' +
            '<b class="rename-no">' + r.index + '</b><div class="rename-names"><span class="rename-old"><small>原名</small><code>' + esc(r.original) + '</code></span>' +
            '<span class="rename-arrow" aria-hidden="true">→</span><span class="rename-new"><small>预览新名</small><code>' + esc(r.renamed) + '</code></span></div>' +
            '<em>' + (r.ext ? '保留扩展 ' + esc(r.ext) : '无扩展，后缀加在整名后') + '</em></li>';
        }).join("") + '</ol>' +
        (dupes.length ? '<div class="rename-dupes" role="status"><strong>发现 ' + dupes.length + ' 个重复新名</strong><ul>' + dupes.map(function (d) { return '<li><code>' + esc(d.name) + '</code><span>×' + d.count + '</span></li>'; }).join("") + '</ul><p>只作警告，不会自动去重或编号消歧；请调整前后缀或原文件名。</p></div>' : '') +
        '<p class="rename-note"><strong>仅预览，不修改文件。</strong>每行只填文件名；原输入的首尾空白会被去掉，空行忽略。最后一个点（位置需大于 0）之后的扩展保留，因此 <code>.env</code> 视为无扩展，<code>a.tar.gz</code> 只保留 <code>.gz</code>。复制内容仍是旧版编号清单与“共 N 个”汇总。</p></div>';
    }
    function renderTextPath(raw, warning, meta) {
      if (!meta || !meta.pathParse) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.pathParse, segments = m.segments || [], ext = m.ext || "(无)";
      var aria = "路径解析，" + (m.absolute ? "绝对路径" : "相对路径") + "，层级 " + segments.length + "，扩展名 " + ext;
      return '<div class="ws-pathparse" role="group" data-absolute="' + (m.absolute ? "1" : "0") + '" data-depth="' + segments.length + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="pathparse-file"><small>FILE NAME · 最后一个非空路径段</small><div><strong>' + esc(m.file || "(空)") + '</strong><span class="pathparse-ext">.' + esc(m.ext || "无") + '</span></div>' +
          '<p>主名 <code>' + esc(m.stem || "(空)") + '</code></p></div>' +
        '<dl class="pathparse-facts"><div><dt>目录（归一化）</dt><dd>' + esc(m.dir || "(空)") + '</dd></div><div><dt>绝对路径</dt><dd>' + (m.absolute ? "是" : "否") + '</dd></div>' +
          '<div><dt>层级 / 非空段</dt><dd data-depth="' + segments.length + '">' + segments.length + '</dd></div></dl>' +
        (segments.length ? '<ol class="pathparse-segments" aria-label="路径分段">' + segments.map(function (s, i) { return '<li data-segment-index="' + i + '">' + esc(s) + '</li>'; }).join("") + '</ol>' : '<p class="pathparse-root">没有非空路径段；根路径的文件名为空。</p>') +
        '<dl class="pathparse-original"><div><dt>归一化路径</dt><dd>' + esc(m.normalized) + '</dd></div><div><dt>原始输入</dt><dd>' + esc(m.original) + '</dd></div></dl>' +
        '<p class="pathparse-note">这是文本解析，不访问文件系统，也不调用操作系统 path：反斜杠仅归一化为 <code>/</code>，不会折叠 <code>..</code>。只有文件名中不在首位的点才作为扩展名分隔符，因此 <code>.env</code> 无扩展名；尾斜杠不产生空文件名。旧版 <code>C:\\</code> 会得到目录/文件名 <code>C:</code>，并非完整 Windows 根语义。</p></div>';
    }
    function renderFormDecoded(raw, warning, meta) {
      if (!meta || !meta.formdecode) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.formdecode, empty = m.decoded === "";
      var aria = "表单解码结果，输出长度 " + m.outputLength + "，加号转空格 " + m.plusCount + "，百分号序列 " + m.percentEscapeCount;
      return '<div class="ws-formdecode" role="group" data-empty="' + (empty ? "1" : "0") + '" data-output-length="' + m.outputLength + '" aria-label="' + escAttr(aria) + '">' +
        (empty ? '<p class="formdecode-empty" role="status"><strong>解码结果为空文本</strong><span>输入为空、纯空白或解码后为空；这是成功结果，可复制空内容。</span></p>' :
          '<div class="formdecode-card"><small>DECODED FORM TEXT · 结果保留解码后的空格</small><pre class="formdecode-value"><code>' + esc(m.decoded) + '</code></pre></div>') +
        '<div class="formdecode-stats"><span><small>trim 后输入码元</small><b>' + m.inputLength + '</b></span><span><small>输出 UTF-16 码元</small><b data-length="' + m.outputLength + '">' + m.outputLength + '</b></span>' +
          '<span><small>字面 + → 空格</small><b data-plus="' + m.plusCount + '">' + m.plusCount + '</b></span><span><small>%XX 序列</small><b data-percent="' + m.percentEscapeCount + '">' + m.percentEscapeCount + '</b></span></div>' +
        '<p class="formdecode-note">表单模式先去除原输入首尾空白，再把所有字面 <code>+</code> 替换为空格，最后执行 <code>decodeURIComponent</code>；因此 <code>%2B</code> 才会解出加号，解码后的首尾空格不会再次 trim。非法 <code>%</code> 或残缺 UTF-8 会报错，不自动修补，也不支持 GBK 等其它字符集。</p></div>';
    }
    function renderCheckVerdict(raw, warning, meta) {
      if (!meta || !meta.urlcheck) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.urlcheck, issues = m.issues || [], valid = m.verdict === "valid";
      var aria = (valid ? "合法 URL" : "可疑 URL") + "，问题 " + issues.length + " 项，协议 " + m.protocol + "，长度 " + m.length;
      return '<div class="ws-urlcheck" role="group" data-verdict="' + escAttr(m.verdict) + '" data-issues="' + issues.length + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="urlcheck-verdict ' + (valid ? 'is-valid' : 'is-suspicious') + '"><strong>' + (valid ? '合法 URL' : '可疑 URL') + '</strong>' +
          '<span>' + (valid ? '可被标准 URL 解析，且未命中现有启发式规则；不代表安全、可信或可访问。' : '命中 ' + issues.length + ' 项基础规则；以下是旧版检查给出的原因。') + '</span></div>' +
        (issues.length ? '<ol class="urlcheck-issues">' + issues.map(function (x, i) { return '<li data-issue-index="' + i + '">' + esc(x) + '</li>'; }).join("") + '</ol>' : '') +
        '<dl class="urlcheck-facts"><div><dt>协议</dt><dd>' + esc(m.protocol) + '</dd></div><div><dt>主机</dt><dd>' + esc(m.hostname || "(空)") + '</dd></div>' +
          '<div><dt>端口</dt><dd>' + esc(m.port || "(未显式保留)") + '</dd></div><div><dt>原始长度（trim 后）</dt><dd data-length="' + m.length + '">' + m.length + '</dd></div></dl>' +
        '<section class="urlcheck-path"><small>PATHNAME · 不含 query / hash</small><code>' + esc(m.pathname || "/") + '</code></section>' +
        '<p class="urlcheck-note">长度按 trim 后的原始输入计算，不是规范化 href。越界端口通常在 URL 解析阶段直接判为“不合法”，不会再进入“端口超出范围”issue。本页不做 DNS、证书、可达性、恶意链接或端口安全扫描，也不会访问该地址。</p></div>';
    }
    function renderMaskedUrl(raw, warning, meta) {
      if (!meta || !meta.urlmask) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.urlmask, keys = m.keys || [];
      var aria = "URL 脱敏完成，原始命中参数项 " + m.count + "，涉及键名 " + m.keyCount + "，剩余参数值 " + m.remaining;
      return '<div class="ws-urlmask" role="group" data-count="' + m.count + '" data-key-count="' + m.keyCount + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="urlmask-card"><small>MASKED URL · 仅替换内置完整键名的值</small><pre class="urlmask-url"><code>' + esc(m.href) + '</code></pre></div>' +
        '<div class="urlmask-stats"><span><small>原始命中项</small><b data-count="' + m.count + '">' + m.count + '</b></span>' +
          '<span><small>涉及键名</small><b data-key-count="' + m.keyCount + '">' + m.keyCount + '</b></span>' +
          '<span><small>结果参数值</small><b data-remaining="' + m.remaining + '">' + m.remaining + '</b></span></div>' +
        (keys.length ? '<ol class="urlmask-keys">' + keys.map(function (r) {
          return '<li data-mask-key="' + escAttr(r.key) + '" data-occurrences="' + r.occurrences + '"><code>' + esc(r.key) + '</code><span>命中 ' + r.occurrences + ' 次</span></li>';
        }).join("") + '</ol>' : '<p class="urlmask-zero" role="status"><strong>未命中内置敏感键名</strong><span>结果只经过 URL 序列化，参数值未替换。完整键名匹配且忽略大小写；<code>token_type</code>、<code>utm_token</code>、<code>session_id</code>、<code>monkey</code> 不命中。</span></p>') +
        (keys.some(function (r) { return r.occurrences > 1; }) ? '<p class="urlmask-fold" role="status">重复同名键在 <code>set</code> 后折叠为一个 <code>***</code>；上方“原始命中项”按替换前的出现次数计数，因此可能大于最终星号参数项。</p>' : '') +
        (m.hash ? '<p class="urlmask-hash" role="status">hash 已保留且未做敏感内容扫描；请自行确认其中没有秘密。</p>' : '') +
        '<p class="urlmask-note">仅处理查询参数，不处理 path、hash 或其它位置；不识别未收录键名与值内容，也不能保证分享后绝对安全。复制结果包含脱敏 URL 与旧版“已脱敏 N 个参数”摘要。</p></div>';
    }
    function renderUrlList(raw, warning, meta) {
      if (!meta || !meta.urllist) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.urllist, urls = m.urls || [], shown = urls.slice(0, 100);
      var aria = "URL 整理，输入非空行 " + m.input + "，有效 " + m.valid + "，去重 " + m.unique + "，未解析差值 " + m.invalid;
      return '<div class="ws-urllist" role="group" data-input="' + m.input + '" data-valid="' + m.valid + '" data-unique="' + m.unique + '" data-invalid="' + m.invalid + '" data-empty-input="' + (m.emptyInput ? "1" : "0") + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="urllist-stats"><span><small>输入非空行</small><b data-input="' + m.input + '">' + m.input + '</b></span>' +
          '<span><small>解析有效（含重复）</small><b data-valid="' + m.valid + '">' + m.valid + '</b></span>' +
          '<span><small>规范化去重后</small><b data-unique="' + m.unique + '">' + m.unique + '</b></span>' +
          '<span><small>未解析差值</small><b data-invalid="' + m.invalid + '">' + m.invalid + '</b></span></div>' +
        (m.emptyInput ? '<p class="urllist-empty" role="status"><strong>每行一个 URL</strong><span>请输入包含协议的绝对地址；空白行不会计入输入条数。</span></p>' : '') +
        (!m.emptyInput && urls.length ? '<ol class="urllist-items">' + shown.map(function (u, i) {
          return '<li data-url-index="' + i + '"><b>' + (i + 1) + '</b><code>' + esc(u) + '</code></li>';
        }).join("") + '</ol>' : '') +
        (urls.length > 100 ? '<p class="urllist-more" role="status">仅显示前 100 条，共 ' + urls.length + ' 条；完整清单与复制结果包含全部 URL。</p>' : '') +
        (!m.emptyInput && m.invalid > 0 ? '<p class="urllist-warn" role="status"><strong>' + (m.valid === 0 ? '没有有效 URL；' : '') + m.invalid + ' 条未通过绝对 URL 解析</strong><span>旧实现会静默忽略这些行，未保留行号或失败原因；“未解析差值”=输入非空行数−有效数。不会自动补协议。</span></p>' : '') +
        '<p class="urllist-note">每行先 trim，再用 <code>new URL</code> 取规范化 <code>href</code>；重复项按规范化结果去重，最后使用默认字符串排序（不是 localeCompare）。hash/query 不同仍算不同 URL。清单只显示文本，不会自动访问。</p></div>';
    }
    function renderExtensionCard(raw, warning, meta) {
      if (!meta || !meta.urlext) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.urlext;
      var aria = m.matched ? "识别到扩展名 ." + m.ext + "，MIME " + m.mime + (m.known ? "，已收录" : "，未收录") : "未识别到扩展名";
      return '<div class="ws-urlext" role="group" data-matched="' + (m.matched ? "1" : "0") + '" data-known="' + (m.known ? "1" : "0") + '" aria-label="' + escAttr(aria) + '">' +
        (m.matched ? '<div class="urlext-card' + (m.known ? '' : ' is-unknown') + '"><small>EXTENSION · 第一个符合边界的候选</small><strong class="urlext-ext">.' + esc(m.ext) + '</strong>' +
          '<div class="urlext-mime"><code>' + esc(m.mime) + '</code><span>' + (m.known ? 'MIME 已收录' : '扩展名已识别 · MIME 未收录') + '</span></div></div>' :
          '<p class="urlext-none" role="status"><strong>未识别到扩展名</strong><span>需要“点 + 至少一个 ASCII 字母/数字”，且该段后面紧跟 <code>?</code>、<code>#</code> 或文本结尾；空输入也显示此状态。</span></p>') +
        '<dl class="urlext-facts"><div><dt>匹配起点（码元）</dt><dd data-index="' + m.index + '">' + (m.index >= 0 ? m.index : '—') + '</dd></div><div><dt>trim 后输入长度</dt><dd>' + m.inputLength + '</dd></div></dl>' +
        (m.matched && !m.known ? '<p class="urlext-warn" role="status">该扩展名不在旧版固定 MIME 表中，因此保留“（未收录）”，不代表扩展名无效。</p>' : '') +
        '<details class="urlext-original"><summary>查看 trim 后的输入</summary><code>' + esc(m.original || "(空)") + '</code></details>' +
        '<p class="urlext-note">本页不校验 URL，也不解析 pathname：会扫描整段文本（包括 query/hash 与普通文本），取第一个合格候选，不取最后一个扩展名。例如 <code>v1.2/download</code> 不匹配，<code>a.tar.gz</code> 取 <code>.gz</code>。复制结果保持旧版一/两行文本。</p></div>';
    }
    function renderSlugText(raw, warning, meta) {
      if (!meta || !meta.slug) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.slug;
      var aria = "生成的 slug " + m.slug + "，字符数 " + m.outputLength + "，分段 " + m.segments;
      return '<div class="ws-slug" role="group" data-fallback="' + (m.fallback ? "1" : "0") + '" data-segments="' + m.segments + '" aria-label="' + escAttr(aria) + '">' +
        '<div class="slug-card' + (m.fallback ? ' is-fallback' : '') + '"><small>ASCII SLUG · 单个输出，多行也会合并</small><pre class="slug-value"><code>' + esc(m.slug) + '</code></pre></div>' +
        '<div class="slug-stats"><span><small>输出 UTF-16 码元</small><b data-length="' + m.outputLength + '">' + m.outputLength + '</b></span>' +
          '<span><small>连字符分段</small><b data-segments="' + m.segments + '">' + m.segments + '</b></span>' +
          '<span><small>原 ASCII 词元</small><b data-runs="' + m.asciiAlnumRuns + '">' + m.asciiAlnumRuns + '</b></span></div>' +
        (m.fallback ? '<p class="slug-warn" role="status"><strong>没有可保留的 ASCII 字母或数字</strong><span>当前复制的是旧版提示“(无 ASCII 字符可转)”，不是运行错误；请加入 a–z 或 0–9。</span></p>' : '') +
        (m.hasNonAscii && !m.fallback ? '<p class="slug-warn" role="status"><strong>非 ASCII 字符不会转写</strong><span>中文、全角字母、emoji 与重音字符会作为分隔内容或被删除，不会变成拼音；例如 <code>café</code> 可能得到 <code>caf</code>。</span></p>' : '') +
        '<p class="slug-note">统一转小写；连续的非 <code>a-z0-9</code> 字符（含空格、标点、换行）折成一个 <code>-</code>，再去掉首尾连字符。不会逐行生成多个 slug，也不保证唯一性或长度限制。</p></div>';
    }
    function renderMergedQuery(raw, warning, meta) {
      if (!meta || !meta.qsmerge) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.qsmerge, rows = m.rows || [];
      var aria = "合并后 URL，覆盖同名键 " + m.covered + "，B 新增键 " + m.added + "，最终参数值 " + m.after;
      return '<div class="ws-qsmerge" role="group" data-covered="' + m.covered + '" data-added="' + m.added + '" data-after="' + m.after + '" aria-label="' + esc(aria) + '">' +
        '<div class="qsmerge-card"><small>MERGED URL · 以 A 为基底，B 只覆盖查询参数</small><pre class="qsmerge-url"><code>' + esc(m.href) + '</code></pre></div>' +
        '<div class="qsmerge-stats"><span><small>覆盖同名键</small><b data-covered="' + m.covered + '">' + m.covered + '</b></span>' +
          '<span><small>B 新增键</small><b data-added="' + m.added + '">' + m.added + '</b></span>' +
          '<span><small>最终参数值</small><b data-after="' + m.after + '">' + m.after + '</b></span></div>' +
        (rows.length ? '<ol class="qsmerge-rows">' + rows.map(function (r) {
          var tag = r.source === "B" ? (r.aValues.length ? "B 覆盖" : "B 新增") : "A 保留";
          var displayValue = r.source === "A" && r.aValues.length > 1 ? r.aValues.join(" | ") : r.value;
          var detail = r.source === "B"
            ? (r.aValues.length ? "A 原有 " + r.aValues.length + " 个值 → 已折叠" : "B 出现 " + r.bOccurrences + " 次，取最后值")
            : (r.aValues.length > 1 ? "A 未被 B 覆盖，保留 " + r.aValues.length + " 个值" : "A 未被 B 覆盖");
          return '<li class="source-' + (r.source === "B" ? "b" : "a") + (r.collapsed ? " is-collapsed" : "") + '" data-merge-key="' + escAttr(r.key) + '" data-source="' + r.source + '" data-b-occurrences="' + r.bOccurrences + '">' +
            '<div><code class="qsmerge-key">' + esc(r.key) + '</code><span>=</span><code class="qsmerge-value">' + esc(displayValue) + '</code></div>' +
            '<span class="qsmerge-tag">' + tag + '</span><small>' + detail + '</small></li>';
        }).join("") + '</ol>' : '<p class="qsmerge-empty" role="status">合并后没有查询参数；不会额外添加 <code>?</code>。</p>') +
        (m.collapsed ? '<p class="qsmerge-warn" role="status"><strong>' + m.collapsed + ' 个 A 同名多值键被折叠</strong><span>这些键被 B 覆盖后只保留一个最终值；B 自身重复出现的键也只取最后值。</span></p>' : '') +
        (m.beforeB === 0 ? '<p class="qsmerge-warn" role="status"><strong>B 没有提供查询参数</strong><span>结果保留 A 的 query、路径与 hash；B 的主机和路径不会替换 A。</span></p>' : '') +
        '<p class="qsmerge-note">这是 <code>set</code> 覆盖合并，不是 append：B 同名键会删除 A 的全部旧值，并沿用 A 中该键首次出现的位置；B 新键追加到末尾。协议、主机、路径与 hash 均来自 A。复制结果只有最终 URL。</p></div>';
    }
    function renderRemovedParams(raw, warning, meta) {
      if (!meta || !meta.qsremove) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.qsremove, keys = m.keys || [];
      var aria = "删除参数结果，请求键条目 " + m.requested + "，实际删除参数值 " + m.removed + "，剩余 " + m.after;
      return '<div class="ws-qsrm" role="group" data-requested="' + m.requested + '" data-removed="' + m.removed + '" data-before="' + m.before + '" data-after="' + m.after + '" aria-label="' + esc(aria) + '">' +
        '<div class="qsrm-card"><div class="qsrm-head"><small>RESULT URL · 同名参数全部删除</small><button type="button" class="qsrm-copy" data-qsrm-copy aria-label="只复制删除后的 URL">只复制 URL</button></div>' +
          '<pre class="qsrm-url"><code>' + esc(m.href) + '</code></pre></div>' +
        '<div class="qsrm-stats"><span><small>请求键条目</small><b data-requested="' + m.requested + '">' + m.requested + '</b></span>' +
          '<span><small>实际删除参数值</small><b data-removed="' + m.removed + '">' + m.removed + '</b></span>' +
          '<span><small>剩余参数值</small><b data-after="' + m.after + '">' + m.after + '</b></span></div>' +
        (keys.length ? '<ol class="qsrm-keys">' + keys.map(function (r) {
          return '<li class="' + (r.matched ? 'is-hit' : 'is-miss') + '" data-remove-key="' + escAttr(r.key) + '" data-requests="' + r.requests + '" data-matched="' + r.matched + '">' +
            '<code>' + esc(r.key) + '</code><span>' + (r.matched ? '删除 ' + r.matched + ' 个值' : '未出现') + '</span><small>请求 ' + r.requests + ' 次</small></li>';
        }).join("") + '</ol>' : '<p class="qsrm-warn" role="status"><strong>没有有效的参数名</strong><span>首行只有逗号或空白，未执行删除；请求键条目为 0。</span></p>') +
        (keys.length && m.removed === 0 ? '<p class="qsrm-warn" role="status"><strong>没有参数值被删除</strong><span>请检查键名拼写与大小写；请求 ' + m.requested + ' 个条目不等于命中 ' + m.requested + ' 个参数。</span></p>' : '') +
        (m.hash ? '<p class="qsrm-kept" role="status">原 URL 的 hash 锚点保留：<code>' + esc(m.hash) + '</code></p>' : '') +
        '<p class="qsrm-note">键名按 URL 解码后的查询键精确匹配，区分大小写；<code>a b</code> 可匹配 <code>a%20b</code>，而 <code>a%20b</code> 按字面键名处理。重复请求会重复计数，但同名值只删除一次。复制全部结果仍保留旧版“移除参数 N 个”摘要，其中 N 是请求条目数，不是实际删除值数。</p></div>';
    }
    function renderSortedQuery(raw, warning, meta) {
      if (!meta || !meta.qssort) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.qssort, params = m.params || [], shown = params.slice(0, 100);
      var aria = "排序后 URL，参数 " + params.length + " 项，" + (m.hashDropped ? "原锚点已丢弃" : (m.hadQuery ? "原 URL 无锚点" : "无 query，锚点按原前缀保留"));
      return '<div class="ws-qssort" role="group" data-param-count="' + params.length + '" data-hash-dropped="' + (m.hashDropped ? "1" : "0") + '" aria-label="' + esc(aria) + '">' +
        '<div class="qssort-card"><small>SORTED QUERY URL · 键后值排序 / 重新编码</small><pre class="qssort-url"><code>' + esc(m.url) + '</code></pre></div>' +
        '<div class="qssort-head"><h3>参数顺序</h3><b>' + params.length + ' 项</b></div>' +
        (params.length ? '<ol class="qssort-params">' + shown.map(function (p, i) {
          return '<li data-param-index="' + i + '"><b>' + (i + 1) + '</b><code class="qssort-key">' + esc(p.key) + '</code><span>=</span><code class="qssort-value">' + esc(p.value) + '</code></li>';
        }).join("") + '</ol>' + (params.length > 100 ? '<p class="qssort-more">仅显示前 100 项；完整 URL 与复制结果包含全部 ' + params.length + ' 项。</p>' : '') :
          '<p class="qssort-empty">没有查询参数；输出不会额外添加 <code>?</code>。</p>') +
        (m.hashDropped ? '<p class="qssort-warn" role="status"><strong>原锚点已随查询串丢弃</strong><span>输入含 <code>?</code> 与 <code>#</code>，旧实现只取第一个 <code>?</code> 前的前缀，因此 <code>#</code> 后内容没有保留。本页未擅自改变该行为。</span></p>' : '') +
        (!m.hadQuery && m.url.indexOf("#") >= 0 ? '<p class="qssort-kept" role="status">原 URL 没有 <code>?</code>，因此 <code>#</code> 锚点保留在前缀中。</p>' : '') +
        '<p class="qssort-note">先按参数名、同键再按参数值做 <code>localeCompare</code> 排序；重复键会按值重排，不去重。键值重新用 <code>encodeURIComponent</code> 编码，空格为 <code>%20</code>；<code>?</code> 前的协议、主机与路径文本保留原始写法。与 norm 不同，本页会按值二级排序，且有 <code>?</code> 时不保留锚点。</p></div>';
    }
    function renderUrlCompare(raw, warning, meta) {
      if (!meta || !meta.compare) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.compare, rows = m.rows || [];
      return '<div class="ws-ucmp" role="group" aria-label="两个 URL 对比，差异 ' + m.diffCount + ' 项">' +
        '<div class="ucmp-summary ' + (m.identical ? 'is-same' : 'is-diff') + '" data-diff-count="' + m.diffCount + '"><strong>' + (m.identical ? '六个字段完全一致' : '发现 ' + m.diffCount + ' 项差异') + '</strong><span>' + (m.identical ? '规范化后的协议、主机、端口、路径、查询与锚点均相同。' : '下表保留全部六项；黄色“不同”行为差异，复制报告只含变更项。') + '</span></div>' +
        '<div class="ucmp-table-wrap"><table><caption class="sr-only">URL A 与 URL B 的六字段对照</caption><thead><tr><th scope="col">字段</th><th scope="col">URL A</th><th scope="col">URL B</th><th scope="col">状态</th></tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr class="' + (r.diff ? 'is-diff' : 'is-same') + '" data-field="' + esc(r.key) + '" data-diff="' + (r.diff ? '1' : '0') + '"><th scope="row">' + esc(r.label) + '</th><td data-label="A">' + esc(r.a) + '</td><td data-label="B">' + esc(r.b) + '</td><td><span class="ucmp-state">' + (r.diff ? '不同' : '相同') + '</span></td></tr>';
          }).join("") + '</tbody></table></div>' +
        '<p class="ucmp-note">默认端口可能被 URL 规范化；查询串按原始顺序与编码比较，不做参数级或语义比较。账号密码与 origin 不在六字段内；不会访问两个地址。</p></div>';
    }
    function renderFoundLinks(raw, warning, meta) {
      if (!meta || !meta.find) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.find, links = m.links || [];
      return '<div class="ws-find" role="group" aria-label="发现 ' + m.found + ' 次，去重 ' + m.unique + ' 条，展示 ' + m.shown + ' 条">' +
        '<div class="find-stats"><span><small>发现次数</small><b data-found="' + m.found + '">' + m.found + '</b></span><span><small>去重链接</small><b data-unique="' + m.unique + '">' + m.unique + '</b></span><span><small>本报告列出</small><b data-shown="' + m.shown + '">' + m.shown + '</b></span></div>' +
        (links.length ? '<ol class="find-list">' + links.map(function (u, i) { return '<li data-found-index="' + i + '"><b>' + (i + 1) + '</b><code>' + esc(u) + '</code></li>'; }).join("") + '</ol>' :
          '<p class="find-empty" role="status"><strong>未发现 http(s) 链接</strong><span>裸域名、ftp、mailto 与相对链接不在提取范围；空正文也会显示此状态。</span></p>') +
        (m.truncated ? '<p class="find-more" role="status">去重后超过 30 条；当前列表与复制报告只包含前 30 条和省略号，旧实现没有保留后续链接。</p>' : '') +
        '<p class="find-note">正则不是完整 URL 语法分析：中文 。，；、 与括号等会被截断，英文 . , ; 可能留在末尾；请按需要清理。列表只显示文本，不会自动打开链接。</p></div>';
    }
    function renderSegments(raw, warning, meta) {
      if (!meta || !meta.segments) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.segments, rows = m.segments || [];
      var kind = { url: "HTTP URL · 仅 pathname", path: "普通路径 · 原样拆分", "url-fallback": "URL 解析失败 · 已回退原串" }[m.sourceKind] || m.sourceKind;
      return '<div class="ws-segs" role="group" aria-label="路径 ' + rows.length + ' 段，来源 ' + esc(kind) + '">' +
        '<div class="seg-head"><span class="seg-kind" data-kind="' + esc(m.sourceKind) + '">' + esc(kind) + '</span><b data-count="' + rows.length + '">' + rows.length + ' 段</b></div>' +
        (rows.length ? '<ol class="seg-list">' + rows.map(function (r, i) {
          return '<li data-seg-index="' + i + '"><b>' + (i + 1) + '</b><div><code class="seg-value">' + esc(r.value) + '</code>' +
            (r.raw !== r.value ? '<small>原始：' + esc(r.raw) + '</small>' : '') +
            (r.decoded ? '' : '<em>解码失败，保留原文</em>') + '</div></li>';
        }).join("") + '</ol><section class="seg-last"><small>末段 · 文件名 / 资源</small><strong>' + esc(m.last) + '</strong></section>' :
          '<p class="seg-root" role="status"><strong>路径为空（根路径）</strong><span>没有可列出的路径段；这不是错误，也不代表已访问该地址。</span></p>') +
        '<p class="seg-note">普通路径不会去掉 <code>?</code> 或 <code>#</code>；首尾与重复斜杠不产生空段。解码仅用于展示，原始段在有变化时保留。</p></div>';
    }
    function renderMdLinks(raw, warning, meta) {
      if (!meta || !meta.toMd) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.toMd, rows = m.rows || [], shown = rows.slice(0, 100);
      return '<div class="ws-mdlinks" role="group" aria-label="Markdown 链接 ' + m.total + ' 条，失败 ' + m.failed + ' 条">' +
        '<div class="mdl-stats"><span><small>总行数</small><b data-total="' + m.total + '">' + m.total + '</b></span><span><small>有效 URL</small><b data-success="' + (m.total - m.failed) + '">' + (m.total - m.failed) + '</b></span><span><small>无效占位</small><b data-failed="' + m.failed + '">' + m.failed + '</b></span></div>' +
        '<ol class="mdl-list">' + shown.map(function (r, i) {
          return '<li class="' + (r.ok ? 'is-ok' : 'is-fail') + '" data-md-index="' + i + '"><div><b>' + (i + 1) + '</b><span>' + (r.ok ? '成功' : '无效') + '</span></div><code>' + esc(r.markdown) + '</code></li>';
        }).join("") + '</ol>' +
        (rows.length > 100 ? '<p class="mdl-more">仅显示前 100 行，另有 ' + (rows.length - 100) + ' 行；复制结果包含全部 ' + rows.length + ' 条。</p>' : '') +
        '<p class="mdl-note">链接目标保留原始输入，标签只含主机名+路径（无 query/hash、去末尾斜杠）。此处仅显示 Markdown 原文，不渲染链接；括号、空格等特殊字符未自动转义。</p></div>';
    }
    function renderHostCount(raw, warning, meta, errorText) {
      var m = meta && meta.hosts;
      if (!m) return '<pre class="result-code"><code>' + esc(errorText || raw) + '</code></pre>';
      var rows = m.rows || [], failed = m.failedRows || [], shown = rows.slice(0, 50), max = Math.max.apply(null, rows.map(function (r) { return r.count; }).concat([1]));
      var list = shown.map(function (r) {
        var pct = Math.round(r.count / max * 100);
        var host = r.host ? esc(r.host) : '<span class="host-empty">(无主机 scheme)</span>';
        return '<li data-host="' + esc(r.host) + '"><code>' + host + '</code><span class="host-bar" role="img" aria-label="出现 ' + r.count + ' 次，相对最高频次 ' + pct + '%"><i style="width:' + pct + '%"></i></span><b>×' + r.count + '</b></li>';
      }).join("");
      return '<div class="ws-hosts" role="group" aria-label="URL ' + m.total + ' 条，主机键 ' + rows.length + ' 个，失败 ' + m.failed + ' 条">' +
        '<div class="host-stats"><span><small>URL 行数</small><b data-total="' + m.total + '">' + m.total + '</b></span><span><small>主机键</small><b data-hosts="' + rows.length + '">' + rows.length + '</b></span><span><small>解析失败</small><b data-failed="' + m.failed + '">' + m.failed + '</b></span></div>' +
        (rows.length ? '<section class="host-list"><h3>域名与次数</h3><ul>' + list + '</ul>' + (rows.length > 50 ? '<p class="host-more">仅显示前 50 个主机键，另有 ' + (rows.length - 50) + ' 个；复制报告包含完整统计。</p>' : '') + '</section>' : '') +
        (failed.length ? '<section class="host-failed"><h3>无效行 <b>' + failed.length + '</b></h3><ol>' + failed.map(function (r) { return '<li data-failed-line="' + r.line + '"><b>第 ' + r.line + ' 行</b><code>' + esc(r.text) + '</code></li>'; }).join("") + '</ol></section>' : '<p class="host-ok" role="status">所有非空行均解析成功；次数按 hostname 聚合，不含端口。</p>') +
        (m.emptyHosts ? '<p class="host-empty-note">其中 ' + m.emptyHosts + ' 条属于 mailto 等无主机 scheme；旧统计保留为空主机键，不代表有效域名。</p>' : '') +
        '<p class="host-note">不自动补协议、不去重 URL、不合并子域名，也不进行 DNS 或可达性检查。条形长度仅表示本批相对频次，具体次数以右侧数字为准。</p></div>';
    }
    function renderNormUrl(raw, warning, meta) {
      if (!meta || !meta.norm) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.norm, params = m.params || [], shown = params.slice(0, 50);
      return '<div class="ws-norm" role="group" aria-label="规范化 URL，参数 ' + params.length + ' 项，' + (m.hashRemoved ? '已移除锚点' : '原 URL 无锚点') + '">' +
        '<div class="norm-card"><div class="norm-head"><small>NORMALIZED URL · 已去锚点 / 参数名排序</small><button type="button" class="norm-copy" data-norm-copy aria-label="只复制规范化 URL">复制 URL</button></div>' +
          '<pre class="norm-text"><code>' + esc(m.normalizedUrl) + '</code></pre></div>' +
        '<div class="norm-facts"><span><small>协议</small><b>' + esc(m.scheme) + '</b></span><span><small>参数项</small><b data-param-count="' + params.length + '">' + params.length + '</b></span><span><small>锚点</small><b data-hash-removed="' + (m.hashRemoved ? '1' : '0') + '">' + (m.hashRemoved ? '已移除' : '原本无') + '</b></span></div>' +
        (params.length ? '<div class="norm-params"><h3>参数顺序</h3><div>' + shown.map(function (p) { return '<span><code>' + esc(p.key) + '</code><b>' + esc(p.value) + '</b></span>'; }).join("") + '</div>' +
          (params.length > 50 ? '<p>仅预览前 50 项，完整 URL 与复制结果包含全部 ' + params.length + ' 项。</p>' : '') + '</div>' : '<p class="norm-empty-params">没有查询参数；不会额外添加 <code>?</code>。</p>') +
        '<details class="norm-original"><summary>查看规范化前的 URL</summary><code>' + esc(m.originalHref) + '</code></details>' +
        '<p class="norm-note">排序只按参数名，同名参数保持原相对顺序且不去重；默认端口、路径与编码按 URL 规则序列化。顶部“复制全部报告”仍复制 URL + 旧版说明。</p></div>';
    }
    function renderQsJson(raw, warning, meta) {
      var m = meta && meta.qsJson;
      var direction = m ? m.direction : (raw.trim().startsWith("{") ? "json2qs" : "qs2json");
      var isJson = direction === "qs2json";
      var keys = m ? m.keys : 0, duplicates = m ? m.duplicateKeys : 0, pairs = m && m.pairs ? m.pairs.length : 0;
      var empty = raw === "(无参数)";
      return '<div class="ws-qsj" role="group" aria-label="' + (isJson ? "查询串转 JSON" : "JSON 转查询串") + '，键 ' + keys + '，参数项 ' + pairs + '，重复键 ' + duplicates + '">' +
        '<div class="qsj-head"><span class="qsj-direction" data-direction="' + esc(direction) + '">' + (isJson ? "QUERY → JSON" : "JSON → QUERY") + '</span><small>按 trim 后首字符自动识别；仅 { 开头走 JSON 分支</small></div>' +
        (empty ? '<p class="qsj-empty" role="status"><strong>没有生成查询参数</strong><span>空对象、顶层 null 或空数组不会产生 key=value；原始结果为“(无参数)”。</span></p>' :
          '<div class="qsj-card"><small>' + (isJson ? "JSON OUTPUT · 所有值均为字符串，重复键为数组" : "QUERY STRING · 数组值重复展开，使用表单 URL 编码") + '</small><pre class="qsj-text"><code>' + esc(raw) + '</code></pre></div>') +
        '<div class="qsj-stats"><span><small>' + (isJson ? "顶层键" : "JSON 键") + '</small><b data-keys="' + keys + '">' + keys + '</b></span><span><small>参数项</small><b data-pairs="' + pairs + '">' + pairs + '</b></span><span><small>重复键</small><b data-duplicates="' + duplicates + '">' + duplicates + '</b></span></div>' +
        '<div class="qsj-limits" role="note"><strong>类型与 URL 边界</strong><span>query 值不做数字/布尔推断；JSON 顶层 null 跳过，数组内 null 为字符串 null，对象值为 [object Object]。只有 http(s) 且含 ? 的完整 URL 会截取查询串；[] 与 null 按查询串解析。</span></div></div>';
    }
    function renderBulkCodec(raw, warning, meta) {
      if (!meta || !meta.bulk) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.bulk, rows = m.rows || [], shown = rows.slice(0, 100);
      var body = shown.map(function (r, i) {
        return '<tr class="' + (r.ok ? 'is-ok' : 'is-fail') + '" data-bulk-index="' + i + '"><td>' + (i + 1) + '</td><th scope="row"><span class="bulk-state">' + (r.ok ? '成功' : '失败') + '</span></th>' +
          '<td class="bulk-source">' + esc(r.source) + '</td><td class="bulk-value"><span class="bulk-result-text">' + esc(r.value) + '</span>' + (r.ok ? '' : '<small>decodeURIComponent 失败，已保留原文</small>') + '</td></tr>';
      }).join("");
      return '<div class="ws-bulk" role="group" aria-label="批量处理 ' + m.total + ' 行，失败 ' + m.failed + ' 行，方向 ' + (m.mode === 'e' ? '编码' : '解码') + '">' +
        '<div class="bulk-stats"><span><small>总行数</small><b data-total="' + m.total + '">' + m.total + '</b></span><span><small>成功</small><b data-success="' + (m.total - m.failed) + '">' + (m.total - m.failed) + '</b></span><span class="' + (m.failed ? 'has-fail' : '') + '"><small>失败</small><b data-failed="' + m.failed + '">' + m.failed + '</b></span></div>' +
        '<div class="bulk-table-wrap"><table><caption class="sr-only">逐行 URL ' + (m.mode === 'e' ? '编码' : '解码') + '结果</caption><thead><tr><th scope="col">#</th><th scope="col">状态</th><th scope="col">原文</th><th scope="col">结果</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
        (rows.length > 100 ? '<p class="bulk-more">仅显示前 100 行，另有 ' + (rows.length - 100) + ' 行；复制完整报告包含全部 ' + rows.length + ' 行。</p>' : '') +
        '<p class="bulk-note">空行已忽略；每行独立 trim 与处理。解码使用 decodeURIComponent，<code>+</code> 保持加号；失败行不中断后续行，旧报告中仍带“(解码失败)”前缀。</p></div>';
    }
    function renderCleanUrl(raw, warning, meta) {
      if (!meta || !meta.urlClean) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.urlClean, removed = m.removed || [];
      var chips = removed.length ? removed.map(function (k) { return '<span class="clean-chip">' + esc(k) + '</span>'; }).join("") : '<span class="clean-none">未发现规则内的追踪参数</span>';
      return '<div class="ws-clean" role="group" aria-label="清理后 URL，移除参数记录 ' + removed.length + ' 项">' +
        '<div class="clean-card"><div class="clean-card-head"><small>CLEAN URL · 只处理 query，hash 原样保留</small><button type="button" class="clean-copy" data-clean-copy aria-label="只复制净化后的 URL">复制 URL</button></div>' +
          '<pre class="clean-text"><code>' + esc(m.cleanedUrl) + '</code></pre></div>' +
        '<section class="clean-removed"><h3>移除记录 <b data-removed-count="' + removed.length + '">' + removed.length + '</b></h3><div class="clean-chips">' + chips + '</div>' +
          (removed.length ? '<p>同名重复参数会全部删除；列表按遍历顺序记录，可能重复。</p>' : '<p>这不代表 URL 不含其它追踪方式；规则仅覆盖页面列出的固定键名。</p>') + '</section>' +
        '<details class="clean-original"><summary>查看规范化前的 URL</summary><code>' + esc(m.originalHref) + '</code></details>' +
        '<p class="clean-note">保留非追踪参数与锚点；URL 序列化可能规范化尾斜杠、默认端口和编码。顶部“复制全部报告”仍复制净化 URL + 旧版移除报告。</p></div>';
    }
    function renderJoinResult(raw, warning, meta) {
      if (!meta || !meta.urlJoin) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.urlJoin;
      return '<div class="ws-join" role="group" aria-label="最终 URL 协议 ' + esc(m.protocol) + '，主机 ' + esc(m.hostname || "(空)") + '">' +
        '<div class="join-card"><small>FINAL URL · 仅文本结果，不会自动打开</small><pre class="join-text"><code>' + esc(m.href) + '</code></pre></div>' +
        '<div class="join-facts"><span><small>协议</small><b>' + esc(m.protocol) + '</b></span><span><small>主机</small><b>' + esc(m.hostname || "(空)") + '</b></span></div>' +
        '<dl class="join-inputs"><div><dt>基址</dt><dd>' + esc(m.base) + '</dd></div><div><dt>相对引用</dt><dd>' + esc(m.relative) + '</dd></div></dl>' +
        '<p class="join-note">解析遵循 WHATWG URL：文件基址的最后一段会被相对引用替换，以 / 结尾的基址按目录处理；<code>//host</code> 可切换主机。可解析不代表可访问或安全，本工具不发起请求，也不把结果转成可点击链接。</p></div>';
    }
    function renderQueryBuilt(raw, warning, meta) {
      if (!meta || !meta.qsBuild) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.qsBuild, ignored = m.ignoredLines || [];
      return '<div class="ws-qb" role="group" aria-label="接受 ' + esc(m.accepted) + ' 行，忽略 ' + esc(m.ignored) + ' 行，生成查询串">' +
        '<div class="qb-card' + (m.query ? '' : ' is-empty-query') + '"><div class="qb-card-head"><small>QUERY STRING · 仅编码后的参数，不含忽略警告</small>' +
          '<button class="qb-copy" type="button" data-qsbuild-copy aria-label="只复制生成的查询串">复制查询串</button></div>' +
          (m.query ? '<pre class="qb-text"><code>' + esc(m.query) + '</code></pre>' : '<p class="qb-empty" role="status"><strong>查询串为空</strong><span>没有接受的 key=value 行；若下方有忽略行，请补上 = 后重试。</span></p>') + '</div>' +
        '<div class="qb-stats"><span><small>接受行数</small><b data-accepted="' + esc(m.accepted) + '">' + esc(m.accepted) + '</b></span><span><small>忽略行数</small><b data-ignored="' + esc(m.ignored) + '">' + esc(m.ignored) + '</b></span></div>' +
        (ignored.length ? '<section class="qb-ignored"><h3>缺 <code>=</code> 的忽略行</h3><ol>' + ignored.map(function (r) {
          return '<li data-ignored-line="' + r.line + '"><b>第 ' + r.line + ' 行</b><code>' + esc(r.text) + '</code></li>';
        }).join("") + '</ol></section>' : '<p class="qb-ok" role="status">所有非空行都已接受；空行不计入输入行，也不会进入查询串。</p>') +
        '<p class="qb-note">每行按第一个 <code>=</code> 分割，键和值分别 trim；重复键保留。顶部“复制全部报告”仍复制旧格式（查询串 + 忽略行数），本卡按钮只复制查询串。</p></div>';
    }
    function renderQueryRows(raw, warning, meta) {
      if (!meta || !meta.qsRows) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var rows = meta.qsRows.rows || [], shown = rows.slice(0, 50);
      var body = shown.map(function (r, i) {
        return '<tr data-qs-index="' + i + '"><td>' + (i + 1) + '</td><th scope="row">' + (r.key === "" ? '<span class="qs-empty-token">(空键)</span>' : esc(r.key)) + '</th><td>' + (r.value === "" ? '<span class="qs-empty-token">(空字符串)</span>' : esc(r.value)) + '</td></tr>';
      }).join("");
      return '<div class="ws-qs" role="group" aria-label="查询参数 ' + rows.length + ' 个，按顺序显示键与解码值">' +
        '<div class="qs-head"><b data-count="' + rows.length + '">' + rows.length + '</b><span>个参数 · 重复键不合并 · 值已解码</span></div>' +
        (rows.length ? '<div class="qs-table-wrap"><table><caption class="sr-only">按顺序排列的查询参数</caption><thead><tr><th scope="col">#</th><th scope="col">键</th><th scope="col">值</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
          (rows.length > 50 ? '<p class="qs-more">仅显示前 50 条，另有 ' + (rows.length - 50) + ' 条；复制结果包含全部 ' + rows.length + ' 行。</p>' : '') :
          '<p class="qs-empty" role="status"><strong>没有解析出参数</strong><span>分隔符之间没有有效键值对；原始结果仍为“(无参数)”，可复制。</span></p>') +
        '<p class="qs-note">只去掉输入开头的一个 <code>?</code>，不会从完整 URL 或 #锚点中自动截取；无 <code>=</code> 的片段按空值处理，非法百分号编码按原样保留。</p></div>';
    }
    function renderUrlStructure(raw, warning, meta) {
      if (!meta || !meta.urlParts) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.urlParts, params = m.params || [], shown = params.slice(0, 50);
      function field(label, value, cls) {
        return '<div class="url-part' + (cls ? ' ' + cls : '') + '"><dt>' + esc(label) + '</dt><dd>' + (value ? esc(value) : '<span class="url-empty-value">(空)</span>') + '</dd></div>';
      }
      var rows = shown.map(function (p, i) {
        return '<tr data-param-index="' + i + '"><td>' + (i + 1) + '</td><th scope="row">' + esc(p.key) + '</th><td>' + esc(p.value) + '</td></tr>';
      }).join("");
      return '<div class="ws-url" role="group" aria-label="URL 协议 ' + esc(m.protocol) + '，主机 ' + esc(m.hostname || "(空)") + '，参数 ' + params.length + ' 个">' +
        '<dl class="url-parts">' + field("协议", m.protocol) + field("主机", m.hostname || "(空)", "is-wide") + field("端口", m.port) +
          field("路径", m.pathname, "is-wide") + field("查询串（原始）", m.search, "is-wide") + field("锚点（原始）", m.hash, "is-wide") + '</dl>' +
        '<section class="url-params"><div class="url-params-head"><h3>查询参数</h3><span data-param-total="' + params.length + '">' + params.length + ' 个 · 解码值 · 保留重复顺序</span></div>' +
          (params.length ? '<div class="url-table-wrap"><table><caption class="sr-only">按出现顺序排列的 URL 查询参数</caption><thead><tr><th scope="col">#</th><th scope="col">键</th><th scope="col">值</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
            (params.length > 50 ? '<p class="url-more">仅显示前 50 条，另有 ' + (params.length - 50) + ' 条；“复制全部”的文本报告包含全部 ' + params.length + ' 条。</p>' : '') :
            '<p class="url-no-params" role="status">此 URL 没有查询参数；空查询串“?”也可能被 URL 规范化为空。</p>') + '</section>' +
        '<p class="url-note">字段使用 WHATWG URL 解析结果：路径/查询/锚点保留百分号编码，参数表显示 URLSearchParams 解码值（+ 为空格）。不展示 userinfo，不发起网络请求，也不代表目标地址可访问。</p></div>';
    }
    function renderPunctEn(raw, warning, meta) {
      if (!meta || !meta.punctEn) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.punctEn, counts = m.byPunct || {};
      var items = [
        ["comma", "逗号", "， → ,"], ["period", "句号", "。 → ."], ["exclamation", "叹号", "！ → !"], ["question", "问号", "？ → ?"],
        ["colon", "冒号", "： → :"], ["semicolon", "分号", "； → ;"], ["lparen", "左括号", "（ → ("], ["rparen", "右括号", "） → )"],
        ["doubleOpen", "左双引号", "“ → \""], ["doubleClose", "右双引号", "” → \""], ["singleOpen", "左单引号", "‘ → '"], ["singleClose", "右单引号", "’ → '"]
      ];
      var chips = items.map(function (it) {
        var n = Number(counts[it[0]] || 0);
        return '<span class="punct-en-stat' + (n ? ' is-active' : '') + '" data-count="' + it[0] + '"><small>' + esc(it[1]) + '</small><b>' + n + '</b><em>' + esc(it[2]) + '</em></span>';
      }).join("");
      return '<div class="ws-punct-en" role="group" aria-label="中文标点转 ASCII ' + esc(m.converted) + ' 处，输入 ' + esc(m.inputLength) + ' 个码点">' +
        '<div class="punct-en-head"><span class="punct-en-total" data-total="' + esc(m.converted) + '">已转换 <b>' + esc(m.converted) + '</b> 处</span><small>' + (m.changed ? '全局字符映射，不要求中文邻接' : '未发现可映射的中文标点') + '</small></div>' +
        (raw ? '<div class="punct-en-card"><small>ASCII PUNCTUATION TEXT · ' + (raw.trim() ? '可复制转换结果' : '结果只含空白字符，已原样保留') + '</small><pre class="punct-en-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="punct-en-empty" role="status"><strong>输入与结果均为空文本</strong><span>空字符串原样返回；只有空格或换行时也不会被 trim。</span></p>') +
        '<div class="punct-en-grid">' + chips + '</div>' +
        '<div class="punct-en-limits" role="note"><strong>映射边界</strong><span>这是逐字符全局替换，不理解句子结构。弯引号开闭都归一为同一个 ASCII 引号；不做配对、嵌套转义或代码块豁免。右全角括号漏转已在本轮修复。</span></div>' +
        '<p class="punct-en-note">顿号、省略号、破折号、书名号、方头括号、直角引号与全角数字不在映射中；已有 ASCII 标点保持不变，输入首尾空白也会保留。</p></div>';
    }
    function renderPunctCn(raw, warning, meta) {
      if (!meta || !meta.punctCn) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.punctCn, counts = m.byPunct || {};
      var items = [
        ["comma", "逗号", ", → ，"], ["period", "句号", ". → 。"], ["exclamation", "叹号", "! → ！"], ["question", "问号", "? → ？"],
        ["colon", "冒号", ": → ："], ["semicolon", "分号", "; → ；"], ["lparen", "左括号", "( → （"], ["rparen", "右括号", ") → ）"]
      ];
      var chips = items.map(function (it) {
        var n = Number(counts[it[0]] || 0);
        return '<span class="punct-cn-stat' + (n ? ' is-active' : '') + '" data-count="' + it[0] + '"><small>' + esc(it[1]) + '</small><b>' + n + '</b><em>' + esc(it[2]) + '</em></span>';
      }).join("");
      return '<div class="ws-punct-cn" role="group" aria-label="中文语境标点转换 ' + esc(m.converted) + ' 处，输入 ' + esc(m.inputLength) + ' 个码点">' +
        '<div class="punct-cn-head"><span class="punct-cn-total" data-total="' + esc(m.converted) + '">已转换 <b>' + esc(m.converted) + '</b> 处</span><small>' + (m.changed ? '仅替换满足中文邻接条件的标点' : '未发现满足邻接条件的可转换标点') + '</small></div>' +
        (raw ? '<div class="punct-cn-card"><small>CONVERTED TEXT · ' + (raw.trim() ? '可复制转换结果' : '结果只含空白字符，已原样保留') + '</small><pre class="punct-cn-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="punct-cn-empty" role="status"><strong>输入与结果均为空文本</strong><span>空字符串原样返回；只有空格或换行时也不会被 trim。</span></p>') +
        '<div class="punct-cn-grid">' + chips + '</div>' +
        '<div class="punct-cn-limits" role="note"><strong>判定边界</strong><span>只看目标标点左右相邻的一个字符是否属于 U+4E00–U+9FA5，不理解整句语言。小数、时间、英文句、空格或换行阻隔可能不转；括号可能只转一侧，连续句点不会整体变成省略号。</span></div>' +
        '<p class="punct-cn-note">引号、方括号、花括号、尖括号、破折号、连字符与斜杠不在映射中；本工具不做引号左右配对，也不扩展到 emoji 或扩展 CJK。</p></div>';
    }
    function renderSpaceText(raw, warning, meta) {
      var m = meta && meta.space ? meta.space : { added: 0, outputLines: raw ? raw.split("\n").length : 0, inputLength: 0, outputLength: [...raw].length, changed: false };
      return '<div class="ws-space" role="group" aria-label="新增边界空格 ' + esc(m.added) + ' 个，输出 ' + esc(m.outputLines) + ' 行，' + (m.changed ? "内容有变化" : "内容未变化") + '">' +
        '<div class="space-head"><span class="space-verdict" data-changed="' + (m.changed ? "1" : "0") + '">' + (m.changed ? "已整理 · 内容有变化" : "内容已符合当前规则") + '</span><small>只处理中文与 ASCII 字母/数字的直接相邻边界</small></div>' +
        (raw ? '<div class="space-card"><small>NORMALIZED TEXT · 可复制整理结果</small><pre class="space-text"><code>' + esc(raw) + '</code></pre></div>' :
          '<p class="space-empty" role="status"><strong>整理结果为空文本</strong><span>输入为空或只有空格、Tab、换行；复制按钮仍可取回空结果。</span></p>') +
        '<div class="space-stats"><span><small>新增边界空格</small><b data-added="' + esc(m.added) + '">' + esc(m.added) + '</b></span>' +
          '<span><small>输出行数</small><b data-lines="' + esc(m.outputLines) + '">' + esc(m.outputLines) + '</b></span>' +
          '<span><small>码点长度</small><b data-length="' + esc(m.outputLength) + '">' + esc(m.outputLength) + '</b></span></div>' +
        '<div class="space-limits" role="note"><strong>适用边界</strong><span>中文仅指 U+4E00–U+9FA5；字母和数字仅指 ASCII。标点、下划线、连字符、斜杠、emoji 与中文之间不补；扩展 CJK、全角字母数字不在范围内。</span></div>' +
        '<p class="space-note">连续空格/Tab 会折叠为一个空格，换行两侧空格会被清理，整体首尾空白会去除；不会专门删除空行，也不识别 Markdown 代码块。</p></div>';
    }
    function renderCipherMix(raw, warning, meta) {
      if (!meta || !meta.cipher) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var m = meta.cipher;
      var items = [
        { key: "rot47", name: "ROT47", index: "01", desc: "ASCII 33–126 位移 47；其它字符不变", value: m.rot47 },
        { key: "atbash", name: "Atbash", index: "02", desc: "ASCII 字母镜像；保留大小写", value: m.atbash },
        { key: "reversed", name: "反转", index: "03", desc: "按 Unicode 码点倒序；不合并字素簇", value: m.reversed }
      ];
      var cards = items.map(function (it) {
        return '<article class="cipher-card" data-cipher-card="' + esc(it.key) + '">' +
          '<div class="cipher-card-head"><div><span class="cipher-index">' + esc(it.index) + '</span><h3>' + esc(it.name) + '</h3></div>' +
          '<button class="cipher-copy" type="button" data-cipher-copy="' + esc(it.key) + '" data-cipher-label="' + esc(it.name) + '" aria-label="复制 ' + esc(it.name) + ' 结果">复制</button></div>' +
          '<small>' + esc(it.desc) + '</small>' +
          '<pre class="cipher-text"><code>' + esc(it.value) + '</code></pre></article>';
      }).join("");
      return '<div class="ws-cipher" role="group" aria-label="ROT47、Atbash、反转三种结果；输入 ' + esc(m.inputLength) + ' 个码点，' + esc(m.inputLines) + ' 行">' +
        '<div class="cipher-grid">' + cards + '</div>' +
        '<div class="cipher-stats"><span><small>输入码点</small><b data-length="' + esc(m.inputLength) + '">' + esc(m.inputLength) + '</b></span>' +
          '<span><small>输入行数</small><b data-lines="' + esc(m.inputLines) + '">' + esc(m.inputLines) + '</b></span>' +
          '<span><small>独立结果</small><b>3 <em>种</em></b></span></div>' +
        '<p class="cipher-note">三种变换都是轻量混淆/演示，不是加密；非空输入不 trim，首尾空格、换行与 Tab 均参与变换。emoji ZWJ 组合、旗帜和附加符号在“反转”后可能拆散。</p></div>';
    }
    function renderDamerau(raw) {
      var text = String(raw).trim();
      var m = text.match(/^Damerau-Levenshtein 距离\s*(\d+)\n相似度\s*([\d.]+)%\n长度\s*(\d+)\s*\/\s*(\d+)$/);
      if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var distance = m[1], pct = m[2], a = m[3], b = m[4], maxLen = Math.max(Number(a), Number(b));
      var width = Math.max(0, Math.min(100, parseFloat(pct) || 0));
      var denomText = maxLen === 0 ? "两段均为空，相似度分母兜底为 1，因此为 100.00%。" : "相似度 = (1 − " + distance + " / " + maxLen + ") × 100%，分母为较长文本 " + maxLen + " 个码点。";
      var aria = "Damerau 距离 " + distance + "，相似度 " + pct + "%，原文长度 " + a + "，新文长度 " + b + "；" + denomText;
      return '<div class="ws-dam" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="ws-dam-main"><div class="ws-dam-distance"><small>Damerau 距离</small><b data-distance="' + distance + '">' + distance + '<span> 步</span></b><em>增 / 删 / 替 / 相邻转置各 1 步</em></div>' +
          '<div class="ws-dam-sim"><div><small>相似度</small><b data-pct="' + pct + '">' + pct + '%</b></div><div class="ws-dam-track" role="img" aria-label="相似度 ' + pct + '%"><i data-width="' + width.toFixed(2) + '" style="width:' + width.toFixed(2) + '%"></i></div><p>' + esc(denomText) + '</p></div></div>' +
        '<div class="ws-dam-facts"><span><small>原文长度</small><b data-a="' + a + '">' + a + ' 码点</b></span><span><small>新文长度</small><b data-b="' + b + '">' + b + ' 码点</b></span></div>' +
        '<p class="ws-dam-note">按 Unicode 码点计算；转置仅指算法判定的相邻交叉交换，不代表任意距离搬家。字符数乘积上限 25 万；不提供实际编辑路径。</p></div>';
    }
    function renderHamming(raw) {
      var text = String(raw).trim();
      var m = text.match(/^汉明距离\s*(\d+)\n长度\s*(\d+)\n差异位置\s*([\s\S]*)$/);
      if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var distance = Number(m[1]), length = Number(m[2]), tail = m[3].trim();
      var none = tail === "无", truncated = /…$/.test(tail);
      var numsText = tail.replace(/\s*…\s*$/, "").trim();
      var positions = none ? [] : (numsText ? numsText.split(/\s*,\s*/).map(Number) : []);
      if (!none && positions.some(function (n) { return !Number.isInteger(n) || n < 1; })) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var aria = "汉明距离 " + distance + "，长度 " + length + " 个码点；" + (none ? "无差异位置" : "差异位置 " + positions.join("、") + (truncated ? "；仅显示前20个，后续未列出" : ""));
      return '<div class="ws-ham" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="ws-ham-hero"><div><small>汉明距离</small><b data-distance="' + distance + '">' + distance + '<span> 处</span></b></div><i data-length="' + length + '">长度 ' + length + ' 码点</i></div>' +
        '<div class="ws-ham-positions"><h3>差异位置 <span>从 1 开始</span></h3>' +
          (none ? '<p class="none">无 · 每个对应码点都相同</p>' : '<div>' + positions.map(function (n) {
            return '<span class="pos" data-pos="' + n + '" aria-label="第 ' + n + ' 个字符不同">' + n + '</span>';
          }).join("") + (truncated ? '<i class="ellipsis" aria-label="还有未列出的差异位置">…</i>' : '') + '</div>') +
        '</div>' +
        (truncated ? '<p class="more">仅列出前 20 个差异位置；后续位置未列出，距离 ' + distance + ' 是完整差异数。</p>' : '') +
        '<p class="ws-ham-note">按 Unicode 码点比较；只统计相同位置的不同字符，不支持增删，因此长度不同会报错。</p></div>';
    }
    function renderCosine(raw) {
      var text = String(raw).trim();
      var m = text.match(/^余弦相似度\s*([\d.]+)%\n词数\s*(\d+)\s*\/\s*(\d+)$/);
      if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var pct = m[1], a = m[2], b = m[3], width = Math.max(0, Math.min(100, parseFloat(pct) || 0));
      var aria = "余弦相似度 " + pct + "%，原文词数 " + a + "，新文词数 " + b;
      return '<div class="ws-cos" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="ws-cos-hero"><small>词频余弦相似度</small><b data-pct="' + esc(pct) + '">' + esc(pct) + '%</b>' +
          '<div class="ws-cos-track" role="img" aria-label="余弦相似度 ' + esc(pct) + '%"><i data-width="' + width.toFixed(2) + '" style="width:' + width.toFixed(2) + '%"></i></div>' +
          '<p>忽略词序，保留重复词的词频权重；百分比来自两个词频向量的夹角。</p></div>' +
        '<div class="ws-cos-facts"><span><small>原文 token 总数</small><b data-a="' + a + '">' + a + '</b></span><span><small>新文 token 总数</small><b data-b="' + b + '">' + b + '</b></span></div>' +
        '<p class="ws-cos-note">英文/数字/下划线连续串按一个词并转小写，中文每个汉字按单字；词数是总频次，不是不同词种类。未提供共同词或向量维度明细。</p></div>';
    }
    function renderJaccard(raw) {
      var text = String(raw).trim();
      if (text === "两段均为空") {
        return '<div class="ws-jac is-empty" role="status" aria-label="两段均为空，没有可比较的非空行">' +
          '<div class="ws-jac-empty"><strong>两段均为空</strong><p>没有可比较的非空行，因此不计算交集、并集或 0/0 百分比。请至少在一侧添加一个非空行。</p></div>' +
          '<p class="ws-jac-note">输入会 trim、忽略空行并去重；只要一侧有非空行，就会正常计算 Jaccard。</p></div>';
      }
      var m = text.match(/^交集\s*(\d+)\n并集\s*(\d+)\nJaccard\s*([\d.]+)%$/);
      if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var inter = m[1], uni = m[2], pct = m[3], width = Math.max(0, Math.min(100, parseFloat(pct) || 0));
      var aria = "交集 " + inter + " 行，并集 " + uni + " 行，Jaccard " + pct + "%";
      return '<div class="ws-jac" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="ws-jac-hero"><small>Jaccard 相似度</small><b data-pct="' + esc(pct) + '">' + esc(pct) + '%</b>' +
          '<div class="ws-jac-track" role="img" aria-label="Jaccard ' + esc(pct) + '%"><i data-width="' + width.toFixed(2) + '" style="width:' + width.toFixed(2) + '%"></i></div>' +
          '<p>交集 ÷ 并集 × 100%；分母是两侧不同值的并集，不是较短一侧。</p></div>' +
        '<div class="ws-jac-facts"><span class="inter"><small>交集</small><b data-inter="' + inter + '">' + inter + ' 行</b></span><span class="union"><small>并集</small><b data-union="' + uni + '">' + uni + ' 行</b></span></div>' +
        '<p class="ws-jac-note">按 trim 后的非空行去重；忽略顺序与重复次数，不列出成员，也不计算 A/B 独有项。</p></div>';
    }
    function renderLcsSequence(raw) {
      var text = String(raw);
      var lines = text.split("\n");
      if (lines.length && lines[lines.length - 1] === "") lines.pop();
      var hm = lines[0] && lines[0].match(/^LCS 长度\s*(\d+)$/);
      if (!hm || lines[1] !== "公共行：") return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var distance = Number(hm[1]);
      var values = [], total = distance, sawNone = false, bad = false;
      for (var i = 2; i < lines.length; i++) {
        var line = lines[i];
        var tail = line.match(/^  …（共\s*(\d+)\s*行）$/);
        if (tail) { total = Number(tail[1]); continue; }
        if (line === "（无）") { sawNone = true; continue; }
        if (line.slice(0, 2) !== "  ") { bad = true; break; }
        values.push(line.slice(2));
      }
      if (bad || (sawNone && values.length) || (!sawNone && values.length === 0 && distance > 0)) {
        return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      }
      var hidden = Math.max(0, total - values.length);
      var aria = "LCS 长度 " + distance + "，完整公共行 " + total + " 行，当前显示 " + values.length + " 行；" +
        (values.length ? values.map(function (v, i) { return "第 " + (i + 1) + " 行 " + (v === "" ? "空字符串" : v); }).join("；") : "无公共行");
      return '<div class="ws-lcs" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="ws-lcs-hero"><div><small>LCS 长度</small><b data-distance="' + distance + '">' + distance + '<span> 行</span></b></div><i data-total="' + total + '">完整公共行 ' + total + ' 行</i></div>' +
        '<p class="ws-lcs-prefix">按子序列顺序排列，保留重复项；精确逐行比较，不去空行、不 trim。</p>' +
        (values.length ? '<ol class="ws-lcs-list">' + values.map(function (v, i) {
          var rowAria = "公共行第 " + (i + 1) + " 条，" + (v === "" ? "空字符串" : v);
          return '<li class="ws-lcs-item' + (v === "" ? " is-blank" : "") + '" data-index="' + (i + 1) + '" data-value="' + esc(v).replace(/"/g, "&quot;") + '" aria-label="' + esc(rowAria).replace(/"/g, "&quot;") + '"><span class="num" aria-hidden="true">' + (i + 1) + '</span>' + (v === "" ? '<code class="empty-line">空行</code>' : '<code>' + esc(v) + '</code>') + '</li>';
        }).join("") + '</ol>' : '<p class="ws-lcs-none" role="status">（无）没有共同行</p>') +
        (hidden > 0 ? '<p class="more">已列出 ' + values.length + ' / ' + total + ' 条，另有 ' + hidden + ' 条未列出；最多显示前 50 条，未列出的值不会补造。</p>' : '') +
        '<p class="ws-lcs-note">长度是完整最长公共子序列的行数；清单最多前 50 条。空字符串与空行按算法真实参与，因此双空输入可能得到一个空公共行。</p></div>';
    }
    function renderLineMatch(raw) {
      var text = String(raw).trim();
      var lines = text.split("\n");
      var hm = lines[0].match(/^匹配\s*(\d+)\s*\/\s*(\d+)\s*行（灵敏度\s*(\d+)%）$/);
      if (!hm) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var matched = Number(hm[1]), total = Number(hm[2]), threshold = hm[3];
      var rows = [];
      for (var i = 1; i < lines.length; i++) {
        var line = lines[i], m = line.match(/^L(\d+) ↔ R(\d+)（(\d+)%）([\s\S]*)$/);
        if (m) rows.push({ kind: "match", left: m[1], right: m[2], pct: m[3], source: m[4] });
        else if ((m = line.match(/^L(\d+) ↔ 无匹配 ([\s\S]*)$/))) rows.push({ kind: "miss", left: m[1], right: "", pct: "", source: m[2] });
        else return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      }
      var missed = Math.max(0, total - matched), hidden = Math.max(0, total - rows.length);
      var aria = "匹配 " + matched + " / " + total + " 行，灵敏度 " + threshold + "%；" + rows.map(function (r) {
        return "L" + r.left + (r.kind === "match" ? " 匹配 R" + r.right + "，" + r.pct + "%" : " 无匹配") + "，原文 " + r.source;
      }).join("；");
      return '<div class="ws-lm" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="ws-lm-hero"><div><small>行匹配</small><b data-matched="' + matched + '" data-total="' + total + '">' + matched + '<span> / ' + total + '</span></b></div><i data-threshold="' + threshold + '">灵敏度 ' + threshold + '%</i></div>' +
        '<div class="ws-lm-stats"><span class="match"><small>已匹配</small><b>' + matched + '</b></span><span class="miss"><small>总未匹配</small><b>' + missed + '</b></span><span><small>当前展示</small><b>' + rows.length + ' 行</b></span></div>' +
        '<div class="ws-lm-rows">' + rows.map(function (r) {
          var pair = r.kind === "match"
            ? '<span class="ln">L' + esc(r.left) + '</span><i class="arrow" aria-hidden="true">→</i><span class="ln right">R' + esc(r.right) + '</span><b class="pct">' + esc(r.pct) + '%</b>'
            : '<span class="ln">L' + esc(r.left) + '</span><i class="arrow" aria-hidden="true">→</i><span class="no-match">无匹配</span>';
          var rowAria = "L" + r.left + (r.kind === "match" ? " 匹配 R" + r.right + "，相似度 " + r.pct + "%" : " 无匹配") + "；原文 " + r.source;
          return '<div class="ws-lm-row ' + r.kind + '" data-kind="' + r.kind + '" data-left="' + esc(r.left) + '" data-right="' + esc(r.right) + '" data-pct="' + esc(r.pct) + '" aria-label="' + esc(rowAria).replace(/"/g, "&quot;") + '">' +
            '<div class="pair">' + pair + '</div><code class="src">' + esc(r.source) + '</code></div>';
        }).join("") + '</div>' +
        (hidden > 0 ? '<p class="more">另有 ' + hidden + ' 行未在结果中展示；最多输出 30 行，这不代表它们未匹配。</p>' : '') +
        (total === 50 ? '<p class="limit">左侧仅处理前 50 个非空行；若左侧更长，后续行未参与匹配。</p>' : '') +
        '<p class="ws-lm-note">行号是空行过滤后的序号；右侧每行最多被占用一次。左侧原文在 raw 中最多保留前 24 个 JavaScript 字符。</p></div>';
    }
    function renderMultiset(raw) {
      var text = String(raw).trim();
      var same = text.match(/^忽略顺序后一致（共\s*(\d+)\s*种行）$/);
      if (same) {
        var kinds = Number(same[1]);
        return '<div class="ws-ms is-same" role="group" aria-label="忽略顺序后一致，共 ' + kinds + ' 种行">' +
          '<div class="ws-ms-hero"><small>出现次数比较</small><b>一致</b><i>共 ' + kinds + ' 种行</i></div>' +
          '<p class="ws-ms-note">顺序不影响结论；每个值的出现次数也相同。' + (kinds === 0 ? '两侧没有非空行，因此为 0 种。' : '') + '</p></div>';
      }
      var lines = text.split("\n");
      var hm = lines[0].match(/^忽略顺序后不一致：左多\s*(\d+)\s*种｜右多\s*(\d+)\s*种$/);
      if (!hm || lines.length < 2) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var counts = { del: Number(hm[1]), ins: Number(hm[2]) };
      var items = { del: [], ins: [] };
      for (var i = 1; i < lines.length; i++) {
        var line = lines[i], kind = line.charAt(0) === "-" ? "del" : line.charAt(0) === "+" ? "ins" : "";
        if (!kind || line.charAt(1) !== " ") return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
        var body = line.slice(2), dm = body.match(/^(.*) ×(\d+)$/);
        if (!dm) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
        items[kind].push({ value: dm[1], delta: Number(dm[2]) });
      }
      function col(kind, title, hint) {
        var list = items[kind], total = counts[kind], hidden = Math.max(0, total - list.length);
        var body = list.length ? list.map(function (it) {
          var aria = title + "，" + it.value + "，次数差 " + it.delta;
          return '<li class="ws-ms-item" data-kind="' + kind + '" data-value="' + esc(it.value).replace(/"/g, "&quot;") + '" data-delta="' + it.delta + '" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '"><code>' + esc(it.value) + '</code><b>×' + it.delta + '</b></li>';
        }).join("") : '<p class="empty">该侧没有数量更多的值</p>';
        return '<section class="ws-ms-col ' + kind + '"><h3>' + title + '<span><b data-count="' + kind + '">' + total + '</b> 种</span></h3><p class="ws-ms-colhint">' + hint + '</p><ul>' + body + '</ul>' +
          (hidden > 0 ? '<p class="more">另有 ' + hidden + ' 种未列出；每侧最多显示 10 种。</p>' : '') + '</section>';
      }
      var aria = "忽略顺序后不一致，左多 " + counts.del + " 种，右多 " + counts.ins + " 种；" +
        "左栏 " + items.del.map(function (x) { return x.value + " 差 " + x.delta + " 次"; }).join("、") +
        "；右栏 " + items.ins.map(function (x) { return x.value + " 差 " + x.delta + " 次"; }).join("、");
      return '<div class="ws-ms" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="ws-ms-hero"><small>出现次数比较</small><b>仍有数量差</b><i>×N = 次数差</i></div>' +
        '<div class="ws-ms-counts"><span class="del"><small>左多（A 比 B）</small><b>' + counts.del + ' 种</b></span><span class="ins"><small>右多（B 比 A）</small><b>' + counts.ins + ' 种</b></span></div>' +
        '<div class="ws-ms-grid">' + col("del", "− 左多", "A 的出现次数更高") + col("ins", "+ 右多", "B 的出现次数更高") + '</div>' +
        '<p class="ws-ms-note">逐行 trim、忽略空行；种类数按不同值计数，×N 是次数差。清单沿用算法顺序，每侧最多 10 项；不计算交集/并集。</p></div>';
    }
    function renderCharSplice(raw) {
      var text = String(raw).trim();
      var same = text.match(/^两段文本完全相同（(\d+) 字符）$/);
      if (same) {
        return '<div class="ws-char is-same" role="group" aria-label="两段文本完全相同，长度 ' + same[1] + ' 个程序字符">' +
          '<div class="ws-char-hero"><small>字符比较</small><b>完全一致</b><span>长度 ' + esc(same[1]) + ' 字符</span></div>' +
          '<p class="ws-char-note">长度按 JavaScript 字符串长度计数；没有需要显示的左右差异片段。</p></div>';
      }
      var firstEnd = text.indexOf("\n");
      var head = firstEnd >= 0 ? text.slice(0, firstEnd) : "";
      var hm = head.match(/^首个差异在第\s*(\d+)\s*字符｜共同后缀\s*(\d+)(?:\s*字符)?$/);
      var delMarker = "\n- 左删「", insMarker = "\n+ 右增「";
      var delStart = text.indexOf(delMarker, firstEnd);
      if (!hm || delStart < 0) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var candidates = [], searchAt = delStart + delMarker.length, at;
      while ((at = text.indexOf(insMarker, searchAt)) >= 0) {
        var possibleDel = text.slice(delStart + delMarker.length, at);
        var possibleIns = text.slice(at + insMarker.length);
        if (possibleDel.slice(-1) === "」" && possibleIns.slice(-1) === "」") candidates.push(at);
        searchAt = at + insMarker.length;
      }
      if (candidates.length !== 1) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var insStart = candidates[0];
      var delRaw = text.slice(delStart + delMarker.length, insStart);
      delRaw = delRaw.slice(0, -1);
      var insRaw = text.slice(insStart + insMarker.length);
      insRaw = insRaw.slice(0, -1);
      var pos = hm[1], suffix = hm[2];
      var atLimit = delRaw.length >= 120 || insRaw.length >= 120;
      var aria = "首个差异在第 " + pos + " 字符，共同后缀 " + suffix + " 字符；左删 " + (delRaw || "空字符串") + "；右增 " + (insRaw || "空字符串");
      function side(kind, label, mark, value) {
        return '<section class="ws-char-side ' + kind + '"><h3><i aria-hidden="true">' + mark + '</i>' + label + '</h3>' +
          (value === "" ? '<code class="is-empty">空字符串</code>' : '<code>' + esc(value) + '</code>') + '</section>';
      }
      return '<div class="ws-char" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="ws-char-hero"><div><small>首个差异位置</small><b data-pos="' + pos + '">' + pos + '<span> 字符</span></b></div><i data-suffix="' + suffix + '">共同后缀 ' + suffix + ' 字符</i></div>' +
        '<p class="ws-char-prefix">从左向右首个不同字符，位置从 1 开始；后缀按相同字符数计算。</p>' +
        '<div class="ws-char-splice">' + side("del", "左删", "−", delRaw) + side("ins", "右增", "+", insRaw) + '</div>' +
        (atLimit ? '<p class="ws-char-limit" role="status">至少一侧片段达到 120 字符上限；原始片段可能更长，未显示部分不能据此推断。</p>' : '') +
        '<p class="ws-char-note">公共前后缀夹出连续片段；每侧最多 120 字符，位置与长度使用 JavaScript 字符单元（emoji 可能占 2 个单元）。这不是 LCS 或完整编辑路径。</p></div>';
    }
    function renderBlankVerdict(raw) {
      var text = String(raw).trim();
      var steps = '<div class="ws-blank-steps" aria-label="比较口径：先删除空行，再逐行去除首尾空白；不合并行内空格，不忽略大小写"><span>① 删除空行</span><i aria-hidden="true">→</i><span>② 每行 trim</span><em>不合并行内空格 · 不忽略大小写</em></div>';
      var same = text === "忽略空行与行首尾空白后：完全一致";
      if (same) {
        return '<div class="ws-blank is-same" role="group" aria-label="忽略空行与行首尾空白后完全一致">' + steps +
          '<div class="ws-blank-hero"><small>过滤后比较</small><b>完全一致</b><span>仅表示过滤后的文本相同，不是逐字相同</span></div>' +
          '<p class="ws-blank-note">空行、纯空白行与每行首尾空白不参与比较；行内空格和大小写仍保留。</p></div>';
      }
      var m = text.match(/^忽略空行后仍不同\n新增行\s*(\d+)｜删除行\s*(\d+)$/);
      if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var add = Number(m[1]), del = Number(m[2]), total = add + del;
      var addPct = total > 0 ? add / total * 100 : 0;
      var delPct = total > 0 ? del / total * 100 : 0;
      var aria = "忽略空行后仍不同，新增 " + add + " 行，删除 " + del + " 行；仅统计 LCS 增减，不显示具体差异行";
      var barAria = total > 0 ? "新增占增减总数 " + addPct.toFixed(2) + "%，删除占 " + delPct.toFixed(2) + "%" : "新增和删除计数均为 0";
      return '<div class="ws-blank is-different" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' + steps +
        '<div class="ws-blank-hero"><small>过滤后比较</small><b>仍不同</b><span>仅显示新增 / 删除行数</span></div>' +
        '<div class="ws-blank-facts"><span class="add"><small>新增行</small><b data-add="' + add + '">' + add + '</b></span><span class="del"><small>删除行</small><b data-del="' + del + '">' + del + '</b></span></div>' +
        (total > 0 ? '<div class="ws-blank-scale" role="img" aria-label="' + esc(barAria) + '"><i class="del" data-del-width="' + delPct.toFixed(2) + '" style="width:' + delPct.toFixed(2) + '%"></i><i class="add" data-add-width="' + addPct.toFixed(2) + '" style="width:' + addPct.toFixed(2) + '%"></i></div>' : '') +
        '<p class="ws-blank-note">计数来自过滤后文本的 LCS；0 是有效结果。本页不展示具体差异行，行内空格与大小写不同仍会计入。</p></div>';
    }
    function renderCommonLines(raw) {
      var text = String(raw).trim();
      if (text === "无公共行") {
        return '<div class="ws-common is-empty" role="status" aria-label="无公共行，共 0 条">' +
          '<div class="ws-common-hero"><small>公共行</small><b data-count="0">0<span> 条</span></b></div>' +
          '<div class="ws-common-empty"><strong>没有找到共同非空行</strong><p>检查两侧拼写与大小写；比较会忽略行首尾空白和空行，但不会自动忽略大小写。</p></div>' +
          '<p class="ws-common-note">结果按 A 的首次出现顺序生成；A 内重复值只保留一次。</p></div>';
      }
      var m = text.match(/^公共行\s*(\d+)\s*条：\n([\s\S]*)$/);
      if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var count = Number(m[1]);
      var values = m[2].split("\n");
      if (values.length !== count || values.some(function (v) { return v === ""; })) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var aria = "公共行 " + count + " 条，按 A 首次出现顺序：" + values.join("、");
      return '<div class="ws-common" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="ws-common-hero"><small>公共行</small><b data-count="' + count + '">' + count + '<span> 条</span></b><i>A 顺序 · 已去重</i></div>' +
        '<ol class="ws-common-list">' + values.map(function (v, i) {
          return '<li class="ws-common-item" data-index="' + (i + 1) + '" data-value="' + esc(v).replace(/"/g, "&quot;") + '"><span class="num" aria-hidden="true">' + (i + 1) + '</span><code>' + esc(v) + '</code></li>';
        }).join("") + '</ol>' +
        '<p class="ws-common-note">两侧均已 trim 并忽略空行；B 仅用于判断成员是否存在，不决定输出顺序。</p></div>';
    }
    function renderNumberedLines(raw) {
      var text = String(raw);
      var lines = text.split("\n");
      var counts = { same: 0, del: 0, ins: 0 };
      var rows = lines.map(function (line, i) {
        var m = line.match(/^ (\s*)(\d+) (\s*)(\d+)  ([\s\S]*)$/);
        var kind = "same", oldLine = "", newLine = "", value = "";
        if (m) { oldLine = m[2]; newLine = m[4]; value = m[5]; }
        else if ((m = line.match(/^-(\s*)(\d+) {6}([\s\S]*)$/))) { kind = "del"; oldLine = m[2]; value = m[3]; }
        else if ((m = line.match(/^ {4}(\s*)(\d+) \+([\s\S]*)$/))) { kind = "ins"; newLine = m[2]; value = m[3]; }
        else return null;
        counts[kind] += 1;
        var label = kind === "same" ? "相同" : kind === "del" ? "删除" : "新增";
        var mark = kind === "same" ? "=" : kind === "del" ? "−" : "+";
        var oldText = oldLine || "无", newText = newLine || "无";
        var aria = "条目 " + (i + 1) + "，" + label + "；原文行号 " + oldText + "，新文行号 " + newText + "；正文 " + (value || "空");
        return '<div class="ws-num-row ' + kind + '" data-kind="' + kind + '" data-old="' + esc(oldLine) + '" data-new="' + esc(newLine) + '" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
          '<span class="ln old' + (oldLine ? "" : " missing") + '" aria-hidden="true">' + (oldLine ? esc(oldLine) : "—") + '</span>' +
          '<span class="ln new' + (newLine ? "" : " missing") + '" aria-hidden="true">' + (newLine ? esc(newLine) : "—") + '</span>' +
          '<span class="state"><i aria-hidden="true">' + mark + '</i>' + label + '</span>' +
          '<code' + (value === "" ? ' data-empty="true"' : "") + '>' + esc(value) + '</code></div>';
      });
      if (!rows.length || rows.some(function (r) { return r === null; })) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var total = rows.length;
      var atLimit = total === 300;
      var aria = "LCS 双行号差异，相同 " + counts.same + " 行，删除 " + counts.del + " 行，新增 " + counts.ins + " 行，当前输出 " + total + " 行" + (atLimit ? "；已达到 300 行上限，若有后续结果则未生成" : "");
      var cards = [{ k: "same", label: "相同", v: counts.same }, { k: "del", label: "删除", v: counts.del }, { k: "ins", label: "新增", v: counts.ins }, { k: "total", label: "输出行", v: total }];
      return '<div class="ws-num" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="ws-num-counts">' + cards.map(function (c) { return '<span class="' + c.k + '"><small>' + c.label + '</small><b data-count="' + c.k + '">' + c.v + '</b></span>'; }).join("") + '</div>' +
        '<div class="ws-num-rows">' + rows.join("") + '</div>' +
        (atLimit ? '<p class="ws-num-limit" role="status">已达到 300 个输出行上限；若 LCS 结果超过 300 行，后续内容未生成。算法未提供总行数，因此不虚构截断数量。</p>' : '') +
        '<p class="ws-num-note">LCS 对齐；原文/新文行号分别累计，— 表示该侧无对应行；行号在界面中去除对齐填充，正文保留原始空格。</p></div>';
    }
    function renderHtmlSource(raw) {
      var text = String(raw).trim();
      var lines = text.split("\n");
      if (lines.length < 2 || lines[0] !== '<div class="diff">' || lines[lines.length - 1] !== "</div>") {
        return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      }
      var sourceLines = lines.slice(1, -1);
      var counts = { same: 0, del: 0, ins: 0 };
      var rows = sourceLines.map(function (line, i) {
        var kind = /^<div class="del">[\s\S]*<\/div>$/.test(line) ? "del"
          : /^<div class="ins">[\s\S]*<\/div>$/.test(line) ? "ins"
          : /^<div>[\s\S]*<\/div>$/.test(line) ? "same" : "";
        if (!kind) return null;
        counts[kind] += 1;
        var label = kind === "same" ? "相同" : kind === "del" ? "删除" : "新增";
        var mark = kind === "same" ? "=" : kind === "del" ? "−" : "+";
        var aria = "条目 " + (i + 1) + "，" + label + "；HTML 源码 " + line;
        return '<div class="ws-html-row ' + kind + '" data-kind="' + kind + '" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
          '<span class="num" aria-hidden="true">' + (i + 1) + '</span>' +
          '<span class="state"><i aria-hidden="true">' + mark + '</i>' + label + '</span>' +
          '<code>' + esc(line) + '</code></div>';
      });
      if (rows.some(function (r) { return r === null; })) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var total = rows.length;
      var atLimit = total === 200;
      var aria = "HTML 差异源码，相同 " + counts.same + " 条，删除 " + counts.del + " 条，新增 " + counts.ins + " 条，当前输出 " + total + " 条" + (atLimit ? "；已达到 200 条上限，若有后续结果则未生成" : "");
      var cards = [
        { k: "same", label: "相同", v: counts.same },
        { k: "del", label: "删除", v: counts.del },
        { k: "ins", label: "新增", v: counts.ins },
        { k: "total", label: "输出条目", v: total }
      ];
      return '<div class="ws-html" role="group" aria-label="' + esc(aria).replace(/"/g, "&quot;") + '">' +
        '<div class="ws-html-counts">' + cards.map(function (c) {
          return '<span class="' + c.k + '"><small>' + c.label + '</small><b data-count="' + c.k + '">' + c.v + '</b></span>';
        }).join("") + '</div>' +
        '<div class="ws-html-source">' + rows.join("") + '</div>' +
        (atLimit ? '<p class="ws-html-limit" role="status">已达到 200 个输出条目上限；若原始结果超过 200 条，后续内容未生成。算法未提供总行数，因此这里不虚构截断数量。</p>' : '') +
        '<p class="ws-html-note">按相同行号比较，不是 LCS 对齐；行号是输出条目序号。以下为 HTML 源码文本，输入中的 &amp;、&lt;、&gt; 已转义，不会作为网页标签执行。</p>' +
        '</div>';
    }
    function renderSetLedger(raw) {
      var text = String(raw).trim();
      var lines = text.split("\n");
      var head = lines[0] || "";
      var hm = head.match(/^A 独有\s*(\d+)｜B 独有\s*(\d+)｜交集\s*(\d+)｜并集\s*(\d+)$/);
      if (!hm) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var sections = [];
      var current = null;
      for (var i = 1; i < lines.length; i++) {
        var sm = lines[i].match(/^--- (A 独有|B 独有|交集) \((\d+)\) ---$/);
        if (sm) { current = { key: sm[1], count: sm[2], items: [] }; sections.push(current); }
        else if (current && lines[i] !== "") current.items.push(lines[i]);
      }
      var expected = ["A 独有", "B 独有", "交集"];
      if (sections.length !== 3 || sections.some(function (s, i) { return s.key !== expected[i]; })) {
        return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      }
      var counts = [{ k: "A 独有", v: hm[1], cls: "a-only" }, { k: "B 独有", v: hm[2], cls: "b-only" }, { k: "交集", v: hm[3], cls: "common" }, { k: "并集", v: hm[4], cls: "union" }];
      var aria = "A 独有 " + hm[1] + "，B 独有 " + hm[2] + "，交集 " + hm[3] + "，并集 " + hm[4] + "；" + sections.map(function (s) { return s.key + "：" + s.items.join("、"); }).join("；");
      var ariaAttr = esc(aria).replace(/"/g, "&quot;");
      return '<div class="ws-sets" role="group" aria-label="' + ariaAttr + '">' +
        '<div class="ws-sets-counts">' + counts.map(function (c) { return '<span class="' + c.cls + '"><small>' + c.k + '</small><b>' + c.v + '</b></span>'; }).join("") + '</div>' +
        '<div class="ws-sets-grid">' + sections.map(function (s) {
          var empty = s.items.length === 1 && s.items[0] === "(无)";
          var items = empty ? '<span class="empty">(无)</span>' : s.items.map(function (item) { return '<span>' + esc(item) + '</span>'; }).join("");
          return '<section class="ws-set-card ' + (s.key === "A 独有" ? "a-only" : s.key === "B 独有" ? "b-only" : "common") + '"><h3>' + s.key + ' <b>' + s.count + '</b></h3><div>' + items + '</div></section>';
        }).join("") + '</div><p class="ws-sets-note">并集数量 = A 独有 + B 独有 + 交集；下方仅列 A 独有、B 独有与交集，不重复生成并集清单。</p></div>';
    }
    function renderWordTokens(raw) {
      var text = String(raw).trim();
      var m = text.match(/^([\s\S]*?)\n\n新增词\s*(\d+)｜删除词\s*(\d+)$/);
      if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var sequence = m[1].trim();
      var add = m[2], del = m[3];
      var tokens = sequence ? sequence.split(/\s+/).map(function (token) {
        var cls = token.charAt(0) === "+" ? "add" : token.charAt(0) === "-" ? "del" : "same";
        return '<span class="' + cls + '">' + esc(token) + '</span>';
      }).join("") : '<span class="empty">没有可显示的词元</span>';
      var aria = "词级差异，新增词 " + add + "，删除词 " + del + "；序列 " + (sequence || "空");
      var ariaAttr = esc(aria).replace(/"/g, "&quot;");
      return '<div class="ws-words" role="group" aria-label="' + ariaAttr + '">' +
        '<div class="ws-words-sequence">' + tokens + '</div>' +
        '<div class="ws-words-facts"><span class="add"><small>新增词</small><b>' + add + '</b></span><span class="del"><small>删除词</small><b>' + del + '</b></span></div>' +
        '<p class="ws-words-note">中文按单字切分；英文、数字与下划线按连续词处理。相同 token 无前缀，+ 为新增，- 为删除。</p></div>';
    }
    function renderNormVerdict(raw) {
      var text = String(raw).trim();
      var same = text.match(/^忽略空白与大小写后：完全一致（原文\s*(\d+)\s*字符）$/);
      if (same) {
        return '<div class="ws-norm is-same" role="group" aria-label="忽略空白与大小写后完全一致，原文 ' + same[1] + ' 字符">' +
          '<div class="ws-norm-hero"><small>归一化比较</small><b>完全一致</b><span>原文 ' + esc(same[1]) + ' 字符</span></div>' +
          '<div class="ws-norm-rules"><span>连续空白合并</span><span>行首尾 trim</span><span>去除 CR</span><span>忽略大小写</span></div>' +
          '<p class="ws-norm-note">这不表示两段原文逐字相同，只表示应用上述规则后一致。</p></div>';
      }
      var m = text.match(/^忽略空白与大小写后仍不同\s*\n新增行\s*(\d+)｜删除行\s*(\d+)｜相同行\s*(\d+)$/);
      if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var add = m[1], del = m[2], sameCount = m[3];
      var aria = '忽略空白与大小写后仍不同，新增 ' + add + ' 行，删除 ' + del + ' 行，相同 ' + sameCount + ' 行';
      return '<div class="ws-norm" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="ws-norm-hero"><small>归一化比较</small><b>仍不同</b><span>查看行计数</span></div>' +
        '<div class="ws-norm-rules"><span>连续空白合并</span><span>行首尾 trim</span><span>去除 CR</span><span>忽略大小写</span></div>' +
        '<div class="ws-norm-facts"><span class="add"><small>新增行</small><b>' + add + '</b></span><span class="del"><small>删除行</small><b>' + del + '</b></span><span class="same"><small>相同行</small><b>' + sameCount + '</b></span></div></div>';
    }
    function renderFirstLocate(raw) {
      var text = String(raw).trim();
      var same = text.match(/^两段文本完全一致（长度\s*(\d+)）$/);
      if (same) {
        var len = same[1];
        return '<div class="ws-first is-same" role="group" aria-label="两段文本完全一致，长度 ' + esc(len) + '">' +
          '<div class="ws-first-hero"><small>比较结果</small><b>完全一致</b><span>长度 ' + esc(len) + '</span></div>' +
          '<p class="ws-first-note">逐字符比较未发现差异；长度按原文字符计数。</p></div>';
      }
      var m = text.match(/^首个差异：原文第\s*(\d+)\s*行第\s*(\d+)\s*列（字符偏移\s*(\d+)）\s*\n原文:\s*("[\s\S]*")\s*\n新文:\s*("[\s\S]*")$/);
      if (!m) return '<pre class="result-code"><code>' + esc(raw) + '</code></pre>';
      var line = m[1], col = m[2], offset = m[3], a = m[4], b = m[5];
      var aria = '首个差异位于原文第 ' + line + ' 行第 ' + col + ' 列，字符偏移 ' + offset + '；原文上下文 ' + a + '，新文上下文 ' + b;
      var ariaAttr = esc(aria).replace(/"/g, "&quot;");
      return '<div class="ws-first" role="group" aria-label="' + ariaAttr + '">' +
        '<div class="ws-first-hero"><small>首个差异位置</small><b>' + esc(line) + ':' + esc(col) + '</b><span>偏移 ' + esc(offset) + '</span></div>' +
        '<div class="ws-first-meta"><span>行、列从 1 开始</span><span>字符偏移从 0 开始</span></div>' +
        '<div class="ws-first-context"><span><small>原文上下文</small><code>' + esc(a) + '</code></span><span><small>新文上下文</small><code>' + esc(b) + '</code></span></div></div>';
    }
    function renderPatchView(raw) {
      var text = String(raw).replace(/\n$/, "");
      var lines = text.split("\n");
      if (lines.length < 3 || lines[0] !== "--- 原文" || lines[1] !== "+++ 新文" || lines[2] !== "@@") {
        return '<pre class="result-code"><code>' + esc(raw) + "</code></pre>";
      }
      var add = 0, del = 0, context = 0;
      var rows = lines.map(function (line, i) {
        var cls = "context";
        if (i === 0 || i === 1) cls = "head";
        else if (i === 2) cls = "hunk";
        else if (line.charAt(0) === "+") { cls = "add"; add++; }
        else if (line.charAt(0) === "-") { cls = "del"; del++; }
        else { context++; }
        return '<div class="ws-patch-line ' + cls + '"><span aria-hidden="true">' + (i + 1) + "</span><code>" + esc(line || " ") + "</code></div>";
      }).join("");
      var aria = "统一差异补丁，新增 " + add + " 行，删除 " + del + " 行，上下文 " + context + " 行；可复制完整原始补丁";
      return '<div class="ws-patch" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="ws-patch-head"><span>unified diff 风格</span><div><b class="add">+' + add + '</b><b class="del">-' + del + '</b><b>上下文 ' + context + '</b></div></div>' +
        '<div class="ws-patch-code">' + rows + '</div>' +
        '<p class="ws-patch-note">当前生成器不包含行号区间、文件名时间戳或 git 元数据；复制内容仍为原始补丁文本。</p></div>';
    }
    function renderSimGauge(raw) {
      var text = String(raw).trim();
      var m = text.match(/^字符二元组相似度:\s*([\d.]+)%\s*\n原文长度\s*(\d+)｜新文长度\s*(\d+)$/);
      if (!m) return '<p class="result-primary">' + esc(text) + '</p>';
      var pct = m[1], a = Number(m[2]), b = Number(m[3]);
      var deg = Math.max(0, Math.min(100, parseFloat(pct))) * 3.6;
      var noBigrams = a < 2 && b < 2;
      var aria = "字符二元组相似度 " + pct + "%，原文长度 " + a + "，新文长度 " + b + (noBigrams ? "；两段均不足两个字符，没有可比较的二元组，按现算法为 100%" : "");
      return '<div class="ws-simgauge" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="ws-simgauge-main"><div class="ring" role="img" aria-label="相似度 ' + esc(pct) + '%" style="background:conic-gradient(var(--blue-600) ' + deg.toFixed(1) + 'deg,var(--blue-050) 0)"><span><b>' + esc(pct) + '%</b><small>相似度</small></span></div>' +
        '<div class="copy"><small>字符二元组</small><strong>相邻字符组合的重合程度</strong><p>按二元组 multiset 交集计算，不等同于行差异或语义相似。</p></div></div>' +
        '<div class="ws-simgauge-facts"><span><small>原文长度</small><b>' + a + ' 字符</b></span><span><small>新文长度</small><b>' + b + ' 字符</b></span></div>' +
        (noBigrams ? '<p class="ws-simgauge-note">两段均不足两个字符，没有可比较的二元组；当前算法在总数为 0 时返回 100%。</p>' : '<p class="ws-simgauge-note">长度按 JavaScript 字符计数；结果保留两位小数。</p>') + '</div>';
    }
    function renderDiffStats(raw) {
      var text = String(raw).trim();
      var m = text.match(/新增行\s*(\d+)\s*\n删除行\s*(\d+)\s*\n相同行\s*(\d+)\s*\n行相似度\s*([\d.]+)%/);
      if (!m) return '<p class="result-primary">' + esc(text) + '</p>';
      var add = Number(m[1]), del = Number(m[2]), same = Number(m[3]), sim = m[4];
      var max = Math.max(add, del, same, 1);
      var rows = [
        { key: "add", label: "新增行", value: add, cls: "add" },
        { key: "del", label: "删除行", value: del, cls: "del" },
        { key: "same", label: "相同行", value: same, cls: "same" }
      ];
      var aria = "行相似度 " + sim + "%，新增 " + add + " 行，删除 " + del + " 行，相同 " + same + " 行";
      return '<div class="ws-diffstats" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="ws-diffstats-hero"><small>行相似度</small><b>' + esc(sim) + '%</b><span>LCS 行级统计</span></div>' +
        '<div class="ws-diffstats-rows">' + rows.map(function (r) {
          return '<div class="ws-diffstat ' + r.cls + '"><span>' + r.label + '</span><b>' + r.value + '</b><i aria-hidden="true"><em style="width:' + (r.value / max * 100).toFixed(1) + '%"></em></i></div>';
        }).join("") + '</div></div>';
    }
    function renderRatioSplit(raw) {
      var text = String(raw).trim();
      var lines = text.split(/\r?\n/).filter(Boolean);
      var rows = [];
      lines.forEach(function (line) {
        var m = line.match(/^第\s*(\d+)\s*份[：:]\s*(-?[\d.]+)$/);
        if (m) rows.push({ index: Number(m[1]), amount: m[2] });
      });
      if (!rows.length || rows.length !== lines.length) return '<p class="result-primary">' + esc(text) + '</p>';
      var parser = window.XN_RATIO_INPUT && window.XN_RATIO_INPUT.parse;
      if (typeof parser !== "function") return '<p class="result-primary">' + esc(text) + '</p>';
      var input = ($("in") || {}).value || "";
      var parsed = parser(input);
      var ratios = parsed.ratios;
      var total = parsed.total;
      var sum = ratios.reduce(function (a, b) { return a + b; }, 0);
      var validRatios = ratios.length === rows.length && ratios.every(function (x) { return isFinite(x) && x >= 0; });
      if (!validRatios || !isFinite(total) || !isFinite(sum) || sum <= 0) return '<p class="result-primary">' + esc(text) + '</p>';
      var totalText = total.toFixed(2);
      var segments = rows.map(function (row, i) {
        var ratio = Math.max(0, ratios[i] / sum * 100);
        row.pct = ratio;
        return '<i class="seg s' + (i % 3) + '" style="width:' + ratio.toFixed(2) + '%"></i>';
      }).join("");
      var details = rows.map(function (row) {
        return '<div class="ws-ratio-row"><span class="idx">第 ' + row.index + ' 份</span><span class="pct">' + row.pct.toFixed(1) + '%</span><b>' + esc(row.amount) + '</b></div>';
      }).join("");
      var aria = "总额 " + totalText + "，共 " + rows.length + " 份；" + rows.map(function (r) { return "第 " + r.index + " 份 " + r.amount + "，占 " + r.pct.toFixed(1) + "%"; }).join("；");
      return '<div class="ws-ratiosplit" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="ws-ratio-hero"><small>分配总额</small><b>' + totalText + '</b><span>' + rows.length + ' 份</span></div>' +
        '<div class="ws-ratio-track" aria-hidden="true">' + segments + '</div>' +
        '<div class="ws-ratio-table">' + details + '</div>' +
        '<p class="ws-ratio-note">金额按原算法保留两位小数；因四舍五入，分项之和可能与总额存在微小尾差。</p></div>';
    }
    function renderGcdDivisors(raw) {
      var text = String(raw).trim();
      var m = text.match(/^最大公约数\s+(\d+)$/);
      if (!m) return '<p class="result-primary">' + esc(text) + '</p>';
      var gcd = Number(m[1]);
      var rawInput = ($("ff_nums") || {}).value || "";
      var parser = window.XN_GCD_INPUTS && window.XN_GCD_INPUTS.parse;
      if (typeof parser !== "function") return '<p class="result-primary">' + esc(text) + "</p>";
      var nums = parser(rawInput).values;
      var divisors = [];
      var note = "";
      if (gcd === 0) note = "所有输入均为 0；0 的约数不逐一列举。";
      else if (gcd > 100000) note = "公约数较多，仅显示最大公约数；可复制原始结果。";
      else {
        for (var i = 1; i <= gcd; i++) if (gcd % i === 0) divisors.push(i);
      }
      var chips = divisors.length ? '<div class="ws-gcd-list"><small>共同约数</small><div>' + divisors.map(function (d) { return '<span>' + d + '</span>'; }).join("") + '</div></div>' : "";
      var aria = "最大公约数 " + gcd + "，输入 " + nums.length + " 个整数" + (divisors.length ? "，共同约数 " + divisors.join("、") : "，" + note);
      return '<div class="ws-gcd" role="group" aria-label="' + esc(aria) + '">' +
        '<div class="ws-gcd-hero"><small>最大公约数</small><b>' + gcd + '</b><span>' + nums.length + ' 个整数</span></div>' +
        chips + (note ? '<p class="ws-gcd-note">' + esc(note) + '</p>' : "") +
        '<div class="ws-gcd-facts"><span><small>输入个数</small><b>' + nums.length + '</b></span><span><small>约数个数</small><b>' + (divisors.length || "—") + '</b></span></div></div>';
    }
    function renderFactSeal(raw) {
      var text = String(raw).trim();
      var m = text.match(/^(\d+)!\s*=\s*([\d.eE+-]+)$/);
      var n = m ? m[1] : "—", v = m ? m[2] : "—";
      var plain = /^\d+$/.test(v);
      var digits = plain ? String(v.length) : "—";
      var notation = plain ? "整数" : (/e/i.test(v) ? "科学计数法" : "—");
      return '<div class="ws-fact" role="group" aria-label="' + esc(text) + (plain ? "，位数 " + esc(digits) : "") + '">' +
        '<div class="ws-fact-hero"><small>阶乘</small><b>' + esc(v) + '</b><span>' + esc(n + "!") + '</span></div>' +
        '<div class="ws-fact-facts"><span><small>位数</small><b>' + esc(digits) + '</b></span><span><small>记法</small><b>' + esc(notation) + '</b></span></div>' +
        '</div>';
    }
    function renderSafeFrame(raw) {
      var text = String(raw);
      var sm = text.match(/安全区\s*(\d+)\s*[×x]\s*(\d+)/);
      var xm = text.match(/偏移\s*x=(-?\d+)\s*y=(-?\d+)/);
      var mm = text.match(/边距\s*([\d.]+)%（四边）/);
      var sw = sm ? Number(sm[1]) : 0, sh = sm ? Number(sm[2]) : 0;
      var dx = xm ? Number(xm[1]) : 0, dy = xm ? Number(xm[2]) : 0;
      var margin = mm ? mm[1] : "—";
      var cw = sw + dx * 2, ch = sh + dy * 2;
      var wp = cw > 0 ? Math.max(1, Math.min(100, Math.round(sw / cw * 100))) : 100;
      var hp = ch > 0 ? Math.max(1, Math.min(100, Math.round(sh / ch * 100))) : 100;
      var bw = ch > 0 ? Math.max(60, Math.min(560, Math.round(180 * cw / ch))) : 180;
      var safe = sw + " × " + sh;
      return '<div class="ws-safe" role="group" aria-label="安全区 ' + esc(safe) + "，偏移 x=" + esc(dx) + " y=" + esc(dy) + "，边距 " + esc(margin) + '%">' +
        '<div class="ws-safe-hero"><small>安全区</small><b>' + esc(safe) + '</b><span>边距 ' + esc(margin) + '%（四边）</span></div>' +
        '<div class="ws-safe-frame" style="width:' + bw + 'px" role="img" aria-label="安全框：安全区 ' + esc(safe) + "，偏移 x=" + esc(dx) + " y=" + esc(dy) + '">' +
        '<div class="ws-safe-inner" style="width:' + wp + '%;height:' + hp + '%"><span>' + esc(safe) + '</span></div></div>' +
        '<div class="ws-safe-facts"><span><small>偏移</small><b>x=' + esc(dx) + ' y=' + esc(dy) + '</b></span><span><small>边距</small><b>' + esc(margin) + '%</b></span></div>' +
        '</div>';
    }
    function renderPxMm(raw) {
      var text = String(raw);
      var m = text.match(/(\d+)px\s*@\s*(\d+)dpi\s*=\s*([\d.]+)\s*mm（([\d.]+)\s*cm）/);
      var px = m ? m[1] : "—", dpi = m ? m[2] : "—", mm = m ? m[3] : "—", cm = m ? m[4] : "—";
      var sub = m ? px + " px @ " + dpi + " dpi" : "—";
      return '<div class="ws-pxmm" role="group" aria-label="' + esc(sub + " = " + mm + " mm，" + cm + " cm") + '">' +
        '<div class="ws-pxmm-hero"><small>毫米</small><b>' + esc(mm + " mm") + '</b><span>' + esc(sub) + '</span></div>' +
        '<div class="ws-pxmm-facts"><span><small>厘米</small><b>' + esc(cm + " cm") + '</b></span><span><small>DPI</small><b>' + esc(dpi) + '</b></span></div>' +
        '</div>';
    }
    function renderPpiGauge(raw) {
      var text = String(raw);
      var dm = text.match(/对角线像素\s*(\d+)\s*px（([\d.]+)\s*英寸）/);
      var pm = text.match(/PPI ≈ ([\d.]+)（(.+?)）/);
      var diag = dm ? dm[1] : "—", inch = dm ? dm[2] : "—";
      var ppi = pm ? pm[1] : "—", grade = pm ? pm[2] : "—";
      var bw = ppi === "—" ? 0 : Math.max(0, Math.min(100, Math.round(Number(ppi) / 400 * 100)));
      return '<div class="ws-ppi" role="group" aria-label="PPI ' + esc(ppi) + "，" + esc(grade) + "，对角线 " + esc(diag) + " px @ " + esc(inch) + ' 英寸">' +
        '<div class="ws-ppi-hero"><small>PPI</small><b>' + esc(ppi) + '</b><i>' + esc(grade) + '</i><span>对角线 ' + esc(diag) + ' px @ ' + esc(inch) + ' 英寸</span></div>' +
        '<div class="ws-ppi-bar" role="img" aria-label="PPI ' + esc(ppi) + ' / 400"><span>0</span><div class="ws-ppi-track"><i style="width:' + bw + '%"></i></div><span>400</span></div>' +
        '</div>';
    }
    function renderScaleArea(raw) {
      var text = String(raw);
      var sm = text.match(/新尺寸\s*(\d+)\s*[×x]\s*(\d+)/);
      var am = text.match(/面积变为原图\s*([\d.]+)%/);
      var size = sm ? sm[1] + " × " + sm[2] : "—";
      var area = am ? am[1] + "%" : "—";
      var pct = am ? Number(am[1]) : 0;
      var bw = Math.max(0, Math.min(100, Math.round(pct)));
      return '<div class="ws-pct" role="group" aria-label="新尺寸 ' + esc(size) + "，面积变为原图 " + esc(area) + '">' +
        '<div class="ws-pct-hero"><small>新尺寸</small><b>' + esc(size) + '</b><span>面积变为原图 ' + esc(area) + '</span></div>' +
        '<div class="ws-pct-bar" role="img" aria-label="面积 ' + esc(area) + '"><div class="ws-pct-track"><i style="width:' + bw + '%"></i></div><span>' + esc(area) + '</span></div>' +
        '</div>';
    }
    function renderMmPx(raw) {
      var text = String(raw);
      var m = text.match(/(\d+(?:\.\d+)?)mm\s*@\s*(\d+)dpi\s*=\s*(\d+)\s*px/);
      var mm = m ? m[1] : "—", dpi = m ? m[2] : "—", px = m ? m[3] : "—";
      var sub = m ? mm + " mm @ " + dpi + " dpi" : "—";
      var formula = m ? mm + " ÷ 25.4 × " + dpi + " = " + px + " px" : "—";
      return '<div class="ws-mmp" role="group" aria-label="' + esc(mm + " mm @ " + dpi + " dpi = " + px + " px") + '">' +
        '<div class="ws-mmp-hero"><small>像素</small><b>' + esc(px + " px") + '</b><span>' + esc(sub) + '</span></div>' +
        '<div class="ws-mmp-formula">' + esc(formula) + '</div>' +
        '</div>';
    }
    function renderPrintSheet(raw) {
      var text = String(raw);
      var pm = text.match(/像素\s*(\d+)\s*[×x]\s*(\d+)\s*@\s*(\d+)dpi/);
      var im = text.match(/打印\s*([\d.]+)\s*[×x]\s*([\d.]+)\s*英寸/);
      var cm = text.match(/打印\s*([\d.]+)\s*[×x]\s*([\d.]+)\s*cm/);
      var src = pm ? "像素 " + pm[1] + " × " + pm[2] + " @ " + pm[3] + "dpi" : "—";
      var dpi = pm ? pm[3] : "—";
      var inch = im ? im[1] + " × " + im[2] : "—";
      var size = cm ? cm[1] + " × " + cm[2] + " cm" : "—";
      return '<div class="ws-print" role="group" aria-label="打印 ' + esc(size) + "，" + esc(src) + "，英寸 " + esc(inch) + '">' +
        '<div class="ws-print-hero"><small>打印尺寸</small><b>' + esc(size) + '</b><span>' + esc(src) + '</span></div>' +
        '<div class="ws-print-facts"><span><small>英寸</small><b>' + esc(inch) + '</b></span><span><small>DPI</small><b>' + esc(dpi) + '</b></span></div>' +
        '</div>';
    }
    function renderBitsBudget(raw) {
      var text = String(raw);
      var sm = text.match(/(\d+)\s*[×x]\s*(\d+)\s*@\s*(\d+)bit/);
      var um = text.match(/未压缩\s*([\d.]+)\s*MB/);
      var am = text.match(/含 Alpha 通道（4 通道）/);
      var cm = text.match(/(\d+)\s*通道/);
      var jm = text.match(/JPEG 约\s*([\d.]+)\s*MB/);
      var src = sm ? sm[1] + " × " + sm[2] + " @" + sm[3] + "bit" : "—";
      var unc = um ? um[1] + " MB" : "—";
      var chs = am ? "含 Alpha 通道（4 通道）" : (cm ? cm[1] + " 通道" : "—");
      var jpg = jm ? "约 " + jm[1] + " MB" : "—";
      return '<div class="ws-bits" role="group" aria-label="未压缩 ' + esc(unc) + "，" + esc(src) + "，" + esc(chs) + "，JPEG " + esc(jpg) + '">' +
        '<div class="ws-bits-hero"><small>未压缩</small><b>' + esc(unc) + '</b><span>' + esc(src) + '</span></div>' +
        '<div class="ws-bits-facts"><span><small>通道</small><b>' + esc(chs) + '</b></span><span><small>JPEG 估算</small><b>' + esc(jpg) + '</b></span></div>' +
        '</div>';
    }
    function renderDensityLadder(raw) {
      var text = String(raw);
      var g = function (tag) {
        var m = text.match(new RegExp("@" + tag + "\\s*(\\d+)\\s*[×x]\\s*(\\d+)"));
        return m ? m[1] + " × " + m[2] : "—";
      };
      var one = g("1x"), two = g("2x"), three = g("3x");
      return '<div class="ws-dpi" role="group" aria-label="1x ' + esc(one) + "，2x " + esc(two) + "，3x " + esc(three) + '">' +
        '<div class="ws-dpi-hero"><small>基准 @1x</small><b>' + esc(one) + '</b><span>按 1x/2x/3x 导出</span></div>' +
        '<div class="ws-dpi-rows">' +
        '<div class="ws-dpi-row"><i>1x</i><b>' + esc(one) + '</b></div>' +
        '<div class="ws-dpi-row"><i>2x</i><b>' + esc(two) + '</b></div>' +
        '<div class="ws-dpi-row"><i>3x</i><b>' + esc(three) + '</b></div>' +
        '</div></div>';
    }
    function renderFmtVerdict(raw) {
      var text = String(raw).trim();
      var at = text.indexOf("｜");
      var fmt = at >= 0 ? text.slice(0, at).trim() : text;
      var note = at >= 0 ? text.slice(at + 1).trim() : "";
      return '<div class="ws-fmt" role="group" aria-label="推荐 ' + esc(fmt) + (note ? "，" + esc(note) : "") + '">' +
        '<div class="ws-fmt-hero"><small>推荐格式</small><b>' + esc(fmt) + '</b><span>按用途场景推荐</span></div>' +
        (note ? '<div class="ws-fmt-note">' + esc(note) + '</div>' : '') +
        '</div>';
    }
    function renderCropRatio(raw) {
      var text = String(raw);
      var om = text.match(/原图\s*(\d+)\s*[×x]\s*(\d+)/);
      var rm = text.match(/目标\s*(\d+:\d+)/);
      var cm = text.match(/裁后\s*(\d+)\s*[×x]\s*(\d+)/);
      var dm = text.match(/裁掉\s*(\d+)px 宽\s*\/\s*(\d+)px 高/);
      var orig = om ? om[1] + " × " + om[2] : "—";
      var ratio = rm ? rm[1] : "—";
      var crop = cm ? cm[1] + " × " + cm[2] : "—";
      var cut = dm ? dm[1] + "px 宽 / " + dm[2] + "px 高" : "—";
      return '<div class="ws-cropr" role="group" aria-label="裁后 ' + esc(crop) + "，目标比例 " + esc(ratio) + "，裁掉 " + esc(cut) + "，原图 " + esc(orig) + '">' +
        '<div class="ws-cropr-hero"><small>裁后</small><b>' + esc(crop) + '</b><span>原图 ' + esc(orig) + '</span></div>' +
        '<div class="ws-cropr-rows">' +
        '<div class="ws-cropr-row"><span>目标比例</span><b>' + esc(ratio) + '</b></div>' +
        '<div class="ws-cropr-row"><span>裁后尺寸</span><b>' + esc(crop) + '</b></div>' +
        '<div class="ws-cropr-row"><span>裁掉</span><b>' + esc(cut) + '</b></div>' +
        '</div></div>';
    }
    function renderCropCenter(raw) {
      var text = String(raw);
      var om = text.match(/原图\s*(\d+)\s*[×x]\s*(\d+)/);
      var cm = text.match(/裁剪框\s*(\d+)\s*[×x]\s*(\d+)/);
      var xm = text.match(/坐标\s*x=(-?\d+)\s*y=(-?\d+)/);
      var dm = text.match(/裁掉像素\s*([\d,]+)/);
      var ow = om ? Number(om[1]) : 0, oh = om ? Number(om[2]) : 0;
      var cw = cm ? Number(cm[1]) : 0, ch = cm ? Number(cm[2]) : 0;
      var pos = xm ? xm[1] + ", " + xm[2] : "—";
      var cut = dm ? dm[1] : "—";
      var wp = ow > 0 ? Math.max(1, Math.min(100, Math.round(cw / ow * 100))) : 100;
      var hp = oh > 0 ? Math.max(1, Math.min(100, Math.round(ch / oh * 100))) : 100;
      var boardW = oh > 0 ? Math.max(60, Math.min(560, Math.round(180 * ow / oh))) : 180;
      var crop = cw + " × " + ch, orig = ow + " × " + oh;
      return '<div class="ws-crop" role="group" aria-label="裁剪框 ' + esc(crop) + "，坐标 " + esc(pos) + "，裁掉像素 " + esc(cut) + "，原图 " + esc(orig) + '">' +
        '<div class="ws-crop-hero"><small>裁剪框</small><b>' + esc(crop) + '</b><span>原图 ' + esc(orig) + ' · 坐标 x=' + esc(xm ? xm[1] : "—") + ' y=' + esc(xm ? xm[2] : "—") + '</span></div>' +
        '<div class="ws-crop-frame" style="width:' + boardW + 'px" role="img" aria-label="裁剪框：原图 ' + esc(orig) + "，裁剪 " + esc(crop) + '">' +
        '<div class="ws-crop-box" style="width:' + wp + '%;height:' + hp + '%"><span>' + esc(crop) + '</span></div></div>' +
        '<div class="ws-crop-facts"><span><small>坐标</small><b>' + esc(pos) + '</b></span><span><small>裁掉像素</small><b>' + esc(cut) + '</b></span></div>' +
        '</div>';
    }
    function renderBleedFrame(raw) {
      var text = String(raw);
      var om = text.match(/含出血\s*(\d+)\s*[×x]\s*(\d+)\s*mm/);
      var bm = text.match(/四边各加\s*(\d+)\s*mm/);
      var fm = text.match(/成品尺寸\s*(\d+)\s*[×x]\s*(\d+)\s*mm/);
      var ow = om ? Number(om[1]) : 0, oh = om ? Number(om[2]) : 0;
      var fw = fm ? Number(fm[1]) : 0, fh = fm ? Number(fm[2]) : 0;
      var bw = bm ? bm[1] + " mm" : "—";
      var outer = ow + " × " + oh + " mm", inner = fw + " × " + fh + " mm";
      var wp = ow > 0 ? Math.max(1, Math.min(100, Math.round(fw / ow * 100))) : 100;
      var hp = oh > 0 ? Math.max(1, Math.min(100, Math.round(fh / oh * 100))) : 100;
      var boardW = oh > 0 ? Math.max(60, Math.min(560, Math.round(180 * ow / oh))) : 180;
      return '<div class="ws-bleed" role="group" aria-label="含出血 ' + esc(outer) + "，成品 " + esc(inner) + "，四边各加 " + esc(bw) + '">' +
        '<div class="ws-bleed-hero"><small>含出血</small><b>' + esc(outer) + '</b><span>成品 ' + esc(inner) + '</span></div>' +
        '<div class="ws-bleed-frame" style="width:' + boardW + 'px" role="img" aria-label="出血框 ' + esc(outer) + "，成品区 " + esc(inner) + '">' +
        '<div class="ws-bleed-inner" style="width:' + wp + '%;height:' + hp + '%"><span>' + esc(fw + " × " + fh) + '</span></div></div>' +
        '<div class="ws-bleed-facts"><span><small>四边各加</small><b>' + esc(bw) + '</b></span><span><small>成品尺寸</small><b>' + esc(inner) + '</b></span></div>' +
        '</div>';
    }
    function renderB64Pair(raw) {
      var text = String(raw);
      var om = text.match(/原始\s*([\d,]+)\s*B（([\d.]+)\s*KB）/);
      var cm = text.match(/Base64 字符\s*([\d,]+)/);
      var vm = text.match(/Base64 体积\s*([\d.]+)\s*KB/);
      var em = text.match(/膨胀\s*([\d.]+)%/);
      var zm = text.match(/原始\s*([\d,]+)\s*B｜Base64\s*([\d,]+)\s*字符｜膨胀\s*([\d.]+)%/);
      var orig, chars, vol, exp;
      if (om && cm && vm && em) {
        orig = om[1] + " B（" + om[2] + " KB）"; chars = cm[1]; vol = vm[1] + " KB"; exp = em[1] + "%";
      } else if (zm) {
        orig = zm[1] + " B"; chars = zm[2]; vol = "0 KB"; exp = zm[3] + "%";
      } else {
        orig = "—"; chars = "—"; vol = "—"; exp = "—";
      }
      var pct = exp === "—" ? 0 : Number(exp.replace("%", ""));
      var bw = Math.max(0, Math.min(100, Math.round(pct)));
      return '<div class="ws-b64" role="group" aria-label="原始 ' + esc(orig) + "，Base64 字符 " + esc(chars) + "，Base64 体积 " + esc(vol) + "，膨胀 " + esc(exp) + '">' +
        '<div class="ws-b64-hero"><small>Base64 字符</small><b>' + esc(chars) + '</b><span>原始 ' + esc(orig) + '</span></div>' +
        '<div class="ws-b64-facts"><span><small>Base64 体积</small><b>' + esc(vol) + '</b></span><span><small>膨胀</small><b>' + esc(exp) + '</b></span></div>' +
        '<div class="ws-b64-bar" role="img" aria-label="膨胀 ' + esc(exp) + '"><div class="ws-b64-track"><i style="width:' + bw + '%"></i></div><span>膨胀 ' + esc(exp) + '</span></div>' +
        '</div>';
    }
    function renderResizeScale(raw) {
      var text = String(raw);
      var om = text.match(/原图\s*(\d+)\s*[×x]\s*(\d+)/);
      var tm = text.match(/目标\s*(\d+)\s*[×x]\s*(\d+)/);
      var sm = text.match(/缩放\s*([\d.]+)%/);
      var pm = text.match(/目标像素\s*([\d.]+)\s*MP/);
      var tw = tm ? Number(tm[1]) : 0, th = tm ? Number(tm[2]) : 0;
      var pct = sm ? Number(sm[1]) : 0;
      var ow = om ? Number(om[1]) : 0, oh = om ? Number(om[2]) : 0;
      var bw = Math.max(1, Math.min(100, Math.round(pct)));
      var target = tw + " × " + th, orig = ow + " × " + oh;
      var scale = sm ? sm[1] + "%" : "—", mp = pm ? pm[1] + " MP" : "—";
      return '<div class="ws-resize" role="group" aria-label="目标 ' + esc(target) + "，缩放 " + esc(scale) + "，目标像素 " + esc(mp) + "，原图 " + esc(orig) + '">' +
        '<div class="ws-resize-hero"><small>目标尺寸</small><b>' + esc(target) + '</b><span>原图 ' + esc(orig) + '</span></div>' +
        '<div class="ws-resize-meter" role="img" aria-label="缩放 ' + esc(scale) + '"><div class="ws-resize-track"><i style="width:' + bw + '%"></i></div><span>缩放 ' + esc(scale) + '</span></div>' +
        '<div class="ws-resize-facts"><span><small>缩放</small><b>' + esc(scale) + '</b></span><span><small>目标像素</small><b>' + esc(mp) + '</b></span></div>' +
        '</div>';
    }
    function renderRatioMeter(raw) {
      var text = String(raw);
      var om = text.match(/原始\s*(\d+)\s*:\s*(\d+)/);
      var sm = text.match(/最简比\s*(\S+)/);
      var rm = text.match(/宽高比\s*([\d.]+)/);
      var nm = text.match(/近似\s*(\S+)/);
      var w = om ? Number(om[1]) : 0, h = om ? Number(om[2]) : 0;
      var max = Math.max(w, h);
      var wp = max > 0 ? Math.max(1, Math.round(w / max * 100)) : 100;
      var hp = max > 0 ? Math.max(1, Math.round(h / max * 100)) : 100;
      var simple = sm ? sm[1] : "—", ratio = rm ? rm[1] : "—", near = nm ? nm[1] : "—";
      var orig = w + ":" + h;
      return '<div class="ws-ratio2" role="group" aria-label="最简比 ' + esc(simple) + "，宽高比 " + esc(ratio) + "，近似 " + esc(near) + "，宽度 " + esc(w) + "，高度 " + esc(h) + '">' +
        '<div class="ws-ratio2-hero"><small>最简比</small><b>' + esc(simple) + '</b><span>原始 ' + esc(orig) + '</span></div>' +
        '<div class="ws-ratio2-bars" role="img" aria-label="宽度 ' + esc(w) + "，高度 " + esc(h) + '">' +
        '<div class="ws-ratio2-row"><span>宽</span><div class="ws-ratio2-track"><i class="is-w" style="width:' + wp + '%"></i></div><b>' + esc(w) + '</b></div>' +
        '<div class="ws-ratio2-row"><span>高</span><div class="ws-ratio2-track"><i class="is-h" style="width:' + hp + '%"></i></div><b>' + esc(h) + '</b></div>' +
        '</div>' +
        '<div class="ws-ratio2-facts"><span><small>宽高比</small><b>' + esc(ratio) + '</b></span><span><small>近似</small><b>' + esc(near) + '</b></span></div>' +
        '</div>';
    }
    function renderPixelMetrics(raw) {
      var text = String(raw);
      var sm = text.match(/尺寸\s*(\d+)\s*[×x]\s*(\d+)/);
      var tm = text.match(/总像素\s*([\d,]+)/);
      var mm = text.match(/约\s*([\d.]+)\s*百万像素/);
      var rm = text.match(/最简比例\s*(\S+)/);
      var pm = text.match(/@300dpi\s*打印\s*([\d.]+)\s*[×x]\s*([\d.]+)\s*cm/);
      var size = sm ? sm[1] + " × " + sm[2] : "—";
      var total = tm ? tm[1] : "—";
      var mp = mm ? "约 " + mm[1] + " MP" : "—";
      var ratio = rm ? rm[1] : "—";
      var print = pm ? pm[1] + " × " + pm[2] + " cm" : "—";
      return '<div class="ws-pixel" role="group" aria-label="总像素 ' + esc(total) + "，尺寸 " + esc(size) + "，" + esc(mp) + "，比例 " + esc(ratio) + "，300dpi 打印 " + esc(print) + '">' +
        '<div class="ws-pixel-hero"><small>总像素</small><b>' + esc(total) + '</b><span>尺寸 ' + esc(size) + '</span></div>' +
        '<div class="ws-pixel-grid">' +
        '<div class="ws-pixel-tile"><small>百万像素</small><b>' + esc(mp) + '</b></div>' +
        '<div class="ws-pixel-tile"><small>最简比例</small><b>' + esc(ratio) + '</b></div>' +
        '<div class="ws-pixel-tile is-wide"><small>@300dpi 打印</small><b>' + esc(print) + '</b></div>' +
        '</div></div>';
    }
    function renderFitCanvas(raw) {
      var text = String(raw);
      var km = text.match(/缩放比\s*([\d.]+)/);
      var fm = text.match(/适配尺寸\s*(\d+)\s*[×x]\s*(\d+)/);
      var pm = text.match(/留边\s*左右\s*(-?\d+)\s*[｜|]\s*上下\s*(-?\d+)/);
      var fw = fm ? Number(fm[1]) : 0, fh = fm ? Number(fm[2]) : 0;
      var lr = pm ? Number(pm[1]) : 0, tb = pm ? Number(pm[2]) : 0;
      var cw = fw + lr * 2, ch = fh + tb * 2;
      var wp = cw > 0 ? Math.max(1, Math.min(100, Math.round(fw / cw * 100))) : 100;
      var hp = ch > 0 ? Math.max(1, Math.min(100, Math.round(fh / ch * 100))) : 100;
      var bw = ch > 0 ? Math.max(60, Math.min(560, Math.round(180 * cw / ch))) : 180;
      var box = fw + " × " + fh;
      return '<div class="ws-fit">' +
        '<div class="ws-fit-board" style="width:' + bw + 'px" role="img" aria-label="画布适配示意：' + esc(box + "，留边左右 " + lr + "，上下 " + tb) + '">' +
        '<div class="ws-fit-box" style="width:' + wp + '%;height:' + hp + '%"><span>' + esc(box) + '</span></div></div>' +
        '<div class="ws-facts">' +
        '<p class="ws-ratio">缩放比 ' + esc(km ? km[1] : "—") + '</p>' +
        '<p class="ws-line">适配尺寸 ' + esc(box) + '</p>' +
        '<p class="ws-line">留边 左右 ' + esc(lr) + '｜上下 ' + esc(tb) + '</p>' +
        '</div></div>';
    }
    function renderCompare(raw) {
      var text = String(raw);
      var colors = swatchesFrom(text);
      var lines = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      var pair = text.match(/文字\s*(#[0-9a-fA-F]{3,8})[^\n]*背景\s*(#[0-9a-fA-F]{3,8})/);
      var fg = pair ? pair[1] : (colors[0] || "");
      var bg = pair ? pair[2] : (colors[1] || "");
      var facts = lines.filter(function (l) { return !/#[0-9a-fA-F]{3,8}/.test(l); });
      var html = '<div class="ws-compare">';
      if (fg && bg) {
        html += '<div class="ws-sample" style="background:' + esc(bg) + ';color:' + esc(fg) +
          '" aria-label="文字 ' + esc(fg) + ' 在背景 ' + esc(bg) + ' 上的示例"><span>示例文字 Aa 123</span></div>' +
          '<div class="ws-tiles">' +
          '<figure class="ws-tile"><span class="ws-chip" style="background:' + esc(fg) + '"></span><figcaption>文字 ' + esc(fg) + '</figcaption></figure>' +
          '<figure class="ws-tile"><span class="ws-chip" style="background:' + esc(bg) + '"></span><figcaption>背景 ' + esc(bg) + '</figcaption></figure>' +
          '</div>';
      }
      if (facts.length) {
        html += '<div class="ws-facts"><p class="ws-ratio">' + esc(facts[0]) + '</p>';
        if (facts[1]) {
          html += '<div class="ws-verdict">' + facts[1].split(/[·|｜]/).map(function (t) {
            t = t.trim();
            if (!t) return "";
            var fail = /未通过/.test(t);
            return '<span class="ws-tag ' + (fail ? "is-fail" : "is-pass") + '">' + esc(t) + '</span>';
          }).join("") + '</div>';
        }
        html += '</div>';
      }
      var meter = ws.meter;
      if (meter && meter.pattern) {
        var mm = text.match(new RegExp(meter.pattern));
        if (mm) {
          var val = Number(mm[1]);
          var max = Number(meter.max) || 21;
          var pct = Math.max(0, Math.min(100, (val / max) * 100));
          html += '<div class="cf-meter-box is-on"><div class="cf-meter" role="meter" aria-valuenow="' + val +
            '" aria-valuemin="0" aria-valuemax="' + max + '" aria-label="' + esc(meter.label || "比例") +
            '"><span class="cf-meter-fill" style="width:' + pct.toFixed(1) + '%"></span></div><span class="cf-meter-label">' +
            esc((meter.label || "") + " " + val.toFixed(2) + " / " + max) + '</span></div>';
        }
      }
      html += '</div>';
      return html;
    }
    function clearRawOutError() {
      var rawOut = $("out");
      if (!rawOut) return;
      rawOut.classList.remove("is-error");
      rawOut.removeAttribute("role");
    }
    function setEmpty() {
      latestSubmit = ++submitSeq;
      if (run) run.disabled = false;
      clearFieldError();
      clearRawOutError();
      card.className = "result-card is-empty";
      card.dataset.raw = "";
      delete card.dataset.hasResult;
      card.innerHTML = '<p class="result-empty">' + esc(cfg.empty || "输入参数后点击运行") + "</p>";
      if (state) state.textContent = "等待输入";
      var out = $("out"); if (out) out.textContent = "";
    }
    function setLoading() {
      card.className = "result-card is-loading";
      card.dataset.raw = "";
      delete card.dataset.hasResult;
      card.innerHTML = '<p class="result-empty">计算中…</p>';
      if (state) state.textContent = "计算中";
    }
    function setError(text, field) {
      clearRawOutError();
      card.className = "result-card is-error";
      card.dataset.raw = String(text == null ? "" : text);
      delete card.dataset.hasResult;
      card.innerHTML = '<p class="result-error" id="formError" tabindex="-1">' + esc(text) + "</p>" + (cfg.key === "types" ? '<button type="button" class="ghost ws-xntypes-export" data-typestats-export disabled aria-disabled="true">复制六类 TSV</button>' : "") + (cfg.key === "pathvals" ? '<button type="button" class="ghost ws-xnpaths-export" data-pathvals-export disabled aria-disabled="true">复制筛选 TSV</button>' : "") + (cfg.key === "renamekey" ? '<div class="ws-xnrename-error-actions"><button type="button" class="ghost" data-xnrename-json-copy disabled aria-disabled="true">复制 JSON</button><button type="button" class="ghost ws-xnpaths-export" data-xnrename-export disabled aria-disabled="true">复制筛选 TSV</button></div>' : "") + (cfg.key === "sortkeys" ? '<div class="ws-xnrename-error-actions"><button type="button" class="ghost" data-xnsort-json-copy disabled aria-disabled="true">复制 JSON</button><button type="button" class="ghost ws-xnpaths-export" data-xnsort-export disabled aria-disabled="true">复制顺序 TSV</button></div>' : "") + (cfg.key === "uniq" ? '<div class="ws-xnrename-error-actions"><button type="button" class="ghost" data-xnuniq-json-copy disabled aria-disabled="true">复制 JSON</button><button type="button" class="ghost" data-xnuniq-kept-copy disabled aria-disabled="true">复制保留 JSON</button><button type="button" class="ghost ws-xnpaths-export" data-xnuniq-export disabled aria-disabled="true">复制筛选 TSV</button></div>' : "") + (cfg.key === "jsonl" ? '<div class="ws-xnrename-error-actions"><button type="button" class="ghost" data-xnjsonl-payload-copy disabled aria-disabled="true">复制内容</button><button type="button" class="ghost ws-xnpaths-export" data-xnjsonl-export disabled aria-disabled="true">复制筛选 TSV</button></div>' : "") + (cfg.key === "jsonptr" ? '<div class="ws-xnrename-error-actions"><button type="button" class="ghost" data-xnjsonptr-payload-copy disabled aria-disabled="true">复制内容</button><button type="button" class="ghost ws-xnpaths-export" data-xnjsonptr-export disabled aria-disabled="true">复制筛选 TSV</button></div>' : "") + (cfg.key === "pickkeys" ? '<div class="ws-xnrename-error-actions"><button type="button" class="ghost" data-xnpickkeys-compact-copy disabled aria-disabled="true">复制紧凑 JSON</button><button type="button" class="ghost ws-xnpaths-export" data-xnpickkeys-export disabled aria-disabled="true">复制筛选 TSV</button></div>' : "") + (cfg.key === "dropkeys" ? '<div class="ws-xnrename-error-actions"><button type="button" class="ghost" data-xndropkeys-compact-copy disabled aria-disabled="true">复制紧凑 JSON</button><button type="button" class="ghost ws-xnpaths-export" data-xndropkeys-export disabled aria-disabled="true">复制筛选 TSV</button></div>' : "") + (cfg.key === "jsonbase64" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnbase64-export disabled aria-disabled="true">复制步骤 TSV</button>' : "") + (cfg.key === "groupby" ? '<button type="button" class="ghost ws-xnpaths-export" data-xngroupby-export disabled aria-disabled="true">复制分组 TSV</button>' : "") + (cfg.key === "aggregate" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnaggregate-export disabled aria-disabled="true">复制分组 TSV</button>' : "") + (cfg.key === "jsonpatch" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnjsonpatch-export disabled aria-disabled="true">复制操作 TSV</button>' : "") + (cfg.key === "jsonc" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnjsonc-export disabled aria-disabled="true">复制移除 TSV</button>' : "") + (cfg.key === "json2ts" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnjson2ts-export disabled aria-disabled="true">复制接口 TSV</button>' : "") + (cfg.key === "jsonnum" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnjsonnum-export disabled aria-disabled="true">复制风险 TSV</button>' : "") + (cfg.key === "fmt" && cfg.shape === "fmt-canonical-ledger" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnfmt-export disabled aria-disabled="true">复制键序 TSV</button>' : "") + (cfg.key === "fmt" && cfg.shape === "yaml-fmt-ledger" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnyfmt-export disabled aria-disabled="true">复制行 TSV</button>' : "") + (cfg.key === "y2j" ? '<button type="button" class="ghost ws-xnpaths-export" data-xny2j-export disabled aria-disabled="true">复制类型 TSV</button>' : "") + (cfg.key === "j2y" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnj2y-export disabled aria-disabled="true">复制结构 TSV</button>' : "") + (cfg.key === "keycase" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnkc-export disabled aria-disabled="true">复制改名 TSV</button>' : "") + (cfg.key === "fromenv" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnenv-export disabled aria-disabled="true">复制变量 TSV</button>' : "") + (cfg.key === "toenv" ? '<button type="button" class="ghost ws-xnpaths-export" data-xntenv-export disabled aria-disabled="true">复制变量 TSV</button>' : "") + (cfg.key === "props" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnprops-export disabled aria-disabled="true">复制键值 TSV</button>' : "") + (cfg.key === "toml" ? '<button type="button" class="ghost ws-xnpaths-export" data-xntoml-export disabled aria-disabled="true">复制键值 TSV</button>' : "") + (cfg.key === "json2table" ? '<button type="button" class="ghost ws-xnpaths-export" data-xnt2t-export disabled aria-disabled="true">复制列 TSV</button>' : "") + (cfg.key === "tomd" ? '<button type="button" class="ghost ws-xnpaths-export" data-xntomd-export disabled aria-disabled="true">复制项 TSV</button>' : "") + ((cfg.key === "flat" && cfg.shape === "json-flat-key-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnflat-export disabled aria-disabled="true">复制项 TSV</button>' : "") + ((cfg.key === "unflat" && cfg.shape === "unflat-json-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnyunflat-export disabled aria-disabled="true">复制映射 TSV</button>' : "") + ((cfg.key === "ycheck" && cfg.shape === "yaml-ycheck-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnycheck-export disabled aria-disabled="true">复制项 TSV</button>' : "") + ((cfg.key === "ptr" && cfg.shape === "yaml-ptr-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnyptr-export disabled aria-disabled="true">复制路径 TSV</button>' : "") + ((cfg.key === "docs" && cfg.shape === "yaml-docs-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnydocs-export disabled aria-disabled="true">复制文档 TSV</button>' : "") + ((cfg.key === "schema" && cfg.shape === "yaml-schema-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnyschema-export disabled aria-disabled="true">复制问题 TSV</button>' : "") + ((cfg.key === "stats" && cfg.shape === "yaml-stats-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnystats-export disabled aria-disabled="true">复制指标 TSV</button>' : "") + ((cfg.key === "merge" && cfg.shape === "yaml-merge-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnmerge-export disabled aria-disabled="true">复制路径 TSV</button>' : "") + ((cfg.key === "diff" && cfg.shape === "yaml-diff-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnydiff-export disabled aria-disabled="true">复制变更 TSV</button>' : "") + ((cfg.key === "query" && cfg.shape === "yaml-query-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnquery-export disabled aria-disabled="true">复制参数 TSV</button>' : "") + ((cfg.key === "toini" && cfg.shape === "yaml-toini-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xntoini-export disabled aria-disabled="true">复制配置 TSV</button>' : "") + ((cfg.key === "fromini" && cfg.shape === "yaml-fromini-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnfromini-export disabled aria-disabled="true">复制配置 TSV</button>' : "") + ((cfg.key === "frontmatter" && cfg.shape === "yaml-frontmatter-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnfrontmatter-export disabled aria-disabled="true">复制字段 TSV</button>' : "") + ((cfg.key === "json5" && cfg.shape === "yaml-json5-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnjson5-export disabled aria-disabled="true">复制字段 TSV</button>' : "") + ((cfg.key === "ydocs2json" && cfg.shape === "yaml-ydocs2json-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnydocs2json-export disabled aria-disabled="true">复制文档 TSV</button>' : "") + ((cfg.key === "keysort" && cfg.shape === "yaml-keysort-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnkeysort-export disabled aria-disabled="true">复制键序 TSV</button>' : "") + ((cfg.key === "mergepatch" && cfg.shape === "yaml-mergepatch-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnmergepatch-export disabled aria-disabled="true">复制变更 TSV</button>' : "") + ((cfg.key === "multipath" && cfg.shape === "yaml-multipath-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnmultipath-export disabled aria-disabled="true">复制取值 TSV</button>' : "") + ((cfg.key === "patchapply" && cfg.shape === "yaml-patchapply-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnpatchapply-export disabled aria-disabled="true">复制操作 TSV</button>' : "") + ((cfg.key === "ptrset" && cfg.shape === "yaml-ptrset-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnptrset-export disabled aria-disabled="true">复制修改 TSV</button>' : "") + ((cfg.key === "schema2md" && cfg.shape === "yaml-schema2md-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnschema2md-export disabled aria-disabled="true">复制字段表 TSV</button>' : "") + ((cfg.key === "schema2ts" && cfg.shape === "yaml-schema2ts-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnschema2ts-export disabled aria-disabled="true">复制声明 TSV</button>' : "") + ((cfg.key === "sizemap" && cfg.shape === "yaml-sizemap-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnsizemap-export disabled aria-disabled="true">复制体积 TSV</button>' : "") + ((cfg.key === "b64e" && cfg.shape === "codec-b64e-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnb64e-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "urle" && cfg.shape === "codec-urle-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnurle-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "urld" && cfg.shape === "codec-urld-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnurld-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "hexe" && cfg.shape === "codec-hexe-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnhexe-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "hexd" && cfg.shape === "codec-hexd-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnhexd-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "bine" && cfg.shape === "codec-bine-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnbine-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "bind" && cfg.shape === "codec-bind-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnbind-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "rot13" && cfg.shape === "codec-rot13-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnrot13-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "caesar" && cfg.shape === "codec-caesar-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xncaesar-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "morse" && cfg.shape === "codec-morse-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnmorse-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "roman" && cfg.shape === "codec-roman-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnroman-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "base32e" && cfg.shape === "codec-base32e-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnb32e-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "base32d" && cfg.shape === "codec-base32d-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnb32d-export disabled aria-disabled="true">复制片段 TSV</button>' : "") + ((cfg.key === "base58e" && cfg.shape === "codec-base58e-ledger") ? '<button type="button" class="ghost ws-xnpaths-export" data-xnb58e-export disabled aria-disabled="true">复制片段 TSV</button>' : "");
      setFieldError(field);
      if (cfg.key === "renamekey" || cfg.key === "sortkeys" || cfg.key === "uniq" || cfg.key === "jsonl" || cfg.key === "jsonptr" || cfg.key === "pickkeys" || cfg.key === "dropkeys" || cfg.key === "jsonbase64" || cfg.key === "groupby" || cfg.key === "aggregate" || cfg.key === "jsonpatch" || cfg.key === "jsonc" || cfg.key === "json2ts" || cfg.key === "jsonnum" || (cfg.key === "fmt" && (cfg.shape === "fmt-canonical-ledger" || cfg.shape === "yaml-fmt-ledger")) || cfg.key === "y2j" || cfg.key === "j2y" || cfg.key === "keycase" || cfg.key === "fromenv" || cfg.key === "toenv" || cfg.key === "props" || cfg.key === "toml" || cfg.key === "json2table" || cfg.key === "tomd" || (cfg.key === "flat" && cfg.shape === "json-flat-key-ledger") || (cfg.key === "unflat" && cfg.shape === "unflat-json-ledger") || (cfg.key === "ycheck" && cfg.shape === "yaml-ycheck-ledger") || (cfg.key === "ptr" && cfg.shape === "yaml-ptr-ledger") || (cfg.key === "docs" && cfg.shape === "yaml-docs-ledger") || (cfg.key === "schema" && cfg.shape === "yaml-schema-ledger") || (cfg.key === "stats" && cfg.shape === "yaml-stats-ledger") || (cfg.key === "merge" && cfg.shape === "yaml-merge-ledger") || (cfg.key === "diff" && cfg.shape === "yaml-diff-ledger") || (cfg.key === "query" && cfg.shape === "yaml-query-ledger") || (cfg.key === "toini" && cfg.shape === "yaml-toini-ledger") || (cfg.key === "fromini" && cfg.shape === "yaml-fromini-ledger") || (cfg.key === "frontmatter" && cfg.shape === "yaml-frontmatter-ledger") || (cfg.key === "json5" && cfg.shape === "yaml-json5-ledger") || (cfg.key === "ydocs2json" && cfg.shape === "yaml-ydocs2json-ledger") || (cfg.key === "keysort" && cfg.shape === "yaml-keysort-ledger") || (cfg.key === "mergepatch" && cfg.shape === "yaml-mergepatch-ledger") || (cfg.key === "multipath" && cfg.shape === "yaml-multipath-ledger") || (cfg.key === "patchapply" && cfg.shape === "yaml-patchapply-ledger") || (cfg.key === "ptrset" && cfg.shape === "yaml-ptrset-ledger") || (cfg.key === "schema2md" && cfg.shape === "yaml-schema2md-ledger") || (cfg.key === "schema2ts" && cfg.shape === "yaml-schema2ts-ledger") || (cfg.key === "sizemap" && cfg.shape === "yaml-sizemap-ledger") || (cfg.key === "b64e" && cfg.shape === "codec-b64e-ledger") || (cfg.key === "urle" && cfg.shape === "codec-urle-ledger") || (cfg.key === "urld" && cfg.shape === "codec-urld-ledger") || (cfg.key === "hexe" && cfg.shape === "codec-hexe-ledger") || (cfg.key === "hexd" && cfg.shape === "codec-hexd-ledger") || (cfg.key === "bine" && cfg.shape === "codec-bine-ledger") || (cfg.key === "bind" && cfg.shape === "codec-bind-ledger") || (cfg.key === "rot13" && cfg.shape === "codec-rot13-ledger") || (cfg.key === "caesar" && cfg.shape === "codec-caesar-ledger") || (cfg.key === "morse" && cfg.shape === "codec-morse-ledger") || (cfg.key === "roman" && cfg.shape === "codec-roman-ledger") || (cfg.key === "base32e" && cfg.shape === "codec-base32e-ledger") || (cfg.key === "base32d" && cfg.shape === "codec-base32d-ledger") || (cfg.key === "base58e" && cfg.shape === "codec-base58e-ledger")) { var errorNode = card.querySelector("#formError"); if (errorNode) errorNode.focus({ preventScroll: true }); }
      if (state) state.textContent = "需要调整";
      var out = $("out"); if (out) out.textContent = String(text || "");
    }
    function setResult(text, warning, meta) {
      clearRawOutError();
      if (text && typeof text === "object" && text.__xnError) { setError(String(text), text.__xnField); return; }
      clearFieldError();
      syncPresetSelection();
      var raw = String(text == null ? "" : text);
      var em = cfg.result && cfg.result.errorMatch;
      if (em && new RegExp(em).test(raw)) {
        var errorFields = cfg.result && cfg.result.errorFields, errorField = null;
        if (errorFields) {
          Object.keys(errorFields).some(function (prefix) {
            if (raw.indexOf(prefix) === 0) { errorField = errorFields[prefix]; return true; }
            return false;
          });
        }
        setError(raw, errorField); return;
      }
      var head, rest;
      var split = cfg.result && cfg.result.primarySplit;
      if (split) {
        var at = raw.indexOf(split);
        if (at > 0) { head = raw.slice(0, at).trim(); rest = raw.slice(at + split.length).trim(); }
        else { head = raw.trim(); rest = ""; }
      } else {
        var lines = raw.split(/\r?\n/);
        var spec = cfg.result && cfg.result.primaryIndex;
        var match = cfg.result && cfg.result.primaryMatch;
        var idx = spec === "last" ? lines.length - 1 : (spec || 0);
        if (match) {
          var re = new RegExp(match);
          var mi = lines.findIndex(function (l) { return re.test(l); });
          idx = mi >= 0 ? mi : 0;
        } else if (spec === "last") {
          for (var li = lines.length - 1; li >= 0; li--) { if (lines[li].trim()) { idx = li; break; } }
        }
        if (idx < 0 || idx >= lines.length) idx = 0;
        head = lines[idx] || "";
        rest = lines.filter(function (_, i) { return i !== idx; }).join("\n").trim();
      }
      card.className = "result-card is-success";
      var view = (cfg.result && cfg.result.view) || cfg.resultView || "";
      if (view) card.dataset.resultView = view;
      if (ws.layout === "fileurl-pair") {
        card.innerHTML = renderFileUrl(raw, warning, meta);
      } else if (ws.layout === "path-quote-rows") {
        card.innerHTML = renderPathQuote(raw, warning, meta);
      } else if (ws.layout === "path-level-bars") {
        card.innerHTML = renderPathLevels(raw, warning, meta);
      } else if (ws.layout === "utf8-byte-rows") {
        card.innerHTML = renderUtf8ByteRows(raw);
      } else if (view === "rv06" || view === "RV-06") {
        card.innerHTML = ws.layout === "rgb-triple" ? renderRgbTriple(raw) : renderBars(raw);
      } else if (view === "rv01" || view === "RV-01") {
        card.innerHTML = ws.layout === "invert-split" ? renderInvert(raw) : renderRuler(raw);
      } else if (view === "rv09" || view === "RV-09") {
        card.innerHTML = renderAlphaStage(raw);
      } else if (view === "rv10" || view === "RV-10") {
        card.innerHTML = ws.layout === "key-path-list" ? renderKeyPathList(raw) : renderDecision(raw);
      } else if (view === "rv05" || view === "RV-05") {
        card.innerHTML = ws.layout === "inline-strip" ? renderStrip(raw)
          : ws.layout === "merge-live" ? renderHero(raw)
          : ws.layout === "tone-band" ? renderBand(raw)
          : ws.layout === "mix-fuse" ? renderMix(raw)
          : ws.layout === "harmony-strip" ? renderHarmony(raw)
          : ws.layout === "gray-pair" ? renderGrayPair(raw)
          : ws.layout === "slider-hex" ? renderSliderHex(raw)
          : ws.layout === "short-pair" ? renderShortPair(raw)
          : ws.layout === "kelvin-hero" ? renderKelvin(raw)
          : ws.layout === "var-band" ? renderVarBand(raw)
          : ws.layout === "hsl-gauge" ? renderHslGauge(raw)
          : ws.layout === "lighten-pair" ? renderLightenPair(raw)
          : ws.layout === "darken-scale" ? renderDarkenScale(raw)
          : ws.layout === "bits-inline" ? renderBitsInline(raw)
          : ws.layout === "bitrev-mirror" ? renderBitrevMirror(raw)
          : ws.layout === "field-window" ? renderFieldWindow(raw)
          : ws.layout === "bit-flip-pair" ? renderBitFlipPair(raw)
          : ws.layout === "extract-chip" ? renderExtractChip(raw)
          : ws.layout === "diff-rows" ? renderDiffRows(raw)
          : ws.layout === "bcd-pair" ? renderBcdPair(raw)
          : ws.layout === "batch-table" ? renderBatchTable(raw)
          : ws.layout === "radix-cards" ? renderRadixCards(raw)
          : ws.layout === "conv-pipe" ? renderConvPipe(raw)
          : ws.layout === "cp-tiles" ? renderCpTiles(raw)
          : ws.layout === "crc-badge" ? renderCrcBadge(raw)
          : ws.layout === "datasize-grid" ? renderDatasizeGrid(raw)
          : ws.layout === "endian-bytes" ? renderEndianBytes(raw)
          : ws.layout === "expr-equation" ? renderExprEquation(raw)
          : ws.layout === "float-segments" ? renderFloatSegments(raw)
          : ws.layout === "f16-word" ? renderF16Word(raw)
          : ws.layout === "gray-bitpair" ? renderGrayBitpair(raw)
          : ws.layout === "hex-byte-track" ? renderHexByteTrack(raw)
          : ws.layout === "hexdump-grid" ? renderHexdumpGrid(raw)
          : ws.layout === "ipv6-octets" ? renderIpv6Octets(raw)
          : ws.layout === "leb128-chain" ? renderLeb128Chain(raw)
          : ws.layout === "mask-bitwall" ? renderMaskBitwall(raw)
          : ws.layout === "ops-bitlanes" ? renderOpsBitlanes(raw)
          : ws.layout === "parity-checkbits" ? renderParityCheckbits(raw)
          : ws.layout === "signext-fill" ? renderSignextFill(raw)
          : ws.layout === "twos-complement-wall" ? renderTwosWall(raw)
          : ws.layout === "xor-keycycle" ? renderXorKeycycle(raw)
          : ws.layout === "zigzag-map" ? renderZigzagMap(raw)
          : ws.layout === "clz-zerorange" ? renderClzZeroRange(raw)
          : ws.layout === "chmod-matrix" ? renderChmodMatrix(raw)
          : ws.layout === "bitset-chips" ? renderBitsetChips(raw)
          : ws.layout === "rotate-orbit" ? renderRotateOrbit(raw)
          : ws.layout === "popcount-positions" ? renderPopcountPositions(raw)
          : ws.layout === "hash-crc-seal" ? renderHashCrcSeal(raw)
          : ws.layout === "hash-batch-rows" ? renderHashBatchRows(raw)
          : ws.layout === "adler-split" ? renderAdlerSplit(raw)
          : ws.layout === "hash-all-ledger" ? renderHashAllLedger(raw)
          : ws.layout === "crc16-frame" ? renderCrc16Frame(raw)
          : ws.layout === "arc-register" ? renderArcRegister(raw)
          : ws.layout === "ccitt-params" ? renderCcittParams(raw)
          : ws.layout === "xmodem-init0" ? renderXmodemInit0(raw)
          : ws.layout === "djb2-badge" ? renderDjb2Badge(raw)
          : ws.layout === "sdbm-badge" ? renderSdbmBadge(raw)
          : ws.layout === "fnv-dual" ? renderFnvDual(raw)
          : ws.layout === "javahash-sign" ? renderJavahashSign(raw)
          : ws.layout === "murmur3-mix" ? renderMurmur3Mix(raw)
          : ws.layout === "xxhash32-block" ? renderXxhash32Block(raw)
          : ws.layout === "gitblob-seal" ? renderGitblobSeal(raw)
          : ws.layout === "md4-seal" ? renderMd4Seal(raw)
          : ws.layout === "md5-seal" ? renderMd5Seal(raw)
          : ws.layout === "sha1-seal" ? renderSha1Seal(raw)
          : ws.layout === "sha256-seal" ? renderSha256Seal(raw)
          : ws.layout === "sha512-seal" ? renderSha512Seal(raw)
          : ws.layout === "sha384-seal" ? renderSha384Seal(raw)
          : ws.layout === "sum8-fold" ? renderSum8Fold(raw)
          : ws.layout === "xor8-fold" ? renderXor8Fold(raw)
          : ws.layout === "format-strip" ? renderFormatStrip(raw)
          : ws.layout === "verify-verdict" ? renderVerifyVerdict(raw)
          : ws.layout === "hmac-sign" ? renderHmacSign(raw)
          : ws.layout === "hmac-md5-sign" ? renderHmacMd5Sign(raw)
          : ws.layout === "hmac-sha1-sign" ? renderHmacSha1Sign(raw)
          : ws.layout === "hmac-sha512-sign" ? renderHmacSha512Sign(raw)
          : ws.layout === "pbkdf2-derive" ? renderPbkdf2Derive(raw)
          : ws.layout === "uuid-name-card" ? renderUuidNameCard(raw)
          : ws.layout === "uuid-v5-card" ? renderUuidV5Card(raw)
          : ws.layout === "crc32-seal" ? renderCrc32Seal(raw)
          : ws.layout === "crc32c-seal" ? renderCrc32cSeal(raw)
          : ws.layout === "bac-gauge" ? renderBacGauge(raw)
          : ws.layout === "bmi-band" ? renderBmiBand(raw)
          : ws.layout === "bmi-scale" ? renderBmiScale(raw)
          : ws.layout === "bmr-burn-card" ? renderBmrCard(raw)
          : ws.layout === "bp-band" ? renderBpBand(raw)
          : ws.layout === "bpavg-summary" ? renderBpavgSummary(raw)
          : ws.layout === "burn-meter" ? renderBurnMeter(raw)
          : ws.layout === "bodyfat-gauge" ? renderBodyfatGauge(raw)
          : ws.layout === "glucose-dial" ? renderGlucoseDial(raw)
          : ws.layout === "hrr-zones" ? renderHrrZones(raw)
          : ws.layout === "hrzone-ladder" ? renderHrzoneLadder(raw)
          : ws.layout === "ideal-weight-band" ? renderIdealBand(raw)
          : ws.layout === "macro-stack" ? renderMacroStack(raw)
          : ws.layout === "orm-range" ? renderOrmRange(raw)
          : ws.layout === "pace-predict" ? renderPacePredict(raw)
          : ws.layout === "pregain-band" ? renderPregainBand(raw)
          : ws.layout === "protein-daily" ? renderProteinDaily(raw)
          : ws.layout === "sitting-break" ? renderSittingBreak(raw)
          : ws.layout === "tdee-triptych" ? renderTdeeTriptych(raw)
          : ws.layout === "sleep-need-rail" ? renderSleepNeedRail(raw)
          : ws.layout === "sleep-debt-bars" ? renderSleepDebtBars(raw)
          : ws.layout === "whtr-band" ? renderWhtrBand(raw)
          : ws.layout === "water-timeline" ? renderWaterTimeline(raw)
          : ws.layout === "water-cylinder" ? renderWaterCylinder(raw)
          : ws.layout === "steps-route" ? renderStepsRoute(raw)
          : ws.layout === "sodium-cap" ? renderSodiumCap(raw)
          : ws.layout === "fit-canvas" ? renderFitCanvas(raw)
          : ws.layout === "pixel-metrics" ? renderPixelMetrics(raw)
          : ws.layout === "ratio-meter" ? renderRatioMeter(raw)
          : ws.layout === "resize-scale" ? renderResizeScale(raw)
          : ws.layout === "b64-pair" ? renderB64Pair(raw)
          : ws.layout === "bleed-frame" ? renderBleedFrame(raw)
          : ws.layout === "crop-center" ? renderCropCenter(raw)
          : ws.layout === "crop-ratio" ? renderCropRatio(raw)
          : ws.layout === "fmt-verdict" ? renderFmtVerdict(raw)
          : ws.layout === "density-ladder" ? renderDensityLadder(raw)
          : ws.layout === "bits-budget" ? renderBitsBudget(raw)
          : ws.layout === "print-sheet" ? renderPrintSheet(raw)
          : ws.layout === "mm-px" ? renderMmPx(raw)
          : ws.layout === "scale-area" ? renderScaleArea(raw)
          : ws.layout === "ppi-gauge" ? renderPpiGauge(raw)
          : ws.layout === "px-mm" ? renderPxMm(raw)
          : ws.layout === "safe-frame" ? renderSafeFrame(raw)
          : ws.layout === "social-spec" ? renderSocialSpec(raw)
          : ws.layout === "sprite-grid" ? renderSpriteGrid(raw)
          : ws.layout === "tile-grid" ? renderTileGrid(raw)
          : ws.layout === "wm-frame" ? renderWmFrame(raw)
          : ws.layout === "tile-repeat" ? renderTileRepeat(raw)
          : ws.layout === "percent-meter" ? renderPercentMeter(raw)
          : ws.layout === "take-amount" ? renderTakeAmount(raw)
          : ws.layout === "pay-verdict" ? renderPayVerdict(raw)
          : ws.layout === "tip-split" ? renderTipSplit(raw)
          : ws.layout === "sum-product" ? renderSumProduct(raw)
          : ws.layout === "stats-ledger" ? renderStatsLedger(raw)
          : ws.layout === "variance-split" ? renderVarianceSplit(raw)
          : ws.layout === "comb-badge" ? renderCombBadge(raw)
          : ws.layout === "perm-badge" ? renderPermBadge(raw)
          : ws.layout === "fib-seal" ? renderFibSeal(raw)
          : ws.layout === "prime-range" ? renderPrimeRange(raw)
          : ws.layout === "sci-card" ? renderSciCard(raw)
          : ws.layout === "round-result" ? renderRoundResult(raw)
          : ws.layout === "change-rate" ? renderChangeRate(raw)
          : ws.layout === "frac-reduce" ? renderFracReduce(raw)
          : ws.layout === "quad-roots" ? renderQuadRoots(raw)
          : ws.layout === "lcm-badge" ? renderLcmBadge(raw)
          : ws.layout === "prime-verdict" ? renderPrimeVerdict(raw)
          : ws.layout === "fact-seal" ? renderFactSeal(raw)
          : ws.layout === "gcd-divisors" ? renderGcdDivisors(raw)
          : ws.layout === "ratio-split" ? renderRatioSplit(raw)
          : ws.layout === "diff-stats" ? renderDiffStats(raw)
          : ws.layout === "sim-gauge" ? renderSimGauge(raw)
          : ws.layout === "patch-view" ? renderPatchView(raw)
          : ws.layout === "first-locate" ? renderFirstLocate(raw)
          : ws.layout === "norm-verdict" ? renderNormVerdict(raw)
          : ws.layout === "word-tokens" ? renderWordTokens(raw)
          : ws.layout === "set-ledger" ? renderSetLedger(raw)
          : ws.layout === "side-rows" ? renderSideRows(raw)
          : ws.layout === "distance-hero" ? renderDistanceHero(raw)
          : ws.layout === "html-source" ? renderHtmlSource(raw)
          : ws.layout === "lcs-line-ledger" ? renderNumberedLines(raw)
          : ws.layout === "common-order-list" ? renderCommonLines(raw)
          : ws.layout === "blank-verdict" ? renderBlankVerdict(raw)
          : ws.layout === "char-splice" ? renderCharSplice(raw)
          : ws.layout === "multiset-ledger" ? renderMultiset(raw)
          : ws.layout === "match-ledger" ? renderLineMatch(raw)
          : ws.layout === "lcs-sequence" ? renderLcsSequence(raw)
          : ws.layout === "jaccard-gauge" ? renderJaccard(raw)
          : ws.layout === "cosine-vector" ? renderCosine(raw)
          : ws.layout === "hamming-positions" ? renderHamming(raw)
          : ws.layout === "damerau-hero" ? renderDamerau(raw)
          : ws.layout === "json-path-ledger" ? renderJsonDiff(raw)
          : ws.layout === "number-row-ledger" ? renderNumberRows(raw)
          : ws.layout === "url-param-ledger" ? renderUrlDiff(raw)
          : ws.layout === "env-key-ledger" ? renderEnvDiff(raw, false)
          : ws.layout === "http-header-ledger" ? renderEnvDiff(raw, true)
          : ws.layout === "exact-line-ledger" ? renderExactLines(raw)
          : ws.layout === "base64-hero" ? renderBase64Hero(raw)
          : ws.layout === "base64-decoded-text" ? renderDecodedText(raw)
          : ws.layout === "urlencode-hero" ? renderUrlEncode(raw)
          : ws.layout === "url-decoded-plain" ? renderDecodedText(raw, "url")
          : ws.layout === "hex-byte-stream" ? renderHexStream(raw)
          : ws.layout === "b64-size-gauge" ? renderSizeGauge(raw)
          : ws.layout === "hex-pretty-rows" ? renderHexPretty(raw)
          : ws.layout === "auto-decode-result" ? renderAutoResult(raw)
          : ws.layout === "base32-hero" ? renderBase32Hero(raw)
          : ws.layout === "base32-decoded-text" ? renderBase32Decode(raw, warning)
          : ws.layout === "base58-token" ? renderBase58Token(raw)
          : ws.layout === "base58-decoded-text" ? renderBase58Decode(raw, warning)
          : ws.layout === "rot13-text" ? renderRot13Text(raw)
          : ws.layout === "caesar-shift-text" ? renderCaesarShift(raw)
          : ws.layout === "unicode-escape-stream" ? renderUnicodeEscape(raw)
          : ws.layout === "unicode-decoded-text" ? renderUnicodeDecode(raw, warning, meta)
          : ws.layout === "bom-text" ? renderBomText(raw, warning, meta)
          : ws.layout === "newline-text" ? renderNewlineText(raw, warning, meta)
          : ws.layout === "surrogate-ledger" ? renderSurrogateLedger(raw, warning, meta)
          : ws.layout === "csv-field-rows" ? renderCsvFieldRows(raw, warning, meta)
          : ws.layout === "zerowidth-ledger" ? renderZeroWidthLedger(raw, warning, meta)
          : ws.layout === "homoglyph-ledger" ? renderHomoglyphLedger(raw, warning, meta)
          : ws.layout === "urlsafe-ledger" ? renderUrlSafeLedger(raw, warning, meta)
          : ws.layout === "regexesc-result" ? renderRegexEscaped(raw, warning, meta)
          : ws.layout === "roundtrip-seal" ? renderRoundtripSeal(raw, warning, meta)
          : ws.layout === "charset-profile" ? renderCharsetProfile(raw, warning, meta)
          : ws.layout === "trim-lines-result" ? renderTrimLinesResult(raw, warning, meta)
          : ws.layout === "remove-blank-lines" ? renderRemoveBlankLines(raw, warning, meta)
          : ws.layout === "blank-lines-to-one" ? renderBlankLinesToOne(raw, warning, meta)
          : ws.layout === "squeeze-spaces" ? renderSqueezeSpaces(raw, warning, meta)
          : ws.layout === "quote-rows" ? renderQuoteRows(raw, warning, meta)
          : ws.layout === "unquote-rows" ? renderUnquoteRows(raw, warning, meta)
          : ws.layout === "line-numbers" ? renderLineNumbers(raw, warning, meta)
          : ws.layout === "subst-result" ? renderSubstResult(raw, warning, meta)
          : ws.layout === "wrap-rows" ? renderWrapRows(raw, warning, meta)
          : ws.layout === "unique-lines" ? renderUniqueLines(raw, warning, meta)
          : ws.layout === "sort-lines" ? renderSortLines(raw, warning, meta)
          : ws.layout === "case-text" ? renderCaseText(raw, warning, meta)
          : ws.layout === "width-text" ? renderWidthText(raw, warning, meta)
          : ws.layout === "byte-stats" ? renderByteStats(raw, warning, meta)
          : ws.layout === "punct-text" ? renderPunctText(raw, warning, meta)
          : ws.layout === "denumber-rows" ? renderDenumberRows(raw, warning, meta)
          : ws.layout === "strip-marks" ? renderStripMarks(raw, warning, meta)
          : ws.layout === "ini-json" ? renderIniJson(raw, warning, meta)
          : ws.layout === "cipher-mix" ? renderCipherMix(raw, warning, meta)
          : ws.layout === "space-normalize" ? renderSpaceText(raw, warning, meta)
          : ws.layout === "punct-cn" ? renderPunctCn(raw, warning, meta)
          : ws.layout === "punct-en" ? renderPunctEn(raw, warning, meta)
          : ws.layout === "url-structure" ? renderUrlStructure(raw, warning, meta)
          : ws.layout === "query-rows" ? renderQueryRows(raw, warning, meta)
          : ws.layout === "query-built" ? renderQueryBuilt(raw, warning, meta)
          : ws.layout === "join-result" ? renderJoinResult(raw, warning, meta)
          : ws.layout === "clean-url" ? renderCleanUrl(raw, warning, meta)
          : ws.layout === "bulk-url-codec" ? renderBulkCodec(raw, warning, meta)
          : ws.layout === "qs-json" ? renderQsJson(raw, warning, meta)
          : ws.layout === "norm-url" ? renderNormUrl(raw, warning, meta)
          : ws.layout === "host-count" ? renderHostCount(raw, warning, meta)
          : ws.layout === "md-links" ? renderMdLinks(raw, warning, meta)
          : ws.layout === "segment-list" ? renderSegments(raw, warning, meta)
          : ws.layout === "found-links" ? renderFoundLinks(raw, warning, meta)
          : ws.layout === "url-compare" ? renderUrlCompare(raw, warning, meta)
          : ws.layout === "base-parts" ? renderBaseParts(raw, warning, meta)
          : ws.layout === "resolved-url" ? renderResolvedUrl(raw, warning, meta)
          : ws.layout === "sorted-query" ? renderSortedQuery(raw, warning, meta)
          : ws.layout === "removed-params" ? renderRemovedParams(raw, warning, meta)
          : ws.layout === "query-set-merge" ? renderMergedQuery(raw, warning, meta)
          : ws.layout === "slug-text" ? renderSlugText(raw, warning, meta)
          : ws.layout === "extension-card" ? renderExtensionCard(raw, warning, meta)
          : ws.layout === "url-list" ? renderUrlList(raw, warning, meta)
          : ws.layout === "masked-url" ? renderMaskedUrl(raw, warning, meta)
          : ws.layout === "check-verdict" ? renderCheckVerdict(raw, warning, meta)
          : ws.layout === "decoded-form" ? renderFormDecoded(raw, warning, meta)
          : ws.layout === "path-parts" ? renderTextPath(raw, warning, meta)
          : ws.layout === "rename-preview" ? renderRenamePreview(raw, warning, meta)
          : ws.layout === "slash-pair" ? renderSlashPair(raw, warning, meta)
          : ws.layout === "size-conversion" ? renderPathSize(raw, warning, meta)
          : ws.layout === "join-rows" ? renderJoinRows(raw, warning, meta)
          : ws.layout === "glob-hits" ? renderGlobHits(raw, warning, meta)
          : ws.layout === "ext-hits" ? renderExtHits(raw, warning, meta)
          : ws.layout === "tree-lines" ? renderTreeLines(raw, warning, meta)
          : ws.layout === "extstat-bars" ? renderExtStatBars(raw, warning, meta)
          : ws.layout === "rel-strip" ? renderRelStrip(raw, warning, meta)
          : ws.layout === "relcalc-rows" ? renderRelcalcRows(raw, warning, meta)
          : ws.layout === "renum-preview" ? renderRenumPreview(raw, warning, meta)
          : ws.layout === "sanitize-rows" ? renderSanitizeRows(raw, warning, meta)
          : ws.layout === "natsort-rows" ? renderNatsortRows(raw, warning, meta)
          : ws.layout === "prefix-rows" ? renderPrefixRows(raw, warning, meta)
          : ws.layout === "pathcheck-issues" ? renderPathCheck(raw, warning, meta)
          : ws.layout === "dir-list" ? renderDirList(raw, warning, meta)
          : ws.layout === "extswap-rows" ? renderExtSwapRows(raw, warning, meta)
          : ws.layout === "depth-facts" ? renderDepthFacts(raw, warning, meta)
          : ws.layout === "csv-path-rows" ? renderCsvPathRows(raw, warning, meta)
          : ws.layout === "sizesum-total" ? renderSizeSumTotal(raw, warning, meta)
          : ws.layout === "dup-groups" ? renderDupGroups(raw, warning, meta)
          : renderCompare(raw);
      } else if (view === "rv07" || view === "RV-07") {
        if (cfg.key === "sortkeys" && meta && meta.sortKeys) card.innerHTML = renderJsonSortKeysShell(raw, meta.sortKeys);
        else if (cfg.key === "uniq" && meta && meta.uniq) card.innerHTML = renderJsonUniqShell(raw, meta.uniq);
        else if (cfg.key === "jsonl" && meta && meta.jsonl) card.innerHTML = renderJsonJsonlShell(raw, meta.jsonl);
        else if (cfg.key === "jsonptr" && meta && meta.jsonptr) card.innerHTML = renderJsonPtrShell(raw, meta.jsonptr);
        else if (cfg.key === "pickkeys" && meta && meta.pickKeys) card.innerHTML = renderJsonPickKeysShell(raw, meta.pickKeys);
        else if (cfg.key === "dropkeys" && meta && meta.dropKeys) card.innerHTML = renderJsonDropKeysShell(raw, meta.dropKeys);
        else if (cfg.key === "jsonbase64" && meta && meta.base64) card.innerHTML = renderJsonBase64Shell(raw, meta.base64);
        else if (cfg.key === "groupby" && meta && meta.groupBy) card.innerHTML = renderJsonGroupByShell(raw, meta.groupBy);
        else if (cfg.key === "aggregate" && meta && meta.aggregate) card.innerHTML = renderJsonAggregateShell(raw, meta.aggregate);
        else if (cfg.key === "jsonpatch" && meta && meta.jsonpatch) card.innerHTML = renderJsonPatchShell(raw, meta.jsonpatch);
        else if (cfg.key === "jsonc" && meta && meta.jsonc) card.innerHTML = renderJsoncShell(raw, meta.jsonc);
        else if (cfg.key === "json2ts" && meta && meta.json2ts) card.innerHTML = renderJson2tsShell(raw, meta.json2ts);
        else if (cfg.key === "jsonnum" && meta && meta.jsonnum) card.innerHTML = renderJsonNumShell(raw, meta.jsonnum);
        else if (cfg.key === "fmt" && cfg.shape === "yaml-fmt-ledger" && meta && meta.yfmt) card.innerHTML = renderYamlFmtShell(raw, meta.yfmt);
        else if (cfg.key === "fmt" && meta && meta.fmt) card.innerHTML = renderJsonFmtShell(raw, meta.fmt);
        else if (cfg.key === "y2j" && meta && meta.y2j) card.innerHTML = renderY2jShell(raw, meta.y2j);
        else if (cfg.key === "j2y" && meta && meta.j2y) card.innerHTML = renderJ2yShell(raw, meta.j2y);
        else if (cfg.key === "keycase" && meta && meta.keycase) card.innerHTML = renderKeycaseShell(raw, meta.keycase);
        else if (cfg.key === "fromenv" && meta && meta.fromenv) card.innerHTML = renderFromenvShell(raw, meta.fromenv);
        else if (cfg.key === "toenv" && meta && meta.toenv) card.innerHTML = renderToenvShell(raw, meta.toenv);
        else if (cfg.key === "props" && meta && meta.props) card.innerHTML = renderPropsShell(raw, meta.props);
        else if (cfg.key === "toml" && meta && meta.toml) card.innerHTML = renderTomlShell(raw, meta.toml);
        else if (cfg.key === "json2table" && meta && meta.j2t) card.innerHTML = renderJ2tShell(raw, meta.j2t);
        else if (cfg.key === "tomd" && meta && meta.tomd) card.innerHTML = renderTomdShell(raw, meta.tomd);
        else if (cfg.key === "flat" && cfg.shape === "json-flat-key-ledger" && meta && meta.yflat) card.innerHTML = renderFlatShell(raw, meta.yflat);
        else if (cfg.key === "unflat" && cfg.shape === "unflat-json-ledger" && meta && meta.yunflat) card.innerHTML = renderUnflatShell(raw, meta.yunflat);
        else if (cfg.key === "ycheck" && cfg.shape === "yaml-ycheck-ledger" && meta && meta.ycheck) card.innerHTML = renderYamlCheckShell(raw, meta.ycheck);
        else if (cfg.key === "ptr" && cfg.shape === "yaml-ptr-ledger" && meta && meta.yptr) card.innerHTML = renderYamlPtrShell(raw, meta.yptr);
        else if (cfg.key === "docs" && cfg.shape === "yaml-docs-ledger" && meta && meta.ydocs) card.innerHTML = renderYamlDocsShell(raw, meta.ydocs);
        else if (cfg.key === "schema" && cfg.shape === "yaml-schema-ledger" && meta && meta.yschema) card.innerHTML = renderYamlSchemaShell(raw, meta.yschema);
        else if (cfg.key === "stats" && cfg.shape === "yaml-stats-ledger" && meta && meta.ystats) card.innerHTML = renderYamlStatsShell(raw, meta.ystats);
        else if (cfg.key === "merge" && cfg.shape === "yaml-merge-ledger" && meta && meta.ymerge) card.innerHTML = renderYamlMergeShell(raw, meta.ymerge);
        else if (cfg.key === "diff" && cfg.shape === "yaml-diff-ledger" && meta && meta.ydiff) card.innerHTML = renderYamlDiffShell(raw, meta.ydiff);
        else if (cfg.key === "query" && cfg.shape === "yaml-query-ledger" && meta && meta.yquery) card.innerHTML = renderYamlQueryShell(raw, meta.yquery);
        else if (cfg.key === "toini" && cfg.shape === "yaml-toini-ledger" && meta && meta.ytoini) card.innerHTML = renderYamlToIniShell(raw, meta.ytoini);
        else if (cfg.key === "fromini" && cfg.shape === "yaml-fromini-ledger" && meta && meta.yfromini) card.innerHTML = renderYamlFromIniShell(raw, meta.yfromini);
        else if (cfg.key === "frontmatter" && cfg.shape === "yaml-frontmatter-ledger" && meta && meta.yfrontmatter) card.innerHTML = renderYamlFrontMatterShell(raw, meta.yfrontmatter);
        else if (cfg.key === "json5" && cfg.shape === "yaml-json5-ledger" && meta && meta.yjson5) card.innerHTML = renderJson5Shell(raw, meta.yjson5);
        else if (cfg.key === "ydocs2json" && cfg.shape === "yaml-ydocs2json-ledger" && meta && meta.yydocs2json) card.innerHTML = renderYdocs2JsonShell(raw, meta.yydocs2json);
        else if (cfg.key === "keysort" && cfg.shape === "yaml-keysort-ledger" && meta && meta.ykeysort) card.innerHTML = renderKeysortShell(raw, meta.ykeysort);
        else if (cfg.key === "mergepatch" && cfg.shape === "yaml-mergepatch-ledger" && meta && meta.ymergepatch) card.innerHTML = renderMergePatchShell(raw, meta.ymergepatch);
        else if (cfg.key === "multipath" && cfg.shape === "yaml-multipath-ledger" && meta && meta.ymultipath) card.innerHTML = renderMultiPathShell(raw, meta.ymultipath);
        else if (cfg.key === "patchapply" && cfg.shape === "yaml-patchapply-ledger" && meta && meta.ypatchapply) card.innerHTML = renderPatchApplyShell(raw, meta.ypatchapply);
        else if (cfg.key === "ptrset" && cfg.shape === "yaml-ptrset-ledger" && meta && meta.yptrset) card.innerHTML = renderPtrSetShell(raw, meta.yptrset);
        else if (cfg.key === "schema2md" && cfg.shape === "yaml-schema2md-ledger" && meta && meta.yschema2md) card.innerHTML = renderSchema2MdShell(raw, meta.yschema2md);
        else if (cfg.key === "schema2ts" && cfg.shape === "yaml-schema2ts-ledger" && meta && meta.yschema2ts) card.innerHTML = renderSchema2TsShell(raw, meta.yschema2ts);
        else if (cfg.key === "sizemap" && cfg.shape === "yaml-sizemap-ledger" && meta && meta.sizemap) card.innerHTML = renderSizemapShell(raw, meta.sizemap);
        else if (cfg.key === "b64e" && cfg.shape === "codec-b64e-ledger" && meta && meta.b64e) card.innerHTML = renderB64eShell(raw, meta.b64e);
        else if (cfg.key === "urle" && cfg.shape === "codec-urle-ledger" && meta && meta.urle) card.innerHTML = renderUrleShell(raw, meta.urle);
        else if (cfg.key === "urld" && cfg.shape === "codec-urld-ledger" && meta && meta.urld) card.innerHTML = renderUrldShell(raw, meta.urld);
        else if (cfg.key === "hexe" && cfg.shape === "codec-hexe-ledger" && meta && meta.hexe) card.innerHTML = renderHexeShell(raw, meta.hexe);
        else if (cfg.key === "hexd" && cfg.shape === "codec-hexd-ledger" && meta && meta.hexd) card.innerHTML = renderHexdShell(raw, meta.hexd);
        else if (cfg.key === "bine" && cfg.shape === "codec-bine-ledger" && meta && meta.bine) card.innerHTML = renderBineShell(raw, meta.bine);
        else if (cfg.key === "bind" && cfg.shape === "codec-bind-ledger" && meta && meta.bind) card.innerHTML = renderBindShell(raw, meta.bind);
        else if (cfg.key === "rot13" && cfg.shape === "codec-rot13-ledger" && meta && meta.rot13) card.innerHTML = renderRot13Shell(raw, meta.rot13);
        else if (cfg.key === "caesar" && cfg.shape === "codec-caesar-ledger" && meta && meta.caesar) card.innerHTML = renderCaesarShell(raw, meta.caesar);
        else if (cfg.key === "morse" && cfg.shape === "codec-morse-ledger" && meta && meta.morse) card.innerHTML = renderMorseShell(raw, meta.morse);
        else if (cfg.key === "roman" && cfg.shape === "codec-roman-ledger" && meta && meta.roman) card.innerHTML = renderRomanShell(raw, meta.roman);
        else if (cfg.key === "base32e" && cfg.shape === "codec-base32e-ledger" && meta && meta.base32e) card.innerHTML = renderBase32eShell(raw, meta.base32e);
        else if (cfg.key === "base32d" && cfg.shape === "codec-base32d-ledger" && meta && meta.base32d) card.innerHTML = renderBase32dShell(raw, meta.base32d);
        else if (cfg.key === "base58e" && cfg.shape === "codec-base58e-ledger" && meta && meta.base58e) card.innerHTML = renderBase58eShell(raw, meta.base58e);
        else card.innerHTML = ws.layout === "gradient-fill" ? renderGradient(raw)
          : ws.layout === "shadow-preview" ? renderShadow(raw)
          : meta && meta.csvTable ? renderCsvTable(raw, meta.csvTable)
          : cfg.key === "fromcsv" && meta && meta.jsonTable ? renderJsonTableSummary(raw, meta.jsonTable)
          : cfg.key === "tree" && meta && meta.jsonTree ? renderJsonTreeShell(raw, meta.jsonTree)
          : cfg.key === "flat" && meta && meta.jsonFlat ? renderJsonFlatShell(raw, meta.jsonFlat)
          : cfg.key === "unflat" && meta && meta.jsonUnflat ? renderJsonUnflatShell(raw, meta.jsonUnflat)
          : cfg.key === "schema" && meta && meta.jsonSchema ? renderJsonSchemaShell(raw, meta.jsonSchema)
          : cfg.key === "sort" && meta && meta.sort ? renderJsonSortShell(raw, meta.sort)
          : cfg.key === "clean" && meta && meta.clean ? renderJsonCleanShell(raw, meta.clean)
          : cfg.key === "keystats" && meta && meta.keyStats ? renderJsonKeyStatsShell(raw, meta.keyStats)
          : cfg.key === "types" && meta && meta.typeStats ? renderJsonTypeStatsShell(raw, meta.typeStats)
          : cfg.key === "pathvals" && meta && meta.pathValues ? renderJsonPathValuesShell(raw, meta.pathValues)
          : '<pre class="result-code"><code>' + esc(raw) + "</code></pre>";
      } else if ((view === "rv02" || view === "RV-02") && cfg.key === "renamekey" && meta && meta.renameKeys) {
        card.innerHTML = renderJsonRenameKeysShell(raw, meta.renameKeys);
      } else if (view === "rv02" || view === "RV-02") {
        var rows = raw.split(/\r?\n/).map(function (line) {
          var m = line.match(/^(.*?)\s*(?:=|:|：)\s*(.+)$/);
          return m ? [m[1].trim(), m[2].trim()] : null;
        }).filter(Boolean);
        if (rows.length >= 2) {
          card.innerHTML = '<table class="result-table"><tbody>' + rows.map(function (r) {
            return '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>";
          }).join("") + "</tbody></table>";
        } else {
          card.innerHTML = '<p class="result-primary">' + esc(head) + "</p>" +
            (rest ? '<p class="result-details">' + esc(rest).replace(/\n/g, "<br>") + "</p>" : "");
        }
      } else {
        card.innerHTML = '<p class="result-primary">' + esc(head) + "</p>" +
          (rest ? '<p class="result-details">' + esc(rest).replace(/\n/g, "<br>") + "</p>" : "");
      }
      if (cfg.key === "flat" && cfg.shape === "json-flat-key-ledger" && meta && meta.yflat) {
        var xnflatRawNode = card.querySelector("[data-xnflat-raw]");
        if (xnflatRawNode) xnflatRawNode.textContent = raw;
        mountFlat(raw, meta.yflat);
      }
      if (cfg.key === "flat" && meta && meta.jsonFlat) {
        var flatRawNode = card.querySelector("[data-flat-raw]");
        if (flatRawNode) flatRawNode.textContent = raw;
        mountJsonFlat(raw, meta.jsonFlat);
      }
      if (cfg.key === "schema" && meta && meta.jsonSchema) {
        var schemaRawNode = card.querySelector("[data-schema-raw]");
        if (schemaRawNode) schemaRawNode.textContent = raw;
        mountJsonSchema(raw, meta.jsonSchema);
      }
      if (cfg.key === "sort" && meta && meta.sort) {
        var sortRawNode = card.querySelector("[data-sort-raw]");
        if (sortRawNode) sortRawNode.textContent = raw;
        mountJsonSort(raw, meta.sort);
      }
      if (cfg.key === "clean" && meta && meta.clean) {
        var cleanRawNode = card.querySelector("[data-clean-raw]");
        if (cleanRawNode) cleanRawNode.textContent = raw;
        mountJsonClean(raw, meta.clean);
      }
      if (cfg.key === "keystats" && meta && meta.keyStats) {
        var keyStatsRawNode = card.querySelector("[data-keystats-raw]");
        if (keyStatsRawNode) keyStatsRawNode.textContent = raw;
        mountJsonKeyStats(raw, meta.keyStats);
      }
      if (cfg.key === "types" && meta && meta.typeStats) {
        var typeStatsRawNode = card.querySelector("[data-typestats-raw]");
        if (typeStatsRawNode) typeStatsRawNode.textContent = raw;
        mountJsonTypeStats(raw, meta.typeStats);
      }
      if (cfg.key === "pathvals" && meta && meta.pathValues) {
        var pathValuesRawNode = card.querySelector("[data-pathvals-raw]");
        if (pathValuesRawNode) pathValuesRawNode.textContent = raw;
        mountJsonPathValues(raw, meta.pathValues);
      }
      if (cfg.key === "renamekey" && meta && meta.renameKeys) {
        var renameRawNode = card.querySelector("[data-xnrename-raw]");
        if (renameRawNode) renameRawNode.textContent = raw;
        mountJsonRenameKeys(raw, meta.renameKeys);
      }
      if (cfg.key === "sortkeys" && meta && meta.sortKeys) {
        var sortRawNode = card.querySelector("[data-xnsort-raw]");
        if (sortRawNode) sortRawNode.textContent = raw;
        mountJsonSortKeys(raw, meta.sortKeys);
      }
      if (cfg.key === "uniq" && meta && meta.uniq) {
        var uniqRawNode = card.querySelector("[data-xnuniq-raw]");
        if (uniqRawNode) uniqRawNode.textContent = raw;
        mountJsonUniq(raw, meta.uniq);
      }
      if (cfg.key === "jsonl" && meta && meta.jsonl) {
        var jsonlRawNode = card.querySelector("[data-xnjsonl-raw]");
        if (jsonlRawNode) jsonlRawNode.textContent = raw;
        mountJsonJsonl(raw, meta.jsonl);
      }
      if (cfg.key === "jsonptr" && meta && meta.jsonptr) {
        var ptrRawNode = card.querySelector("[data-xnjsonptr-raw]");
        if (ptrRawNode) ptrRawNode.textContent = raw;
        mountJsonPtr(raw, meta.jsonptr);
      }
      if (cfg.key === "pickkeys" && meta && meta.pickKeys) {
        var pickRawNode = card.querySelector("[data-xnpickkeys-raw]");
        if (pickRawNode) pickRawNode.textContent = raw;
        mountJsonPickKeys(raw, meta.pickKeys);
      }
      if (cfg.key === "dropkeys" && meta && meta.dropKeys) {
        var dropRawNode = card.querySelector("[data-xndropkeys-raw]");
        if (dropRawNode) dropRawNode.textContent = raw;
        mountJsonDropKeys(raw, meta.dropKeys);
      }
      if (cfg.key === "jsonbase64" && meta && meta.base64) {
        var base64RawNode = card.querySelector("[data-xnbase64-raw]");
        if (base64RawNode) base64RawNode.textContent = raw;
        mountJsonBase64(raw, meta.base64);
      }
      if (cfg.key === "groupby" && meta && meta.groupBy) {
        var groupbyRawNode = card.querySelector("[data-xngroupby-raw]");
        if (groupbyRawNode) groupbyRawNode.textContent = raw;
        mountJsonGroupBy(raw, meta.groupBy);
      }
      if (cfg.key === "aggregate" && meta && meta.aggregate) {
        var aggRawNode = card.querySelector("[data-xnaggregate-raw]");
        if (aggRawNode) aggRawNode.textContent = raw;
        mountJsonAggregate(raw, meta.aggregate);
      }
      if (cfg.key === "jsonpatch" && meta && meta.jsonpatch) {
        var patchRawNode = card.querySelector("[data-xnjsonpatch-raw]");
        if (patchRawNode) patchRawNode.textContent = raw;
        mountJsonPatch(raw, meta.jsonpatch);
      }
      if (cfg.key === "jsonc" && meta && meta.jsonc) {
        var jsoncRawNode = card.querySelector("[data-xnjsonc-raw]");
        if (jsoncRawNode) jsoncRawNode.textContent = raw;
        mountJsonc(raw, meta.jsonc);
      }
      if (cfg.key === "json2ts" && meta && meta.json2ts) {
        var json2tsRawNode = card.querySelector("[data-xnjson2ts-raw]");
        if (json2tsRawNode) json2tsRawNode.textContent = raw;
        mountJson2ts(raw, meta.json2ts);
      }
      if (cfg.key === "jsonnum" && meta && meta.jsonnum) {
        var jsonnumRawNode = card.querySelector("[data-xnjsonnum-raw]");
        if (jsonnumRawNode) jsonnumRawNode.textContent = raw;
        mountJsonNum(raw, meta.jsonnum);
      }
      if (cfg.key === "frontmatter" && cfg.shape === "yaml-frontmatter-ledger" && meta && meta.yfrontmatter) {
        var xnfrontmatterRawNode = card.querySelector("[data-xnfrontmatter-raw]");
        if (xnfrontmatterRawNode) xnfrontmatterRawNode.textContent = raw;
        mountYamlFrontMatter(raw, meta.yfrontmatter);
      }
      if (cfg.key === "json5" && cfg.shape === "yaml-json5-ledger" && meta && meta.yjson5) {
        var xnjson5RawNode = card.querySelector("[data-xnjson5-raw]");
        if (xnjson5RawNode) xnjson5RawNode.textContent = raw;
        mountJson5(raw, meta.yjson5);
      }
      if (cfg.key === "ydocs2json" && cfg.shape === "yaml-ydocs2json-ledger" && meta && meta.yydocs2json) {
        var xnydocs2jsonRawNode = card.querySelector("[data-xnydocs2json-raw]");
        if (xnydocs2jsonRawNode) xnydocs2jsonRawNode.textContent = raw;
        mountYdocs2Json(raw, meta.yydocs2json);
      }
      if (cfg.key === "keysort" && cfg.shape === "yaml-keysort-ledger" && meta && meta.ykeysort) {
        var xnkeysortRawNode = card.querySelector("[data-xnkeysort-raw]");
        if (xnkeysortRawNode) xnkeysortRawNode.textContent = raw;
        mountKeysort(raw, meta.ykeysort);
      }
      if (cfg.key === "mergepatch" && cfg.shape === "yaml-mergepatch-ledger" && meta && meta.ymergepatch) {
        var xnmergepatchRawNode = card.querySelector("[data-xnmergepatch-raw]");
        if (xnmergepatchRawNode) xnmergepatchRawNode.textContent = raw;
        mountMergePatch(raw, meta.ymergepatch);
      }
      if (cfg.key === "multipath" && cfg.shape === "yaml-multipath-ledger" && meta && meta.ymultipath) {
        var xnmultipathRawNode = card.querySelector("[data-xnmultipath-raw]");
        if (xnmultipathRawNode) xnmultipathRawNode.textContent = raw;
        mountMultiPath(raw, meta.ymultipath);
      }
      if (cfg.key === "patchapply" && cfg.shape === "yaml-patchapply-ledger" && meta && meta.ypatchapply) {
        var xnpatchapplyRawNode = card.querySelector("[data-xnpatchapply-raw]");
        if (xnpatchapplyRawNode) xnpatchapplyRawNode.textContent = raw;
        mountPatchApply(raw, meta.ypatchapply);
      }
      if (cfg.key === "ptrset" && cfg.shape === "yaml-ptrset-ledger" && meta && meta.yptrset) {
        var xnptrsetRawNode = card.querySelector("[data-xnptrset-raw]");
        if (xnptrsetRawNode) xnptrsetRawNode.textContent = raw;
        mountPtrSet(raw, meta.yptrset);
      }
      if (cfg.key === "schema2md" && cfg.shape === "yaml-schema2md-ledger" && meta && meta.yschema2md) {
        var xnschema2mdRawNode = card.querySelector("[data-xnschema2md-raw]");
        if (xnschema2mdRawNode) xnschema2mdRawNode.textContent = raw;
        mountSchema2Md(raw, meta.yschema2md);
      }
      if (cfg.key === "schema2ts" && cfg.shape === "yaml-schema2ts-ledger" && meta && meta.yschema2ts) {
        var xnschema2tsRawNode = card.querySelector("[data-xnschema2ts-raw]");
        if (xnschema2tsRawNode) xnschema2tsRawNode.textContent = raw;
        mountSchema2Ts(raw, meta.yschema2ts);
      }
      if (cfg.key === "sizemap" && cfg.shape === "yaml-sizemap-ledger" && meta && meta.sizemap) {
        var xnsizemapRawNode = card.querySelector("[data-xnsizemap-raw]");
        if (xnsizemapRawNode) xnsizemapRawNode.textContent = raw;
        mountSizemap(raw, meta.sizemap);
      }
      if (cfg.key === "b64e" && cfg.shape === "codec-b64e-ledger" && meta && meta.b64e) {
        var xnb64eRawNode = card.querySelector("[data-xnb64e-raw]");
        if (xnb64eRawNode) xnb64eRawNode.textContent = raw;
        mountB64e(raw, meta.b64e);
      }
      if (cfg.key === "urle" && cfg.shape === "codec-urle-ledger" && meta && meta.urle) {
        var xnurleRawNode = card.querySelector("[data-xnurle-raw]");
        if (xnurleRawNode) xnurleRawNode.textContent = raw;
        mountUrle(raw, meta.urle);
      }
      if (cfg.key === "urld" && cfg.shape === "codec-urld-ledger" && meta && meta.urld) {
        var xnurldRawNode = card.querySelector("[data-xnurld-raw]");
        if (xnurldRawNode) xnurldRawNode.textContent = raw;
        mountUrld(raw, meta.urld);
      }
      if (cfg.key === "hexe" && cfg.shape === "codec-hexe-ledger" && meta && meta.hexe) {
        var xnhexeRawNode = card.querySelector("[data-xnhexe-raw]");
        if (xnhexeRawNode) xnhexeRawNode.textContent = raw;
        mountHexe(raw, meta.hexe);
      }
      if (cfg.key === "hexd" && cfg.shape === "codec-hexd-ledger" && meta && meta.hexd) {
        var xnhexdRawNode = card.querySelector("[data-xnhexd-raw]");
        if (xnhexdRawNode) xnhexdRawNode.textContent = raw;
        mountHexd(raw, meta.hexd);
      }
      if (cfg.key === "bine" && cfg.shape === "codec-bine-ledger" && meta && meta.bine) {
        var xnbineRawNode = card.querySelector("[data-xnbine-raw]");
        if (xnbineRawNode) xnbineRawNode.textContent = raw;
        mountBine(raw, meta.bine);
      }
      if (cfg.key === "bind" && cfg.shape === "codec-bind-ledger" && meta && meta.bind) {
        var xnbindRawNode = card.querySelector("[data-xnbind-raw]");
        if (xnbindRawNode) xnbindRawNode.textContent = raw;
        mountBind(raw, meta.bind);
      }
      if (cfg.key === "rot13" && cfg.shape === "codec-rot13-ledger" && meta && meta.rot13) {
        var xnrot13RawNode = card.querySelector("[data-xnrot13-raw]");
        if (xnrot13RawNode) xnrot13RawNode.textContent = raw;
        mountRot13(raw, meta.rot13);
      }
      if (cfg.key === "caesar" && cfg.shape === "codec-caesar-ledger" && meta && meta.caesar) {
        var xncaesarRawNode = card.querySelector("[data-xncaesar-raw]");
        if (xncaesarRawNode) xncaesarRawNode.textContent = raw;
        mountCaesar(raw, meta.caesar);
      }
      if (cfg.key === "morse" && cfg.shape === "codec-morse-ledger" && meta && meta.morse) {
        var xnmorseRawNode = card.querySelector("[data-xnmorse-raw]");
        if (xnmorseRawNode) xnmorseRawNode.textContent = raw;
        mountMorse(raw, meta.morse);
      }
      if (cfg.key === "roman" && cfg.shape === "codec-roman-ledger" && meta && meta.roman) {
        var xnromanRawNode = card.querySelector("[data-xnroman-raw]");
        if (xnromanRawNode) xnromanRawNode.textContent = raw;
        mountRoman(raw, meta.roman);
      }
      if (cfg.key === "base32e" && cfg.shape === "codec-base32e-ledger" && meta && meta.base32e) {
        var xnb32eRawNode = card.querySelector("[data-xnb32e-raw]");
        if (xnb32eRawNode) xnb32eRawNode.textContent = raw;
        mountBase32e(raw, meta.base32e);
      }
      if (cfg.key === "base32d" && cfg.shape === "codec-base32d-ledger" && meta && meta.base32d) {
        var xnb32dRawNode = card.querySelector("[data-xnb32d-raw]");
        if (xnb32dRawNode) xnb32dRawNode.textContent = raw;
        mountBase32d(raw, meta.base32d);
      }
      if (cfg.key === "base58e" && cfg.shape === "codec-base58e-ledger" && meta && meta.base58e) {
        var xnb58eRawNode = card.querySelector("[data-xnb58e-raw]");
        if (xnb58eRawNode) xnb58eRawNode.textContent = raw;
        mountBase58e(raw, meta.base58e);
      }
      if (cfg.key === "fromini" && cfg.shape === "yaml-fromini-ledger" && meta && meta.yfromini) {
        var xnfrominiRawNode = card.querySelector("[data-xnfromini-raw]");
        if (xnfrominiRawNode) xnfrominiRawNode.textContent = raw;
        mountYamlFromIni(raw, meta.yfromini);
      }
      if (cfg.key === "toini" && cfg.shape === "yaml-toini-ledger" && meta && meta.ytoini) {
        var xntoiniRawNode = card.querySelector("[data-xntoini-raw]");
        if (xntoiniRawNode) xntoiniRawNode.textContent = raw;
        mountYamlToIni(raw, meta.ytoini);
      }
      if (cfg.key === "query" && cfg.shape === "yaml-query-ledger" && meta && meta.yquery) {
        var xnqueryRawNode = card.querySelector("[data-xnquery-raw]");
        if (xnqueryRawNode) xnqueryRawNode.textContent = raw;
        mountYamlQuery(raw, meta.yquery);
      }
      if (cfg.key === "diff" && cfg.shape === "yaml-diff-ledger" && meta && meta.ydiff) {
        var xnydiffRawNode = card.querySelector("[data-xnydiff-raw]");
        if (xnydiffRawNode) xnydiffRawNode.textContent = raw;
        mountYamlDiff(raw, meta.ydiff);
      }
      if (cfg.key === "merge" && cfg.shape === "yaml-merge-ledger" && meta && meta.ymerge) {
        var xnmergeRawNode = card.querySelector("[data-xnmerge-raw]");
        if (xnmergeRawNode) xnmergeRawNode.textContent = raw;
        mountYamlMerge(raw, meta.ymerge);
      }
      if (cfg.key === "stats" && cfg.shape === "yaml-stats-ledger" && meta && meta.ystats) {
        var xnystatsRawNode = card.querySelector("[data-xnystats-raw]");
        if (xnystatsRawNode) xnystatsRawNode.textContent = raw;
        mountYamlStats(raw, meta.ystats);
      }
      if (cfg.key === "schema" && cfg.shape === "yaml-schema-ledger" && meta && meta.yschema) {
        var xnyschemaRawNode = card.querySelector("[data-xnyschema-raw]");
        if (xnyschemaRawNode) xnyschemaRawNode.textContent = raw;
        mountYamlSchema(raw, meta.yschema);
      }
      if (cfg.key === "docs" && cfg.shape === "yaml-docs-ledger" && meta && meta.ydocs) {
        var xnydocsRawNode = card.querySelector("[data-xnydocs-raw]");
        if (xnydocsRawNode) xnydocsRawNode.textContent = raw;
        mountYamlDocs(raw, meta.ydocs);
      }
      if (cfg.key === "ptr" && cfg.shape === "yaml-ptr-ledger" && meta && meta.yptr) {
        var xnyptrRawNode = card.querySelector("[data-xnyptr-raw]");
        if (xnyptrRawNode) xnyptrRawNode.textContent = raw;
        mountYamlPtr(raw, meta.yptr);
      }
      if (cfg.key === "ycheck" && cfg.shape === "yaml-ycheck-ledger" && meta && meta.ycheck) {
        var xnycheckRawNode = card.querySelector("[data-xnycheck-raw]");
        if (xnycheckRawNode) xnycheckRawNode.textContent = raw;
        mountYamlCheck(raw, meta.ycheck);
      }
      if (cfg.key === "fmt" && cfg.shape === "yaml-fmt-ledger" && meta && meta.yfmt) {
        var xnyfmtRawNode = card.querySelector("[data-xnyfmt-raw]");
        if (xnyfmtRawNode) xnyfmtRawNode.textContent = raw;
        mountYamlFmt(raw, meta.yfmt);
      }
      if (cfg.key === "fmt" && meta && meta.fmt) {
        var fmtRawNode = card.querySelector("[data-xnfmt-raw]");
        if (fmtRawNode) fmtRawNode.textContent = raw;
        mountJsonFmt(raw, meta.fmt);
      }
      if (cfg.key === "y2j" && meta && meta.y2j) {
        var y2jRawNode = card.querySelector("[data-xny2j-raw]");
        if (y2jRawNode) y2jRawNode.textContent = raw;
        mountY2j(raw, meta.y2j);
      }
      if (cfg.key === "j2y" && meta && meta.j2y) {
        var j2yRawNode = card.querySelector("[data-xnj2y-raw]");
        if (j2yRawNode) j2yRawNode.textContent = raw;
        mountJ2y(raw, meta.j2y);
      }
      if (cfg.key === "keycase" && meta && meta.keycase) {
        var kcRawNode = card.querySelector("[data-xnkc-raw]");
        if (kcRawNode) kcRawNode.textContent = raw;
        mountKeycase(raw, meta.keycase);
      }
      if (cfg.key === "fromenv" && meta && meta.fromenv) {
        var envRawNode = card.querySelector("[data-xnenv-raw]");
        if (envRawNode) envRawNode.textContent = raw;
        mountFromenv(raw, meta.fromenv);
      }
      if (cfg.key === "toenv" && meta && meta.toenv) {
        var tenvRawNode = card.querySelector("[data-xntenv-raw]");
        if (tenvRawNode) tenvRawNode.textContent = raw;
        mountToenv(raw, meta.toenv);
      }
      if (cfg.key === "props" && meta && meta.props) {
        var xnpropsRawNode = card.querySelector("[data-xnprops-raw]");
        if (xnpropsRawNode) xnpropsRawNode.textContent = raw;
        mountProps(raw, meta.props);
      }
      if (cfg.key === "toml" && meta && meta.toml) {
        var xntomlRawNode = card.querySelector("[data-xntoml-raw]");
        if (xntomlRawNode) xntomlRawNode.textContent = raw;
        mountToml(raw, meta.toml);
      }
      if (cfg.key === "json2table" && meta && meta.j2t) {
        var xnt2tRawNode = card.querySelector("[data-xnt2t-raw]");
        if (xnt2tRawNode) xnt2tRawNode.textContent = raw;
        mountJ2t(raw, meta.j2t);
      }
      if (cfg.key === "tomd" && meta && meta.tomd) {
        var xntomdRawNode = card.querySelector("[data-xntomd-raw]");
        if (xntomdRawNode) xntomdRawNode.textContent = raw;
        mountTomd(raw, meta.tomd);
      }
      if (cfg.key === "unflat" && cfg.shape === "unflat-json-ledger" && meta && meta.yunflat) {
        var xnyunflatRawNode = card.querySelector("[data-xnyunflat-raw]");
        if (xnyunflatRawNode) xnyunflatRawNode.textContent = raw;
        mountUnflat(raw, meta.yunflat);
      }
      if (cfg.key === "unflat" && meta && meta.jsonUnflat) {
        var unflatRawNode = card.querySelector("[data-unflat-raw]");
        if (unflatRawNode) unflatRawNode.textContent = raw;
        mountJsonUnflat(raw, meta.jsonUnflat);
      }
      if (cfg.key === "tree" && meta && meta.jsonTree) {
        var treeRawNode = card.querySelector("[data-json-tree-raw]");
        if (treeRawNode) treeRawNode.textContent = raw;
        mountJsonTree(raw, meta.jsonTree);
      }
      if (cfg.key === "fromcsv" && meta && meta.jsonTable) {
        var jsonMeta = meta.jsonTable;
        card.querySelectorAll("[data-json-field]").forEach(function (el) { el.textContent = jsonMeta.headers[Number(el.dataset.jsonField)]; });
        card.querySelectorAll("[data-json-rename]").forEach(function (el) { var r = jsonMeta.renamed[Number(el.dataset.jsonRename)]; el.textContent = "第 " + (r.index + 1) + " 列：" + r.from + " → " + r.to; });
        var jsonRawNode = card.querySelector("[data-json-raw]"); if (jsonRawNode) jsonRawNode.textContent = raw;
      }
      if (ws.layout === "stack-separated" && meta && meta.csvTable) {
        var csvMeta = meta.csvTable;
        card.querySelectorAll("[data-csv-head]").forEach(function (el) { el.textContent = csvMeta.header[Number(el.dataset.csvHead)]; });
        card.querySelectorAll("[data-csv-cell]").forEach(function (el) { var xy = el.dataset.csvCell.split(":"); el.textContent = csvMeta.rows[Number(xy[0])][Number(xy[1])]; });
        var csvRawNode = card.querySelector("[data-csv-raw]"); if (csvRawNode) csvRawNode.textContent = raw;
        var csvSpecialNode = card.querySelector("[data-csv-special]"); if (csvSpecialNode) csvSpecialNode.textContent = csvMeta.special || raw;
      }
      card.dataset.raw = raw;
      card.dataset.hasResult = "1";
      if(ws.layout==="key-path-list")mountKeyPathRows(raw,0,500);
      renderSwatches(raw);
      renderMeter(raw);
      if (state) state.textContent = "已完成";
      var out = $("out"); if (out) out.textContent = raw;
    }
    function submit(silent) {
      clearTimeout(liveTimer);
      var requestId = ++submitSeq;
      latestSubmit = requestId;
      var key = cfg.key;
      var fn = gen[key];
      if (typeof fn !== "function") { if (requestId === latestSubmit) run.disabled = false; setError("工具实现未加载：" + key); return; }
      var bad = null, badField = null;
      cfg.fields.forEach(function (f) {
        var el = inputs[f.id];
        if (!el) return;
        if (f.required && f.type !== "hidden" && el.value.trim() === "" && !bad) { bad = f.label + "不能为空"; badField = f.id; }
        if (f.type !== "number" && f.type !== "stepper") return;
        if ((el.validity && el.validity.badInput) || (el.value !== "" && isNaN(Number(el.value)))) { bad = f.label + "需要填写数字"; badField = f.id; }
        if (f.min != null && el.value !== "" && Number(el.value) < f.min) { bad = f.label + "不能小于 " + f.min; badField = f.id; }
        if (f.max != null && el.value !== "" && Number(el.value) > f.max) { bad = f.label + "不能大于 " + f.max; badField = f.id; }
        if (bad) return;
        if (f.maxField) {
          var other = inputs[f.maxField];
          if (other && other.value !== "" && el.value !== "" && Number(el.value) > Number(other.value)) {
            var ol = cfg.fields.filter(function (x) { return x.id === f.maxField; })[0];
            bad = f.label + "不能大于 " + (ol ? ol.label : f.maxField);
            badField = f.id;
          }
        }
        if (f.requiredWhen) {
          var dep = inputs[f.requiredWhen.field];
          if (dep && dep.value === f.requiredWhen.value && el.value === "") { bad = f.label + "不能为空"; badField = f.id; }
        }
      });
      if (bad) { if (requestId === latestSubmit) run.disabled = false; setError(bad, badField); return; }
      var input, genOptions = null;
      try {
        var runtimeGlobals = cfg.runtimeGlobals || {};
        Object.keys(runtimeGlobals).forEach(function (name) {
          var spec = runtimeGlobals[name];
          if (!spec || !spec.field || !inputs[spec.field]) return;
          var val = Number(inputs[spec.field].value);
          if (spec.divisor) val = val / Number(spec.divisor);
          window[name] = val;
        });
        input = cfg.composeMode === "values" ? values() : compose(cfg.compose, values(), cfg.composeMode === "raw");
        if (cfg.key === "sort" && input && typeof input === "object") {
          var sortValues = input;
          input = sortValues.value;
          genOptions = { key: sortValues.key || "", direction: sortValues.direction || "asc" };
        }
        if (cfg.key === "clean" && input && typeof input === "object") {
          var cleanValues = input;
          input = cleanValues.value;
          genOptions = { profile: cleanValues.profile || "all" };
        }
        var raw = $("in"); if (raw && (cfg.composeMode !== "values" || cfg.key === "sort" || cfg.key === "clean")) { raw.value = cfg.key === "sort" ? (genOptions.key + "," + genOptions.direction + "\n" + input) : (typeof input === "string" ? input : JSON.stringify(input)); raw.dataset.userEdited = ""; }
        if (msg) msg.textContent = "";
      } catch (e) {
        if (requestId === latestSubmit) {
          setError("运行失败：" + (e && e.message ? e.message : e));
          run.disabled = false;
        }
        return;
      }
      run.disabled = true;
      if (!silent) setLoading();
      if (cfg.genOptions && !genOptions) {
        genOptions = {};
        Object.keys(cfg.genOptions).forEach(function (optionName) {
          var fieldId = cfg.genOptions[optionName];
          if (fieldId === null) genOptions[optionName] = optionName === "mode" ? "form" : true;
          else if (inputs[fieldId]) genOptions[optionName] = inputs[fieldId].value;
        });
      }
      Promise.resolve().then(function () { return genOptions ? fn(input, genOptions) : fn(input); }).then(function (v) {
        if (requestId !== latestSubmit) return;
        if (v && typeof v === "object" && v.__xnError) { setError(String(v), v.__xnField); return; }
        var text = String(v == null ? "" : v);
        if (!((cfg.result && cfg.result.allowPlainOutput)) && isBad(text)) setError(text);
        else setResult(text, v && typeof v === "object" ? v.__xnWarning : "", v && typeof v === "object" ? { decoded: v.__xnDecoded, unresolved: v.__xnUnresolved, bom: v.__xnBom, newline: v.__xnNewline, surrogate: v.__xnSurrogate, csv: v.__xnCsv, zero: v.__xnZero, homo: v.__xnHomo, url: v.__xnUrlSafe, regex: v.__xnRegex, round: v.__xnRound, charset: v.__xnCharset, trim: v.__xnTrim, rmblank: v.__xnRmBlank, blank2one: v.__xnBlankToOne, squeeze: v.__xnSqueeze, quote: v.__xnQuote, unquote: v.__xnUnquote, linenum: v.__xnLineNum, subst: v.__xnSubst, wrap: v.__xnWrap, unique: v.__xnUnique, sort: v.__xnSort, clean: v.__xnClean, keyStats: v.__xnKeyStats, typeStats: v.__xnTypeStats, pathValues: v.__xnPathValues, renameKeys: v.__xnRenameKeys, sortKeys: v.__xnSortKeys, uniq: v.__xnUniq, jsonl: v.__xnJsonl, jsonptr: v.__xnJsonptr, pickKeys: v.__xnPickKeys, dropKeys: v.__xnDropKeys, base64: v.__xnBase64, groupBy: v.__xnGroupBy, aggregate: v.__xnAggregate, jsonpatch: v.__xnJsonPatch, jsonc: v.__xnJsonc, json2ts: v.__xnJson2ts, jsonnum: v.__xnJsonNum, fmt: v.__xnFmt, y2j: v.__xnY2j, j2y: v.__xnJ2y, keycase: v.__xnKeycase, fromenv: v.__xnFromenv, toenv: v.__xnToenv, props: v.__xnProps, toml: v.__xnToml, j2t: v.__xnJ2t, tomd: v.__xnTomd, case: v.__xnCase, width: v.__xnWidth, bytes: v.__xnBytes, punct: v.__xnPunct, denumber: v.__xnDenumber, strip: v.__xnStrip, ini: v.__xnIni, cipher: v.__xnCipher, space: v.__xnSpace, punctCn: v.__xnPunctCn, punctEn: v.__xnPunctEn, urlParts: v.__xnUrlParts, qsRows: v.__xnQsParse, qsBuild: v.__xnQsBuild, urlJoin: v.__xnUrlJoin, urlClean: v.__xnUrlClean, bulk: v.__xnBulk, qsJson: v.__xnQsJson, norm: v.__xnNorm, hosts: v.__xnHosts, toMd: v.__xnToMd, segments: v.__xnSegments, find: v.__xnFind, compare: v.__xnCompare, base: v.__xnBase, resolve: v.__xnResolve, qssort: v.__xnQsSort, qsremove: v.__xnQsRemove, qsmerge: v.__xnQsMerge, slug: v.__xnSlug, urlext: v.__xnUrlExt, urllist: v.__xnUrlList, urlmask: v.__xnUrlMask, urlcheck: v.__xnUrlCheck, formdecode: v.__xnFormDecode, pathParse: v.__xnPathParse, rename: v.__xnRename, slash: v.__xnSlash, size: v.__xnSize, join: v.__xnJoin, glob: v.__xnGlob, ext: v.__xnExt, tree: v.__xnTree, extstat: v.__xnExtStat, rel: v.__xnRel, relcalc: v.__xnRelcalc, renum: v.__xnRenum, sanitize: v.__xnSanitize, natsort: v.__xnNatsort, prefix: v.__xnPrefix, pathcheck: v.__xnPathCheck, dirs: v.__xnDirs, extswap: v.__xnExtSwap, depth: v.__xnDepth, tocsv: v.__xnPathCsv, csvTable: v.__xnCsvTable, jsonTable: v.__xnJsonTable, jsonTree: v.__xnJsonTree, jsonFlat: v.__xnFlat, yflat: v.__xnYFlat, jsonUnflat: v.__xnUnflat, yfmt: v.__xnYFmt, yunflat: v.__xnYUnflat, ycheck: v.__xnYYcheck, yptr: v.__xnYPtr, ydocs: v.__xnYDocs, yschema: v.__xnYSchema, ystats: v.__xnYStats, ymerge: v.__xnYMerge, ydiff: v.__xnYDiff, yquery: v.__xnYQuery, ytoini: v.__xnYToIni, yfromini: v.__xnYFromIni, yfrontmatter: v.__xnYFrontMatter, yjson5: v.__xnYJson5, yydocs2json: v.__xnYYdocs2json, ykeysort: v.__xnYKeysort, ymergepatch: v.__xnYMergePatch, ymultipath: v.__xnYMultiPath, ypatchapply: v.__xnYPatchApply, yptrset: v.__xnYPtrSet, yschema2md: v.__xnYSchema2md, yschema2ts: v.__xnYSchema2ts, sizemap: v.__xnYSizemap, b64e: v.__xnYB64e, urle: v.__xnYUrlE, urld: v.__xnYUrlD, hexe: v.__xnYHexE, hexd: v.__xnYHexD, bine: v.__xnYBinE, bind: v.__xnYBinD, rot13: v.__xnYRot13, caesar: v.__xnYCaesar, morse: v.__xnYMorse, roman: v.__xnYRoman, base32e: v.__xnYB32e, base32d: v.__xnYB32d, base58e: v.__xnYB58e, jsonSchema: v.__xnSchema, sizesum: v.__xnSizeSum, dupbase: v.__xnDupBase, pathUrl: v.__xnPathUrl, pathQuote: v.__xnPathQuote, pathLevelStat: v.__xnPathLevelStat } : null);
      }).catch(function (e) {
        if (requestId === latestSubmit) setError("运行失败：" + (e && e.message ? e.message : e));
      }).then(function () {
        if (requestId === latestSubmit) run.disabled = false;
      });
    }

    cfg.fields.forEach(function (f) {
      var wrap = document.createElement("label");
      wrap.className = "form-field" + (f.type === "number" ? " is-number" : "") + (f.multiline ? " is-wide" : "");
      wrap.setAttribute("for", "ff_" + f.id);
      var cap = document.createElement("span");
      cap.className = "field-label";
      cap.textContent = f.label;
      wrap.appendChild(cap);
      var el;
      if (f.type === "stepper") {
        var sbox = document.createElement("div");
        sbox.className = "stepper";
        var minus = document.createElement("button");
        minus.type = "button";
        minus.className = "step-btn";
        minus.textContent = "−";
        minus.setAttribute("aria-label", "减少" + f.label);
        var plus = document.createElement("button");
        plus.type = "button";
        plus.className = "step-btn";
        plus.textContent = "+";
        plus.setAttribute("aria-label", "增加" + f.label);
        var num = document.createElement("input");
        num.type = "number";
        num.id = "ff_" + f.id;
        num.name = f.id;
        num.value = f.default != null ? f.default : "";
        num.inputMode = "decimal";
        if (f.min != null) num.min = f.min;
        if (f.max != null) num.max = f.max;
        if (f.step != null) num.step = f.step;
        if (f.placeholder) num.placeholder = f.placeholder;
        function stepOnce(dir) {
          var cur = Number(num.value);
          if (isNaN(cur)) cur = Number(f.default) || 0;
          var st = Number(f.step) || 1;
          var nv = cur + dir * st;
          if (f.min != null) nv = Math.max(Number(f.min), nv);
          if (f.max != null) nv = Math.min(Number(f.max), nv);
          num.value = String(Math.round(nv * 100) / 100);
          num.dispatchEvent(new Event("input", { bubbles: true }));
        }
        minus.addEventListener("click", function () { stepOnce(-1); });
        plus.addEventListener("click", function () { stepOnce(1); });
        sbox.appendChild(minus); sbox.appendChild(num); sbox.appendChild(plus);
        wrap.appendChild(sbox);
        inputs[f.id] = num;
        root.appendChild(wrap);
        num.addEventListener("input", updatePreview);
        num.addEventListener("change", updatePreview);
        num.addEventListener("keydown", function (e) {
          if (e.key === "Enter") { e.preventDefault(); submit(); }
        });
        return;
      }
      if (f.type === "segment") {
        var box = document.createElement("div");
        box.className = "segment";
        box.setAttribute("role", "radiogroup");
        box.setAttribute("aria-label", f.label);
        var hidden = document.createElement("input");
        hidden.type = "hidden";
        hidden.id = "ff_" + f.id;
        hidden.name = f.id;
        var opts = (f.options || []).map(function (o) {
          return typeof o === "string" ? { value: o, label: o } : o;
        });
        hidden.value = f.default != null ? f.default : (opts[0] || { value: "" }).value;
        inputs[f.id] = hidden;
        box.appendChild(hidden);
        var segButtons = [];
        function syncSeg() {
          segButtons.forEach(function (x) {
            var on = x.dataset.value === hidden.value;
            x.classList.toggle("active", on);
            x.setAttribute("aria-checked", on ? "true" : "false");
            x.tabIndex = on ? 0 : -1;
          });
        }
        function chooseSeg(index, moveFocus) {
          if (!segButtons.length) return;
          var next = (index + segButtons.length) % segButtons.length;
          var b = segButtons[next];
          hidden.value = b.dataset.value;
          syncSeg();
          updatePreview();
          if (moveFocus) b.focus();
          if (ws.live) scheduleLive();
        }
        opts.forEach(function (o, index) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "segment-btn" + (o.value === hidden.value ? " active" : "");
          b.textContent = o.label;
          b.dataset.value = o.value;
          b.setAttribute("role", "radio");
          b.setAttribute("aria-checked", o.value === hidden.value ? "true" : "false");
          b.tabIndex = o.value === hidden.value ? 0 : -1;
          b.addEventListener("click", function () { chooseSeg(index, false); });
          b.addEventListener("keydown", function (e) {
            var current = segButtons.indexOf(document.activeElement);
            if (current < 0) current = index;
            var next = null;
            if (e.key === "ArrowRight" || e.key === "ArrowDown") next = current + 1;
            else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = current - 1;
            else if (e.key === "Home") next = 0;
            else if (e.key === "End") next = segButtons.length - 1;
            if (next == null) return;
            e.preventDefault();
            chooseSeg(next, true);
          });
          segButtons.push(b);
          box.appendChild(b);
        });
        syncers[f.id] = syncSeg;
        wrap.appendChild(box);
        root.appendChild(wrap);
        return;
      }
      if (f.type === "select") {
        el = document.createElement("select");
        var selOpts = (f.options || []).map(function (o) {
          return typeof o === "string" ? { value: o, label: o } : o;
        });
        selOpts.forEach(function (o) {
          var op = document.createElement("option");
          op.value = o.value; op.textContent = o.label == null ? o.value : o.label; el.appendChild(op);
        });
        el.value = f.default != null ? f.default : ((selOpts[0] || { value: "" }).value);
      } else {
        if (f.type === "text" && f.multiline) {
          el = document.createElement("textarea");
          el.rows = f.rows || 4;
        } else {
          el = document.createElement("input");
          el.type = f.type === "number" ? "number" : (f.type === "date" ? "date" : (f.type === "time" ? "time" : "text"));
        }
        var dv = defaultValue(f);
        if (dv !== "") el.value = dv;
        if (f.placeholder) el.placeholder = f.placeholder;
        if (f.min != null) el.min = f.min;
        if (f.max != null) el.max = f.max;
        if (f.step != null) el.step = f.step;
      }
      el.id = "ff_" + f.id;
      el.name = f.id;
      inputs[f.id] = el;
      wrap.appendChild(el);
      root.appendChild(wrap);
      el.addEventListener("input", updatePreview);
      el.addEventListener("change", updatePreview);
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && (el.tagName !== "TEXTAREA" || e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); }
      });
    });

    var presets = $("presets");
    if (presets && cfg.presets) {
      cfg.presets.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "chip preset-chip";
        b.textContent = p.label;
        b.addEventListener("click", function () {
          Object.keys(p.values || {}).forEach(function (k) {
            if (inputs[k]) inputs[k].value = p.values[k];
          });
          syncAll();
          updatePreview();
          submit(false);
        });
        presets.appendChild(b);
      });
    }

    if (ws.live) {
      Object.keys(inputs).forEach(function (k) {
        var el = inputs[k];
        if (!el || !el.addEventListener) return;
        el.addEventListener("input", scheduleLive);
        el.addEventListener("change", scheduleLive);
      });
    }

    run.addEventListener("click", function () { submit(false); });
    if (reset) reset.addEventListener("click", function () {
      cfg.fields.forEach(function (f) {
        if (!inputs[f.id]) return;
        inputs[f.id].value = defaultValue(f);
      });
      syncAll();
      var raw = $("in"); if (raw) { raw.dataset.userEdited = ""; if (cfg.key === "sort") raw.value = (inputs.key ? inputs.key.value : "") + "," + (inputs.direction ? inputs.direction.value : "asc") + "\n" + (inputs.value ? inputs.value.value : ""); else if (cfg.key === "clean") raw.value = inputs.value ? inputs.value.value : ""; }
      updatePreview();
      if (ws.live || ws.initialRun) submit(true); else setEmpty();
      if (msg) msg.textContent = "已重置";
    });
    card.addEventListener("click", function (event) {
      var target = event.target;
      var keyCopy=target&&target.closest?target.closest("[data-keypath-copy]"):null;
      if(keyCopy&&card.contains(keyCopy)){
        var idx=Number(keyCopy.getAttribute("data-keypath-copy"));
        var rawLines=(card.dataset.raw||"").split("\n"),at=-1,seen=0;
        for(var li=0;li<rawLines.length;li++){if(rawLines[li]===""&&li<4){at=li+1;break}}
        var path=at>=0?rawLines[at+idx]:"";
        if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(path).then(function(){if(msg)msg.textContent="已复制该行"}).catch(function(){if(msg)msg.textContent="复制失败"})}else if(msg)msg.textContent="复制不可用";
        return;
      }
      var jsonDiffMore=target&&target.closest?target.closest("[data-jsondiff-more]"):null;
      if(jsonDiffMore&&card.contains(jsonDiffMore)){appendJsonDiffRows();return}
      var moreButton=target&&target.closest?target.closest("#keypathMore"):null;
      if(moreButton&&card.contains(moreButton)){
        var list=card.querySelector(".keypath-list"),rendered=Number(list?.dataset.rendered||0);
        mountKeyPathRows(card.dataset.raw||"",rendered,1000);
        return;
      }
      var levelButton = target && target.closest ? target.closest("[data-level-copy]") : null;
      if (levelButton && card.contains(levelButton)) {
        var levelText = card.querySelector(".ws-pathlevels")?.dataset.tsv || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(levelText).then(function () { if (msg) msg.textContent = "已复制"; })
            .catch(function () { if (msg) msg.textContent = "复制失败"; });
        } else if (msg) msg.textContent = "复制不可用";
        return;
      }
      var pathquoteButton = target && target.closest ? target.closest("[data-pathquote-copy]") : null;
      if (pathquoteButton && card.contains(pathquoteButton)) {
        var pathquoteText = pathquoteButton.closest(".pathquote-row")?.querySelector(".pathquote-output code")?.textContent || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pathquoteText).then(function () { if (msg) msg.textContent = "已复制"; })
            .catch(function () { if (msg) msg.textContent = "复制失败"; });
        } else if (msg) msg.textContent = "复制不可用";
        return;
      }
      var fileurlButton = target && target.closest ? target.closest("[data-fileurl-copy]") : null;
      if (fileurlButton && card.contains(fileurlButton)) {
        var fileurlCode = fileurlButton.closest(".fileurl-primary-card")?.querySelector(".fileurl-primary");
        var fileurlText = fileurlCode ? fileurlCode.textContent : "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(fileurlText).then(function () { if (msg) msg.textContent = "已复制"; })
            .catch(function () { if (msg) msg.textContent = "复制失败"; });
        } else if (msg) msg.textContent = "复制不可用";
        return;
      }
      var cipherButton = target && target.closest ? target.closest("[data-cipher-copy]") : null;
      var slashButton = target && target.closest ? target.closest("[data-slash-copy]") : null;
      if (slashButton && card.contains(slashButton)) {
        var slashKind = slashButton.dataset.slashCopy;
        var slashCode = slashButton.closest(".slash-card")?.querySelector("pre code");
        var slashText = slashCode ? slashCode.textContent : "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(slashText).then(function () { if (msg) msg.textContent = "已复制 " + (slashKind === "unix" ? "Unix" : "Windows"); })
            .catch(function () { if (msg) msg.textContent = "复制失败"; });
        } else if (msg) msg.textContent = "复制不可用";
        return;
      }
      var qsrmButton = target && target.closest ? target.closest("[data-qsrm-copy]") : null;
      if (qsrmButton && card.contains(qsrmButton)) {
        var qsrmCode = qsrmButton.closest(".qsrm-card")?.querySelector(".qsrm-url code");
        var qsrmText = qsrmCode ? qsrmCode.textContent : "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(qsrmText).then(function () { if (msg) msg.textContent = "已复制 URL"; })
            .catch(function () { if (msg) msg.textContent = "复制失败"; });
        } else if (msg) msg.textContent = "复制不可用";
        return;
      }
      var baseButton = target && target.closest ? target.closest("[data-base-copy]") : null;
      if (baseButton && card.contains(baseButton)) {
        var baseCode = baseButton.closest(".base-card")?.querySelector(".base-url code");
        var baseText = baseCode ? baseCode.textContent : "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(baseText).then(function () { if (msg) msg.textContent = "已复制基准"; })
            .catch(function () { if (msg) msg.textContent = "复制失败"; });
        } else if (msg) msg.textContent = "复制不可用";
        return;
      }
      var normButton = target && target.closest ? target.closest("[data-norm-copy]") : null;
      if (normButton && card.contains(normButton)) {
        var normCode = normButton.closest(".norm-card")?.querySelector(".norm-text code");
        var normText = normCode ? normCode.textContent : "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(normText).then(function () { if (msg) msg.textContent = "已复制规范化 URL"; })
            .catch(function () { if (msg) msg.textContent = "复制失败"; });
        } else if (msg) msg.textContent = "复制不可用";
        return;
      }
      var cleanButton = target && target.closest ? target.closest("[data-clean-copy]") : null;
      if (cleanButton && card.contains(cleanButton)) {
        var cleanCode = cleanButton.closest(".clean-card")?.querySelector(".clean-text code");
        var cleanText = cleanCode ? cleanCode.textContent : "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(cleanText).then(function () { if (msg) msg.textContent = "已复制净化 URL"; })
            .catch(function () { if (msg) msg.textContent = "复制失败"; });
        } else if (msg) msg.textContent = "复制不可用";
        return;
      }
      var qsButton = target && target.closest ? target.closest("[data-qsbuild-copy]") : null;
      if (qsButton && card.contains(qsButton)) {
        var queryCode = qsButton.closest(".qb-card")?.querySelector(".qb-text code");
        var query = queryCode ? queryCode.textContent : "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(query).then(function () { if (msg) msg.textContent = "已复制查询串"; })
            .catch(function () { if (msg) msg.textContent = "复制失败"; });
        } else if (msg) msg.textContent = "复制不可用";
        return;
      }
      var button = cipherButton;
      if (!button || !card.contains(button)) return;
      var code = button.closest(".cipher-card")?.querySelector(".cipher-text code");
      var text = code ? code.textContent : "";
      var label = button.getAttribute("data-cipher-label") || "变换";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = "已复制 " + label; })
          .catch(function () { if (msg) msg.textContent = "复制失败"; });
      } else if (msg) msg.textContent = "复制不可用";
    });
    if (copy) copy.addEventListener("click", function () {
      var rawText = card.dataset.raw || "";
      var text = ws.copyRaw ? rawText : rawText.trim();
      if (!text && !(rawText === "" && card.dataset.hasResult === "1")) { if (msg) msg.textContent = "还没有结果"; return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { if (msg) msg.textContent = "已复制"; })
          .catch(function () { if (msg) msg.textContent = "复制失败"; });
      } else if (msg) msg.textContent = "复制不可用";
    });
    var raw = $("in");
    if (raw) raw.addEventListener("input", function () { raw.dataset.userEdited = "1"; });

    updatePreview();
    if (ws.live && liveComplete()) submit(true);
    else if (ws.initialRun) submit(true);
    else setEmpty();
  }

  window.XN_TOOL_FORM = { init: init };
})();
