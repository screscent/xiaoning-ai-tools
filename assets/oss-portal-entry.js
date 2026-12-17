/* GitHub 统一门户 OSS preview 入口；无外部请求、不写存储。 */
(function () {
  "use strict";
  if (window.__XN_OSS_PORTAL_ENTRY__) return;
  window.__XN_OSS_PORTAL_ENTRY__ = true;
  var params = new URLSearchParams(window.location.search);
  var config = window.OSS_PORTAL_CONFIG || {};
  var preview = params.get("oss_preview") === "1";
  var visible = preview || config.public_nav === true;
  if (visible) {
    document.querySelectorAll("[data-oss-preview-only]").forEach(function (node) {
      // public_nav 只控制可见性；hidden 表单字段仅在真实 preview 下启用，避免绕过搜索灰度。
      if (node.matches("input[type=hidden]") && !preview) return;
      node.hidden = false;
      if (node.matches("input[type=hidden]")) node.disabled = false;
    });
  }

  function preservePreview(root) {
    if (!preview) return;
    document.querySelectorAll("a[href]").forEach(function (anchor) {
      if (anchor.hasAttribute("data-no-preview") || anchor.hasAttribute("data-oss-related-key") || anchor.closest("#list")) return;
      var href = anchor.getAttribute("href");
      if (!href || /^(?:mailto:|tel:|javascript:|#)/i.test(href)) return;
      if (/^https?:/i.test(href)) {
        var absolute;
        try { absolute = new URL(href, document.baseURI); } catch (_) { return; }
        if (absolute.origin !== window.location.origin) return;
        if (absolute.pathname.indexOf("/xiaoning-ai-tools/") < 0 && absolute.pathname.indexOf("/oss/") < 0) return;
        absolute.searchParams.set("oss_preview", "1");
        anchor.setAttribute("href", absolute.href);
        return;
      }
      var hashIndex = href.indexOf("#");
      var hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
      var base = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
      var queryIndex = base.indexOf("?");
      var path = queryIndex >= 0 ? base.slice(0, queryIndex) : base;
      if (!path || /\/assets\//.test(path) || (path.indexOf(".") >= 0 && !/\.html?$/i.test(path))) return;
      var query = new URLSearchParams(queryIndex >= 0 ? base.slice(queryIndex + 1) : "");
      if (query.get("oss_preview") === "1") return;
      query.set("oss_preview", "1");
      anchor.setAttribute("href", path + "?" + query.toString() + hash);
    });
  }

  function syncSearchPlaceholder() {
    var input = document.querySelector("[data-portal-search-input]");
    if (!input) return;
    input.placeholder = preview || config.public_nav === true
      ? input.getAttribute("data-placeholder-all")
      : input.getAttribute("data-placeholder-tools");
  }

  function start() {
    syncSearchPlaceholder();
    if (!preview) return;
    document.documentElement.setAttribute("data-oss-preview", "1");
    preservePreview(document);
    if ("MutationObserver" in window) {
      var scheduled = false;
      var observer = new MutationObserver(function () {
        if (scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(function () {
          scheduled = false;
          preservePreview(document);
        });
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
