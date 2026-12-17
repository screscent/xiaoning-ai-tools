/* 小凝 AI 工具集 · 搜索排序核心（页面与 Top1 校验共用） */
(function (g) {
  function text(x) {
    return [x.n, x.d, x.tn, x.k].join(" ").toLowerCase();
  }
  function score(x, q) {
    if (!q) return 1;
    var n = (x.n || "").toLowerCase(), d = (x.d || "").toLowerCase(),
        tn = (x.tn || "").toLowerCase(), k = (x.k || "").toLowerCase();
    if (n === q) return 100;
    if (n.indexOf(q) === 0) return 80;
    if (n.indexOf(q) >= 0) return 60;
    if (k.indexOf(q) >= 0) return 45;
    if (d.indexOf(q) >= 0) return 30;
    if (tn.indexOf(q) >= 0) return 20;
    return 0;
  }
  function tokenScore(x, tokens) {
    var haystack = text(x);
    if (!tokens.length || !tokens.every(function (token) { return haystack.indexOf(token) >= 0; })) return 0;
    var n = (x.n || "").toLowerCase();
    var matched = tokens.filter(function (token) { return n.indexOf(token) >= 0 || (x.k || "").toLowerCase().indexOf(token) >= 0; }).length;
    return 12 + matched * 3;
  }
  function repoFamily(x) {
    var u = "/" + String(x.u || "").replace(/^\//, "");
    if (x.type !== "oss" || !x.u || (u.indexOf("/oss/l/") < 0 && u.indexOf("#oss-lib-") < 0)) return "";
    var value = String(x.module || x.k || x.n || "").toLowerCase().replace(/^https?:\/\/(?:www\.)?/, "");
    value = value.split(/\s+/).find(function (part) { return part.indexOf("/") >= 0; }) || value;
    var parts = value.split("/").filter(Boolean);
    var host = parts.length > 2 && parts[0].indexOf(".") >= 0 ? parts.shift() : "github.com";
    return host + "/" + parts.slice(0, 2).join("/");
  }
  function rank(list, q) {
    if (!q) return list.slice();
    var query = String(q).toLowerCase().trim();
    var rows = list.map(function (x, i) {
      var direct = score(x, query);
      return { x: x, s: direct, direct: direct, i: i };
    });
    // 每类结果独立判断：工具已有整串结果时不改变其排序；OSS 整串不足时可回退分词。
    var tokens = query.split(/[\s\/_.\-]+/).filter(Boolean);
    var hasDirect = { tool: false, oss: false };
    rows.forEach(function (o) { if (o.s > 0 && hasDirect[o.x.type] !== undefined) hasDirect[o.x.type] = true; });
    rows = rows.map(function (o) {
      if (o.s > 0 || hasDirect[o.x.type] || tokens.length < 2) return o;
      return { x: o.x, s: tokenScore(o.x, tokens), direct: 0, i: o.i, tokenFallback: true };
    });
    var positive = rows.filter(function (o) { return o.s > 0; });
    var families = {};
    positive.forEach(function (o) {
      var family = repoFamily(o.x);
      if (!family) return;
      if (!families[family]) families[family] = [];
      families[family].push(o);
    });
    Object.keys(families).forEach(function (family) {
      var group = families[family];
      var hasBuilt = group.some(function (o) { return o.x.built === true; });
      if (!hasBuilt) return;
      var bestScore = Math.max.apply(null, group.map(function (o) { return o.s; }));
      group.forEach(function (o) {
        // 同仓版本/别名：已建说明书在分差不超过一个主要匹配档时优先。
        // 只作用于同 repo family，不跨库提升，也不改写任何查询或名称。
        if (o.x.built === true && bestScore - o.s <= 25) o.s = bestScore + 6;
        else if (o.x.built !== true && bestScore - o.s <= 25) o.s -= 4;
      });
    });
    return positive.sort(function (a, b) {
      if (b.s !== a.s) return b.s - a.s;
      if (typeof a.x.built === "boolean" && typeof b.x.built === "boolean" && a.x.built !== b.x.built) {
        return a.x.built ? -1 : 1;
      }
      return (a.x.n || "").length - (b.x.n || "").length || a.i - b.i;
    }).map(function (o) { return o.x; });
  }
  g.XN_SEARCH = { score: score, rank: rank, _tokenScore: tokenScore, _repoFamily: repoFamily };
})(typeof window !== "undefined" ? window : globalThis);
