/* GitHub 统一门户 OSS preview 入口；无外部请求、不写存储。 */
(function () {
  "use strict";
  var params = new URLSearchParams(window.location.search);
  var config = window.OSS_PORTAL_CONFIG || {};
  var preview = params.get("oss_preview") === "1";
  var visible = preview || config.public_nav === true;
  if (!visible) return;
  document.querySelectorAll("[data-oss-preview-only]").forEach(function (node) {
    // public_nav 只控制可见性；hidden 表单字段仅在真实 preview 下启用，避免绕过搜索灰度。
    if (node.matches("input[type=hidden]") && !preview) return;
    node.hidden = false;
    if (node.matches("input[type=hidden]")) node.disabled = false;
  });
  if (preview) {
    document.querySelectorAll("a[data-oss-preview-link]").forEach(function (anchor) {
      var href = anchor.getAttribute("href");
      if (!href || /^https?:/i.test(href)) return;
      var separator = href.indexOf("?") >= 0 ? "&" : "?";
      anchor.setAttribute("href", href.split("?")[0] + separator + "oss_preview=1");
    });
  }
  if (preview) document.documentElement.setAttribute("data-oss-preview", "1");
})();
