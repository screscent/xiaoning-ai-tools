/* OSS R001：原生、无外部请求；事件委托处理复制、目录筛选和轻量搜索。 */
(function () {
  "use strict";

  var scriptNode = document.querySelector('script[src*="assets/oss-search.js"]');
  var rootPrefix = scriptNode ? scriptNode.getAttribute("src").replace(/assets\/oss-search\.js.*$/, "") : "";

  function resultUrl(path) {
    var url = new URL(rootPrefix + "oss/" + path, document.baseURI);
    if (new URLSearchParams(window.location.search).get("oss_preview") === "1") {
      url.searchParams.set("oss_preview", "1");
    }
    return url.href;
  }

  function initRelated(index) {
    var built = {};
    index.forEach(function (entry) {
      if (entry.type === "lib" && entry.built && entry.id) built[entry.id] = entry;
    });
    document.querySelectorAll("a[data-oss-related-key]").forEach(function (anchor) {
      var entry = built[anchor.getAttribute("data-oss-related-key")];
      if (!entry) return;
      anchor.href = resultUrl(entry.url);
      anchor.removeAttribute("target");
      anchor.removeAttribute("rel");
      anchor.setAttribute("data-oss-enhanced", "internal");
      var small = anchor.closest("li")?.querySelector("small");
      if (small) small.textContent = "查看说明书";
    });
  }

  function setCopyStatus(button, message, isError) {
    var status = document.getElementById("oss-copy-status");
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("is-error", Boolean(isError));
    if (button) {
      var original = button.getAttribute("data-copy-label") || button.textContent;
      button.setAttribute("data-copy-label", original);
      button.textContent = isError ? "手动复制" : "已复制";
      window.setTimeout(function () { button.textContent = original; }, 1800);
    }
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var copied = false;
    try { copied = document.execCommand("copy"); } catch (error) { copied = false; }
    area.remove();
    return copied;
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) { /* 继续使用本地选区兜底。 */ }
    }
    return fallbackCopy(text);
  }

  document.addEventListener("click", function (event) {
    var copyButton = event.target.closest("[data-copy]");
    if (copyButton) {
      var text = copyButton.getAttribute("data-copy") || "";
      copyText(text).then(function (ok) {
        setCopyStatus(copyButton, ok ? "已复制安装命令。" : "复制失败，请手动选择命令文本后复制。", !ok);
      });
      return;
    }
    var reset = event.target.closest("[data-oss-filter-reset]");
    if (reset) {
      var pageInput = document.querySelector("[data-oss-filter]");
      if (pageInput) {
        pageInput.value = "";
        pageInput.dispatchEvent(new Event("input", { bubbles: true }));
        pageInput.focus();
      }
    }
  });

  function initFilter(input) {
    var container = document.getElementById(input.getAttribute("aria-controls"));
    if (!container) return;
    var status = document.getElementById("oss-filter-status");
    var empty = document.getElementById("oss-filter-empty");
    var cards = Array.prototype.slice.call(container.querySelectorAll(".oss-lib-card"));

    function apply() {
      var query = input.value.trim().toLowerCase();
      var visible = 0;
      cards.forEach(function (card) {
        var haystack = (card.getAttribute("data-oss-search-text") || card.textContent).toLowerCase();
        var show = !query || haystack.indexOf(query) !== -1;
        card.hidden = !show;
        if (show) visible += 1;
      });
      Array.prototype.forEach.call(container.querySelectorAll(".oss-scenario-group"), function (group) {
        var shownInGroup = group.querySelectorAll('.oss-lib-card:not([hidden])').length;
        group.hidden = query !== "" && shownInGroup === 0;
      });
      if (status) status.textContent = query ? "显示 " + visible + " / " + cards.length + " 个库" : "共 " + cards.length + " 个库";
      if (empty) empty.hidden = visible !== 0;
    }
    input.addEventListener("input", apply);
    apply();
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-oss-filter]"), initFilter);

  function initSearch(form) {
    var input = document.getElementById("oss-search-input");
    var results = document.getElementById("oss-search-results");
    var status = document.getElementById("oss-search-status");
    if (!input || !results) return;
    var index = Array.isArray(window.OSS_SEARCH_INDEX) ? window.OSS_SEARCH_INDEX : [];

    function render(query) {
      var tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
      results.replaceChildren();
      if (!tokens.length) {
        results.hidden = true;
        if (status) status.textContent = "输入库名、模块、分类或场景关键词；也可直接从下方分类浏览。";
        return;
      }
      var matches = index.filter(function (entry) {
        var haystack = [entry.name, entry.desc, entry.module, entry.type].join(" ").toLowerCase();
        return tokens.every(function (token) { return haystack.indexOf(token) !== -1; });
      }).slice(0, 8);
      results.hidden = false;
      if (status) status.textContent = "找到 " + matches.length + " 条结果" + (matches.length === 8 ? "（仅显示前 8 条）" : "");
      if (!matches.length) {
        var empty = document.createElement("div");
        empty.className = "oss-search-empty";
        var title = document.createElement("strong");
        title.textContent = "暂未找到已建说明书或分类。";
        var guide = document.createElement("p");
        guide.textContent = "可尝试更短的库名、模块或分类关键词；也可按分类浏览全部条目，未建说明书的库会定位到具体卡片。";
        var link = document.createElement("a");
        link.href = "#oss-categories";
        link.textContent = "浏览全部分类 ↓";
        empty.appendChild(title);
        empty.appendChild(guide);
        empty.appendChild(link);
        results.appendChild(empty);
        return;
      }
      matches.forEach(function (entry) {
        var anchor = document.createElement("a");
        anchor.className = "oss-search-result";
        anchor.href = resultUrl(entry.url);
        var name = document.createElement("strong");
        var type = entry.type === "lib" ? (entry.built ? "已建库说明书" : "库目录条目") : entry.type === "category" ? "技术分类" : "使用场景";
        name.textContent = entry.name + " · " + type;
        var desc = document.createElement("span");
        desc.textContent = entry.desc || entry.module || "";
        anchor.appendChild(name);
        anchor.appendChild(desc);
        results.appendChild(anchor);
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      render(input.value.trim());
    });
    input.addEventListener("input", function () {
      if (input.value.trim()) render(input.value.trim());
      else render("");
    });
  }

  var searchIndex = Array.isArray(window.OSS_SEARCH_INDEX) ? window.OSS_SEARCH_INDEX : [];
  initRelated(searchIndex);
  var searchForm = document.getElementById("oss-search-form");
  if (searchForm) initSearch(searchForm);
})();
