/* JSON 工具集实现（IA v3 试点，首批 10 个工具） */
function jsonFmt(s) { try { return JSON.stringify(JSON.parse(s), null, 2); } catch (e) { return "解析失败：" + e.message; } }
function jsonMin(s) { try { return JSON.stringify(JSON.parse(s)); } catch (e) { return "解析失败：" + e.message; } }
function jsonLint(s) { try { JSON.parse(s); return "有效 JSON｜长度 " + s.length; } catch (e) { return "无效：" + e.message; } }
function jsonEsc(s) { return JSON.stringify(s); }
function jsonKeys(s) {
  try {
    const o = JSON.parse(s), out = [];
    (function w(v, p) {
      if (v && typeof v === "object") {
        for (const k of Object.keys(v)) {
          const q = p ? p + "." + k : k;
          out.push(q);
          w(v[k], q);
        }
      }
    })(o, "");
    return out.length ? out.join("\n") : "(无键)";
  } catch (e) { return "解析失败：" + e.message; }
}
function jsonFlat(s) {
  let o; try { o = JSON.parse(s); } catch (e) { return "JSON 解析失败：" + e.message; }
  const out = {};
  const walk = (v, p) => {
    if (v && typeof v === "object") { for (const k of Object.keys(v)) walk(v[k], p ? p + "." + k : k); }
    else out[p] = v;
  };
  walk(o, "");
  return JSON.stringify(out, null, 2);
}
function jsonUnflat(s) {
  let o; try { o = JSON.parse(s); } catch (e) { return "JSON 解析失败：" + e.message; }
  const out = {};
  for (const k of Object.keys(o)) {
    const parts = k.split(".");
    let cur = out;
    for (let i = 0; i < parts.length - 1; i++) {
      if (typeof cur[parts[i]] !== "object" || cur[parts[i]] === null) cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = o[k];
  }
  return JSON.stringify(out, null, 2);
}
function jsonKeysort(s) {
  let o; try { o = JSON.parse(s); } catch (e) { return "JSON 解析失败：" + e.message; }
  const sort = (v) => {
    if (Array.isArray(v)) return v.map(sort);
    if (v && typeof v === "object") {
      const out = {};
      Object.keys(v).sort().forEach(k => { out[k] = sort(v[k]); });
      return out;
    }
    return v;
  };
  return JSON.stringify(sort(o), null, 2);
}
function jxUniq(s) {
  let v;
  try { v = JSON.parse(String(s)); } catch (e) { return "JSON 解析失败：" + e.message; }
  if (!Array.isArray(v)) return "请输入 JSON 数组";
  const seen = new Set(), out = [];
  v.forEach(x => {
    const k = x && typeof x === "object" ? JSON.stringify(x) : String(x);
    if (seen.has(k)) return;
    seen.add(k);
    out.push(x);
  });
  return "去重 " + (v.length - out.length) + " / " + v.length + " 项\n" + JSON.stringify(out, null, 2);
}
function jxNumSafe(s) {
  let o; try { o = JSON.parse(String(s)); } catch (e) { return "JSON 解析失败：" + e.message; }
  const issues = [];
  const walk = (v, p) => {
    if (typeof v === "number") {
      if (Number.isInteger(v) && !Number.isSafeInteger(v)) issues.push(p + ": " + v + "（超出安全整数）");
      return;
    }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, p + "[" + i + "]")); return; }
    if (v && typeof v === "object") { for (const k of Object.keys(v)) walk(v[k], (p ? p + "." : "") + k); }
  };
  walk(o, "$");
  return issues.length ? ("不安全数值 " + issues.length + " 处\n" + issues.join("\n")) : "未发现超出安全范围的整数（±2^53-1）";
}
window.TOOLSET_GEN = {
  fmt: jsonFmt, min: jsonMin, lint: jsonLint, esc: jsonEsc, keys: jsonKeys,
  flat: jsonFlat, unflat: jsonUnflat, sortkeys: jsonKeysort, uniq: jxUniq, jsonnum: jxNumSafe
};
