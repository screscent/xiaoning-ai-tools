/* 小凝 AI 工具集 · 图像工具运行时（文件输入 + canvas 输出） */
(function () {
  var files = [];

  function el(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c];
    });
  }

  function readFile(f) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res({ name: f.name, src: String(r.result) }); };
      r.onerror = function () { rej(new Error("读取失败：" + f.name)); };
      r.readAsDataURL(f);
    });
  }

  window.XN_IMAGE_TOOL = {
    init: function (cfg) {
      var pick = el("pick"), file = el("file"), run = el("run");
      var msg = el("msg"), fname = el("fname"), results = el("results"), params = el("imgParams");
      if (!pick || !file || !run || !msg || !results) return;
      var paramInput = null;
      var runSeq = 0, latestRun = 0;
      var readSeq = 0, latestRead = 0;
      if (cfg.params && cfg.params.label) {
        var p = cfg.params;
        var wrap = document.createElement("label");
        wrap.className = "img-field";
        var cap = document.createElement("span");
        cap.textContent = p.label;
        var input = document.createElement("input");
        input.type = p.k === "p" ? "text" : "number";
        input.value = p.default || "";
        if (p.min != null) input.min = p.min;
        if (p.max != null) input.max = p.max;
        if (p.step) input.step = p.step;
        input.id = "imgParam";
        wrap.appendChild(cap); wrap.appendChild(input);
        params.appendChild(wrap);
        paramInput = input;
      }
      pick.addEventListener("click", function () { file.click(); });
      file.addEventListener("change", function () {
        var fs = [].slice.call(file.files || []);
        if (!fs.length) return;
        var big = fs.filter(function (f) { return f.size > 10485760; })[0];
        if (big) { msg.textContent = "图片超过 10MB：" + big.name; return; }
        var readId = ++readSeq;
        latestRead = readId;
        Promise.all(fs.map(readFile)).then(function (list) {
          if (readId !== latestRead) return;
          latestRun = ++runSeq;
          files = list;
          fname.textContent = list.length + " 张 · 首张 " + list[0].name;
          msg.textContent = "";
          results.innerHTML = "";
        }).catch(function (e) {
          if (readId !== latestRead) return;
          msg.textContent = e.message;
        });
      });
      run.addEventListener("click", function () {
        var fn = (window.TOOLSET_GEN || {})[cfg.key];
        if (!fn) { msg.textContent = "工具实现未加载"; return; }
        if (!files.length) { msg.textContent = "请先选择图片"; return; }
        var runId = ++runSeq;
        latestRun = runId;
        msg.textContent = "处理中…";
        results.innerHTML = "";
        var param = paramInput ? paramInput.value : "";
        var chain = Promise.resolve();
        files.forEach(function (it) {
          chain = chain.then(function () {
            return Promise.resolve().then(function () { return fn({ src: it.src, param: param }); }).then(function (v) {
              if (runId !== latestRun) return;
              var card = document.createElement("div");
              card.className = "img-card";
              if (cfg.workspace && typeof v === "string") {
                var lines = v.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
                var rows = lines.map(function (line) {
                  var i = line.indexOf(":");
                  return i < 0 ? null : [line.slice(0, i).trim(), line.slice(i + 1).trim()];
                }).filter(Boolean);
                var note = "";
                if (!rows.length && cfg.workspace.list) {
                  var noteIdx = lines.findIndex(function (x) { return x.charAt(0) === "（"; });
                  if (noteIdx >= 0) { note = lines[noteIdx]; }
                  var files = lines.filter(function (x, idx) { return idx !== noteIdx; });
                  rows = files.map(function (x, idx) { return ["文件 " + (idx + 1), x]; });
                }
                var aria = rows.map(function (r) { return r[0] + " " + r[1]; }).join("，") + (note ? "，" + note : "");
                card.className = "img-card img-card-ws";
                card.innerHTML = '<img class="img-preview" src="' + it.src + '" alt="' + esc(it.name) + '">' +
                  '<div class="img-meta" role="img" aria-label="' + esc(aria) + '">' +
                  rows.map(function (r) {
                    return '<div class="img-meta-row"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>';
                  }).join("") + "</div>" +
                  '<p class="img-name">' + esc(it.name) + (note ? " · " + esc(note) : "") + "</p>";
              } else if (cfg.workspace && v && v.dataUrl) {
                var outKB = Math.round(v.dataUrl.length * 0.75 / 1024);
                var srcKB = Math.round(it.src.length * 0.75 / 1024);
                var qNum = Number(param);
                var qShow = Math.max(1, Math.min(100, qNum || 80));
                var baseName = v.name;
                var dlName = (it.name.replace(/\.[^.]+$/, "") || "img") + "_" + baseName;
                var pRaw = cfg.workspace.paramLabel ? (param !== "" ? param : (cfg.workspace.paramFallback || "默认")) : qShow;
                var qRow = paramInput ? '<div class="img-meta-row"><span>' + esc(cfg.workspace.paramLabel || "质量") + '</span><b>' + esc(pRaw) + "</b></div>" : "";
                var dlLabel = /\.png$/i.test(baseName) ? "下载 PNG" : /\.webp$/i.test(baseName) ? "下载 WebP" : "下载 JPEG";
                var outAria = "输出 " + baseName + (paramInput ? "，" + (cfg.workspace.paramLabel || "质量") + " " + pRaw : "") + "，估算体积 ~" + outKB + " KB，原图体积 ~" + srcKB + " KB";
                card.className = "img-card img-card-ws img-card-out";
                card.innerHTML = '<img class="img-preview" src="' + v.dataUrl + '" alt="' + esc(baseName) + '">' +
                  '<div class="img-meta" role="img" aria-label="' + esc(outAria) + '">' +
                  '<div class="img-meta-row"><span>输出文件</span><b>' + esc(baseName) + "</b></div>" +
                  qRow +
                  '<div class="img-meta-row"><span>估算体积</span><b>~' + esc(outKB) + " KB</b></div>" +
                  '<div class="img-meta-row"><span>原图体积</span><b>~' + esc(srcKB) + " KB</b></div>" +
                  "</div>" +
                  '<a class="img-download" download="' + esc(dlName) + '" href="' + v.dataUrl + '">' + esc(dlLabel) + "</a>";
              } else if (v && v.dataUrl) {
                var base = (it.name.replace(/\.[^.]+$/, "") || "img");
                var dn = base + "_" + v.name;
                card.innerHTML = '<img src="' + v.dataUrl + '" alt="结果">' +
                  '<p>' + esc(it.name) + " → " + esc(v.name) + "</p>" +
                  '<a download="' + esc(dn) + '" href="' + v.dataUrl + '">下载</a>';
              } else {
                card.innerHTML = "<p>" + esc(it.name) + "</p><pre>" + esc(v) + "</pre>";
              }
              results.appendChild(card);
            }).catch(function (e) {
              if (runId !== latestRun) return;
              var card = document.createElement("div");
              card.className = "img-card";
              card.innerHTML = "<p>" + esc(it.name) + "</p><pre>失败：" + esc(e.message) + "</pre>";
              results.appendChild(card);
            });
          });
        });
        chain.then(function () { if (runId === latestRun) msg.textContent = "完成"; });
      });
    }
  };
})();
