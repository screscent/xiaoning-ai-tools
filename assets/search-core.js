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
    return list.map(function (x) { return { x: x, s: score(x, q) }; })
      .filter(function (o) { return o.s > 0; })
      .sort(function (a, b) { return b.s - a.s || (a.x.n || "").length - (b.x.n || "").length; })
      .map(function (o) { return o.x; });
  }
  g.XN_SEARCH = { score: score, rank: rank };
})(typeof window !== "undefined" ? window : globalThis);
