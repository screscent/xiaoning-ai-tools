/* 小凝 AI 工具集 · 搜索排序核心（页面与 Top1 校验共用） */
(function (g) {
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
  function rank(list, q) {
    if (!q) return list.slice();
    return list.map(function (x, i) { return { x: x, s: score(x, q), i: i }; })
      .filter(function (o) { return o.s > 0; })
      .sort(function (a, b) {
        if (b.s !== a.s) return b.s - a.s;
        // OSS entries expose `built`; tools do not. Only break exact ties
        // within the OSS result set, without promoting relevance scores.
        if (typeof a.x.built === "boolean" && typeof b.x.built === "boolean" && a.x.built !== b.x.built) {
          return a.x.built ? -1 : 1;
        }
        return (a.x.n || "").length - (b.x.n || "").length || a.i - b.i;
      })
      .map(function (o) { return o.x; });
  }
  g.XN_SEARCH = { score: score, rank: rank };
})(typeof window !== "undefined" ? window : globalThis);
