(function () {
  var key = (window.TOOL_PAGE && window.TOOL_PAGE.key) || document.body.getAttribute("data-tool");
  var gen = window.TOOLSET_GEN || {};
  var input = document.getElementById("in");
  var out = document.getElementById("out");
  var msg = document.getElementById("msg");
  var run = document.getElementById("run");
  var copy = document.getElementById("copy");

  function doRun() {
    var f = gen[key];
    if (typeof f !== "function") {
      msg.textContent = "工具实现未加载：" + key;
      return;
    }
    try {
      var r = f(input.value);
      if (r && typeof r.then === "function") {
        r.then(function (v) { out.textContent = String(v); msg.textContent = ""; })
         .catch(function (e) { msg.textContent = "运行失败：" + e.message; });
      } else {
        out.textContent = String(r);
        msg.textContent = "";
      }
    } catch (e) {
      out.textContent = "";
      msg.textContent = "运行失败：" + e.message;
    }
  }

  if (run) run.addEventListener("click", doRun);
  if (copy) copy.addEventListener("click", function () {
    var text = out.textContent || "";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { msg.textContent = "已复制"; })
        .catch(function () { msg.textContent = "复制失败"; });
    } else {
      msg.textContent = "复制不可用";
    }
  });
  if (input) input.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") doRun();
  });
})();
