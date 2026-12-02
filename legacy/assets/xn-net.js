/* 网络与域名速查合集页增强（仅 rdyh2c4t4r 引用） */
(function () {
  "use strict";
  if (window.__XN_NET__) return;
  window.__XN_NET__ = true;

  function txt(el) { return (el.textContent || "").trim(); }

  /* ---------- tab 当前态 ---------- */
  function markTabs() {
    if (!location.hash) {
      try { location.hash = "#/dns"; } catch (e) {}
    }
    var hash = (location.hash || "").replace(/^#\//, "") || "dns";
    var links = document.querySelectorAll('#root a[href^="#/"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var target = (a.getAttribute("href") || "").slice(2);
      a.classList.add("xn-net-tab");
      var on = target === hash;
      a.classList.toggle("is-on", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    var bar = document.getElementById("xn-net-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "xn-net-bar";
      bar.className = "xn-net-bar";
      document.body.appendChild(bar);
    }
    if (bar.children.length !== links.length) {
      bar.innerHTML = "";
      for (var k = 0; k < links.length; k++) {
        var b = document.createElement("a");
        b.href = links[k].getAttribute("href");
        b.textContent = ("0" + (k + 1)).slice(-2) + " " + txt(links[k]);
        bar.appendChild(b);
      }
    }
    [].slice.call(bar.children).forEach(function (b, k) {
      b.classList.toggle("on", (b.getAttribute("href") || "").slice(2) === hash);
    });
  }

  function updateAll() {
    if (!document.getElementById("root")) return;
    markTabs();
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; try { updateAll(); } catch (e) {} }, 200);
  }

  function boot() {
    var root = document.getElementById("root");
    if (!root) { setTimeout(boot, 300); return; }
    updateAll();
    new MutationObserver(schedule).observe(root, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class"]
    });
    window.addEventListener("hashchange", function () { setTimeout(function () { try { markTabs(); } catch (e) {} }, 120); });
    setInterval(function () { try { markTabs(); } catch (e) {} }, 1500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
