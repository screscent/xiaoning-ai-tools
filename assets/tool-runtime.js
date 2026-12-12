(function () {
  var key = (window.TOOL_PAGE && window.TOOL_PAGE.key) || document.body.getAttribute("data-tool");
  var gen = window.TOOLSET_GEN || {};
  var input = document.getElementById("in");
  var out = document.getElementById("out");
  var msg = document.getElementById("msg");
  var run = document.getElementById("run");
  var copy = document.getElementById("copy");

  function setOut(text,isError) {
    if (!out) return;
    out.textContent = String(text == null ? "" : text);
    out.classList.toggle("is-error", !!isError);
    if (isError) out.setAttribute("role", "alert");
    else out.removeAttribute("role");
  }
  function render(r) {
    setOut(r, r && typeof r === "object" && r.__xnError);
    msg.textContent = "";
  }
  function doRun() {
    var f = gen[key];
    if (typeof f !== "function") {
      msg.textContent = "工具实现未加载：" + key;
      return;
    }
    try {
      var r = f(input.value);
      if (r && typeof r.then === "function") {
        r.then(render)
         .catch(function (e) { setOut("", false); msg.textContent = "运行失败：" + (e && e.message ? e.message : e); });
      } else {
        render(r);
      }
    } catch (e) {
      setOut("", false);
      msg.textContent = "运行失败：" + (e && e.message ? e.message : e);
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
