
const TOOLS=[{"key": "y2j", "name": "YAML 转 JSON", "desc": "支持映射/列表/标量/注释，可选单行输出", "impl": "yaml2json"}, {"key": "j2y", "name": "JSON 转 YAML", "desc": "对象/数组 → 两空格缩进 YAML", "impl": "json2yaml"}, {"key": "fmt", "name": "YAML 格式化", "desc": "重排缩进，统一为两空格", "impl": "yamlFmt"}, {"key": "flat", "name": "JSON 扁平化", "desc": "嵌套对象 → 点号键，便于比对/入库", "impl": "jsonFlat"}, {"key": "unflat", "name": "JSON 展开", "desc": "点号键 → 嵌套对象", "impl": "jsonUnflat"}, {"key": "ycheck", "name": "YAML 校验与结构统计", "desc": "校验语法并统计键数/列表数/最大深度", "impl": "yamlCheck"}, {"key": "ptr", "name": "JSON Pointer 查询", "desc": "选择路径查询 JSON 节点（RFC 6901）", "impl": "jsonPtr"}, {"key": "keysort", "name": "JSON 键名排序", "desc": "递归按字母序重排键，便于 diff 比对", "impl": "jsonKeysort"}, {"key": "toenv", "name": "JSON 转 .env", "desc": "嵌套对象扁平化为 KEY=VALUE", "impl": "jxEnv"}, {"key": "fromenv", "name": ".env 转 JSON", "desc": "解析 KEY=VALUE 与引号，类型推断", "impl": "envJx"}, {"key": "docs", "name": "YAML 多文档拆分", "desc": "按 --- 拆分并列出每个文档摘要", "impl": "yamlDocs"}, {"key": "schema", "name": "JSON Schema 简易校验", "desc": "校验 type/required/enum 子集（Schema 与数据分区填写）", "impl": "jsonSchemaCheck"}, {"key": "props", "name": ".properties 与 JSON 互转", "desc": "key=value ↔ JSON，支持注释与类型推断", "impl": "propsJx"}, {"key": "stats", "name": "JSON 结构统计", "desc": "键数/数组数/叶子/最大深度/原文字节", "impl": "jsonStats"}, {"key": "merge", "name": "JSON 深合并", "desc": "两段对象递归合并、数组拼接（分区填写）", "impl": "jsonMerge"}, {"key": "diff", "name": "JSON 结构差异", "desc": "按路径列出新增/删除/变更（分区填写）", "impl": "jsonDiff"}, {"key": "query", "name": "JSON 转查询串", "desc": "扁平化为 a=1&b.c=2 并做 URL 编码", "impl": "jsonQuery"}, {"key": "toini", "name": "JSON 转 INI", "desc": "顶层对象作节，其余标量归入 [default]", "impl": "json2ini"}, {"key": "fromini", "name": "INI 转 JSON", "desc": "节转嵌套对象，数字与布尔自动识别", "impl": "ini2json"}, {"key": "tomd", "name": "JSON 转 Markdown 大纲", "desc": "递归输出嵌套列表，对象键加粗", "impl": "json2md"}, {"key": "toml", "name": "TOML ↔ JSON", "desc": "按首字符自动判定方向；支持 [section] 与数组", "impl": "tomlConv"}, {"key": "frontmatter", "name": "Markdown front matter", "desc": "提取 --- 之间的 YAML 为 JSON；输入 JSON 则生成 front matter", "impl": "frontMatter"}, {"key": "json5", "name": "JSON5 转标准 JSON", "desc": "去注释、尾逗号，单引号与无引号键转标准 JSON", "impl": "json5Conv"}, {"key": "ydocs2json", "name": "YAML 多文档转 JSON", "desc": "--- 分隔的多个 YAML → JSON 数组", "impl": "yamlDocsJson"}, {"key": "schema2ts", "name": "Schema 转 TypeScript", "desc": "JSON Schema → interface/type", "impl": "schemaToTs"}, {"key": "schema2md", "name": "Schema 转字段表", "desc": "JSON Schema → Markdown 字段表", "impl": "schemaToMd"}, {"key": "multipath", "name": "批量路径取值", "desc": "多路径 + JSON → 每个路径的值", "impl": "jsonMultiPath"}, {"key": "keycase", "name": "键名风格转换", "desc": "camel/snake/kebab/pascal + JSON → 递归键名转换", "impl": "jsonKeyCase"}, {"key": "sizemap", "name": "键体积占比", "desc": "JSON → 顶层键字节数与占比", "impl": "jsonSizeMap"}, {"key": "mergepatch", "name": "生成 Merge Patch", "desc": "两份 JSON + --- → RFC 7386 补丁", "impl": "jsonMergePatch"}, {"key": "patchapply", "name": "应用 JSON Patch", "desc": "JSON + Patch 数组 → 应用后的 JSON", "impl": "jsonPatchApply"}, {"key": "json2table", "name": "JSON 数组转表格", "desc": "对象数组 → Markdown 表格（表头并集）", "impl": "jsonToTable"}, {"key": "ptrset", "name": "按路径设置/删除", "desc": "set/remove + JSON Pointer → 修改 JSON", "impl": "jsonPtrSet"}];

function hexD(s){const a=s.trim().replace(/\s+/g,'').match(/.{1,2}/g)||[];return new TextDecoder().decode(new Uint8Array(a.map(h=>parseInt(h,16))))}
function binE(s){return [...new TextEncoder().encode(s)].map(b=>b.toString(2).padStart(8,'0')).join(' ')}
function binD(s){const a=s.trim().split(/\s+/).filter(Boolean);return new TextDecoder().decode(new Uint8Array(a.map(b=>parseInt(b,2))))}
function rot13(s){return s.replace(/[a-zA-Z]/g,c=>String.fromCharCode((c<='Z'?90:122)>=(c=c.charCodeAt(0)+13)?c:c-26))}
function caesar(s){return s.replace(/[a-zA-Z]/g,c=>{const b=c<='Z'?65:97;return String.fromCharCode((c.charCodeAt(0)-b+3)%26+b)})}
const MORSE={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.'};
function morseE(s){return s.toUpperCase().split('').map(c=>c===' '?'/':(MORSE[c]||'')).filter(Boolean).join(' ')}
function romanE(s){const n=parseInt(s.trim());if(!n||n<1||n>3999)return '(请输入 1~3999)';const m=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let x=n,r='';for(const [v,sym] of m){while(x>=v){r+=sym;x-=v}}return r}
function romanD(s){const map={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};let t=s.toUpperCase().trim(),n=0;for(let i=0;i<t.length;i++){const c=map[t[i]]||0,d=map[t[i+1]]||0;n+=c<d?-c:c}return n||'(无效罗马数字)'}
function uuid(){return crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==='x'?r:(r&0x3|0x8)).toString(16)})}
function tsInfo(s){const t=s.trim();const n=/^\d+$/.test(t)?Number(t):NaN;if(isNaN(n)){const d=new Date(t);if(isNaN(d))return '(无法解析)';return `秒: ${Math.floor(d.getTime()/1000)}\n毫秒: ${d.getTime()}\nISO: ${d.toISOString()}`}const ms=t.length>=13?n:n*1000;const d=new Date(ms);return `ISO: ${d.toISOString()}\n本地: ${d.toLocaleString('zh-CN')}\n秒: ${Math.floor(ms/1000)}`}
function jsonUnesc(s){try{return JSON.parse(s)}catch(e){return '(无效 JSON 字符串)'}}
function htmlEsc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function htmlUnesc(s){const d=document.createElement('textarea');d.innerHTML=s;return d.value}
function numEntE(s){return [...s].map(c=>'&#'+c.codePointAt(0)+';').join('')}
function numEntD(s){return s.replace(/&#x([0-9a-fA-F]+);/g,(m,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(m,d)=>String.fromCodePoint(+d))}
const ENT_MAP={'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;',' ':'&nbsp;','©':'&copy;','®':'&reg;','€':'&euro;','£':'&pound;','¥':'&yen;','×':'&times;','÷':'&divide;'};
function entLookup(s){const t=s.trim();if(!t)return '';if(ENT_MAP[t])return t+' → '+ENT_MAP[t];const e=Object.keys(ENT_MAP).find(k=>ENT_MAP[k]===t);if(e)return t+' → '+e;return '未收录：'+t}
const SYM_CAT={
 箭头:'← ↑ → ↓ ↔ ↕ ⇒ ⇔ ⇐ ⇑ ⇓ ➜ ➤ ▲ ▼ ◀ ▶',
 勾选:'✓ ✔ ✗ ✘ ☑ ☒ ● ○ ■ □ ◆ ◇ ★ ☆ ♥ ♡',
 数学:'± × ÷ ≠ ≤ ≥ ≈ ∞ ∑ ∏ √ ∫ ∂ ∆ π ° ′ ″ ‰',
 货币:'¥ $ € £ ₩ ₹ ₽ ¢ ₪ ₺',
 标点:'… — – · • ※ § ¶ † ‡ « » “ ” ‘ ’',
 其他:'© ® ™ ☎ ✉ ♂ ♀ ☀ ☁ ☂ ☃ ⚡ ⌘ ⌥ ⇧ ⌃'
};
function entSym(s){
  const t=String(s).trim(),keys=Object.keys(SYM_CAT);
  if(!t)return keys.map(k=>k+'：'+SYM_CAT[k]).join('\n');
  const hit=keys.filter(k=>k.includes(t)||SYM_CAT[k].includes(t));
  return hit.length?hit.map(k=>k+'：'+SYM_CAT[k]).join('\n'):'未找到「'+t+'」，可试：'+keys.join(' / ');
}
function cssEsc(s){
  const t=String(s).trim();
  if(!t)return '输入字符或 CSS 转义（如 \\2713）';
  if(/^\\[0-9a-fA-F]{1,6}/.test(t)){
    const out=t.replace(/\\([0-9a-fA-F]{1,6})\s?/g,(m,h)=>String.fromCodePoint(parseInt(h,16)));
    return '解码: '+out+'\n码点: '+[...out].map(c=>'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')).join(' ');
  }
  const cps=[...t].map(c=>'\\'+c.codePointAt(0).toString(16).toUpperCase());
  return 'CSS 转义: '+cps.join(' ')+'\n写法示例: content: "'+cps.join('')+'";';
}
// ===== 实体补充（emoji 面板 / 空白规范化 / 实体统计）=====
const EMOJI_CAT={
 表情:'😀 😂 🤣 😊 😍 🤔 😅 😭 😡 🥳 😴 🤯',
 手势:'👍 👎 👏 🙏 👌 ✌️ 🤝 💪 👋 🫡',
 物品:'💻 📱 ⌨️ 🖱️ 📦 📄 🔧 🔑 💡 📌',
 自然:'☀️ 🌙 ⭐ 🔥 ❄️ 🌈 ☁️ 🌊 🌱 🌸',
 符号:'✅ ❌ ⚠️ ❓ ❗ ⏰ 📅 🔔 🎯 🚀'
};
function emojiPanel(s){
  const t=String(s).trim();
  const keys=Object.keys(EMOJI_CAT);
  if(!t)return keys.map(k=>k+'：'+EMOJI_CAT[k]).join('\n');
  const hit=keys.filter(k=>k.includes(t)||EMOJI_CAT[k].includes(t));
  return hit.length?hit.map(k=>k+'：'+EMOJI_CAT[k]).join('\n'):'未找到「'+t+'」，可试：'+keys.join(' / ');
}
function nbspNorm(s){
  const t=String(s);
  const nb=(t.match(/&nbsp;|\u00A0/g)||[]).length;
  const out=t.replace(/&nbsp;|\u00A0/g,' ').replace(/[ \t]+/g,' ').replace(/ *\n */g,'\n');
  return '替换不换行空格 '+nb+' 处\n\n'+out;
}
function entCount(s){
  const t=String(s);
  const named=t.match(/&[a-zA-Z][a-zA-Z0-9]{1,31};/g)||[];
  const num=t.match(/&#x?[0-9a-fA-F]+;/g)||[];
  const m=new Map();
  [...named,...num].forEach(e=>m.set(e,(m.get(e)||0)+1));
  if(!m.size)return '未发现 HTML 实体';
  const rows=[...m.entries()].sort((a,b)=>b[1]-a[1]);
  return '实体共 '+(named.length+num.length)+' 个（命名 '+named.length+' / 数字 '+num.length+'）\n'+
    rows.slice(0,15).map(([k,v])=>k+' ×'+v).join('\n');
}
function html2text(s){
  let t=String(s);
  t=t.replace(/<(script|style)[\s\S]*?<\/\1>/gi,'');
  t=t.replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li|h[1-6]|tr)>/gi,'\n').replace(/<[^>]+>/g,'');
  t=t.replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
  t=t.replace(/&#x([0-9a-fA-F]+);/g,(m,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(m,d)=>String.fromCodePoint(+d));
  return t.replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim()||'(空)';
}
function pctOf(s){const a=s.split('/').map(x=>Number(x.trim()));if(a.length<2||!a[1]||isNaN(a[0])||isNaN(a[1]))return '请输入 a/b，如 25/200';return (a[0]/a[1]*100).toFixed(2)+'%'}
function discPrice(s){const a=s.split(/[,，]/).map(x=>Number(x.trim()));if(a.length<2||isNaN(a[0])||isNaN(a[1]))return '请输入 原价,折扣，如 200,8';const pay=a[0]*a[1]/10;return '折后 '+pay.toFixed(2)+'（省 '+(a[0]-pay).toFixed(2)+'）'}
function avgMed(s){const a=s.split(/[,，\s]+/).map(Number).filter(x=>!isNaN(x));if(!a.length)return '请输入数字，逗号分隔';const avg=a.reduce((x,y)=>x+y,0)/a.length;const b=[...a].sort((x,y)=>x-y);const m=b.length%2?b[(b.length-1)/2]:(b[b.length/2-1]+b[b.length/2])/2;return '平均 '+avg+'｜中位数 '+m+'｜个数 '+a.length}
function roundN(s){const a=s.split(/[,，]/).map(x=>x.trim());const n=Number(a[0]),d=Number(a[1]||0);if(isNaN(n)||isNaN(d))return '请输入 数字,位数，如 3.14159,2';return n.toFixed(Math.max(0,Math.min(10,d)))}
function thousand(s){const t=s.trim();if(!t)return '';const neg=t.startsWith('-');const x=neg?t.slice(1):t;const p=x.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return (neg?'-':'')+p.join('.')}
// ===== 数字补充（变化率 / 极差统计 / 标准差）=====
function numChange(s){
  const p=String(s).trim().split(/[\s,，]+/).map(Number);
  if(p.length<2||p.some(x=>isNaN(x)))return '格式：原值,新值，如 100,120';
  const a=p[0],b=p[1];
  if(a===0)return '原值为 0，无法计算变化率';
  const ch=(b-a)/Math.abs(a)*100;
  return '原值 '+a+' → 新值 '+b+'\n变化量 '+(b-a)+'\n变化率 '+(ch>=0?'+':'')+ch.toFixed(2)+'%\n'+
    (ch>0?'增长':ch<0?'下降':'持平');
}
function numRangeStat(s){
  const a=String(s).split(/[\s,，]+/).map(Number).filter(x=>!isNaN(x));
  if(!a.length)return '请输入数字，逗号或空格分隔';
  const min=Math.min(...a),max=Math.max(...a);
  const sum=a.reduce((x,y)=>x+y,0);
  return '个数 '+a.length+'\n最小 '+min+'\n最大 '+max+'\n极差 '+(max-min)+'\n合计 '+sum+
    '\n平均 '+(sum/a.length).toFixed(4);
}
function numStd(s){
  const a=String(s).split(/[\s,，]+/).map(Number).filter(x=>!isNaN(x));
  if(a.length<2)return '至少需要 2 个数字';
  const n=a.length,mean=a.reduce((x,y)=>x+y,0)/n;
  const v=a.reduce((x,y)=>x+(y-mean)**2,0);
  return '个数 '+n+'｜平均 '+mean.toFixed(4)+'\n总体标准差 '+Math.sqrt(v/n).toFixed(4)+
    '\n样本标准差 '+Math.sqrt(v/(n-1)).toFixed(4)+'\n方差（总体）'+(v/n).toFixed(4);
}
function rnd(n){const a=new Uint32Array(n);crypto.getRandomValues(a);return a}
function pwGen(s){const n=Math.max(4,Math.min(64,Number(s)||16));const cs='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';return [...rnd(n)].map(x=>cs[x%cs.length]).join('')}
function pinGen(s){const n=Math.max(3,Math.min(12,Number(s)||6));return [...rnd(n)].map(x=>String(x%10)).join('')}
function uuid4(){const b=rnd(4);const h=[...b].map(x=>x.toString(16).padStart(8,'0')).join('');const y=(((parseInt(h.slice(16,20),16)&0x3fff)|0x8000).toString(16)).padStart(4,'0');return h.slice(0,8)+'-'+h.slice(8,12)+'-4'+h.slice(13,16)+'-'+y+'-'+h.slice(20,32)}
function randStr(s){const n=Math.max(1,Math.min(64,Number(s)||10));const cs='abcdefghijklmnopqrstuvwxyz0123456789';return [...rnd(n)].map(x=>cs[x%cs.length]).join('')}
function pwScore(s){if(!s)return '输入密码以评分';let sc=0;if(s.length>=8)sc++;if(s.length>=12)sc++;if(/[a-z]/.test(s)&&/[A-Z]/.test(s))sc++;if(/\d/.test(s))sc++;if(/[^A-Za-z0-9]/.test(s))sc++;return '长度 '+s.length+'｜得分 '+sc+'/5｜'+['很弱','弱','中','强','很强'][Math.min(sc,4)]}
function pwBatch(s){
  const p=String(s).trim().split(/[\s,，]+/);
  const n=Math.max(1,Math.min(50,+p[0]||5)),len=Math.max(8,Math.min(64,+p[1]||16));
  const cs='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
  const out=[];for(let k=0;k<n;k++)out.push([...rnd(len)].map(x=>cs[x%cs.length]).join(''));
  return out.join('\n')+'\n\n共 '+n+' 条｜每条 '+len+' 位';
}
const PW_WORDS=['amber','breeze','cobalt','daisy','ember','frost','glide','harbor','ivory','jolly','kite','lunar','maple','noble','orbit','pearl','quartz','river','spruce','tulip','ultra','vivid','willow','xenon','yonder','zephyr','anchor','bison','cedar','drift'];
function pwPhrase(s){
  const n=Math.max(2,Math.min(8,parseInt(String(s).trim())||4));
  const w=[...rnd(n)].map(x=>PW_WORDS[x%PW_WORDS.length]);
  const phrase=w.join('-');
  return phrase+'\n\n词数 '+n+'｜字符 '+phrase.length+'\n提示：词数越多越易记且组合空间大';
}
function pwWeak(s){
  const t=String(s);if(!t)return '输入密码检测弱模式';
  const hits=[];
  if(/^(?:123|abc|qwe|111|000|888)/i.test(t))hits.push('常见开头序列');
  if(/(.)\1{2,}/.test(t))hits.push('3 个以上重复字符');
  if(/^(?:qwerty|password|admin|letmein|welcome|iloveyou|monkey)/i.test(t))hits.push('常见弱密码');
  if(/^\d+$/.test(t))hits.push('纯数字');
  if(/^[A-Za-z]+$/.test(t))hits.push('纯字母');
  if(t.length<8)hits.push('长度不足 8');
  const types=[/[a-z]/.test(t),/[A-Z]/.test(t),/\d/.test(t),/[^A-Za-z0-9]/.test(t)].filter(Boolean).length;
  if(types<2)hits.push('字符种类 < 2');
  return (hits.length?'⚠ 命中 '+hits.length+' 项：\n- '+hits.join('\n- '):'✓ 未命中常见弱模式')+'\n\n长度 '+t.length+'｜字符种类 '+types+'/4';
}
function pwEntropy(s){
  const t=String(s);
  if(!t)return '输入密码以估算熵';
  let space=0,cls=0;
  if(/[a-z]/.test(t)){space+=26;cls++}
  if(/[A-Z]/.test(t)){space+=26;cls++}
  if(/\d/.test(t)){space+=10;cls++}
  if(/[^A-Za-z0-9]/.test(t)){space+=33;cls++}
  const bits=space?Math.round(t.length*Math.log2(space)):0;
  const level=bits<40?'很弱':bits<60?'弱':bits<80?'中':bits<100?'强':'很强';
  const sec=Math.pow(2,bits)/1e10;
  const human=sec<60?sec.toFixed(1)+' 秒':sec<3600?(sec/60).toFixed(1)+' 分钟':
    sec<86400?(sec/3600).toFixed(1)+' 小时':sec<3.156e7?(sec/86400).toFixed(1)+' 天':(sec/3.156e7).toExponential(2)+' 年';
  return '字符空间 '+space+'（'+cls+' 类）\n熵 '+bits+' bits｜强度 '+level+
    '\n离线暴力（100 亿次/秒）约 '+human+'\n提示：熵按随机生成估算，含词典词或规律时实际更弱';
}
function pwPolicy(s){
  const t=String(s);
  if(!t)return '输入口令以检查策略';
  const rules=[
    ['长度 ≥ 12',t.length>=12],
    ['含小写字母',/[a-z]/.test(t)],
    ['含大写字母',/[A-Z]/.test(t)],
    ['含数字',/\d/.test(t)],
    ['含符号',/[^A-Za-z0-9]/.test(t)],
    ['不含连续重复 3 次',!/(.)\1\1/.test(t)],
    ['不含常见弱词',!/password|admin|123456|qwerty|letmein|iloveyou/i.test(t)]
  ];
  const passed=rules.filter(r=>r[1]).length;
  return '通过 '+passed+'/'+rules.length+(passed===rules.length?' ✓ 符合策略':' ✗ 未通过')+'\n'+
    rules.map(r=>(r[1]?'✓ ':'✗ ')+r[0]).join('\n');
}
function maskAll(s){
  const lines=String(s).split(/\r?\n/);
  if(!lines.filter(x=>x.trim()).length)return '每行一条手机号 / 邮箱 / 身份证 / 银行卡';
  let n=0;
  const out=lines.map(line=>{
    const t=line.trim();
    if(!t)return line;
    if(/^\d{11}$/.test(t)){n++;return maskPhone(t)}
    if(/^\d{17}[\dXx]$/.test(t)){n++;return maskId(t.toUpperCase())}
    if(/^\d{12,19}$/.test(t)){n++;return maskCard(t).split('\n')[0]}
    if(/^[^@\s]+@[^@\s]+$/.test(t)){n++;return maskEmail(t)}
    return line;
  });
  return '脱敏 '+n+' 条\n\n'+out.join('\n');
}
function jsonFmt(s){try{return JSON.stringify(JSON.parse(s),null,2)}catch(e){return '解析失败：'+e.message}}
function jsonMin(s){try{return JSON.stringify(JSON.parse(s))}catch(e){return '解析失败：'+e.message}}
function jsonLint(s){try{JSON.parse(s);return '有效 JSON｜长度 '+s.length}catch(e){return '无效：'+e.message}}
function jsonEsc(s){return JSON.stringify(s)}
function jsonKeys(s){try{const o=JSON.parse(s);const out=[];(function w(v,p){if(v&&typeof v==='object'){for(const k of Object.keys(v)){const q=p?p+'.'+k:k;out.push(q);w(v[k],q)}}})(o,'');return out.length?out.join('\n'):'(无键)'}catch(e){return '解析失败：'+e.message}}
function jxPath(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写路径（如 $.a.b[0] 或 $.*.name），其后为 JSON';
  const path=s.slice(0,i).trim();
  let data;try{data=JSON.parse(s.slice(i+1))}catch(e){return 'JSON 解析失败：'+e.message}
  const segs=(path.replace(/^\$/,'').match(/[^.[\]]+/g)||[]);
  let cur=[data];
  for(const seg of segs){
    const next=[];
    for(const v of cur){
      if(v==null)continue;
      if(seg==='*'){
        if(Array.isArray(v))v.forEach(x=>next.push(x));
        else if(typeof v==='object')Object.keys(v).forEach(k=>next.push(v[k]));
      }else if(Array.isArray(v)){
        if(/^\d+$/.test(seg)&&+seg<v.length)next.push(v[+seg]);
      }else if(typeof v==='object'&&seg in v)next.push(v[seg]);
    }
    cur=next;if(!cur.length)break;
  }
  if(!cur.length)return '未命中：'+path;
  return cur.length===1?JSON.stringify(cur[0],null,2):JSON.stringify(cur,null,2);
}
function jxDiff(s){
  const parts=String(s).split(/\r?\n---\r?\n/);
  if(parts.length<2)return '两份 JSON 之间用单独一行 --- 分隔';
  let a,b;try{a=JSON.parse(parts[0])}catch(e){return '左侧 JSON 解析失败：'+e.message}
  try{b=JSON.parse(parts.slice(1).join('\n---\n'))}catch(e){return '右侧 JSON 解析失败：'+e.message}
  const out=[];
  const tag=v=>Array.isArray(v)?'[数组×'+v.length+']':v===null?'null':typeof v;
  const walk=(x,y,p)=>{
    if(tag(x)!==tag(y)){out.push('~ '+p+': '+JSON.stringify(x)+' → '+JSON.stringify(y));return}
    if(Array.isArray(x)){
      const n=Math.max(x.length,y.length);
      for(let i=0;i<n;i++)walk(x[i],y[i],p+'['+i+']');
      return;
    }
    if(x&&typeof x==='object'){
      const ks=new Set([...Object.keys(x),...Object.keys(y)]);
      ks.forEach(k=>{
        const q=p?p+'.'+k:k;
        if(!(k in y))out.push('- '+q+': '+JSON.stringify(x[k]));
        else if(!(k in x))out.push('+ '+q+': '+JSON.stringify(y[k]));
        else walk(x[k],y[k],q);
      });
      return;
    }
    if(x!==y)out.push('~ '+p+': '+JSON.stringify(x)+' → '+JSON.stringify(y));
  };
  walk(a,b,'$');
  return out.length?out.join('\n')+'\n\n共 '+out.length+' 处差异':'两份 JSON 完全一致';
}
function jxMerge(s){
  const parts=String(s).split(/\r?\n---\r?\n/);
  if(parts.length<2)return '两份 JSON 之间用单独一行 --- 分隔';
  let a,b;try{a=JSON.parse(parts[0])}catch(e){return '左侧 JSON 解析失败：'+e.message}
  try{b=JSON.parse(parts.slice(1).join('\n---\n'))}catch(e){return '右侧 JSON 解析失败：'+e.message}
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const mix=(x,y)=>{
    if(!isObj(x)||!isObj(y))return y;
    const o={...x};
    Object.keys(y).forEach(k=>{o[k]=isObj(o[k])&&isObj(y[k])?mix(o[k],y[k]):y[k]});
    return o;
  };
  return JSON.stringify(mix(a,b),null,2);
}
function jxSort(s){
  const raw=String(s);
  const i=raw.indexOf('\n');
  let key='',dir='asc',body=raw;
  if(i>0){
    const head=raw.slice(0,i).trim();
    if(head&&!/^[\[{]/.test(head)&&/^(?:[^\n]*[,\s])?(asc|desc)?$/i.test(head)){
      const parts=head.split(/[,\s]+/).filter(Boolean);
      if(parts.length&&/^(asc|desc)$/i.test(parts[parts.length-1]))dir=parts.pop().toLowerCase();
      key=parts.join('.');
      body=raw.slice(i+1);
    }
  }
  let o;try{o=JSON.parse(body)}catch(e){return 'JSON 解析失败：'+e.message}
  if(!Array.isArray(o))return '需要一个 JSON 数组（首行可写 键名,asc|desc）';
  const get=(v,k)=>k?k.split('.').reduce((a,b)=>a==null?a:a[b],v):v;
  const cmp=(x,y)=>{
    const a=get(x,key),b=get(y,key);
    if(a==null&&b==null)return 0;
    if(a==null)return 1;
    if(b==null)return -1;
    if(typeof a==='number'&&typeof b==='number')return a-b;
    return String(a).localeCompare(String(b),'zh');
  };
  const out=o.slice().sort((x,y)=>(dir==='desc'?-1:1)*cmp(x,y));
  return '排序 '+out.length+' 条｜'+(key?'键 '+key:'整个元素')+'｜'+dir+'\n\n'+JSON.stringify(out,null,2);
}
function jxClean(s){
  let o;try{o=JSON.parse(String(s))}catch(e){return 'JSON 解析失败：'+e.message}
  const isEmpty=v=>v===null||v===undefined||v===''||(Array.isArray(v)&&v.length===0)||
    (v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===0);
  let removed=0;
  const walk=v=>{
    if(Array.isArray(v))return v.map(walk).filter(x=>{if(isEmpty(x)){removed++;return false}return true});
    if(v&&typeof v==='object'){
      const o2={};
      for(const k of Object.keys(v)){
        const x=walk(v[k]);
        if(isEmpty(x)){removed++;continue}
        o2[k]=x;
      }
      return o2;
    }
    return v;
  };
  const out=walk(o);
  return '清理空值 '+removed+' 处\n\n'+JSON.stringify(out,null,2)+
    '\n\n提示：null / 空字符串 / 空数组 / 空对象均会被移除';
}
function jxKeysStats(s){
  let o;try{o=JSON.parse(String(s))}catch(e){return 'JSON 解析失败：'+e.message}
  const arr=Array.isArray(o)?o:[o];
  if(!arr.length)return '(空数组)';
  if(arr.some(x=>!x||typeof x!=='object'||Array.isArray(x)))return '需要对象或对象数组';
  const cnt=new Map(),types=new Map();
  for(const row of arr){
    for(const k of Object.keys(row)){
      cnt.set(k,(cnt.get(k)||0)+1);
      const t=row[k]===null?'null':Array.isArray(row[k])?'array':typeof row[k];
      if(!types.has(k))types.set(k,new Set());
      types.get(k).add(t);
    }
  }
  const rows=[...cnt.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  return '共 '+arr.length+' 条对象｜键 '+rows.length+' 个\n'+
    rows.map(([k,v])=>k+': 出现 '+v+'/'+arr.length+'｜缺失 '+(arr.length-v)+'｜类型 '+[...(types.get(k)||[])].join('/')).join('\n');
}
// ===== JSON 三补充（类型分布 / 路径取值 / 键批量改名）=====
function jxTypeStats(s){
  let o;try{o=JSON.parse(String(s))}catch(e){return 'JSON 解析失败：'+e.message}
  const c={object:0,array:0,string:0,number:0,boolean:0,null:0};
  const walk=v=>{
    if(v===null){c.null++;return}
    if(Array.isArray(v)){c.array++;v.forEach(walk);return}
    if(typeof v==='object'){c.object++;Object.values(v).forEach(walk);return}
    c[typeof v]++;
  };
  walk(o);
  const total=Object.values(c).reduce((a,b)=>a+b,0);
  return '节点总数 '+total+'\n'+
    Object.entries(c).map(([k,v])=>k+': '+v+'（'+(total?(v/total*100).toFixed(1):'0.0')+'%）').join('\n');
}
function jxPathValues(s){
  let o;try{o=JSON.parse(String(s))}catch(e){return 'JSON 解析失败：'+e.message}
  const out=[];
  const walk=(v,p)=>{
    if(v&&typeof v==='object'){
      if(Array.isArray(v))v.forEach((x,i)=>walk(x,p+'['+i+']'));
      else Object.keys(v).forEach(k=>walk(v[k],p?p+'.'+k:k));
    }else out.push((p||'(root)')+' = '+JSON.stringify(v));
  };
  walk(o,'');
  if(!out.length)return '无叶子节点';
  return out.slice(0,60).join('\n')+(out.length>60?'\n…':'')+'\n\n共 '+out.length+' 个叶子';
}
function jxRenameKeys(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写映射（old=new），其后 JSON';
  const map={};
  for(const pair of String(s).slice(0,i).split(/[,，]/)){
    const k=pair.indexOf('=');
    if(k>0)map[pair.slice(0,k).trim()]=pair.slice(k+1).trim();
  }
  const cnt=Object.keys(map).length;
  if(!cnt)return '首行格式：旧键=新键，逗号分隔';
  let o;try{o=JSON.parse(String(s).slice(i+1))}catch(e){return 'JSON 解析失败：'+e.message}
  let n=0;
  const walk=v=>{
    if(Array.isArray(v))return v.map(walk);
    if(v&&typeof v==='object'){
      const out={};
      for(const k of Object.keys(v)){
        let nk=k;
        if(map[k]){nk=map[k];n++}
        out[nk]=walk(v[k]);
      }
      return out;
    }
    return v;
  };
  return JSON.stringify(walk(o),null,2)+'\n\n改名 '+n+' 处';
}
// ===== JSON 补充（键名排序 / 数组去重 / JSONL 互转）=====
function jxSortKeys(s){
  let v;
  try{v=JSON.parse(String(s))}catch(e){return 'JSON 解析失败：'+e.message}
  const walk=o=>{
    if(Array.isArray(o))return o.map(walk);
    if(o&&typeof o==='object'){
      const r={};
      Object.keys(o).sort().forEach(k=>{r[k]=walk(o[k])});
      return r;
    }
    return o;
  };
  return JSON.stringify(walk(v),null,2);
}
function jxUniq(s){
  let v;
  try{v=JSON.parse(String(s))}catch(e){return 'JSON 解析失败：'+e.message}
  if(!Array.isArray(v))return '请输入 JSON 数组';
  const seen=new Set(), out=[];
  v.forEach(x=>{
    const k=x&&typeof x==='object'?JSON.stringify(x):String(x);
    if(seen.has(k))return;
    seen.add(k);
    out.push(x);
  });
  return '去重 '+(v.length-out.length)+' / '+v.length+' 项\n'+JSON.stringify(out,null,2);
}
function jxJsonl(s){
  const t=String(s).trim();
  if(!t)return '输入 JSON 数组或 JSON Lines';
  if(t.startsWith('[')){
    let v;
    try{v=JSON.parse(t)}catch(e){return 'JSON 解析失败：'+e.message}
    if(!Array.isArray(v))return '请输入 JSON 数组';
    return 'JSON → JSON Lines（'+v.length+' 行）\n'+v.map(x=>JSON.stringify(x)).join('\n');
  }
  const rows=t.split(/\r?\n/).filter(x=>x.trim());
  const arr=[];
  for(let i=0;i<rows.length;i++){
    try{arr.push(JSON.parse(rows[i]))}
    catch(e){return '第 '+(i+1)+' 行解析失败：'+e.message}
  }
  return 'JSON Lines → JSON（'+arr.length+' 项）\n'+JSON.stringify(arr,null,2);
}
function jxToCsv(s){
  let o;try{o=JSON.parse(s)}catch(e){return 'JSON 解析失败：'+e.message}
  const arr=Array.isArray(o)?o:[o];
  if(!arr.length)return '(空数组)';
  if(arr.some(x=>!x||typeof x!=='object'||Array.isArray(x)))return '需要对象或对象数组';
  const flat=arr.map(x=>{
    const out={};
    const walk=(v,p)=>{if(v&&typeof v==='object'){for(const k of Object.keys(v))walk(v[k],p?p+'.'+k:k)}else out[p]=v==null?'':String(v)};
    walk(x,'');return out;
  });
  const header=[...new Set(flat.flatMap(x=>Object.keys(x)))];
  const esc=v=>/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
  return [header.join(',')].concat(flat.map(r=>header.map(h=>esc(r[h]===undefined?'':r[h])).join(','))).join('\n')
    +'\n\n共 '+flat.length+' 行 / '+header.length+' 列';
}
function csvToJx(s){
  const lines=String(s).split(/\r?\n/).filter(x=>x.trim()!=='');
  if(lines.length<2)return '需要表头 + 至少一行数据';
  const split=l=>{const out=[];let cur='',q=false;for(let i=0;i<l.length;i++){const c=l[i];if(c==='"'){if(q&&l[i+1]==='"'){cur+='"';i++}else q=!q}else if(c===','&&!q){out.push(cur);cur=''}else cur+=c}out.push(cur);return out.map(x=>x.trim())};
  const header=split(lines[0]);
  const conv=v=>/^-?\d+(\.\d+)?$/.test(v)?Number(v):(v==='true'?true:v==='false'?false:(v===''?null:v));
  const rows=lines.slice(1).map(l=>{const c=split(l);const o={};header.forEach((h,i)=>{o[h]=conv(c[i]===undefined?'':c[i])});return o});
  return JSON.stringify(rows,null,2);
}
function jxTree(s){
  let o;try{o=JSON.parse(s)}catch(e){return 'JSON 解析失败：'+e.message}
  const lines=[];
  const walk=(v,d,key)=>{
    const pad='  '.repeat(d),label=key===null?'(root)':key;
    if(Array.isArray(v))lines.push(pad+label+' [array '+v.length+']');
    else if(v&&typeof v==='object')lines.push(pad+label+' {object '+Object.keys(v).length+'}');
    else lines.push(pad+label+' : '+(v===null?'null':typeof v)+' = '+JSON.stringify(v));
    if(v&&typeof v==='object'){
      if(Array.isArray(v))v.slice(0,5).forEach((x,i)=>walk(x,d+1,'['+i+']'));
      else Object.keys(v).slice(0,50).forEach(k=>walk(v[k],d+1,k));
    }
  };
  walk(o,0,null);
  return lines.slice(0,200).join('\n')+'\n\n共 '+lines.length+' 行结构';
}
// ===== JSON 扩展（扁平化 / 还原 / Schema 生成）=====
function jxFlatten(s){
  let o;try{o=JSON.parse(s)}catch(e){return '解析失败：'+e.message}
  const out={};
  const walk=(v,p)=>{
    if(Array.isArray(v)){
      if(!v.length){out[p||'$']=[];return}
      v.forEach((x,i)=>walk(x,p?p+'['+i+']':'['+i+']'));
      return;
    }
    if(v&&typeof v==='object'){
      const ks=Object.keys(v);
      if(!ks.length){out[p||'$']={};return}
      ks.forEach(k=>walk(v[k],p?p+'.'+k:k));
      return;
    }
    out[p||'$']=v;
  };
  walk(o,'');
  return JSON.stringify(out,null,2)+'\n\n共 '+Object.keys(out).length+' 个叶子';
}
function jxUnflatten(s){
  let o;try{o=JSON.parse(s)}catch(e){return '解析失败：'+e.message}
  if(!o||typeof o!=='object'||Array.isArray(o))return '需要扁平对象，如 {"a.b":1}';
  const root={};
  for(const k of Object.keys(o)){
    const parts=String(k).split('.');
    let cur=root;
    parts.forEach((p,i)=>{
      if(i===parts.length-1){cur[p]=o[k];return}
      if(typeof cur[p]!=='object'||cur[p]===null||Array.isArray(cur[p]))cur[p]={};
      cur=cur[p];
    });
  }
  return JSON.stringify(root,null,2);
}
function jxSchema(s){
  let o;try{o=JSON.parse(s)}catch(e){return '解析失败：'+e.message}
  const node=v=>{
    if(Array.isArray(v))return {type:'array',items:v.length?node(v[0]):{}};
    if(v&&typeof v==='object'){
      const props={},required=[];
      for(const k of Object.keys(v)){props[k]=node(v[k]);required.push(k)}
      return {type:'object',properties:props,required};
    }
    const t=v===null?'null':typeof v==='number'?(Number.isInteger(v)?'integer':'number'):typeof v;
    return {type:t};
  };
  const sch=Object.assign({$schema:'https://json-schema.org/draft/2020-12/schema'},node(o));
  return JSON.stringify(sch,null,2)+'\n\n提示：由单条样例推断，字段可选性/格式需人工补充';
}

function reTest(s){const [p,t]=s.split('@@');if(t===undefined)return '格式：pattern@@text';try{const m=t.match(new RegExp(p,'g'));return m?'匹配 '+m.length+' 次：'+m.join(', '):'无匹配'}catch(e){return '正则无效：'+e.message}}
function reExtract(s){const [p,t]=s.split('@@');if(t===undefined)return '格式：pattern@@text';try{return (t.match(new RegExp(p,'g'))||[]).join('\n')||'(无匹配)'}catch(e){return '正则无效：'+e.message}}
function reReplace(s){const a=s.split('@@');if(a.length<3)return '格式：pattern@@替换@@文本';try{return a[2].replace(new RegExp(a[0],'g'),a[1])}catch(e){return '正则无效：'+e.message}}
function reEsc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
function reCount(s){const [p,t]=s.split('@@');if(t===undefined)return '格式：pattern@@text';try{const m=t.match(new RegExp(p,'g'));return '匹配 '+(m?m.length:0)+' 次｜文本长度 '+t.length}catch(e){return '正则无效：'+e.message}}
function reGroups(s){
  const i=s.indexOf('@@');
  if(i<0)return '格式：pattern@@text（可带捕获组 / 命名组）';
  const p=s.slice(0,i),t=s.slice(i+2);
  let re;try{re=new RegExp(p,'g')}catch(e){return '正则无效：'+e.message}
  const rows=[];let n=0;
  for(const m of t.matchAll(re)){
    n++;
    rows.push('#'+n+' 匹配: '+m[0]);
    if(m.groups)Object.keys(m.groups).forEach(k=>rows.push('  '+k+': '+(m.groups[k]??'')));
    m.slice(1).forEach((g,k)=>rows.push('  g'+(k+1)+': '+(g??'')));
    if(n>=50)break;
  }
  return rows.length?rows.join('\n')+'\n\n共 '+n+' 处':'(无匹配)';
}
function rePreview(s){
  const a=s.split('@@');
  if(a.length<3)return '格式：pattern@@替换@@text';
  const [p,rep,t]=a;
  let re;try{re=new RegExp(p,'g')}catch(e){return '正则无效：'+e.message}
  const hits=(t.match(re)||[]).length;
  const rows=[];let changed=0;
  for(const line of t.split(/\r?\n/)){
    if(!new RegExp(p).test(line))continue;
    changed++;
    if(changed<=8){
      rows.push('原: '+line);
      rows.push('新: '+line.replace(new RegExp(p,'g'),rep));
      rows.push('');
    }
  }
  return (rows.length?rows.join('\n'):'(无命中行)')+'\n改动 '+changed+' 行 / '+hits+' 处';
}
function reSplit(s){
  const i=s.indexOf('@@');
  if(i<0)return '格式：pattern@@text';
  const p=s.slice(0,i),t=s.slice(i+2);
  let parts;try{parts=t.split(new RegExp(p))}catch(e){return '正则无效：'+e.message}
  const rows=parts.map(x=>x.trim()).filter(Boolean);
  return rows.length?rows.join('\n')+'\n\n共 '+rows.length+' 段':'(无内容)';
}
const RE_LIB={
 '邮箱':'^[\\w.%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$',
 '手机号':'^1[3-9]\\d{9}$',
 '身份证':'^\\d{17}[\\dXx]$',
 '网址':'^https?:\\/\\/[^\\s]+$',
 'IPv4':'^(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)$',
 '日期':'^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$',
 '时间':'^([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$',
 '中文字符':'[\\u4e00-\\u9fa5]',
 '强密码':'^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$',
 '十六进制颜色':'^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$',
 'HTML 标签':'<\\/?[a-zA-Z][^>]*>',
 '空白行':'^\\s*$'
};
function reLib(s){
  const t=String(s).trim(),keys=Object.keys(RE_LIB);
  if(!t)return keys.map(k=>k+'：'+RE_LIB[k]).join('\n');
  const hit=keys.filter(k=>k.includes(t)||RE_LIB[k].includes(t));
  return hit.length?hit.map(k=>k+'：'+RE_LIB[k]).join('\n'):'未找到「'+t+'」，可试：邮箱 / 手机 / 日期 / 密码 / 颜色';
}
function reRisk(s){
  const p=String(s).trim();
  if(!p)return '输入正则主体（不含首尾斜杠），检测回溯风险';
  const risks=[];
  if(/\([^)]*[+*]\)[+*]/.test(p))risks.push('嵌套量词（如 (a+)+）易灾难性回溯');
  if(/\(\.\*\)[+*]/.test(p))risks.push('(.*)+ 形式易灾难性回溯');
  if(/(?<!\\)\.\*/.test(p)&&!/\(\?/.test(p))risks.push('未转义 . 配合 * 匹配范围较大');
  if(/\|.*\|/.test(p))risks.push('多分支交替，建议加锚点或改用字符类');
  if(/\[[^\]]*[+*][^\]]*\]/.test(p))risks.push('字符类内出现 +/*（多为字面量，可能非本意）');
  if(!/[\^$]/.test(p))risks.push('未使用 ^ 或 $ 锚点，匹配范围可能过大');
  return (risks.length?'⚠ 风险 '+risks.length+' 项：\n- '+risks.join('\n- '):'✓ 未发现常见回溯风险')+'\n\n长度 '+p.length+'｜提示：最终请在目标文本上实测耗时';
}
function reFlags(s){
  const t=String(s).trim().toLowerCase();
  const F={g:'全局匹配（找全部）',i:'忽略大小写',m:'多行：^ $ 匹配每行',s:'dotAll：. 匹配换行',u:'Unicode 模式',y:'粘性匹配（从 lastIndex 起）'};
  if(!t)return Object.keys(F).map(k=>k+' — '+F[k]).join('\n');
  if(/^[a-z]+$/.test(t)&&t.length<=6&&[...t].some(c=>F[c])){
    const unknown=[...new Set(t)].filter(c=>!F[c]);
    return [...new Set(t)].filter(c=>F[c]).map(c=>c+' — '+F[c]).join('\n')+(unknown.length?'\n未知标志：'+unknown.join(''):'');
  }
  const hit=Object.keys(F).filter(k=>F[k].includes(t));
  return hit.length?hit.map(k=>k+' — '+F[k]).join('\n'):'输入标志组合（如 gi）或关键词（如 unicode / 多行）';
}
function reExplain(s){
  const p=String(s).trim();
  if(!p)return '输入正则主体，逐段解释';
  const out=[];let i=0;
  const named=[[/^\\d/,'数字 [0-9]'],[/^\\D/,'非数字'],[/^\\w/,'单词字符 [A-Za-z0-9_]'],[/^\\W/,'非单词字符'],[/^\\s/,'空白字符'],[/^\\S/,'非空白'],[/^\\b/,'单词边界'],[/^\\B/,'非单词边界']];
  while(i<p.length){
    const rest=p.slice(i);
    let hit=null;
    for(const [re,name] of named){if(re.test(rest)){hit=name;break}}
    if(hit){out.push(rest.slice(0,2)+' → '+hit);i+=2;continue}
    const c=p[i];
    if(c==='\\'){out.push(rest.slice(0,2)+' → 转义字面量');i+=2;continue}
    if(c==='.'){out.push('. → 任意字符（除换行）');i++;continue}
    if(c==='^'){out.push('^ → 行/串首');i++;continue}
    if(c==='$'){out.push('$ → 行/串尾');i++;continue}
    if(c==='('){out.push('( → 分组开始');i++;continue}
    if(c===')'){out.push(') → 分组结束');i++;continue}
    if(c==='['){const m=rest.match(/^\[[^\]]*\]/);const seg=m?m[0]:'[';out.push(seg+' → 字符类');i+=seg.length;continue}
    if(c==='|'){out.push('| → 或');i++;continue}
    if(c==='*'||c==='+'||c==='?'){out.push(c+' → 量词'+(c==='*'?'（0+）':c==='+'?'（1+）':'（可选）'));i++;continue}
    if(c==='{'){const m=rest.match(/^\{\d+(,\d*)?\}/);if(m){out.push(m[0]+' → 次数量词');i+=m[0].length;continue}}
    out.push(c+' → 字面量');i++;
  }
  return out.join('\n')+'\n\n共 '+out.length+' 个单元';
}
const RE_UNICODE={'\\p{L}':'字母（任意语言）','\\p{N}':'数字','\\p{P}':'标点','\\p{S}':'符号 / emoji','\\p{Z}':'分隔符（空白）','\\p{Lu}':'大写字母','\\p{Ll}':'小写字母','\\p{Han}':'汉字','\\p{Hiragana}':'平假名','\\p{Katakana}':'片假名','\\p{Emoji}':'Emoji（部分引擎支持）'};
function reUnicode(s){
  const t=String(s).trim();
  if(!t)return Object.keys(RE_UNICODE).map(k=>k+' — '+RE_UNICODE[k]).join('\n');
  const hit=Object.keys(RE_UNICODE).filter(k=>k.includes(t)||RE_UNICODE[k].includes(t));
  return hit.length?hit.map(k=>k+' — '+RE_UNICODE[k]).join('\n'):'未找到「'+t+'」，可试：字母 / 汉字 / 数字 / 标点';
}
function reReplaceRules(s){
  const parts=String(s).split(/\r?\n---\r?\n/);
  if(parts.length<2)return '第一段写规则（每行 模式=>替换），单独一行 --- 后接文本';
  const rules=parts[0].split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rules.length)return '至少写一条规则（模式=>替换）';
  let text=parts.slice(1).join('\n---\n'),n=0;
  for(const r of rules){
    const i=r.indexOf('=>');if(i<1)continue;
    const pat=r.slice(0,i),rep=r.slice(i+2);
    try{const before=text;text=text.replace(new RegExp(pat,'g'),rep);if(text!==before)n++}catch(e){return '规则无效：'+pat+'（'+e.message+'）'}
  }
  return text+'\n\n规则 '+rules.length+' 条｜生效 '+n+' 条';
}
function reUnique(s){
  const i=s.indexOf('@@');
  if(i<0)return '格式：pattern@@text';
  const p=s.slice(0,i),t=s.slice(i+2);
  try{
    const m=t.match(new RegExp(p,'g'));
    if(!m||!m.length)return '无匹配';
    const cnt=new Map();
    m.forEach(x=>cnt.set(x,(cnt.get(x)||0)+1));
    const rows=[...cnt.entries()].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0])));
    return '匹配 '+m.length+' 次｜去重 '+rows.length+' 种\n'+
      rows.slice(0,20).map(([k,v])=>k+' ×'+v).join('\n')+(rows.length>20?'\n…共 '+rows.length+' 种':'');
  }catch(e){return '正则无效：'+e.message}
}
function reTokens(s){
  const i=s.indexOf('@@');
  if(i<0)return '格式：pattern@@text';
  const p=s.slice(0,i),t=s.slice(i+2);
  try{
    const m=t.match(new RegExp(p,'g'));
    if(!m||!m.length)return '无匹配';
    const lens=m.map(x=>x.length);
    const total=lens.reduce((a,b)=>a+b,0);
    const max=Math.max(...lens),min=Math.min(...lens);
    return '匹配 '+m.length+' 次\n总字符 '+total+'｜平均 '+(total/m.length).toFixed(2)+
      '\n最短 '+min+'｜最长 '+max+'\n最长匹配：'+m[lens.indexOf(max)];
  }catch(e){return '正则无效：'+e.message}
}
function reLook(s){
  const t=String(s).trim();
  const items=[
    ['(?=X)','正向先行断言：后面必须是 X，不消耗字符'],
    ['(?!X)','负向先行断言：后面不能是 X'],
    ['(?<=X)','正向后行断言：前面必须是 X'],
    ['(?<!X)','负向后行断言：前面不能是 X'],
    ['(?<name>X)','命名捕获组：结果可用 groups.name 取'],
    ['(?:X)','非捕获组：只分组不保存']
  ];
  if(!t)return items.map(x=>x[0]+' → '+x[1]).join('\n');
  const hit=items.filter(x=>x[0].includes(t)||x[1].includes(t));
  return hit.length?hit.map(x=>x[0]+' → '+x[1]).join('\n')
    :'未找到「'+t+'」，可试：(?= / (?! / (?<= / (?<! / (?<name> / (?:';
}
function cleanTrim(s){return s.split('\n').map(x=>x.trim()).join('\n')}
function dropEmpty(s){return s.split('\n').filter(x=>x.trim()).join('\n')}
function dedupeLines(s){const seen=new Set();return s.split('\n').filter(x=>{if(seen.has(x))return false;seen.add(x);return true}).join('\n')}
function sortLines(s){return s.split('\n').sort((a,b)=>a.localeCompare(b,'zh')).join('\n')}
function textStat(s){const lines=s?s.split('\n').length:0;const words=(s.match(/[A-Za-z0-9_]+/g)||[]).length;const cjk=(s.match(/[\u4e00-\u9fa5]/g)||[]).length;return '行 '+lines+'｜字符 '+s.length+'｜英文词 '+words+'｜中文 '+cjk}
function cleanTrail(s){return s.split('\n').map(x=>x.replace(/[ \t]+$/,'')).join('\n')}
function squeezeSpace(s){return s.split('\n').map(x=>x.replace(/[ \t]+/g,' ').trim()).join('\n')}
function full2half(s){return s.replace(/[\uFF01-\uFF5E]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/\u3000/g,' ')}
// ===== 文本清洗补充（不可见字符 / 去行首前缀 / 拆分为行）=====
function zeroWidthStrip(s){
  const t=String(s);
  const m=t.match(/[\u200B-\u200D\uFEFF\u2060\u00AD]/g)||[];
  const out=t.replace(/[\u200B-\u200D\uFEFF\u2060\u00AD]/g,'');
  return '移除不可见字符 '+m.length+' 个\n\n'+out;
}
function stripPrefix(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写要删除的行首内容，其后每行文本';
  const pre=String(s).slice(0,i);
  const rows=String(s).slice(i+1).split(/\r?\n/);
  let n=0;
  const out=rows.map(r=>{if(r.startsWith(pre)){n++;return r.slice(pre.length)}return r});
  return out.join('\n')+'\n\n删除前缀 '+n+' / '+rows.length+' 行（前缀："'+pre+'"）';
}
function splitToLines(s){
  const i=String(s).indexOf('\n');
  let sep=',',body=String(s);
  if(i>=0){
    const first=String(s).slice(0,i).trim();
    if(/^(,|，|\||、|;|；|\t|comma|pipe|tab)$/i.test(first)){
      sep=first==='comma'?',':first==='pipe'?'|':first==='tab'?'\t':first;
      body=String(s).slice(i+1);
    }
  }
  const items=String(body).split(sep).map(x=>x.trim()).filter(Boolean);
  if(!items.length)return '输入内容，或首行写分隔符（, | 、 ; tab）';
  return items.join('\n')+'\n\n拆分 '+items.length+' 项（分隔符 "'+sep+'"）';
}
// ===== 文本清洗再补充（去行首编号 / 合并空行 / 换行统一）=====
function stripNumbers(s){
  const lines=String(s).split(/\r?\n/);
  let n=0;
  const out=lines.map(l=>{
    const m=l.replace(/^\s*(?:\(?\d+[).、\]】:：]\s*|[①-⑳]\s*|[一二三四五六七八九十]+[、.]\s*)/,'');
    if(m!==l)n++;
    return m;
  });
  return (n?'去除行首编号 '+n+' 行\n\n':'未发现行首编号\n\n')+out.join('\n');
}
function mergeBlank(s){
  const t=String(s);
  const hits=(t.match(/\n{3,}/g)||[]).length;
  const out=t.replace(/\n{3,}/g,'\n\n');
  return (hits?'合并连续空行 '+hits+' 处\n\n':'未发现连续空行\n\n')+out;
}
function unifyNewline(s){
  const t=String(s);
  const crlf=(t.match(/\r\n/g)||[]).length;
  const cr=(t.match(/\r(?!\n)/g)||[]).length;
  const out=t.replace(/\r\n?/g,'\n');
  return 'CRLF '+crlf+' 处｜单独 CR '+cr+' 处\n已统一为 LF，共 '+out.split('\n').length+' 行\n\n'+out;
}
// ===== 文本清洗补充（Tab 转空格 / 中英文加空格 / 行尾加后缀）=====
function tab2space(s){
  const raw=String(s);
  const lines=raw.split('\n');
  let width=4, body=raw;
  if(lines.length>1&&/^\d+$/.test(lines[0].trim())){
    const w=Number(lines[0].trim());
    if(w>0){width=Math.min(8,w);body=lines.slice(1).join('\n')}
  }
  const n=(body.match(/\t/g)||[]).length;
  const out=body.split('\n').map(l=>l.replace(/\t/g,' '.repeat(width))).join('\n');
  return 'Tab 转 '+width+' 空格，共 '+n+' 处\n\n'+out;
}
function panguSpace(s){
  let n=0;
  const out=String(s)
    .replace(/([\u4e00-\u9fa5])([A-Za-z0-9])/g,(m,a,b)=>{n++;return a+' '+b})
    .replace(/([A-Za-z0-9])([\u4e00-\u9fa5])/g,(m,a,b)=>{n++;return a+' '+b});
  return '已插入空格 '+n+' 处\n\n'+out;
}
function suffixAdd(s){
  const lines=String(s).split('\n');
  const suf=lines[0];
  const body=lines.slice(1);
  return '为 '+body.length+' 行添加后缀「'+suf+'」\n\n'+body.map(l=>l+suf).join('\n');
}
function b64e(s){return btoa(String.fromCharCode(...new TextEncoder().encode(s)))}
function b64d(s){try{return new TextDecoder().decode(Uint8Array.from(atob(s.trim()),c=>c.charCodeAt(0)))}catch(e){return 'Base64 解码失败：'+e.message}}
function urlE(s){return encodeURIComponent(s)}
function urlD(s){try{return decodeURIComponent(s)}catch(e){return 'URL 解码失败：'+e.message}}
function hexE(s){return [...new TextEncoder().encode(s)].map(b=>b.toString(16).padStart(2,'0')).join(' ')}
function ts2iso(s){const t=s.trim();const n=/^\d+$/.test(t)?Number(t):NaN;const d=isNaN(n)?new Date(t):new Date(t.length>=13?n:n*1000);if(isNaN(d))return '(无法解析)';return `ISO: ${d.toISOString()}\n本地: ${d.toLocaleString('zh-CN')}\n秒: ${Math.floor(d.getTime()/1000)}`}
function date2ts(s){const d=new Date(s.trim());if(isNaN(d))return '(无法解析)';return `秒: ${Math.floor(d.getTime()/1000)}\n毫秒: ${d.getTime()}`}
function daysBetween(s){const p=s.split(/[,，]/);if(p.length<2)return '格式：2026-01-01,2026-12-31';const a=new Date(p[0].trim()),b=new Date(p[1].trim());if(isNaN(a)||isNaN(b))return '(日期无效)';return `相差 ${Math.round((b-a)/86400000)} 天`}
function addDays(s){const m=s.trim().match(/^(\d{4}-\d{2}-\d{2})\s*([+-]?\d+)$/);if(!m)return '格式：2026-01-01 +30';const d=new Date(m[1]);d.setDate(d.getDate()+Number(m[2]));return d.toISOString().slice(0,10)+' '+['周日','周一','周二','周三','周四','周五','周六'][d.getDay()]}
function weekNo(s){const d=new Date(s.trim());if(isNaN(d))return '(日期无效)';const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return 'ISO 周数：'+Math.ceil(((t-y0)/86400000+1)/7)}
function weekday(s){const d=new Date(s.trim());if(isNaN(d))return '(日期无效)';return ['周日','周一','周二','周三','周四','周五','周六'][d.getDay()]}
function age(s){const d=new Date(s.trim());if(isNaN(d))return '(日期无效)';const n=new Date();let y=n.getFullYear()-d.getFullYear();const m=n.getMonth()-d.getMonth();if(m<0||(m===0&&n.getDate()<d.getDate()))y--;const days=Math.floor((n-d)/86400000);return `年龄：${y} 岁\n累计天数：${days}`}
function countdown(s){const d=new Date(s.trim());if(isNaN(d))return '(日期无效)';let ms=d-new Date();const sign=ms<0?'已过 ':-'';ms=Math.abs(ms);const dd=Math.floor(ms/86400000);const hh=Math.floor(ms%86400000/3600000);return `${sign}${dd} 天 ${hh} 小时`}
function duration(s){let n=Number(s.trim());if(isNaN(n))return '(请输入秒数)';const h=Math.floor(n/3600),m=Math.floor(n%3600/60),sec=n%60;return `${h} 小时 ${m} 分 ${sec} 秒`}
function monthdays(s){const m=s.trim().match(/^(\d{4})-(\d{1,2})$/);if(!m)return '格式：2026-11';const y=+m[1],mo=+m[2];const n=new Date(y,mo,0).getDate();return `${m[1]}-${String(mo).padStart(2,'0')} 共 ${n} 天`}
function tz(s){const m=s.trim().match(/^(.+?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)$/);if(!m)return '格式：2026-01-01 10:00, +8, -5';const d=new Date(m[1]);if(isNaN(d))return '(时间无效)';const diff=(Number(m[3])-Number(m[2]))*3600000;const t=new Date(d.getTime()+diff);return `源：${m[1]} (UTC${m[2]})\n目标：${t.toISOString().replace('T',' ').slice(0,16)} (UTC${m[3]})`}

function tTrim(s){return s.split(/\r?\n/).map(x=>x.trim()).join('\n')}
function tNoEmpty(s){return s.split(/\r?\n/).filter(x=>x.trim()).join('\n')}
function tDedupe(s){const seen=new Set();return s.split(/\r?\n/).filter(x=>{if(seen.has(x))return false;seen.add(x);return true}).join('\n')}
function tSort(s){return s.split(/\r?\n/).sort((a,b)=>a.localeCompare(b,'zh')).join('\n')}
function tLineNo(s){return s.split(/\r?\n/).map((x,i)=>`${i+1}. ${x}`).join('\n')}
function tAffix(s){const lines=s.split(/\r?\n/);const [pre,suf]=(lines.shift()||'|').split('|');return lines.map(x=>pre+x+(suf||'')).join('\n')}
function tUpper(s){return s.toUpperCase()}
function tLower(s){return s.toLowerCase()}
function tTab(s){const lines=s.split(/\r?\n/);const n=Number((lines.shift()||'4').trim())||4;return lines.map(x=>x.replace(/\t/g,' '.repeat(n))).join('\n')}
function tFull2Half(s){return s.replace(/[\uFF01-\uFF5E]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/\u3000/g,' ')}
function tSqueeze(s){return s.split(/\r?\n/).map(x=>x.replace(/[ \t]+/g,' ').trim()).join('\n')}
function tJoin(s){const lines=s.split(/\r?\n/);const sep=lines.shift()||',';return lines.filter(x=>x.trim()).join(sep)}

function cHex2Rgb(s){const h=s.trim().replace('#','');if(!/^[0-9a-fA-F]{6}$/.test(h))return '(请输入 #RRGGBB)';return `rgb(${parseInt(h.slice(0,2),16)}, ${parseInt(h.slice(2,4),16)}, ${parseInt(h.slice(4,6),16)})`}
function cRgb2Hex(s){const m=s.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);if(!m)return '格式：12,34,56';return '#'+[m[1],m[2],m[3]].map(x=>Math.max(0,Math.min(255,+x)).toString(16).padStart(2,'0')).join('')}
function rgbOf(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function cHex2Hsl(s){const [r,g,b]=rgbOf(s.trim()).map(x=>x/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,sat=0,l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;sat=l>0.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);h*=60}return `hsl(${Math.round(h)}, ${Math.round(sat*100)}%, ${Math.round(l*100)}%)`}
function cHsl2Hex(s){const m=s.match(/(\d+)\s*,\s*(\d+)%?\s*,\s*(\d+)%?/);if(!m)return '格式：210, 40%, 50%';let h=+m[1]/360,sat=+m[2]/100,l=+m[3]/100;const f=n=>{const k=(n+h*12)%12;const a=sat*Math.min(l,1-l);return Math.round((l-a*Math.max(-1,Math.min(k-3,9-k,1)))*255).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
function shift(h,p){let [r,g,b]=rgbOf(h);const f=v=>Math.max(0,Math.min(255,Math.round(v+255*p))).toString(16).padStart(2,'0');return '#'+f(r)+f(g)+f(b)}
function cLighten(s){const [h,p]=s.split(/[\s,]+/);return shift(h.trim(), (Number(p)||10)/100)}
function cDarken(s){const [h,p]=s.split(/[\s,]+/);return shift(h.trim(), -(Number(p)||10)/100)}
function cRgba(s){const [h,a]=s.split(/[\s,]+/);const [r,g,b]=rgbOf(h.trim());return `rgba(${r}, ${g}, ${b}, ${Number(a)||0.5})`}
function lum(h){const c=rgbOf(h).map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]}
function cContrast(s){const p=s.split(/[\s,]+/);if(p.length<2)return '格式：#000000, #ffffff';const [a,b]=p.map(x=>lum(x.trim())).sort((x,y)=>y-x);return `对比度 ${((a+0.05)/(b+0.05)).toFixed(2)} : 1`}
function cLum(s){return `相对亮度 ${lum(s.trim()).toFixed(4)}`}
function cPalette(s){const h=s.trim();const steps=[-0.3,-0.15,0,0.15,0.3];return steps.map(p=>`${(p*100).toFixed(0).padStart(4)}%  ${shift(h,p)}`).join('\n')}
function cGradient(s){const p=s.split(/[\s,]+/);if(p.length<2)return '格式：#ff0000, #0000ff';return `background: linear-gradient(90deg, ${p[0]} 0%, ${p[1]} 100%);`}
function cShadow(s){return `box-shadow: 0 8px 24px rgba(0,0,0,0.12);\n/* 输入示例：0 8 24 #000 0.12 */`}

function mPercent(s){const [a,b]=s.split(/[\s,]+/).map(Number);if(!isFinite(a)||!isFinite(b)||!b)return '格式：25, 200';return `${a} 是 ${b} 的 ${(a/b*100).toFixed(2)}%`}
function mPercentOf(s){const [p,b]=s.split(/[\s,]+/).map(Number);if(!isFinite(p)||!isFinite(b))return '格式：15, 200';return `${b} 的 ${p}% = ${(b*p/100).toFixed(2)}`}
function mDiscount(s){const [price,off]=s.split(/[\s,]+/).map(Number);if(!isFinite(price)||!isFinite(off))return '格式：199, 8.5（原价, 折扣）';const pay=price*off/10;return `原价 ${price} · ${off} 折 → 到手 ${pay.toFixed(2)}（省 ${(price-pay).toFixed(2)}）`}
function mTip(s){const [amt,pct]=s.split(/[\s,]+/).map(Number);if(!isFinite(amt)||!isFinite(pct))return '格式：200, 10';const tip=amt*pct/100;return `小费 ${tip.toFixed(2)} · 合计 ${(amt+tip).toFixed(2)}`}
function mBmi(s){const [h,w]=s.split(/[\s,]+/).map(Number);if(!isFinite(h)||!isFinite(w)||h<=0)return '格式：1.75, 70（米, 公斤）';const b=w/(h*h);const tag=b<18.5?'偏瘦':b<24?'正常':b<28?'超重':'肥胖';return `BMI ${b.toFixed(1)}（${tag}）`}
function gcd2(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a}
function mGcd(s){const a=s.split(/[\s,]+/).map(Number);if(a.length<2||a.some(x=>!isFinite(x)))return '格式：12, 18';return '最大公约数 '+a.reduce((x,y)=>gcd2(x,y))}
function mLcm(s){const a=s.split(/[\s,]+/).map(Number);if(a.length<2||a.some(x=>!isFinite(x)))return '格式：4, 6';return '最小公倍数 '+a.reduce((x,y)=>Math.abs(x*y)/gcd2(x,y))}
function mPrime(s){const n=parseInt(s.trim());if(!(n>1))return '(请输入 >1 的整数)';if(n%2===0&&n!==2)return `${n} 不是质数`;for(let i=3;i*i<=n;i+=2)if(n%i===0)return `${n} 不是质数（可被 ${i} 整除）`;return `${n} 是质数`}
function mFact(s){const n=parseInt(s.trim());if(!(n>=0)||n>170)return '(0~170 的整数)';let r=1;for(let i=2;i<=n;i++)r*=i;return `${n}! = ${r}`}
function mStats(s){const a=s.split(/[\s,]+/).map(Number).filter(x=>isFinite(x));if(!a.length)return '(请输入数字列表)';const sum=a.reduce((x,y)=>x+y,0);const sorted=[...a].sort((x,y)=>x-y);const med=sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;return `个数 ${a.length}\n和 ${sum}\n均值 ${(sum/a.length).toFixed(4)}\n中位数 ${med}\n最小 ${sorted[0]} / 最大 ${sorted[sorted.length-1]}`}
function mSum(s){const a=s.split(/[\s,]+/).map(Number).filter(x=>isFinite(x));if(!a.length)return '(请输入数字列表)';return `求和 ${a.reduce((x,y)=>x+y,0)}\n求积 ${a.reduce((x,y)=>x*y,1)}`}
function mRatio(s){const parts=s.split(/[\s,]+/).map(Number);const total=parts.pop();if(!isFinite(total)||parts.some(x=>!isFinite(x))||!parts.length)return '格式：1, 2, 3, 600（比例项..., 总数）';const sum=parts.reduce((x,y)=>x+y,0);return parts.map((x,i)=>`第 ${i+1} 份：${(total*x/sum).toFixed(2)}`).join('\n')}

// ===== 图片处理（尺寸 / 体积 / 打印 / 切图）=====
function ratioStr(w,h){const g=(a,b)=>b?g(b,a%b):a;const d=g(w,h);return `${w/d}:${h/d}`}
function imgPixels(s){const m=s.trim().match(/^(\d+)\s*[,x×]\s*(\d+)$/);if(!m)return '格式：1920,1080';const w=+m[1],h=+m[2];return `尺寸 ${w}×${h}\n总像素 ${(w*h).toLocaleString()}\n约 ${(w*h/1e6).toFixed(2)} 百万像素\n最简比例 ${ratioStr(w,h)}\n@300dpi 打印 ${(w/300*2.54).toFixed(1)}×${(h/300*2.54).toFixed(1)} cm`}
function imgRatio(s){const m=s.trim().match(/^(\d+)\s*[,x×:]\s*(\d+)$/);if(!m)return '格式：1920,1080';const w=+m[1],h=+m[2];const r=w/h;return `原始 ${w}:${h}\n最简比 ${ratioStr(w,h)}\n宽高比 ${r.toFixed(3)}\n近似 ${r>1.7&&r<1.8?'16:9':r>1.3&&r<1.4?'4:3':r>2.3&&r<2.4?'21:9':r>0.99&&r<1.01?'1:1':r>0.74&&r<0.76?'3:4':'非常见比例'}`}
function imgResize(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<3||p.some(x=>!isFinite(x)||x<=0))return '格式：1920,1080,1280（宽,高,目标宽）';const [w,h,tw]=p;const th=Math.round(h*tw/w);return `原图 ${w}×${h}\n目标 ${tw}×${th}\n缩放 ${(tw/w*100).toFixed(1)}%\n目标像素 ${(tw*th/1e6).toFixed(2)} MP`}
function imgDpi(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<3)return '格式：3000,2000,300（宽px,高px,DPI）';const [w,h,d]=p;if(!(d>0))return '(DPI 需大于 0)';return `像素 ${w}×${h} @ ${d}dpi\n打印 ${(w/d).toFixed(2)}×${(h/d).toFixed(2)} 英寸\n打印 ${(w/d*2.54).toFixed(1)}×${(h/d*2.54).toFixed(1)} cm`}
function px2mm(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：1000,300（像素,DPI）';const [px,d]=p;if(!(d>0))return '(DPI 需大于 0)';return `${px}px @ ${d}dpi = ${(px/d*25.4).toFixed(2)} mm（${(px/d*2.54).toFixed(2)} cm）`}
function mm2px(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：100,300（毫米,DPI）';const [mm,d]=p;if(!(d>0))return '(DPI 需大于 0)';return `${mm}mm @ ${d}dpi = ${Math.round(mm/25.4*d)} px`}
function b64Size(s){const n=Number(s.trim());if(!isFinite(n)||n<0)return '格式：204800（原始字节数）';if(n===0)return '原始 0 B｜Base64 0 字符｜膨胀 0%';return `原始 ${n.toLocaleString()} B（${(n/1024).toFixed(1)} KB）\nBase64 字符 ${Math.ceil(n/3)*4}\nBase64 体积 ${(Math.ceil(n/3)*4/1024).toFixed(1)} KB\n膨胀 ${((Math.ceil(n/3)*4/n-1)*100).toFixed(1)}%`}
function cropRatio(s){const p=s.trim().split(/[\s,]+/);if(p.length<3)return '格式：1920,1080,4:3（宽,高,目标比例）';const w=+p[0],h=+p[1];const m=String(p[2]).match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);if(!m)return '比例格式：4:3';const tr=+m[1]/+m[2];let cw=w,ch=Math.round(w/tr);if(ch>h){ch=h;cw=Math.round(h*tr)}return `原图 ${w}×${h}\n目标 ${p[2]}\n裁后 ${cw}×${ch}\n裁掉 ${w-cw}px 宽 / ${h-ch}px 高`}
function wmPos(s){const p=s.trim().split(/[\s,]+/);if(p.length<5)return '格式：1920,1080,200,60,br（画宽,画高,水印宽,水印高,位置 tl/tr/bl/br/c）';const [w,h,ww,wh]=p.map(Number);const pos=String(p[4]).toLowerCase();const m=20;const x=pos.includes('l')?m:pos.includes('r')?w-ww-m:Math.round((w-ww)/2);const y=pos.includes('t')?m:pos.includes('b')?h-wh-m:Math.round((h-wh)/2);return `画布 ${w}×${h}\n水印 ${ww}×${wh}\n位置 ${pos}\n坐标 x=${x}, y=${y}\n右下角版权位 x=${w-ww-m}, y=${h-wh-m}`}
function imgBits(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<3)return '格式：1920,1080,24（宽,高,位深）';const [w,h,b]=p;const bytes=w*h*b/8;return `${w}×${h} @ ${b}bit\n未压缩 ${(bytes/1024/1024).toFixed(2)} MB\n${b===32?'含 Alpha 通道（4 通道）':`${b/8} 通道`}\nJPEG 约 ${(bytes/1024/1024*0.08).toFixed(2)} MB（按 10:1）`}
function fmtPick(s){const k=s.trim().toLowerCase();const map={photo:'JPEG / WebP / AVIF｜照片优先 AVIF，兼容回退 JPEG',screenshot:'PNG / WebP 无损｜文字边缘不糊',logo:'SVG / PNG｜需要缩放用 SVG',transparent:'PNG / WebP｜保留透明通道',icon:'SVG / PNG｜小图用 PNG-8',text:'PNG｜纯色文字压缩率高'};return map[k]||'可选：'+Object.keys(map).join(' / ')}
function tile9(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：1080,1080（宽,高）';const [w,h]=p;const cw=Math.floor(w/3),ch=Math.floor(h/3);const rows=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)rows.push(`第 ${r*3+c+1} 块 x=${c*cw} y=${r*ch} ${cw}×${ch}`);return `整图 ${w}×${h}\n单块 ${cw}×${ch}\n`+rows.join('\n')}

// ===== 安全隐私（脱敏 / 口令强度 / 隐私扫描）=====
function pwdClasses(s){let n=0;if(/[a-z]/.test(s))n++;if(/[A-Z]/.test(s))n++;if(/\d/.test(s))n++;if(/[^a-zA-Z0-9]/.test(s))n++;return n}
function pwdPool(s){let p=0;if(/[a-z]/.test(s))p+=26;if(/[A-Z]/.test(s))p+=26;if(/\d/.test(s))p+=10;if(/[^a-zA-Z0-9]/.test(s))p+=32;return p||1}
function pwdStrength(s){const t=s.trim();if(!t)return '请输入待检测的密码';const L=t.length,C=pwdClasses(t),P=pwdPool(t);const bits=Math.round(L*Math.log2(P));const weak=/^(?:\d+|[a-z]+|[A-Z]+)$/.test(t);const common=['123456','password','qwerty','111111','abc123','admin','letmein'].includes(t.toLowerCase());const score=common||weak?1:L<8?2:bits<50?2:bits<70?3:bits<90?4:5;return `长度 ${L}｜字符类 ${C}/4｜字符池 ${P}\n熵 ${bits} bits\n评级 ${['','极弱','弱','中','强','很强'][score]}\n${common?'⚠ 命中常见弱口令':weak?'⚠ 单一字符类型':'建议 ≥12 位并混合四类字符'}`}
function pwdGen(s){const n=Math.min(Math.max(parseInt(s.trim())||16,4),128);const cs='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*-_=+';let r='';const buf=new Uint32Array(n);(crypto.getRandomValues?crypto.getRandomValues(buf):buf.forEach((_,i)=>buf[i]=Math.random()*4294967296));for(let i=0;i<n;i++)r+=cs[buf[i]%cs.length];return `长度 ${n}\n${r}\n含小写/大写/数字/符号，已去除易混字符 0O1lI`}
function passphrase(s){const n=Math.min(Math.max(parseInt(s.trim())||4,3),8);const W=['amber','breeze','cobalt','delta','ember','fjord','glide','harbor','indigo','jasper','kite','lunar','maple','nectar','onyx','pearl','quartz','river','solar','tundra','umber','violet','willow','xenon','yonder','zephyr','anchor','bloom','cedar','drift','echo','frost'];const pick=[];const buf=new Uint32Array(n);(crypto.getRandomValues?crypto.getRandomValues(buf):buf.forEach((_,i)=>buf[i]=Math.random()*4294967296));for(let i=0;i<n;i++)pick.push(W[buf[i]%W.length]);const p=pick.join('-');return `词数 ${n}\n${p}\n熵约 ${Math.round(n*Math.log2(W.length))} bits（易记型）`}
function maskPhone(s){const t=s.trim().replace(/\s|-/g,'');if(!/^\d{11}$/.test(t))return '格式：13812345678（11 位手机号）';return `${t.slice(0,3)}****${t.slice(7)}`}
function maskId(s){const t=s.trim().toUpperCase();if(!/^\d{17}[\dX]$/.test(t))return '格式：110101199001011234（18 位身份证）';return `${t.slice(0,6)}********${t.slice(14)}`}
function maskEmail(s){const t=s.trim();const m=t.match(/^([^@]+)@(.+)$/);if(!m)return '格式：name@example.com';const u=m[1];const head=u.length<=2?u[0]+'*':u[0]+'*'.repeat(Math.min(u.length-2,4))+u[u.length-1];return `${head}@${m[2]}`}
function maskCard(s){const t=s.trim().replace(/\s|-/g,'');if(!/^\d{12,19}$/.test(t))return '格式：6222021234567890123（12~19 位卡号）';return `${t.slice(0,4)} **** **** ${t.slice(-4)}\n长度 ${t.length}｜Luhn ${luhnOk(t)?'通过':'未通过'}`}
function luhnOk(t){let n=0,alt=false;for(let i=t.length-1;i>=0;i--){let d=+t[i];if(alt){d*=2;if(d>9)d-=9}n+=d;alt=!alt}return n%10===0}
function maskName(s){const t=s.trim();if(!t)return '请输入姓名';if(t.length===1)return t;if(t.length===2)return t[0]+'*';return t[0]+'*'.repeat(t.length-1)}
function urlStrip(s){const t=s.trim();if(!/^https?:\/\//.test(t))return '格式：https://a.com/path?token=abc&id=1';const SENS=/^(token|key|apikey|access_token|secret|password|pwd|sig|signature|session|sid|auth|code)$/i;const u=new URL(t);let n=0;const keep=[];u.searchParams.forEach((v,k)=>{if(SENS.test(k)){keep.push(`${k}=***`);n++}else keep.push(`${k}=${v}`)});return `${u.origin}${u.pathname}${keep.length?'?'+keep.join('&'):''}\n已遮盖 ${n} 个敏感参数`}
function pinStrength(s){const t=s.trim();if(!/^\d{4,8}$/.test(t))return '格式：1234（4~8 位数字）';const seq='0123456789', rev='9876543210';const rep=/^(\d)\1+$/.test(t);const asc=seq.includes(t), desc=rev.includes(t);const common=['1234','0000','1111','2580','0852','1212','1122'].includes(t);const bad=rep||asc||desc||common;return `长度 ${t.length}\n${bad?'⚠ 弱 PIN':'✓ 未命中常见模式'}\n检查：重复 ${rep?'是':'否'}｜连续 ${asc||desc?'是':'否'}｜常见 ${common?'是':'否'}\n建议：避免生日、连号、重复数字`}
function entropy(s){const t=s.trim();if(!t)return '请输入密码或口令';const bits=Math.round(t.length*Math.log2(pwdPool(t)));const per=bits>0?Math.pow(2,bits):0;const guesses=per/2;const perSec=1e10;const sec=guesses/perSec;const units=[[31536000,'年'],[86400,'天'],[3600,'小时'],[60,'分'],[1,'秒']];let human='瞬间';for(const [u,name] of units){if(sec>=u){human=(sec/u).toFixed(sec/u>100?0:2)+' '+name;break}}return `长度 ${t.length}｜字符池 ${pwdPool(t)}\n熵 ${bits} bits\n组合数 2^${bits}\n按 100 亿次/秒 估算破解：${human}`}
function privacyScan(s){const t=s.trim();if(!t)return '粘贴一段文本，自动扫描个人信息';const hits=[];const ph=t.match(/1[3-9]\d{9}/g);if(ph)hits.push(`手机号 ×${ph.length}：${ph.slice(0,3).join(', ')}`);const id=t.match(/\d{17}[\dXx]/g);if(id)hits.push(`身份证 ×${id.length}`);const em=t.match(/[\w.+-]+@[\w-]+\.[\w.]+/g);if(em)hits.push(`邮箱 ×${em.length}：${em.slice(0,3).join(', ')}`);const card=t.match(/\b\d{16,19}\b/g);if(card)hits.push(`疑似卡号 ×${card.length}`);return hits.length?`命中 ${hits.length} 类敏感信息：\n`+hits.join('\n')+'\n建议：外发前用脱敏工具处理' : '未命中手机号/身份证/邮箱/卡号模式\n仍建议人工复核姓名、地址、工号'}

// ===== 出行旅行（时差 / 费用 / 行程 / 清单）=====
const TZMAP={北京:8,上海:8,东京:9,首尔:9,新加坡:8,曼谷:7,迪拜:4,伦敦:0,巴黎:1,柏林:1,纽约:-5,洛杉矶:-8,悉尼:11,莫斯科:3};
function tzDiff(s){const p=s.trim().split(/[,，]/).map(x=>x.trim());if(p.length<3)return '格式：北京,东京,10:00\n可选城市：'+Object.keys(TZMAP).join('/');const a=TZMAP[p[0]],b=TZMAP[p[1]];if(a===undefined||b===undefined)return '(未收录城市)'+p[0]+' / '+p[1];const m=p[2].match(/^(\d{1,2}):(\d{2})$/);if(!m)return '时间格式：10:00';const d=b-a;const t=new Date(2000,0,1,+m[1],+m[2]);t.setHours(t.getHours()+d);return `${p[0]} ${p[2]} → ${p[1]} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}\n时差 ${d>=0?'+':''}${d} 小时`}
function flightTime(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：2100,800（距离km,巡航km/h）';const [d,v]=p;if(!(v>0))return '(速度需大于 0)';const h=d/v+0.6;return `距离 ${d} km｜巡航 ${v} km/h\n空中 ${(d/v).toFixed(1)} h\n含起降滑行约 ${h.toFixed(1)} h（${Math.floor(h)} 小时 ${Math.round(h%1*60)} 分）`}
function mileage(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<3)return '格式：500,7.5,8.2（里程km,百公里油耗L,油价元/L）';const [d,l,pr]=p;const liters=d/100*l;return `里程 ${d} km\n耗油 ${liters.toFixed(1)} L\n油费 ${(liters*pr).toFixed(2)} 元\n每公里 ${(liters*pr/d).toFixed(3)} 元`}
function costPerKm(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：300,420（总花费元,里程km）';const [c,d]=p;if(!(d>0))return '(里程需大于 0)';return `总花费 ${c} 元 / ${d} km\n每公里 ${(c/d).toFixed(3)} 元\n每百公里 ${(c/d*100).toFixed(2)} 元`}
function splitBill(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：480,4 或 480,4,10（总额,人数,服务费%）';const [t,n,fee]=p;if(!(n>0))return '(人数需大于 0)';const total=t*(1+(fee||0)/100);return `总额 ${t} 元${fee?` + 服务费 ${fee}%`:''}\n合计 ${total.toFixed(2)} 元\n每人 ${(total/n).toFixed(2)} 元（${n} 人）`}
function luggage(s){const kg=Number(s.trim());if(!isFinite(kg)||kg<=0)return '格式：23（公斤）';return `${kg} kg\n${(kg*2.20462).toFixed(1)} 磅\n${(kg*2).toFixed(1)} 斤\n常见托运上限：经济舱 23kg / 商务 32kg`}
function jetlag(s){const d=Math.abs(Number(s.trim()));if(!isFinite(d))return '格式：8（时差小时数，可含负号）';const days=Math.max(1,Math.round(d/1.5));return `时差 ${d} 小时\n预计 ${days} 天适应\n建议：\n1) 出发前 2 天按目的地时间作息\n2) 落地当天晒太阳 30 分钟\n3) 下午 2 点后避免咖啡因\n4) 短途（≤3h）不补觉，长途按当地时间睡`}
function stayDays(s){const p=s.trim().split(/[\s,，]+/);if(p.length<2)return '格式：2026-12-01,2026-12-10';const a=new Date(p[0]),b=new Date(p[1]);if(isNaN(a)||isNaN(b))return '(日期无效)';const n=Math.round((b-a)/86400000);return `${p[0]} → ${p[1]}\n相差 ${n} 天｜住宿 ${n} 晚\n含首尾共 ${n+1} 天`}
function visaStay(s){const p=s.trim().split(/[\s,]+/);if(p.length<3)return '格式：90,2026-01-01,2026-03-15（允许天数,入境,离境）';const allow=+p[0],a=new Date(p[1]),b=new Date(p[2]);if(!isFinite(allow)||isNaN(a)||isNaN(b))return '(格式或日期无效)';const used=Math.round((b-a)/86400000);const left=allow-used;return `允许停留 ${allow} 天\n已用 ${used} 天\n${left>=0?`剩余 ${left} 天`:`⚠ 超期 ${-left} 天`}`}
function pace(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：5,2（景点数,每天可逛）';const [n,per]=p;if(!(per>0))return '(每天数量需大于 0)';const d=n/per;return `景点 ${n} 个｜每天 ${per} 个\n约需 ${d.toFixed(1)} 天（${Math.ceil(d)} 天含缓冲）\n建议每 3 天留半天机动`}
function rate(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：100,7.2（外币金额,汇率）';const [n,r]=p;return `${n} × ${r}\n= ${(n*r).toFixed(2)} 本币\n反向：1 本币 = ${(1/r).toFixed(4)} 外币`}
function packing(s){const p=s.trim().split(/[\s,，]+/);const days=parseInt(p[0])||3;const w=(p[1]||'').toLowerCase();const rain=/雨|rain/.test(w);const cold=/冷|cold|雪/.test(w);const hot=/热|hot|晴/.test(w);const base=['证件/身份证','手机+充电器','充电宝（≤100Wh）','现金+银行卡','常用药','洗漱包'];if(rain)base.push('折叠伞/雨衣','防水袋');if(cold)base.push('保暖外套','手套围巾');if(hot)base.push('防晒霜','遮阳帽');base.push(`换洗衣物 ×${Math.min(days,5)} 套`);return `${days} 天${w?'｜'+p[1]:''} 清单（${base.length} 项）：\n`+base.map((x,i)=>`${i+1}. ${x}`).join('\n')}
const UNIT_TABLES={
 len:{mm:0.001,cm:0.01,m:1,km:1000,in:0.0254,ft:0.3048,yd:0.9144,mi:1609.344},
 mass:{mg:0.000001,g:0.001,kg:1,t:1000,oz:0.028349523,lb:0.45359237,jin:0.5},
 area:{cm2:0.0001,m2:1,km2:1000000,ha:10000,mu:666.6666667,ft2:0.09290304},
 data:{b:1,kb:1024,mb:1048576,gb:1073741824,tb:1099511627776}
};
function fmtNum(x){if(!isFinite(x))return '—';const a=Math.abs(x);if(a!==0&&(a<1e-4||a>=1e13))return x.toExponential(4);return String(+x.toFixed(6))}
function parseUnitQ(s){const t=s.trim();const m=t.match(/^(-?[\d.]+(?:[eE][-+]?\d+)?)\s*([^\s]+)?$/);if(!m)return null;return {v:Number(m[1]),u:(m[2]||'').toLowerCase()}}
function unitConv(cat,s){const q=parseUnitQ(s);if(!q)return '格式：数值 + 单位，如 1 km';const U=UNIT_TABLES[cat];const f=U[q.u];if(!f)return '单位可选：'+Object.keys(U).join(' / ');const base=q.v*f;return Object.keys(U).map(k=>k+' = '+fmtNum(base/U[k])).join('\n')}
function unitLen(s){return unitConv('len',s)}
function unitMass(s){return unitConv('mass',s)}
function unitArea(s){return unitConv('area',s)}
function unitData(s){return unitConv('data',s)}
function pressureCalc(s){
  const m=String(s).trim().match(/^(-?[\d.]+)\s*(pa|kpa|mpa|bar|psi|atm|mmhg)?$/i);
  if(!m)return '格式：101.3 kPa（支持 Pa/kPa/MPa/bar/psi/atm/mmHg）';
  const f={pa:1,kpa:1e3,mpa:1e6,bar:1e5,psi:6894.757,atm:101325,mmhg:133.322};
  const u=(m[2]||'kpa').toLowerCase(),v=+m[1]*f[u];
  return m[1]+' '+u+' =\n  '+(v/1e3).toFixed(4)+' kPa\n  '+(v/1e5).toFixed(4)+' bar\n  '+(v/6894.757).toFixed(4)+' psi\n  '+(v/101325).toFixed(6)+' atm\n  '+(v/133.322).toFixed(2)+' mmHg';
}
function energyCalc(s){
  const m=String(s).trim().match(/^(-?[\d.]+)\s*(j|kj|cal|kcal|wh|kwh|btu)?$/i);
  if(!m)return '格式：100 kcal（支持 J/kJ/cal/kcal/Wh/kWh/BTU）';
  const f={j:1,kj:1e3,cal:4.184,kcal:4184,wh:3600,kwh:3.6e6,btu:1055.06};
  const u=(m[2]||'kcal').toLowerCase(),v=+m[1]*f[u];
  return m[1]+' '+u+' =\n  '+v.toFixed(0)+' J\n  '+(v/1e3).toFixed(3)+' kJ\n  '+(v/4184).toFixed(3)+' kcal\n  '+(v/3.6e6).toFixed(6)+' kWh';
}
function powerCalc(s){
  const m=String(s).trim().match(/^(-?[\d.]+)\s*(w|kw|mw|hp|ps)?$/i);
  if(!m)return '格式：1.5 kW（支持 W/kW/MW/HP/PS）';
  const f={w:1,kw:1e3,mw:1e6,hp:745.6999,ps:735.4988};
  const u=(m[2]||'kw').toLowerCase(),v=+m[1]*f[u];
  return m[1]+' '+u+' =\n  '+v.toFixed(1)+' W\n  '+(v/1e3).toFixed(3)+' kW\n  '+(v/745.6999).toFixed(2)+' HP\n  '+(v/735.4988).toFixed(2)+' PS';
}
function angleConv(s){
  const m=String(s).trim().match(/^(-?[\d.]+)\s*(deg|度|rad|弧度|grad|百分度|turn|圈)?$/i);
  if(!m)return '格式：180 deg（支持 deg/度、rad/弧度、grad、turn/圈）';
  const u=(m[2]||'deg').toLowerCase(),v=+m[1];
  const rad={'deg':Math.PI/180,'度':Math.PI/180,rad:1,'弧度':1,grad:Math.PI/200,'百分度':Math.PI/200,turn:Math.PI*2,'圈':Math.PI*2}[u];
  const r=v*rad;
  return m[1]+' '+u+' =\n  '+(r*180/Math.PI).toFixed(4)+' 度\n  '+r.toFixed(6)+' rad\n  '+(r*200/Math.PI).toFixed(4)+' grad\n  '+(r/(Math.PI*2)).toFixed(6)+' 圈';
}
function forceConv(s){
  const m=String(s).trim().match(/^(-?[\d.]+)\s*(n|kn|kgf|kg|lbf|lb)?$/i);
  if(!m)return '格式：1 kgf（支持 N/kN/kgf/lbf）';
  const f={n:1,kn:1e3,kgf:9.80665,kg:9.80665,lbf:4.448222,lb:4.448222};
  const u=(m[2]||'n').toLowerCase(),v=+m[1]*f[u];
  return m[1]+' '+u+' =\n  '+v.toFixed(4)+' N\n  '+(v/1e3).toFixed(6)+' kN\n  '+(v/9.80665).toFixed(4)+' kgf\n  '+(v/4.448222).toFixed(4)+' lbf';
}
function rateConv(s){
  const m=String(s).trim().toLowerCase().match(/^([\d.]+)\s*(mbps|gbps|kbps|mb\/s|kb\/s|gb\/s|b\/s)?$/);
  if(!m)return '格式：100 Mbps（支持 Mbps/Gbps/Kbps、MB/s/KB/s）';
  const u=m[2]||'mbps',v=+m[1];
  const MB={'mbps':0.125,'gbps':125,'kbps':0.000125,'mb/s':1,'kb/s':0.001,'gb/s':1000,'b/s':0.000000125}[u]||0.125;
  const mbs=v*MB;
  return m[1]+' '+u+' =\n  '+mbs.toFixed(4)+' MB/s\n  '+(mbs*8).toFixed(2)+' Mbps\n  '+(mbs*1000).toFixed(1)+' KB/s';
}
// ===== 单位补充（时长 / 油耗 / 频率与周期）=====
function timeConv(s){
  const m=String(s).trim().match(/^(-?[\d.]+)\s*(s|sec|秒|min|分钟|h|hr|小时|d|天|w|周)?$/i);
  if(!m)return '格式：3600 s（支持 s/秒、min/分钟、h/小时、d/天、w/周）';
  const u=(m[2]||'s').toLowerCase(),v=+m[1];
  const sec={s:1,sec:1,'秒':1,min:60,'分钟':60,h:3600,hr:3600,'小时':3600,d:86400,'天':86400,w:604800,'周':604800}[u];
  if(!sec)return '不支持的单位：'+u;
  const t=v*sec;
  return m[1]+' '+u+' =\n  '+t.toFixed(3)+' 秒\n  '+(t/60).toFixed(4)+' 分钟\n  '+(t/3600).toFixed(4)+' 小时\n  '+(t/86400).toFixed(4)+' 天\n  '+(t/604800).toFixed(4)+' 周';
}
function fuelConv(s){
  const m=String(s).trim().match(/^([\d.]+)\s*(l\/100km|l100|mpg|km\/l|kmpl)?$/i);
  if(!m)return '格式：8 l/100km（支持 l/100km、mpg、km/l）';
  const v=+m[1],u=(m[2]||'l/100km').toLowerCase();
  if(!(v>0))return '数值需大于 0';
  const l100=u==='mpg'?235.214583/v:(u==='km/l'||u==='kmpl'?100/v:v);
  return m[1]+' '+u+' =\n  L/100km '+l100.toFixed(2)+'\n  mpg(US) '+(235.214583/l100).toFixed(2)+
    '\n  km/L '+(100/l100).toFixed(2)+'\n  mi/gal(UK) '+(282.481/l100).toFixed(2);
}
function freqConv(s){
  const m=String(s).trim().match(/^([\d.]+)\s*(hz|khz|mhz|ghz)?$/i);
  if(!m)return '格式：100 mhz（支持 Hz/kHz/MHz/GHz）';
  const v=+m[1],u=(m[2]||'hz').toLowerCase();
  if(!(v>0))return '数值需大于 0';
  const hz=v*{hz:1,khz:1e3,mhz:1e6,ghz:1e9}[u];
  const per=1/hz;
  const fmt=x=>x>=1?x.toFixed(4)+' s':x>=1e-3?(x*1e3).toFixed(4)+' ms':x>=1e-6?(x*1e6).toFixed(4)+' µs':(x*1e9).toFixed(4)+' ns';
  return m[1]+' '+u+' =\n  '+hz.toFixed(2)+' Hz\n  '+(hz/1e3).toFixed(6)+' kHz\n  '+(hz/1e6).toFixed(6)+' MHz\n  '+(hz/1e9).toFixed(9)+' GHz\n  周期 '+fmt(per);
}
function unitSpeed(s){
  const q=parseUnitQ(s);if(!q)return '格式：60 kmh（或 10 ms / 20 mph / 5 kn）';
  const T={ms:1,kmh:1/3.6,mph:0.44704,kn:0.514444,fts:0.3048};
  const u=q.u.replace('/','');
  const f=T[u];if(!f)return '单位可选：ms / kmh / mph / kn / fts';
  const base=q.v*f;
  return '输入: '+q.v+' '+(u||'(未写)')+'\n'+Object.keys(T).map(k=>k+' = '+fmtNum(base/T[k])).join('\n');
}
function unitVolume(s){
  const q=parseUnitQ(s);if(!q)return '格式：500 ml（或 1 l / 1 gal / 2 cup）';
  const T={ml:1,l:1000,m3:1e6,cm3:1,tsp:4.92892,tbsp:14.7868,cup:236.588,floz:29.5735,pt:473.176,qt:946.353,gal:3785.41};
  const alias={毫升:'ml',升:'l',杯:'cup',加仑:'gal',克:'ml'};
  const u=alias[q.u]||q.u;
  const f=T[u];if(!f)return '单位可选：'+Object.keys(T).join(' / ');
  const base=q.v*f;
  return '输入: '+q.v+' '+u+'\n'+['ml','l','m3','cm3','tsp','tbsp','cup','floz','pt','qt','gal']
    .map(k=>k+' = '+fmtNum(base/T[k])).join('\n')+'\n\n注：spoon/cup/pint/quart/gallon 为美制';
}
function unitShoe(s){
  const t=String(s).trim().toLowerCase();
  if(!t)return '输入欧码（36-46）或脚长 cm，如 42 / 26cm';
  const men={38:[6,5.5,24],39:[6.5,6,24.5],40:[7.5,6.5,25],41:[8,7,25.5],42:[8.5,8,26],43:[9.5,8.5,27],44:[10,9.5,27.5],45:[11,10.5,28],46:[12,11,29]};
  const women={36:[6,3.5,22.5],37:[6.5,4,23],38:[7.5,5,24],39:[8,5.5,24.5],40:[8.5,6.5,25],41:[9.5,7,25.5],42:[10,8,26],43:[11,9,27]};
  let eu=null;
  const cm=t.match(/^([\d.]+)\s*(cm|厘米)$/);
  if(cm){
    const c=+cm[1];
    const hit=Object.entries(men).find(([,v])=>Math.abs(v[2]-c)<=0.25);
    if(hit)eu=+hit[0];
  }else{
    const m=t.match(/(?:eu|欧码)?\s*(\d{2})/);
    if(m)eu=+m[1];
  }
  if(eu===null||(!men[eu]&&!women[eu]))return '未识别尺码：请输入 36-46 的欧码，或 22.5-29cm 的脚长';
  const row=x=>x?('US '+x[0]+' / UK '+x[1]+' / 日本 '+x[2]+' cm'):'(无对应)';
  return '欧码 EU: '+eu+'\n男款: '+row(men[eu])+'\n女款: '+row(women[eu])+
    '\n\n注：品牌差异约 ±0.5 码，运动鞋建议试穿或按脚长选';
}
// ===== 单位再补充（纸张尺寸 / 辐射剂量 / 光照度）=====
const PAPER={A0:[841,1189],A1:[594,841],A2:[420,594],A3:[297,420],A4:[210,297],A5:[148,210],A6:[105,148],B5:[176,250],LETTER:[216,279]};
function paperSize(s){
  const t=String(s).trim().toUpperCase();
  if(!t)return '可选：'+Object.keys(PAPER).join(' / ');
  const p=PAPER[t];
  if(!p)return '未收录「'+t+'」，可选：'+Object.keys(PAPER).join(' / ');
  const [w,h]=p;
  return t+'：'+w+' × '+h+' mm\n= '+(w/10).toFixed(1)+' × '+(h/10).toFixed(1)+' cm\n'+
    '@300dpi '+Math.round(w/25.4*300)+' × '+Math.round(h/25.4*300)+' px\n'+
    '@72dpi '+Math.round(w/25.4*72)+' × '+Math.round(h/25.4*72)+' px\n'+
    '面积 '+(w*h/100).toFixed(1)+' cm²';
}
function radiationConv(s){
  const m=String(s).trim().match(/^([\d.]+)\s*(gy|mgy|rad|sv|msv|μsv|usv|rem)?$/i);
  if(!m)return '格式：1 mSv（支持 Gy/mGy/rad/Sv/mSv/µSv/rem）';
  const u=(m[2]||'msv').toLowerCase(),v=+m[1];
  const K={gy:1,mgy:0.001,rad:0.01,sv:1,msv:0.001,'μsv':0.000001,usv:0.000001,rem:0.01};
  const f=K[u];if(!f)return '不支持单位：'+u;
  const g=v*f;
  return m[1]+' '+m[2]+' =\n  '+(g*1000).toFixed(3)+' mGy\n  '+(g*100).toFixed(3)+' rad\n  '+
    (g*1000).toFixed(3)+' mSv\n  '+(g*1e6).toFixed(1)+' µSv\n  '+(g*100).toFixed(3)+' rem\n'+
    '提示：Gy 为吸收剂量、Sv 为等效剂量，按权重 1 粗算，实际随射线类型不同';
}
function illuminanceConv(s){
  const m=String(s).trim().match(/^([\d.]+)\s*(lux|lx|fc|footcandle)?$/i);
  if(!m)return '格式：500 lux（支持 lx / fc 英尺烛光）';
  const u=(m[2]||'lux').toLowerCase(),v=+m[1];
  const lux=(u==='fc'||u==='footcandle')?v*10.7639:v;
  return m[1]+' '+m[2]+' =\n  '+lux.toFixed(2)+' lux\n  '+(lux/10.7639).toFixed(2)+' fc\n'+
    '参考：办公室 300~500 lux｜阅读 500｜阴天室外 1000~10000｜晴天 100000+';
}
function tempConv(s){const q=parseUnitQ(s);if(!q)return '格式：100 c（或 212 f / 300 k）';const u=q.u;let c;if(u==='c'||u==='℃'||u==='摄氏')c=q.v;else if(u==='f'||u==='℉'||u==='华氏')c=(q.v-32)*5/9;else if(u==='k'||u==='开尔文')c=q.v-273.15;else return '单位可选：c / f / k';return '摄氏度 = '+fmtNum(c)+'\n华氏度 = '+fmtNum(c*9/5+32)+'\n开尔文 = '+fmtNum(c+273.15)}
function urlParts(s){const t=s.trim();try{const u=new URL(t);const q=[...u.searchParams.entries()];let out='协议: '+u.protocol+'\n主机: '+u.hostname+'\n端口: '+(u.port||'(默认)')+'\n路径: '+u.pathname+'\n查询: '+(u.search||'(无)')+'\n锚点: '+(u.hash||'(无)')+'\n参数: '+q.length+' 个';if(q.length)out+='\n'+q.map(([k,v])=>'  '+k+' = '+v).join('\n');return out}catch(e){return 'URL 无效：'+e.message}}
function qsParse(s){const t=s.trim().replace(/^\?/,'');if(!t)return '格式：a=1&b=2';const p=new URLSearchParams(t);const rows=[];for(const [k,v] of p)rows.push(k+' = '+v);return rows.length?rows.join('\n'):'(无参数)'}
function qsBuild(s){const lines=s.split('\n').map(x=>x.trim()).filter(Boolean);if(!lines.length)return '每行一个 key=value';const p=new URLSearchParams();let bad=0;for(const l of lines){const i=l.indexOf('=');if(i<0){bad++;continue}p.append(l.slice(0,i).trim(),l.slice(i+1).trim())}return p.toString()+(bad?'\n(忽略 '+bad+' 行缺 = 的行)':'')}
function urlJoin(s){const p=s.trim().split(/\s+/);if(p.length<2)return '格式：https://a.com/dir/ page.html';try{return new URL(p[1],p[0]).href}catch(e){return 'URL 无效：'+e.message}}
function urlClean(s){const t=s.trim();try{const u=new URL(t);const drop=[];for(const k of [...u.searchParams.keys()]){if(/^(utm_.*|ga_.*|fbclid|gclid|yclid|msclkid|spm|scm|from|ref|source)$/i.test(k)){drop.push(k);u.searchParams.delete(k)}}return u.href+(drop.length?'\n已移除追踪参数: '+drop.join(', '):'\n(未发现追踪参数)')}catch(e){return 'URL 无效：'+e.message}}
function uBulk(s){
  const lines=String(s).split(/\r?\n/);
  const mode=(lines.shift()||'').trim().toLowerCase();
  if(mode!=='e'&&mode!=='d')return '首行写 e（编码）或 d（解码），其后每行一条';
  const rows=lines.map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '方向后每行一条文本或 URL';
  const out=rows.map(x=>{
    if(mode==='e')return encodeURIComponent(x);
    try{return decodeURIComponent(x)}catch(err){return '(解码失败) '+x}
  });
  return out.join('\n')+'\n\n共 '+rows.length+' 行';
}
function uQsJson(s){
  const t=String(s).trim();
  if(!t)return '粘贴查询串（a=1&b=2）或 JSON 对象';
  if(t.startsWith('{')){
    let o;try{o=JSON.parse(t)}catch(e){return 'JSON 解析失败：'+e.message}
    if(!o||typeof o!=='object'||Array.isArray(o))return '需要 JSON 对象';
    const p=new URLSearchParams();
    Object.keys(o).forEach(k=>{
      const v=o[k];
      if(Array.isArray(v))v.forEach(x=>p.append(k,x));
      else if(v!==null&&v!==undefined)p.append(k,v);
    });
    return p.toString()||'(无参数)';
  }
  let q=t;
  const qi=q.indexOf('?');
  if(/^https?:\/\//i.test(q)&&qi>=0)q=q.slice(qi+1);
  q=q.replace(/^\?/,'').split('#')[0];
  const p=new URLSearchParams(q);
  const out={};
  for(const [k,v] of p){
    if(k in out)out[k]=Array.isArray(out[k])?[...out[k],v]:[out[k],v];
    else out[k]=v;
  }
  return JSON.stringify(out,null,2);
}
function uNorm(s){
  const t=String(s).trim();
  if(!t)return '粘贴 URL，规范化并排序参数';
  let u;try{u=new URL(t)}catch(e){return 'URL 无效：'+e.message}
  u.hash='';
  u.searchParams.sort();
  const qs=u.searchParams.toString();
  return u.origin+u.pathname+(qs?'?'+qs:'')+'\n\n已去锚点并按键排序参数';
}
// ===== URL 补充（域名清单 / Markdown 链接 / 路径分段）=====
function uHostList(s){
  const rows=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个 URL';
  const m=new Map();let bad=0;
  rows.forEach(u=>{
    try{const h=new URL(u).hostname;m.set(h,(m.get(h)||0)+1)}
    catch(e){bad++}
  });
  if(!m.size)return '未解析出有效 URL（共 '+rows.length+' 行，失败 '+bad+'）';
  const list=[...m.entries()].sort((a,b)=>b[1]-a[1]);
  return '共 '+list.length+' 个域名 / '+rows.length+' 条 URL'+(bad?'（失败 '+bad+'）':'')+'\n'+
    list.map(([h,c])=>h+' ×'+c).join('\n');
}
function uToMd(s){
  const rows=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个 URL，输出 Markdown 链接';
  return rows.map(u=>{
    try{const x=new URL(u);const label=(x.hostname+x.pathname).replace(/\/$/,'');return '['+label+']('+u+')'}
    catch(e){return '[无效链接]('+u+')'}
  }).join('\n')+'\n\n共 '+rows.length+' 条';
}
function uSegments(s){
  const t=String(s).trim();
  if(!t)return '输入 URL 或路径，如 https://a.com/x/y/';
  let path=t;
  try{if(/^https?:\/\//i.test(t))path=new URL(t).pathname}catch(e){}
  const segs=path.replace(/^\/+|\/+$/g,'').split('/').filter(Boolean)
    .map(x=>{try{return decodeURIComponent(x)}catch(e){return x}});
  if(!segs.length)return '路径为空（根路径）';
  return '共 '+segs.length+' 段：\n'+segs.map((x,i)=>'  '+(i+1)+'. '+x).join('\n')+
    '\n\n末段（文件名/资源）: '+segs[segs.length-1];
}
// ===== URL 再补充（正文找链接 / 两链接对比 / 基址拆分）=====
function uFind(s){
  const t=String(s);
  const m=t.match(/https?:\/\/[^\s"'<>()[\]{}，。；、]+/gi)||[];
  if(!m.length)return '未发现 http(s) 链接';
  const uniq=[...new Set(m)];
  return '发现 '+m.length+' 条｜去重 '+uniq.length+' 条\n'+
    uniq.slice(0,30).join('\n')+(uniq.length>30?'\n…':'');
}
function uCompare(s){
  const p=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(p.length<2)return '两行各写一个 URL';
  let a,b;
  try{a=new URL(p[0]);b=new URL(p[1])}catch(e){return 'URL 无效：'+e.message}
  const rows=[
    ['协议',a.protocol,b.protocol],
    ['主机',a.hostname,b.hostname],
    ['端口',a.port||'(默认)',b.port||'(默认)'],
    ['路径',a.pathname,b.pathname],
    ['查询',a.search||'(无)',b.search||'(无)'],
    ['锚点',a.hash||'(无)',b.hash||'(无)']
  ];
  const diff=rows.filter(r=>r[1]!==r[2]);
  if(!diff.length)return '两个 URL 各组成部分完全一致';
  return '差异 '+diff.length+' 项：\n'+diff.map(([k,x,y])=>k+': '+x+' → '+y).join('\n');
}
function uBase(s){
  const t=String(s).trim();
  try{
    const u=new URL(t);
    const dir=u.pathname.replace(/[^/]*$/,'');
    const file=u.pathname.slice(dir.length);
    return '原始: '+t+'\nOrigin: '+u.origin+'\n目录: '+dir+
      '\n文件名: '+(file||'(无)')+'\n相对基准: '+u.origin+dir;
  }catch(e){return 'URL 无效：'+e.message}
}

function parseCSV(text){const rows=[];let row=[],f='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else{if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'){row.push(f);rows.push(row);row=[];f=''}else if(c!=='\r')f+=c}}if(f.length||row.length){row.push(f);rows.push(row)}return rows}
function csv2json(s){const r=parseCSV(s.trim());if(r.length<2)return '需要表头 + 至少 1 行数据';const h=r[0];const out=r.slice(1).filter(x=>x.some(v=>v!=='')).map(x=>Object.fromEntries(h.map((k,i)=>[k,x[i]??''])));return JSON.stringify(out,null,2)}
function json2csv(s){let a;try{a=JSON.parse(s)}catch(e){return 'JSON 解析失败：'+e.message}if(!Array.isArray(a)||!a.length)return '需要 JSON 对象数组';const h=[...new Set(a.flatMap(o=>Object.keys(o||{})))];const esc=v=>{v=v==null?'':String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};return [h.join(',')].concat(a.map(o=>h.map(k=>esc(o[k])).join(','))).join('\n')}
function csv2md(s){const r=parseCSV(s.trim());if(!r.length)return '空输入';const esc=v=>String(v).replace(/\|/g,'\\|');return r.map((x,i)=>'| '+x.map(esc).join(' | ')+' |'+(i===0?'\n|'+x.map(()=>' --- ').join('|')+'|':'')).join('\n')}
function csvPick(s){const i=s.indexOf('\n');if(i<0)return '首行写列名或序号，其后为 CSV';const spec=s.slice(0,i).trim();const r=parseCSV(s.slice(i+1).trim());if(r.length<2)return '需要表头 + 数据行';const h=r[0];let idx=h.indexOf(spec);if(idx<0&&/^\d+$/.test(spec))idx=Math.min(h.length,Math.max(1,+spec))-1;if(idx<0||idx>=h.length)return '列不存在，可选：'+h.join(' / ');return r.slice(1).map(x=>x[idx]??'').join('\n')}
function csvStats(s){const r=parseCSV(s.trim()).filter(x=>x.some(v=>v!==''));if(!r.length)return '空输入';const h=r[0],rows=r.length-1;const out=h.map((k,i)=>{const vals=r.slice(1).map(x=>(x[i]??'').trim());const empty=vals.filter(v=>!v).length;const uniq=new Set(vals.filter(Boolean)).size;const nums=vals.filter(v=>v&&!isNaN(Number(v))).map(Number);let line=k+': 非空 '+(vals.length-empty)+'｜空 '+empty+'｜唯一 '+uniq;if(nums.length&&nums.length===vals.length-empty)line+='｜均值 '+fmtNum(nums.reduce((a,b)=>a+b,0)/nums.length)+'｜最小 '+fmtNum(Math.min(...nums))+'｜最大 '+fmtNum(Math.max(...nums));return line});return '数据行 '+rows+'｜列数 '+h.length+'\n'+out.join('\n')}
function md5Bytes(bytes){const rl=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];const K=[];for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296);const bitLen=bytes.length*8;const d=[...bytes,0x80];while(d.length%64!==56)d.push(0);let bl=bitLen;for(let i=0;i<8;i++){d.push(bl&0xff);bl=Math.floor(bl/256)}let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;const rotl=(x,c)=>(x<<c)|(x>>>(32-c));for(let off=0;off<d.length;off+=64){const M=[];for(let j=0;j<16;j++)M[j]=d[off+j*4]|(d[off+j*4+1]<<8)|(d[off+j*4+2]<<16)|(d[off+j*4+3]<<24);let A=a0,B=b0,C=c0,D=d0;for(let i=0;i<64;i++){let F,g;if(i<16){F=(B&C)|(~B&D);g=i}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}else if(i<48){F=B^C^D;g=(3*i+5)%16}else{F=C^(B|~D);g=(7*i)%16}const tmp=D;D=C;C=B;B=(B+rotl((A+F+K[i]+M[g])|0,rl[i]))|0;A=tmp}a0=(a0+A)|0;b0=(b0+B)|0;c0=(c0+C)|0;d0=(d0+D)|0}let hex='';for(const w of [a0,b0,c0,d0])for(let i=0;i<4;i++)hex+=((w>>>(i*8))&0xff).toString(16).padStart(2,'0');return hex}
function md5(s){return md5Bytes(new TextEncoder().encode(s))}
function crc32(s){const b=new TextEncoder().encode(s);const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}let crc=0xFFFFFFFF;for(const x of b)crc=t[(crc^x)&0xff]^(crc>>>8);return ((crc^0xFFFFFFFF)>>>0).toString(16).padStart(8,'0')}
async function shaHex(algo,s){const buf=await crypto.subtle.digest(algo,new TextEncoder().encode(s));return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
function sha1(s){return shaHex('SHA-1',s)}
function sha256(s){return shaHex('SHA-256',s)}
function sha512(s){return shaHex('SHA-512',s)}
function sha384(s){return shaHex('SHA-384',s)}
async function hashAll(s){
  const t=String(s);
  const [a,b,c]=await Promise.all([sha1(t),sha256(t),sha512(t)]);
  return '文本: '+t+'\nUTF-8 字节: '+new TextEncoder().encode(t).length+
    '\nMD5: '+md5(t)+'\nSHA-1: '+a+'\nSHA-256: '+b+'\nSHA-512: '+c+'\nCRC32: '+crc32(t);
}
async function hashVerify(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写期望哈希，其后为原文文本';
  const want=String(s).slice(0,i).trim().toLowerCase();
  const text=String(s).slice(i+1).replace(/\n$/,'');
  const lens={32:'MD5',40:'SHA-1',64:'SHA-256',96:'SHA-384',128:'SHA-512',8:'CRC32'};
  const algo=lens[want.length];
  if(!algo)return '哈希长度 '+want.length+' 无法识别（应为 8/32/40/64/96/128）';
  let got;
  if(algo==='MD5')got=md5(text);
  else if(algo==='CRC32')got=crc32(text);
  else got=await shaHex(algo,text);
  return (got===want?'✓ 匹配':'✗ 不匹配')+'｜算法 '+algo+'\n期望: '+want+'\n实际: '+got;
}
function fnv1a(s){
  const bytes=new TextEncoder().encode(String(s));
  let h32=0x811c9dc5;
  let h64=0xcbf29ce484222325n;
  for(const b of bytes){
    h32=(h32^b)>>>0;h32=Math.imul(h32,0x01000193)>>>0;
    h64=(h64^BigInt(b))&0xffffffffffffffffn;h64=(h64*0x100000001b3n)&0xffffffffffffffffn;
  }
  return '输入字节 '+bytes.length+'\nFNV-1a 32: '+h32.toString(16).padStart(8,'0')+
    '\nFNV-1a 64: '+h64.toString(16).padStart(16,'0')+'\n提示：非加密哈希，适合分桶与快速比对';
}
function adler32(s){
  const bytes=new TextEncoder().encode(String(s));
  let a=1,b=0;
  for(const x of bytes){a=(a+x)%65521;b=(b+a)%65521}
  const v=((b<<16)|a)>>>0;
  return '输入字节 '+bytes.length+'\nAdler-32: '+v.toString(16).padStart(8,'0')+
    '\n十进制: '+v+'\n提示：zlib 校验用，短文本弱于 CRC32';
}
async function hmacGen(s){
  const lines=String(s).split(/\r?\n/);
  if(lines.length<2)return '首行写密钥，其后为消息，如\nkey\nhello';
  if(!globalThis.crypto||!crypto.subtle)return '当前环境不支持 WebCrypto';
  const key=lines[0],msg=lines.slice(1).join('\n');
  const enc=new TextEncoder();
  const k=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const sig=await crypto.subtle.sign('HMAC',k,enc.encode(msg));
  const hex=[...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,'0')).join('');
  return '算法 HMAC-SHA256\n密钥长度 '+key.length+'｜消息长度 '+msg.length+'\n'+hex;
}
function baseConv(s){const p=s.trim().split(/\s+/);if(p.length<3)return '格式：值 源进制 目标进制，如 ff 16 10';const from=+p[1],to=+p[2];if(!(from>=2&&from<=36)||!(to>=2&&to<=36))return '进制范围 2~36';const n=parseInt(p[0],from);if(isNaN(n))return '值无法按 '+from+' 进制解析';return p[0]+' ('+from+') = '+n.toString(to)+' ('+to+')'}
function baseAll(s){const t=s.trim().toLowerCase();let n;if(/^-?0x/.test(t))n=parseInt(t,16);else if(/^-?0b/.test(t))n=parseInt(t.replace('0b',''),2);else if(/^-?0o/.test(t))n=parseInt(t.replace('0o',''),8);else n=parseInt(t,10);if(isNaN(n))return '格式：255 / 0xff / 0b1111 / 0o377';const sign=n<0?'-':'';const a=Math.abs(n);return 'DEC: '+n+'\nHEX: '+sign+a.toString(16)+'\nBIN: '+sign+a.toString(2)+'\nOCT: '+sign+a.toString(8)}
function bitView(s){const n=parseInt(s.trim(),0);if(isNaN(n))return '格式：255 或 0xff';const u=n>>>0;const bin=u.toString(2).padStart(32,'0');const idx=[];for(let i=0;i<32;i++)if((u>>>(31-i))&1)idx.push(31-i);return '32 位: '+bin.match(/.{4}/g).join(' ')+'\n置位下标: '+(idx.length?idx.join(', '):'(无)')+'\n置位个数: '+idx.length+'\n无符号值: '+u}
function bitOps(s){const t=s.trim();let m=t.match(/^(-?\d+)\s*(<<|>>>|>>|\^|&|\|)\s*(-?\d+)$/);if(m){const a=+m[1],b=+m[3],op=m[2];let r;if(op==='&')r=a&b;else if(op==='|')r=a|b;else if(op==='^')r=a^b;else if(op==='<<')r=a<<b;else if(op==='>>')r=a>>b;else r=a>>>b;return t+' = '+r+'（0x'+(r>>>0).toString(16)+'）'}m=t.match(/^~\s*(-?\d+)$/);if(m){const r=~(+m[1]);return t+' = '+r+'（0x'+(r>>>0).toString(16)+'）'}return '格式：12 & 10 / 12 | 10 / 12 ^ 10 / 12 << 2 / 12 >> 2 / ~5'}
function codePoints(s){if(!s)return '输入文本以查看码点';const cps=[...s].map(c=>c.codePointAt(0));return '字符数: '+cps.length+'\n码点(十进制): '+cps.join(' ')+'\n码点(十六进制): '+cps.map(c=>'U+'+c.toString(16).toUpperCase().padStart(4,'0')).join(' ')+'\nUTF-8 字节: '+[...new TextEncoder().encode(s)].join(' ')}
function chmodCalc(s){
  const t=String(s).trim().toLowerCase();
  const tri=v=>((v[0]==='r'?4:0)|(v[1]==='w'?2:0)|(v[2]==='x'?1:0));
  if(/^[0-7]{3,4}$/.test(t)){
    const d=t.padStart(4,'0');
    const sym=[0,1,2].map(i=>{const n=+d[i+1];return (n&4?'r':'-')+(n&2?'w':'-')+(n&1?'x':'-')}).join('');
    const sp=[+d[0]&4?'setuid':'',+d[0]&2?'setgid':'',+d[0]&1?'sticky':''].filter(Boolean).join('+')||'无';
    return '八进制: '+t+'\n符号: '+sym+'\n所有者 '+sym.slice(0,3)+'｜组 '+sym.slice(3,6)+'｜其他 '+sym.slice(6,9)+'\n特殊位: '+sp;
  }
  const m=t.match(/^([r-][w-][x-])([r-][w-][x-])([r-][w-][x-])$/);
  if(!m)return '输入八进制（如 755 / 2755）或符号（如 rwxr-xr-x）';
  return '符号: '+t+'\n八进制: '+[m[1],m[2],m[3]].map(g=>tri(g)).join('')+'\n所有者 '+m[1]+'｜组 '+m[2]+'｜其他 '+m[3];
}
function endianSwap(s){
  const hex=String(s).trim().replace(/^0x/i,'').replace(/[\s_]/g,'').toLowerCase();
  if(!/^[0-9a-f]+$/.test(hex)||hex.length%2)return '输入偶数位十六进制，如 12345678';
  const bytes=hex.match(/.{2}/g),rev=bytes.slice().reverse();
  return '原始: 0x'+hex+'\n高字节在前: '+bytes.join(' ')+'\n低字节在前: '+rev.join(' ')+'\n反转后: 0x'+rev.join('')+'\n字节数 '+bytes.length;
}
function twosComp(s){
  const t=String(s).trim().replace(/^0x/i,'').replace(/[\s_]/g,'');
  if(!/^[0-9a-fA-F]{1,16}$/.test(t))return '输入 1~16 位十六进制，如 ffffffff';
  const bits=t.length*4,u=BigInt('0x'+t);
  const signed=u>=(1n<<BigInt(bits-1))?u-(1n<<BigInt(bits)):u;
  const bin=u.toString(2).padStart(bits,'0').replace(/(.{4})(?=.)/g,'$1 ');
  return '位宽 '+bits+'\n无符号: '+u+'\n有符号(补码): '+signed+'\n二进制: '+bin;
}
function parseNumToken(t){
  const s=String(t).trim();
  if(/^0x[0-9a-f]+$/i.test(s))return parseInt(s.slice(2),16);
  if(/^0b[01]+$/i.test(s))return parseInt(s.slice(2),2);
  if(/^0o[0-7]+$/i.test(s))return parseInt(s.slice(2),8);
  if(/^-?\d+$/.test(s))return parseInt(s,10);
  return NaN;
}
function baseBatch(s){
  const lines=String(s).split('\n').map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return '格式：首行目标进制（2~36），其后每行一个值，如\n16\n255\n0x10';
  const to=parseInt(lines[0],10);
  if(!(to>=2&&to<=36))return '首行需为目标进制（2~36），如\n16\n255';
  const vals=lines.slice(1);
  if(!vals.length)return '请在目标进制后每行写一个值';
  const rows=vals.map(v=>{const n=parseNumToken(v);return isNaN(n)?v+' → (无法解析)':v+' → '+n.toString(to)});
  return '目标 '+to+' 进制（'+vals.length+' 个）：\n'+rows.join('\n');
}
function bitMask(s){
  const w=parseInt(String(s).trim(),10);
  if(!(w>=1&&w<=53))return '请输入位宽 1~53，如 8';
  const mask=Math.pow(2,w)-1;
  const hx=mask.toString(16).toUpperCase().padStart(Math.ceil(w/4),'0');
  return '位宽 '+w+'\n掩码: 0x'+hx+'（十进制 '+mask+'）\n无符号上限: '+mask+
    '\n有符号范围: '+(-Math.pow(2,w-1))+' ~ '+(Math.pow(2,w-1)-1)+'\n二进制: '+mask.toString(2);
}
function baseCalc(s){
  const t=String(s).trim();
  const m=t.match(/^([0-9a-zA-Z]+)\s*(<<|>>>|>>|\+|-|\*|\/|%|&|\||\^)\s*([0-9a-zA-Z]+)$/);
  if(!m)return '格式：0xff + 0b1010 / 0x10 * 8 / 255 >> 2';
  const a=parseNumToken(m[1]),b=parseNumToken(m[3]);
  if(isNaN(a)||isNaN(b))return '无法解析操作数，支持 0x / 0b / 0o / 十进制';
  const op=m[2];let r;
  if(op==='+')r=a+b;else if(op==='-')r=a-b;else if(op==='*')r=a*b;
  else if(op==='/'){if(!b)return '除数不能为 0';r=a/b}
  else if(op==='%'){if(!b)return '除数不能为 0';r=a%b}
  else if(op==='&')r=a&b;else if(op==='|')r=a|b;else if(op==='^')r=a^b;
  else if(op==='<<')r=a<<b;else if(op==='>>')r=a>>b;else r=a>>>b;
  const shown=Number.isInteger(r)?String(r):String(Number(r.toFixed(4)));
  return t+' = '+shown+'（0x'+(r>>>0).toString(16)+'）\nDEC: '+r+'\nBIN: '+(r>>>0).toString(2);
}
function splitPair(s){const i=s.indexOf('\n===\n');if(i<0)return null;return [s.slice(0,i),s.slice(i+5)]}
function lcsDiff(A,B){const n=A.length,m=B.length;const dp=Array.from({length:n+1},()=>new Uint32Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=A[i]===B[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);const out=[];let i=0,j=0;while(i<n||j<m){if(i<n&&j<m&&A[i]===B[j]){out.push({t:'=',v:A[i]});i++;j++}else if(j<m&&(i>=n||dp[i][j+1]>dp[i+1][j])){out.push({t:'+',v:B[j]});j++}else{out.push({t:'-',v:A[i]});i++}}return out}
function diffLines(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const A=p[0].split('\n'),B=p[1].split('\n');if(A.length*B.length>400000)return '文本过大（行数乘积 > 40 万）';return lcsDiff(A,B).map(d=>d.t+' '+d.v).join('\n')}
function diffStats(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const A=p[0].split('\n'),B=p[1].split('\n');if(A.length*B.length>400000)return '文本过大（行数乘积 > 40 万）';const rows=lcsDiff(A,B);const add=rows.filter(d=>d.t==='+').length,del=rows.filter(d=>d.t==='-').length,same=rows.filter(d=>d.t==='=').length;const tot=A.length+B.length;const sim=tot?2*same/tot*100:100;return '新增行 '+add+'\n删除行 '+del+'\n相同行 '+same+'\n行相似度 '+sim.toFixed(1)+'%'}
function textSim(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const bg=t=>{const m=new Map();for(let i=0;i<t.length-1;i++){const g=t.slice(i,i+2);m.set(g,(m.get(g)||0)+1)}return m};const a=bg(p[0]),b=bg(p[1]);let common=0,total=0;for(const [g,c] of a){total+=c;if(b.has(g))common+=Math.min(c,b.get(g))}for(const c of b.values())total+=c;const sim=total?2*common/total*100:100;return '字符二元组相似度: '+sim.toFixed(2)+'%\n原文长度 '+p[0].length+'｜新文长度 '+p[1].length}
function unifiedDiff(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const A=p[0].split('\n'),B=p[1].split('\n');if(A.length*B.length>400000)return '文本过大（行数乘积 > 40 万）';return '--- 原文\n+++ 新文\n@@\n'+lcsDiff(A,B).map(d=>(d.t==='='?' ':d.t)+d.v).join('\n')}
function firstDiff(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const a=p[0],b=p[1];const n=Math.min(a.length,b.length);let i=0;while(i<n&&a[i]===b[i])i++;if(i===n&&a.length===b.length)return '两段文本完全一致（长度 '+a.length+'）';const line=a.slice(0,i).split('\n').length;const col=i-a.lastIndexOf('\n',i-1);const c=8;return '首个差异：原文第 '+line+' 行第 '+col+' 列（字符偏移 '+i+'）\n原文: '+JSON.stringify(a.slice(Math.max(0,i-c),i+c))+'\n新文: '+JSON.stringify(b.slice(Math.max(0,i-c),i+c))}
function difNormStats(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const norm=t=>t.replace(/[ \t]+/g,' ').replace(/\r/g,'').split('\n').map(x=>x.trim()).join('\n').toLowerCase();const a=norm(p[0]),b=norm(p[1]);if(a===b)return '忽略空白与大小写后：完全一致（原文 '+p[0].length+' 字符）';const r=lcsDiff(a.split('\n'),b.split('\n'));const add=r.filter(d=>d.t==='+').length,del=r.filter(d=>d.t==='-').length,same=r.filter(d=>d.t==='=').length;return '忽略空白与大小写后仍不同\n新增行 '+add+'｜删除行 '+del+'｜相同行 '+same}
function difWords(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const tok=t=>t.match(/[\u4e00-\u9fa5]|[A-Za-z0-9_]+|[^\s]/g)||[];const A=tok(p[0]),B=tok(p[1]);if(A.length*B.length>200000)return '文本过大（词数乘积 > 20 万）';const r=lcsDiff(A,B);const st={add:r.filter(d=>d.t==='+').length,del:r.filter(d=>d.t==='-').length};return r.map(d=>d.t==='='?d.v:d.t+d.v).join(' ')+'\n\n新增词 '+st.add+'｜删除词 '+st.del}
function difSets(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const to=t=>[...new Set(t.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))];const A=to(p[0]),B=to(p[1]);const hasB=new Set(B),hasA=new Set(A);const inter=A.filter(x=>hasB.has(x)),onlyA=A.filter(x=>!hasB.has(x)),onlyB=B.filter(x=>!hasA.has(x)),uni=[...A,...onlyB];const head='A 独有 '+onlyA.length+'｜B 独有 '+onlyB.length+'｜交集 '+inter.length+'｜并集 '+uni.length;const block=(k,v)=>'\n--- '+k+' ('+v.length+') ---\n'+(v.length?v.join('\n'):'(无)');return head+block('A 独有',onlyA)+block('B 独有',onlyB)+block('交集',inter)}
// ===== 差异补充（并排视图 / 编辑距离 / HTML 标注）=====
function difSideBySide(s){
  const p=String(s).split(/^===\s*$/m);
  if(p.length<2)return '两段文本用单独一行 === 分隔';
  const a=p[0].replace(/^\n+|\n+$/g,'').split(/\r?\n/),b=p.slice(1).join('\n').replace(/^\n+|\n+$/g,'').split(/\r?\n/);
  const n=Math.max(a.length,b.length);
  const rows=[];
  for(let i=0;i<n;i++){
    const x=a[i]===undefined?'':a[i],y=b[i]===undefined?'':b[i];
    rows.push(String(i+1).padStart(3,' ')+(x===y?' ':'*')+x.padEnd(20,' ')+' │ '+y);
  }
  return '  #| 原文                 | 对比\n'+rows.slice(0,200).join('\n')+
    '\n\n共 '+n+' 行（* 标为不同行，按行号对齐）';
}
function levDistance(s){
  const p=String(s).split(/^===\s*$/m);
  if(p.length<2)return '两段文本用单独一行 === 分隔';
  const a=[...p[0].trim()],b=[...p.slice(1).join('\n').trim()];
  if(a.length>400||b.length>400)return '单段文本请控制在 400 字符内';
  const dp=Array.from({length:a.length+1},(_,i)=>[i]);
  for(let j=1;j<=b.length;j++)dp[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  }
  const d=dp[a.length][b.length];
  const max=Math.max(a.length,b.length)||1;
  return '编辑距离 '+d+'（字符级）\n相似度 '+((1-d/max)*100).toFixed(2)+'%\n长度 '+a.length+' vs '+b.length+
    '\n\n新增/删除/替换各计 1 步';
}
function difHtml(s){
  const p=String(s).split(/^===\s*$/m);
  if(p.length<2)return '两段文本用单独一行 === 分隔';
  const a=p[0].replace(/^\n+|\n+$/g,'').split(/\r?\n/);
  const b=p.slice(1).join('\n').replace(/^\n+|\n+$/g,'').split(/\r?\n/);
  const esc=v=>v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const n=Math.max(a.length,b.length);
  const out=[];
  for(let i=0;i<n;i++){
    const x=a[i],y=b[i];
    if(x===y)out.push('<div>  '+esc(x||'')+'</div>');
    else{
      if(x!==undefined)out.push('<div class="del">- '+esc(x)+'</div>');
      if(y!==undefined)out.push('<div class="ins">+ '+esc(y)+'</div>');
    }
  }
  return '<div class="diff">\n'+out.slice(0,200).join('\n')+'\n</div>';
}

// ===== 差异再补充（带行号 / 公共行 / 忽略空行）=====
function difNumbered(s){
  const p=splitPair(String(s));
  if(!p)return '两段文本用单独一行 === 分隔';
  const A=p[0].split('\n'),B=p[1].split('\n');
  if(A.length*B.length>400000)return '文本过大（行数乘积 > 40 万）';
  const rows=lcsDiff(A,B);
  let i=0,j=0;
  const pad=x=>String(x).padStart(3);
  return rows.slice(0,300).map(d=>{
    if(d.t==='='){i++;j++;return ' '+pad(i)+' '+pad(j)+'  '+d.v}
    if(d.t==='-'){i++;return '-'+pad(i)+'    '+'  '+d.v}
    j++;return '    '+pad(j)+' +'+d.v;
  }).join('\n');
}
function difCommonLines(s){
  const p=splitPair(String(s));
  if(!p)return '两段文本用单独一行 === 分隔';
  const setB=new Set(p[1].split('\n').map(x=>x.trim()).filter(Boolean));
  const seen=new Set(),out=[];
  for(const l of p[0].split('\n').map(x=>x.trim()).filter(Boolean)){
    if(setB.has(l)&&!seen.has(l)){seen.add(l);out.push(l)}
  }
  return out.length?'公共行 '+out.length+' 条：\n'+out.join('\n'):'无公共行';
}
function difIgnoreBlank(s){
  const p=splitPair(String(s));
  if(!p)return '两段文本用单独一行 === 分隔';
  const clean=t=>t.split(/\r?\n/).filter(x=>x.trim()).map(x=>x.trim()).join('\n');
  const a=clean(p[0]),b=clean(p[1]);
  if(a===b)return '忽略空行与行首尾空白后：完全一致';
  const rows=lcsDiff(a.split('\n'),b.split('\n'));
  return '忽略空行后仍不同\n新增行 '+rows.filter(d=>d.t==='+').length+
    '｜删除行 '+rows.filter(d=>d.t==='-').length;
}
// ===== 差异补充（字符级 / 忽略顺序 / 行匹配）=====
function charDiff(s){
  const p=splitPair(String(s));
  if(!p)return '两段文本用单独一行 === 分隔';
  const a=p[0], b=p[1];
  let i=0; while(i<a.length&&i<b.length&&a[i]===b[i])i++;
  let j=0; while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j])j++;
  const del=a.slice(i,a.length-j), ins=b.slice(i,b.length-j);
  if(!del&&!ins)return '两段文本完全相同（'+a.length+' 字符）';
  return '首个差异在第 '+(i+1)+' 字符｜共同后缀 '+(j?j+' 字符':'0')+
    '\n- 左删「'+del.slice(0,120)+'」\n+ 右增「'+ins.slice(0,120)+'」';
}
function multisetEq(s){
  const p=splitPair(String(s));
  if(!p)return '两段文本用单独一行 === 分隔';
  const cnt=t=>{const m=new Map();t.split(/\r?\n/).filter(x=>x.trim()).forEach(x=>{const k=x.trim();m.set(k,(m.get(k)||0)+1)});return m};
  const A=cnt(p[0]), B=cnt(p[1]), keys=new Set([...A.keys(),...B.keys()]);
  const onlyA=[], onlyB=[];
  keys.forEach(k=>{const d=(A.get(k)||0)-(B.get(k)||0);if(d>0)onlyA.push(k+' ×'+d);else if(d<0)onlyB.push(k+' ×'+(-d))});
  if(!onlyA.length&&!onlyB.length)return '忽略顺序后一致（共 '+keys.size+' 种行）';
  return '忽略顺序后不一致：左多 '+onlyA.length+' 种｜右多 '+onlyB.length+' 种\n'+
    [...onlyA.slice(0,10).map(x=>'- '+x),...onlyB.slice(0,10).map(x=>'+ '+x)].join('\n');
}
function lineMatch(s){
  const p=splitPair(String(s));
  if(!p)return '两段文本用单独一行 === 分隔';
  const L=p[0].split(/\r?\n/).filter(x=>x.trim()), R=p[1].split(/\r?\n/).filter(x=>x.trim());
  if(!L.length||!R.length)return '左右两侧都需有非空行';
  const dice=(x,y)=>{
    const m=new Map();
    for(let i=0;i<x.length-1;i++){const k=x.slice(i,i+2);m.set(k,(m.get(k)||0)+1)}
    let c=0;
    for(let i=0;i<y.length-1;i++){const k=y.slice(i,i+2);const v=m.get(k)||0;if(v){c++;m.set(k,v-1)}}
    return 2*c/(Math.max(1,x.length-1)+Math.max(1,y.length-1));
  };
  const used=new Set(), rows=[];
  L.slice(0,50).forEach((l,idx)=>{
    let best=-1, bi=-1;
    R.forEach((r,ri)=>{
      if(used.has(ri))return;
      const sc=dice(l,r);
      if(sc>best){best=sc;bi=ri}
    });
    if(bi>=0&&best>=0.4){used.add(bi);rows.push('L'+(idx+1)+' ↔ R'+(bi+1)+'（'+Math.round(best*100)+'%）'+l.slice(0,24))}
    else rows.push('L'+(idx+1)+' ↔ 无匹配 '+l.slice(0,24));
  });
  return '匹配 '+rows.filter(x=>!x.includes('无匹配')).length+' / '+rows.length+' 行（阈值 40%）\n'+rows.slice(0,30).join('\n');
}

function dateTs(s){const t=s.trim();const n=/^-?\d+$/.test(t)?Number(t):NaN;if(!isNaN(n)){const ms=Math.abs(n)>=1e12?n:n*1000;const d=new Date(ms);return 'ISO: '+d.toISOString()+'\n本地: '+d.toLocaleString('zh-CN')+'\n秒: '+Math.floor(ms/1000)+'\n毫秒: '+ms}const d=new Date(t);if(isNaN(d))return '格式：1700000000 或 2026-01-01 12:00:00';return 'ISO: '+d.toISOString()+'\n本地: '+d.toLocaleString('zh-CN')+'\n秒: '+Math.floor(d.getTime()/1000)+'\n毫秒: '+d.getTime()}
function dateDiff2(s){const p=s.trim().split(/[\s,，]+/);if(p.length<2)return '格式：2026-01-01,2026-12-31';const a=new Date(p[0]),b=new Date(p[1]);if(isNaN(a)||isNaN(b))return '(日期无效)';const d=Math.round((b-a)/86400000);return p[0]+' → '+p[1]+'\n相差 '+d+' 天｜'+(Math.abs(d)/7).toFixed(1)+' 周\n含首尾 '+(Math.abs(d)+1)+' 天'}
function dateAdd(s){const m=s.trim().match(/^(\d{4}-\d{2}-\d{2})\s*([+-]\d+)$/);if(!m)return '格式：2026-01-01 +30';const d=new Date(m[1]+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+(+m[2]));return m[1]+' '+m[2]+' 天 → '+d.toISOString().slice(0,10)+'（周'+'日一二三四五六'[d.getUTCDay()]+'）'}
function workdays(s){const m=s.trim().match(/^(\d{4})-(\d{2})$/);if(!m)return '格式：2026-11';const y=+m[1],mo=+m[2]-1;const days=new Date(Date.UTC(y,mo+1,0)).getUTCDate();let n=0;for(let d=1;d<=days;d++){const wd=new Date(Date.UTC(y,mo,d)).getUTCDay();if(wd>=1&&wd<=5)n++}return y+'-'+String(mo+1).padStart(2,'0')+' 工作日 '+n+' 天（周一~周五，未扣法定节假日）'}
function tzConv(s){const m=s.trim().match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(?::(\d{2}))?\s*([+-]\d{2}:?\d{2})\s*([+-]\d{2}:?\d{2})$/);if(!m)return '格式：2026-01-01 12:00 +08:00 -05:00';const off=v=>{const sign=v[0]==='-'?-1:1;return sign*((+v.slice(1,3))*60+(+v.slice(-2)))};const p=m[1].split('-'),q=m[2].split(':');const wall=Date.UTC(+p[0],+p[1]-1,+p[2],+q[0],+q[1],+(m[3]||0));const utc=wall-off(m[4])*60000;const tgt=new Date(utc+off(m[5])*60000).toISOString().slice(0,16).replace('T',' ');return '源: '+m[1]+' '+m[2]+' (UTC'+m[4]+')\n目标: '+tgt+' (UTC'+m[5]+')\nUTC: '+new Date(utc).toISOString().slice(0,16).replace('T',' ')+'Z'}
function parseNums(s){return s.trim().split(/[\s,，]+/).map(Number)}
function loanPmt(s){const p=parseNums(s);if(p.length<3||p.some(x=>!isFinite(x)))return '格式：1000000,4.2,30（本金,年利率%,年数）';const P=p[0],rate=p[1],years=p[2];const r=rate/100/12,n=Math.round(years*12);if(P<=0||n<=0)return '(本金与年数需大于 0)';const m=r===0?P/n:P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);const total=m*n;return '月供 '+m.toFixed(2)+'\n总还款 '+total.toFixed(2)+'\n总利息 '+(total-P).toFixed(2)+'\n期数 '+n}
function loanPrincipal(s){const p=parseNums(s);if(p.length<3||p.some(x=>!isFinite(x)))return '格式：1000000,4.2,30（本金,年利率%,年数）';const P=p[0],rate=p[1],years=p[2];const r=rate/100/12,n=Math.round(years*12);if(P<=0||n<=0)return '(本金与年数需大于 0)';const head=P/n+P*r;const last=P/n+(P/n)*r;const totalInt=P*r*(n+1)/2;return '首月 '+head.toFixed(2)+'\n末月 '+last.toFixed(2)+'\n总利息 '+totalInt.toFixed(2)+'\n总还款 '+(P+totalInt).toFixed(2)}
function compound(s){const p=parseNums(s);if(p.length<3)return '格式：10000,5,10（本金,年利率%,年数）';const P=p[0],r=p[1]/100,y=p[2];return '终值 '+(P*Math.pow(1+r,y)).toFixed(2)+'\n收益 '+(P*Math.pow(1+r,y)-P).toFixed(2)}
function sip(s){const p=parseNums(s);if(p.length<3)return '格式：1000,5,10（每月投入,年化%,年数）';const M=p[0],r=p[1]/100/12,n=Math.round(p[2]*12);const fv=r===0?M*n:M*(Math.pow(1+r,n)-1)/r;return '期末总值 '+fv.toFixed(2)+'\n累计投入 '+(M*n).toFixed(2)+'\n收益 '+(fv-M*n).toFixed(2)}
function inflation(s){const p=parseNums(s);if(p.length<3)return '格式：1000000,3,10（金额,通胀%,年数）';const P=p[0],i=p[1]/100,y=p[2];const now=P/Math.pow(1+i,y);return y+' 年后的 '+P+' 元\n≈ 现在 '+now.toFixed(2)+' 元购买力\n缩水 '+(P-now).toFixed(2)+' 元'}

// ===== Agent 工具集（迁移自 WeaveFox，供 agent 调用；纯前端本地处理）=====
function agentOutline(s){
  if(!s.trim())return '粘贴 Markdown 文本，输出缩进标题大纲';
  const lines=s.split(/\r?\n/);const out=[];const cnt={1:0,2:0,3:0,4:0,5:0,6:0};
  for(const ln of lines){const m=ln.match(/^(#{1,6})\s+(.*)$/);if(!m)continue;const lv=m[1].length;cnt[lv]++;out.push('  '.repeat(lv-1)+'- '+m[2].trim()+'  [H'+lv+']')}
  if(!out.length)return '未找到 Markdown 标题（# 开头）';
  return '标题 '+out.length+' 个\n'+out.join('\n')+'\n\n各级数量：'+[1,2,3,4,5,6].map(l=>'H'+l+' '+cnt[l]).join('｜')
}
function agentMd2Html(s){
  if(!s.trim())return '粘贴 Markdown 文本，输出 HTML 片段';
  const esc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const inline=x=>esc(x).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>');
  const out=[];let list=false;
  for(const raw of s.split(/\r?\n/)){
    const ln=raw.trimEnd();
    const h=ln.match(/^(#{1,6})\s+(.*)$/);
    if(h){if(list){out.push('</ul>');list=false}out.push('<h'+h[1].length+'>'+inline(h[2])+'</h'+h[1].length+'>');continue}
    const li=ln.match(/^\s*[-*]\s+(.*)$/);
    if(li){if(!list){out.push('<ul>');list=true}out.push('<li>'+inline(li[1])+'</li>');continue}
    if(list){out.push('</ul>');list=false}
    if(!ln.trim()){continue}
    out.push('<p>'+inline(ln)+'</p>');
  }
  if(list)out.push('</ul>');
  return out.join('\n')
}
function agentKeywords(s){
  const t=s.trim();if(!t)return '粘贴中文或英文段落，输出 Top10 关键词';
  const stop=new Set(['的','了','和','是','在','我','有','就','不','人','都','一','一个','上','也','很','到','说','要','去','你','会','着','没有','看','好','自己','这','那','与','及','或','而','被','把','让','对','从','为','以','于','中','之','其','并','等','个','我们','你们','他们','以及','但是','因为','所以','如果','可以','需要','进行','通过','这个','那个','什么','怎么','如何']);
  const freq=new Map();
  for(const seg of (t.match(/[\u4e00-\u9fa5]{2,}/g)||[])){for(let i=0;i<seg.length-1;i++){const g=seg.slice(i,i+2);if(stop.has(g))continue;freq.set(g,(freq.get(g)||0)+1)}}
  const enStop=new Set(['the','and','for','with','that','this','from','are','was','were','have','has','had','not','but','you','your','can','will','would','should','there','their','they','them','then','than','into','about','over','under','more','most','some','such','only','also','been','being','when','what','which','who','how','why','all','any','each','other','our','out','use','using','used']);
  for(const w of (t.toLowerCase().match(/[a-z][a-z0-9_+-]{2,}/g)||[])){if(enStop.has(w))continue;freq.set(w,(freq.get(w)||0)+1)}
  const top=[...freq.entries()].sort((a,b)=>b[1]-a[1]).slice(0,10);
  if(!top.length)return '未提取到关键词（文本过短或无有效词）';
  const max=top[0][1];
  return 'Top '+top.length+' 关键词（权重=词频/最高词频）\n'+top.map(([k,v],i)=>String(i+1).padStart(2)+'. '+k+'  ×'+v+'  权重 '+(v/max).toFixed(2)).join('\n')
}
function agentLineChart(s){
  const nums=s.split(/[,，\s]+/).map(Number).filter(x=>isFinite(x));
  if(nums.length<2)return '格式：12,18,9,24（逗号分隔数值，至少 2 个）';
  const W=640,H=220,P=30;const mn=Math.min(...nums),mx=Math.max(...nums);const span=(mx-mn)||1;
  const pts=nums.map((v,i)=>[P+i*(W-2*P)/(nums.length-1), H-P-(v-mn)/span*(H-2*P)]);
  const poly=pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const dots=pts.map(p=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3" fill="#4338ca"/>').join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><rect width="100%" height="100%" fill="#fff"/><line x1="'+P+'" y1="'+(H-P)+'" x2="'+(W-P)+'" y2="'+(H-P)+'" stroke="#cbd5e1"/><line x1="'+P+'" y1="'+P+'" x2="'+P+'" y2="'+(H-P)+'" stroke="#cbd5e1"/><polyline fill="none" stroke="#4338ca" stroke-width="2" points="'+poly+'"/>'+dots+'</svg>\n\n最大值 '+mx+'｜最小值 '+mn+'｜个数 '+nums.length+'｜末值 '+nums[nums.length-1]
}
function agentSvgChart(s){
  const rows=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(.+?)\s*[:：,，]\s*(-?\d+(?:\.\d+)?)$/);return m?{k:m[1],v:+m[2]}:null}).filter(Boolean);
  if(!rows.length)return '每行一个「标签:数值」，如 一月:12';
  const W=640,rowH=34,P=110,H=rows.length*rowH+20;const mx=Math.max(...rows.map(r=>Math.abs(r.v)))||1;
  const bars=rows.map((r,i)=>{const w=Math.max(2,Math.abs(r.v)/mx*(W-P-60));const y=10+i*rowH;const color=r.v<0?'#dc2626':'#4338ca';return '<text x="8" y="'+(y+15)+'" font-size="12" fill="#334155">'+String(r.k).slice(0,14)+'</text><rect x="'+P+'" y="'+y+'" width="'+w.toFixed(1)+'" height="18" rx="3" fill="'+color+'"/><text x="'+(P+w+6).toFixed(1)+'" y="'+(y+14)+'" font-size="12" fill="#475569">'+r.v+'</text>'}).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><rect width="100%" height="100%" fill="#fff"/>'+bars+'</svg>\n\n共 '+rows.length+' 项｜最大绝对值 '+mx
}
function agentBatchTrim(s){
  const items=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!items.length)return '每行一个文件名/条目，生成带进度的清单';
  const out=items.map((x,i)=>'- ['+(i===0?'x':' ')+'] '+x+'  ('+(i+1)+'/'+items.length+')');
  return '共 '+items.length+' 项｜已完成 1｜进度 '+Math.round(1/items.length*100)+'%\n'+out.join('\n')+'\n\n进度条：'+'█'.repeat(Math.max(1,Math.round(1/items.length*20))).padEnd(20,'░')
}
function agentNameCase(s){
  const t=s.trim();if(!t)return '输入英文词组或变量名，如 user profile id';
  const words=t.replace(/([a-z0-9])([A-Z])/g,'$1 $2').split(/[\s_\-]+/).filter(Boolean).map(w=>w.toLowerCase());
  if(!words.length)return '未识别到英文单词';
  const cap=w=>w.charAt(0).toUpperCase()+w.slice(1);
  return 'camelCase: '+words.map((w,i)=>i?cap(w):w).join('')+
    '\nPascalCase: '+words.map(cap).join('')+
    '\nsnake_case: '+words.join('_')+
    '\nkebab-case: '+words.join('-')+
    '\nCONSTANT_CASE: '+words.join('_').toUpperCase()
}
function agentRecovery(s){
  const m=s.trim().match(/^(\d+)\s*[x×,\s]\s*(\d+)$/);if(!m)return '格式：10,4（组数,每组字符数）';
  const groups=Math.min(Math.max(+m[1],1),200),len=Math.min(Math.max(+m[2],4),12);
  const cs='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const buf=new Uint32Array(groups*len);
  (crypto.getRandomValues?crypto.getRandomValues(buf):buf.forEach((_,i)=>buf[i]=Math.random()*4294967296));
  const codes=[];for(let g=0;g<groups;g++){let c='';for(let i=0;i<len;i++)c+=cs[buf[g*len+i]%cs.length];codes.push(c.slice(0,Math.ceil(len/2))+'-'+c.slice(Math.ceil(len/2)))}
  return '恢复码 '+groups+' 组 × '+len+' 位（去除易混 0O1I）\n'+codes.join('\n')
}
function agentHeaders(s){
  return 'HTTP 状态码速查\n200 OK｜201 Created｜204 No Content\n301 永久重定向｜302 临时重定向｜304 Not Modified\n400 参数错误｜401 未认证｜403 无权限｜404 不存在｜409 冲突｜422 语义错误｜429 限流\n500 服务端错误｜502 网关错误｜503 不可用｜504 网关超时\n\n常用请求头\nAccept｜Accept-Encoding｜Authorization｜Content-Type｜Cookie｜Origin｜Referer｜User-Agent｜X-Request-Id\n\n常用响应头\nCache-Control｜Content-Type｜ETag｜Location｜Set-Cookie｜Strict-Transport-Security｜X-Content-Type-Options\n\n排查顺序：确认状态码 → 看 X-Request-Id 关联日志 → 核 Request/Response 头 → 复现请求'
}
function agentZod(s){
  let o;try{o=JSON.parse(s)}catch(e){return '解析失败：'+e.message}
  const zod=(v,ind)=>{
    const p='  '.repeat(ind);
    if(v===null)return 'z.null()';
    if(Array.isArray(v))return v.length?'z.array('+zod(v[0],ind)+')':'z.array(z.unknown())';
    const t=typeof v;
    if(t==='string')return 'z.string()';
    if(t==='number')return Number.isInteger(v)?'z.number().int()':'z.number()';
    if(t==='boolean')return 'z.boolean()';
    if(t==='object')return 'z.object({\n'+Object.entries(v).map(([k,x])=>p+'  '+JSON.stringify(k)+': '+zod(x,ind+1)).join(',\n')+'\n'+p+'})';
    return 'z.unknown()';
  };
  return 'import { z } from "zod";\n\nexport const schema = '+zod(o,0)+';\n\n// 推断类型\nexport type Data = z.infer<typeof schema>;'
}
function agentStructDiff(s){
  const i=s.indexOf('\n===\n');if(i<0)return '用一行 === 分隔两段 JSON';
  let a,b;try{a=JSON.parse(s.slice(0,i));b=JSON.parse(s.slice(i+5))}catch(e){return 'JSON 解析失败：'+e.message}
  const out=[];
  const walk=(x,y,p)=>{
    if(typeof x!==typeof y||Array.isArray(x)!==Array.isArray(y)||(x===null)!==(y===null)){out.push('~ '+p+'：类型变化');return}
    if(x&&typeof x==='object'){
      const ka=Object.keys(x),kb=Object.keys(y);
      for(const k of ka)if(!(k in y))out.push('- '+p+'.'+k+'（删除）');
      for(const k of kb)if(!(k in x))out.push('+ '+p+'.'+k+'（新增）');
      for(const k of ka)if(k in y)walk(x[k],y[k],p+'.'+k);
      return;
    }
    if(x!==y)out.push('~ '+p+'：'+JSON.stringify(x)+' → '+JSON.stringify(y));
  };
  walk(a,b,'$');
  return out.length?'差异 '+out.length+' 处：\n'+out.join('\n'):'两段 JSON 结构一致'
}
async function agentHmac(s){
  const i=s.indexOf(',');if(i<0)return '格式：密钥,消息';
  const key=s.slice(0,i).trim(),msg=s.slice(i+1);
  try{
    const enc=new TextEncoder();
    const k=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
    const sig=await crypto.subtle.sign('HMAC',k,enc.encode(msg));
    const hex=[...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,'0')).join('');
    const salted=await crypto.subtle.digest('SHA-256',enc.encode(key+':'+msg));
    const shex=[...new Uint8Array(salted)].map(b=>b.toString(16).padStart(2,'0')).join('');
    return 'HMAC-SHA256: '+hex+'\n加盐 SHA-256(key:msg): '+shex+'\n密钥长度 '+key.length+'｜消息长度 '+msg.length
  }catch(e){return '计算失败：'+e.message}
}
function agentJwt(s){
  const t=s.trim();const parts=t.split('.');if(parts.length<2)return '粘贴 JWT（header.payload.signature）';
  const dec=(x)=>{try{return JSON.parse(decodeURIComponent(escape(atob(x.replace(/-/g,'+').replace(/_/g,'/')))))}catch(e){return null}};
  const h=dec(parts[0]),p=dec(parts[1]);
  if(!h&&!p)return '无法解码：不是有效的 base64url JWT';
  const out=['header: '+JSON.stringify(h,null,2),'payload: '+JSON.stringify(p,null,2)];
  if(p&&p.exp){const d=new Date(p.exp*1000);out.push('exp: '+d.toISOString()+'（'+(d>new Date()?'未过期':'已过期')+'）')}
  if(p&&p.iat)out.push('iat: '+new Date(p.iat*1000).toISOString());
  out.push('signature: '+(parts[2]?'已提供（长度 '+parts[2].length+'）':'缺失'));
  return out.join('\n')
}
function agentJ2Yaml(s){
  let o;try{o=JSON.parse(s)}catch(e){return '解析失败：'+e.message}
  const q=v=>{
    if(v===null)return 'null';
    if(typeof v==='number'||typeof v==='boolean')return String(v);
    if(typeof v==='string')return /^[A-Za-z0-9_\-./\u4e00-\u9fa5]+$/.test(v)&&!/^(true|false|null|yes|no)$/i.test(v)?v:JSON.stringify(v);
    return JSON.stringify(v);
  };
  const walk=(v,ind)=>{
    const p='  '.repeat(ind);
    if(Array.isArray(v)){if(!v.length)return '[]';return v.map(x=>typeof x==='object'&&x!==null?p+'- '+walk(x,ind+1).trim():p+'- '+q(x)).join('\n')}
    if(v&&typeof v==='object'){const ks=Object.keys(v);if(!ks.length)return '{}';return ks.map(k=>{const val=v[k];if(val&&typeof val==='object')return p+k+':\n'+walk(val,ind+1);return p+k+': '+q(val)}).join('\n')}
    return p+q(v);
  };
  return walk(o,0)
}
function agentRing(s){
  const p=s.trim().split(/[\s,]+/);if(p.length<1)return '格式：65,120,12,#4338ca（百分比,尺寸,线宽,颜色）';
  const pct=Math.max(0,Math.min(100,Number(p[0])||0)),size=Math.max(60,Math.min(400,Number(p[1])||120)),w=Math.max(4,Math.min(30,Number(p[2])||12)),color=p[3]||'#4338ca';
  const r=(size-w)/2,c=2*Math.PI*r,off=c*(1-pct/100);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="#e5e7eb" stroke-width="'+w+'"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/><text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" font-size="'+(size/5)+'" fill="#1f2937">'+pct+'%</text></svg>\n\n进度 '+pct+'%｜周长 '+c.toFixed(1)+'｜偏移 '+off.toFixed(1)
}
function agentTable2Json(s){
  const rows=s.split(/\r?\n/).map(x=>x.trim()).filter(x=>x.startsWith('|'));
  if(rows.length<2)return '粘贴 Markdown 表格（| 开头，第二行分隔）';
  const cells=r=>r.replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
  const head=cells(rows[0]);
  const arr=rows.slice(2).map(cells).map(r=>{const o={};head.forEach((h,i)=>o[h]=r[i]??'');return o});
  return JSON.stringify(arr,null,2)
}

// ===== 号码与单据校验（身份证 / 银行卡 / 信用代码 / IMEI / 批量联系方式）=====
const ID_W=[7,9,10,5,8,4,2,1,6,3,7,9,10,5,8,4,2];
const ID_C=['1','0','X','9','8','7','6','5','4','3','2'];
const PROV={11:'北京',12:'天津',13:'河北',14:'山西',15:'内蒙古',21:'辽宁',22:'吉林',23:'黑龙江',31:'上海',32:'江苏',33:'浙江',34:'安徽',35:'福建',36:'江西',37:'山东',41:'河南',42:'湖北',43:'湖南',44:'广东',45:'广西',46:'海南',50:'重庆',51:'四川',52:'贵州',53:'云南',54:'西藏',61:'陕西',62:'甘肃',63:'青海',64:'宁夏',65:'新疆',71:'台湾',81:'香港',82:'澳门'};
function idcardCheck(s){
  const t=s.trim().toUpperCase();
  if(!/^\d{17}[\dX]$/.test(t))return '格式：18 位身份证号（末位可为 X）\n当前长度 '+t.length;
  let sum=0;for(let i=0;i<17;i++)sum+=+t[i]*ID_W[i];
  const expect=ID_C[sum%11];
  const birth=t.slice(6,14);
  const y=+birth.slice(0,4),m=+birth.slice(4,6),d=+birth.slice(6,8);
  const dt=new Date(Date.UTC(y,m-1,d));
  const dateOk=dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d;
  const age=dateOk?Math.floor((Date.now()-dt.getTime())/31557600000):null;
  const prov=PROV[+t.slice(0,2)]||'未知地区';
  return '校验位 '+(t[17]===expect?'✓ 通过':'✗ 不匹配（应为 '+expect+'）')+
    '\n出生日期 '+(dateOk?birth.slice(0,4)+'-'+birth.slice(4,6)+'-'+birth.slice(6,8)+'（约 '+age+' 岁）':'✗ 无效 '+birth)+
    '\n性别 '+((+t[16])%2?'男':'女')+
    '\n归属地 '+prov+
    '\n长度 '+t.length+'｜模式 ✓'
}
function luhnSum(t){let n=0,alt=false;for(let i=t.length-1;i>=0;i--){let d=+t[i];if(alt){d*=2;if(d>9)d-=9}n+=d;alt=!alt}return n}
function cardOrg(t){
  if(/^4/.test(t))return 'Visa';
  if(/^(5[1-5]|2[2-7])/.test(t))return 'MasterCard';
  if(/^3[47]/.test(t))return 'American Express';
  if(/^35/.test(t))return 'JCB';
  if(/^(6011|65)/.test(t))return 'Discover';
  if(/^62/.test(t))return '银联 UnionPay';
  return '未识别（按 Luhn 判定）';
}
function bankcardCheck(s){
  const t=s.trim().replace(/[\s-]/g,'');
  if(!/^\d{12,19}$/.test(t))return '格式：12~19 位卡号（可含空格/短横）';
  const ok=luhnSum(t)%10===0;
  return (ok?'✓ Luhn 通过':'✗ Luhn 未通过')+
    '\n卡组织 '+cardOrg(t)+
    '\n长度 '+t.length+'｜首 6 位 '+t.slice(0,6)+'｜末 4 位 '+t.slice(-4)+
    '\n提示：仅做格式校验，不查询发卡行、不联网'
}
const USCC_C='0123456789ABCDEFGHJKLMNPQRTUWXY';
const USCC_W=[1,3,9,27,19,26,16,17,20,29,25,13,8,24,10,30,28];
function usccCheck(s){
  const t=s.trim().toUpperCase();
  if(!/^[0-9A-HJ-NPQRTUWXY]{18}$/.test(t))return '格式：18 位统一社会信用代码（不含 I O S V Z）';
  let sum=0,bad='';
  for(let i=0;i<17;i++){const k=USCC_C.indexOf(t[i]);if(k<0){bad='第 '+(i+1)+' 位非法';break}sum+=k*USCC_W[i]}
  if(bad)return '✗ '+bad;
  const c=31-(sum%31);
  const expect=USCC_C[c===31?0:c];
  return (t[17]===expect?'✓ 校验位通过':'✗ 校验位不匹配（应为 '+expect+'）')+
    '\n登记管理部门 '+t.slice(0,1)+'｜机构类别 '+t.slice(1,2)+
    '\n行政区划 '+t.slice(2,8)+'｜主体标识码 '+t.slice(8,17)
}
function imeiCheck(s){
  const t=s.trim().replace(/[\s-]/g,'');
  if(!/^\d{15}$/.test(t))return '格式：15 位 IMEI（可含空格/短横）';
  const ok=luhnSum(t)%10===0;
  return (ok?'✓ Luhn 通过':'✗ Luhn 未通过')+
    '\nTAC（前 8 位）'+t.slice(0,8)+
    '\n序列号 '+t.slice(8,14)+'｜校验位 '+t[14]+
    '\n提示：仅做格式校验，不查询机型数据库'
}
const VIN_T={A:1,B:2,C:3,D:4,E:5,F:6,G:7,H:8,J:1,K:2,L:3,M:4,N:5,P:7,R:9,S:2,T:3,U:4,V:5,W:6,X:7,Y:8,Z:9};
function isbnCheck(s){
  const t=s.trim().replace(/[\s-]/g,'').toUpperCase();
  if(/^\d{13}$/.test(t)){
    let sum=0;for(let i=0;i<12;i++)sum+=+t[i]*(i%2?3:1);
    const c=(10-sum%10)%10;
    return (t[12]===String(c)?'✓ ISBN-13 校验通过':'✗ ISBN-13 校验失败（应为 '+c+'）')+
      '\n前缀 '+t.slice(0,3)+'｜组号 '+t.slice(3,4)+'｜出版者 '+t.slice(4,7)+'｜书名号 '+t.slice(7,12);
  }
  if(/^\d{9}[\dX]$/.test(t)){
    let sum=0;for(let i=0;i<10;i++)sum+=(10-i)*(t[i]==='X'?10:+t[i]);
    const d13='978'+t.slice(0,9);let s2=0;
    for(let i=0;i<12;i++)s2+=+d13[i]*(i%2?3:1);
    return (sum%11===0?'✓ ISBN-10 校验通过':'✗ ISBN-10 校验失败')+'\n对应 ISBN-13：'+d13+((10-s2%10)%10);
  }
  return '格式：ISBN-10（10 位，末位可为 X）或 ISBN-13（13 位），可含空格/短横';
}
function vinCheck(s){
  const t=s.trim().toUpperCase().replace(/[\s-]/g,'');
  if(t.length!==17)return '格式：17 位 VIN（不含 I/O/Q）';
  if(/[IOQ]/.test(t))return '✗ VIN 不得含字母 I、O、Q';
  const W=[8,7,6,5,4,3,2,10,0,9,8,7,6,5,4,3,2];let sum=0,bad='';
  for(let i=0;i<17;i++){const ch=t[i],v=/\d/.test(ch)?+ch:VIN_T[ch];if(v==null){bad='第 '+(i+1)+' 位非法字符 '+ch;break}sum+=v*W[i]}
  if(bad)return '✗ '+bad;
  const r=sum%11,c=r===10?'X':String(r);
  const region={'1':'北美','2':'加拿大','3':'墨西哥','4':'美国','5':'美国','J':'日本','K':'韩国','L':'中国','S':'英国','W':'德国','V':'法国/西班牙','Z':'意大利','Y':'瑞典','9':'巴西'}[t[0]]||'未知';
  const yc='ABCDEFGHJKLMNPRSTVWXY123456789',yi=yc.indexOf(t[9]);
  return (t[8]===c?'✓ 校验位通过':'✗ 校验位不匹配（应为 '+c+'，实为 '+t[8]+'）')+
    '\nWMI '+t.slice(0,3)+'｜产地 '+region+'\n年份代码 '+t[9]+' → '+(yi>=0?(1980+yi)+' / '+(2010+yi):'无法识别')+
    '\n提示：年份由代码循环推断，以铭牌为准';
}
function orgCodeCheck(s){
  const t=s.trim().toUpperCase().replace(/[\s-]/g,'');
  if(!/^[0-9A-Z]{8}[0-9X]$/.test(t))return '格式：9 位组织机构代码（8 位本体 + 1 位校验，可为 X）';
  const W=[3,7,9,10,5,8,4,2];let sum=0,bad='';
  for(let i=0;i<8;i++){const ch=t[i],v=/\d/.test(ch)?+ch:VIN_T[ch];if(v==null){bad='第 '+(i+1)+' 位非法字符 '+ch;break}sum+=v*W[i]}
  if(bad)return '✗ '+bad;
  const r=11-sum%11,c=r===11?'0':(r===10?'X':String(r));
  return (t[8]===c?'✓ 校验位通过':'✗ 校验位不匹配（应为 '+c+'）')+'\n本体码 '+t.slice(0,8)+'\n提示：三证合一后多用 18 位统一社会信用代码';
}
function contactsCheck(s){
  const lines=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return '每行一个手机号或邮箱';
  const phone=[],mail=[],bad=[];
  for(const x of lines){
    if(/^1[3-9]\d{9}$/.test(x))phone.push(x);
    else if(/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(x))mail.push(x);
    else bad.push(x);
  }
  const show=(arr)=>arr.slice(0,10).join(', ')+(arr.length>10?' …共 '+arr.length+' 条':'');
  return '共 '+lines.length+' 行｜手机号 '+phone.length+'｜邮箱 '+mail.length+'｜无效 '+bad.length+
    (phone.length?'\n手机号：'+show(phone):'')+
    (mail.length?'\n邮箱：'+show(mail):'')+
    (bad.length?'\n无效：'+show(bad):'')+
    '\n提示：全部本地处理，不上传、不校验真实性'
}
const PHONE_OPS={
 134:'移动',135:'移动',136:'移动',137:'移动',138:'移动',139:'移动',147:'移动',150:'移动',151:'移动',
 152:'移动',157:'移动',158:'移动',159:'移动',172:'移动',178:'移动',182:'移动',183:'移动',184:'移动',
 187:'移动',188:'移动',195:'移动',197:'移动',198:'移动',
 130:'联通',131:'联通',132:'联通',145:'联通',155:'联通',156:'联通',166:'联通',167:'联通',171:'联通',
 175:'联通',176:'联通',185:'联通',186:'联通',196:'联通',
 133:'电信',149:'电信',153:'电信',173:'电信',177:'电信',180:'电信',181:'电信',189:'电信',190:'电信',
 191:'电信',193:'电信',199:'电信',
 192:'广电'
};
function phoneInfo(s){
  let d=String(s).replace(/\D/g,'');
  if(d.length===13&&d.startsWith('86'))d=d.slice(2);
  if(!/^1[3-9]\d{9}$/.test(d))return '格式：11 位手机号（可含空格/短横/+86）';
  const seg=d.slice(0,3);
  return '号码 '+d+'\n号段 '+seg+'\n运营商 '+(PHONE_OPS[seg]||'未收录号段')+
    '\n格式化 '+d.slice(0,3)+' '+d.slice(3,7)+' '+d.slice(7)+
    '\n提示：号段归属可能因携号转网变化';
}
const PLATE_PROV={'京':'北京','津':'天津','沪':'上海','渝':'重庆','冀':'河北','豫':'河南','云':'云南',
 '辽':'辽宁','黑':'黑龙江','湘':'湖南','皖':'安徽','鲁':'山东','新':'新疆','苏':'江苏','浙':'浙江',
 '赣':'江西','鄂':'湖北','桂':'广西','甘':'甘肃','晋':'山西','蒙':'内蒙古','陕':'陕西','吉':'吉林',
 '闽':'福建','贵':'贵州','粤':'广东','青':'青海','藏':'西藏','川':'四川','宁':'宁夏','琼':'海南'};
function plateCheck(s){
  const t=String(s).trim().toUpperCase().replace(/\s/g,'');
  if(!t)return '格式：京A12345 / 粤B12345D（普通 7 位 / 新能源 8 位）';
  const prov=PLATE_PROV[t[0]];
  if(!prov)return '✗ 首字符需为省份简称（京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼）';
  const body=t.slice(1);
  const ok7=/^[A-HJ-NP-Z][A-HJ-NP-Z0-9]{4}[A-HJ-NP-Z0-9挂学警港澳]$/.test(body);
  const ok8=/^[A-HJ-NP-Z][A-HJ-NP-Z0-9]{5}[A-HJ-NP-Z0-9挂学警港澳]$/.test(body);
  if(!ok7&&!ok8)return '✗ 车牌格式不合法（'+t+'）\n提示：普通 7 位、新能源 8 位；字母不含 I/O';
  return '✓ 格式合法\n省级 '+prov+'\n类型 '+(t.length===8?'新能源（8 位）':'普通（7 位）')+
    '\n发牌机关 '+t.slice(0,2)+'\n提示：仅格式校验，不查询车辆信息';
}
const POST_REGION={'01':'河北','02':'山西/内蒙古','04':'山西','05':'河北','10':'北京','11':'辽宁',
 '12':'辽宁','13':'吉林','15':'黑龙江','16':'黑龙江','20':'上海','21':'江苏','22':'江苏','23':'安徽',
 '24':'安徽','25':'山东','26':'山东','30':'天津','31':'浙江','32':'浙江','33':'江西','34':'江西',
 '35':'福建','36':'福建','40':'重庆','41':'湖南','42':'湖南','43':'湖北','44':'湖北','45':'河南',
 '46':'河南','47':'河南','51':'广东','52':'广东','53':'广西','54':'广西','55':'贵州','56':'贵州',
 '57':'海南','61':'四川','62':'四川','64':'四川','65':'云南','66':'云南','67':'云南','71':'陕西',
 '72':'陕西','73':'甘肃','74':'甘肃','75':'宁夏','81':'青海','82':'青海','83':'新疆','84':'新疆',
 '85':'西藏','86':'西藏'};
function postcodeCheck(s){
  const t=String(s).trim().replace(/\D/g,'');
  if(t.length!==6)return '格式：6 位数字邮编，如 100000';
  const ok=!/^9/.test(t)&&t!=='000000';
  return (ok?'✓ 格式合法':'✗ 格式不合法')+'\n邮编 '+t+'\n前 2 位 '+t.slice(0,2)+
    '\n区域 '+(POST_REGION[t.slice(0,2)]||'未收录前缀')+'\n提示：区域为省级粗分，具体投递范围以邮政为准';
}

// ===== 工资与税费计算（个税 / 年终奖 / 加班费 / 请假 / 到手反推）=====
const TAX_M=[[3000,0.03,0],[12000,0.10,210],[25000,0.20,1410],[35000,0.25,2660],[55000,0.30,4410],[80000,0.35,7160],[1e12,0.45,15160]];
const TAX_Y=[[36000,0.03,0],[144000,0.10,2520],[300000,0.20,16920],[420000,0.25,31920],[660000,0.30,52920],[960000,0.35,85920],[1e12,0.45,181920]];
function taxBy(t,tbl){if(t<=0)return 0;for(const [cap,r,q] of tbl){if(t<=cap)return Math.max(0,t*r-q)}return 0}
function nums4(s){return s.split(/[\s,，]+/).map(Number)}
function salaryNet(s){
  const p=nums4(s);if(p.length<1||p.some(x=>!isFinite(x)))return '格式：月薪,五险一金,专项附加扣除，如 10000,2000,1000';
  const [gross,ins=0,special=0]=p;
  const taxable=Math.max(0,gross-ins-5000-special);
  const tax=taxBy(taxable,TAX_M);
  return '税前 '+gross.toFixed(2)+'\n五险一金 '+ins.toFixed(2)+'\n应纳税所得额 '+taxable.toFixed(2)+
    '\n个税（月度估算）'+tax.toFixed(2)+'\n到手 '+(gross-ins-tax).toFixed(2)+
    '\n提示：按月度税率表估算，未计累计预扣、地区差异与专项附加细则'
}
function bonusTax(s){
  const p=nums4(s);if(p.length<2||p.some(x=>!isFinite(x)))return '格式：年终奖,月薪,五险一金,专项附加，如 36000,10000,2000,1000';
  const [bonus,salary,ins=0,special=0]=p;
  const monthly=bonus/12;
  // 单独计税：bonus 全额 × 对应月度档税率 − 速算扣除数（月度表）
  let rate=0.03,quick=0;
  for(const [cap,r,q] of TAX_M){if(monthly<=cap){rate=r;quick=q;break}}
  const separate=Math.max(0,bonus*rate-quick);
  const baseTaxable=Math.max(0,salary*12-ins*12-60000-special*12);
  const salaryOnly=taxBy(baseTaxable,TAX_Y);
  const combined=taxBy(baseTaxable+bonus,TAX_Y);
  const mergedExtra=combined-salaryOnly;
  return '年终奖 '+bonus.toFixed(2)+'（月均 '+monthly.toFixed(2)+'）\n'+
    '单独计税 '+separate.toFixed(2)+'\n并入综合所得增量 '+mergedExtra.toFixed(2)+
    '\n建议 '+(separate<=mergedExtra?'单独计税（省 '+(mergedExtra-separate).toFixed(2)+'）':'并入综合所得（省 '+(separate-mergedExtra).toFixed(2)+'）')+
    '\n提示：估算值，未计一次性奖金特殊档与地方口径'
}
function overtimePay(s){
  const p=nums4(s);if(p.length<2||p.some(x=>!isFinite(x)))return '格式：月薪,工作日加班小时,休息日加班小时,法定加班小时';
  const [salary,wd=0,rest=0,legal=0]=p;
  const hourly=salary/21.75/8;
  const a=hourly*wd*1.5,b=hourly*rest*2,c=hourly*legal*3;
  return '小时工资 '+hourly.toFixed(2)+'\n工作日加班 '+a.toFixed(2)+'（1.5×）'+
    '\n休息日加班 '+b.toFixed(2)+'（2×）'+'\n法定节假日 '+c.toFixed(2)+'（3×）'+
    '\n合计 '+(a+b+c).toFixed(2)+'\n提示：按 21.75 天/月、8 小时/天估算，休息日可优先安排调休'
}
function leaveDeduct(s){
  const p=nums4(s);if(p.length<2||p.some(x=>!isFinite(x)))return '格式：月薪,事假天数,病假天数,病假工资系数（默认 0.6）';
  const [salary,personal=0,sick=0,ratio=0.6]=p;
  const daily=salary/21.75;
  const a=daily*personal,b=daily*sick*ratio;
  return '日工资 '+daily.toFixed(2)+'\n事假扣款 '+a.toFixed(2)+'（全扣）'+
    '\n病假扣款 '+b.toFixed(2)+'（按 '+(ratio*100).toFixed(0)+'% 发，扣 '+(100-ratio*100).toFixed(0)+'%）'+
    '\n合计扣款 '+(a+b).toFixed(2)+'\n提示：病假系数与最低工资下限按当地规定，结果仅供参考'
}
function grossFromNet(s){
  const p=nums4(s);if(p.length<1||p.some(x=>!isFinite(x)))return '格式：目标到手,五险一金,专项附加扣除，如 8000,2000,1000';
  const [target,ins=0,special=0]=p;
  let lo=target,hi=target*3+50000;
  for(let i=0;i<80;i++){
    const mid=(lo+hi)/2;
    const taxable=Math.max(0,mid-ins-5000-special);
    const net=mid-ins-taxBy(taxable,TAX_M);
    if(net<target)lo=mid;else hi=mid;
  }
  const gross=(lo+hi)/2;
  const tax=taxBy(Math.max(0,gross-ins-5000-special),TAX_M);
  return '目标到手 '+target.toFixed(2)+'\n反推税前 '+gross.toFixed(2)+
    '\n其中个税 '+tax.toFixed(2)+'｜五险一金 '+ins.toFixed(2)+
    '\n提示：按月度税率表反解，实际以单位申报为准'
}
function socialPay(s){
  const p=nums4(s);
  if(p.length<5||p.some(x=>!isFinite(x)))return '格式：缴费基数,养老%,医疗%,失业%,公积金%，如 10000,8,2,0.5,12';
  const [base,yang,med,unemp,fund]=p;
  if(!(base>0))return '缴费基数需大于 0';
  const rows=[['养老',yang],['医疗',med],['失业',unemp],['公积金',fund]];
  let total=0;
  const lines=rows.map(([n,r])=>{const v=base*r/100;total+=v;return n+' '+r+'% = '+v.toFixed(2)});
  return '缴费基数 '+base+'\n'+lines.join('\n')+'\n个人合计 '+total.toFixed(2)+'（约 '+(total/base*100).toFixed(1)+'%）'+
    '\n到手（未计个税）= '+(base-total).toFixed(2)+
    '\n\n注：比例按常见城市个人部分示例，实际以当地社保/公积金政策为准';
}
function fundLoan(s){
  const p=nums4(s);
  if(p.length<2||p.some(x=>!isFinite(x)))return '格式：账户余额,月缴存额，如 30000,2000';
  const [bal,monthly]=p;
  if(!(bal>=0&&monthly>0))return '(余额需 ≥0，月缴存额需 >0)';
  const cap=600000, byBal=bal*15, byMonthly=monthly*360;
  const est=Math.min(byBal,byMonthly,cap);
  const reason=est===cap?'受上限 60 万限制':est===byBal?'受账户余额×15 限制':'受月缴存×360 限制';
  return '账户余额 '+bal+'｜月缴存 '+monthly+'\n'+
    '按余额×15 估算: '+byBal.toFixed(0)+'\n'+
    '按月缴存×360 估算: '+byMonthly.toFixed(0)+'\n'+
    '额度估算: '+est.toFixed(0)+'（'+reason+'）'+
    '\n\n注：各地规则差异大（缴存年限/倍数/上限不同），以公积金中心测算为准';
}
function annualTax(s){
  const p=nums4(s);
  if(p.length<1||p.some(x=>!isFinite(x)))return '格式：年收入,专项扣除合计（可选），如 120000,24000';
  const [income,deduct=0]=p;
  const taxable=Math.max(0,income-60000-deduct);
  const T=[[36000,0.03,0],[144000,0.1,2520],[300000,0.2,16920],[420000,0.25,31920],[660000,0.3,52920],[960000,0.35,85920],[Infinity,0.45,181920]];
  const row=T.find(([cap])=>taxable<=cap);
  const tax=Math.max(0,taxable*row[1]-row[2]);
  return '年收入 '+income+'｜专项扣除 '+deduct+'\n应纳税所得额 '+taxable.toFixed(0)+
    '\n适用税率 '+(row[1]*100)+'%，速算扣除 '+row[2]+
    '\n年度个税约 '+tax.toFixed(2)+
    '\n税后（未计社保）≈ '+(income-tax).toFixed(2)+
    '\n\n注：综合所得年度汇算口径，未含社保公积金与其它扣除';
}
function hourlyRate(s){
  const m=String(s).trim().match(/^(\d+(?:\.\d+)?)\s*(?:元)?\s*[,，]?\s*(\d+(?:\.\d+)?)?$/);
  if(!m)return '格式：15000,8（月薪,每日工时）';
  const monthly=+m[1],hours=+(m[2]||8);
  if(monthly<=0||hours<=0||hours>24)return '月薪与工时需为正（工时 ≤24）';
  const day=monthly/21.75;
  return '月薪 '+monthly+' 元｜每日 '+hours+' 小时\n计薪日 21.75 天 → 日薪 '+day.toFixed(2)+' 元\n时薪 '+(day/hours).toFixed(2)+' 元\n月工时 '+(21.75*hours).toFixed(2)+' 小时';
}
function severancePay(s){
  const m=String(s).trim().match(/^(\d+(?:\.\d+)?)\s*[,，]\s*(\d+(?:\.\d+)?)\s*(?:[,，]\s*(\+?[01]))?$/);
  if(!m)return '格式：月薪,工作年限[,1]（第三项 1 表示 N+1）';
  const salary=+m[1],years=+m[2],plus=m[3]==='1'?1:0;
  if(salary<=0||years<0)return '月薪需 >0，年限 ≥0';
  const whole=Math.floor(years),frac=years-whole;
  const nYears=whole+(frac>=0.5?1:(frac>0?0.5:0));
  const base=salary*nYears;
  return '月薪 '+salary+'｜年限 '+years+' → 折算 N='+nYears+'\n补偿 '+nYears+' 个月 = '+base.toFixed(2)+' 元'+
    (plus?'\n加 1 个月代通知金 → 合计 '+(base+salary).toFixed(2)+' 元':'')+
    '\n规则：满 1 年计 1 个月；6 个月以上不满 1 年按 1 年；不满 6 个月按 0.5 个月';
}
function probationPay(s){
  const m=String(s).trim().match(/^(\d+(?:\.\d+)?)\s*(?:[,，]\s*(\d+(?:\.\d+)?))?$/);
  if(!m)return '格式：12000（转正月薪）或 12000,2400（转正月薪,当地最低工资）';
  const regular=+m[1];
  if(regular<=0)return '转正工资需 >0';
  const min=regular*0.8;
  let out='转正月薪 '+regular+'\n试用期下限（≥80%）'+min.toFixed(2)+' 元';
  if(m[2]){
    const local=+m[2];
    out+='\n当地最低工资 '+local+' 元 → 实际下限 '+Math.max(min,local).toFixed(2)+' 元'+(local>min?'（受最低工资约束）':'');
  }
  return out+'\n依据：劳动合同法第 20 条（不低于约定工资的 80%，且不低于当地最低工资）';
}

// ===== 工资补充（税率速查 / 年终奖临界点 / 社保总成本）=====
const TAX_MONTH=[[3000,0.03,0],[12000,0.1,210],[25000,0.2,1410],[35000,0.25,2660],[55000,0.3,4410],[80000,0.35,7160],[Infinity,0.45,15160]];
const BONUS_CUT=[36000,144000,300000,420000,660000,960000];
function taxBracket(s){
  const m=String(s).trim().match(/^(-?[\d.]+)$/);
  if(!m)return '输入月度应纳税所得额，如 8000';
  const x=+m[1];
  if(!(x>=0))return '金额需 ≥0';
  const idx=TAX_MONTH.findIndex(r=>x<=r[0]);
  const row=TAX_MONTH[idx];
  const lo=idx?TAX_MONTH[idx-1][0]:0;
  const tax=x*row[1]-row[2];
  return '应纳税所得额 '+x+' 元\n税率 '+(row[1]*100)+'%｜速算扣除 '+row[2]+
    '\n应纳税 '+tax.toFixed(2)+' 元\n税后 '+(x-tax).toFixed(2)+' 元\n\n区间：'+
    (lo===0?'0 ~ '+row[0]:lo+' ~ '+(row[0]===Infinity?'以上':row[0]))+'（月度综合所得）';
}
function bonusLine(s){
  const m=String(s).trim().match(/^([\d.]+)$/);
  if(!m)return '输入年终奖金额，如 36000';
  const x=+m[1];
  const rate=x/12;
  const row=TAX_MONTH.find(r=>rate<=r[0]);
  const tax=x*row[1]-row[2];
  const next=BONUS_CUT.find(c=>c>x);
  return '年终奖 '+x+' 元（单独计税）\n月均 '+rate.toFixed(2)+'｜税率 '+(row[1]*100)+'%｜速算扣除 '+row[2]+
    '\n应纳税 '+tax.toFixed(2)+' 元｜到手 '+(x-tax).toFixed(2)+' 元'+
    (next?'\n下一临界点 '+next+' 元（当前还差 '+(next-x)+' 元）':'')+
    '\n\n注：临界点 36000/144000/300000/420000/660000/960000 附近「多发一元多缴数千」需避开';
}
function socialTotal(s){
  const p=String(s).trim().split(/[\s,，]+/).map(Number);
  if(p.length<3||p.some(x=>isNaN(x)))return '格式：基数,个人合计%,单位合计%，如 10000,10.5,27.5';
  const base=p[0],own=p[1],corp=p[2];
  if(!(base>0))return '基数需 >0';
  const o=base*own/100,c=base*corp/100;
  return '缴费基数 '+base+' 元\n个人合计 '+own+'% → '+o.toFixed(2)+' 元\n单位合计 '+corp+'% → '+c.toFixed(2)+
    ' 元\n企业总成本 '+(base+c).toFixed(2)+' 元（工资+单位缴费）\n扣除个人部分后基数 '+(base-o).toFixed(2)+' 元';
}

// ===== 文本整理与格式（标点 / 空格 / 轻加密 / 去标记 / INI）=====
function isCJK(c){return /[\u4e00-\u9fa5]/.test(c||'')}
function enPunctToCn(s){
  const M={',':'，','.':'。','!':'！','?':'？',':':'：',';':'；','(':'（',')':'）'};
  let o='';
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(M[c]&&(isCJK(s[i-1])||isCJK(s[i+1])))o+=M[c];else o+=c;
  }
  return o
}
function cnPunctToEn(s){
  const M={'，':',','。':'.','！':'!','？':'?','：':':','；':';','（':'(',')':')','“':'"','”':'"','‘':"'",'’':"'"};
  return [...s].map(c=>M[c]||c).join('')
}
function cjkSpace(s){
  let t=s.replace(/[ \t]+/g,' ');
  t=t.replace(/([\u4e00-\u9fa5])([A-Za-z0-9])/g,'$1 $2');
  t=t.replace(/([A-Za-z0-9])([\u4e00-\u9fa5])/g,'$1 $2');
  return t.replace(/ +/g,' ').replace(/ *\n */g,'\n').trim()
}
function rot47(s){return [...s].map(c=>{const n=c.charCodeAt(0);return n>=33&&n<=126?String.fromCharCode(33+((n-33+47)%94)):c}).join('')}
function atbash(s){return s.replace(/[a-zA-Z]/g,c=>{const b=c<='Z'?65:97;return String.fromCharCode(b+25-(c.charCodeAt(0)-b))})}
function cipherMix(s){
  if(!s.trim())return '输入文本，输出 ROT47 / Atbash / 反转 三种结果';
  return 'ROT47：'+rot47(s)+'\nAtbash：'+atbash(s)+'\n反转：'+[...s].reverse().join('')
}
function stripMarks(s){
  if(!s.trim())return '粘贴含 HTML / Markdown 标记的文本';
  let t=s.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'');
  t=t.replace(/<[^>]+>/g,' ');
  t=t.replace(/!\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1');
  t=t.replace(/^#{1,6}\s+/gm,'').replace(/(\*\*|__)(.*?)\1/g,'$2').replace(/(\*|_)(.*?)\1/g,'$2');
  t=t.replace(/`{1,3}([^`]*)`{1,3}/g,'$1').replace(/^\s*[-*+]\s+/gm,'').replace(/^\s*>\s?/gm,'');
  t=t.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
  return t.replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim()
}
function iniJson(s){
  const t=s.trim();
  if(!t)return '粘贴 INI（[节] + key=value）或 JSON 对象';
  if(t.startsWith('{')){
    let o;try{o=JSON.parse(t)}catch(e){return 'JSON 解析失败：'+e.message}
    if(Array.isArray(o))return '需要 JSON 对象（顶层不能是数组）';
    const out=[];
    for(const k of Object.keys(o)){
      const v=o[k];
      if(v&&typeof v==='object'&&!Array.isArray(v)){
        out.push('['+k+']');
        for(const kk of Object.keys(v))out.push(kk+'='+v[kk]);
        out.push('');
      }else out.push(k+'='+v);
    }
    return out.join('\n').trim()
  }
  const root={};let cur=root;let n=0;
  for(const raw of t.split(/\r?\n/)){
    const line=raw.trim();
    if(!line||line.startsWith(';')||line.startsWith('#'))continue;
    const sec=line.match(/^\[(.+)\]$/);
    if(sec){cur=root[sec[1]]=root[sec[1]]||{};n++;continue}
    const i=line.indexOf('=');
    if(i<0)return '第 '+(n+1)+' 段无法解析：'+line;
    cur[line.slice(0,i).trim()]=line.slice(i+1).trim();n++;
  }
  return JSON.stringify(root,null,2)
}
function tfCase(s){
  const lines=String(s).split(/\r?\n/);
  const mode=(lines[0]||'').trim().toLowerCase();
  const modes=['lower','upper','title','sentence','snake','kebab','camel'];
  if(!modes.includes(mode))return '首行写模式：lower / upper / title / sentence / snake / kebab / camel';
  const t=lines.slice(1).join('\n');
  if(!t.trim())return '模式后粘贴文本';
  const words=t.replace(/[_\-\s]+/g,' ').replace(/([a-z0-9])([A-Z])/g,'$1 $2').trim().split(/\s+/).filter(Boolean);
  let out;
  if(mode==='lower')out=t.toLowerCase();
  else if(mode==='upper')out=t.toUpperCase();
  else if(mode==='title')out=t.replace(/[A-Za-z][A-Za-z'-]*/g,w=>w[0].toUpperCase()+w.slice(1).toLowerCase());
  else if(mode==='sentence')out=t.toLowerCase().replace(/(^\s*[a-z])|([.!?。！？]\s*[a-z])/g,m=>m.toUpperCase());
  else if(mode==='snake')out=words.map(w=>w.toLowerCase()).join('_');
  else if(mode==='kebab')out=words.map(w=>w.toLowerCase()).join('-');
  else out=words.map((w,i)=>i?w[0].toUpperCase()+w.slice(1).toLowerCase():w.toLowerCase()).join('');
  return '模式: '+mode+'\n'+out;
}
function tfWidth(s){
  const lines=String(s).split(/\r?\n/);
  const mode=(lines[0]||'').trim().toLowerCase();
  if(mode!=='f2h'&&mode!=='h2f')return '首行写方向：f2h（全角→半角）或 h2f（半角→全角）';
  const t=lines.slice(1).join('\n');
  if(!t)return '方向后粘贴文本';
  let n=0;
  const out=t.replace(mode==='f2h'?/[\uFF01-\uFF5E\u3000]/g:/[\u0021-\u007E ]/g,c=>{
    n++;
    if(mode==='f2h')return c==='\u3000'?' ':String.fromCharCode(c.charCodeAt(0)-0xFEE0);
    return c===' '?'\u3000':String.fromCharCode(c.charCodeAt(0)+0xFEE0);
  });
  return (mode==='f2h'?'全角→半角':'半角→全角')+' 转换 '+n+' 字符\n'+out;
}
function tfBytes(s){
  const t=String(s);
  if(!t)return '粘贴文本，统计字符与字节';
  const chars=[...t].length;
  const utf8=new TextEncoder().encode(t).length;
  const cjk=(t.match(/[\u4e00-\u9fa5]/g)||[]).length;
  return '字符数: '+chars+'\nUTF-8 字节: '+utf8+'\nUTF-16 字节: '+(t.length*2)+
    '\n中文: '+cjk+'\n行数: '+t.split(/\r?\n/).length+
    '\n微博(140字): '+(chars<=140?'可取':'超出 '+(chars-140))+
    '\n短信(70字/条): '+Math.ceil(chars/70)+' 条';
}

// ===== 文本整理补充（重复标点 / 去编号 / 行包裹）=====
function punctSqueeze(s){
  const t=String(s);
  let n=0;
  const out=t.replace(/([，。！？；：、…,.!?;:])\1+/g,m=>{n++;return m[0]});
  if(!n)return '未发现重复标点 ✓\n\n'+t;
  return '压缩 '+n+' 处重复标点\n\n'+out;
}
function stripListNo(s){
  const rows=String(s).split(/\r?\n/);
  let n=0;
  const out=rows.map(line=>{
    const r=line.replace(/^\s*(?:[-*•·]\s+|\d+[.、)]\s*|[（(]\d+[)）]\s*)/,'');
    if(r!==line)n++;
    return r;
  });
  return out.join('\n')+'\n\n共去掉 '+n+' 行编号/符号';
}
function lineWrap(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写「前缀|后缀」（如 「|」），其后每行一个文本';
  const cfg=String(s).slice(0,i).trim();
  const m=cfg.match(/^(.*?)\s*[|｜]\s*(.*)$/);
  if(!m)return '首行格式：前缀|后缀，如 【|】';
  const rows=String(s).slice(i+1).split(/\r?\n/).filter(x=>x.trim()!=='');
  if(!rows.length)return '其后每行一个文本';
  return rows.map(r=>m[1]+r.trim()+m[2]).join('\n')+'\n\n共 '+rows.length+' 行';
}

// ===== 工程单位换算（压力 / 功率 / 能量 / 扭矩 / 流量）=====
const ENG_TABLES={
 press:{pa:1,kpa:1000,mpa:1e6,bar:1e5,psi:6894.757293168,atm:101325,mmhg:133.322387415,kgf_cm2:98066.5},
 power:{w:1,kw:1000,mw:1e6,hp:745.6998715822702,ps:735.49875,btu_h:0.29307107017,kcal_h:1.163},
 energy:{j:1,kj:1000,cal:4.184,kcal:4184,wh:3600,kwh:3.6e6,btu:1055.05585262},
 torque:{nm:1,kgf_m:9.80665,lbf_ft:1.3558179483314,lbf_in:0.11298482902762},
 flow:{l_min:1,l_s:60,m3_h:16.6666666666667,m3_s:60000,gpm_us:227.12470704,gph_us:3.785411784}
};
function engConv(cat,s){
  const q=parseUnitQ(s);if(!q)return '格式：数值 + 单位，如 1 bar';
  const T=ENG_TABLES[cat];const f=T[q.u];
  if(!f)return '单位可选：'+Object.keys(T).join(' / ');
  const base=q.v*f;
  return Object.keys(T).map(k=>k+' = '+fmtNum(base/T[k])).join('\n');
}
function pressConv(s){return engConv('press',s)}
function powerConv(s){return engConv('power',s)}
function energyConv(s){return engConv('energy',s)}
function torqueConv(s){return engConv('torque',s)}
function flowConv(s){return engConv('flow',s)}

// ===== 工程补充（密度 / 动力粘度 / 传热系数）=====
function densityConv(s){
  const m=String(s).trim().match(/^(-?[\d.]+)\s*(kg\/m3|kgm3|g\/cm3|gcm3|lb\/ft3|lbft3|lb\/gal|t\/m3|tm3)?$/i);
  if(!m)return '格式：1000 kg/m3（支持 g/cm3、lb/ft3、lb/gal、t/m3）';
  const u=(m[2]||'kg/m3').toLowerCase(),v=+m[1];
  const K={'kg/m3':1,kgm3:1,'g/cm3':1000,gcm3:1000,'lb/ft3':16.018463,lbft3:16.018463,'lb/gal':119.826427,'t/m3':1000,tm3:1000};
  const f=K[u];if(!f)return '不支持单位：'+u;
  const base=v*f;
  return m[1]+' '+u+' =\n  '+base.toFixed(3)+' kg/m³\n  '+(base/1000).toFixed(6)+' g/cm³\n  '+
    (base/16.018463).toFixed(4)+' lb/ft³\n  '+(base/119.826427).toFixed(4)+' lb/gal(US)\n  '+(base/1000).toFixed(6)+' t/m³';
}
function viscosityConv(s){
  const m=String(s).trim().match(/^([\d.]+)\s*(pa\.?s|pas|cp|mpa\.?s|p|poise|lbf\.?s\/ft2)?$/i);
  if(!m)return '格式：1 pa.s（支持 cP/mPa·s、P/poise、lbf·s/ft²）';
  const u=(m[2]||'pas').toLowerCase().replace(/\./g,''),v=+m[1];
  const K={pas:1,cp:0.001,mpas:0.001,p:0.1,poise:0.1,'lbfs/ft2':47.880259};
  const f=K[u];if(!f)return '不支持单位：'+u;
  const base=v*f;
  return m[1]+' '+u+' =\n  '+base.toFixed(6)+' Pa·s\n  '+(base*1000).toFixed(3)+' mPa·s (cP)\n  '+
    (base*10).toFixed(4)+' P\n  '+(base/47.880259).toFixed(6)+' lbf·s/ft²';
}
function thermalConv(s){
  const m=String(s).trim().match(/^([\d.]+)\s*(w|kcal|btu)?$/i);
  if(!m)return '格式：1 kcal（传热系数；支持 w / kcal / btu）';
  const u=(m[2]||'w').toLowerCase(),v=+m[1];
  const K={w:1,kcal:1.163,btu:5.678263};
  const f=K[u];
  if(!f)return '单位可选：w（W/m²·K）/ kcal（kcal/h·m²·°C）/ btu（BTU/h·ft²·°F）';
  const base=v*f;
  return '传热系数 '+m[1]+' '+u+' =\n  '+base.toFixed(4)+' W/(m²·K)\n  '+
    (base/1.163).toFixed(4)+' kcal/(h·m²·°C)\n  '+(base/5.678263).toFixed(4)+' BTU/(h·ft²·°F)';
}

// ===== 工程再补充（速度 / 力 / 质量流量）=====
function speedConv(s){
  const m=String(s).trim().match(/^(-?[\d.]+)\s*(m\/s|ms|km\/h|kmh|mph|mi\/h|kn|knot|ft\/s|fts)?$/i);
  if(!m)return '格式：100 km/h（支持 m/s、mph、kn、ft/s）';
  const u=(m[2]||'ms').toLowerCase().replace(/\./g,''),v=+m[1];
  const K={ms:1,'m/s':1,kmh:1/3.6,'km/h':1/3.6,mph:0.44704,'mi/h':0.44704,kn:0.514444,knot:0.514444,fts:0.3048,'ft/s':0.3048};
  const f=K[u];if(!f)return '不支持单位：'+u;
  const base=v*f;
  return '速度 '+m[1]+' '+m[2]+' =\n  '+base.toFixed(4)+' m/s\n  '+(base*3.6).toFixed(2)+' km/h\n  '+
    (base*2.236936).toFixed(2)+' mph\n  '+(base*1.943844).toFixed(3)+' kn\n  '+(base*3.28084).toFixed(2)+' ft/s';
}
function rpmConv(s){
  const m=String(s).trim().match(/^(-?[\d.]+)\s*(rpm|r\/min|hz|rad\/s|rads|deg\/s|degs)?$/i);
  if(!m)return '格式：3000 rpm（支持 Hz、rad/s、deg/s）';
  const u=(m[2]||'rpm').toLowerCase().replace(/\./g,''),v=+m[1];
  const K={rpm:1,'r/min':1,hz:60,rads:60/(Math.PI*2),'rad/s':60/(Math.PI*2),degs:1/6,'deg/s':1/6};
  const f=K[u];if(!f)return '不支持单位：'+u;
  const r=v*f;
  return '转速 '+m[1]+' '+m[2]+' =\n  '+r.toFixed(2)+' rpm\n  '+(r/60).toFixed(4)+' Hz\n  '+
    (r*Math.PI*2/60).toFixed(4)+' rad/s\n  '+(r*6).toFixed(2)+' deg/s\n  '+(r*360).toFixed(0)+' deg/min';
}
function massFlowConv(s){
  const m=String(s).trim().match(/^(-?[\d.]+)\s*(kg\/s|kgs|kg\/h|kgh|t\/h|th|lb\/h|lbh)?$/i);
  if(!m)return '格式：1 t/h（支持 kg/s、kg/h、lb/h）';
  const u=(m[2]||'kgh').toLowerCase().replace(/\./g,''),v=+m[1];
  const K={kgs:1,'kg/s':1,kgh:1/3600,'kg/h':1/3600,th:1000/3600,'t/h':1000/3600,lbh:0.45359237/3600,'lb/h':0.45359237/3600};
  const f=K[u];if(!f)return '不支持单位：'+u;
  const base=v*f;
  return '质量流量 '+m[1]+' '+m[2]+' =\n  '+base.toFixed(4)+' kg/s\n  '+(base*3600).toFixed(2)+' kg/h\n  '+
    (base*3.6).toFixed(3)+' t/h\n  '+(base*3600/0.45359237).toFixed(2)+' lb/h';
}

// ===== 贷款与信用成本（补册）=====
function monthlyPay(P,annual,n){const r=annual/100/12;if(!(P>0)||!(n>0))return 0;return r===0?P/n:P*r/(1-Math.pow(1+r,-n))}
function simpleVsCompound(s){
  const p=nums4(s);if(p.length<3||p.some(x=>!isFinite(x)))return '格式：本金,年利率%,年数，如 10000,3,5';
  const [P,rate,y]=p;const r=rate/100;
  const si=P*r*y,cf=P*(Math.pow(1+r,y)-1);
  return '单利利息 '+si.toFixed(2)+'\n复利利息 '+cf.toFixed(2)+'\n差额 '+(cf-si).toFixed(2)+
    '\n单利终值 '+(P+si).toFixed(2)+'\n复利终值 '+(P+cf).toFixed(2)
}
function depositEarly(s){
  const p=nums4(s);if(p.length<3||p.some(x=>!isFinite(x)))return '格式：本金,定期年利率%,定期月数,已存月数,活期年利率%（默认0.2）';
  const [P,term,months,held,demand=0.2]=p;
  const matured=P*term/100*months/12;
  const early=P*demand/100*held/12;
  return '到期利息 '+matured.toFixed(2)+'\n提前支取利息 '+early.toFixed(2)+
    '\n损失 '+(matured-early).toFixed(2)+'\n提示：提前支取通常按活期计息，具体以银行规则为准'
}
function prepaySave(s){
  const parts=s.split(/[\s,，]+/);
  const nums=parts.slice(0,4).map(Number);
  if(nums.length<4||nums.some(x=>!isFinite(x)))return '格式：剩余本金,年利率%,剩余月数,提前还款额,方式（keepPayment/keepTerm，默认 keepPayment）';
  const [P,annual,n,extra]=nums;const mode=(parts[4]||'keepPayment').trim();
  const M=monthlyPay(P,annual,n);if(!M)return '(本金与月数需大于 0)';
  const newP=Math.max(0,P-extra);
  if(mode==='keepTerm'){
    const r=annual/100/12;const t=1-r*newP/M;
    if(t<=0||r===0)return '该还款额已可一次性结清';
    const n2=Math.ceil(-Math.log(t)/Math.log(1+r));
    const saved=M*n-(extra+M*n2);
    return '新月供 '+M.toFixed(2)+'（不变）\n新剩余期限 '+n2+' 期（原 '+n+'）\n节省利息 '+saved.toFixed(2)
  }
  const M2=monthlyPay(newP,annual,n);
  const saved=(M-M2)*n;
  return '原月供 '+M.toFixed(2)+'\n新月供 '+M2.toFixed(2)+'\n期限 '+n+' 期（不变）\n节省利息 '+saved.toFixed(2)
}
function installmentApr(s){
  const p=nums4(s);if(p.length<3||p.some(x=>!isFinite(x)))return '格式：分期金额,每期手续费率%,期数，如 12000,0.6,12';
  const [P,fee,n]=p;const pay=P/n+P*fee/100;
  let lo=0,hi=0.1;
  for(let k=0;k<80;k++){
    const mid=(lo+hi)/2;let pv=0;
    for(let t=1;t<=n;t++)pv+=pay/Math.pow(1+mid,t);
    if(pv>P)lo=mid;else hi=mid;
  }
  const i=(lo+hi)/2;const annual=(Math.pow(1+i,12)-1)*100;
  return '每期还款 '+pay.toFixed(2)+'\n名义年化 '+(fee*12).toFixed(2)+'%\n真实年化（IRR）'+annual.toFixed(2)+
    '\n总手续费 '+(P*fee/100*n).toFixed(2)+'\n提示：手续费按期初全额计，真实资金成本高于名义值'
}
function compareLoan(s){
  const p=nums4(s);if(p.length<3||p.some(x=>!isFinite(x)))return '格式：本金,年利率%,年数，如 1000000,4.2,30';
  const [P,annual,y]=p;const n=Math.round(y*12);const r=annual/100/12;
  if(!(n>0))return '(年数需大于 0)';
  const M=monthlyPay(P,annual,n);const totalA=M*n-P;
  const totalB=P*r*(n+1)/2;
  return '等额本息：月供 '+M.toFixed(2)+'｜总利息 '+totalA.toFixed(2)+
    '\n等额本金：首月 '+(P/n+P*r).toFixed(2)+'｜总利息 '+totalB.toFixed(2)+
    '\n差额 '+(totalA-totalB).toFixed(2)+'（等额本息多付）'
}
function financeCF(s){return (String(s).match(/-?\d+(?:\.\d+)?/g)||[]).map(Number)}
function irrCalc(s){
  const cf=financeCF(s);
  if(cf.length<2)return '每行一个现金流（首期为负），如 -1000 / 500 / 600';
  const npv=r=>cf.reduce((a,v,i)=>a+v/Math.pow(1+r,i),0);
  let lo=-0.9999,hi=10,mid=0;
  if(npv(lo)*npv(hi)>0)return '未找到 IRR（现金流方向需至少一次正负变化）';
  for(let i=0;i<200;i++){
    mid=(lo+hi)/2;
    const v=npv(mid);
    if(Math.abs(v)<1e-7)break;
    if(npv(lo)*v<0)hi=mid;else lo=mid;
  }
  return '现金流 '+cf.length+' 期｜合计 '+cf.reduce((a,b)=>a+b,0).toFixed(2)+
    '\nIRR ≈ '+(mid*100).toFixed(2)+'%\nNPV@IRR ≈ '+npv(mid).toFixed(4);
}
function npvCalc(s){
  const lines=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const rate=Number(lines[0]);
  if(!isFinite(rate))return '首行写折现率（如 0.1），其后每行一个现金流';
  const cf=lines.slice(1).map(Number).filter(x=>isFinite(x));
  if(!cf.length)return '折现率后每行一个现金流';
  const npv=cf.reduce((a,v,i)=>a+v/Math.pow(1+rate,i),0);
  return '折现率 '+(rate*100).toFixed(2)+'%\n期数 '+cf.length+'\nNPV = '+npv.toFixed(2)+
    '\n'+(npv>=0?'项目可行（NPV ≥ 0）':'项目不可行（NPV < 0）');
}
function roiCalc(s){
  const p=String(s).split(/[\s,，]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)))return '格式：投入,回收,年数（可选），如 10000,15000,3';
  const [cost,gain,years=1]=p;
  if(!(cost>0))return '投入需大于 0';
  const roi=(gain-cost)/cost;
  const ann=years>0?Math.pow(gain/cost,1/years)-1:NaN;
  return '投入 '+cost+'｜回收 '+gain+'｜周期 '+years+' 年\n'+
    'ROI = '+(roi*100).toFixed(2)+'%\n'+
    '年化收益 = '+(isFinite(ann)?(ann*100).toFixed(2):'—')+'%\n'+
    '净收益 = '+(gain-cost).toFixed(2);
}

// ===== 理财补充（租金回报 / 存款本息 / 储蓄目标）=====
function rentalYield(s){
  const p=String(s).trim().split(/[\s,，]+/).map(Number);
  if(p.length<2||p.some(x=>isNaN(x)))return '格式：房价,月租，如 2000000,5000';
  const price=p[0],rent=p[1];
  if(!(price>0&&rent>0))return '房价与月租需 >0';
  const yearly=rent*12;
  return '房价 '+price+' 元｜月租 '+rent+' 元\n年租金 '+yearly.toFixed(0)+' 元\n毛回报率 '+(yearly/price*100).toFixed(2)+
    '%\n净回报率（扣 5% 空置/维护）'+(yearly*0.95/price*100).toFixed(2)+'%\n回本年限 '+(price/yearly).toFixed(1)+
    ' 年\n\n参考：住宅毛回报 1.5~2.5% 属常见区间';
}
function depositTotal(s){
  const p=String(s).trim().split(/[\s,，]+/).map(Number);
  if(p.length<3||p.some(x=>isNaN(x)))return '格式：本金,年利率%,年数，如 100000,2.1,3';
  const P=p[0],rate=p[1],y=p[2];
  if(!(P>0))return '本金需 >0';
  const r=rate/100,interest=P*r*y;
  return '本金 '+P+' 元｜年利率 '+rate+'%｜'+y+' 年\n单利利息 '+interest.toFixed(2)+' 元\n到期本息 '+(P+interest).toFixed(2)+
    ' 元\n按年复利：'+(P*Math.pow(1+r,y)-P).toFixed(2)+' 元利息｜本息 '+(P*Math.pow(1+r,y)).toFixed(2)+' 元';
}
function saveGoal(s){
  const p=String(s).trim().split(/[\s,，]+/).map(Number);
  if(p.length<3||p.some(x=>isNaN(x)))return '格式：目标金额,年化%,年数，如 100000,3,5';
  const F=p[0],rate=p[1],y=p[2];
  if(!(F>0&&y>0))return '目标金额与年数需 >0';
  const r=rate/100/12,n=y*12;
  const factor=r===0?n:(Math.pow(1+r,n)-1)/r;
  const monthly=F/factor;
  return '目标 '+F+' 元｜年化 '+rate+'%｜'+y+' 年（'+n+' 个月）\n每月需存 '+monthly.toFixed(2)+
    ' 元\n合计存入 '+(monthly*n).toFixed(2)+' 元\n收益 '+(F-monthly*n).toFixed(2)+' 元';
}

// ===== XML 工具（纯字符串解析，无 DOM 依赖）=====
function xmlParse(src){
  let s=src.replace(/<!--[\s\S]*?-->/g,'').replace(/<\?[\s\S]*?\?>/g,'').replace(/<!DOCTYPE[^>]*>/gi,'').trim();
  let i=0;
  const skipWs=()=>{while(i<s.length&&/\s/.test(s[i]))i++};
  function node(){
    skipWs();if(s[i]!=='<'||s.startsWith('</',i))return null;
    i++;let name='';while(i<s.length&&!/[\s/>]/.test(s[i]))name+=s[i++];
    if(!name)return null;
    const attrs={};
    while(i<s.length){
      skipWs();
      if(s[i]==='/'||s[i]==='>')break;
      let k='';while(i<s.length&&!/[\s=/>]/.test(s[i]))k+=s[i++];
      skipWs();
      let v='';
      if(s[i]==='='){i++;skipWs();const q=s[i];
        if(q==='"'||q==="'"){i++;while(i<s.length&&s[i]!==q)v+=s[i++];i++}
        else{while(i<s.length&&!/[\s/>]/.test(s[i]))v+=s[i++]}
      }
      if(k)attrs[k]=v;
    }
    const n={name,attrs,children:[],text:''};
    if(s[i]==='/'){i++;if(s[i]==='>')i++;return n}
    if(s[i]==='>')i++;
    while(i<s.length){
      if(s.startsWith('</',i)){i+=2;while(i<s.length&&s[i]!=='>')i++;i++;break}
      if(s.startsWith('<![CDATA[',i)){i+=9;while(i<s.length&&!s.startsWith(']]>',i))n.text+=s[i++];i+=3;continue}
      if(s[i]==='<'){const c=node();if(c)n.children.push(c);else i++;continue}
      n.text+=s[i++];
    }
    return n;
  }
  const out=[];
  while(i<s.length){skipWs();if(i>=s.length)break;if(s[i]==='<'){const n=node();if(n)out.push(n);else i++}else i++}
  return out
}
function xmlVal(n){
  const hasAttr=Object.keys(n.attrs).length>0;
  const kids=n.children;
  const txt=n.text.trim();
  if(!hasAttr&&!kids.length)return txt;
  const o={};
  for(const k of Object.keys(n.attrs))o['@'+k]=n.attrs[k];
  if(txt)o['#text']=txt;
  for(const c of kids){
    const v=xmlVal(c);
    if(o[c.name]===undefined)o[c.name]=v;
    else if(Array.isArray(o[c.name]))o[c.name].push(v);
    else o[c.name]=[o[c.name],v];
  }
  return o
}
function xml2json(s){
  if(!s.trim())return '粘贴 XML 文本';
  const roots=xmlParse(s);
  if(!roots.length)return '未解析到元素（检查是否闭合）';
  const o={};for(const r of roots)o[r.name]=xmlVal(r);
  return JSON.stringify(o,null,2)
}
function escXml(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function obj2xml(name,v,ind){
  const pad='  '.repeat(ind);
  if(v===null||typeof v!=='object')return pad+'<'+name+'>'+escXml(v===undefined?'':v)+'</'+name+'>';
  if(Array.isArray(v))return v.map(x=>obj2xml(name,x,ind)).join('\n');
  let attrs='';const kids=[];let txt='';
  for(const k of Object.keys(v)){
    if(k.startsWith('@'))attrs+=' '+k.slice(1)+'="'+escXml(v[k])+'"';
    else if(k==='#text')txt=escXml(v[k]);
    else kids.push([k,v[k]]);
  }
  if(!kids.length)return pad+'<'+name+attrs+'>'+txt+'</'+name+'>';
  return pad+'<'+name+attrs+'>\n'+kids.map(([k,x])=>obj2xml(k,x,ind+1)).join('\n')+'\n'+pad+'</'+name+'>'
}
function json2xml(s){
  let o;try{o=JSON.parse(s)}catch(e){return 'JSON 解析失败：'+e.message}
  if(!o||typeof o!=='object'||Array.isArray(o))return '需要 JSON 对象（顶层不能是数组）';
  return Object.keys(o).map(k=>obj2xml(k,o[k],0)).join('\n')
}
function xmlFmt(s){
  const roots=xmlParse(s);if(!roots.length)return '未解析到元素';
  const emit=(n,d)=>{
    const pad='  '.repeat(d);
    const a=Object.keys(n.attrs).map(k=>' '+k+'="'+escXml(n.attrs[k])+'"').join('');
    const t=n.text.trim();
    if(!n.children.length)return pad+'<'+n.name+a+'>'+escXml(t)+'</'+n.name+'>';
    return pad+'<'+n.name+a+'>\n'+n.children.map(c=>emit(c,d+1)).join('\n')+'\n'+pad+'</'+n.name+'>'
  };
  return roots.map(r=>emit(r,0)).join('\n')
}
function xmlMin(s){
  return s.replace(/<!--[\s\S]*?-->/g,'').replace(/>\s+</g,'><').replace(/\s{2,}/g,' ').trim()
}
function xmlStats(s){
  const roots=xmlParse(s);if(!roots.length)return '未解析到元素';
  let count=0,attrs=0,text=0,maxD=0;
  const walk=(n,d)=>{count++;attrs+=Object.keys(n.attrs).length;text+=n.text.trim().length;maxD=Math.max(maxD,d);n.children.forEach(c=>walk(c,d+1))};
  roots.forEach(r=>walk(r,1));
  return '元素 '+count+' 个\n最大深度 '+maxD+' 层\n属性 '+attrs+' 个\n文本长度 '+text+' 字符\n根元素 '+roots.map(r=>r.name).join(', ')
}
function xmlPath(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写路径（如 /catalog/book[0]/title 或 /catalog/book/@id），其后为 XML';
  const path=s.slice(0,i).trim();
  const roots=xmlParse(s.slice(i+1));
  if(!roots.length)return '未解析到元素';
  const segs=path.replace(/^\/+/,'').split('/').filter(Boolean);
  if(!segs.length)return '根元素: '+roots.map(r=>r.name).join(', ');
  let cur=roots.slice();
  let attr=null;
  for(let k=0;k<segs.length;k++){
    let seg=segs[k];
    if(seg.startsWith('@')){attr=seg.slice(1);break}
    const m=seg.match(/^([^\[]+)(?:\[(\d+)\])?$/);
    if(!m)return '路径段无效：'+seg;
    const name=m[1],idx=m[2]!==undefined?+m[2]:null;
    const next=[];
    if(k===0){
      for(const r of cur)if(r.name===name)next.push(r);
      if(!next.length)for(const r of cur)for(const c of r.children)if(c.name===name)next.push(c);
    }else{
      for(const n of cur)for(const c of n.children)if(c.name===name)next.push(c);
    }
    cur=idx===null?next:(next[idx]?[next[idx]]:[]);
    if(!cur.length)return '未命中：'+path;
  }
  if(attr){
    const vals=cur.map(n=>n.attrs[attr]).filter(v=>v!==undefined);
    return vals.length?vals.join('\n'):'未找到属性 @'+attr;
  }
  if(cur.length===1){
    const n=cur[0];
    return (n.text.trim()||JSON.stringify(n.attrs))+(Object.keys(n.attrs).length?'\n属性: '+Object.keys(n.attrs).map(k=>k+'='+n.attrs[k]).join(', '):'');
  }
  return cur.map(n=>n.text.trim()||('(元素 '+n.name+')')).join('\n')+'\n\n共 '+cur.length+' 个匹配';
}
function xmlAttrs(s){
  const roots=xmlParse(s);
  if(!roots.length)return '粘贴 XML，统计元素与属性';
  const tags=new Map(),attrs=new Map();
  const walk=n=>{
    tags.set(n.name,(tags.get(n.name)||0)+1);
    Object.keys(n.attrs).forEach(k=>attrs.set(k,(attrs.get(k)||0)+1));
    n.children.forEach(walk);
  };
  roots.forEach(walk);
  const tagRows=[...tags.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>k+' ×'+v);
  const attrRows=[...attrs.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>k+' ×'+v);
  return '元素种类 '+tags.size+'｜属性种类 '+attrs.size+'\n元素 Top:\n'+tagRows.join('\n')+
    '\n属性 Top:\n'+(attrRows.length?attrRows.join('\n'):'(无属性)');
}
function xmlText(s){
  const roots=xmlParse(s);
  if(!roots.length)return '粘贴 XML，提取纯文本';
  const out=[];
  const walk=n=>{
    const t=n.text.trim();
    if(t)out.push(t);
    n.children.forEach(walk);
  };
  roots.forEach(walk);
  const uniq=[...new Set(out)];
  return uniq.join('\n')+'\n\n文本节点 '+out.length+' 个｜去重后 '+uniq.length+' 行';
}

// ===== XML 补充（记录转 CSV / 转义 / 闭合检查）=====
function xml2csv(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写记录标签名（如 book），其后为 XML';
  const tag=String(s).slice(0,i).trim();
  const xml=String(s).slice(i+1);
  if(!/^[\w:-]+$/.test(tag))return '标签名只能是字母/数字/:/-';
  const re=new RegExp('<'+tag+'([^>]*)>([\\s\\S]*?)</'+tag+'>','g');
  const rows=[];let m;
  while((m=re.exec(xml))){
    const attrs={};
    (m[1].match(/([\w:-]+)\s*=\s*"([^"]*)"/g)||[]).forEach(a=>{
      const mm=a.match(/([\w:-]+)\s*=\s*"([^"]*)"/);attrs[mm[1]]=mm[2];
    });
    const kids={};
    const kre=/<([\w:-]+)[^>]*>([\s\S]*?)<\/\1>/g;let k;
    while((k=kre.exec(m[2])))kids[k[1]]=k[2].trim();
    rows.push({attrs,kids});
  }
  if(!rows.length)return '未找到 <'+tag+'> 记录';
  const head=[...new Set(rows.flatMap(r=>[...Object.keys(r.attrs),...Object.keys(r.kids)]))];
  const esc=v=>/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
  return [head.join(',')].concat(rows.map(r=>head.map(h=>
    esc(r.attrs[h]!==undefined?r.attrs[h]:(r.kids[h]||''))).join(','))).join('\n')+
    '\n\n共 '+rows.length+' 条记录 / '+head.length+' 列';
}
function xmlEscTool(s){
  const lines=String(s).split(/\r?\n/);
  let mode='e';
  if(/^[ed]$/i.test((lines[0]||'').trim()))mode=lines.shift().trim().toLowerCase();
  const body=lines.join('\n');
  if(mode==='d')return body.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
  return body.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
}
function xmlBalance(s){
  const t=String(s).replace(/<!--[\s\S]*?-->/g,'').replace(/<\?[\s\S]*?\?>/g,'').replace(/<!\[CDATA\[[\s\S]*?\]\]>/g,'');
  const stack=[],errs=[];
  const re=/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g;let m;
  while((m=re.exec(t))){
    if(m[4])continue;
    const name=m[2];
    if(m[1]){
      const top=stack.pop();
      if(top!==name)errs.push('闭合不匹配：</'+name+'>（栈顶 '+(top||'空')+'）');
    }else stack.push(name);
  }
  stack.forEach(n=>errs.push('未闭合：<'+n+'>'));
  return errs.length?'✗ 发现 '+errs.length+' 处问题：\n- '+errs.slice(0,20).join('\n- '):'✓ 标签闭合检查通过';
}

// ===== XML 再补充（命名空间 / 叶子节点 / 注释与 CDATA）=====
function xmlNs(s){
  const t=String(s);
  const rows=[];let m;
  const re=/\sxmlns(?::([\w.-]+))?\s*=\s*["']([^"']*)["']/g;
  while((m=re.exec(t)))rows.push([m[1]||'(默认)',m[2]]);
  if(!rows.length)return '未发现命名空间声明（xmlns / xmlns:前缀）';
  return '命名空间 '+rows.length+' 个\n'+rows.map(([p,u])=>p+' → '+u).join('\n');
}
function xmlLeaf(s){
  const t=String(s);
  const re=/<([\w:.-]+)(?:\s[^>]*)?>([^<]*)<\/\1>/g;
  const out=[];let m;
  while((m=re.exec(t))){
    const v=m[2].trim();
    if(v)out.push(m[1]+', '+v);
  }
  if(!out.length)return '未发现含文本的叶子节点';
  return '叶子节点 '+out.length+' 个\n'+out.slice(0,20).join('\n')+(out.length>20?'\n…':'');
}
function xmlComment(s){
  const t=String(s);
  const comments=t.match(/<!--[\s\S]*?-->/g)||[];
  const cdata=t.match(/<!\[CDATA\[[\s\S]*?\]\]>/g)||[];
  const decl=t.match(/<\?[\s\S]*?\?>/g)||[];
  return '注释 '+comments.length+' 处｜CDATA '+cdata.length+' 段｜处理指令 '+decl.length+' 个\n'+
    (comments.length?'注释内容：\n'+comments.slice(0,10).map(x=>'  '+x.replace(/^<!--|-->$/g,'').trim()).join('\n'):'(无注释)');
}

// ===== CSV 增强（去重 / 排序 / 取列 / 改名 / 过滤）=====
function csvOut(rows){
  const esc=v=>{v=v==null?'':String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  return rows.map(r=>r.map(esc).join(',')).join('\n')
}
function csvSpec(s){
  const i=s.indexOf('\n');
  if(i<0)return null;
  return [s.slice(0,i).trim(),s.slice(i+1).trim()]
}
function csvDedupe(s){
  const r=parseCSV(s.trim()).filter(x=>x.some(v=>v!==''));
  if(r.length<2)return '需要表头 + 至少 1 行数据';
  const seen=new Set();const out=[r[0]];let dup=0;
  for(const row of r.slice(1)){
    const k=row.join('\u0001');
    if(seen.has(k)){dup++;continue}
    seen.add(k);out.push(row);
  }
  return '去重 '+dup+' 行｜保留 '+(out.length-1)+' 行\n\n'+csvOut(out)
}
function csvSort(s){
  const sp=csvSpec(s);if(!sp)return '首行写 列名,asc|desc，其后为 CSV';
  const [spec,body]=sp;const [col,dir]=spec.split(',').map(x=>x.trim());
  const r=parseCSV(body).filter(x=>x.some(v=>v!==''));
  if(r.length<2)return '需要表头 + 数据行';
  const idx=r[0].indexOf(col);
  if(idx<0)return '列不存在，可选：'+r[0].join(' / ');
  const sign=(dir||'asc').toLowerCase()==='desc'?-1:1;
  const rows=r.slice(1).sort((a,b)=>{
    const x=a[idx]??'',y=b[idx]??'';
    const nx=Number(x),ny=Number(y);
    if(x!==''&&y!==''&&!isNaN(nx)&&!isNaN(ny))return (nx-ny)*sign;
    return String(x).localeCompare(String(y),'zh')*sign;
  });
  return csvOut([r[0]].concat(rows))
}
function csvSelect(s){
  const sp=csvSpec(s);if(!sp)return '首行写要保留的列（逗号分隔），其后为 CSV';
  const [spec,body]=sp;const want=spec.split(',').map(x=>x.trim()).filter(Boolean);
  const r=parseCSV(body).filter(x=>x.some(v=>v!==''));
  if(r.length<2)return '需要表头 + 数据行';
  const idx=want.map(c=>r[0].indexOf(c));
  if(idx.some(i=>i<0))return '列不存在，可选：'+r[0].join(' / ');
  return csvOut([want].concat(r.slice(1).map(row=>idx.map(i=>row[i]??''))))
}
function csvRename(s){
  const sp=csvSpec(s);if(!sp)return '首行写 旧名=新名，逗号分隔，其后为 CSV';
  const [spec,body]=sp;
  const map={};for(const kv of spec.split(',')){const i=kv.indexOf('=');if(i>0)map[kv.slice(0,i).trim()]=kv.slice(i+1).trim()}
  const r=parseCSV(body).filter(x=>x.some(v=>v!==''));
  if(!r.length)return '需要表头 + 数据行';
  return csvOut([r[0].map(h=>map[h]||h)].concat(r.slice(1)))
}
function csvFilter(s){
  const sp=csvSpec(s);if(!sp)return '首行写 列名,条件,值（contains/eq/gt/lt），其后为 CSV';
  const [spec,body]=sp;const [col,op,val]=spec.split(',').map(x=>x.trim());
  const r=parseCSV(body).filter(x=>x.some(v=>v!==''));
  if(r.length<2)return '需要表头 + 数据行';
  const idx=r[0].indexOf(col);
  if(idx<0)return '列不存在，可选：'+r[0].join(' / ');
  const test=v=>{
    v=v??'';
    if(op==='eq')return v===val;
    if(op==='gt')return Number(v)>Number(val);
    if(op==='lt')return Number(v)<Number(val);
    return v.includes(val);
  };
  const rows=r.slice(1).filter(row=>test(row[idx]));
  return '命中 '+rows.length+' 行\n\n'+csvOut([r[0]].concat(rows))
}

// ===== 健康与身体计算（BMI / BMR / TDEE / 饮水 / 体脂）=====
function bmiCalc(s){
  const p=nums4(s);if(p.length<2||p.some(x=>!isFinite(x)))return '格式：体重kg,身高cm，如 70,175';
  const [w,h]=p;if(!(w>0&&h>0))return '(体重与身高需大于 0)';
  const m=h/100,b=w/(m*m);
  const tag=b<18.5?'偏瘦':b<24?'正常':b<28?'超重':'肥胖';
  return 'BMI '+b.toFixed(2)+'（'+tag+'）\n中国成人参考：<18.5 偏瘦 / 18.5~23.9 正常 / 24~27.9 超重 / ≥28 肥胖'
}
function bmrCalc(s){
  const p=s.split(/[\s,，]+/);const sex=(p[0]||'').toLowerCase();
  const n=p.slice(1).map(Number);
  if((sex!=='m'&&sex!=='f')||n.length<3||n.some(x=>!isFinite(x)))return '格式：性别(m/f),体重kg,身高cm,年龄，如 m,70,175,30';
  const [w,h,a]=n;const base=10*w+6.25*h-5*a;
  const bmr=sex==='m'?base+5:base-161;
  return '基础代谢 BMR '+bmr.toFixed(2)+' kcal/天\n公式 Mifflin-St Jeor（'+ (sex==='m'?'男':'女') +'）\n提示：估算值，个体差异 ±10%'
}
function tdeeCalc(s){
  const p=s.split(/[\s,，]+/);const sex=(p[0]||'').toLowerCase();
  const n=p.slice(1).map(Number);
  if((sex!=='m'&&sex!=='f')||n.length<4||n.some(x=>!isFinite(x)))return '格式：性别,体重,身高,年龄,活动系数(1.2/1.375/1.55/1.725/1.9)';
  const [w,h,a,f]=n;const base=10*w+6.25*h-5*a;
  const bmr=sex==='m'?base+5:base-161;const tdee=bmr*f;
  const cut=tdee-400,bulk=tdee+300;
  return 'BMR '+bmr.toFixed(2)+'\n活动系数 '+f+'\n每日消耗 TDEE '+tdee.toFixed(2)+' kcal\n减脂参考 '+(cut>0?cut.toFixed(0):0)+' kcal｜增肌参考 '+bulk.toFixed(0)+' kcal'
}
function waterCalc(s){
  const p=nums4(s);if(p.length<1||p.some(x=>!isFinite(x)))return '格式：体重kg,运动分钟（可选），如 70,30';
  const [w,min=0]=p;if(!(w>0))return '(体重需大于 0)';
  const ml=w*35+min*12;
  return '建议饮水 '+ml.toFixed(0)+' ml/天（约 '+(ml/1000).toFixed(1)+' L）\n构成：体重 '+w+'kg × 35ml + 运动 '+min+'min × 12ml\n提示：高温、哺乳期需额外增加'
}
// ===== 健康三补充（步数估算 / 心率储备 / 分时段饮水）=====
function stepsCalc(s){
  const p=String(s).split(/[\s,，]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)))return '格式：步数,体重kg[,步幅cm]，如 8000,70,70';
  const [steps,kg,stride=70]=p;
  if(!(steps>0)||!(kg>0))return '步数与体重需大于 0';
  const km=steps*stride/100/1000;
  const kcal=km*kg*1.036;
  return '步数 '+steps+'｜体重 '+kg+' kg｜步幅 '+stride+' cm\n距离 '+km.toFixed(2)+' km\n消耗约 '+Math.round(kcal)+
    ' kcal\n≈ 米饭 '+(kcal/232).toFixed(1)+' 碗\n提示：按步行估算，速度与地形会影响实际消耗';
}
function hrReserve(s){
  const p=String(s).split(/[\s,，]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)))return '格式：年龄,静息心率[,最大心率]，如 30,60';
  const [age,rest,maxHR]=p;
  const max=maxHR&&maxHR>0?maxHR:(220-age);
  if(!(rest>0)||rest>=max)return '静息心率需小于最大心率（'+max+'）';
  const res=max-rest;
  const zone=(lo,hi)=>Math.round(rest+res*lo)+'~'+Math.round(rest+res*hi);
  return '最大心率 '+max+'｜静息 '+rest+'｜储备 '+res+'\n'+
    '50-60% 热身 '+zone(0.5,0.6)+'\n60-70% 燃脂 '+zone(0.6,0.7)+
    '\n70-80% 有氧 '+zone(0.7,0.8)+'\n80-90% 无氧 '+zone(0.8,0.9)+'\n90-100% 极限 '+zone(0.9,1)+
    '\n提示：Karvonen 公式，服用影响心率药物者请遵医嘱';
}
function waterPlan(s){
  const p=String(s).trim().split(/[\s,，]+/);
  if(p.length<2)return '格式：体重kg,起床时间，如 70,07:00';
  const kg=Number(p[0]);
  const m=String(p[1]).match(/^(\d{1,2}):(\d{2})$/);
  if(!(kg>0)||!m)return '体重需为正数，时间格式 07:00';
  const total=Math.round(kg*35);
  const per=Math.round(total/6);
  const slots=[[0,'起床后'],[2,'上午'],[4,'午餐前'],[6,'下午'],[8,'晚餐前'],[10,'睡前1小时']];
  const fmt=x=>String((+m[1]+x)%24).padStart(2,'0')+':'+m[2];
  return '每日目标 '+total+' ml（'+kg+' kg × 35ml）\n'+
    slots.map(([h,t])=>fmt(h)+'  '+t+'  '+per+' ml').join('\n')+
    '\n提示：运动或高温额外补充，睡前少量以免夜起';
}
// ===== 编码三补充（Base32hex / Base64 变体判定）=====
const B32H='0123456789ABCDEFGHIJKLMNOPQRSTUV';
function b32hexEncode(s){
  const b=new TextEncoder().encode(String(s));
  let bits=0,val=0,out='';
  for(const x of b){val=(val<<8)|x;bits+=8;while(bits>=5){out+=B32H[(val>>>(bits-5))&31];bits-=5}}
  if(bits>0)out+=B32H[(val<<(5-bits))&31];
  return out;
}
function b32hex(s){
  const t=String(s).trim().toUpperCase().replace(/=+$/,'').replace(/\s+/g,'');
  if(/^[0-9A-V]+$/.test(t)&&t.length>=8){
    let bits=0,val=0,bad=false;const out=[];
    for(const c of t){
      const k=B32H.indexOf(c);
      if(k<0){bad=true;break}
      val=(val<<5)|k;bits+=5;
      if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8}
    }
    if(!bad){
      try{
        const txt=new TextDecoder().decode(new Uint8Array(out));
        if(/^[\x20-\x7E\u4e00-\u9fa5\s]*$/.test(txt))return '解码: '+txt;
      }catch(e){}
    }
  }
  return 'Base32hex 编码: '+b32hexEncode(String(s));
}
function b64SafeDecode(t){
  try{
    let p=t.replace(/-/g,'+').replace(/_/g,'/').replace(/=+$/,'');
    p+='='.repeat((4-p.length%4)%4);
    return new TextDecoder().decode(Uint8Array.from(atob(p),c=>c.charCodeAt(0)));
  }catch(e){return ''}
}
function b64Variant(s){
  const t=String(s).trim();
  if(!t)return '输入 Base64 字符串，判断变体';
  const urlsafe=/[-_]/.test(t),std=/[+\/]/.test(t),pad=/=+$/.test(t);
  let note;
  if(urlsafe&&std)note='同时含 +/ 与 -_，可能混合编码';
  else if(urlsafe)note='URL 安全变体（- _）';
  else if(std)note='标准变体（+ /）';
  else note='无 +/ -_ 字符，两种变体等价';
  const dec=b64SafeDecode(t);
  return '长度 '+t.length+'｜含填充 '+(pad?'是':'否')+'\n判定 '+note+
    '\n解码预览 '+(dec||'(解码失败)');
}
// ===== 编码补充（Quoted-Printable / Base45 / Hex↔Base64）=====
function qpConv(s){
  const t=String(s);
  if(/=[0-9A-F]{2}/i.test(t)&&!/[\u4e00-\u9fa5]/.test(t)){
    const raw=t.replace(/=\r?\n/g,'').replace(/=([0-9A-F]{2})/gi,(m,h)=>String.fromCharCode(parseInt(h,16)));
    let dec;
    try{dec=decodeURIComponent(escape(raw))}catch(e){dec=raw}
    return 'QP 解码\n'+dec;
  }
  const bytes=new TextEncoder().encode(t);
  let out='', line='';
  for(const b of bytes){
    const ch=String.fromCharCode(b);
    let tok=((b>=33&&b<=126&&ch!=='=')||b===32||b===9)?ch:'='+b.toString(16).toUpperCase().padStart(2,'0');
    if(line.length+tok.length>75){out+=line+'=\n';line=''}
    line+=tok;
  }
  out+=line;
  return 'QP 编码（'+bytes.length+' 字节）\n'+out;
}
const B45A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
function b45Conv(s){
  const t=String(s).trim();
  if(!t)return '输入文本或 Base45 字符串';
  const looks=/^[0-9A-Z $%*+\-./:]+$/.test(t)&&!/[\u4e00-\u9fa5]/.test(t)&&t.length>=2;
  if(looks){
    const bytes=[];
    try{
      for(let i=0;i<t.length;){
        const n=Math.min(3,t.length-i);
        if(n===1)throw new Error('长度非法');
        const c=[...t.slice(i,i+n)].map(ch=>{const v=B45A.indexOf(ch);if(v<0)throw new Error('非法字符 '+ch);return v});
        const val=n===3?c[0]+c[1]*45+c[2]*2025:c[0]+c[1]*45;
        bytes.push((val>>8)&255);
        if(n===3)bytes.push(val&255);
        i+=n;
      }
    }catch(e){return 'Base45 解码失败：'+e.message}
    return 'Base45 解码\n'+new TextDecoder().decode(Uint8Array.from(bytes));
  }
  const bytes=new TextEncoder().encode(t);
  let out='';
  for(let i=0;i<bytes.length;i+=2){
    if(i+1<bytes.length){
      const v=bytes[i]*256+bytes[i+1];
      out+=B45A[v%45]+B45A[Math.floor(v/45)%45]+B45A[Math.floor(v/2025)];
    }else{
      out+=B45A[bytes[i]%45]+B45A[Math.floor(bytes[i]/45)];
    }
  }
  return 'Base45 编码（'+bytes.length+' 字节）\n'+out;
}
function hexB64Conv(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写 h2b 或 b2h，其后为内容';
  const mode=String(s).slice(0,i).trim().toLowerCase();
  const body=String(s).slice(i+1).trim();
  if(!body)return '请输入内容';
  if(mode==='h2b'){
    const h=body.replace(/\s+/g,'');
    if(!/^[0-9a-fA-F]+$/.test(h)||h.length%2)return '十六进制格式错误';
    let bin='';
    for(let k=0;k<h.length;k+=2)bin+=String.fromCharCode(parseInt(h.slice(k,k+2),16));
    return 'Base64\n'+btoa(bin);
  }
  if(mode==='b2h'){
    let bin;
    try{bin=atob(body.replace(/\s+/g,''))}catch(e){return 'Base64 解码失败：'+e.message}
    return '十六进制\n'+[...bin].map(c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('');
  }
  return '首行只支持 h2b 或 b2h';
}

function bodyfatCalc(s){
  const p=s.split(/[\s,，]+/);const sex=(p[0]||'').toLowerCase();
  const n=p.slice(1).map(Number);
  if((sex!=='m'&&sex!=='f')||n.length<3||n.some(x=>!isFinite(x)))return '格式：性别,身高cm,腰围cm,颈围cm[,臀围cm]（女性需臀围）';
  const [h,waist,neck,hip]=n;
  if(sex==='m'){
    const v=1.0324-0.19077*Math.log10(waist-neck)+0.15456*Math.log10(h);
    if(!(v>0))return '(围度数据不合理)';
    return '体脂率 '+(495/v-450).toFixed(2)+'%\n公式 US Navy（男）\n提示：估算值，仅作趋势参考'
  }
  if(!(hip>0))return '女性需提供臀围：性别,身高,腰围,颈围,臀围';
  const v=1.29579-0.35004*Math.log10(waist+hip-neck)+0.221*Math.log10(h);
  if(!(v>0))return '(围度数据不合理)';
  return '体脂率 '+(495/v-450).toFixed(2)+'%\n公式 US Navy（女）\n提示：估算值，仅作趋势参考'
}
function idealWeight(s){
  const m=String(s).trim().match(/^(\d+(?:\.\d+)?)\s*(cm|厘米)?$/i);
  if(!m)return '输入身高 cm，如 170';
  const h=Number(m[1]);
  if(!(h>=120&&h<=230))return '身高范围 120-230 cm';
  const bmi=(lo,hi)=>((lo*h*h/10000).toFixed(1)+'–'+(hi*h*h/10000).toFixed(1));
  const broca=(h-100)*0.9;
  return '身高 '+h+' cm\nBroca 理想体重: '+broca.toFixed(1)+' kg\n'+
    'BMI 18.5–24 对应: '+bmi(18.5,24)+' kg\n'+
    'BMI 22 对应: '+(22*h*h/10000).toFixed(1)+' kg\n\n注：肌肉量/骨架差异较大，区间比单点更实用';
}
function macroCalc(s){
  const p=String(s).split(/[\s,，]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)))return '格式：体重kg,每日热量kcal，如 70,2000';
  const [w,kcal]=p;
  if(!(w>=20&&w<=250&&kcal>=800&&kcal<=6000))return '(体重 20-250kg / 热量 800-6000kcal)';
  const protein=w*1.6, fatKcal=kcal*0.25, fat=fatKcal/9;
  const carbKcal=kcal-protein*4-fatKcal, carb=carbKcal/4;
  return '体重 '+w+' kg｜目标 '+kcal+' kcal\n'+
    '蛋白质 '+protein.toFixed(0)+' g（'+(protein*4).toFixed(0)+' kcal，1.6g/kg）\n'+
    '脂肪 '+fat.toFixed(0)+' g（'+fatKcal.toFixed(0)+' kcal，25%）\n'+
    '碳水 '+Math.max(0,carb).toFixed(0)+' g（'+Math.max(0,carbKcal).toFixed(0)+' kcal）\n\n'+
    '注：增肌可把蛋白提到 1.8-2.2g/kg；减脂保持蛋白、优先减碳水';
}
function hrZone(s){
  const m=String(s).trim().match(/^(\d{2})$/);
  if(!m)return '输入年龄（10-99），如 30';
  const age=+m[1];
  if(age<10||age>99)return '年龄范围 10-99';
  const max=220-age;
  const rows=[[50,60,'热身'],[60,70,'燃脂'],[70,80,'有氧'],[80,90,'无氧'],[90,100,'极限']]
    .map(([a,b,n])=>n+' '+Math.round(max*a/100)+'–'+Math.round(max*b/100)+' bpm');
  return '年龄 '+age+'｜最大心率约 '+max+' bpm（220-年龄）\n'+rows.join('\n')+
    '\n\n注：长期运动者可改用 208-0.7×年龄 估算';
}
function bpClass(s){
  const m=String(s).trim().match(/^(\d{2,3})\s*[\/,，]\s*(\d{2,3})$/);
  if(!m)return '格式：收缩压/舒张压，如 120/80';
  const sbp=+m[1],dbp=+m[2];
  if(sbp<50||sbp>260||dbp<30||dbp>160)return '数值超出合理范围';
  let lv;
  if(sbp<90||dbp<60)lv='偏低血压';
  else if(sbp<120&&dbp<80)lv='正常';
  else if(sbp<140&&dbp<90)lv='正常高值';
  else if(sbp<160||dbp<100)lv='1 级高血压（轻度）';
  else if(sbp<180||dbp<110)lv='2 级高血压（中度）';
  else lv='3 级高血压（重度）';
  return sbp+'/'+dbp+' mmHg → '+lv+'\n依据：中国高血压指南（诊室血压）\n提示：单次测量不能诊断，请就医确认';
}
function glucoseConv(s){
  const t=String(s).trim().toLowerCase();
  const m=t.match(/^(-?[\d.]+)\s*(mg\/dl|mgdl|mmol\/l|mmoll)?$/);
  if(!m)return '格式：5.6 mmol/L 或 100 mg/dL';
  const v=+m[1],u=(m[2]||'mmol/l');
  if(u==='mg/dl'||u==='mgdl')return v+' mg/dL = '+(v/18).toFixed(2)+' mmol/L\n空腹参考 3.9–6.1 mmol/L（70–110 mg/dL）';
  return v+' mmol/L = '+(v*18).toFixed(1)+' mg/dL\n空腹参考 3.9–6.1 mmol/L（70–110 mg/dL）';
}
function paceCalc(s){
  const t=String(s).trim().toLowerCase();
  let m=t.match(/^(\d+(?:\.\d+)?)\s*(km|mi|m)\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if(m){
    const dist=+m[1]*(m[2]==='mi'?1.60934:(m[2]==='m'?0.001:1));
    const secs=m[5]?((+m[3])*3600+(+m[4])*60+(+m[5])):((+m[3])*60+(+m[4]));
    if(dist<=0||secs<=0)return '距离与时间需大于 0';
    const pace=secs/dist;
    const fmt=v=>Math.floor(v/60)+':'+String(Math.round(v%60)).padStart(2,'0');
    return '距离 '+dist.toFixed(3)+' km｜用时 '+fmt(secs)+'\n配速 '+fmt(pace)+' /km\n时速 '+(3600/pace).toFixed(2)+' km/h\n5K '+fmt(pace*5)+'｜10K '+fmt(pace*10)+'｜半马 '+fmt(pace*21.0975)+'｜全马 '+fmt(pace*42.195);
  }
  m=t.match(/^(\d{1,2}):(\d{2})\s+(\d+(?:\.\d+)?)\s*(km|mi|m)$/);
  if(m){
    const pace=(+m[1])*60+(+m[2]);
    const dist=+m[3]*(m[4]==='mi'?1.60934:(m[4]==='m'?0.001:1));
    const secs=pace*dist;
    const fmt=v=>Math.floor(v/3600)+':'+String(Math.floor((v%3600)/60)).padStart(2,'0')+':'+String(Math.round(v%60)).padStart(2,'0');
    return '配速 '+m[1]+':'+m[2]+' /km × '+m[3]+' '+m[4]+' → '+fmt(secs);
  }
  return '格式：10 km 50:00（距离+用时）或 5:30 10 km（配速+距离）';
}

// ===== 健康补充（腰高比 / 1RM / 运动消耗）=====
function waistRatio(s){
  const p=String(s).trim().split(/[\s,，]+/).map(Number);
  if(p.length<2||p.some(x=>isNaN(x)))return '格式：腰围,身高[,臀围]（cm），如 80,175';
  const w=p[0],h=p[1],hip=p[2];
  if(!(w>20&&h>80))return '腰围/身高数值需合理（cm）';
  const whtr=w/h;
  const level=whtr<0.4?'偏低':whtr<0.5?'正常':whtr<0.6?'偏高（风险增加）':'高（风险显著）';
  let out='腰高比 '+whtr.toFixed(3)+' → '+level+'\n参考：<0.5 为健康目标（WHO 建议）';
  if(hip&&hip>0){
    const whr=w/hip;
    out+='\n腰臀比 '+whr.toFixed(3)+'（男性 ≥0.90、女性 ≥0.85 视为中心性肥胖）';
  }
  return out+'\n\n注：仅作筛查参考，不能替代医学诊断';
}
function oneRmCalc(s){
  const p=String(s).trim().split(/[\s,，]+/).map(Number);
  if(p.length<2||p.some(x=>isNaN(x)))return '格式：重量,次数，如 80,5';
  const w=p[0],r=p[1];
  if(!(w>0&&r>=1&&r<=15))return '重量 >0，次数 1~15';
  const epley=w*(1+r/30),brzycki=w*36/(37-r);
  const ref=[0.7,0.8,0.9].map(x=>(epley*x).toFixed(1)+' kg（'+Math.round(x*100)+'%）').join('，');
  return '举重 '+w+' kg × '+r+' 次\n1RM（Epley）'+epley.toFixed(1)+' kg\n1RM（Brzycki）'+brzycki.toFixed(1)+
    ' kg\n参考重量：'+ref+'\n\n公式对 1~10 次较准，超过 12 次误差增大';
}
const MET_TABLE={走路:3.5,快走:4.3,慢跑:7,跑步:9.8,骑行:7.5,游泳:8,跳绳:12.3,瑜伽:2.5,力量训练:5,羽毛球:5.5,篮球:8,爬楼:8.8};
function burnCalc(s){
  const m=String(s).trim().match(/^([^\s,，]+)\s*[,，]\s*([\d.]+)\s*[,，]\s*([\d.]+)$/);
  if(!m)return '格式：跑步,70,30（项目,体重kg,分钟）\n可选：'+Object.keys(MET_TABLE).join('/');
  const act=m[1],kg=+m[2],min=+m[3];
  const met=MET_TABLE[act];
  if(!met)return '未收录项目：'+act+'\n可选：'+Object.keys(MET_TABLE).join('/');
  if(!(kg>20&&kg<300&&min>0&&min<600))return '体重 20~300 kg，时长 1~600 分钟';
  const kcal=met*3.5*kg/200*min;
  return act+'（MET '+met+'）'+kg+' kg × '+min+' 分钟\n消耗约 '+Math.round(kcal)+' kcal'+
    '\n≈ 米饭 '+(kcal/232).toFixed(1)+' 碗（1 碗 232 kcal）\n\n注：MET 估算，实际因强度与体型而异';
}

// ===== 健康再补充（多日血压 / 睡眠债 / 酒精代谢）=====
function bpAvg(s){
  const rows=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一条血压，如 120/80';
  const sys=[],dia=[];
  for(const r of rows){
    const m=r.match(/^(\d{2,3})\s*[\/,，]\s*(\d{2,3})$/);
    if(!m)return '格式：每行 收缩/舒张，如 120/80';
    sys.push(+m[1]);dia.push(+m[2]);
  }
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const S=avg(sys),D=avg(dia);
  const grade=(s,d)=>{
    if(s>=180||d>=110)return '3 级高血压';
    if(s>=160||d>=100)return '2 级高血压';
    if(s>=140||d>=90)return '1 级高血压';
    if(s>=130||d>=85)return '正常高值';
    if(s<120&&d<80)return '正常';
    return '正常高值';
  };
  const high=rows.filter((r,i)=>sys[i]>=140||dia[i]>=90).length;
  return '记录 '+rows.length+' 条\n平均 '+S.toFixed(1)+'/'+D.toFixed(1)+' mmHg\n分级 '+grade(S,D)+
    '\n达 140/90 次数 '+high+'/'+rows.length+'\n提示：单次测量误差大，建议取 7 天早晚平均';
}
function sleepDebt(s){
  const rows=String(s).split(/[\s,，\n]+/).map(Number).filter(x=>!isNaN(x)&&x>=0);
  if(!rows.length)return '格式：每天睡眠小时数，如 7 6.5 8';
  const target=8;
  const total=rows.reduce((a,b)=>a+b,0);
  const avg=total/rows.length;
  const debt=rows.reduce((a,b)=>a+(target-b),0);
  return '天数 '+rows.length+'｜平均 '+avg.toFixed(2)+' 小时\n目标 '+target+' 小时/天\n'+
    (debt>0?'累计睡眠债 '+debt.toFixed(1)+' 小时':'累计盈余 '+(-debt).toFixed(1)+' 小时')+
    '\n建议：每日补 '+(Math.min(2,Math.max(0,debt/Math.max(1,rows.length)))).toFixed(1)+
    ' 小时以内，避免周末报复性补觉';
}
function bacCalc(s){
  const p=String(s).split(/[\s,，]+/).map(Number);
  if(p.length<4||p.some(x=>!isFinite(x)))return '格式：体重kg,饮酒量ml,酒精度%,小时数，如 70,500,5,2';
  const [w,vol,abv,h]=p;
  if(!(w>0)||!(vol>=0)||!(abv>=0)||!(h>=0))return '(参数需为非负数)';
  const pure=vol*(abv/100)*0.789;
  const r=0.68;
  const peak=pure/(r*w*1000)*100;
  const now=Math.max(0,peak-0.015*h);
  return '纯酒精 '+pure.toFixed(1)+' g\n峰值 BAC ≈ '+peak.toFixed(3)+'%\n'+h+' 小时后 ≈ '+now.toFixed(3)+'%'+
    (now>=0.02?'\n⚠ 仍高于 0.02%，请勿驾车':'')+
    '\n提示：估算值，个体差异大（性别/肝功能/进食），不可作为执法依据';
}

// ===== JSON / YAML 工具（YAML 子集：映射 / 列表 / 标量 / 行内 []{}）=====
function yamlScalar(v){
  const t=v.trim();
  if(t==='true')return true;
  if(t==='false')return false;
  if(t==='null'||t==='~')return null;
  if(/^-?\d+$/.test(t))return parseInt(t,10);
  if(/^-?\d*\.\d+$/.test(t))return Number(t);
  if((t.startsWith('"')&&t.endsWith('"'))||(t.startsWith("'")&&t.endsWith("'")))return t.slice(1,-1);
  if(t.startsWith('[')&&t.endsWith(']')){
    const inner=t.slice(1,-1).trim();
    return inner?inner.split(',').map(x=>yamlScalar(x)):[];
  }
  if(t.startsWith('{')&&t.endsWith('}')){
    try{return JSON.parse(t)}catch(e){}
  }
  return t;
}
function yamlParse(src){
  const lines=[];
  for(const raw of src.split(/\r?\n/)){
    const noComment=raw.replace(/(^|\s)#.*$/,'');
    if(!noComment.trim())continue;
    const indent=noComment.match(/^\s*/)[0].replace(/\t/g,'  ').length;
    lines.push({ind:indent,text:noComment.trim()});
  }
  if(!lines.length)return null;
  let i=0;
  function block(indent){
    if(i>=lines.length)return null;
    if(/^- /.test(lines[i].text))return list(indent);
    if(lines.length===1&&lines[0].ind===indent&&lines[0].text.indexOf(':')<0)return yamlScalar(lines[0].text);
    return map(indent);
  }
  function map(indent){
    const o={};
    while(i<lines.length&&lines[i].ind===indent&&!/^- /.test(lines[i].text)){
      const t=lines[i].text;
      const c=t.indexOf(':');
      if(c<0){i++;continue}
      const k=t.slice(0,c).trim();const rest=t.slice(c+1).trim();
      i++;
      if(rest)o[k]=yamlScalar(rest);
      else if(i<lines.length&&lines[i].ind>indent)o[k]=block(lines[i].ind);
      else o[k]=null;
    }
    return o;
  }
  function list(indent){
    const arr=[];
    while(i<lines.length&&lines[i].ind===indent&&/^- /.test(lines[i].text)){
      const t=lines[i].text.slice(2).trim();
      i++;
      if(!t){arr.push(i<lines.length&&lines[i].ind>indent?block(lines[i].ind):null);continue}
      const c=t.indexOf(':');
      if(c>0&&!/^["']/.test(t)){
        const o={};const k=t.slice(0,c).trim();const rest=t.slice(c+1).trim();
        if(rest)o[k]=yamlScalar(rest);
        else if(i<lines.length&&lines[i].ind>indent)o[k]=block(lines[i].ind);
        else o[k]=null;
        while(i<lines.length&&lines[i].ind===indent+2&&!/^- /.test(lines[i].text)){
          const r=lines[i].text;const ci=r.indexOf(':');
          if(ci<0)break;
          const kk=r.slice(0,ci).trim();const rr=r.slice(ci+1).trim();i++;
          if(rr)o[kk]=yamlScalar(rr);
          else o[kk]=i<lines.length&&lines[i].ind>indent+2?block(lines[i].ind):null;
        }
        arr.push(o);
      }else arr.push(yamlScalar(t));
    }
    return arr;
  }
  return block(lines[0].ind);
}
function yamlPreflight(body){
  const srcLines=String(body).split(/\r?\n/);
  if(srcLines.some(l=>/^---\s*$/.test(l.trim())))return '请输入单文档 YAML：检测到 --- 多文档分隔，请使用「YAML 多文档转 JSON」';
  const data=[];
  srcLines.forEach((l,idx)=>{
    const noComment=l.replace(/(^|\s)#.*$/,'');
    if(!noComment.trim())return;
    const ind=noComment.match(/^\s*/)[0].replace(/\t/g,'  ').length;
    data.push({ind:ind,text:noComment.trim(),ln:idx+1});
  });
  if(!data.length)return '请输入 YAML（映射/列表/标量，支持 # 注释）';
  for(let k=1;k<data.length;k++){
    if(data[k].ind>data[k-1].ind){
      const p=data[k-1].text;
      if(!/:\s*$/.test(p)&&!/^- /.test(p)&&p!=='-')
        return '请输入有效 YAML：第 '+data[k].ln+' 行缩进异常（'+data[k].text+'）';
    }
  }
  return null;
}
function yaml2json(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=64,ARRAY_LIMIT=20000,OUTPUT_LIMIT=800000,MAX_SAFE=9007199254740991n;
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',emptyInput:'粘贴 YAML（映射/列表/标量，支持 # 注释）',multiDoc:'请输入单文档 YAML：检测到 --- 多文档分隔，请使用「YAML 多文档转 JSON」',duplicate:'YAML 键重复：同一映射不能出现重复键（{path}）',depth:'YAML 嵌套过深：最多支持 64 层，根节点计 1 层',nodes:'YAML 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个',output:'输出过大：最多支持 800000 个输出字符'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function err(code,msg){const e=new Error(msg);e.__yaml=true;e.code=code;e.msg=msg;return e;}
  function indentMsg(ln){return '请输入有效 YAML：第 '+ln+' 行缩进异常';}
  function nocolonMsg(ln){return '请输入有效 YAML：第 '+ln+' 行缺少冒号（key: value）';}
  function emptykeyMsg(ln){return '请输入有效 YAML：第 '+ln+' 行键名为空';}
  function unclosedMsg(ln){return '请输入有效 YAML：第 '+ln+' 行引号未闭合';}
  function trailMsg(ln){return '请输入有效 YAML：第 '+ln+' 行引号后存在多余内容';}
  function badescMsg(ln){return '请输入有效 YAML：第 '+ln+' 行引号转义无效';}
  function flowMsg(ln){return '请输入有效 YAML：第 '+ln+' 行行内结构无效';}
  function dupMsg(path){return 'YAML 键重复：同一映射不能出现重复键（'+path+'）';}
  const IDENT=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  function keyPath(base,k){return base+(IDENT.test(k)?'.'+k:'['+quote(k)+']');}
  const ORD=new WeakMap();
  function newObj(){const o=Object.create(null);ORD.set(o,[]);return o;}
  function objHas(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
  function objSet(o,k,v){if(!objHas(o,k))ORD.get(o).push(k);o[k]=v;}
  function objKeys(o){return ORD.get(o)||Object.keys(o);}
  function quote(str){
    const short={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};
    let out='"';
    for(let z=0;z<str.length;z++){
      const ch=str[z],code=str.charCodeAt(z);
      if(Object.prototype.hasOwnProperty.call(short,ch)){out+=short[ch];continue;}
      if(code<0x20){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      if(code>=0xD800&&code<=0xDBFF){
        const next=z+1<str.length?str.charCodeAt(z+1):0;
        if(next>=0xDC00&&next<=0xDFFF){out+=ch+str[z+1];z++;continue;}
        out+='\\u'+code.toString(16).padStart(4,'0');continue;
      }
      if(code>=0xDC00&&code<=0xDFFF){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      out+=ch;
    }
    return out+'"';
  }
  function stripComment(line){
    let out='',quoteCh=null;
    for(let i=0;i<line.length;i++){
      const ch=line[i];
      if(quoteCh){
        out+=ch;
        if(quoteCh==='"'&&ch==='\\'&&i+1<line.length){out+=line[i+1];i++;continue;}
        if(quoteCh==="'"&&ch==="'"&&i+1<line.length&&line[i+1]==="'"){out+="'";i++;continue;}
        if(ch===quoteCh)quoteCh=null;
        continue;
      }
      if(ch==='"'||ch==="'"){quoteCh=ch;out+=ch;continue;}
      if(ch==='#'&&(i===0||line[i-1]===' '||line[i-1]==='\t'))break;
      out+=ch;
    }
    return out;
  }
  function findSep(text){
    let quoteCh=null,depth=0;
    for(let i=0;i<text.length;i++){
      const ch=text[i];
      if(quoteCh){
        if(quoteCh==='"'&&ch==='\\'&&i+1<text.length){i++;continue;}
        if(quoteCh==="'"&&ch==="'"&&i+1<text.length&&text[i+1]==="'"){i++;continue;}
        if(ch===quoteCh)quoteCh=null;
        continue;
      }
      if(ch==='"'||ch==="'"){quoteCh=ch;continue;}
      if(ch==='['||ch==='{'){depth++;continue;}
      if(ch===']'||ch==='}'){if(depth>0)depth--;continue;}
      if(ch===':'&&depth===0&&(i+1===text.length||text[i+1]===' '||text[i+1]==='\t'))return i;
    }
    return -1;
  }
  function decodeDouble(text,ln){
    let i=1,out='',n=text.length;const esc={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    while(i<n){
      const ch=text[i];
      if(ch==='"'){
        if(text.slice(i+1).trim()!=='')throw err('trail',trailMsg(ln));
        return out;
      }
      if(ch==='\\'){
        i++;
        if(i>=n)throw err('esc',badescMsg(ln));
        const e=text[i];i++;
        if(Object.prototype.hasOwnProperty.call(esc,e)){out+=esc[e];continue;}
        if(e==='u'){
          if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(text.slice(i,i+4)))throw err('esc',badescMsg(ln));
          const code=parseInt(text.slice(i,i+4),16);i+=4;
          if(code>=0xD800&&code<=0xDBFF&&i+6<=n&&text[i]==='\\'&&text[i+1]==='u'&&/^[0-9a-fA-F]{4}$/.test(text.slice(i+2,i+6))){
            const lo=parseInt(text.slice(i+2,i+6),16);
            if(lo>=0xDC00&&lo<=0xDFFF){out+=String.fromCodePoint(0x10000+((code-0xD800)<<10)+(lo-0xDC00));i+=6;continue;}
          }
          out+=String.fromCharCode(code);continue;
        }
        throw err('esc',badescMsg(ln));
      }
      out+=ch;i++;
    }
    throw err('unclosed',unclosedMsg(ln));
  }
  function decodeSingle(text,ln){
    let i=1,out='',n=text.length;
    while(i<n){
      const ch=text[i];
      if(ch==="'"){
        if(i+1<n&&text[i+1]==="'"){out+="'";i+=2;continue;}
        if(text.slice(i+1).trim()!=='')throw err('trail',trailMsg(ln));
        return out;
      }
      out+=ch;i++;
    }
    throw err('unclosed',unclosedMsg(ln));
  }
  function parseQuoted(text,ln){
    if(text[0]==='"')return decodeDouble(text,ln);
    if(text[0]==="'")return decodeSingle(text,ln);
    throw err('flow',flowMsg(ln));
  }
  function scalarPlain(t,ln){
    if(t==='true')return true;
    if(t==='false')return false;
    if(t==='null'||t==='~')return null;
    if(/^-?(?:0|[1-9]\d*)$/.test(t)){
      try{const b=BigInt(t);if(b<=MAX_SAFE&&b>=-MAX_SAFE)return Number(t);}catch(e){}
      return t;
    }
    if(/^-?(?:0|[1-9]\d{0,8})\.\d{1,6}$/.test(t))return Number(t);
    return t;
  }
  function FlowParser(text,ln,parentDepth){
    this.t=text;this.ln=ln;this.parentDepth=parentDepth;this.i=0;
    this.bad=()=>{throw err('flow',flowMsg(this.ln));};
    this.ws=()=>{while(this.i<this.t.length&&(this.t[this.i]===' '||this.t[this.i]==='\t'))this.i++;};
    this.parse=(path)=>{
      const v=this.value(path,this.parentDepth);
      this.ws();if(this.i!==this.t.length)this.bad();
      return v;
    };
    this.value=(path,depth)=>{
      this.ws();if(this.i>=this.t.length)this.bad();
      const ch=this.t[this.i];
      if(ch==='[')return this.seq(path,depth);
      if(ch==='{')return this.map(path,depth);
      if(ch==='"'){
        const start=this.i;this.i++;let closed=false;
        while(this.i<this.t.length){
          const c=this.t[this.i];
          if(c==='\\'){
            if(this.i+1<this.t.length){this.i+=2;continue;}
            throw err('esc',badescMsg(this.ln));
          }
          if(c==='"'){this.i++;closed=true;break;}
          this.i++;
        }
        if(!closed)throw err('unclosed',unclosedMsg(this.ln));
        return decodeDouble(this.t.slice(start,this.i),this.ln);
      }
      if(ch==="'"){
        const start=this.i;this.i++;let closed=false;
        while(this.i<this.t.length){
          const c=this.t[this.i];
          if(c==="'"){
            if(this.i+1<this.t.length&&this.t[this.i+1]==="'"){this.i+=2;continue;}
            this.i++;closed=true;break;
          }
          this.i++;
        }
        if(!closed)throw err('unclosed',unclosedMsg(this.ln));
        return decodeSingle(this.t.slice(start,this.i),this.ln);
      }
      const start=this.i;let q=null;
      while(this.i<this.t.length){
        const c=this.t[this.i];
        if(q){
          if(q==='"'&&c==='\\'&&this.i+1<this.t.length){this.i+=2;continue;}
          if(c===q)q=null;
          this.i++;continue;
        }
        if(c==='"'||c==="'"){q=c;this.i++;continue;}
        if(c===','||c===']'||c==='}')break;
        this.i++;
      }
      const token=this.t.slice(start,this.i).trim();
      if(token==='')this.bad();
      return scalarPlain(token,this.ln);
    };
    this.seq=(path,depth)=>{
      const d=depth+1;if(d>DEPTH_LIMIT)throw err('depth',MSG.depth);
      this.i++;const arr=[];this.ws();
      if(this.i<this.t.length&&this.t[this.i]===']'){this.i++;return arr;}
      while(true){
        arr.push(this.value(path+'['+arr.length+']',d));
        this.ws();if(this.i>=this.t.length)this.bad();
        if(this.t[this.i]===']'){this.i++;return arr;}
        if(this.t[this.i]!==',')this.bad();
        this.i++;this.ws();
        if(this.i<this.t.length&&this.t[this.i]===']')this.bad();
      }
    };
    this.map=(path,depth)=>{
      const d=depth+1;if(d>DEPTH_LIMIT)throw err('depth',MSG.depth);
      this.i++;const obj=newObj();this.ws();
      if(this.i<this.t.length&&this.t[this.i]==='}'){this.i++;return obj;}
      while(true){
        this.ws();const start=this.i;let q=null;
        while(this.i<this.t.length){
          const c=this.t[this.i];
          if(q){
            if(q==='"'&&c==='\\'){
              if(this.i+1<this.t.length){this.i+=2;continue;}
              throw err('esc',badescMsg(this.ln));
            }
            if(c===q)q=null;
            this.i++;continue;
          }
          if(c==='"'||c==="'"){q=c;this.i++;continue;}
          if(c===':')break;
          if(c===','||c==='}'||c===']')this.bad();
          this.i++;
        }
        if(this.i>=this.t.length||this.t[this.i]!==':')this.bad();
        const keyRaw=this.t.slice(start,this.i).trim();
        if(keyRaw==='')this.bad();
        const key=(keyRaw[0]==='"'||keyRaw[0]==="'")?parseQuoted(keyRaw,this.ln):keyRaw;
        const childPath=keyPath(path,key);
        if(objHas(obj,key))throw err('dup',dupMsg(childPath));
        this.i++;this.ws();
        objSet(obj,key,this.value(childPath,d));
        this.ws();if(this.i>=this.t.length)this.bad();
        if(this.t[this.i]==='}'){this.i++;return obj;}
        if(this.t[this.i]!==',')this.bad();
        this.i++;this.ws();
        if(this.i<this.t.length&&this.t[this.i]==='}')this.bad();
      }
    };
  }
  function parseScalar(text,ln,path,parentDepth){
    const t=text.trim();
    if(t[0]==='"')return decodeDouble(t,ln);
    if(t[0]==="'")return decodeSingle(t,ln);
    if(t[0]==='['||t[0]==='{')return new FlowParser(t,ln,parentDepth).parse(path);
    return scalarPlain(t,ln);
  }
  function isListItem(t){return t==='-'||t.startsWith('- ');}
  function YamlParser(lines){this.lines=lines;this.i=0;
    this.now=()=>this.i<this.lines.length?this.lines[this.i]:null;
    this.parseRoot=()=>{
      if(this.lines.length===1){
        const l=this.lines[0];
        if(!isListItem(l.text)&&findSep(l.text)<0)return parseScalar(l.text,l.ln,'$',0);
      }
      const v=this.parseBlock(this.lines[0].ind,'$',1);
      if(this.i<this.lines.length)throw err('indent',indentMsg(this.lines[this.i].ln));
      return v;
    };
    this.parseBlock=(indent,path,depth)=>{
      if(depth>DEPTH_LIMIT)throw err('depth',MSG.depth);
      const cur=this.now();
      if(!cur)throw err('indent',indentMsg(1));
      return isListItem(cur.text)?this.seq(indent,path,depth):this.map(indent,path,depth);
    };
    this.map=(indent,path,depth)=>{
      const obj=newObj();
      while(this.i<this.lines.length){
        const cur=this.lines[this.i];
        if(cur.ind!==indent||isListItem(cur.text))break;
        const sep=findSep(cur.text);
        if(sep<0)throw err('nocolon',nocolonMsg(cur.ln));
        const keyRaw=cur.text.slice(0,sep).trim(),rest=cur.text.slice(sep+1).trim();
        if(keyRaw==='')throw err('emptykey',emptykeyMsg(cur.ln));
        const key=(keyRaw[0]==='"'||keyRaw[0]==="'")?parseQuoted(keyRaw,cur.ln):keyRaw;
        const kp=keyPath(path,key);
        if(objHas(obj,key))throw err('dup',dupMsg(kp));
        this.i++;
        let val;
        if(rest!==''){
          val=parseScalar(rest,cur.ln,kp,depth);
          const nxt=this.now();
          if(nxt&&nxt.ind>indent)throw err('indent',indentMsg(nxt.ln));
        }else{
          const nxt=this.now();
          if(nxt&&nxt.ind>indent){if(depth+1>DEPTH_LIMIT)throw err('depth',MSG.depth);val=this.parseBlock(nxt.ind,kp,depth+1);}
          else val=null;
        }
        objSet(obj,key,val);
      }
      const nxt=this.now();
      if(nxt&&nxt.ind>indent)throw err('indent',indentMsg(nxt.ln));
      return obj;
    };
    this.seq=(indent,path,depth)=>{
      const arr=[];
      while(this.i<this.lines.length){
        const cur=this.lines[this.i];
        if(cur.ind!==indent||!isListItem(cur.text))break;
        const content=cur.text.slice(1).trim(),itemPath=path+'['+arr.length+']';
        this.i++;
        let val;
        if(content===''){
          const nxt=this.now();
          if(nxt&&nxt.ind>indent){if(depth+1>DEPTH_LIMIT)throw err('depth',MSG.depth);val=this.parseBlock(nxt.ind,itemPath,depth+1);}
          else val=null;
        }else{
          const sep=findSep(content);
          if(sep>=0){
            const keyRaw=content.slice(0,sep).trim(),rest=content.slice(sep+1).trim();
            if(keyRaw==='')throw err('emptykey',emptykeyMsg(cur.ln));
            const key=(keyRaw[0]==='"'||keyRaw[0]==="'")?parseQuoted(keyRaw,cur.ln):keyRaw;
            const kp=keyPath(itemPath,key),obj=newObj();
            let v1;
            if(rest!==''){
              v1=parseScalar(rest,cur.ln,kp,depth);
              const nxt=this.now();
              if(nxt&&nxt.ind>indent+2)throw err('indent',indentMsg(nxt.ln));
              if(nxt&&nxt.ind>indent&&nxt.ind<indent+2)throw err('indent',indentMsg(nxt.ln));
            }else{
              const nxt=this.now();
              if(nxt&&nxt.ind>indent+2){if(depth+1>DEPTH_LIMIT)throw err('depth',MSG.depth);v1=this.parseBlock(nxt.ind,kp,depth+1);}
              else v1=null;
            }
            objSet(obj,key,v1);
            const contIndent=indent+2;
            while(this.i<this.lines.length){
              const nxt=this.lines[this.i];
              if(nxt.ind!==contIndent||isListItem(nxt.text))break;
              const csep=findSep(nxt.text);
              if(csep<0)throw err('nocolon',nocolonMsg(nxt.ln));
              const k2raw=nxt.text.slice(0,csep).trim(),r2=nxt.text.slice(csep+1).trim();
              if(k2raw==='')throw err('emptykey',emptykeyMsg(nxt.ln));
              const k2=(k2raw[0]==='"'||k2raw[0]==="'")?parseQuoted(k2raw,nxt.ln):k2raw;
              const kp2=keyPath(itemPath,k2);
              if(objHas(obj,k2))throw err('dup',dupMsg(kp2));
              this.i++;
              let v2;
              if(r2!==''){
                v2=parseScalar(r2,nxt.ln,kp2,depth);
                const after=this.now();
                if(after&&after.ind>contIndent)throw err('indent',indentMsg(after.ln));
              }else{
                const after=this.now();
                if(after&&after.ind>contIndent){if(depth+1>DEPTH_LIMIT)throw err('depth',MSG.depth);v2=this.parseBlock(after.ind,kp2,depth+1);}
                else v2=null;
              }
              objSet(obj,k2,v2);
            }
            const after=this.now();
            if(after&&after.ind>indent&&after.ind!==contIndent)throw err('indent',indentMsg(after.ln));
            val=obj;
          }else{
            val=parseScalar(content,cur.ln,itemPath,depth);
            const nxt=this.now();
            if(nxt&&nxt.ind>indent)throw err('indent',indentMsg(nxt.ln));
          }
        }
        arr.push(val);
      }
      return arr;
    };
  }
  function fmtNum(v){
    if(v===0||Object.is(v,-0))return '0';
    return String(v);
  }
  function scalarJson(v){
    if(v===null)return 'null';
    if(typeof v==='boolean')return v?'true':'false';
    if(typeof v==='number')return fmtNum(v);
    return quote(v);
  }
  function serialize(v,pretty,level){
    if(Array.isArray(v)){
      if(!v.length)return '[]';
      if(pretty){
        const pad='  '.repeat(level+1);
        return '[\n'+v.map(c=>pad+serialize(c,true,level+1)).join(',\n')+'\n'+'  '.repeat(level)+']';
      }
      return '['+v.map(c=>serialize(c,false,level+1)).join(',')+']';
    }
    if(v!==null&&typeof v==='object'){
      const keys=objKeys(v);
      if(!keys.length)return '{}';
      if(pretty){
        const pad='  '.repeat(level+1);
        return '{\n'+keys.map(k=>pad+quote(k)+': '+serialize(v[k],true,level+1)).join(',\n')+'\n'+'  '.repeat(level)+'}';
      }
      return '{'+keys.map(k=>quote(k)+':'+serialize(v[k],false,level+1)).join(',')+'}';
    }
    return scalarJson(v);
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    let out='pretty',body=text;
    const nl=text.indexOf('\n');
    if(nl>0){
      const cand=text.slice(0,nl).trim();
      if(/^(pretty|compact)$/i.test(cand)){out=cand.toLowerCase();body=text.slice(nl+1);}
    }
    const rawLines=body.split('\n');
    for(let ln=0;ln<rawLines.length;ln++){
      const line=rawLines[ln].endsWith('\r')?rawLines[ln].slice(0,-1):rawLines[ln];
      if(line.trim()==='---')return fail(MSG.multiDoc);
    }
    const lines=[];
    for(let ln=0;ln<rawLines.length;ln++){
      const raw=rawLines[ln].endsWith('\r')?rawLines[ln].slice(0,-1):rawLines[ln];
      const noComment=stripComment(raw);
      if(noComment.trim()==='')continue;
      const indStr=noComment.match(/^[ \t]*/)[0];
      let ind=0;for(const ch of indStr)ind+=ch==='\t'?2:1;
      lines.push({ind:ind,text:noComment.trim(),ln:ln+1});
    }
    if(!lines.length)return fail(MSG.emptyInput);
    const value=new YamlParser(lines).parseRoot();
    const c={objects:0,arrays:0,nodes:0,maxDepth:0,keys:0,leaves:0,numbers:0,booleans:0,nulls:0,arrayElements:0};
    const rows=[];
    function walk(v,path,depth){
      c.nodes++;
      if(c.nodes>NODE_LIMIT)throw err('nodes',MSG.nodes);
      if(Array.isArray(v)){
        c.arrays++;if(depth>c.maxDepth)c.maxDepth=depth;
        c.arrayElements+=v.length;
        if(c.arrayElements>ARRAY_LIMIT)throw err('arrayElements',MSG.arrayElements);
        for(let idx=0;idx<v.length;idx++)walk(v[idx],path+'['+idx+']',depth+1);
      }else if(v!==null&&typeof v==='object'){
        c.objects++;const ks=objKeys(v);c.keys+=ks.length;if(depth>c.maxDepth)c.maxDepth=depth;
        for(const k of ks)walk(v[k],keyPath(path,k),depth+1);
      }else{
        c.leaves++;
        let jt;
        if(v===null){jt='null';c.nulls++;}
        else if(typeof v==='boolean'){jt='boolean';c.booleans++;}
        else if(typeof v==='number'){jt='number';c.numbers++;}
        else jt='string';
        rows.push({rowId:'T'+String(rows.length+1).padStart(5,'0'),path:path,jsonType:jt,value:scalarJson(v)});
      }
    }
    walk(value,'$',1);
    const raw=serialize(value,out==='pretty',0);
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const stats={status:'ok',out:out,lines:raw.split('\n').length,keys:c.keys,objects:c.objects,arrays:c.arrays,nodes:c.nodes,maxDepth:c.maxDepth,leaves:c.leaves,numbers:c.numbers,booleans:c.booleans,nulls:c.nulls,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
    const result=new String(raw);result.__xnY2j={stats:stats,rows:rows};return result;
  }catch(e){
    if(e&&e.__yaml)return fail(e.msg);
    return fail('请输入有效 YAML：'+String(e&&e.message||e));
  }
}
function yamlDump(v,ind,u){
  u=u||'  ';
  const pad=u.repeat(ind);
  if(v===null||typeof v!=='object')return pad+(typeof v==='string'?JSON.stringify(v):String(v));
  if(Array.isArray(v))return v.map(x=>pad+'- '+(x&&typeof x==='object'?('\n'+yamlDump(x,ind+1,u)).trimStart():yamlDump(x,0,u).trim())).join('\n');
  return Object.keys(v).map(k=>{
    const x=v[k];
    if(x&&typeof x==='object')return pad+k+':\n'+yamlDump(x,ind+1,u);
    return pad+k+': '+(x===null?'null':(typeof x==='string'?JSON.stringify(x):String(x)));
  }).join('\n');
}
function jsonTryParse(body){
  try{return {ok:true,val:JSON.parse(body)}}
  catch(e){
    const posM=e.message.match(/position\s+(\d+)/);
    let loc='';
    if(posM){
      const n=+posM[1],before=body.slice(0,n);
      const ln=before.split('\n').length;
      const col=n-before.lastIndexOf('\n');
      loc='第 '+ln+' 行第 '+col+' 列，';
    }
    const reason=e.message.replace(/\s*\(line \d+ column \d+\)/,'').replace(/\s+in JSON at position \d+/,'');
    return {ok:false,err:'请输入有效 JSON：'+loc+reason};
  }
}
function json2yaml(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=800000;
  const EMPTY='请输入 JSON（对象/数组，如 {"a":1}）';
  const SYNTAX='JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个',output:'输出过大：最多支持 800000 个输出字符'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function throwFail(msg){const e={__failMsg:msg};throw e;}
  const SAFE_KEY=/^[A-Za-z_][A-Za-z0-9_.-]*$/,IDENT=/^[A-Za-z_$][A-Za-z0-9_$]*$/,RESERVED={true:1,false:1,null:1,yes:1,no:1,on:1,off:1};
  function quote(str){
    const short={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};
    let out='"';
    for(let z=0;z<str.length;z++){
      const ch=str[z],code=str.charCodeAt(z);
      if(Object.prototype.hasOwnProperty.call(short,ch)){out+=short[ch];continue;}
      if(code<0x20){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      if(code>=0xD800&&code<=0xDBFF){
        const next=z+1<str.length?str.charCodeAt(z+1):0;
        if(next>=0xDC00&&next<=0xDFFF){out+=ch+str[z+1];z++;continue;}
        out+='\\u'+code.toString(16).padStart(4,'0');continue;
      }
      if(code>=0xDC00&&code<=0xDFFF){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      out+=ch;
    }
    return out+'"';
  }
  function keyPath(base,k){return base+(IDENT.test(k)?'.'+k:'['+quote(k)+']');}
  function keyText(k){return SAFE_KEY.test(k)&&!Object.prototype.hasOwnProperty.call(RESERVED,k.toLowerCase())?k:quote(k);}
  function cmpKey(a,b){return a<b?-1:(a>b?1:0);}
  function orderedPairs(v,doSort){
    if(!doSort)return v.pairs;
    return v.pairs.slice().sort((a,b)=>cmpKey(a[0],b[0]));
  }
  function scalarYaml(v){
    if(v.kind==='null')return 'null';
    if(v.kind==='boolean')return v.value?'true':'false';
    if(v.kind==='number')return v.raw;
    return quote(v.value);
  }
  function emitObj(v,level,doSort){
    const pad='  '.repeat(level),lines=[];
    for(const pair of orderedPairs(v,doSort)){
      const k=pair[0],child=pair[1],kt=keyText(k);
      if(child.kind==='object'){
        if(!child.pairs.length)lines.push(pad+kt+': {}');
        else lines.push(pad+kt+':\n'+emitObj(child,level+1,doSort));
      }else if(child.kind==='array'){
        if(!child.items.length)lines.push(pad+kt+': []');
        else lines.push(pad+kt+':\n'+emitArray(child,level+1,doSort));
      }else lines.push(pad+kt+': '+scalarYaml(child));
    }
    return lines.join('\n');
  }
  function emitArray(arr,level,doSort){
    const pad='  '.repeat(level),lines=[];
    for(const child of arr.items){
      if(child.kind==='object'){
        if(!child.pairs.length)lines.push(pad+'- {}');
        else{
          const inner=emitObj(child,level+1,doSort).split('\n');
          lines.push(pad+'- '+inner[0].slice((level+1)*2));
          for(let z=1;z<inner.length;z++)lines.push(inner[z]);
        }
      }else if(child.kind==='array'){
        if(!child.items.length)lines.push(pad+'- []');
        else{
          const inner=emitArray(child,level+1,doSort).split('\n');
          lines.push(pad+'- '+inner[0].slice((level+1)*2));
          for(let z=1;z<inner.length;z++)lines.push(inner[z]);
        }
      }else lines.push(pad+'- '+scalarYaml(child));
    }
    return lines.join('\n');
  }
  function emitRoot(v,doSort){
    if(v.kind==='object')return v.pairs.length?emitObj(v,0,doSort):'{}';
    if(v.kind==='array')return v.items.length?emitArray(v,0,doSort):'[]';
    return scalarYaml(v);
  }
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)throwFail(MSG.depth);}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>throwFail(SYNTAX);
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++;};
    function parseString(){
      i++;let out='';
      while(i<n){
        const ch=t[i],code=t.charCodeAt(i);
        if(ch==='"'){i++;return out;}
        if(code<0x20)syntax();
        if(ch!=='\\'){out+=ch;i++;continue;}
        i++;
        if(i>=n)syntax();
        const e=t[i];i++;
        if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
        if(e!=='u')syntax();
        if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(t.slice(i,i+4)))syntax();
        out+=String.fromCharCode(parseInt(t.slice(i,i+4),16));
        i+=4;
      }
      syntax();
    }
    function parseValue(){
      ws();if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){i++;const pairs=[];ws();if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){ws();if(i>=n||t[i]!=='"')syntax();const key=parseString();ws();if(t[i]!==':')syntax();i++;const val=parseValue();pairs.push([key,val]);ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}if(t[i]!==',')syntax();i++;ws();if(t[i]==='}')syntax();}}
      if(ch==='['){i++;const items=[];ws();if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){items.push(parseValue());ws();if(t[i]===']'){i++;return {kind:'array',items:items};}if(t[i]!==',')syntax();i++;ws();if(t[i]===']')syntax();}}
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw:raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT)throwFail(MSG.nodes);
    if(depth>DEPTH_LIMIT)throwFail(MSG.depth);
    if(v.kind==='object'){
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0]))throwFail(DUP);
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT)throwFail(MSG.arrayElements);
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    let order='keep',body=text;
    const nl=text.indexOf('\n');
    if(nl>0){
      const cand=text.slice(0,nl).replace(/^[ \t\r]+|[ \t\r]+$/g,'');
      if(/^(keep|sort)$/i.test(cand)){order=cand.toLowerCase();body=text.slice(nl+1);}
    }
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    lexicalDepth(body);
    const root=makeParser(body);
    const counter={nodes:0,arrayElements:0};
    scan(root,1,counter);
    const doSort=order==='sort';
    const raw=emitRoot(root,doSort);
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const c={objects:0,arrays:0,nodes:0,maxDepth:0,keys:0,leaves:0,numbers:0,booleans:0,nulls:0,arrayElements:0};
    const rows=[];
    function walk(v,path,depth){
      c.nodes++;
      if(c.nodes>NODE_LIMIT)throwFail(MSG.nodes);
      if(v.kind==='object'){
        c.objects++;c.keys+=v.pairs.length;if(depth>c.maxDepth)c.maxDepth=depth;
        for(const pair of orderedPairs(v,doSort))walk(pair[1],keyPath(path,pair[0]),depth+1);
      }else if(v.kind==='array'){
        c.arrays++;if(depth>c.maxDepth)c.maxDepth=depth;
        c.arrayElements+=v.items.length;if(c.arrayElements>ARRAY_LIMIT)throwFail(MSG.arrayElements);
        for(let idx=0;idx<v.items.length;idx++)walk(v.items[idx],path+'['+idx+']',depth+1);
      }else{
        c.leaves++;
        let jt;
        if(v.kind==='null'){jt='null';c.nulls++;}
        else if(v.kind==='boolean'){jt='boolean';c.booleans++;}
        else if(v.kind==='number'){jt='number';c.numbers++;}
        else jt='string';
        rows.push({rowId:'Y'+String(rows.length+1).padStart(5,'0'),path:path,jsonType:jt,yamlScalar:scalarYaml(v)});
      }
    }
    walk(root,'$',1);
    const stats={status:'ok',order:order,lines:raw.split('\n').length,keys:c.keys,objects:c.objects,arrays:c.arrays,nodes:c.nodes,maxDepth:c.maxDepth,leaves:c.leaves,numbers:c.numbers,booleans:c.booleans,nulls:c.nulls,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
    const result=new String(raw);result.__xnJ2y={stats:stats,rows:rows};return result;
  }catch(e){
    if(e&&e.__failMsg)return fail(e.__failMsg);
    return fail(SYNTAX);
  }
}
function yamlFmt(s){
  const INPUT_LIMIT=1000000,LINE_LIMIT=100000,LINES_LIMIT=25000,OUTPUT_LIMIT=800000;
  const DEPTH_LIMIT=64,NODE_LIMIT=40000,ARRAY_LIMIT=20000;
  const EMPTY='粘贴 YAML（映射/列表/标量，支持 # 注释）';
  const SYNTAX='YAML 解析失败：YAML 语法不正确，请检查缩进、冒号和引号';
  const MULTIDOC='请输入单文档 YAML：检测到 --- 多文档分隔，请使用「YAML 多文档转 JSON」';
  const DUP='YAML 键重复：同一映射不能出现重复键';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',lineLength:'单行过长：最多支持 100000 个字符',lines:'行数过多：最多支持 25000 行',output:'输出过大：最多支持 800000 个输出字符',depth:'YAML 嵌套过深：最多支持 64 层，根节点计 1 层',nodes:'YAML 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function trimA(t){return t.replace(/^[ \t\r]+|[ \t\r]+$/g,'');}
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY);
    const rawLines=text.split('\n');
    if(rawLines.length>LINES_LIMIT)return fail(MSG.lines);
    for(let li=0;li<rawLines.length;li++){
      let ln=rawLines[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
      if(ln.length>LINE_LIMIT)return fail(MSG.lineLength);
    }
    let token='2',body=text;
    const nl=text.indexOf('\n');
    if(nl>=1){
      const first=trimA(text.slice(0,nl));
      if(first==='2'||first==='4'){token=first;body=text.slice(nl+1);}
    }else if(trimA(text)==='2'||trimA(text)==='4'){
      return fail(EMPTY);
    }
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    if(body.split(/\r?\n/).some(l=>/^---\s*$/.test(l.trim())))return fail(MULTIDOC);
    const check=yaml2json(body);
    if(check&&check.__xnError){
      const m=String(check);
      if(m.indexOf('输出过大')===0){}
      else if(m.indexOf('请输入单文档 YAML')===0)return fail(MULTIDOC);
      else if(m.indexOf('YAML 键重复')===0)return fail(DUP);
      else if(m.indexOf('YAML 嵌套过深')===0){}
      else if(m.indexOf('YAML 节点过多')===0){}
      else if(m.indexOf('数组元素过多')===0){}
      else if(m.indexOf('输入过大')===0)return fail(MSG.input);
      else if(m.indexOf('粘贴 YAML')===0)return fail(EMPTY);
      else return fail(SYNTAX);
    }
    const val=yamlParse(body);
    if(val===null)return fail(EMPTY);
    const unit=token==='4'?'    ':'  ';
    const counts={objects:0,arrays:0,numbers:0,booleans:0,strings:0,nulls:0};
    let nodes=0,arrayElements=0,maxDepth=0;
    function walk(v,d){
      if(d>maxDepth)maxDepth=d;
      nodes++;
      if(v!==null&&typeof v==='object'){
        if(Array.isArray(v)){
          counts.arrays++;arrayElements+=v.length;
          for(const x of v)walk(x,d+1);
        }else{
          counts.objects++;
          for(const k of Object.keys(v))walk(v[k],d+1);
        }
      }else if(typeof v==='number')counts.numbers++;
      else if(typeof v==='boolean')counts.booleans++;
      else if(typeof v==='string')counts.strings++;
      else counts.nulls++;
    }
    walk(val,1);
    if(maxDepth>DEPTH_LIMIT)return fail(MSG.depth);
    if(nodes>NODE_LIMIT)return fail(MSG.nodes);
    if(arrayElements>ARRAY_LIMIT)return fail(MSG.arrayElements);
    const raw=yamlDump(val,0,unit);
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const outLines=raw.split('\n');
    const rows=[];
    for(let i=0;i<outLines.length;i++){
      const line=outLines[i],trimmed=line.replace(/^ +/,''),ind=line.length-trimmed.length;
      let type='scalar';
      if(/^- /.test(trimmed)||trimmed==='-')type='sequence';
      else if(/^[^:]+:(\s|$)/.test(trimmed))type='mapping';
      rows.push({rowId:'Y'+String(i+1).padStart(5,'0'),key:String(ind),type:type,value:trimmed,line:i+1});
    }
    const stats={status:'ok',indent:Number(token),lines:outLines.length,items:rows.length,objects:counts.objects,arrays:counts.arrays,strings:counts.strings,numbers:counts.numbers,booleans:counts.booleans,nulls:counts.nulls,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,output:OUTPUT_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT}};
    const out=new String(raw);out.__xnYFmt={stats:stats,rows:rows};return out;
  }catch(e){
    return fail(SYNTAX);
  }
}
function jsonFlat(s){
  const INPUT_LIMIT=1000000,LINE_LIMIT=100000,LINES_LIMIT=25000,OUTPUT_LIMIT=800000;
  const NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000;
  const EMPTY='请输入 JSON（对象/数组，如 {"a":1}）';
  const NON_ROOT='请输入 JSON 对象或数组（不支持标量根）';
  const EMPTY_JSON='请输入至少一个键或元素的 JSON';
  const SYNTAX='JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const FLAT_DUP='键名冲突：扁平化后出现重复键，请更换分隔符或调整键名';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',lineLength:'单行过长：最多支持 100000 个字符',lines:'行数过多：最多支持 25000 行',output:'输出过大：最多支持 800000 个输出字符',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function throwFail(msg){throw {__failMsg:msg};}
  function trimA(t){return t.replace(/^[ \t\r]+|[ \t\r]+$/g,'');}
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)throwFail(MSG.depth);}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>throwFail(SYNTAX);
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++;};
    function parseString(){
      i++;let out='';
      while(i<n){
        const ch=t[i],code=t.charCodeAt(i);
        if(ch==='"'){i++;return out;}
        if(code<0x20)syntax();
        if(ch!=='\\'){out+=ch;i++;continue;}
        i++;
        if(i>=n)syntax();
        const e=t[i];i++;
        if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
        if(e!=='u')syntax();
        if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(t.slice(i,i+4)))syntax();
        out+=String.fromCharCode(parseInt(t.slice(i,i+4),16));
        i+=4;
      }
      syntax();
    }
    function parseValue(){
      ws();if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){i++;const pairs=[];ws();if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){ws();if(i>=n||t[i]!=='"')syntax();const key=parseString();ws();if(t[i]!==':')syntax();i++;const val=parseValue();pairs.push([key,val]);ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}if(t[i]!==',')syntax();i++;ws();if(t[i]==='}')syntax();}}
      if(ch==='['){i++;const items=[];ws();if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){items.push(parseValue());ws();if(t[i]===']'){i++;return {kind:'array',items:items};}if(t[i]!==',')syntax();i++;ws();if(t[i]===']')syntax();}}
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw:raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT)throwFail(MSG.nodes);
    if(depth>DEPTH_LIMIT)throwFail(MSG.depth);
    if(v.kind==='object'){
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0]))throwFail(DUP);
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT)throwFail(MSG.arrayElements);
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  function tokenText(node){
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='number')return node.raw;
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='null')return 'null';
    return '';
  }
  function countNode(node,counts){
    if(node.kind==='object'){counts.objects++;for(const p of node.pairs)countNode(p[1],counts);}
    else if(node.kind==='array'){counts.arrays++;for(const x of node.items)countNode(x,counts);}
    else if(node.kind==='number')counts.numbers++;
    else if(node.kind==='boolean')counts.booleans++;
    else if(node.kind==='string')counts.strings++;
    else counts.nulls++;
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY);
    const rawLines=text.split('\n');
    if(rawLines.length>LINES_LIMIT)return fail(MSG.lines);
    for(let li=0;li<rawLines.length;li++){
      let ln=rawLines[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
      if(ln.length>LINE_LIMIT)return fail(MSG.lineLength);
    }
    let token='dot',body=text;
    const nl=text.indexOf('\n');
    if(nl>=1){
      const first=trimA(text.slice(0,nl)).toLowerCase();
      if(first==='dot'||first==='underscore'||first==='slash'){token=first;body=text.slice(nl+1);}
    }else if(trimA(text).toLowerCase()==='dot'||trimA(text).toLowerCase()==='underscore'||trimA(text).toLowerCase()==='slash'){
      return fail(EMPTY);
    }
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    lexicalDepth(body);
    const root=makeParser(body);
    const counter={nodes:0,arrayElements:0};
    scan(root,1,counter);
    if(root.kind!=='object'&&root.kind!=='array')return fail(NON_ROOT);
    if(root.kind==='object'?root.pairs.length===0:root.items.length===0)return fail(EMPTY_JSON);
    const sep=token==='dot'?'.':(token==='underscore'?'_':'/');
    const counts={numbers:0,booleans:0,strings:0,nulls:0,objects:0,arrays:0};
    countNode(root,counts);
    const leaves=[],seen=new Set();
    function addLeaf(path,type,node){if(seen.has(path))throwFail(FLAT_DUP);seen.add(path);leaves.push({path:path,type:type,token:type==='object'?'{}':(type==='array'?'[]':tokenText(node))});}
    function walk(node,path){
      if(node.kind==='object'){
        if(node.pairs.length===0){addLeaf(path,'object',node);return;}
        for(const pair of node.pairs){const np=path===''?pair[0]:path+sep+pair[0];walk(pair[1],np);}
      }else if(node.kind==='array'){
        if(node.items.length===0){addLeaf(path,'array',node);return;}
        for(let i=0;i<node.items.length;i++){const idx=String(i),np=path===''?idx:path+sep+idx;walk(node.items[i],np);}
      }else addLeaf(path,node.kind,node);
    }
    walk(root,'');
    const rows=[],outLines=['{'];
    for(let i=0;i<leaves.length;i++){
      const lf=leaves[i];
      rows.push({rowId:'F'+String(i+1).padStart(5,'0'),key:lf.path,type:lf.type,value:lf.token,line:i+2});
      outLines.push('  '+JSON.stringify(lf.path)+': '+lf.token+(i<leaves.length-1?',':''));
    }
    outLines.push('}');
    const raw=outLines.join('\n');
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const stats={status:'ok',sep:token,lines:raw.split('\n').length,items:leaves.length,numbers:counts.numbers,booleans:counts.booleans,strings:counts.strings,nulls:counts.nulls,objects:counts.objects,arrays:counts.arrays,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,output:OUTPUT_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT}};
    const out=new String(raw);out.__xnYFlat={stats:stats,rows:rows};return out;
  }catch(e){
    if(e&&e.__failMsg)return fail(e.__failMsg);
    return fail(SYNTAX);
  }
}
function jsonUnflat(s){
  const INPUT_LIMIT=1000000,LINE_LIMIT=100000,LINES_LIMIT=25000,OUTPUT_LIMIT=800000;
  const NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000;
  const PATH_DEPTH_LIMIT=64,PATH_SEGMENTS_LIMIT=40000,ARRAY_INDEX_LIMIT=9999,ARRAY_SLOT_LIMIT=20000;
  const EMPTY='请输入 JSON（对象/数组，如 {"a":1}）';
  const NON_OBJECT='请输入 JSON 对象（不支持数组或标量根）';
  const EMPTY_JSON='请输入至少一个扁平键的 JSON 对象';
  const SYNTAX='JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const PATH_DEPTH='路径过深：单个键最多支持 64 段';
  const PATH_SEGMENTS='路径段过多：合计最多支持 40000 段';
  const ARRAY_INDEX='数组下标过大：最多支持 9999';
  const ARRAY_SLOTS='数组空位过多：合计数组长度最多支持 20000';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',lineLength:'单行过长：最多支持 100000 个字符',lines:'行数过多：最多支持 25000 行',output:'输出过大：最多支持 800000 个输出字符',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function throwFail(msg){throw {__failMsg:msg};}
  function trimA(t){return t.replace(/^[ \t\r]+|[ \t\r]+$/g,'');}
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)throwFail(MSG.depth);}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>throwFail(SYNTAX);
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++;};
    function parseString(){
      i++;let out='';
      while(i<n){
        const ch=t[i],code=t.charCodeAt(i);
        if(ch==='"'){i++;return out;}
        if(code<0x20)syntax();
        if(ch!=='\\'){out+=ch;i++;continue;}
        i++;
        if(i>=n)syntax();
        const e=t[i];i++;
        if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
        if(e!=='u')syntax();
        if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(t.slice(i,i+4)))syntax();
        out+=String.fromCharCode(parseInt(t.slice(i,i+4),16));
        i+=4;
      }
      syntax();
    }
    function parseValue(){
      ws();if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){i++;const pairs=[];ws();if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){ws();if(i>=n||t[i]!=='"')syntax();const key=parseString();ws();if(t[i]!==':')syntax();i++;const val=parseValue();pairs.push([key,val]);ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}if(t[i]!==',')syntax();i++;ws();if(t[i]==='}')syntax();}}
      if(ch==='['){i++;const items=[];ws();if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){items.push(parseValue());ws();if(t[i]===']'){i++;return {kind:'array',items:items};}if(t[i]!==',')syntax();i++;ws();if(t[i]===']')syntax();}}
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw:raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT)throwFail(MSG.nodes);
    if(depth>DEPTH_LIMIT)throwFail(MSG.depth);
    if(v.kind==='object'){
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0]))throwFail(DUP);
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT)throwFail(MSG.arrayElements);
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  function compactNode(node){
    if(node.kind==='object')return '{'+node.pairs.map(p=>JSON.stringify(p[0])+':'+compactNode(p[1])).join(',')+'}';
    if(node.kind==='array')return '['+node.items.map(compactNode).join(',')+']';
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='number')return node.raw;
    if(node.kind==='boolean')return node.value?'true':'false';
    return 'null';
  }
  function toTree(node){
    if(node.kind==='object'){const m=new Map();for(const p of node.pairs)m.set(p[0],toTree(p[1]));return {t:'obj',m:m};}
    if(node.kind==='array')return {t:'arr',a:node.items.map(toTree)};
    if(node.kind==='number')return {t:'num',raw:node.raw};
    if(node.kind==='string')return {t:'str',v:node.value};
    if(node.kind==='boolean')return {t:'bool',v:node.value};
    return {t:'null'};
  }
  function nullNode(){return {t:'null'};}
  function pad(ind){return '  '.repeat(ind);}
  function pretty(node,ind){
    if(node.t==='obj'){
      if(node.m.size===0)return '{}';
      const parts=[];for(const [k,v] of node.m)parts.push(pad(ind+1)+JSON.stringify(k)+': '+pretty(v,ind+1));
      return '{\n'+parts.join(',\n')+'\n'+pad(ind)+'}';
    }
    if(node.t==='arr'){
      if(node.a.length===0)return '[]';
      const parts=[];for(let i=0;i<node.a.length;i++)parts.push(pad(ind+1)+pretty(node.a[i],ind+1));
      return '[\n'+parts.join(',\n')+'\n'+pad(ind)+']';
    }
    if(node.t==='num')return node.raw;
    if(node.t==='str')return JSON.stringify(node.v);
    if(node.t==='bool')return node.v?'true':'false';
    return 'null';
  }
  function countTree(node,counts){
    if(node.t==='obj'){counts.objects++;for(const v of node.m.values())countTree(v,counts);}
    else if(node.t==='arr'){counts.arrays++;for(const v of node.a)countTree(v,counts);}
    else if(node.t==='num')counts.numbers++;
    else if(node.t==='bool')counts.booleans++;
    else if(node.t==='str')counts.strings++;
    else counts.nulls++;
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY);
    const rawLines=text.split('\n');
    if(rawLines.length>LINES_LIMIT)return fail(MSG.lines);
    for(let li=0;li<rawLines.length;li++){
      let ln=rawLines[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
      if(ln.length>LINE_LIMIT)return fail(MSG.lineLength);
    }
    let token='dot',body=text;
    const nl=text.indexOf('\n');
    if(nl>=1){
      const first=trimA(text.slice(0,nl)).toLowerCase();
      if(first==='dot'||first==='underscore'||first==='slash'){token=first;body=text.slice(nl+1);}
    }else if(trimA(text).toLowerCase()==='dot'||trimA(text).toLowerCase()==='underscore'||trimA(text).toLowerCase()==='slash'){
      return fail(EMPTY);
    }
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    lexicalDepth(body);
    const root=makeParser(body);
    const counter={nodes:0,arrayElements:0};
    scan(root,1,counter);
    if(root.kind!=='object')return fail(NON_OBJECT);
    if(root.pairs.length===0)return fail(EMPTY_JSON);
    const sep=token==='dot'?'.':(token==='underscore'?'_':'/');
    const isIdx=k=>/^(0|[1-9][0-9]*)$/.test(k);
    const out={t:'obj',m:new Map()};
    const rows=[];let totalSegments=0,usedSlots=0;
    function ensureLen(lst,idx){
      if(idx>ARRAY_INDEX_LIMIT)throwFail(ARRAY_INDEX);
      if(idx>=lst.length){usedSlots+=idx+1-lst.length;if(usedSlots>ARRAY_SLOT_LIMIT)throwFail(ARRAY_SLOTS);while(lst.length<=idx)lst.push(nullNode());}
    }
    for(let ei=0;ei<root.pairs.length;ei++){
      const fk=root.pairs[ei][0],v=root.pairs[ei][1];
      rows.push({rowId:'U'+String(ei+1).padStart(5,'0'),key:fk,type:v.kind,value:compactNode(v),line:ei+1});
      const parts=fk.split(sep);
      if(parts.length>PATH_DEPTH_LIMIT)throwFail(PATH_DEPTH);
      totalSegments+=parts.length;if(totalSegments>PATH_SEGMENTS_LIMIT)throwFail(PATH_SEGMENTS);
      let cur=out;
      for(let pi=0;pi<parts.length;pi++){
        const part=parts[pi],last=pi===parts.length-1;
        const nextIdx=(!last)&&isIdx(parts[pi+1]);
        if(last){
          if(cur.t==='obj')cur.m.set(part,toTree(v));
          else{const idx=+part;ensureLen(cur.a,idx);cur.a[idx]=toTree(v);}
          break;
        }
        const desired=nextIdx?'arr':'obj';
        let existing=null;
        if(cur.t==='obj')existing=cur.m.has(part)?cur.m.get(part):null;
        else{const idx=+part;existing=idx<cur.a.length?cur.a[idx]:null;}
        if(!existing||existing.t!==desired){
          const box=desired==='arr'?{t:'arr',a:[]}:{t:'obj',m:new Map()};
          if(cur.t==='obj')cur.m.set(part,box);else{const idx=+part;ensureLen(cur.a,idx);cur.a[idx]=box;}
          existing=box;
        }
        cur=existing;
      }
    }
    const counts={objects:0,arrays:0,numbers:0,booleans:0,strings:0,nulls:0};
    countTree(out,counts);
    const raw=pretty(out,0);
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const stats={status:'ok',sep:token,lines:raw.split('\n').length,items:rows.length,numbers:counts.numbers,booleans:counts.booleans,strings:counts.strings,nulls:counts.nulls,objects:counts.objects,arrays:counts.arrays,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,output:OUTPUT_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT,pathDepth:PATH_DEPTH_LIMIT,pathSegments:PATH_SEGMENTS_LIMIT,arrayIndex:ARRAY_INDEX_LIMIT,arraySlots:ARRAY_SLOT_LIMIT}};
    const outStr=new String(raw);outStr.__xnYUnflat={stats:stats,rows:rows};return outStr;
  }catch(e){
    if(e&&e.__failMsg)return fail(e.__failMsg);
    return fail(SYNTAX);
  }
}
function jsonMerge(s){
  const LIMITS={input:1000000,depth:64,output:100000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'base';return out};
  const ok=(raw,stats,rows)=>{const out=new String(raw);out.__xnYMerge={stats,rows};return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(!src.trim())return fail('请输入两份 JSON（用单独一行 --- 分隔）');
  const p=src.split(/\r?\n---\r?\n/);
  if(p.length<2)return fail('请输入两份 JSON：未找到单独一行 --- 分隔');
  const leftRaw=p[0],rightRaw=p.slice(1).join('\n---\n');
  if(!leftRaw.trim()&&!rightRaw.trim())return fail('请输入两份 JSON（用单独一行 --- 分隔）');
  if(!leftRaw.trim())return fail('请输入左侧 JSON（基础）','base');
  if(!rightRaw.trim())return fail('请输入右侧 JSON（覆盖）','overlay');
  const l=jsonTryParse(leftRaw);
  if(!l.ok)return fail('JSON 解析失败（左侧）：JSON 语法不正确，请检查括号、引号和逗号','base');
  const r=jsonTryParse(rightRaw);
  if(!r.ok)return fail('JSON 解析失败（右侧）：JSON 语法不正确，请检查括号、引号和逗号','overlay');
  const a=l.val,b=r.val;
  const tname=v=>v===null?'null':Array.isArray(v)?'array':typeof v;
  const hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const maxDepth=(v,d)=>{if(Array.isArray(v)){if(!v.length)return d;let m=d;for(const x of v){const z=maxDepth(x,d+1);if(z>m)m=z}return m}if(v&&typeof v==='object'){const ks=Object.keys(v);if(!ks.length)return d;let m=d;for(const k of ks){const z=maxDepth(v[k],d+1);if(z>m)m=z}return m}return d};
  if(maxDepth(a,1)>LIMITS.depth||maxDepth(b,1)>LIMITS.depth)return fail('JSON 嵌套过深：最多支持 64 层');
  const counts={deep:0,concat:0,replace:0,add:0,keep:0};let ops=0,overflow=false;const rows=[];
  const record=(path,action,bt,ot,rt)=>{counts[action]++;ops++;if(rows.length<50)rows.push({rowId:'M'+String(rows.length+1).padStart(5,'0'),path,action,baseType:bt,overlayType:ot,resultType:rt});else overflow=true};
  const merge=(x,y,path,bex,yex)=>{
    if(!yex){record(path,'keep',tname(x),'missing',tname(x));return x}
    if(!bex){record(path,'add','missing',tname(y),tname(y));return y}
    if(Array.isArray(x)&&Array.isArray(y)){record(path,'concat','array','array','array');return x.concat(y)}
    if(x&&y&&typeof x==='object'&&typeof y==='object'&&!Array.isArray(x)&&!Array.isArray(y)){
      record(path,'deep','object','object','object');
      const o={};
      const xk=Object.keys(x),yk=Object.keys(y);
      for(const k of xk){
        const child=merge(x[k],hasOwn(y,k)?y[k]:undefined,path?path+'.'+k:k,true,hasOwn(y,k));
        Object.defineProperty(o,k,{value:child,enumerable:true,writable:true,configurable:true});
      }
      for(const k of yk){
        if(!hasOwn(x,k)){
          const child=merge(undefined,y[k],path?path+'.'+k:k,false,true);
          Object.defineProperty(o,k,{value:child,enumerable:true,writable:true,configurable:true});
        }
      }
      return o;
    }
    record(path,'replace',tname(x),tname(y),tname(y));return y;
  };
  const res=merge(a,b,'$',true,true);
  if(overflow)rows.push({rowId:'M'+String(rows.length+1).padStart(5,'0'),path:'…',action:'overflow',baseType:'—',overlayType:'—',resultType:'—'});
  const raw=JSON.stringify(res,null,2);
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const st={status:'ok',baseType:tname(a),overlayType:tname(b),resultType:tname(res),ops,deep:counts.deep,concat:counts.concat,replace:counts.replace,add:counts.add,keep:counts.keep,items:rows.length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,depth:LIMITS.depth,output:LIMITS.output}};
  return ok(raw,st,rows);
}
function jsonDiff(s){
  const LIMITS={input:1000000,depth:64,output:100000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'old';return out};
  const ok=(raw,stats,rows)=>{const out=new String(raw);out.__xnYDiff={stats,rows};return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(!src.trim())return fail('请输入两份 JSON（用单独一行 --- 分隔）');
  const p=src.split(/\r?\n---\r?\n/);
  if(p.length<2)return fail('请输入两份 JSON：未找到单独一行 --- 分隔（前者旧、后者新）');
  const leftRaw=p[0],rightRaw=p.slice(1).join('\n---\n');
  if(!leftRaw.trim()&&!rightRaw.trim())return fail('请输入两份 JSON（用单独一行 --- 分隔）');
  if(!leftRaw.trim())return fail('请输入左侧 JSON（旧）','old');
  if(!rightRaw.trim())return fail('请输入右侧 JSON（新）','new');
  const l=jsonTryParse(leftRaw);
  if(!l.ok)return fail('JSON 解析失败（旧/左侧）：JSON 语法不正确，请检查括号、引号和逗号','old');
  const r=jsonTryParse(rightRaw);
  if(!r.ok)return fail('JSON 解析失败（新/右侧）：JSON 语法不正确，请检查括号、引号和逗号','new');
  const a=l.val,b=r.val;
  const maxDepth=(v,d)=>{if(Array.isArray(v)){if(!v.length)return d;let m=d;for(const x of v){const z=maxDepth(x,d+1);if(z>m)m=z}return m}if(v&&typeof v==='object'){const ks=Object.keys(v);if(!ks.length)return d;let m=d;for(const k of ks){const z=maxDepth(v[k],d+1);if(z>m)m=z}return m}return d};
  if(maxDepth(a,1)>LIMITS.depth||maxDepth(b,1)>LIMITS.depth)return fail('JSON 嵌套过深：最多支持 64 层');
  const flat=(v,pre,out)=>{
    if(v&&typeof v==='object'&&!Array.isArray(v)){
      const ks=Object.keys(v);
      if(!ks.length)out[pre||'(root)']='{}';
      for(const k of ks)flat(v[k],pre?pre+'.'+k:k,out);
    }else out[pre||'(root)']=Array.isArray(v)?JSON.stringify(v):v;
    return out;
  };
  const A=flat(a,'',Object.create(null)),B=flat(b,'',Object.create(null));
  const keys=Array.from(new Set([...Object.keys(A),...Object.keys(B)])).sort();
  const add=[],del=[],chg=[];
  for(const k of keys){
    const ha=Object.prototype.hasOwnProperty.call(A,k),hb=Object.prototype.hasOwnProperty.call(B,k);
    if(!ha)add.push([k,B[k]]);
    else if(!hb)del.push([k,A[k]]);
    else if(JSON.stringify(A[k])!==JSON.stringify(B[k]))chg.push([k,A[k],B[k]]);
  }
  const jval=v=>JSON.stringify(v);
  const addLines=[],delLines=[],chgLines=[],entries=[];
  for(const [k,v] of add){const nv=jval(v),text=k+' = '+nv;addLines.push(text);entries.push({kind:'add',path:k,oldValue:'—',newValue:nv,text})}
  for(const [k,v] of del){const ov=jval(v),text=k+' (旧 '+ov+')';delLines.push(text);entries.push({kind:'del',path:k,oldValue:ov,newValue:'—',text})}
  for(const [k,ov,nv] of chg){const os=jval(ov),ns=jval(nv),text=k+': '+os+' → '+ns;chgLines.push(text);entries.push({kind:'chg',path:k,oldValue:os,newValue:ns,text})}
  const rows=[];
  for(const e of entries.slice(0,50))rows.push({rowId:'F'+String(rows.length+1).padStart(5,'0'),kind:e.kind,path:e.path,oldValue:e.oldValue,newValue:e.newValue,text:e.text});
  if(entries.length>50)rows.push({rowId:'F'+String(rows.length+1).padStart(5,'0'),kind:'overflow',path:'…',oldValue:'—',newValue:'—',text:'其余 '+(entries.length-50)+' 项省略'});
  const section=(title,lines)=>lines.length?'\n--- '+title+' ('+lines.length+') ---\n'+lines.slice(0,20).join('\n')+(lines.length>20?'\n… 其余 '+(lines.length-20)+' 项省略':''):'';
  const raw='新增 '+addLines.length+'｜删除 '+delLines.length+'｜变更 '+chgLines.length+section('新增',addLines)+section('删除',delLines)+section('变更',chgLines);
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const st={status:'ok',adds:addLines.length,dels:delLines.length,chgs:chgLines.length,total:entries.length,items:rows.length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,depth:LIMITS.depth,output:LIMITS.output}};
  return ok(raw,st,rows);
}
function json2ini(s){
  const LIMITS={input:1000000,depth:64,output:100000};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,stats,rows)=>{const out=new String(raw);out.__xnYToIni={stats,rows};return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(!src.trim())return fail('粘贴 JSON，转成 INI');
  const r=jsonTryParse(src);
  if(!r.ok)return fail('JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号');
  const o=r.val;
  if(o===null||typeof o!=='object'||Array.isArray(o))return fail('请输入 JSON 对象（不支持数组或标量根）');
  const keys=Object.keys(o);
  if(!keys.length)return fail('请输入至少一个键的 JSON 对象');
  const maxDepth=(v,d)=>{if(Array.isArray(v)){if(!v.length)return d;let m=d;for(const x of v){const z=maxDepth(x,d+1);if(z>m)m=z}return m}if(v&&typeof v==='object'){const ks=Object.keys(v);if(!ks.length)return d;let m=d;for(const k of ks){const z=maxDepth(v[k],d+1);if(z>m)m=z}return m}return d};
  if(maxDepth(o,1)>LIMITS.depth)return fail('JSON 嵌套过深：最多支持 64 层');
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const val=v=>v===null?'':(typeof v==='object'?JSON.stringify(v):String(v));
  const rawDisp=v=>v===null?'null':(typeof v==='object'?JSON.stringify(v):String(v));
  const rows=[];let overflow=false,assignments=0;
  const addRow=(section,key,v)=>{assignments++;const rd=rawDisp(v),ov=val(v);if(rows.length<50)rows.push({rowId:'I'+String(rows.length+1).padStart(5,'0'),section,key,rawValue:rd,value:ov});else overflow=true;return ov};
  const parts=[];const roots=[];let sections=0;
  for(const k of keys){
    const v=o[k];
    if(isObj(v)){
      sections++;const lines=['['+k+']'];
      for(const kk of Object.keys(v))lines.push(kk+'='+addRow(k,kk,v[kk]));
      lines.push('');parts.push(...lines);
    }else roots.push([k,v]);
  }
  if(roots.length){
    sections++;const lines=['[default]'];
    for(const [k,v] of roots)lines.push(k+'='+addRow('default',k,v));
    lines.push('');parts.push(...lines);
  }
  if(overflow)rows.push({rowId:'I'+String(rows.length+1).padStart(5,'0'),section:'…',key:'…',rawValue:'—',value:'—'});
  parts.push('节 '+sections+' 个');
  const raw=parts.join('\n');
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const st={status:'ok',sections,assignments,items:rows.length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,depth:LIMITS.depth,output:LIMITS.output}};
  return ok(raw,st,rows);
}
function ini2json(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,stats,rows)=>{const out=new String(raw);out.__xnYFromIni={stats,rows};return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  const lines=src.split(/\r?\n/);
  if(lines.length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const define=(o,k,v)=>Object.defineProperty(o,k,{value:v,enumerable:true,writable:true,configurable:true});
  const out=Object.create(null);let cur=null,curSection=null;const sectionNames=new Set();
  const rows=[];let overflow=false,assignments=0;
  const addRow=(section,key,raw,val)=>{assignments++;if(rows.length<50)rows.push({rowId:'C'+String(rows.length+1).padStart(5,'0'),section,key,rawValue:raw,value:val});else overflow=true};
  for(let idx=0;idx<lines.length;idx++){
    const n=idx+1;
    const l=lines[idx].trim();
    if(!l||l.startsWith(';')||l.startsWith('#'))continue;
    const m=l.match(/^\[(.*)\]$/);
    if(m){
      const name=m[1].trim();
      if(!name)return fail('格式：第 '+n+' 行节名为空');
      if(hasOwn(out,name)&&(out[name]===null||typeof out[name]!=='object'||Array.isArray(out[name])))return fail('格式：第 '+n+' 行节 ['+name+'] 与顶层键冲突');
      if(!hasOwn(out,name))define(out,name,Object.create(null));
      sectionNames.add(name);cur=out[name];curSection=name;continue;
    }
    if(l.startsWith('['))return fail('格式：第 '+n+' 行节名写法应为 [名称]');
    const i=l.indexOf('=');
    if(i<1)return fail('格式：第 '+n+' 行缺少 = 或 [节]');
    const k=l.slice(0,i).trim();
    if(!k)return fail('格式：第 '+n+' 行键名为空');
    const raw=l.slice(i+1).trim();
    const target=cur!==null?cur:out;
    if(hasOwn(target,k))return fail('格式：第 '+n+' 行键 ['+k+'] 重复');
    let s2=raw;
    if(/^".*"$/.test(s2)||/^'.*'$/.test(s2))s2=s2.slice(1,-1);
    const v=/^-?\d+$/.test(s2)?Number(s2):/^-?\d+\.\d+$/.test(s2)?Number(s2):s2==='true'?true:s2==='false'?false:s2;
    define(target,k,v);
    addRow(cur===null?'(顶层)':curSection,k,raw,JSON.stringify(v));
  }
  if(overflow)rows.push({rowId:'C'+String(rows.length+1).padStart(5,'0'),section:'…',key:'…',rawValue:'—',value:'—'});
  const raw=JSON.stringify(out,null,2);
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const st={status:'ok',sections:sectionNames.size,assignments,items:rows.length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,st,rows);
}
function json2md(s){
  const INPUT_LIMIT=1000000,LINE_LIMIT=100000,LINES_LIMIT=25000,OUTPUT_LIMIT=800000;
  const NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000;
  const EMPTY='请输入 JSON（对象或数组，如 {"a":1}）';
  const NON_ROOT='请输入 JSON 对象或数组（不支持标量根）';
  const EMPTY_JSON='请输入至少一个键或元素的 JSON';
  const SYNTAX='JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',lineLength:'单行过长：最多支持 100000 个字符',lines:'行数过多：最多支持 25000 行',output:'输出过大：最多支持 800000 个输出字符',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function throwFail(msg){throw {__failMsg:msg};}
  function trimA(t){return t.replace(/^[ \t\r]+|[ \t\r]+$/g,'');}
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)throwFail(MSG.depth);}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>throwFail(SYNTAX);
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++;};
    function parseString(){
      i++;let out='';
      while(i<n){
        const ch=t[i],code=t.charCodeAt(i);
        if(ch==='"'){i++;return out;}
        if(code<0x20)syntax();
        if(ch!=='\\'){out+=ch;i++;continue;}
        i++;
        if(i>=n)syntax();
        const e=t[i];i++;
        if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
        if(e!=='u')syntax();
        if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(t.slice(i,i+4)))syntax();
        out+=String.fromCharCode(parseInt(t.slice(i,i+4),16));
        i+=4;
      }
      syntax();
    }
    function parseValue(){
      ws();if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){i++;const pairs=[];ws();if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){ws();if(i>=n||t[i]!=='"')syntax();const key=parseString();ws();if(t[i]!==':')syntax();i++;const val=parseValue();pairs.push([key,val]);ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}if(t[i]!==',')syntax();i++;ws();if(t[i]==='}')syntax();}}
      if(ch==='['){i++;const items=[];ws();if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){items.push(parseValue());ws();if(t[i]===']'){i++;return {kind:'array',items:items};}if(t[i]!==',')syntax();i++;ws();if(t[i]===']')syntax();}}
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw:raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT)throwFail(MSG.nodes);
    if(depth>DEPTH_LIMIT)throwFail(MSG.depth);
    if(v.kind==='object'){
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0]))throwFail(DUP);
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT)throwFail(MSG.arrayElements);
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  function escLine(x){return String(x).replace(/\r\n|\r|\n/g,'<br>');}
  function scalarText(node){
    if(node.kind==='string')return escLine(node.value);
    if(node.kind==='number')return node.raw;
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='null')return 'null';
    return '';
  }
  function countNode(node,counts){
    if(node.kind==='object'){counts.objects++;for(const p of node.pairs)countNode(p[1],counts);}
    else if(node.kind==='array'){counts.arrays++;for(const x of node.items)countNode(x,counts);}
    else if(node.kind==='number')counts.numbers++;
    else if(node.kind==='boolean')counts.booleans++;
    else if(node.kind==='string')counts.strings++;
    else counts.nulls++;
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY);
    const rawLines=text.split('\n');
    if(rawLines.length>LINES_LIMIT)return fail(MSG.lines);
    for(let li=0;li<rawLines.length;li++){
      let ln=rawLines[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
      if(ln.length>LINE_LIMIT)return fail(MSG.lineLength);
    }
    let indent=2,body=text;
    const nl=text.indexOf('\n');
    if(nl>=1){
      const first=trimA(text.slice(0,nl));
      if(first==='2'||first==='4'){indent=+first;body=text.slice(nl+1);}
    }else if(trimA(text)==='2'||trimA(text)==='4'){
      return fail(EMPTY);
    }
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    lexicalDepth(body);
    const root=makeParser(body);
    const counter={nodes:0,arrayElements:0};
    scan(root,1,counter);
    if(root.kind!=='object'&&root.kind!=='array')return fail(NON_ROOT);
    if(root.kind==='object'?root.pairs.length===0:root.items.length===0)return fail(EMPTY_JSON);
    const counts={numbers:0,booleans:0,strings:0,nulls:0,objects:0,arrays:0};
    countNode(root,counts);
    const lines=[],rows=[];
    function emitLine(pad,text,key,type,value){
      lines.push(pad+text);
      rows.push({rowId:'L'+String(rows.length+1).padStart(5,'0'),key:key,type:type,value:value,line:rows.length+1});
    }
    function walk(node,path,depth){
      const pad=' '.repeat(indent*depth);
      if(node.kind==='object'){
        for(const pair of node.pairs){
          const k=pair[0],x=pair[1],rp=path===''?k:path+'.'+k;
          if(x.kind==='object'||x.kind==='array'){
            const empty=x.kind==='object'?x.pairs.length===0:x.items.length===0;
            const content='**'+k+'**'+(empty?'（空）':'');
            emitLine(pad,'- '+content,rp,x.kind,content);
            if(!empty)walk(x,rp,depth+1);
          }else{
            const content=k+': '+scalarText(x);
            emitLine(pad,'- '+content,rp,x.kind,content);
          }
        }
      }else{
        for(let idx=0;idx<node.items.length;idx++){
          const x=node.items[idx],rp=path===''?'['+idx+']':path+'['+idx+']';
          if(x.kind==='object'||x.kind==='array'){
            const empty=x.kind==='object'?x.pairs.length===0:x.items.length===0;
            const content='item '+(idx+1)+(empty?'（空）':'');
            emitLine(pad,'- '+content,rp,x.kind,content);
            if(!empty)walk(x,rp,depth+1);
          }else{
            const content=scalarText(x);
            emitLine(pad,'- '+content,rp,x.kind,content);
          }
        }
      }
    }
    walk(root,'',0);
    const raw=lines.join('\n')+'\n\n共 '+rows.length+' 行';
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const stats={status:'ok',indent:indent,lines:raw.split('\n').length,items:rows.length,numbers:counts.numbers,booleans:counts.booleans,strings:counts.strings,nulls:counts.nulls,objects:counts.objects,arrays:counts.arrays,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,output:OUTPUT_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT}};
    const out=new String(raw);out.__xnTomd={stats:stats,rows:rows};return out;
  }catch(e){
    if(e&&e.__failMsg)return fail(e.__failMsg);
    return fail(SYNTAX);
  }
}
// ===== JSON/YAML 补充（TOML / front matter / JSON5）=====
function tomlConv(s){
  const INPUT_LIMIT=1000000,LINE_LIMIT=100000,LINES_LIMIT=25000,VARS_LIMIT=20000,OUTPUT_LIMIT=800000;
  const NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000;
  const EMPTY='粘贴 TOML 或 JSON 对象';
  const NON_OBJECT='请输入 JSON 对象（不支持数组或标量根）';
  const EMPTY_OBJECT='请输入至少一个键的 JSON 对象';
  const NO_ENTRIES='未解析到键值项（格式：key = value）';
  const SYNTAX='JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',lineLength:'单行过长：最多支持 100000 个字符',lines:'行数过多：最多支持 25000 行',vars:'变量过多：最多支持 20000 个变量',output:'输出过大：最多支持 800000 个输出字符',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function throwFail(msg){throw {__failMsg:msg};}
  function trimA(t){return t.replace(/^[ \t\r]+|[ \t\r]+$/g,'');}
  function quote(str){
    const short={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};
    let out='"';
    for(let z=0;z<str.length;z++){
      const ch=str[z],code=str.charCodeAt(z);
      if(Object.prototype.hasOwnProperty.call(short,ch)){out+=short[ch];continue;}
      if(code<0x20){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      if(code>=0xD800&&code<=0xDBFF){
        const next=z+1<str.length?str.charCodeAt(z+1):0;
        if(next>=0xDC00&&next<=0xDFFF){out+=ch+str[z+1];z++;continue;}
        out+='\\u'+code.toString(16).padStart(4,'0');continue;
      }
      if(code>=0xDC00&&code<=0xDFFF){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      out+=ch;
    }
    return out+'"';
  }
    function tsQuote(str){return '"'+str.replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\u0008/g,'\\b').replace(/\f/g,'\\f').replace(/\n/g,'\\n').replace(/\r/g,'\\r').replace(/\t/g,'\\t')+'"';}
  function decodeBasic(inner){
    const short={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    let out='',i=0;
    while(i<inner.length){
      const c=inner[i];
      if(c!=='\\'){out+=c;i++;continue;}
      i++;
      if(i>=inner.length){out+='\\';break;}
      const e=inner[i];i++;
      if(Object.prototype.hasOwnProperty.call(short,e)){out+=short[e];continue;}
      if(e==='u'&&i+4<=inner.length&&/^[0-9a-fA-F]{4}$/.test(inner.slice(i,i+4))){out+=String.fromCharCode(parseInt(inner.slice(i,i+4),16));i+=4;continue;}
      out+='\\'+e;
    }
    return out;
  }
  function stripComment(line){
    let q=null,i=0;
    while(i<line.length){
      const c=line[i];
      if(q){if(c==='\\'){i+=2;continue;}if(c===q)q=null;}
      else if(c==='"'||c==="'")q=c;
      else if(c==='#')return line.slice(0,i);
      i++;
    }
    return line;
  }
  function splitArr(inner){
    const out=[];let cur='';let q=null,depth=0,i=0;
    while(i<inner.length){
      const c=inner[i];
      if(q){
        cur+=c;
        if(c==='\\'){if(i+1<inner.length)cur+=inner[i+1];i+=2;continue;}
        if(c===q)q=null;
      }else{
        if(c==='"'||c==="'"){q=c;cur+=c;}
        else if(c==='['){depth++;cur+=c;}
        else if(c===']'){depth--;cur+=c;}
        else if(c===','&&depth===0){out.push(cur);cur='';}
        else cur+=c;
      }
      i++;
    }
    if(cur.trim())out.push(cur);
    return out.map(x=>x.trim()).filter(x=>x!=='');
  }
  const NUM_RE=/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?$/;
  function parseVal(v){
    if(v.length>=2&&v.charAt(0)==='"'&&v.charAt(v.length-1)==='"'){
      const str=decodeBasic(v.slice(1,-1));return{node:{kind:'string',value:str},jlit:quote(str),tlit:tsQuote(str),typ:'string'};
    }
    if(v.length>=2&&v.charAt(0)==="'"&&v.charAt(v.length-1)==="'"){
      const str=v.slice(1,-1);return{node:{kind:'string',value:str},jlit:quote(str),tlit:tsQuote(str),typ:'string'};
    }
    if(v.charAt(0)==='['&&v.charAt(v.length-1)===']'){
      const items=splitArr(v.slice(1,-1)).map(parseVal);
      return{node:{kind:'array',items:items.map(it=>it.node)},jlit:'['+items.map(it=>it.jlit).join(',')+']',tlit:'['+items.map(it=>it.tlit).join(', ')+']',typ:'array'};
    }
    if(v==='true'||v==='false'){const b=v==='true';return{node:{kind:'boolean',value:b},jlit:b?'true':'false',tlit:b?'true':'false',typ:'boolean'};}
    if(NUM_RE.test(v))return{node:{kind:'number',raw:v},jlit:v,tlit:v,typ:'number'};
    return{node:{kind:'string',value:v},jlit:quote(v),tlit:tsQuote(v),typ:'string'};
  }
  function parseToml(body){
    const root=new Map();let cur=root;let curPath='';const bad=[],keyFirst=new Map(),rows=[];let dup=null,seq=0;
    const lines=body.split('\n');
    for(let li=0;li<lines.length;li++){
      let ln=lines[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
      const line=stripComment(ln).trim();if(!line)continue;
      const lineNo=li+1;
      if(line.charAt(0)==='['){
        const m=/^\[([^\[\]]+)\]$/.exec(line);
        if(!m){bad.push(lineNo);continue;}
        const segs=m[1].trim().split('.').map(x=>x.trim());
        if(!segs.length||segs.some(x=>x==='')){bad.push(lineNo);continue;}
        let node=root;
        for(const seg of segs){if(!(node.get(seg) instanceof Map))node.set(seg,new Map());node=node.get(seg);}
        cur=node;curPath=segs.join('.');continue;
      }
      const pos=line.indexOf('=');
      if(pos<=0){bad.push(lineNo);continue;}
      const key=line.slice(0,pos).trim(),vs=line.slice(pos+1).trim();
      if(key===''||vs===''){bad.push(lineNo);continue;}
      const tag=curPath+'\x00'+key;
      if(keyFirst.has(tag)){if(!dup)dup={key:key,l1:keyFirst.get(tag),l2:lineNo};continue;}
      keyFirst.set(tag,lineNo);
      const parsed=parseVal(vs);
      cur.set(key,parsed.node);
      const full=curPath?curPath+'.'+key:key;
      rows.push({rowId:'R'+String(seq+1).padStart(5,'0'),key:full,type:parsed.typ,value:parsed.jlit,line:lineNo});seq++;
    }
    if(bad.length)throwFail('失败：第 '+bad.slice(0,5).join('、')+' 行格式无效（应为 [节] 或 key = value）');
    if(dup)throwFail('失败：键名重复：'+dup.key+'（第 '+dup.l1+' 行与第 '+dup.l2+' 行）');
    if(seq>VARS_LIMIT)throwFail(MSG.vars);
    if(seq===0)throwFail(NO_ENTRIES);
    return{root:root,rows:rows};
  }
  function ser(node,level){
    if(node instanceof Map){
      const keys=Array.from(node.keys());
      if(!keys.length)return '{}';
      const pad='  '.repeat(level+1);
      return '{\n'+keys.map(k=>pad+quote(k)+': '+ser(node.get(k),level+1)).join(',\n')+'\n'+'  '.repeat(level)+'}';
    }
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      const pad='  '.repeat(level+1);
      return '[\n'+node.items.map(x=>pad+ser(x,level+1)).join(',\n')+'\n'+'  '.repeat(level)+']';
    }
    if(node.kind==='string')return quote(node.value);
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    return quote(String(node.value));
  }
  const BARE=/^[A-Za-z0-9_-]+$/;
  function qk(k){return BARE.test(k)?k:tsQuote(k);}
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)throwFail(MSG.depth);}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>throwFail(SYNTAX);
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++;};
    function parseString(){
      i++;let out='';
      while(i<n){
        const ch=t[i],code=t.charCodeAt(i);
        if(ch==='"'){i++;return out;}
        if(code<0x20)syntax();
        if(ch!=='\\'){out+=ch;i++;continue;}
        i++;
        if(i>=n)syntax();
        const e=t[i];i++;
        if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
        if(e!=='u')syntax();
        if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(t.slice(i,i+4)))syntax();
        out+=String.fromCharCode(parseInt(t.slice(i,i+4),16));
        i+=4;
      }
      syntax();
    }
    function parseValue(){
      ws();if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){i++;const pairs=[];ws();if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){ws();if(i>=n||t[i]!=='"')syntax();const key=parseString();ws();if(t[i]!==':')syntax();i++;const val=parseValue();pairs.push([key,val]);ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}if(t[i]!==',')syntax();i++;ws();if(t[i]==='}')syntax();}}
      if(ch==='['){i++;const items=[];ws();if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){items.push(parseValue());ws();if(t[i]===']'){i++;return {kind:'array',items:items};}if(t[i]!==',')syntax();i++;ws();if(t[i]===']')syntax();}}
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw:raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT)throwFail(MSG.nodes);
    if(depth>DEPTH_LIMIT)throwFail(MSG.depth);
    if(v.kind==='object'){
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0]))throwFail(DUP);
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT)throwFail(MSG.arrayElements);
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY);
    const rawLines=text.split('\n');
    if(rawLines.length>LINES_LIMIT)return fail(MSG.lines);
    for(let li=0;li<rawLines.length;li++){
      let ln=rawLines[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
      if(ln.length>LINE_LIMIT)return fail(MSG.lineLength);
    }
    let dirRaw='auto',body=text;
    const nl=text.indexOf('\n');
    if(nl>=1){
      const first=trimA(text.slice(0,nl)).toLowerCase();
      if(first==='auto'||first==='tojson'||first==='totoml'){dirRaw=first;body=text.slice(nl+1);}
    }else if(trimA(text).toLowerCase()==='auto'||trimA(text).toLowerCase()==='tojson'||trimA(text).toLowerCase()==='totoml'){
      return fail(EMPTY);
    }
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    const direction=(dirRaw==='totoml'||(dirRaw==='auto'&&body.trim().startsWith('{'))) ? 'totoml' : 'tojson';
    if(direction==='tojson'){
      const parsed=parseToml(body);const root=parsed.root,rows=parsed.rows;
      const raw=ser(root,0)+'\n\n共 '+rows.length+' 项';
      if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
      const counts={numbers:0,booleans:0,strings:0,arrays:0};
      function cnt(node){
        if(node instanceof Map){for(const v of node.values())cnt(v);}
        else if(node.kind==='array')counts.arrays++;
        else if(node.kind==='string')counts.strings++;
        else if(node.kind==='number')counts.numbers++;
        else if(node.kind==='boolean')counts.booleans++;
      }
      cnt(root);
      function objCount(node){
        if(node instanceof Map){let n=1;for(const v of node.values())n+=objCount(v);return n;}
        if(node.kind==='array'){let n=0;for(const x of node.items)n+=objCount(x);return n;}
        return 0;
      }
      const stats={status:'ok',direction:'tojson',lines:raw.split('\n').length,items:rows.length,numbers:counts.numbers,booleans:counts.booleans,strings:counts.strings,arrays:counts.arrays,objects:objCount(root),nulls:0,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,vars:VARS_LIMIT,output:OUTPUT_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT}};
      const result=new String(raw);result.__xnToml={stats:stats,rows:rows};return result;
    }
    lexicalDepth(body);
    const jroot=makeParser(body);
    const counter={nodes:0,arrayElements:0};
    scan(jroot,1,counter);
    if(jroot.kind!=='object')return fail(NON_OBJECT);
    if(!jroot.pairs.length)return fail(EMPTY_OBJECT);
    const out=[],rows=[];
    const counts={objects:0,arrays:0,numbers:0,booleans:0,strings:0};
    function scal(node,path){
      if(node.kind==='string'){counts.strings++;return tsQuote(node.value);}
      if(node.kind==='number'){counts.numbers++;return node.raw;}
      if(node.kind==='boolean'){counts.booleans++;return node.value?'true':'false';}
      if(node.kind==='null')throwFail('失败：键 '+path+' 的值为 null，TOML 不支持');
      throwFail('失败：键 '+path+' 的值不是标量');
    }
    function arrV(node,path){
      if(node.kind!=='array')return scal(node,path);
      const parts=[];
      for(let i=0;i<node.items.length;i++){
        const x=node.items[i];
        if(x.kind==='object')throwFail('失败：键 '+path+'['+i+'] 是嵌套对象');
        if(x.kind==='array'){parts.push(arrV(x,path+'['+i+']'));continue;}
        if(x.kind==='null')throwFail('失败：键 '+path+'['+i+'] 的值为 null，TOML 不支持');
        parts.push(scal(x,path+'['+i+']'));
      }
      return '['+parts.join(', ')+']';
    }
    function emit(obj,prefixRaw,prefixOut,rowsPrefix){
      counts.objects++;
      const scales=[],subs=[],arrs=[];
      for(const pair of obj.pairs){
        const k=pair[0],node=pair[1];
        const rk=rowsPrefix===''?k:rowsPrefix+'.'+k;
        const ok=prefixOut?prefixOut+'.'+qk(k):qk(k);
        if(node.kind==='object')subs.push([k,node,rk,ok]);
        else if(node.kind==='array'&&node.items.length>0&&node.items.every(x=>x.kind==='object'))arrs.push([k,node,rk,ok]);
        else scales.push([k,node,rk,ok]);
      }
      for(const [k,node,rk,ok] of scales){
        if(node.kind==='array'){
          counts.arrays++;
          const lineNo=out.length+1,lit=arrV(node,rk);
          out.push(qk(k)+' = '+lit);
          rows.push({rowId:'R'+String(rows.length+1).padStart(5,'0'),key:rk,type:'array',value:lit,line:lineNo});
        }else{
          const lineNo=out.length+1,lit=scal(node,rk);
          out.push(qk(k)+' = '+lit);
          rows.push({rowId:'R'+String(rows.length+1).padStart(5,'0'),key:rk,type:node.kind,value:lit,line:lineNo});
        }
      }
      for(const [k,node,rk,ok] of subs){
        out.push('['+ok+']');
        emit(node,prefixRaw?prefixRaw+'.'+k:k,ok,rk);
      }
      for(const [k,node,rk,ok] of arrs){
        counts.arrays++;
        for(let i=0;i<node.items.length;i++){
          out.push('[['+ok+']]');
          emit(node.items[i],(prefixRaw?prefixRaw+'.':'')+k+'['+i+']',ok,rk+'['+i+']');
        }
      }
    }
    emit(jroot,'','','');
    if(rows.length>VARS_LIMIT)return fail(MSG.vars);
    const raw=out.join('\n')+'\n\n共 '+rows.length+' 项';
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const stats={status:'ok',direction:'totoml',lines:raw.split('\n').length,items:rows.length,numbers:counts.numbers,booleans:counts.booleans,strings:counts.strings,arrays:counts.arrays,objects:counts.objects,nulls:0,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,vars:VARS_LIMIT,output:OUTPUT_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT}};
    const result=new String(raw);result.__xnToml={stats:stats,rows:rows};return result;
  }catch(e){
    if(e&&e.__failMsg)return fail(e.__failMsg);
    return fail(SYNTAX);
  }
}

function frontMatter(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYFrontMatter=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  let mode='auto',body=src;
  const nl=src.indexOf('\n');
  if(nl>0){const m=src.slice(0,nl).trim().match(/^(auto|extract|generate)$/i);if(m){mode=m[1].toLowerCase();body=src.slice(nl+1)}}
  else if(/^(auto|extract|generate)$/i.test(src.trim()))return fail('请输入 Markdown（带 --- 头）或 JSON 对象');
  if(!body.trim())return fail('请输入 Markdown（带 --- 头）或 JSON 对象');
  const fm=mode!=='generate'?body.match(/^---[ \t]*\r?\n([\s\S]*?)(?:\r?\n)?---[ \t]*(?:\r?\n|$)([\s\S]*)$/):null;
  let kind='',obj=null,bodyLines=0;
  if(fm){
    const y=fm[1];
    if(!y.trim())return fail('请输入 front matter 内容（--- 之间至少一个键）');
    const bad=yamlPreflight(y);
    if(bad)return fail(bad);
    try{obj=yamlParse(y)}catch(e){return fail('YAML 解析失败：YAML 语法不正确，请检查缩进、冒号和引号')}
    if(obj===null||typeof obj!=='object'||Array.isArray(obj))return fail('请输入 YAML 映射（front matter 需键值对）');
    const btext=fm[2];
    if(btext.trim()){const stripped=btext.replace(/\r?\n$/,'');bodyLines=stripped.split(/\r?\n/).length}
    else bodyLines=0;
    kind='extract';
  }else if(mode==='extract'){
    return fail('未检测到 front matter（需 --- 包裹的 YAML 头）');
  }else if(mode==='auto'&&!/^\s*\{/.test(body)){
    return fail('未检测到 front matter（需 --- 包裹的 YAML 头）');
  }else{
    const r=jsonTryParse(body);
    if(!r.ok)return fail('JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号');
    obj=r.val;
    if(obj===null||typeof obj!=='object'||Array.isArray(obj))return fail('请输入 JSON 对象（不支持数组或标量根）');
    if(!Object.keys(obj).length)return fail('请输入至少一个键的 JSON 对象');
    kind='generate';bodyLines=0;
  }
  const typeOf=v=>v===null?'null':Array.isArray(v)?'array':typeof v==='object'?'object':typeof v==='boolean'?'boolean':typeof v==='number'?'number':'string';
  const keys=Object.keys(obj),rows=[];let overflow=false;
  for(const k of keys){
    if(rows.length<50)rows.push({rowId:'M'+String(rows.length+1).padStart(5,'0'),key:k,type:typeOf(obj[k]),value:JSON.stringify(obj[k])});
    else overflow=true;
  }
  if(overflow)rows.push({rowId:'M'+String(rows.length+1).padStart(5,'0'),key:'…',type:'overflow',value:'—'});
  let raw='';
  if(kind==='extract'){
    raw=JSON.stringify(obj,null,2);
  }else{
    const yq=v=>{
      if(typeof v==='number'){return isFinite(v)?String(v):'null'}
      if(typeof v==='boolean')return String(v);
      if(v===null)return 'null';
      const str=String(v);
      if(str===''||/^\s|\s$/.test(str)||/[:#\n\r\t]/.test(str)||/^[-?]/.test(str))return '"'+str.replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,'\\n').replace(/\r/g,'\\r').replace(/\t/g,'\\t')+'"';
      return str;
    };
    const emit=(o,ind)=>{
      const pad=' '.repeat(ind),lines=[];
      for(const k of Object.keys(o)){
        const key=yq(k),v=o[k];
        if(Array.isArray(v)){
          if(!v.length){lines.push(pad+key+': []');continue}
          if(v.every(x=>x===null||typeof x!=='object')){lines.push(pad+key+': ['+v.map(yq).join(', ')+']');continue}
          lines.push(pad+key+':');
          for(const x of v)lines.push(pad+'  - '+JSON.stringify(x));
        }else if(v&&typeof v==='object'){
          lines.push(pad+key+':');lines.push(...emit(v,ind+2));
        }else{
          lines.push(pad+key+': '+yq(v));
        }
      }
      return lines;
    };
    raw='---\n'+emit(obj,0).join('\n')+'\n---';
  }
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const st={status:'ok',kind,fields:keys.length,items:rows.length,bodyLines,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function json5Conv(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYJson5=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  if(!src.trim())return fail('请输入 JSON5 / 宽松 JSON 内容');
  const t=src;let out='',i=0;
  while(i<t.length){
    const c=t[i],n=t[i+1]||'';
    if(c==='"'||c==="'"){
      const q=c;let str='';i++;let closed=false;
      while(i<t.length){
        const ch=t[i];
        if(ch==='\\'){
          const nx=t[i+1]||'';
          if(q==="'"&&nx==="'"){str+="'";i+=2;continue}
          if(q==="'"&&nx==='"'){str+='\\"';i+=2;continue}
          str+='\\'+nx;i+=2;continue;
        }
        if(ch===q){i++;closed=true;break}
        if(q==="'"&&ch==='"'){str+='\\"';i++;continue}
        if(q==="'"&&(ch==='\n'||ch==='\r'))return fail('失败：第 '+(t.slice(0,i).split('\n').length)+' 行单引号字符串未闭合');
        str+=ch;i++;
      }
      if(!closed)return fail('失败：第 '+(t.slice(0,i).split('\n').length)+' 行字符串未闭合');
      out+='"'+str+'"';continue;
    }
    if(c==='/'&&n==='/'){while(i<t.length&&t[i]!=='\n')i++;continue}
    if(c==='/'&&n==='*'){
      const end=t.indexOf('*/',i+2);
      if(end<0)return fail('失败：第 '+(t.slice(0,i).split('\n').length)+' 行块注释未闭合');
      i=end+2;continue;
    }
    out+=c;i++;
  }
  let res='',j=0;
  const tryKey=()=>{
    let k=j;while(k<out.length&&/\s/.test(out[k]))k++;
    const m=/^[A-Za-z_$][\w$]*/.exec(out.slice(k));
    if(!m)return false;
    let p=k+m[0].length;
    while(p<out.length&&(out[p]===' '||out[p]==='\t'))p++;
    if(out[p]!==':')return false;
    res+=out.slice(j,k)+'"'+m[0]+'"';j=p;return true;
  };
  while(j<out.length){
    const c=out[j],n=out[j+1]||'';
    if(c==='"'||c==="'"){
      const q=c;res+=c;j++;
      while(j<out.length){
        const ch=out[j];
        if(ch==='\\'){res+=ch+(out[j+1]||'');j+=2;continue}
        res+=ch;j++;
        if(ch===q)break;
      }
      continue;
    }
    if(c===','){
      let k=j+1;while(k<out.length&&/\s/.test(out[k]))k++;
      if(out[k]==='}'||out[k]===']'){j++;continue}
      res+=',';j++;tryKey();continue;
    }
    if(c==='{'){res+='{';j++;tryKey();continue}
    if(c==='0'&&n==='x'){
      let k=j+2,h='';
      while(k<out.length&&/[0-9a-fA-F]/.test(out[k])){h+=out[k];k++}
      if(h){res+=String(parseInt(h,16));j=k;continue}
    }
    res+=c;j++;
  }
  let v;
  try{v=JSON.parse(res)}catch(e){return fail('失败：转换后仍非法（JSON 语法不正确，请检查括号、引号和逗号）')}
  const raw=JSON.stringify(v,null,2);
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const typeOf=x=>x===null?'null':Array.isArray(x)?'array':typeof x==='object'?'object':typeof x==='boolean'?'boolean':typeof x==='number'?'number':'string';
  let rootType='scalar',entries=[];
  if(v!==null&&typeof v==='object'&&!Array.isArray(v)){
    rootType='object';
    for(const k of Object.keys(v))entries.push([k,v[k]]);
  }else if(Array.isArray(v)){
    rootType='array';
    for(let idx=0;idx<v.length;idx++)entries.push([String(idx),v[idx]]);
  }else{
    entries.push(['(root)',v]);
  }
  const rows=[];let overflow=false;
  for(const [k,val] of entries){
    if(rows.length<50)rows.push({rowId:'J'+String(rows.length+1).padStart(5,'0'),key:k,type:typeOf(val),value:JSON.stringify(val)});
    else overflow=true;
  }
  if(overflow)rows.push({rowId:'J'+String(rows.length+1).padStart(5,'0'),key:'…',type:'overflow',value:'—'});
  const st={status:'ok',rootType,fields:entries.length,items:rows.length,outputLines:raw.split('\n').length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function jsonQuery(s){
  const LIMITS={input:1000000,depth:64,output:100000};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,stats,rows)=>{const out=new String(raw);out.__xnYQuery={stats,rows};return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  let mode='encode',body=src;
  const nl=src.indexOf('\n');
  if(nl>0){const m=src.slice(0,nl).trim().match(/^(encode|raw)$/i);if(m){mode=m[1].toLowerCase();body=src.slice(nl+1)}}
  else if(/^(encode|raw)$/i.test(src.trim()))return fail('粘贴 JSON，转成查询串');
  if(!body.trim())return fail('粘贴 JSON，转成查询串');
  const r=jsonTryParse(body);
  if(!r.ok)return fail('JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号');
  const data=r.val;
  if(data===null||typeof data!=='object'||Array.isArray(data))return fail('请输入 JSON 对象（不支持数组或标量根）');
  const maxDepth=(v,d)=>{if(Array.isArray(v)){if(!v.length)return d;let m=d;for(const x of v){const z=maxDepth(x,d+1);if(z>m)m=z}return m}if(v&&typeof v==='object'){const ks=Object.keys(v);if(!ks.length)return d;let m=d;for(const k of ks){const z=maxDepth(v[k],d+1);if(z>m)m=z}return m}return d};
  if(maxDepth(data,1)>LIMITS.depth)return fail('JSON 嵌套过深：最多支持 64 层');
  const flat=(v,pre,out)=>{
    if(v&&typeof v==='object'&&!Array.isArray(v)){
      const ks=Object.keys(v);
      if(!ks.length&&pre)out[pre]='';
      for(const k of ks)flat(v[k],pre?pre+'.'+k:k,out);
    }else out[pre||'(root)']=Array.isArray(v)?JSON.stringify(v):v;
    return out;
  };
  const f=flat(data,'',Object.create(null));
  const keys=Object.keys(f);
  if(!keys.length)return fail('请输入至少一个键的 JSON 对象');
  const enc=v=>mode==='raw'?String(v):encodeURIComponent(String(v));
  const entries=[],parts=[];
  for(const k of keys){
    const v=f[k];
    const rawDisp=v===null?'null':String(v);
    const outKey=enc(k),outVal=enc(v===null?'':rawDisp);
    parts.push(outKey+'='+outVal);
    entries.push({key:k,rawValue:rawDisp,outKey,outValue:outVal});
  }
  const rows=[];
  for(const e of entries.slice(0,50))rows.push({rowId:'Q'+String(rows.length+1).padStart(5,'0'),key:e.key,rawValue:e.rawValue,outKey:e.outKey,outValue:e.outValue});
  if(entries.length>50)rows.push({rowId:'Q'+String(rows.length+1).padStart(5,'0'),key:'…',rawValue:'—',outKey:'—',outValue:'—'});
  const raw=parts.join('&');
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const st={status:'ok',mode,params:keys.length,items:rows.length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,depth:LIMITS.depth,output:LIMITS.output}};
  return ok(raw,st,rows);
}
function yamlCheck(s){
  const INPUT_LIMIT=1000000,LINE_LIMIT=100000,LINES_LIMIT=25000,OUTPUT_LIMIT=800000;
  const DEPTH_LIMIT=64,NODE_LIMIT=40000,ARRAY_LIMIT=20000;
  const EMPTY='粘贴 YAML（映射/列表/标量）';
  const SYNTAX='YAML 解析失败：YAML 语法不正确，请检查缩进、冒号和引号';
  const MULTIDOC='请输入单文档 YAML：检测到 --- 多文档分隔，请使用「YAML 多文档转 JSON」';
  const DUP='YAML 键重复：同一映射不能出现重复键';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',lineLength:'单行过长：最多支持 100000 个字符',lines:'行数过多：最多支持 25000 行',output:'输出过大：最多支持 800000 个输出字符',depth:'YAML 嵌套过深：最多支持 64 层，根节点计 1 层',nodes:'YAML 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function trimA(t){return t.replace(/^[ \t\r]+|[ \t\r]+$/g,'');}
  function typeOf(v){if(v===null)return 'null';if(Array.isArray(v))return 'list';if(typeof v==='object')return 'object';if(typeof v==='boolean')return 'boolean';if(typeof v==='number')return 'number';return 'string';}
  function sizeOf(v){if(v===null)return 0;if(Array.isArray(v))return v.length;if(typeof v==='object')return Object.keys(v).length;return 1;}
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY);
    const rawLines=text.split('\n');
    if(rawLines.length>LINES_LIMIT)return fail(MSG.lines);
    for(let li=0;li<rawLines.length;li++){
      let ln=rawLines[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
      if(ln.length>LINE_LIMIT)return fail(MSG.lineLength);
    }
    let mode='summary',body=text;
    const nl=text.indexOf('\n');
    if(nl>=1){
      const first=trimA(text.slice(0,nl)).toLowerCase();
      if(first==='summary'||first==='detail'){mode=first;body=text.slice(nl+1);}
    }else if(trimA(text).toLowerCase()==='summary'||trimA(text).toLowerCase()==='detail'){
      return fail(EMPTY);
    }
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    if(body.split(/\r?\n/).some(l=>/^---\s*$/.test(l.trim())))return fail(MULTIDOC);
    const check=yaml2json(body);
    if(check&&check.__xnError){
      const m=String(check);
      if(m.indexOf('输出过大')===0){}
      else if(m.indexOf('请输入单文档 YAML')===0)return fail(MULTIDOC);
      else if(m.indexOf('YAML 键重复')===0)return fail(DUP);
      else if(m.indexOf('YAML 嵌套过深')===0){}
      else if(m.indexOf('YAML 节点过多')===0){}
      else if(m.indexOf('数组元素过多')===0){}
      else if(m.indexOf('输入过大')===0)return fail(MSG.input);
      else if(m.indexOf('粘贴 YAML')===0||m.indexOf('请输入 YAML')===0)return fail(EMPTY);
      else return fail(SYNTAX);
    }
    const val=yamlParse(body);
    if(val===null)return fail(EMPTY);
    const info={nodes:0,arrayElements:0,maxDepth:0,objects:0,arrays:0};
    function walkTree(v,d){
      info.nodes++;if(d>info.maxDepth)info.maxDepth=d;
      if(Array.isArray(v)){info.arrays++;info.arrayElements+=v.length;for(const x of v)walkTree(x,d+1);}
      else if(v&&typeof v==='object'){info.objects++;for(const k of Object.keys(v))walkTree(v[k],d+1);}
    }
    walkTree(val,1);
    if(info.maxDepth>DEPTH_LIMIT)return fail(MSG.depth);
    if(info.nodes>NODE_LIMIT)return fail(MSG.nodes);
    if(info.arrayElements>ARRAY_LIMIT)return fail(MSG.arrayElements);
    let keys=0,lists=0,depth=0,nulls=0;
    function walkOld(v,d){
      if(d>depth)depth=d;
      if(Array.isArray(v)){lists++;for(const x of v){if(x===null)nulls++;else if(x&&typeof x==='object')walkOld(x,d+1);}}
      else if(v&&typeof v==='object'){for(const k of Object.keys(v)){keys++;const x=v[k];if(x===null)nulls++;else if(x&&typeof x==='object')walkOld(x,d+1);}}
    }
    walkOld(val,1);
    const head='✓ YAML 结构有效\n键 '+keys+'｜列表 '+lists+'｜最大深度 '+depth+'｜空值 '+nulls;
    let detailRows=[];
    if(Array.isArray(val))detailRows=val.map((x,i)=>String(i));
    else if(val&&typeof val==='object')detailRows=Object.keys(val);
    else detailRows=['(标量)'];
    const getVal=(k)=>Array.isArray(val)?val[+k]:(val&&typeof val==='object'?val[k]:val);
    let raw=head,outLines=head.split('\n'),shown=[];
    if(mode==='detail'){
      shown=detailRows.slice(0,20);
      outLines=['✓ YAML 结构有效','键 '+keys+'｜列表 '+lists+'｜最大深度 '+depth+'｜空值 '+nulls,'','顶层明细（'+detailRows.length+' 项）'];
      const scalarRoot=!(val&&typeof val==='object');
      if(scalarRoot){outLines.push('(标量) '+typeOf(val));}
      else{for(const k of shown){const x=getVal(k);outLines.push(k+': '+typeOf(x)+'（'+sizeOf(x)+'）');}}
      if(detailRows.length>20)outLines.push('… 其余 '+(detailRows.length-20)+' 项省略');
      raw=outLines.join('\n');
    }
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const rows=[];
    const metrics=[['键',keys],['列表',lists],['最大深度',depth],['空值',nulls]];
    for(const [k,v] of metrics)rows.push({rowId:'K'+String(rows.length+1).padStart(5,'0'),key:k,type:'metric',value:String(v),line:2});
    if(mode==='detail'){
      const scalarRoot=!(val&&typeof val==='object');
      if(scalarRoot){
        const t=typeOf(val);rows.push({rowId:'K'+String(rows.length+1).padStart(5,'0'),key:'(标量)',type:t,value:t,line:5});
      }else{
        for(let i=0;i<shown.length;i++){
          const k=shown[i],x=getVal(k),t=typeOf(x),s=sizeOf(x);
          rows.push({rowId:'K'+String(rows.length+1).padStart(5,'0'),key:k,type:t,value:t+'（'+s+'）',line:5+i});
        }
      }
      if(detailRows.length>20)rows.push({rowId:'K'+String(rows.length+1).padStart(5,'0'),key:'…',type:'overflow',value:'其余 '+(detailRows.length-20)+' 项省略',line:5+shown.length});
    }
    const stats={status:'ok',mode:mode,lines:outLines.length,items:rows.length,keys:keys,lists:lists,maxDepth:depth,nulls:nulls,objects:info.objects,arrays:info.arrays,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
    const out=new String(raw);out.__xnYYcheck={stats:stats,rows:rows};return out;
  }catch(e){
    return fail(SYNTAX);
  }
}
function jxEnv(s){
  const INPUT_LIMIT=1000000,LINE_LIMIT=100000,LINES_LIMIT=25000,VARS_LIMIT=20000,OUTPUT_LIMIT=800000;
  const NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000;
  const EMPTY='请输入 JSON 对象（可嵌套，将以下划线扁平化）';
  const NON_OBJECT='需要 JSON 对象（可嵌套，将扁平化为点号键）';
  const EMPTY_OBJECT='格式：对象为空，没有可导出的变量';
  const SYNTAX='JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const KEY_EMPTY='失败：键名为空，无法导出变量';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',lineLength:'单行过长：最多支持 100000 个字符',lines:'行数过多：最多支持 25000 行',vars:'变量过多：最多支持 20000 个变量',output:'输出过大：最多支持 800000 个输出字符',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function throwFail(msg){throw {__failMsg:msg};}
  const IDENT=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  function trimA(t){return t.replace(/^[ \t\r]+|[ \t\r]+$/g,'');}
  function quote(str){
    const short={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};
    let out='"';
    for(let z=0;z<str.length;z++){
      const ch=str[z],code=str.charCodeAt(z);
      if(Object.prototype.hasOwnProperty.call(short,ch)){out+=short[ch];continue;}
      if(code<0x20){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      if(code>=0xD800&&code<=0xDBFF){
        const next=z+1<str.length?str.charCodeAt(z+1):0;
        if(next>=0xDC00&&next<=0xDFFF){out+=ch+str[z+1];z++;continue;}
        out+='\\u'+code.toString(16).padStart(4,'0');continue;
      }
      if(code>=0xDC00&&code<=0xDFFF){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      out+=ch;
    }
    return out+'"';
  }
  function keyPath(base,k){return base+(IDENT.test(k)?'.'+k:'['+quote(k)+']');}
  function envQuote(str){
    if(str===''||/[ \t\r\n\f\v"'#]/.test(str)){
      return '"'+str.replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,'\\n').replace(/\r/g,'\\r').replace(/\t/g,'\\t')+'"';
    }
    return str;
  }
  function normKey(fp,mode){
    let out='';
    for(const ch of fp){
      if((ch>='A'&&ch<='Z')||(ch>='a'&&ch<='z')||(ch>='0'&&ch<='9')||ch==='_')out+=(mode==='upper'&&ch>='a'&&ch<='z')?ch.toUpperCase():ch;
      else out+='_';
    }
    return out;
  }
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)throwFail(MSG.depth);}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>throwFail(SYNTAX);
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++;};
    function parseString(){
      i++;let out='';
      while(i<n){
        const ch=t[i],code=t.charCodeAt(i);
        if(ch==='"'){i++;return out;}
        if(code<0x20)syntax();
        if(ch!=='\\'){out+=ch;i++;continue;}
        i++;
        if(i>=n)syntax();
        const e=t[i];i++;
        if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
        if(e!=='u')syntax();
        if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(t.slice(i,i+4)))syntax();
        out+=String.fromCharCode(parseInt(t.slice(i,i+4),16));
        i+=4;
      }
      syntax();
    }
    function parseValue(){
      ws();if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){i++;const pairs=[];ws();if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){ws();if(i>=n||t[i]!=='"')syntax();const key=parseString();ws();if(t[i]!==':')syntax();i++;const val=parseValue();pairs.push([key,val]);ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}if(t[i]!==',')syntax();i++;ws();if(t[i]==='}')syntax();}}
      if(ch==='['){i++;const items=[];ws();if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){items.push(parseValue());ws();if(t[i]===']'){i++;return {kind:'array',items:items};}if(t[i]!==',')syntax();i++;ws();if(t[i]===']')syntax();}}
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw:raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT)throwFail(MSG.nodes);
    if(depth>DEPTH_LIMIT)throwFail(MSG.depth);
    if(v.kind==='object'){
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0]))throwFail(DUP);
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT)throwFail(MSG.arrayElements);
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY);
    const rawLines=text.split('\n');
    if(rawLines.length>LINES_LIMIT)return fail(MSG.lines);
    for(let li=0;li<rawLines.length;li++){
      let ln=rawLines[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
      if(ln.length>LINE_LIMIT)return fail(MSG.lineLength);
    }
    let mode='upper',body=text;
    const nl=text.indexOf('\n');
    if(nl>=1){
      const first=trimA(text.slice(0,nl)).toLowerCase();
      if(first==='upper'||first==='keep'){mode=first;body=text.slice(nl+1);}
    }else if(trimA(text).toLowerCase()==='upper'||trimA(text).toLowerCase()==='keep'){
      return fail(EMPTY);
    }
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    lexicalDepth(body);
    const root=makeParser(body);
    const counter={nodes:0,arrayElements:0};
    scan(root,1,counter);
    if(root.kind!=='object')return fail(NON_OBJECT);
    const counts={objects:0,arrays:0,numbers:0,booleans:0,strings:0,nulls:0};
    const leaves=[];
    function walk(v,fp,jp){
      if(v.kind==='object'){
        counts.objects++;
        for(const pair of v.pairs){
          const k=pair[0];
          walk(pair[1],fp===''?k:fp+'_'+k,keyPath(jp,k));
        }
      }else if(v.kind==='array'){
        counts.arrays++;
        for(let idx=0;idx<v.items.length;idx++){
          const i=idx;
          walk(v.items[idx],fp===''?String(i):fp+'_'+String(i),jp+'['+i+']');
        }
      }else if(v.kind==='number'){
        counts.numbers++;leaves.push([fp,jp,'number',v.raw]);
      }else if(v.kind==='boolean'){
        counts.booleans++;leaves.push([fp,jp,'boolean',v.value?'true':'false']);
      }else if(v.kind==='null'){
        counts.nulls++;leaves.push([fp,jp,'null','""']);
      }else{
        counts.strings++;leaves.push([fp,jp,'string',envQuote(v.value)]);
      }
    }
    walk(root,'','$');
    if(!leaves.length)return fail(EMPTY_OBJECT);
    if(leaves.length>VARS_LIMIT)return fail(MSG.vars);
    const seen=new Map(),rows=[],out=[];
    for(let idx=0;idx<leaves.length;idx++){
      const fp=leaves[idx][0],jp=leaves[idx][1],st=leaves[idx][2],val=leaves[idx][3];
      const k=normKey(fp,mode);
      if(k==='')return fail(KEY_EMPTY);
      if(seen.has(k))return fail('失败：键「'+k+'」冲突（'+seen.get(k)+' 与 '+jp+' 扁平化后同名）');
      seen.set(k,jp);
      out.push(k+'='+val);
      rows.push({rowId:'V'+String(idx+1).padStart(5,'0'),path:jp,key:k,sourceType:st,envValue:val,line:idx+1});
    }
    const raw=out.join('\n')+'\n\n共 '+rows.length+' 个变量';
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const stats={status:'ok',mode:mode,lines:raw.split('\n').length,vars:rows.length,numbers:counts.numbers,booleans:counts.booleans,strings:counts.strings,nulls:counts.nulls,objects:counts.objects,arrays:counts.arrays,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,vars:VARS_LIMIT,output:OUTPUT_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT}};
    const result=new String(raw);result.__xnToenv={stats:stats,rows:rows};return result;
  }catch(e){
    if(e&&e.__failMsg)return fail(e.__failMsg);
    return fail(SYNTAX);
  }
}
function envJx(s){
  const INPUT_LIMIT=1000000,LINE_LIMIT=100000,LINES_LIMIT=25000,VARS_LIMIT=20000,OUTPUT_LIMIT=800000;
  const EMPTY='请输入 .env 内容（KEY=VALUE，# 注释）';
  const NO_VARS='未解析到变量（格式：KEY=VALUE）';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',lineLength:'单行过长：最多支持 100000 个字符',lines:'行数过多：最多支持 25000 行',vars:'变量过多：最多支持 20000 个变量',output:'输出过大：最多支持 800000 个输出字符'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function throwFail(msg){throw {__failMsg:msg};}
  function quote(str){
    const short={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};
    let out='"';
    for(let z=0;z<str.length;z++){
      const ch=str[z],code=str.charCodeAt(z);
      if(Object.prototype.hasOwnProperty.call(short,ch)){out+=short[ch];continue;}
      if(code<0x20){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      if(code>=0xD800&&code<=0xDBFF){
        const next=z+1<str.length?str.charCodeAt(z+1):0;
        if(next>=0xDC00&&next<=0xDFFF){out+=ch+str[z+1];z++;continue;}
        out+='\\u'+code.toString(16).padStart(4,'0');continue;
      }
      if(code>=0xDC00&&code<=0xDFFF){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      out+=ch;
    }
    return out+'"';
  }
  function trimA(t){return t.replace(/^[ \t\r]+|[ \t\r]+$/g,'');}
  function canonDecimal(v){
    const neg=v.startsWith('-');const body=neg?v.slice(1):v;const parts=body.split('.');
    let frac=(parts[1]||'').replace(/0+$/,'');const int=parts[0];
    if(!frac)return '0';
    return (neg?'-':'')+int+'.'+frac;
  }
  function inferValue(v,mode){
    if(mode==='string')return {kind:'string',value:v};
    if(v==='true')return {kind:'boolean',value:true};
    if(v==='false')return {kind:'boolean',value:false};
    if(/^-?(?:0|[1-9]\d*)$/.test(v)){
      if(v==='-0')return {kind:'string',value:v};
      try{const b=BigInt(v);if(b<=9007199254740991n&&b>=-9007199254740991n)return {kind:'number',raw:v};}catch(e){}
      return {kind:'string',value:v};
    }
    if(/^-?(?:0|[1-9]\d*)\.\d+$/.test(v)){
      const canon=canonDecimal(v);
      const digits=canon.replace(/^-/,'').replace('.','').replace(/^0+/,'').length;
      if(canon===v&&digits<=15)return {kind:'number',raw:v};
    }
    return {kind:'string',value:v};
  }
  function scalarJson(node){
    if(node.kind==='string')return quote(node.value);
    if(node.kind==='number')return node.raw;
    return node.value?'true':'false';
  }
  function serialize(entries){
    const pad='  ';
    return '{\n'+entries.map(e=>pad+quote(e.key)+': '+scalarJson(e.node)).join(',\n')+'\n}';
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    let infer='auto',body=text;
    const nl=text.indexOf('\n');
    if(nl>0){
      const cand=trimA(text.slice(0,nl)).toLowerCase();
      if(cand==='auto'||cand==='string'){infer=cand;body=text.slice(nl+1);}
    }else if(/^[ \t\r]*(?:auto|string)[ \t\r]*$/i.test(text))return fail(EMPTY);
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    const lines=body.split('\n').map(ln=>ln.endsWith('\r')?ln.slice(0,-1):ln);
    if(lines.length>LINES_LIMIT)return fail(MSG.lines);
    for(const ln of lines){if(ln.length>LINE_LIMIT)return fail(MSG.lineLength);}
    const entries=[],seen=new Map(),bad=[],quotes=[],dups=[];
    let comments=0,exportLines=0,numbers=0,booleans=0,strings=0;
    for(let idx=0;idx<lines.length;idx++){
      const ln=idx+1;let t=trimA(lines[idx]);
      if(t==='')continue;
      if(t[0]==='#'){comments++;continue;}
      if(/^export[ \t]+/i.test(t)){t=t.replace(/^export[ \t]+/i,'');exportLines++;}
      const eq=t.indexOf('=');
      if(eq<1){bad.push(ln);continue;}
      const key=trimA(t.slice(0,eq));
      if(!key){bad.push(ln);continue;}
      let val=trimA(t.slice(eq+1));
      if(val[0]==='"'||val[0]==="'"){
        const q=val[0];let j=1,close=-1;
        while(j<val.length){
          const c=val[j];
          if(q==='"'&&c==='\\'){j+=2;continue;}
          if(c===q){close=j;break;}
          j++;
        }
        if(close<0){quotes.push(ln);continue;}
        const rest=trimA(val.slice(close+1));
        if(rest&&rest[0]!=='#'){bad.push(ln);continue;}
        let inner=val.slice(1,close);
        if(q==='"'){
          let out='',z=0;const esc={n:'\n',r:'\r',t:'\t','"':'"','\\':'\\'};
          while(z<inner.length){
            const c=inner[z];
            if(c==='\\'&&z+1<inner.length){
              const e=inner[z+1];
              if(Object.prototype.hasOwnProperty.call(esc,e)){out+=esc[e];z+=2;continue;}
              out+='\\'+e;z+=2;continue;
            }
            out+=c;z++;
          }
          val=out;
        }else val=inner;
      }else{
        const m=/\s#/.exec(val);
        if(m)val=trimA(val.slice(0,m.index));
      }
      if(seen.has(key)){dups.push([key,seen.get(key),ln]);continue;}
      seen.set(key,ln);
      const node=inferValue(val,infer);
      if(node.kind==='number')numbers++;else if(node.kind==='boolean')booleans++;else strings++;
      entries.push({key:key,node:node,line:ln});
    }
    if(bad.length)return fail('失败：第 '+bad.slice(0,5).join('、')+' 行不是 KEY=VALUE（应形如 KEY=VALUE）');
    if(quotes.length)return fail('失败：第 '+quotes.slice(0,5).join('、')+' 行引号未闭合');
    if(dups.length){const d=dups[0];return fail('失败：键名重复：'+d[0]+'（第 '+d[1]+' 行与第 '+d[2]+' 行）');}
    if(entries.length>VARS_LIMIT)return fail(MSG.vars);
    if(!entries.length)return fail(NO_VARS);
    const raw=serialize(entries)+'\n\n共 '+entries.length+' 个变量';
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const stats={status:'ok',infer:infer,lines:raw.split('\n').length,vars:entries.length,numbers:numbers,booleans:booleans,strings:strings,exportLines:exportLines,comments:comments,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,vars:VARS_LIMIT,output:OUTPUT_LIMIT}};
    const rows=entries.map((e,i)=>({rowId:'V'+String(i+1).padStart(5,'0'),key:e.key,jsonType:e.node.kind,value:scalarJson(e.node),line:e.line}));
    const result=new String(raw);result.__xnFromenv={stats:stats,rows:rows};return result;
  }catch(e){
    if(e&&e.__failMsg)return fail(e.__failMsg);
    return fail(EMPTY);
  }
}
function yamlDocs(s){
  const LIMITS={input:1000000,docs:64,lines:25000,output:100000};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,stats,rows)=>{const out=new String(raw);out.__xnYDocs={stats,rows};return out};
  const kindOf=v=>v===null?'null':Array.isArray(v)?'list':typeof v==='object'?'object':typeof v;
  const keysSummary=keys=>!keys.length?'':keys.slice(0,6).join('、')+(keys.length>6?' 等 '+keys.length+' 个':'');
  let src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  src=src.replace(/^\uFEFF/,'');
  if(!src.trim())return fail('粘贴 YAML，按 --- 拆分多文档');
  let mode='summary',body=src;
  const nl=src.indexOf('\n');
  if(nl>0){const m=src.slice(0,nl).trim().toLowerCase().match(/^(summary|detail)$/);if(m){mode=m[1];body=src.slice(nl+1)}}
  else if(/^(summary|detail)$/i.test(src.trim()))return fail('粘贴 YAML，按 --- 拆分多文档');
  if(body.charAt(0)==='\uFEFF')body=body.slice(1);
  if(!body.trim())return fail('粘贴 YAML，按 --- 拆分多文档');
  const bodyLines=body.split(/\r?\n/);
  if(bodyLines.length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const blank=t=>t.split(/\r?\n/).every(x=>!x.trim()||x.trim().charAt(0)==='#');
  const docs=[];let cur=[],start=1,hadSep=false;
  bodyLines.forEach((line,i)=>{
    if(/^[ \t]*---[ \t]*$/.test(line)){
      hadSep=true;
      const txt=cur.join('\n').trim();
      if(txt&&!blank(txt))docs.push({txt,start});
      cur=[];start=i+2;
    }else cur.push(line);
  });
  const last=cur.join('\n').trim();
  if(last&&!blank(last))docs.push({txt:last,start});
  if(!docs.length)return fail('请输入至少一个 YAML 文档（# 注释与空段会被忽略）');
  if(docs.length>LIMITS.docs)return fail('文档过多：最多支持 64 个文档');
  const badIndent=txt=>{
    const data=[];
    txt.split(/\r?\n/).forEach((l,idx)=>{
      const no=l.replace(/(^|\s)#.*$/,'');
      if(!no.trim())return;
      const ind=no.match(/^\s*/)[0].replace(/\t/g,'  ').length;
      data.push({ind,text:no.trim(),ln:idx+1});
    });
    for(let k=1;k<data.length;k++){
      if(data[k].ind>data[k-1].ind){
        const p=data[k-1].text;
        if(!/:\s*$/.test(p)&&!/^- /.test(p)&&p!=='-')return data[k].ln;
      }
    }
    return 0;
  };
  const rows=[],out=[];let totalKeys=0,maxLines=0;
  out.push((docs.length===1&&!hadSep)?('未发现多文档分隔（---），识别到 '+docs.length+' 个文档'):('共 '+docs.length+' 个文档'));
  for(let k=0;k<docs.length;k++){
    const d=docs[k],bad=badIndent(d.txt);
    if(bad)return fail('YAML 解析失败：第 '+(k+1)+' 个文档第 '+bad+' 行缩进异常，请检查缩进');
    let val;
    try{val=yamlParse(d.txt)}catch(e){return fail('YAML 解析失败：第 '+(k+1)+' 个文档无法解析')}
    const kind=kindOf(val),keys=(val&&typeof val==='object'&&!Array.isArray(val))?Object.keys(val):[];
    let name;
    if(Array.isArray(val))name='list '+val.length+' 项';
    else if(val&&typeof val==='object')name=val.name?String(val.name):'object '+keys.length+' 键';
    else if(val===null)name='null';
    else name=kind;
    const ks=keysSummary(keys);
    const lineCount=d.txt.split(/\r?\n/).length;
    totalKeys+=keys.length;maxLines=Math.max(maxLines,lineCount);
    rows.push({rowId:'D'+String(rows.length+1).padStart(5,'0'),index:k+1,start:d.start,lines:lineCount,kind,name,keys:ks});
    out.push('#'+(k+1)+' 第 '+d.start+' 行起：'+name+'｜'+lineCount+' 行');
    if(mode==='detail'&&keys.length)out.push('    键：'+ks);
  }
  const raw=out.join('\n');
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const st={status:'ok',mode,docs:docs.length,keys:totalKeys,maxLines,items:rows.length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,docs:LIMITS.docs,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,st,rows);
}
function jsonSchemaCheck(s){
  const LIMITS={input:1000000,issues:1000,output:100000};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,stats,rows)=>{const out=new String(raw);out.__xnYSchema={stats,rows};return out};
  const tsvCell=v=>String(v).replace(/\\/g,'\\\\').replace(/\t/g,'\\t').replace(/\r/g,'\\r').replace(/\n/g,'\\n');
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(!src.trim())return fail('请输入 JSON Schema（支持 type/required/enum/items 子集）');
  const parts=src.split(/^[ \t]*---[ \t]*\r?$/m);
  if(parts.length<2)return fail('格式：需要两段 JSON，Schema 与数据之间用单独一行 --- 分隔');
  const schemaText=parts[0];
  if(!schemaText.trim())return fail('请输入 JSON Schema（支持 type/required/enum/items 子集）');
  const dataText=parts.slice(1).join('\n---\n');
  if(!dataText.trim())return fail('请输入待校验的 JSON');
  const rs=jsonTryParse(schemaText);
  if(!rs.ok)return fail('Schema 解析失败：JSON 语法不正确，请检查括号、引号和逗号');
  const rd=jsonTryParse(dataText);
  if(!rd.ok)return fail('数据解析失败：JSON 语法不正确，请检查括号、引号和逗号');
  const sch=rs.val,data=rd.val,ALLOWED=['object','array','string','number','integer','boolean','null'];
  const badSchema=node=>{
    if(!node||typeof node!=='object'||Array.isArray(node))return '格式：Schema 节点需为对象（不支持布尔 Schema）';
    if(node.type!=null){
      if(Array.isArray(node.type))return '格式：Schema 的 type 仅支持单个字符串';
      if(typeof node.type!=='string'||ALLOWED.indexOf(node.type)<0)return '格式：Schema 的 type 不支持「'+String(node.type)+'」（支持 '+ALLOWED.join('/')+'）';
    }
    if(node.required!=null&&(!Array.isArray(node.required)||!node.required.every(x=>typeof x==='string')))return '格式：Schema 的 required 需为字符串数组';
    if(node.enum!=null&&!Array.isArray(node.enum))return '格式：Schema 的 enum 需为数组';
    if(node.properties!=null&&(typeof node.properties!=='object'||Array.isArray(node.properties)))return '格式：Schema 的 properties 需为对象';
    if(node.properties)for(const k of Object.keys(node.properties)){const r=badSchema(node.properties[k]);if(r)return r}
    if(node.items!=null){const r=badSchema(node.items);if(r)return r}
    return null;
  };
  const bad=badSchema(sch);
  if(bad)return fail(bad);
  const eq=(a,b)=>{
    if(a===b)return true;
    if(typeof a!==typeof b)return false;
    if(a&&b&&typeof a==='object'){
      if(Array.isArray(a)!==Array.isArray(b))return false;
      const ka=Object.keys(a),kb=Object.keys(b);
      if(ka.length!==kb.length)return false;
      return ka.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&eq(a[k],b[k]));
    }
    return false;
  };
  const errs=[];let tooMany=false;
  const add=(path,rule,message)=>{errs.push({path,rule,message});if(errs.length>LIMITS.issues)tooMany=true};
  const tv=v=>v===null?'null':Array.isArray(v)?'array':Number.isInteger(v)?'integer':typeof v;
  const walk=(node,v,p)=>{
    if(tooMany||!node||typeof node!=='object')return;
    if(node.type){
      const t=tv(v),okType=node.type==='number'?['number','integer'].includes(t):node.type===t;
      if(!okType)add(p,'type',p+' 类型应为 '+node.type+'，实际 '+t);
    }
    if(tooMany)return;
    if(node.enum&&!node.enum.some(x=>eq(x,v)))add(p,'enum',p+' 不在 enum 内');
    if(tooMany)return;
    if(node.required&&v&&typeof v==='object'&&!Array.isArray(v)){
      for(const k of node.required){if(tooMany)return;if(!Object.prototype.hasOwnProperty.call(v,k))add(p,'required',p+' 缺少必填字段 '+k)}
    }
    if(tooMany)return;
    if(node.properties&&v&&typeof v==='object'&&!Array.isArray(v)){
      for(const k of Object.keys(node.properties)){if(tooMany)return;if(Object.prototype.hasOwnProperty.call(v,k))walk(node.properties[k],v[k],p?p+'.'+k:k)}
    }
    if(tooMany)return;
    if(node.items&&Array.isArray(v)&&v.length)v.forEach((x,i)=>{if(tooMany)return;walk(node.items,x,p+'['+i+']')});
  };
  walk(sch,data,'$');
  if(tooMany)return fail('问题过多：最多支持 1000 项');
  const issues=errs.length,rows=[],out=[];
  if(issues===0){
    const msg='✓ 校验通过（type/required/enum 子集）';out.push(msg);
    rows.push({rowId:'S00001',index:0,path:'$',rule:'pass',message:msg});
  }else{
    out.push('校验未通过 '+issues+' 项：');
    const shown=Math.min(issues,20);
    for(let i=0;i<shown;i++){const e=errs[i];out.push('- '+e.message);rows.push({rowId:'S'+String(rows.length+1).padStart(5,'0'),index:i+1,path:e.path,rule:e.rule,message:e.message})}
    if(issues>20){const suffix='其余 '+(issues-20)+' 项省略';out.push('… '+suffix);rows.push({rowId:'S'+String(rows.length+1).padStart(5,'0'),index:21,path:'…',rule:'overflow',message:suffix})}
  }
  const raw=out.join('\n');
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const st={status:'ok',pass:issues===0,issues,items:rows.length,schemaChars:schemaText.length,dataChars:dataText.length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,issues:LIMITS.issues,output:LIMITS.output}};
  return ok(raw,st,rows);
}
function propsJx(s){
  const INPUT_LIMIT=1000000,LINE_LIMIT=100000,LINES_LIMIT=25000,VARS_LIMIT=20000,OUTPUT_LIMIT=800000;
  const NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000;
  const EMPTY='粘贴 .properties（key=value）或 JSON 对象';
  const NON_OBJECT='请输入 JSON 对象（不支持数组或标量根）';
  const EMPTY_OBJECT='格式：对象为空，没有可导出的属性';
  const NO_PROPS='未解析到键值项（格式：key=value）';
  const SYNTAX='JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',lineLength:'单行过长：最多支持 100000 个字符',lines:'行数过多：最多支持 25000 行',vars:'变量过多：最多支持 20000 个变量',output:'输出过大：最多支持 800000 个输出字符',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function throwFail(msg){throw {__failMsg:msg};}
  function trimA(t){return t.replace(/^[ \t\r]+|[ \t\r]+$/g,'');}
  function quote(str){
    const short={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};
    let out='"';
    for(let z=0;z<str.length;z++){
      const ch=str[z],code=str.charCodeAt(z);
      if(Object.prototype.hasOwnProperty.call(short,ch)){out+=short[ch];continue;}
      if(code<0x20){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      if(code>=0xD800&&code<=0xDBFF){
        const next=z+1<str.length?str.charCodeAt(z+1):0;
        if(next>=0xDC00&&next<=0xDFFF){out+=ch+str[z+1];z++;continue;}
        out+='\\u'+code.toString(16).padStart(4,'0');continue;
      }
      if(code>=0xDC00&&code<=0xDFFF){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      out+=ch;
    }
    return out+'"';
  }
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)throwFail(MSG.depth);}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>throwFail(SYNTAX);
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++;};
    function parseString(){
      i++;let out='';
      while(i<n){
        const ch=t[i],code=t.charCodeAt(i);
        if(ch==='"'){i++;return out;}
        if(code<0x20)syntax();
        if(ch!=='\\'){out+=ch;i++;continue;}
        i++;
        if(i>=n)syntax();
        const e=t[i];i++;
        if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
        if(e!=='u')syntax();
        if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(t.slice(i,i+4)))syntax();
        out+=String.fromCharCode(parseInt(t.slice(i,i+4),16));
        i+=4;
      }
      syntax();
    }
    function parseValue(){
      ws();if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){i++;const pairs=[];ws();if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){ws();if(i>=n||t[i]!=='"')syntax();const key=parseString();ws();if(t[i]!==':')syntax();i++;const val=parseValue();pairs.push([key,val]);ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}if(t[i]!==',')syntax();i++;ws();if(t[i]==='}')syntax();}}
      if(ch==='['){i++;const items=[];ws();if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){items.push(parseValue());ws();if(t[i]===']'){i++;return {kind:'array',items:items};}if(t[i]!==',')syntax();i++;ws();if(t[i]===']')syntax();}}
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw:raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT)throwFail(MSG.nodes);
    if(depth>DEPTH_LIMIT)throwFail(MSG.depth);
    if(v.kind==='object'){
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0]))throwFail(DUP);
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT)throwFail(MSG.arrayElements);
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY);
    const rawLines=text.split('\n');
    if(rawLines.length>LINES_LIMIT)return fail(MSG.lines);
    for(let li=0;li<rawLines.length;li++){
      let ln=rawLines[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
      if(ln.length>LINE_LIMIT)return fail(MSG.lineLength);
    }
    let dirRaw='auto',body=text;
    const nl=text.indexOf('\n');
    if(nl>=1){
      const first=trimA(text.slice(0,nl)).toLowerCase();
      if(first==='auto'||first==='tojson'||first==='toprops'){dirRaw=first;body=text.slice(nl+1);}
    }else if(trimA(text).toLowerCase()==='auto'||trimA(text).toLowerCase()==='tojson'||trimA(text).toLowerCase()==='toprops'){
      return fail(EMPTY);
    }
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    const direction=(dirRaw==='toprops'||(dirRaw==='auto'&&body.trim().startsWith('{'))) ? 'toprops' : 'tojson';
    if(direction==='tojson'){
      const bad=[],keyEmpty=[];let dup=null;const seen=new Map(),items=[];
      const rows=body.split('\n');
      for(let li=0;li<rows.length;li++){
        let ln=rows[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
        const l=trimA(ln);if(!l||l.charAt(0)==='#'||l.charAt(0)==='!')continue;
        const eq=l.indexOf('='),col=l.indexOf(':');
        let pos=-1;
        if(eq>=0&&col>=0)pos=Math.min(eq,col);else if(eq>=0)pos=eq;else if(col>=0)pos=col;
        if(pos<0){bad.push(li+1);continue;}
        const key=trimA(l.slice(0,pos)),val=trimA(l.slice(pos+1));
        if(key===''){keyEmpty.push(li+1);continue;}
        if(seen.has(key)){if(!dup)dup={key:key,l1:seen.get(key),l2:li+1};continue;}
        seen.set(key,li+1);
        let type,lit;
        if(/^(true|false)$/i.test(val)){type='boolean';lit=val.toLowerCase()==='true'?'true':'false';}
        else if(/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/.test(val)){type='number';lit=val;}
        else {type='string';lit=quote(val);}
        items.push({key:key,type:type,lit:lit,val:val,line:li+1});
      }
      if(bad.length)return fail('失败：第 '+bad.slice(0,5).join('、')+' 行缺少 = 或 :');
      if(keyEmpty.length)return fail('失败：第 '+keyEmpty.slice(0,5).join('、')+' 行键名为空');
      if(dup)return fail('失败：键名重复：'+dup.key+'（第 '+dup.l1+' 行与第 '+dup.l2+' 行）');
      if(items.length>VARS_LIMIT)return fail(MSG.vars);
      if(!items.length)return fail(NO_PROPS);
      const out=['{'];let numbers=0,booleans=0,strings=0;
      for(let idx=0;idx<items.length;idx++){
        const it=items[idx];
        out.push('  '+quote(it.key)+': '+it.lit+(idx<items.length-1?',':''));
        if(it.type==='number')numbers++;else if(it.type==='boolean')booleans++;else strings++;
      }
      out.push('}');
      const raw=out.join('\n')+'\n\n共 '+items.length+' 项';
      if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
      const rowsOut=[];
      for(let idx=0;idx<items.length;idx++){
        const it=items[idx];
        rowsOut.push({rowId:'R'+String(idx+1).padStart(5,'0'),key:it.key,type:it.type,value:it.lit,line:it.line});
      }
      const stats={status:'ok',direction:'tojson',lines:raw.split('\n').length,items:items.length,numbers:numbers,booleans:booleans,strings:strings,nulls:0,objects:1,arrays:0,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,vars:VARS_LIMIT,output:OUTPUT_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT}};
      const result=new String(raw);result.__xnProps={stats:stats,rows:rowsOut};return result;
    }
    lexicalDepth(body);
    const root=makeParser(body);
    const counter={nodes:0,arrayElements:0};
    scan(root,1,counter);
    if(root.kind!=='object')return fail(NON_OBJECT);
    const counts={objects:0,arrays:0,numbers:0,booleans:0,strings:0,nulls:0};
    const leaves=[];
    function walk(v,fp){
      if(v.kind==='object'){
        counts.objects++;
        for(const pair of v.pairs){const k=pair[0];walk(pair[1],fp===''?k:fp+'.'+k);}
      }else if(v.kind==='array'){
        counts.arrays++;
        for(let idx=0;idx<v.items.length;idx++){const i=idx;walk(v.items[idx],fp===''?String(i):fp+'.'+String(i));}
      }else if(v.kind==='number'){counts.numbers++;leaves.push([fp,'number',v.raw]);}
      else if(v.kind==='boolean'){counts.booleans++;leaves.push([fp,'boolean',v.value?'true':'false']);}
      else if(v.kind==='null'){counts.nulls++;leaves.push([fp,'null','null']);}
      else {counts.strings++;leaves.push([fp,'string',v.value]);}
    }
    walk(root,'');
    if(!leaves.length)return fail(EMPTY_OBJECT);
    if(leaves.length>VARS_LIMIT)return fail(MSG.vars);
    const out=[],rowsOut=[];
    for(let idx=0;idx<leaves.length;idx++){
      const fp=leaves[idx][0],type=leaves[idx][1],val=leaves[idx][2];
      const key=fp===''?'key':fp;
      out.push(key+'='+val);
      rowsOut.push({rowId:'R'+String(idx+1).padStart(5,'0'),key:key,type:type,value:val,line:idx+1});
    }
    const raw=out.join('\n')+'\n\n共 '+rowsOut.length+' 项';
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const stats={status:'ok',direction:'toprops',lines:raw.split('\n').length,items:rowsOut.length,numbers:counts.numbers,booleans:counts.booleans,strings:counts.strings,nulls:counts.nulls,objects:counts.objects,arrays:counts.arrays,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,vars:VARS_LIMIT,output:OUTPUT_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT}};
    const result=new String(raw);result.__xnProps={stats:stats,rows:rowsOut};return result;
  }catch(e){
    if(e&&e.__failMsg)return fail(e.__failMsg);
    return fail(SYNTAX);
  }
}
function jsonStats(s){
  const LIMITS={input:1000000,depth:64};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,stats,rows)=>{const out=new String(raw);out.__xnYStats={stats,rows};return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(!src.trim())return fail('请输入 JSON（对象/数组/标量）');
  const r=jsonTryParse(src);
  if(!r.ok)return fail('JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号');
  const o=r.val;
  let keys=0,arrs=0,leaves=0,maxD=0,tooDeep=false;
  const walk=(v,d)=>{
    if(tooDeep)return;
    if(d>maxD)maxD=d;
    if(maxD>LIMITS.depth){tooDeep=true;return}
    if(Array.isArray(v)){arrs++;for(const x of v){walk(x,d+1);if(tooDeep)return}return}
    if(v&&typeof v==='object'){const ks=Object.keys(v);keys+=ks.length;for(const k of ks){walk(v[k],d+1);if(tooDeep)return}return}
    leaves++;
  };
  walk(o,1);
  if(tooDeep)return fail('JSON 嵌套过深：最多支持 64 层');
  const topType=o===null?'null':Array.isArray(o)?'array':typeof o;
  const topCount=Array.isArray(o)?o.length:(o&&typeof o==='object'?Object.keys(o).length:0);
  const bytes=new TextEncoder().encode(src).length;
  const kb=(bytes/1024).toFixed(2);
  const m2=Array.isArray(o)?'顶层元素':'顶层键';
  const note2=Array.isArray(o)?'数组元素数':(o&&typeof o==='object'?'对象顶层键数':'标量计 0');
  const specs=[
    ['顶层类型',topType,'—','顶层类型'],
    [m2,String(topCount),'个',note2],
    ['键总数',String(keys),'个','所有对象键合计（递归）'],
    ['数组个数',String(arrs),'个','数组节点个数'],
    ['叶子值',String(leaves),'个','非对象/数组的值'],
    ['最大深度',String(maxD),'层','根节点计 1 层'],
    ['原文字节',bytes+'（'+kb+' KB）','字节','UTF-8 原文字节与 KB']
  ];
  const rows=specs.map((x,i)=>({rowId:'T'+String(i+1).padStart(5,'0'),metric:x[0],value:x[1],unit:x[2],note:x[3]}));
  const raw=rows.map(x=>x.metric+': '+x.value).join('\n');
  const stats={status:'ok',topType,topCount,keys,arrays:arrs,leaves,maxDepth:maxD,bytes,kb,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,depth:LIMITS.depth}};
  return ok(raw,stats,rows);
}
function jsonPtr(s){
  const LIMITS={input:1000000,pointer:10000,json:500000,steps:64,output:100000};
  const KIND_OF=v=>v===null?'null':Array.isArray(v)?'array':typeof v==='object'?'object':typeof v;
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,stats,rows)=>{const out=new String(raw);out.__xnYPtr={stats,rows};return out};
  const tsvCell=v=>String(v).replace(/\\/g,'\\\\').replace(/\t/g,'\\t').replace(/\r/g,'\\r').replace(/\n/g,'\\n');
  let src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  src=src.replace(/^\uFEFF/,'');
  if(!src.trim())return fail('请输入路径或 JSON（首行写 JSON Pointer，如 /a/0/b）');
  const nl=src.indexOf('\n');
  if(nl<0)return fail('格式：第 1 行写 JSON Pointer（如 /a/0/b），其后粘贴 JSON');
  const ptr=src.slice(0,nl).trim();
  const body=src.slice(nl+1);
  if(!body.trim())return fail('请输入 JSON 文本');
  if(ptr.length>LIMITS.pointer)return fail('路径过长：最多支持 10000 个路径字符');
  if(body.length>LIMITS.json)return fail('JSON 过长：最多支持 500000 个 JSON 字符');
  const parsed=jsonTryParse(body);
  if(!parsed.ok)return fail('JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号');
  const doc=parsed.val;
  const rawOf=v=>JSON.stringify(v,null,2);
  const emit=(raw,stats,rows)=>{
    if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
    const st={status:'ok',pointer:stats.pointer,resultKind:stats.resultKind,steps:stats.steps,items:rows.length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,pointer:LIMITS.pointer,json:LIMITS.json,steps:LIMITS.steps,output:LIMITS.output}};
    return ok(raw,st,rows);
  };
  if(!ptr||ptr==='/'){
    const raw=rawOf(doc);
    const rows=[{rowId:'P00001',step:0,raw:'(根)',decoded:'(根)',path:'/',kind:KIND_OF(doc)}];
    return emit(raw,{pointer:'/',resultKind:KIND_OF(doc),steps:0},rows);
  }
  if(ptr.charAt(0)!=='/')return fail('格式：路径需以 / 开头（如 /a/b）');
  for(let j=0;j<ptr.length;j++){
    if(ptr.charAt(j)==='~'){
      const nx=ptr.charAt(j+1);
      if(nx!=='0'&&nx!=='1')return fail('格式：路径「'+ptr+'」含非法转义（仅支持 ~0 / ~1）');
      j++;
    }
  }
  const rawSegs=ptr.slice(1).split('/');
  const segs=[];
  for(let j=0;j<rawSegs.length;j++){
    const dec=rawSegs[j].replace(/~1/g,'/').replace(/~0/g,'~');
    if(dec==='')return fail('格式：路径「'+ptr+'」含空段（如 /a//b）');
    segs.push(dec);
  }
  if(segs.length>LIMITS.steps)return fail('路径过深：最多支持 64 层路径');
  let cur=doc,cum='';
  const rows=[];
  for(let k=0;k<segs.length;k++){
    const seg=segs[k],rawSeg=rawSegs[k],prev=segs[k-1];
    if(cur===null||cur===undefined)return fail(k===0?'失败：根文档为 null，无法继续':'失败：路径「'+ptr+'」在「'+prev+'」处为 null，无法继续');
    if(Array.isArray(cur)){
      if(!/^\d+$/.test(seg))return fail('失败：路径「'+ptr+'」第 '+(k+1)+' 段需为数组下标');
      if(seg.length>1&&seg.charAt(0)==='0')return fail('失败：数组下标格式错误：路径「'+ptr+'」第 '+(k+1)+' 段「'+seg+'」不能有前导零');
      const idx=+seg;
      if(idx>=cur.length)return fail('失败：数组下标越界：'+ptr+'（第 '+(k+1)+' 段「'+seg+'」≥ 长度 '+cur.length+'）');
      cur=cur[idx];
    }else if(typeof cur==='object'){
      if(!Object.prototype.hasOwnProperty.call(cur,seg))return fail('失败：未命中：'+ptr+'（缺少「'+seg+'」）');
      cur=cur[seg];
    }else{
      return fail('失败：路径「'+ptr+'」在「'+seg+'」处无法继续（父级不是对象或数组）');
    }
    cum+='/'+seg.replace(/~/g,'~0').replace(/\//g,'~1');
    rows.push({rowId:'P'+String(rows.length+1).padStart(5,'0'),step:k+1,raw:rawSeg,decoded:seg,path:cum,kind:KIND_OF(cur)});
  }
  const raw=rawOf(cur);
  return emit(raw,{pointer:ptr,resultKind:KIND_OF(cur),steps:segs.length},rows);
}
function jsonKeysort(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYKeysort=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  let t=src, dir=1, mode='asc';
  if(!t.trim())return fail('请输入 JSON 内容');
  const nl=t.indexOf('\n');
  if(nl>=0){
    const head=t.slice(0,nl).trim().toLowerCase();
    if(head==='asc'||head==='desc'){if(head==='desc'){dir=-1;mode='desc'}t=t.slice(nl+1)}
    else if(/^[a-z]+$/.test(head))return fail('格式：首行只能写 asc 或 desc（也可省略）');
  }else if(/^(asc|desc)$/i.test(t.trim()))return fail('请输入 JSON 内容');
  if(!t.trim())return fail('请输入 JSON 内容');
  function jsonErrPos(text){
    let i=0;const n=text.length;
    const mk=()=>{const before=text.slice(0,i);const ln=before.split('\n').length;const col=i-before.lastIndexOf('\n');return {ln,col}};
    const isDigit=c=>c>='0'&&c<='9';
    const ws=()=>{while(i<n&&/\s/.test(text[i]))i++};
    const str=()=>{i++;while(i<n){const ch=text[i];if(ch==='\\'){i+=2;continue}if(ch==='"'){i++;return}if(ch==='\n'||ch==='\r')throw mk();i++}throw mk()};
    const num=()=>{if(text[i]==='-')i++;if(i>=n)throw mk();if(text[i]==='0'){i++}else if(isDigit(text[i])){i++;while(i<n&&isDigit(text[i]))i++}else throw mk();if(text[i]==='.'){i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}if(text[i]==='e'||text[i]==='E'){i++;if(text[i]==='+'||text[i]==='-')i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}};
    const val=()=>{
      ws();if(i>=n)throw mk();const c=text[i];
      if(c==='{'){i++;ws();if(text[i]==='}'){i++;return}while(true){ws();if(text[i]!=='"')throw mk();str();ws();if(text[i]!==':')throw mk();i++;val();ws();if(text[i]===','){i++;ws();if(text[i]==='}')throw mk();continue}if(text[i]==='}'){i++;return}throw mk()}}
      if(c==='['){i++;ws();if(text[i]===']'){i++;return}while(true){val();ws();if(text[i]===','){i++;ws();if(text[i]===']')throw mk();continue}if(text[i]===']'){i++;return}throw mk()}}
      if(c==='"'){str();return}
      if(c==='-'||isDigit(c)){num();return}
      if(text.startsWith('true',i)){i+=4;return}
      if(text.startsWith('false',i)){i+=5;return}
      if(text.startsWith('null',i)){i+=4;return}
      throw mk();
    };
    try{val();ws();if(i<n)throw mk();return {ln:1,col:1}}catch(e){return e&&e.ln?e:{ln:1,col:1}}
  }
  let val;
  try{val=JSON.parse(t)}catch(e){
    const pos=jsonErrPos(t);
    return fail('请输入有效 JSON：第 '+pos.ln+' 行第 '+pos.col+' 列，JSON 语法不正确，请检查括号、引号和逗号');
  }
  const rowsAll=[];let objects=0;
  const IDENT=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  const keyText=k=>IDENT.test(k)?k:'['+JSON.stringify(k)+']';
  const childPath=(parent,k)=>{const part=keyText(k);return parent===''?part:(part.charAt(0)==='['?parent+part:parent+'.'+part)};
  function sortVal(v,path){
    if(Array.isArray(v))return v.map((x,idx)=>sortVal(x,(path||'')+'['+idx+']'));
    if(v&&typeof v==='object'){
      const before=Object.keys(v);
      if(!before.length)return Object.create(null);
      objects++;
      const after=before.slice().sort();
      if(dir<0)after.reverse();
      rowsAll.push({path:path===''?'(root)':path,before:before.join(', '),after:after.join(', ')});
      const out=Object.create(null);
      for(let k=0;k<after.length;k++){const key=after[k];out[key]=sortVal(v[key],childPath(path,key))}
      return out;
    }
    return v;
  }
  const sorted=sortVal(val,'');
  const raw=JSON.stringify(sorted,null,2);
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const rows=[];let overflow=false;
  for(let i=0;i<rowsAll.length;i++){
    if(rows.length<50){const r=rowsAll[i];rows.push({rowId:'K'+String(rows.length+1).padStart(5,'0'),path:r.path,before:r.before,after:r.after})}
    else overflow=true;
  }
  if(overflow)rows.push({rowId:'K'+String(rows.length+1).padStart(5,'0'),path:'…',before:'—',after:'—'});
  const st={status:'ok',mode,objects,items:rows.length,outputLines:raw.split('\n').length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}

// ===== 开发速查（HTTP / MIME / Cron / Git / 端口）=====
const HTTP_CODES={200:'OK',201:'Created',204:'No Content',301:'Moved Permanently',302:'Found',304:'Not Modified',307:'Temporary Redirect',308:'Permanent Redirect',400:'Bad Request',401:'Unauthorized',403:'Forbidden',404:'Not Found',405:'Method Not Allowed',408:'Request Timeout',409:'Conflict',410:'Gone',413:'Payload Too Large',415:'Unsupported Media Type',422:'Unprocessable Entity',429:'Too Many Requests',500:'Internal Server Error',501:'Not Implemented',502:'Bad Gateway',503:'Service Unavailable',504:'Gateway Timeout'};
function httpStatus(s){
  const t=s.trim();if(!t)return '输入状态码（如 404）或关键词（如 not found）';
  if(/^\d{3}$/.test(t))return t+' '+(HTTP_CODES[t]||'（未收录）')+(t>=200&&t<300?'｜成功':t>=300&&t<400?'｜重定向':t>=400&&t<500?'｜客户端错误':'｜服务端错误');
  const hit=Object.keys(HTTP_CODES).filter(k=>HTTP_CODES[k].toLowerCase().includes(t.toLowerCase()));
  return hit.length?hit.map(k=>k+' '+HTTP_CODES[k]).join('\n'):'未找到，试试 404 / timeout / unauthorized';
}
const MIME_MAP={json:'application/json',js:'text/javascript',mjs:'text/javascript',ts:'text/typescript',html:'text/html',css:'text/css',txt:'text/plain',md:'text/markdown',csv:'text/csv',xml:'application/xml',yaml:'application/yaml',yml:'application/yaml',pdf:'application/pdf',zip:'application/zip',gz:'application/gzip',tar:'application/x-tar',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',ico:'image/x-icon',mp3:'audio/mpeg',wav:'audio/wav',mp4:'video/mp4',webm:'video/webm',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',wasm:'application/wasm',exe:'application/octet-stream'};
function mimeType(s){
  const t=s.trim().toLowerCase().replace(/^\./,'');if(!t)return '输入扩展名（如 json）或 MIME（如 application/json）';
  if(t.includes('/')){const hit=Object.keys(MIME_MAP).filter(k=>MIME_MAP[k]===t);return hit.length?t+' → '+hit.map(x=>'.'+x).join(' / '):'未收录该 MIME'}
  return '.'+t+' → '+(MIME_MAP[t]||'（未收录）')
}
function cronPart(v,unit,lo,hi){
  if(v==='*')return '每'+unit;
  if(/^\*\/\d+$/.test(v))return '每 '+v.slice(2)+' '+unit;
  if(/^\d+$/.test(v))return v+' '+unit;
  if(/^\d+-\d+$/.test(v))return v.replace('-',' 到 ')+' '+unit;
  if(v.includes(','))return v.split(',').join('、')+' '+unit;
  return v;
}
function cronExplain(s){
  const p=s.trim().split(/\s+/);
  if(p.length!==5)return '格式：分 时 日 月 周，如 */15 9-18 * * 1-5';
  const names=['分','时','日','月','周'];
  const out=p.map((v,i)=>names[i]+'：'+cronPart(v,names[i],0,0));
  return out.join('\n')+'\n提示：周字段 0/7 均为周日；本工具只解释，不计算下次运行时间'
}
const GIT_MAP={撤销:['git restore <file>  # 丢弃工作区修改','git restore --staged <file>  # 取消暂存','git revert <commit>  # 反向提交（安全）'],回滚:['git revert <commit>','git reset --soft <commit>  # 保留改动','git reset --hard <commit>  # 丢弃改动（危险）'],分支:['git switch -c <name>','git branch -a','git switch <name>'],合并:['git merge <branch>','git rebase <branch>','git merge --abort'],查看:['git log --oneline --graph','git status -sb','git diff --stat'],标签:['git tag v1.0.0','git push origin --tags'],暂存:['git stash push -m "msg"','git stash list','git stash pop']};
function gitHelp(s){
  const t=s.trim();if(!t)return '输入关键词：撤销 / 回滚 / 分支 / 合并 / 查看 / 标签 / 暂存';
  const hit=Object.keys(GIT_MAP).find(k=>t.includes(k));
  return hit?GIT_MAP[hit].join('\n'):'未收录，试试：撤销 / 回滚 / 分支 / 合并 / 查看 / 标签 / 暂存'
}
const PORTS={20:'FTP 数据',21:'FTP 控制',22:'SSH',23:'Telnet',25:'SMTP',53:'DNS',67:'DHCP',80:'HTTP',110:'POP3',123:'NTP',143:'IMAP',161:'SNMP',443:'HTTPS',445:'SMB',465:'SMTPS',587:'SMTP 提交',993:'IMAPS',995:'POP3S',1433:'SQL Server',1521:'Oracle',3306:'MySQL',5432:'PostgreSQL',6379:'Redis',8080:'HTTP 备用',8443:'HTTPS 备用',9200:'Elasticsearch',27017:'MongoDB'};
function portLookup(s){
  const t=s.trim();if(!t)return '输入端口号（如 443）或服务名（如 redis）';
  if(/^\d+$/.test(t))return t+' → '+(PORTS[t]||'（未收录）');
  const hit=Object.keys(PORTS).filter(k=>PORTS[k].toLowerCase().includes(t.toLowerCase()));
  return hit.length?hit.map(k=>k+' → '+PORTS[k]).join('\n'):'未收录该服务'
}
function jwtDecode(s){
  const t=String(s).trim().replace(/^Bearer\s+/i,'');
  const parts=t.split('.');
  if(parts.length!==3)return '格式：JWT 三段（header.payload.signature）';
  const dec=x=>{
    const b=x.replace(/-/g,'+').replace(/_/g,'/');
    const pad=b+'='.repeat((4-b.length%4)%4);
    try{return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(pad),c=>c.charCodeAt(0))))}catch(e){return null}
  };
  const h=dec(parts[0]),p=dec(parts[1]);
  if(!h||!p)return '✗ 无法解码（需为合法 Base64URL JSON）';
  const out=['Header: '+JSON.stringify(h),'Payload: '+JSON.stringify(p,null,2)];
  if(p.exp)out.push('exp: '+new Date(p.exp*1000).toISOString()+'（'+(Date.now()>p.exp*1000?'已过期':'未过期')+'）');
  if(p.iat)out.push('iat: '+new Date(p.iat*1000).toISOString());
  if(p.nbf)out.push('nbf: '+new Date(p.nbf*1000).toISOString());
  out.push('提示：仅解码不校验签名，勿粘贴生产令牌');
  return out.join('\n');
}
const HDR={
 'content-type':'资源媒体类型（如 application/json）',
 'content-length':'响应体字节数',
 'cache-control':'缓存策略（max-age / no-cache / no-store）',
 etag:'资源版本标识，用于条件请求',
 'if-none-match':'条件请求：ETag 匹配则返回 304',
 authorization:'认证凭据（Bearer / Basic）',
 'www-authenticate':'服务端要求认证的方式',
 'set-cookie':'服务端下发 Cookie',
 location:'重定向目标地址',
 'access-control-allow-origin':'CORS 允许的来源',
 'user-agent':'客户端标识',
 accept:'客户端可接受的媒体类型',
 'accept-encoding':'客户端可接受的压缩编码',
 'x-forwarded-for':'经代理时的原始客户端 IP',
 'content-security-policy':'CSP 内容安全策略',
 'strict-transport-security':'HSTS 强制 HTTPS',
 'retry-after':'限流/维护后何时重试',
 vary:'缓存键受哪些请求头影响'
};
function httpHeader(s){
  const t=String(s).trim().toLowerCase();
  if(!t)return Object.keys(HDR).map(k=>k+' — '+HDR[k]).join('\n');
  if(HDR[t])return t+' — '+HDR[t];
  const hit=Object.keys(HDR).filter(k=>k.includes(t)||HDR[k].includes(t));
  return hit.length?hit.map(k=>k+' — '+HDR[k]).join('\n'):'未收录「'+t+'」，可试：cache / cors / cookie / auth';
}
function ccCheck(s){
  const t=String(s).trim().split('\n')[0];
  if(!t)return '输入提交信息首行，如 feat(api): add pagination';
  const m=t.match(/^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/);
  if(!m)return '✗ 不符合 Conventional Commits\n建议：<type>(<scope>): <subject>\n例：fix(auth): 修复 token 过期判断';
  const types=['feat','fix','docs','style','refactor','perf','test','build','ci','chore','revert'];
  const subj=m[4],warn=[];
  if(!types.includes(m[1]))warn.push('type 不在规范列表（'+types.join('/')+'）');
  if(subj.length>72)warn.push('主题超过 72 字符');
  if(/[。.]$/.test(subj))warn.push('主题末尾不要句号');
  return (warn.length?'⚠ ':'✓ ')+'type='+m[1]+(m[2]?'｜scope='+m[2]:'')+(m[3]?'｜BREAKING':'')+'\n主题: '+subj+'\n'+(warn.length?'问题：\n- '+warn.join('\n- '):'符合规范');
}

// ===== 开发速查补充（HTTP 方法 / SemVer / Docker 命令）=====
const HTTP_METHODS={
 GET:{safe:true,idem:true,body:false,desc:'获取资源，可缓存；不应产生副作用'},
 HEAD:{safe:true,idem:true,body:false,desc:'同 GET 但只返回响应头'},
 POST:{safe:false,idem:false,body:true,desc:'创建资源或提交数据，非幂等'},
 PUT:{safe:false,idem:true,body:true,desc:'整体替换资源，幂等'},
 PATCH:{safe:false,idem:false,body:true,desc:'局部更新，通常非幂等'},
 DELETE:{safe:false,idem:true,body:false,desc:'删除资源，幂等'},
 OPTIONS:{safe:true,idem:true,body:false,desc:'查询支持的方法（CORS 预检）'},
 TRACE:{safe:true,idem:true,body:false,desc:'回显请求，多用于诊断'}
};
function httpMethod(s){
  const t=String(s).trim().toUpperCase();
  if(!t)return 'HTTP 方法：'+Object.keys(HTTP_METHODS).join(' / ');
  const m=HTTP_METHODS[t];
  if(!m)return '未收录方法：'+t+'（可试 '+Object.keys(HTTP_METHODS).join('/')+'）';
  return t+'\n安全（无副作用）: '+(m.safe?'是':'否')+'\n幂等: '+(m.idem?'是':'否')+
    '\n通常带请求体: '+(m.body?'是':'否')+'\n说明: '+m.desc+
    '\n\n参考：GET/HEAD/OPTIONS/TRACE 为安全方法；PUT/DELETE 幂等';
}
function semverCheck(s){
  const p=String(s).trim().split(/[\s,，]+/).filter(Boolean);
  const parse=v=>{
    const m=v.replace(/^v/,'').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/);
    if(!m)return null;
    return {major:+m[1],minor:+m[2],patch:+m[3],pre:m[4]||''};
  };
  if(p.length===1){
    const a=parse(p[0]);
    if(!a)return '格式：1.2.3 或 1.2.3,1.3.0';
    return p[0]+' 合法\n主版本 '+a.major+'｜次版本 '+a.minor+'｜修订 '+a.patch+
      (a.pre?'｜预发布 '+a.pre:'')+'\n提示：主版本变更表示不兼容；预发布小于同号正式版';
  }
  const a=parse(p[0]),b=parse(p[1]);
  if(!a||!b)return '版本格式需为 major.minor.patch';
  const cmp=(x,y)=>x.major!==y.major?x.major-y.major:x.minor!==y.minor?x.minor-y.minor:
    x.patch!==y.patch?x.patch-y.patch:(x.pre===y.pre?0:(x.pre?-1:1));
  const c=cmp(a,b);
  return p[0]+' vs '+p[1]+'\n'+(c<0?'小于':c>0?'大于':'等于')+'\n按语义化版本 2.0.0 比较（预发布 < 正式）';
}
const DOCKER_CMDS=[
 ['构建','docker build -t app:1.0 .','按 Dockerfile 构建镜像'],
 ['运行','docker run -d -p 8080:80 --name web nginx','后台运行并映射端口'],
 ['查看容器','docker ps -a','列出全部容器（含已停止）'],
 ['进入容器','docker exec -it web sh','在运行容器内开 shell'],
 ['日志','docker logs -f --tail 100 web','跟踪最近 100 行日志'],
 ['停止','docker stop web && docker rm web','先停再删容器'],
 ['镜像','docker images','列出本地镜像'],
 ['清理','docker system prune -af','清理停止容器/悬空镜像（慎用）'],
 ['网络','docker network ls','列出网络'],
 ['数据卷','docker volume ls','列出卷'],
 ['编排','docker compose up -d','后台启动 compose 服务'],
 ['复制','docker cp web:/app/log.txt .','容器与宿主互拷文件']
];
function dockerHelp(s){
  const t=String(s).trim();
  if(!t)return DOCKER_CMDS.map(x=>x[0]+'：'+x[1]).join('\n');
  const hit=DOCKER_CMDS.filter(([k,c,d])=>k.includes(t)||c.includes(t)||d.includes(t));
  return hit.length?hit.map(([k,c,d])=>k+'：'+c+'\n  '+d).join('\n'):
    '未找到「'+t+'」，可试：'+DOCKER_CMDS.map(x=>x[0]).join(' / ');
}

// ===== 开发速查再补充（SQL / SSH / curl）=====
const SQL_REF=[
 ['SELECT','SELECT id, name FROM users WHERE age >= 18 ORDER BY id DESC LIMIT 20;'],
 ['JOIN','SELECT o.id, u.name FROM orders o LEFT JOIN users u ON u.id=o.user_id;'],
 ['GROUP BY','SELECT city, COUNT(*) AS cnt FROM users GROUP BY city HAVING cnt > 10;'],
 ['INSERT','INSERT INTO users (name, age) VALUES (?, ?),(?, ?);'],
 ['UPDATE','UPDATE users SET name = ? WHERE id = ?;'],
 ['索引','CREATE INDEX idx_users_city ON users(city);'],
 ['分页','SELECT * FROM t ORDER BY id LIMIT 20 OFFSET 40; -- 第 3 页'],
 ['去重','SELECT DISTINCT city FROM users;'],
 ['子查询','SELECT * FROM t WHERE id IN (SELECT user_id FROM orders WHERE amount > 100);']
];
function sqlRef(s){
  const t=String(s).trim();
  if(!t)return SQL_REF.map(x=>x[0]+' → '+x[1]).join('\n');
  const t2=t.toUpperCase();
  const hit=SQL_REF.filter(([k,c])=>k.toUpperCase().includes(t2)||c.toUpperCase().includes(t2));
  return hit.length?hit.map(x=>x[0]+' → '+x[1]).join('\n'):
    '未找到「'+t+'」，可试：'+SQL_REF.map(x=>x[0]).join(' / ');
}
const SSH_REF=[
 ['生成密钥','ssh-keygen -t ed25519 -C "you@example.com"'],
 ['拷贝公钥','ssh-copy-id -i ~/.ssh/id_ed25519.pub user@host'],
 ['免密登录','ssh -i ~/.ssh/id_ed25519 user@host'],
 ['端口转发','ssh -L 8080:localhost:80 user@host'],
 ['跳板机','ssh -J jump@bastion user@target'],
 ['配置别名','~/.ssh/config: Host alias / HostName / User / IdentityFile'],
 ['清理指纹','ssh-keygen -R host  # 主机指纹变更后清理 known_hosts']
];
function sshRef(s){
  const t=String(s).trim();
  if(!t)return SSH_REF.map(x=>x[0]+' → '+x[1]).join('\n');
  const hit=SSH_REF.filter(([k,c])=>k.includes(t)||c.includes(t));
  return hit.length?hit.map(x=>x[0]+' → '+x[1]).join('\n'):
    '未找到「'+t+'」，可试：'+SSH_REF.map(x=>x[0]).join(' / ');
}
const CURL_REF=[
 ['GET','curl -sS https://api.example.com/users'],
 ['POST JSON','curl -X POST -H "Content-Type: application/json" -d \'{"a":1}\' https://api/u'],
 ['头部','curl -I https://example.com'],
 ['跟随跳转','curl -L https://example.com'],
 ['超时','curl --connect-timeout 5 --max-time 20 https://example.com'],
 ['下载','curl -O https://example.com/file.zip'],
 ['上传','curl -F "file=@a.png" https://api/upload'],
 ['状态码','curl -s -o /dev/null -w "%{http_code}" https://example.com']
];
function curlRef(s){
  const t=String(s).trim();
  if(!t)return CURL_REF.map(x=>x[0]+' → '+x[1]).join('\n');
  const t2=t.toUpperCase();
  const hit=CURL_REF.filter(([k,c])=>k.toUpperCase().includes(t2)||c.toUpperCase().includes(t2));
  return hit.length?hit.map(x=>x[0]+' → '+x[1]).join('\n'):
    '未找到「'+t+'」，可试：'+CURL_REF.map(x=>x[0]).join(' / ');
}

// ===== 日期批处理（时间戳 / 工作日 / 批量加减 / 时区 / 格式化）=====
function batchTs(s){
  const rows=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个时间戳或日期，最多 200 行';
  const out=rows.slice(0,200).map(x=>{
    let d;
    if(/^-?\d+$/.test(x)){const n=Number(x);d=new Date(Math.abs(n)>=1e12?n:n*1000)}
    else d=new Date(x);
    if(isNaN(d))return x+' → (无法解析)';
    return x+' → '+d.toISOString()+' ｜ 本地 '+d.toLocaleString('zh-CN');
  });
  return out.join('\n')+(rows.length>200?'\n（已截断到 200 行）':'')
}
function workdaysBetween(s){
  const p=s.split(/[\s,，]+/);if(p.length<2)return '格式：2026-01-01,2026-12-31';
  const a=new Date(p[0]),b=new Date(p[1]);if(isNaN(a)||isNaN(b))return '(日期无效)';
  const lo=a<b?a:b,hi=a<b?b:a;let total=0,week=0;
  for(let d=new Date(lo);d<=hi;d.setDate(d.getDate()+1)){total++;const wd=d.getDay();if(wd===0||wd===6)week++}
  return '总天数 '+total+'\n工作日 '+(total-week)+'\n周末 '+week+'\n提示：未扣法定节假日'
}
function dateAddBatch(s){
  const rows=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行「日期,偏移天数」，如 2026-01-01,+30';
  return rows.slice(0,200).map(line=>{
    const m=line.match(/^(\d{4}-\d{2}-\d{2})\s*,\s*([+-]?\d+)$/);
    if(!m)return line+' → (格式错误)';
    const d=new Date(m[1]+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+Number(m[2]));
    return line+' → '+d.toISOString().slice(0,10)+'（周'+'日一二三四五六'[d.getUTCDay()]+'）'
  }).join('\n')
}
function tzBatch(s){
  const rows=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(rows.length<2)return '首行写源/目标偏移，如 +08:00,-05:00；其后每行一个时间';
  const zones=rows[0].split(/[\s,，]+/);
  if(zones.length<2)return '首行需要两个偏移：+08:00,-05:00';
  const off=v=>{const m=v.match(/^([+-])(\d{2}):?(\d{2})$/);if(!m)return NaN;return (m[1]==='-'?-1:1)*(+m[2]*60+ +m[3])};
  const from=off(zones[0]),to=off(zones[1]);
  if(isNaN(from)||isNaN(to))return '偏移格式：+08:00 / -05:00';
  return rows.slice(1,201).map(line=>{
    const m=line.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(?::(\d{2}))?$/);
    if(!m)return line+' → (格式错误)';
    const [y,mo,da]=m[1].split('-').map(Number);const [hh,mi]=m[2].split(':').map(Number);
    const utc=Date.UTC(y,mo-1,da,hh,mi,+(m[3]||0))-from*60000;
    const t=new Date(utc+to*60000);
    const p=n=>String(n).padStart(2,'0');
    return line+' → '+t.getUTCFullYear()+'-'+p(t.getUTCMonth()+1)+'-'+p(t.getUTCDate())+' '+p(t.getUTCHours())+':'+p(t.getUTCMinutes());
  }).join('\n')
}
function dateFmt(s){
  const i=s.indexOf('\n');
  let spec='YYYY-MM-DD',body=s;
  if(i>=0){const first=s.slice(0,i).trim();if(/[YMDHms]/.test(first)&&first.length<=20){spec=first;body=s.slice(i+1)}}
  const rows=body.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '首行可写格式（如 YYYY/MM/DD），其后每行一个日期';
  return rows.slice(0,200).map(line=>{
    const d=new Date(line);if(isNaN(d))return line+' → (无法解析)';
    const p=n=>String(n).padStart(2,'0');
    return line+' → '+spec.replace(/YYYY/g,d.getFullYear()).replace(/MM/g,p(d.getMonth()+1)).replace(/DD/g,p(d.getDate())).replace(/HH/g,p(d.getHours())).replace(/mm/g,p(d.getMinutes())).replace(/ss/g,p(d.getSeconds()));
  }).join('\n')
}
function cronSet(expr,lo,hi){
  const out=new Set();
  for(const part of String(expr).split(',')){
    let m;
    if(part==='*'){for(let i=lo;i<=hi;i++)out.add(i);continue}
    if((m=part.match(/^\*\/(\d+)$/))){const n=+m[1];if(!n)return null;for(let i=lo;i<=hi;i++)if((i-lo)%n===0)out.add(i);continue}
    if((m=part.match(/^(\d+)-(\d+)(?:\/(\d+))?$/))){const a=+m[1],b=+m[2],st=m[3]?+m[3]:1;if(!st)return null;for(let i=a;i<=b;i+=st)out.add(i);continue}
    if(/^\d+$/.test(part)){out.add(+part);continue}
    return null;
  }
  for(const v of out)if(v<lo||v>hi)return null;
  return out.size?out:null;
}
function cronNext(s){
  const t=String(s).trim();
  if(!t)return '输入 5 段 cron：分 时 日 月 周';
  const f=t.split(/\s+/);
  if(f.length!==5)return '需要 5 段：分 时 日 月 周';
  const mi=cronSet(f[0],0,59),ho=cronSet(f[1],0,23),da=cronSet(f[2],1,31),mo=cronSet(f[3],1,12),wd=cronSet(f[4],0,6);
  if(!mi||!ho||!da||!mo||!wd)return '字段非法：分0-59 时0-23 日1-31 月1-12 周0-6';
  const d=new Date();d.setSeconds(0,0);d.setMinutes(d.getMinutes()+1);
  const res=[];let guard=0;
  while(res.length<5&&guard<200000){
    guard++;
    if(mo.has(d.getMonth()+1)&&da.has(d.getDate())&&wd.has(d.getDay())&&ho.has(d.getHours())&&mi.has(d.getMinutes()))res.push(new Date(d));
    d.setMinutes(d.getMinutes()+1);
  }
  const p=n=>String(n).padStart(2,'0');
  const fmt=x=>x.getFullYear()+'-'+p(x.getMonth()+1)+'-'+p(x.getDate())+' '+p(x.getHours())+':'+p(x.getMinutes());
  return '分['+[...mi].sort((a,b)=>a-b).join(',')+'] 时['+[...ho].sort((a,b)=>a-b).join(',')+']'+
    '\n接下来 '+res.length+' 次（本地时区）:\n'+(res.length?res.map(fmt).join('\n'):'(搜索上限内无匹配)');
}
function tzAbbr(s){
  const t=String(s).trim().toUpperCase();
  const MAP={CST:['Asia/Shanghai','America/Chicago'],EST:['America/New_York'],EDT:['America/New_York'],PST:['America/Los_Angeles'],PDT:['America/Los_Angeles'],GMT:['Etc/GMT'],UTC:['UTC'],JST:['Asia/Tokyo'],KST:['Asia/Seoul'],BST:['Europe/London'],CET:['Europe/Paris'],CEST:['Europe/Paris'],IST:['Asia/Kolkata'],AEST:['Australia/Sydney'],AEDT:['Australia/Sydney'],MSK:['Europe/Moscow'],SGT:['Asia/Singapore'],HKT:['Asia/Hong_Kong']};
  if(!t)return '输入时区缩写，如 CST / EST / JST';
  const list=MAP[t];
  if(!list)return '未收录：'+t+'（可试 '+Object.keys(MAP).join(' / ')+'）';
  const rows=list.map(zn=>{
    let off='?';
    try{const p=new Intl.DateTimeFormat('en-US',{timeZone:zn,timeZoneName:'shortOffset'}).formatToParts(new Date()).find(x=>x.type==='timeZoneName');off=p?p.value:off}catch(e){}
    return zn+'  当前偏移 '+off;
  });
  return t+' 对应:\n'+rows.join('\n')+(list.length>1?'\n注意：该缩写存在多义，按目标地区选择':'');
}
function isoWeekToDate(s){
  const m=String(s).trim().match(/^(\d{4})-?W(\d{1,2})(?:-(\d))?$/i);
  if(!m)return '格式：2026-W07-3（年-W周-星期，1=周一）';
  const y=+m[1],wk=+m[2],wd=+(m[3]||1);
  if(wk<1||wk>53||wd<1||wd>7)return '周 1~53，星期 1~7';
  const jan4=new Date(Date.UTC(y,0,4));
  const dow=(jan4.getUTCDay()+6)%7;
  const d=new Date(jan4);d.setUTCDate(4-dow+(wk-1)*7+(wd-1));
  return y+'-W'+String(wk).padStart(2,'0')+'-'+wd+' → '+d.toISOString().slice(0,10);
}
function monthCal(s){
  const m=String(s).trim().match(/^(\d{4})-(\d{1,2})$/);
  if(!m)return '格式：2026-11';
  const y=+m[1],mo=+m[2];
  if(mo<1||mo>12)return '月份 1~12';
  const first=new Date(Date.UTC(y,mo-1,1));
  const days=new Date(Date.UTC(y,mo,0)).getUTCDate();
  const start=(first.getUTCDay()+6)%7;
  let out='一  二  三  四  五  六  日\n',line='   '.repeat(start);
  for(let d=1;d<=days;d++){
    line+=String(d).padStart(2,' ')+' ';
    if((start+d)%7===0){out+=line.replace(/\s+$/,'')+'\n';line=''}
  }
  if(line.trim())out+=line.replace(/\s+$/,'')+'\n';
  return out+'共 '+days+' 天｜月首星期'+'一二三四五六日'[start];
}
const ZODIAC_SIGNS=[[1,20,'水瓶座'],[2,19,'双鱼座'],[3,21,'白羊座'],[4,20,'金牛座'],[5,21,'双子座'],[6,21,'巨蟹座'],[7,23,'狮子座'],[8,23,'处女座'],[9,23,'天秤座'],[10,24,'天蝎座'],[11,23,'射手座'],[12,22,'摩羯座']];
function zodiacInfo(s){
  const t=String(s).trim();
  const m=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const animals=['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'];
  if(m){
    const y=+m[1],mo=+m[2],d=+m[3];
    if(mo<1||mo>12||d<1||d>31)return '日期无效';
    let sign='摩羯座';
    for(const [mm,dd,name] of ZODIAC_SIGNS){if(mo>mm||(mo===mm&&d>=dd))sign=name}
    return m[0]+' → '+sign+'｜生肖 '+animals[((y-4)%12+12)%12];
  }
  if(/^\d{4}$/.test(t))return t+' 年 → 生肖 '+animals[((+t-4)%12+12)%12];
  return '格式：1990-08-15（日期）或 1990（年份）';
}
function weekInfo(s){
  const m=String(s).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if(!m)return '格式：2026-11-14';
  const d=new Date(+m[1],+m[2]-1,+m[3]);
  if(isNaN(d)||d.getMonth()!==+m[2]-1)return '日期无效';
  const day=(d.getDay()+6)%7;
  const thu=new Date(d);thu.setDate(d.getDate()-day+3);
  const y0=new Date(thu.getFullYear(),0,4);
  const week=1+Math.round(((thu-y0)/86400000-3+((y0.getDay()+6)%7))/7);
  const start=new Date(d);start.setDate(d.getDate()-day);
  const end=new Date(start);end.setDate(start.getDate()+6);
  const doy=Math.floor((d-new Date(d.getFullYear(),0,0))/86400000);
  const leap=(d.getFullYear()%4===0&&d.getFullYear()%100!==0)||d.getFullYear()%400===0;
  const total=leap?366:365;
  const p=n=>String(n).padStart(2,'0');
  const fmt=x=>x.getFullYear()+'-'+p(x.getMonth()+1)+'-'+p(x.getDate());
  const names=['周一','周二','周三','周四','周五','周六','周日'];
  return 'ISO 周: '+d.getFullYear()+'-W'+p(week)+
    '\n本周: '+fmt(start)+' ~ '+fmt(end)+
    '\n星期: '+names[day]+
    '\n季度: Q'+(Math.floor(d.getMonth()/3)+1)+
    '\n年内第 '+doy+' 天 / 共 '+total+' 天，剩 '+(total-doy)+' 天'+
    '\n闰年: '+(leap?'是':'否');
}

// ===== 日期扩展（月度第 N 个工作日 / 工作日加减 / 中文大写日期）=====
function nthWorkday(s){
  const m=String(s).trim().match(/^(\d{4})-(\d{1,2})\s*,\s*(\d{1,2})$/);
  if(!m)return '格式：2026-11,3（年-月,第几个工作日）';
  const y=+m[1],mo=+m[2],n=+m[3];
  if(mo<1||mo>12)return '月份 1~12';
  if(n<1||n>23)return '第 N 个工作日取 1~23';
  const days=new Date(Date.UTC(y,mo,0)).getUTCDate();
  let k=0,total=0,hit=null;
  for(let d=1;d<=days;d++){
    const wd=new Date(Date.UTC(y,mo-1,d)).getUTCDay();
    if(wd===0||wd===6)continue;
    total++;
    if(++k===n)hit={d,wd};
  }
  if(!hit)return y+'-'+String(mo).padStart(2,'0')+' 只有 '+total+' 个工作日，N='+n+' 超范围';
  const p=x=>String(x).padStart(2,'0');
  return y+'-'+p(mo)+'-'+p(hit.d)+'（周'+'日一二三四五六'[hit.wd]+'）\n当月工作日共 '+total+' 天（未扣法定节假日）';
}
function workdayShift(s){
  const m=String(s).trim().match(/^(\d{4}-\d{2}-\d{2})\s*,\s*([+-]?\d+)$/);
  if(!m)return '格式：2026-11-13,+3（正数向后，负数向前）';
  const n=Number(m[2]),d=new Date(m[1]+'T00:00:00Z');
  if(isNaN(d))return '日期无效';
  const dir=n<0?-1:1;
  let left=Math.abs(n),guard=0;
  while(left>0){
    d.setUTCDate(d.getUTCDate()+dir);
    const wd=d.getUTCDay();
    if(wd!==0&&wd!==6)left--;
    if(++guard>20000)return '偏移过大（上限 20000 天）';
  }
  return m[1]+' '+(n>=0?'+':'')+n+' 个工作日 → '+d.toISOString().slice(0,10)+'（周'+'日一二三四五六'[d.getUTCDay()]+'）\n提示：仅跳过周六周日，未扣法定节假日';
}
const CN_DIGIT=['〇','一','二','三','四','五','六','七','八','九'];
function cnDayNum(n){
  if(n<10)return CN_DIGIT[n];
  if(n===10)return '十';
  if(n<20)return '十'+CN_DIGIT[n-10];
  const t=Math.floor(n/10),r=n%10;
  return CN_DIGIT[t]+'十'+(r?CN_DIGIT[r]:'');
}
function cnDate(s){
  const m=String(s).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if(!m)return '格式：2026-11-14';
  const y=+m[1],mo=+m[2],d=+m[3];
  const dt=new Date(Date.UTC(y,mo-1,d));
  if(isNaN(dt)||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return '日期无效';
  const ys=[...m[1]].map(c=>CN_DIGIT[+c]).join('');
  return ys+'年'+cnDayNum(mo)+'月'+cnDayNum(d)+'日（周'+'日一二三四五六'[dt.getUTCDay()]+'）';
}

// ===== 日期再补充（区间重叠 / 精确年龄 / 时长格式化）=====
function dateSpan(s){
  const p=String(s).split(/[\s,，]+/).map(x=>x.trim()).filter(Boolean);
  if(p.length<4)return '格式：起1,止1,起2,止2，如 2026-01-01,2026-01-31,2026-01-15,2026-02-10';
  const d=p.slice(0,4).map(x=>new Date(x));
  if(d.some(x=>isNaN(x)))return '(日期无效)';
  const s1=Math.min(d[0],d[1]),e1=Math.max(d[0],d[1]);
  const s2=Math.min(d[2],d[3]),e2=Math.max(d[2],d[3]);
  const iso=x=>new Date(x).toISOString().slice(0,10);
  const start=new Date(Math.max(s1,s2)),end=new Date(Math.min(e1,e2));
  if(start>end)return '两区间不重叠\n区间1 '+iso(s1)+' ~ '+iso(e1)+'\n区间2 '+iso(s2)+' ~ '+iso(e2);
  const days=Math.round((end-start)/86400000)+1;
  return '两区间重叠\n交集 '+iso(start)+' ~ '+iso(end)+'（'+days+' 天）\n'+
    '区间1 '+iso(s1)+' ~ '+iso(e1)+'\n区间2 '+iso(s2)+' ~ '+iso(e2);
}
function ageCalc(s){
  const p=String(s).split(/[\s,，]+/).map(x=>x.trim()).filter(Boolean);
  if(!p.length)return '格式：出生日期[,参考日期]，如 1990-08-15,2026-11-15';
  const birth=new Date(p[0]);
  if(isNaN(birth))return '(出生日期无效)';
  const ref=p[1]?new Date(p[1]):new Date();
  if(isNaN(ref))return '(参考日期无效)';
  if(birth>ref)return '出生日期晚于参考日期';
  let years=ref.getUTCFullYear()-birth.getUTCFullYear();
  let months=ref.getUTCMonth()-birth.getUTCMonth();
  let days=ref.getUTCDate()-birth.getUTCDate();
  if(days<0){months--;days+=new Date(Date.UTC(ref.getUTCFullYear(),ref.getUTCMonth(),0)).getUTCDate()}
  if(months<0){years--;months+=12}
  const totalDays=Math.round((ref-birth)/86400000);
  const next=new Date(Date.UTC(ref.getUTCFullYear(),birth.getUTCMonth(),birth.getUTCDate()));
  if(next<ref)next.setUTCFullYear(ref.getUTCFullYear()+1);
  const toNext=Math.round((next-ref)/86400000);
  return '年龄 '+years+' 岁 '+months+' 个月 '+days+' 天\n累计 '+totalDays+' 天\n'+
    '下次生日 '+next.toISOString().slice(0,10)+'（还有 '+toNext+' 天）';
}
function durationFmt(s){
  const n=Math.round(Number(String(s).trim()));
  if(!isFinite(n)||n<0)return '格式：秒数，如 3661';
  const d=Math.floor(n/86400),h=Math.floor(n%86400/3600),m=Math.floor(n%3600/60),sec=n%60;
  const parts=[];
  if(d)parts.push(d+' 天');
  if(h||d)parts.push(h+' 小时');
  if(m||h||d)parts.push(m+' 分');
  parts.push(sec+' 秒');
  const pad=x=>String(x).padStart(2,'0');
  return n+' 秒 = '+parts.join(' ')+'\n时钟格式 '+(d?d+'d ':'')+pad(h)+':'+pad(m)+':'+pad(sec)+
    '\n分钟数 '+(n/60).toFixed(2)+'｜小时数 '+(n/3600).toFixed(3);
}
// ===== 日期补充（月数差 / 工作日列举 / 多时区对照）=====
function dateMonthDiff(s){
  const p=String(s).split(/[,，]/).map(x=>x.trim());
  if(p.length<2)return '格式：2024-01-15,2026-03-20';
  const a=new Date(p[0]+'T00:00:00Z'), b=new Date(p[1]+'T00:00:00Z');
  if(isNaN(a)||isNaN(b))return '(日期无效)';
  const sign=b<a?-1:1;
  const x=sign<0?b:a, y=sign<0?a:b;
  let months=(y.getUTCFullYear()-x.getUTCFullYear())*12+(y.getUTCMonth()-x.getUTCMonth());
  if(y.getUTCDate()<x.getUTCDate())months--;
  const anchor=new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+months,x.getUTCDate()));
  const days=Math.round((y-anchor)/86400000);
  return p[0]+' → '+p[1]+'\n相差 '+(sign<0?'-':'')+months+' 个月 '+days+' 天（合计 '+
    Math.round(Math.abs(y-a)/86400000)+' 天）';
}
function dateWorkdayList(s){
  const p=String(s).split(/[,，]/).map(x=>x.trim());
  if(p.length<2)return '格式：2026-11-02,2026-11-06';
  let a=new Date(p[0]+'T00:00:00Z'), b=new Date(p[1]+'T00:00:00Z');
  if(isNaN(a)||isNaN(b))return '(日期无效)';
  if(b<a){const t=a;a=b;b=t}
  const total=Math.round((b-a)/86400000)+1;
  if(total>62)return '区间过大（'+total+' 天），请控制在 62 天内';
  const out=[];
  for(let i=0;i<total;i++){
    const d=new Date(a.getTime()+i*86400000), w=d.getUTCDay();
    if(w>=1&&w<=5)out.push(d.toISOString().slice(0,10)+' 周'+'日一二三四五六'[w]);
  }
  return '工作日 '+out.length+' 天｜周末 '+(total-out.length)+' 天（共 '+total+' 天）\n'+out.join('\n');
}
function dateZoneGrid(s){
  const t=String(s).trim();
  if(!t)return '格式：2026-11-15 10:00 或秒级时间戳';
  const isTs=/^\d+$/.test(t);
  const d=isTs?new Date(Number(t)*(t.length>=13?1:1000)):new Date(t.replace(' ','T'));
  if(isNaN(d))return '(无法解析)';
  const zones=[['UTC',0],['北京',8],['东京',9],['伦敦',0],['纽约',-5],['洛杉矶',-8]];
  const rows=zones.map(([n,off])=>{
    const x=new Date(d.getTime()+off*3600000);
    const pad=v=>String(v).padStart(2,'0');
    return n+'（UTC'+(off>=0?'+':'')+off+'）'+x.getUTCFullYear()+'-'+pad(x.getUTCMonth()+1)+'-'+
      pad(x.getUTCDate())+' '+pad(x.getUTCHours())+':'+pad(x.getUTCMinutes());
  });
  return '基准：'+(isTs?'时间戳 '+t:'本地时间 '+t)+'\n'+rows.join('\n');
}

// ===== 编码增强（Base32 / Base58 / Unicode 转义 / Base64URL / Hex Dump）=====
const B32A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32Encode(s){
  const b=new TextEncoder().encode(s);let bits=0,val=0,out='';
  for(const x of b){val=(val<<8)|x;bits+=8;while(bits>=5){out+=B32A[(val>>>(bits-5))&31];bits-=5}}
  if(bits>0)out+=B32A[(val<<(5-bits))&31];
  return out
}
function b32Decode(s){
  const t=s.toUpperCase().replace(/=+$/,'').replace(/\s+/g,'');let bits=0,val=0;const out=[];
  for(const c of t){const k=B32A.indexOf(c);if(k<0)return '非法 Base32 字符：'+c;val=(val<<5)|k;bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8}}
  try{return new TextDecoder().decode(new Uint8Array(out))}catch(e){return '解码失败'}
}
const B58A='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function b58Encode(s){
  const b=new TextEncoder().encode(s);let n=0n;for(const x of b)n=n*256n+BigInt(x);
  let out='';while(n>0n){out=B58A[Number(n%58n)]+out;n/=58n}
  for(const x of b){if(x===0)out='1'+out;else break}
  return out||'1'
}
function b58Decode(s){
  const t=s.trim();let n=0n;
  for(const c of t){const k=B58A.indexOf(c);if(k<0)return '非法 Base58 字符：'+c;n=n*58n+BigInt(k)}
  const bytes=[];while(n>0n){bytes.unshift(Number(n%256n));n/=256n}
  for(const c of t){if(c==='1')bytes.unshift(0);else break}
  try{return new TextDecoder().decode(new Uint8Array(bytes))}catch(e){return '解码失败'}
}
function uniEsc(s){
  if(!s)return '输入文本，转为 \\uXXXX；以 \\u 开头的输入会反转义';
  if(/\\u[0-9a-fA-F]{4}/.test(s)&&!/[^\x00-\x7f]/.test(s)){
    return s.replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})/g,(m,a,b)=>String.fromCodePoint(parseInt(a||b,16)))
  }
  return [...s].map(c=>{const cp=c.codePointAt(0);return cp>0xffff?`\\u{${cp.toString(16)}}`:`\\u${cp.toString(16).padStart(4,'0')}`}).join('')
}
function encAll(s){
  if(!s)return '输入文本，一次查看多种编码结果';
  return '原文: '+s+'\nBase64: '+b64e(s)+'\nHex: '+hexE(s)+'\nURL: '+urlE(s)+'\nBinary: '+binE(s)+'\nUnicode: '+uniEsc(s);
}
function u16Conv(s){
  const t=String(s).trim();
  if(/^(?:\\u[0-9a-fA-F]{4})+$/.test(t)){
    try{return '解码: '+JSON.parse('"'+t+'"')}catch(e){return '解码失败：'+e.message}
  }
  let out='';
  for(const ch of String(s))for(let i=0;i<ch.length;i++)out+='\\u'+ch.charCodeAt(i).toString(16).padStart(4,'0');
  return 'UTF-16: '+out;
}
function xEsc(s){
  const t=String(s).trim();
  if(/^(?:\\x[0-9a-fA-F]{2})+$/.test(t)){
    return '解码: '+t.replace(/\\x([0-9a-fA-F]{2})/g,(m,h)=>String.fromCharCode(parseInt(h,16)));
  }
  return '转义: '+[...new TextEncoder().encode(s)].map(b=>'\\x'+b.toString(16).padStart(2,'0')).join('');
}
function a85(s){
  const t=String(s).trim();
  if(t.startsWith('<~')){
    const body=t.replace(/^<~|~>$/g,'').replace(/\s+/g,'');
    const out=[];let i=0;
    while(i<body.length){
      const chunk=body.slice(i,i+5);i+=5;
      if(chunk==='z'){out.push(0,0,0,0);continue}
      let n=0;
      for(let k=0;k<5;k++)n=n*85+(chunk[k]?chunk[k].charCodeAt(0)-33:84);
      const bytes=[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
      out.push(...bytes.slice(0,chunk.length===5?4:chunk.length-1));
    }
    try{return '解码: '+new TextDecoder().decode(new Uint8Array(out))}catch(e){return '解码失败'}
  }
  const bytes=new TextEncoder().encode(s),out=[];
  for(let i=0;i<bytes.length;i+=4){
    const chunk=bytes.slice(i,i+4);let n=0;
    for(let k=0;k<4;k++)n=n*256+(chunk[k]||0);
    let enc='';
    for(let k=0;k<5;k++){enc=String.fromCharCode(33+n%85)+enc;n=Math.floor(n/85)}
    out.push(enc.slice(0,chunk.length+1));
  }
  return 'Ascii85: <~'+out.join('')+'~>';
}
function uriCompare(s){
  if(!s)return '输入含特殊字符的 URL 或文本';
  return 'encodeURI:\n'+encodeURI(s)+'\n\nencodeURIComponent:\n'+encodeURIComponent(s)+'\n\n差异：encodeURI 保留 : / ? # [ ] @ ! $ & \' ( ) * + , ; =';
}
function entropyCalc(s){
  const bytes=[...new TextEncoder().encode(String(s))];
  if(!bytes.length)return '输入文本，估算字节信息熵';
  const freq=new Map();
  for(const b of bytes)freq.set(b,(freq.get(b)||0)+1);
  let H=0;
  for(const c of freq.values()){const p=c/bytes.length;H-=p*Math.log2(p)}
  const hint=H>7.5?'接近随机（可能已加密/压缩）':H>6?'较高（压缩或编码数据）':H>4?'中等（普通文本/代码）':'较低（重复度高）';
  return '字节数 '+bytes.length+'｜不同字节 '+freq.size+'\n信息熵 '+H.toFixed(3)+' bit/byte\n判断：'+hint;
}
function b64url(s){
  const t=s.trim();
  if(/^[A-Za-z0-9_-]+$/.test(t)&&!/[^\x00-\x7f]/.test(t)&&t.length%4!==1){
    try{const b=t.replace(/-/g,'+').replace(/_/g,'/');const pad=b+'='.repeat((4-b.length%4)%4);return new TextDecoder().decode(Uint8Array.from(atob(pad),c=>c.charCodeAt(0)))}catch(e){}
  }
  const bytes=new TextEncoder().encode(s);let bin='';for(const b of bytes)bin+=String.fromCharCode(b);
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
function hexDump(s){
  const b=new TextEncoder().encode(s);if(!b.length)return '输入文本以查看十六进制转储';
  const lines=[];
  for(let i=0;i<b.length;i+=16){
    const chunk=[...b.slice(i,i+16)];
    const hex=chunk.map(x=>x.toString(16).padStart(2,'0')).join(' ');
    const asc=chunk.map(x=>x>=32&&x<127?String.fromCharCode(x):'.').join('');
    lines.push(i.toString(16).padStart(8,'0')+'  '+hex.padEnd(47,' ')+'  |'+asc+'|');
  }
  return lines.join('\n')+'\n\n字节数 '+b.length
}
function entBulk(s){
  const lines=String(s).split(/\r?\n/);
  const mode=(lines.shift()||'').trim().toLowerCase();
  if(mode!=='e'&&mode!=='d')return '首行写 e（转义）或 d（反转义），其后每行一条';
  const rows=lines.filter(x=>x!=='' );
  if(!rows.length)return '方向后每行一条文本';
  const named={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  const rev={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'",'&apos;':"'",'&nbsp;':' '};
  const out=rows.map(x=>mode==='e'
    ? x.replace(/[&<>"']/g,c=>named[c])
    : x.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g,(m,k)=>{
        if(rev[m])return rev[m];
        if(k[0]==='#'){const cp=k[1]==='x'||k[1]==='X'?parseInt(k.slice(2),16):parseInt(k.slice(1),10);return isFinite(cp)?String.fromCodePoint(cp):m}
        return m;
      }));
  return out.join('\n')+'\n\n共 '+rows.length+' 行';
}
function b64Bulk(s){
  const lines=String(s).split(/\r?\n/);
  const mode=(lines.shift()||'').trim().toLowerCase();
  if(mode!=='e'&&mode!=='d')return '首行写 e（编码）或 d（解码），其后每行一条';
  const rows=lines.map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '方向后每行一条文本或 Base64';
  const out=rows.map(x=>{
    if(mode==='e'){
      const b=new TextEncoder().encode(x);let bin='';for(const c of b)bin+=String.fromCharCode(c);
      return btoa(bin);
    }
    try{return new TextDecoder().decode(Uint8Array.from(atob(x),c=>c.charCodeAt(0)))}catch(e){return '(解码失败) '+x}
  });
  return out.join('\n')+'\n\n共 '+rows.length+' 行';
}
function cookieJson(s){
  const t=String(s).trim();
  if(!t)return '粘贴 Cookie 字符串（a=1; b=2）或 JSON 对象';
  if(t.startsWith('{')){
    let o;try{o=JSON.parse(t)}catch(e){return 'JSON 解析失败：'+e.message}
    if(!o||typeof o!=='object'||Array.isArray(o))return '需要 JSON 对象';
    return Object.keys(o).map(k=>k+'='+encodeURIComponent(o[k])).join('; ');
  }
  const out={};
  t.split(';').forEach(part=>{
    const i=part.indexOf('=');
    if(i<0)return;
    const k=part.slice(0,i).trim(),v=part.slice(i+1).trim();
    if(!k)return;
    let dv=v;try{dv=decodeURIComponent(v)}catch(e){}
    out[k]=dv;
  });
  return JSON.stringify(out,null,2);
}

// ===== 编码补充（CRC32 / Data URI / 字节多进制视图）=====
function crc32Info(s){
  const b=new TextEncoder().encode(String(s));
  const hex=crc32(String(s)).toUpperCase();
  return 'CRC32: '+hex+'\n十进制: '+parseInt(hex,16)+'\n字节数: '+b.length+'\n用途：文件/字符串完整性快速校验（不可用于安全签名）';
}
function dataUriInfo(s){
  const t=String(s).trim();
  const m=t.match(/^data:([^;,]*)((?:;[^;,]*)*),(.*)$/s);
  if(!m)return '格式：data:image/png;base64,xxxx';
  const mime=m[1]||'text/plain';
  const isB64=/;base64/i.test(m[2]);
  let bytes=0,ok=true;
  if(isB64){
    try{bytes=atob(m[3].replace(/\s+/g,'')).length}catch(e){ok=false}
  }else{
    try{bytes=new TextEncoder().encode(decodeURIComponent(m[3])).length}
    catch(e){bytes=new TextEncoder().encode(m[3]).length}
  }
  return 'MIME: '+mime+
    '\n编码: '+(isB64?'base64':'urlencoded')+
    '\n数据字符数: '+m[3].length+
    '\n解码字节: '+(ok?bytes:'(base64 非法)')+
    (ok?'\n体积: '+(bytes/1024).toFixed(2)+' KB':'');
}
function byteViews(s){
  const b=new TextEncoder().encode(String(s));
  if(!b.length)return '输入文本，输出 UTF-8 字节的多进制视图';
  const hex=[...b].map(x=>x.toString(16).padStart(2,'0')).join(' ');
  return '十进制: '+[...b].join(' ')+
    '\n十六进制: '+hex+
    '\n八进制: '+[...b].map(x=>x.toString(8)).join(' ')+
    '\n二进制: '+[...b].map(x=>x.toString(2).padStart(8,'0')).join(' ')+
    '\n字节数: '+b.length;
}

// ===== 编码再补充（国际化域名 / UTF-8 合法性）=====
function punycodeConv(s){
  const t=String(s).trim();
  if(!t)return '格式：中文.com 或 xn--fiq228c.com';
  try{
    const isPuny=/^xn--/i.test(t)||/\.xn--/i.test(t);
    const u=new URL('https://'+t);
    if(isPuny)return 'Punycode: '+t+'\nUnicode: '+u.hostname+'\n提示：浏览器地址栏通常显示 Unicode 形式';
    return 'Unicode: '+t+'\nPunycode: '+u.hostname+'\n提示：DNS 注册与证书使用 Punycode 形式';
  }catch(e){return '域名无效：'+e.message}
}
function utf8Check(s){
  const t=String(s).trim().replace(/^0x/i,'');
  const hex=t.replace(/[\s,]/g,'');
  if(!hex||!/^[0-9a-fA-F]+$/.test(hex)||hex.length%2)return '格式：十六进制字节串，如 e4bda0e5a5bd';
  const bytes=[];
  for(let i=0;i<hex.length;i+=2)bytes.push(parseInt(hex.slice(i,i+2),16));
  let ok=true,need=0,count=0,pos=-1;
  for(let i=0;i<bytes.length;i++){
    const b=bytes[i];
    if(need===0){
      if(b<0x80)count++;
      else if(b>=0xc2&&b<=0xdf){need=1;count++}
      else if(b>=0xe0&&b<=0xef){need=2;count++}
      else if(b>=0xf0&&b<=0xf4){need=3;count++}
      else{ok=false;pos=i;break}
    }else{
      if(b>=0x80&&b<=0xbf)need--;
      else{ok=false;pos=i;break}
    }
  }
  if(need>0){ok=false;pos=bytes.length-1}
  let text='';
  if(ok){
    try{text=new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(bytes))}
    catch(e){ok=false}
  }
  return (ok?'✓ 合法 UTF-8':'✗ 非法字节序列（位置 '+(pos+1)+'）')+
    '\n字节 '+bytes.length+'｜字符 '+count+(ok?'\n解码: '+text.slice(0,80):'');
}

// ===== 生活计算（食材换算 / 烤箱温度 / 家务排期 / 容量 / 消毒配比）=====
const DENSITY={面粉:120,白砂糖:200,大米:180,水:240,牛奶:245,食用油:224,蜂蜜:340,盐:288,可可粉:85,燕麦:90};
function ingredient(s){
  const m=s.trim().match(/^([^,，]+)[,，]\s*([\d.]+)\s*(g|克|ml|毫升|杯|cup)?$/i);
  if(!m)return '格式：面粉,2（杯）或 面粉,240g；支持 面粉/糖/米/水/牛奶/油/蜂蜜/盐/可可粉/燕麦';
  const name=m[1].trim(),n=Number(m[2]),unit=(m[3]||'杯').toLowerCase();
  const d=DENSITY[name];if(!d)return '未收录食材：'+name+'（可用：'+Object.keys(DENSITY).join('/')+'）';
  if(unit==='g'||unit==='克')return name+' '+n+' g ≈ '+(n/d).toFixed(2)+' 杯（按 1 杯 '+d+' g）';
  if(unit==='ml'||unit==='毫升')return name+' '+n+' ml ≈ '+(n/d).toFixed(2)+' 杯（按 1 杯 '+d+' g）';
  return name+' '+n+' 杯 ≈ '+(n*d).toFixed(0)+' g（按 1 杯 '+d+' g）';
}
function ovenTemp(s){
  const t=s.trim().toUpperCase();
  let m=t.match(/^([\d.]+)\s*C$/);if(m){const c=+m[1];return c+'°C = '+(c*9/5+32).toFixed(0)+'°F ｜ 风炉参考 '+(c-20)+'°C'}
  m=t.match(/^([\d.]+)\s*F$/);if(m){const f=+m[1];return f+'°F = '+((f-32)*5/9).toFixed(0)+'°C ｜ 风炉参考 '+(((f-32)*5/9)-20).toFixed(0)+'°C'}
  return '格式：180C 或 350F；输出摄氏度/华氏度与风炉参考'
}
function choreSchedule(s){
  const p=s.split(/[\s,，]+/);if(p.length<3)return '格式：2026-01-01,7,5（起始日,间隔天数,次数）';
  const d=new Date(p[0]+'T00:00:00Z');const step=+p[1],n=Math.min(+p[2],20);
  if(isNaN(d)||!step||!n)return '(参数无效)';
  const out=[];for(let i=1;i<=n;i++){const x=new Date(d.getTime()+i*step*86400000);out.push(x.toISOString().slice(0,10)+'（周'+'日一二三四五六'[x.getUTCDay()]+'）')}
  return out.join('\n')
}
function volumeConv(s){
  const t=s.trim();
  let m=t.match(/^([\d.]+),([\d.]+),([\d.]+)$/);
  if(m){const l=(+m[1])*(+m[2])*(+m[3])/1000;return '体积 '+l.toFixed(2)+' L ｜ '+(l*0.2642).toFixed(2)+' 美制加仑 ｜ '+(l/1000).toFixed(3)+' 立方米'}
  m=t.match(/^([\d.]+)\s*L$/i);if(m){const l=+m[1];return l+' L = '+(l*1000).toFixed(0)+' ml ｜ '+(l*0.2642).toFixed(2)+' 美制加仑 ｜ 可装 '+(l*4).toFixed(0)+' 个 250ml 盒'}
  return '格式：60,40,30（长宽高 cm）或 50L'
}
function dilution(s){
  const p=s.split(/[\s,，]+/).map(Number);if(p.length<3)return '格式：5,0.05,500（原液浓度%,目标浓度%,目标体积ml）';
  const [c0,c1,v]=p;if(!(c0>0&&c1>0&&c1<=c0&&v>0))return '(浓度或体积无效，目标浓度需 ≤ 原液浓度)';
  const stock=v*c1/c0;return '原液 '+(+stock.toFixed(2))+' ml + 水 '+(+(v-stock).toFixed(2))+' ml\n稀释倍数 '+(c0/c1).toFixed(0)+' 倍（按体积）';
}
const FOOD_KCAL={米饭:116,面条:110,馒头:223,鸡蛋:144,鸡胸肉:133,牛肉:125,猪肉:395,鱼:104,牛奶:54,酸奶:72,苹果:53,香蕉:93,西兰花:34,土豆:81,豆腐:84,面包:313,花生:567,可乐:43,啤酒:43,巧克力:546};
function lifeFood(s){
  const lines=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return '每行「食物名 份量g」，如 米饭 200';
  const rows=[];let total=0,bad=0;
  lines.forEach(line=>{
    const m=line.match(/^([^\s,，]+)[\s,，]+(\d+(?:\.\d+)?)\s*(g|克|ml|毫升)?$/i);
    if(!m){bad++;return}
    const name=m[1],g=Number(m[2]),per=FOOD_KCAL[name];
    if(!per){rows.push(name+' → (未收录)');return}
    const kcal=per*g/100;
    total+=kcal;
    rows.push(name+' '+g+' g ≈ '+Math.round(kcal)+' kcal（'+per+' kcal/100g）');
  });
  if(!rows.length)return '未识别：可用食物 '+Object.keys(FOOD_KCAL).join(' / ');
  return rows.join('\n')+'\n\n合计 '+Math.round(total)+' kcal'+(bad?'\n忽略 '+bad+' 行格式错误':'')+
    '\n\n注：按常见做法估算，实际随烹饪用油与品牌浮动';
}
function lifeSleep(s){
  const t=String(s).trim();
  const m=t.match(/^(\d{1,2}):(\d{2})$/);
  if(!m)return '输入起床时间 HH:MM，如 07:00';
  const h=+m[1],mi=+m[2];
  if(h>23||mi>59)return '时间无效';
  const fmt=total=>{const mins=((total%1440)+1440)%1440;const hh=Math.floor(mins/60),mm=mins%60;return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')};
  const wake=h*60+mi;
  const rows=[];
  [6,5,4,3].forEach(c=>{
    const bed=wake-15-c*90;
    rows.push(c+' 个周期（'+(c*1.5)+' 小时）→ 建议 '+fmt(bed)+' 入睡');
  });
  return '按 90 分钟睡眠周期 + 15 分钟入睡延迟（起床 '+String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0')+'）\n'+
    rows.join('\n')+'\n\n注：以起床时间为准倒推，按自己实际入睡耗时微调';
}
function lifeWater(s){
  const m=String(s).trim().match(/^(\d+(?:\.\d+)?)\s*(kg|公斤)?$/i);
  if(!m)return '输入体重 kg，如 60';
  const w=Number(m[1]);
  if(!(w>=20&&w<=250))return '体重范围 20-250 kg';
  const low=Math.round(w*30),mid=Math.round(w*35),high=Math.round(w*40);
  return '体重 '+w+' kg\n每日建议饮水: '+mid+' ml（'+ (mid/1000).toFixed(1) +' L）\n区间: '+low+'–'+high+' ml'+
    '\n约 '+Math.round(mid/250)+' 杯（250ml）'+
    '\n\n注：运动/高温/哺乳期需额外补充；心肾功能异常遵医嘱';
}
function caffeine(s){
  const m=String(s).trim().match(/^(\d+(?:\.\d+)?)(?:\s*mg)?\s*(?:[,，]\s*(\d+(?:\.\d+)?))?$/i);
  if(!m)return '格式：200,6（摄入 mg,经过小时）';
  const mg=+m[1],h=+(m[2]||0);
  if(mg<=0||mg>2000)return '摄入量需在 1~2000 mg';
  const left=mg*Math.pow(0.5,h/5);
  const safeH=(Math.log(mg/50)/Math.log(2))*5;
  return '摄入 '+mg+' mg｜经过 '+h+' 小时\n剩余约 '+left.toFixed(1)+' mg（半衰期 5 小时）\n降至 50 mg 约需 '+safeH.toFixed(1)+' 小时\n提示：个体差异大，仅作参考';
}
function powerBill(s){
  const p=String(s).trim().split(/[\s,，]+/).map(Number);
  if(p.length<3||p.some(x=>isNaN(x)))return '格式：功率W 每日小时 电价 元/度 [天数]，如 1000 5 0.6 30';
  const w=p[0],hd=p[1],price=p[2],days=p.length>3?p[3]:30;
  if(w<=0||hd<=0||hd>24||price<=0||days<=0)return '功率/小时/电价/天数需为正（小时 ≤24）';
  const kwh=w*hd*days/1000;
  return '功率 '+w+' W｜每天 '+hd+' 小时｜'+days+' 天\n耗电 '+kwh.toFixed(2)+' 度（kWh）\n电费约 '+(kwh*price).toFixed(2)+' 元（'+price+' 元/度）';
}
function alcohol(s){
  const p=String(s).trim().split(/[\s,，]+/).map(Number);
  if(!p.length||p.some(x=>isNaN(x)))return '格式：体重kg 标准杯数 [酒精度% 毫升]，如 70 3';
  const kg=p[0],cups=p.length>1?p[1]:1,abv=p[2],ml=p[3];
  if(kg<=0||kg>300||cups<0)return '体重 1~300 kg，杯数 ≥0';
  const grams=(abv&&ml)?ml*(abv/100)*0.789:cups*14;
  const bac=grams/(kg*0.68);
  return '估算摄入酒精 '+grams.toFixed(1)+' g\n血液酒精约 '+bac.toFixed(2)+'‰（Widmark 粗略）\n代谢约需 '+(grams/10).toFixed(1)+' 小时（按 10 g/h）\n提示：仅供了解，切勿据此驾车；各国法定限值不同';
}

// ===== 生活补充（宠物年龄 / 空调匹数 / 含糖量）=====
function petAge(s){
  const m=String(s).trim().match(/^(猫|cat|狗|dog|大型犬|小型犬)\s*[,，]?\s*([\d.]+)$/i);
  if(!m)return '格式：猫,3 / 狗,5 / 大型犬,4 / 小型犬,4';
  const k=m[1].toLowerCase(),y=+m[2];
  if(!(y>0))return '年龄需大于 0';
  let human,note;
  if(k==='猫'||k==='cat'){human=y<=1?15:(y<=2?24:24+(y-2)*4);note='猫：前两年折 24 岁，此后每年约 4 岁'}
  else if(k==='大型犬'){human=y<=1?12:(y<=2?22:22+(y-2)*5.5);note='大型犬衰老更快'}
  else if(k==='小型犬'){human=y<=1?15:(y<=2?24:24+(y-2)*3.5);note='小型犬衰老较慢'}
  else {human=y<=1?15:(y<=2?24:24+(y-2)*4);note='中型犬按通用折算'}
  return m[1]+' '+y+' 岁 ≈ 人类 '+human.toFixed(1)+' 岁\n'+note+'\n\n注：经验折算，个体差异大';
}
function acSize(s){
  const m=String(s).trim().match(/^([\d.]+)(?:\s*[,，]\s*([\d.]+))?$/);
  if(!m)return '格式：20（房间面积 ㎡）或 20,2.8（面积,层高 m）';
  const area=+m[1],h=+(m[2]||2.8);
  if(!(area>4&&area<200))return '面积范围 5~200 ㎡';
  const base=area*150*(h>3?1.15:1);
  return '面积 '+area+' ㎡｜层高 '+h+' m\n冷负荷估算 '+Math.round(base)+' W\n约合 '+(base/2500).toFixed(2)+
    ' 匹（1 匹≈2500W）\nBTU/h '+Math.round(base*3.412)+'\n建议：西晒/顶楼再加 10~20%';
}
function sugar(s){
  const m=String(s).trim().match(/^([\d.]+)\s*(?:[,，]\s*([\d.]+))?$/);
  if(!m)return '格式：500,10.6（毫升,每 100ml 糖克）';
  const ml=+m[1],per=+(m[2]||10.6);
  if(!(ml>0))return '体积需大于 0';
  const total=ml/100*per;
  return ml+' ml（每 100ml 含糖 '+per+' g）\n总糖 '+total.toFixed(1)+' g\n≈ 方糖 '+(total/4).toFixed(1)+
    ' 块（1 块≈4g）\n≈ WHO 每日建议上限（50g）的 '+(total/50*100).toFixed(0)+'%\n\n注：添加糖建议低于每日能量 10%，最好 5%';
}

// ===== 生活再补充（快递体积重 / 找零组合 / AA 分摊）=====
function volWeight(s){
  const p=String(s).split(/[\s,，]+/).map(Number);
  if(p.length<3||p.some(x=>!isFinite(x)))return '格式：长cm,宽cm,高cm[,实重kg]，如 40,30,20,3';
  const [l,w,h,real]=p;
  if(!(l>0&&w>0&&h>0))return '长宽高需为正数';
  const vol=l*w*h/6000;
  const bill=real!==undefined&&real>0?Math.max(vol,real):vol;
  return '尺寸 '+l+'×'+w+'×'+h+' cm\n体积重 '+vol.toFixed(2)+' kg（÷6000）\n'+
    (real!==undefined?'实重 '+real+' kg\n计费重 '+bill.toFixed(2)+' kg（取大者）':'仅体积重')+
    '\n提示：航空/快递可能按 ÷5000 或 ÷8000，计费以承运方为准';
}
function coinChange(s){
  const n=Math.round(Number(String(s).trim())*100);
  if(!isFinite(n)||n<0)return '格式：金额（元），如 87.6';
  const coins=[10000,5000,2000,1000,500,100,50,10,5,1];
  const names={10000:'100 元',5000:'50 元',2000:'20 元',1000:'10 元',500:'5 元',
    100:'1 元',50:'5 角',10:'1 角',5:'5 分',1:'1 分'};
  let left=n,count=0;const out=[];
  for(const c of coins){
    const k=Math.floor(left/c);
    if(k){out.push(names[c]+' ×'+k);left-=k*c;count+=k}
  }
  return '金额 '+(n/100).toFixed(2)+' 元｜共 '+count+' 张/枚\n'+(out.length?out.join('\n'):'(无需找零)')+
    '\n提示：按人民币面额贪心组合，张数最少';
}
function tipSplit(s){
  const p=String(s).split(/[\s,，]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)))return '格式：总额,人数[,小费%][,折扣%]，如 480,4,10';
  const [total,n,tip=0,disc=0]=p;
  if(!(n>0))return '人数需大于 0';
  const base=total*(1-disc/100);
  const sum=base*(1+tip/100);
  return '原价 '+total.toFixed(2)+' 元'+(disc?'（折扣 '+disc+'%）':'')+
    (tip?'｜小费 '+tip+'%':'')+'\n合计 '+sum.toFixed(2)+' 元\n每人 '+(sum/n).toFixed(2)+' 元（'+n+' 人）\n'+
    '提示：按人数均摊；如需按消费差异分摊请先各自结算';
}

// ===== CSV 增强（筛选 / 排序 / 去重 / 列运算 / 转 SQL）=====
function csvzParse(text){
  const lines=text.split(/\r?\n/).filter(x=>x.trim()!=='');
  if(lines.length<1)return null;
  const split=l=>l.split(',').map(x=>x.trim());
  return {header:split(lines[0]),rows:lines.slice(1).map(split)};
}
function csvzOut(h,rows){return [h.join(',')].concat(rows.map(r=>r.join(','))).join('\n')}
function csvzHead(s){
  const i=s.indexOf('\n');if(i<0)return {cfg:'',body:''};
  return {cfg:s.slice(0,i).trim(),body:s.slice(i+1)}
}
function csvzFilter(s){
  const {cfg,body}=csvzHead(s);const m=cfg.match(/^([^=]+)=(.+)$/);
  if(!m)return '首行写「列名=值」，其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const i=t.header.indexOf(m[1].trim());if(i<0)return '列不存在：'+m[1];
  const rows=t.rows.filter(r=>r[i]===m[2].trim());
  return rows.length?csvzOut(t.header,rows):'无匹配行'
}
function csvzSort(s){
  const {cfg,body}=csvzHead(s);const m=cfg.match(/^([^,，]+)[,，]\s*(asc|desc)?$/i);
  if(!m)return '首行写「列名,asc|desc」，其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const i=t.header.indexOf(m[1].trim());if(i<0)return '列不存在：'+m[1];
  const dir=(m[2]||'asc').toLowerCase()==='desc'?-1:1;
  const rows=[...t.rows].sort((a,b)=>{
    const x=a[i]||'',y=b[i]||'',nx=Number(x),ny=Number(y);
    if(!isNaN(nx)&&!isNaN(ny))return (nx-ny)*dir;
    return x.localeCompare(y,'zh')*dir;
  });
  return csvzOut(t.header,rows)
}
function csvzDedup(s){
  const {cfg,body}=csvzHead(s);const cols=cfg.split(/[,，]/).map(x=>x.trim()).filter(Boolean);
  if(!cols.length)return '首行写去重列（可多列，逗号分隔），其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const idx=cols.map(c=>t.header.indexOf(c));if(idx.some(i=>i<0))return '列不存在：'+cols.join('/');
  const seen=new Set();const rows=[];
  for(const r of t.rows){const k=idx.map(i=>r[i]||'').join('\u0001');if(!seen.has(k)){seen.add(k);rows.push(r)}}
  return csvzOut(t.header,rows)+'\n\n去重后 '+rows.length+' 行（原 '+t.rows.length+' 行）'
}
function csvzMath(s){
  const {cfg,body}=csvzHead(s);const m=cfg.match(/^([^=]+)=(.+)$/);
  if(!m)return '首行写「新列=列A+列B」，支持 + - * /，其后为 CSV';
  const expr=m[2].trim();const e=expr.match(/^([A-Za-z0-9_\u4e00-\u9fa5]+)\s*([+\-*/])\s*([A-Za-z0-9_\u4e00-\u9fa5]+)$/);
  if(!e)return '表达式只支持两列 + - * /';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const ia=t.header.indexOf(e[1]),ib=t.header.indexOf(e[3]);
  if(ia<0||ib<0)return '列不存在：'+e[1]+'/'+e[3];
  const h=[...t.header,m[1].trim()];
  const rows=t.rows.map(r=>{
    const a=Number(r[ia]),b=Number(r[ib]);
    let v='';if(!isNaN(a)&&!isNaN(b)){v=e[2]==='+'?a+b:e[2]==='-'?a-b:e[2]==='*'?a*b:(b===0?'':a/b)}
    return [...r,String(v)]
  });
  return csvzOut(h,rows)
}
function csvzSql(s){
  const {cfg,body}=csvzHead(s);const table=(cfg||'t').replace(/[^\w]/g,'');
  if(!table)return '首行写表名，其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const esc=v=>"'"+String(v).replace(/'/g,"''")+"'";
  return t.rows.map(r=>'INSERT INTO '+table+' ('+t.header.join(', ')+') VALUES ('+r.map(esc).join(', ')+');').join('\n')
}
function csvzPivot(s){
  const {cfg,body}=csvzHead(s);
  const cols=cfg.split(/[,，]/).map(x=>x.trim()).filter(Boolean);
  if(cols.length!==3)return '首行写「行维度列,列维度列,值列」，其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const ri=t.header.indexOf(cols[0]),ci=t.header.indexOf(cols[1]),vi=t.header.indexOf(cols[2]);
  if(ri<0||ci<0||vi<0)return '列不存在：'+cols.join('/');
  const rowKeys=[],colKeys=[],cell=new Map();
  for(const r of t.rows){
    const rk=r[ri]||'',ck=r[ci]||'',raw=(r[vi]||'').trim();
    if(!rowKeys.includes(rk))rowKeys.push(rk);
    if(!colKeys.includes(ck))colKeys.push(ck);
    const k=rk+'\u0001'+ck,prev=cell.get(k),num=Number(raw);
    if(prev===undefined)cell.set(k,raw);
    else{const pn=Number(prev);cell.set(k,!isNaN(pn)&&!isNaN(num)?String(pn+num):prev)}
  }
  const rows=rowKeys.map(rk=>[rk].concat(colKeys.map(ck=>cell.get(rk+'\u0001'+ck)??'')));
  return csvzOut([cols[0]].concat(colKeys),rows)+'\n\n透视结果 '+rowKeys.length+' 行 × '+colKeys.length+' 列（重复值数字求和）';
}
function csvzMelt(s){
  const {cfg,body}=csvzHead(s);
  const idc=cfg.trim();
  if(!idc)return '首行写保留的 id 列名，其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const ii=t.header.indexOf(idc);if(ii<0)return '列不存在：'+idc;
  const vars=t.header.filter((_,i)=>i!==ii);
  if(!vars.length)return '除 id 列外没有可折叠的列';
  const rows=[];
  for(const r of t.rows)for(const v of vars)rows.push([r[ii]||'',v,r[t.header.indexOf(v)]||'']);
  return csvzOut([idc,'变量','值'],rows)+'\n\n长表 '+rows.length+' 行（原 '+t.rows.length+' 行）';
}
function csvzGroup(s){
  const {cfg,body}=csvzHead(s);
  const col=cfg.trim();
  if(!col)return '首行写分组列名，其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const i=t.header.indexOf(col);if(i<0)return '列不存在：'+col;
  const order=[],map=new Map();
  for(const r of t.rows){const k=r[i]||'';if(!map.has(k)){map.set(k,[]);order.push(k)}map.get(k).push(r)}
  if(!order.length)return '无数据行';
  return order.map(k=>'### 组：'+(k||'(空)')+'（'+map.get(k).length+' 行）\n'+csvzOut(t.header,map.get(k))).join('\n\n')+
    '\n\n共 '+order.length+' 组 / '+t.rows.length+' 行';
}

// ===== CSV 再增强（列拆分 / 列合并 / HTML / JSON Lines / 列值替换）=====
function csvzToMd(s){
  const t=csvzParse(String(s));if(!t)return 'CSV 为空';
  const esc=v=>String(v==null?'':v).replace(/\|/g,'\\|');
  const head='| '+t.header.map(esc).join(' | ')+' |';
  const sep='| '+t.header.map(()=>'---').join(' | ')+' |';
  const body=t.rows.map(r=>'| '+t.header.map((_,i)=>esc(r[i])).join(' | ')+' |');
  return [head,sep].concat(body).join('\n')+'\n\n共 '+t.rows.length+' 行 / '+t.header.length+' 列';
}
function csvzStats(s){
  const t=csvzParse(String(s));if(!t)return 'CSV 为空';
  const out=t.header.map((h,i)=>{
    const vals=t.rows.map(r=>r[i]==null?'':r[i]).filter(v=>v!=='');
    const uniq=new Set(vals);
    const nums=vals.map(Number).filter(x=>!isNaN(x));
    let line=h+'：非空 '+vals.length+'｜唯一 '+uniq.size;
    if(vals.length&&nums.length===vals.length){
      const sum=nums.reduce((a,b)=>a+b,0);
      line+='｜min '+Math.min(...nums)+'｜max '+Math.max(...nums)+'｜avg '+(sum/nums.length).toFixed(2);
    }
    return line;
  });
  return '行 '+t.rows.length+' / 列 '+t.header.length+'\n'+out.join('\n');
}
function csvzCols(s){
  const {cfg,body}=csvzHead(s);
  const cols=cfg.split(/[,，]/).map(x=>x.trim()).filter(Boolean);
  if(!cols.length)return '首行写要保留的列名（逗号分隔），其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const idx=cols.map(c=>t.header.indexOf(c));
  const miss=cols.filter((c,k)=>idx[k]<0);
  if(miss.length)return '列不存在：'+miss.join('/');
  return csvzOut(cols,t.rows.map(r=>idx.map(i=>r[i]===undefined?'':r[i])));
}
function cswSplit(s){
  const {cfg,body}=csvzHead(s);const m=cfg.match(/^([^=]+)=(.+)$/);
  if(!m)return '首行写「列名=分隔符」，如 tags=|，其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const i=t.header.indexOf(m[1].trim());if(i<0)return '列不存在：'+m[1];
  const parts=t.rows.map(r=>String(r[i]||'').split(m[2]));
  const n=Math.max(...parts.map(p=>p.length));
  const head=t.header.slice();
  head.splice(i,1,...Array.from({length:n},(_,k)=>m[1].trim()+'_'+(k+1)));
  const rows=t.rows.map((r,k)=>{
    const out=r.slice();
    out.splice(i,1,...Array.from({length:n},(_,j)=>parts[k][j]||''));
    return out;
  });
  return csvzOut(head,rows)+'\n\n拆分为 '+n+' 列（原 '+t.rows.length+' 行）';
}
function cswMerge(s){
  const {cfg,body}=csvzHead(s);const m=cfg.match(/^([^=]+)=(.+)$/);
  if(!m)return '首行写「新列=列A+列B」，其后为 CSV';
  const cols=m[2].split('+').map(x=>x.trim()).filter(Boolean);
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const idx=cols.map(c=>t.header.indexOf(c));if(idx.some(i=>i<0))return '列不存在：'+cols.join('/');
  const rows=t.rows.map(r=>[...r,idx.map(i=>r[i]||'').join('')]);
  return csvzOut([...t.header,m[1].trim()],rows);
}
function cswHtml(s){
  let {cfg,body}=csvzHead(s);
  if(cfg.includes(',')){body=cfg+'\n'+body;cfg=''}
  const t=csvzParse(body);if(!t)return '首行可选标题（留空行表示无标题），其后为 CSV';
  const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const title=cfg.trim();
  return (title?'<h2>'+esc(title)+'</h2>\n':'')+
    '<table>\n<thead><tr>'+t.header.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead>\n<tbody>\n'+
    t.rows.map(r=>'<tr>'+t.header.map((_,i)=>'<td>'+esc(r[i]===undefined?'':r[i])+'</td>').join('')+'</tr>').join('\n')+
    '\n</tbody>\n</table>';
}
function cswNl(s){
  const t=csvzParse(String(s));if(!t)return '粘贴带表头的 CSV';
  return t.rows.map(r=>{
    const o={};t.header.forEach((h,i)=>o[h]=r[i]===undefined?'':r[i]);
    return JSON.stringify(o);
  }).join('\n');
}
function cswReplace(s){
  const {cfg,body}=csvzHead(s);const m=cfg.match(/^([^=]+)=([\s\S]*?)=>([\s\S]*)$/);
  if(!m)return '首行写「列名=旧值=>新值」，其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const i=t.header.indexOf(m[1].trim());if(i<0)return '列不存在：'+m[1];
  let n=0;
  const rows=t.rows.map(r=>{
    const c=[...r];if(c[i]===m[2]){c[i]=m[3];n++}return c;
  });
  return csvzOut(t.header,rows)+'\n\n替换 '+n+' 处';
}

// ===== CSV 基础补充（取前 N 行 / 分组求和 / 空值填充）=====
function csvHead(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写行数 N（0 或省略=全部），其后 CSV';
  const first=String(s).slice(0,i).trim();
  let n=0,body=String(s);
  if(/^\d+$/.test(first)){n=+first;body=String(s).slice(i+1)}
  const rows=body.split(/\r?\n/).filter(x=>x.trim()!=='');
  if(!rows.length)return '请输入 CSV';
  const head=rows[0],data=rows.slice(1);
  const take=n>0?data.slice(0,n):data;
  return [head].concat(take).join('\n')+'\n\n保留 '+take.length+' / '+data.length+' 行';
}
function csvGroupSum(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写「分组列,数值列」，其后 CSV';
  const [gcol,vcol]=String(s).slice(0,i).split(',').map(x=>x.trim());
  if(!gcol||!vcol)return '首行格式：分组列,数值列';
  const rows=parseCSV(String(s).slice(i+1)).filter(x=>x.some(v=>v!==''));
  if(rows.length<2)return '需要表头 + 数据行';
  const gi=rows[0].indexOf(gcol),vi=rows[0].indexOf(vcol);
  if(gi<0||vi<0)return '列不存在，可选：'+rows[0].join(' / ');
  const m=new Map();
  rows.slice(1).forEach(r=>{
    const k=r[gi]||'(空)',v=Number(r[vi])||0;
    const cur=m.get(k)||{sum:0,n:0};
    m.set(k,{sum:cur.sum+v,n:cur.n+1});
  });
  const out=[gcol+','+vcol+'_合计,'+vcol+'_行数'];
  [...m.entries()].sort((a,b)=>b[1].sum-a[1].sum).forEach(([k,v])=>{
    out.push(k+','+v.sum.toFixed(2)+','+v.n);
  });
  return out.join('\n')+'\n\n分组 '+m.size+' 个 / 数据行 '+(rows.length-1);
}
function csvFill(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写「列名=填充值」，其后 CSV';
  const m=String(s).slice(0,i).trim().match(/^(.+?)=(.+)$/);
  if(!m)return '首行格式：列名=填充值';
  const col=m[1].trim(),fill=m[2].trim();
  const rows=parseCSV(String(s).slice(i+1)).filter(x=>x.some(v=>v!==''));
  if(rows.length<2)return '需要表头 + 数据行';
  const idx=rows[0].indexOf(col);
  if(idx<0)return '列不存在，可选：'+rows[0].join(' / ');
  let n=0;
  const out=[rows[0]].concat(rows.slice(1).map(r=>{
    const c=[...r];
    if(!(c[idx]||'').trim()){c[idx]=fill;n++}
    return c;
  }));
  return csvOut(out)+'\n\n填充 '+n+' 格（列 '+col+'）';
}
// ===== CSV 基础再补充（多列算术 / 首尾取样 / 批量列改名）=====
function csvExprEval(expr,get){
  const toks=expr.match(/[A-Za-z_\u4e00-\u9fa5][\w\u4e00-\u9fa5]*|\d+(?:\.\d+)?|[+\-*/()]/g)||[];
  let i=0;
  const peek=()=>toks[i];
  const next=()=>toks[i++];
  const parseE=()=>{
    let v=parseT();
    while(peek()==='+'||peek()==='-'){const op=next();const r=parseT();v=op==='+'?v+r:v-r}
    return v;
  };
  const parseT=()=>{
    let v=parseF();
    while(peek()==='*'||peek()==='/'){const op=next();const r=parseF();v=op==='*'?v*r:(r===0?NaN:v/r)}
    return v;
  };
  const parseF=()=>{
    const t=next();
    if(t===undefined)throw new Error('表达式不完整');
    if(t==='('){const v=parseE();if(next()!==')')throw new Error('括号不匹配');return v}
    if(t==='-')return -parseF();
    if(/^\d/.test(t))return parseFloat(t);
    return get(t);
  };
  const v=parseE();
  if(i<toks.length)throw new Error('多余符号：'+toks[i]);
  return v;
}
function csvColMath(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写「新列=A*B-C」，其后 CSV';
  const m=String(s).slice(0,i).trim().match(/^([^=]+)=(.+)$/);
  if(!m)return '首行格式：新列=列A*列B-列C';
  const newName=m[1].trim(),expr=m[2].trim();
  const rows=String(s).slice(i+1).split(/\r?\n/).filter(x=>x.trim()!=='');
  if(rows.length<2)return '需要表头 + 数据行';
  const split=l=>l.split(',').map(x=>x.trim());
  const head=split(rows[0]);
  const names=[...new Set(expr.match(/[A-Za-z_\u4e00-\u9fa5][\w\u4e00-\u9fa5]*/g)||[])];
  const idx={};
  for(const n of names){
    const k=head.indexOf(n);
    if(k<0)return '列不存在：'+n+'，可选：'+head.join(' / ');
    idx[n]=k;
  }
  const out=[[...head,newName].join(',')];
  let ok=0,err=0;
  for(const l of rows.slice(1)){
    const c=split(l);
    let v;
    try{
      v=csvExprEval(expr,n=>Number(c[idx[n]])||0);
      if(!isFinite(v))throw new Error('非数值');
      v=+v.toFixed(4);ok++;
    }catch(_){v='(计算失败)';err++}
    out.push([...c,v].join(','));
  }
  return out.join('\n')+'\n\n计算成功 '+ok+' 行'+(err?'｜失败 '+err+' 行':'');
}
function csvHeadTail(s){
  const i=String(s).indexOf('\n');
  let n=3,body=String(s);
  if(i>0&&/^\d+$/.test(String(s).slice(0,i).trim())){
    n=parseInt(String(s).slice(0,i).trim(),10)||3;
    body=String(s).slice(i+1);
  }
  const rows=body.split(/\r?\n/).filter(x=>x.trim()!=='');
  if(rows.length<2)return '需要表头 + 数据行（首行可选写行数）';
  const head=rows[0],data=rows.slice(1);
  const k=Math.max(1,n);
  if(data.length<=k*2)return rows.join('\n')+'\n\n共 '+data.length+' 行（未超出首尾各 '+k+' 行）';
  return [head,...data.slice(0,k),'…',...data.slice(-k)].join('\n')+
    '\n\n共 '+data.length+' 行｜首尾各 '+k+' 行';
}
function csvRenameBatch(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写映射（a=id,b=name），其后 CSV';
  const map={};
  for(const pair of String(s).slice(0,i).split(/[,，]/)){
    const k=pair.indexOf('=');
    if(k>0)map[pair.slice(0,k).trim()]=pair.slice(k+1).trim();
  }
  const cnt=Object.keys(map).length;
  if(!cnt)return '首行格式：旧列=新列，逗号分隔';
  const rows=String(s).slice(i+1).split(/\r?\n/).filter(x=>x.trim()!=='');
  if(!rows.length)return '映射后需要表头与数据行';
  const split=l=>l.split(',').map(x=>x.trim());
  const head=split(rows[0]).map(h=>map[h]||h);
  return [head.join(','),...rows.slice(1).map(l=>split(l).join(','))].join('\n')+
    '\n\n改名 '+cnt+' 列';
}
function csvzToHtml(s){
  const t=csvzParse(String(s));if(!t)return 'CSV 为空';
  const esc=v=>String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const head='<tr>'+t.header.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr>';
  const body=t.rows.map(r=>'<tr>'+t.header.map((_,i)=>'<td>'+esc(r[i])+'</td>').join('')+'</tr>');
  return '<table>\n  <thead>'+head+'</thead>\n  <tbody>\n    '+body.join('\n    ')+'\n  </tbody>\n</table>\n\n共 '+t.rows.length+' 行 / '+t.header.length+' 列';
}
function csvToNdjson(s){
  const t=csvzParse(String(s));if(!t)return 'CSV 为空';
  const conv=v=>/^-?\d+(\.\d+)?$/.test(v)?Number(v):(v==='true'?true:v==='false'?false:(v===''?null:v));
  const lines=t.rows.map(r=>{const o={};t.header.forEach((h,i)=>{o[h||('col'+(i+1))]=conv(r[i]===undefined?'':r[i])});return JSON.stringify(o)});
  return lines.join('\n')+'\n\n共 '+lines.length+' 行 NDJSON';
}
function csvNumFilter(s){
  const {cfg,body}=csvzHead(s);
  const m=cfg.match(/^(.+?)\s*(>=|<=|!=|==|>|<|=)\s*(-?[\d.]+)$/);
  if(!m)return '首行写「列名 >= 100」，其后为 CSV';
  const t=csvzParse(body);if(!t)return 'CSV 为空';
  const i=t.header.indexOf(m[1].trim());if(i<0)return '列不存在：'+m[1];
  const op=m[2]==='='?'==':m[2],th=+m[3];
  const ok=v=>{const n=Number(v);if(v===''||isNaN(n))return false;
    switch(op){case '>=':return n>=th;case '<=':return n<=th;case '>':return n>th;case '<':return n<th;case '!=':return n!==th;default:return n===th}};
  const rows=t.rows.filter(r=>ok(r[i]));
  return rows.length?csvzOut(t.header,rows)+'\n\n命中 '+rows.length+' / '+t.rows.length+' 行':'无匹配行（共 '+t.rows.length+' 行）';
}

// ===== CSV 补充（删列 / 取值频次 / 行列转置）=====
function csvxDropCols(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写要删除的列（逗号分隔），其后为 CSV';
  const drop=String(s).slice(0,i).split(',').map(x=>x.trim()).filter(Boolean);
  const r=parseCSV(String(s).slice(i+1)).filter(x=>x.some(v=>v!==''));
  if(!r.length)return '需要表头 + 数据行';
  const keep=r[0].map((h,k)=>k).filter(k=>!drop.includes(r[0][k]));
  if(!keep.length)return '不能删除全部列';
  const miss=drop.filter(d=>!r[0].includes(d));
  return csvOut(r.map(row=>keep.map(k=>row[k]??'')))+(miss.length?'\n\n⚠ 未找到列：'+miss.join(' / '):'');
}
function csvxFreq(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写列名，其后为 CSV';
  const col=String(s).slice(0,i).trim();
  const r=parseCSV(String(s).slice(i+1)).filter(x=>x.some(v=>v!==''));
  if(r.length<2)return '需要表头 + 数据行';
  const idx=r[0].indexOf(col);
  if(idx<0)return '列不存在，可选：'+r[0].join(' / ');
  const m=new Map();
  r.slice(1).forEach(row=>{const v=row[idx]??'';m.set(v,(m.get(v)||0)+1)});
  const total=r.length-1;
  const rows=[...m.entries()].sort((a,b)=>b[1]-a[1]);
  return col+' 取值 '+rows.length+' 种 / '+total+' 行\n'+
    rows.map(([v,c])=>v+' ×'+c+'（'+(c/total*100).toFixed(0)+'%）').join('\n');
}
function csvxTranspose(s){
  const r=parseCSV(String(s)).filter(x=>x.some(v=>v!==''));
  if(!r.length)return '粘贴 CSV（首行表头），行列互换';
  if(r.length>50||r[0].length>30)return '仅支持 ≤50 行 × ≤30 列的小表';
  const w=Math.max(...r.map(x=>x.length));
  const rows=[];
  for(let c=0;c<w;c++)rows.push(r.map(row=>row[c]??''));
  return csvOut(rows);
}

// ===== CSV 再补充（表连接 / 分组 TopN / 向下填充）=====
function csvxJoin(s){
  const parts=String(s).split(/\r?\n---\r?\n/);
  if(parts.length<2)return '首行写键列名，其后表 A，单独一行 --- 后接表 B，如\nid\nid,name\n1,A\n---\nid,city\n1,北京';
  const aLines=parts[0].split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const bLines=parts[1].split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(aLines.length<2||!bLines.length)return '表 A 需表头 + 数据行，表 B 至少需要表头';
  const key=aLines.shift().split(/[,，]/)[0].trim();
  const split=l=>l.split(',').map(x=>x.trim());
  const aHead=split(aLines[0]),bHead=split(bLines[0]);
  const ai=aHead.indexOf(key),bi=bHead.indexOf(key);
  if(ai<0)return '表 A 缺少键列：'+key;
  if(bi<0)return '表 B 缺少键列：'+key;
  const bMap=new Map();
  for(const l of bLines.slice(1)){
    const c=split(l),k=c[bi];
    if(!bMap.has(k))bMap.set(k,[]);
    bMap.get(k).push(c);
  }
  const extraIdx=bHead.map((_,i)=>i).filter(i=>i!==bi);
  const head=[...aHead,...extraIdx.map(i=>bHead[i])];
  const rows=[head.join(',')];
  let hit=0;
  for(const l of aLines.slice(1)){
    const c=split(l);
    const match=bMap.get(c[ai]);
    if(match&&match.length){
      for(const m of match){rows.push([...c,...extraIdx.map(i=>m[i]??'')].join(','));hit++}
    }else rows.push([...c,...extraIdx.map(()=>'')].join(','));
  }
  return rows.join('\n')+'\n\n左连接 '+(aLines.length-1)+' 行｜命中 '+hit+' 行';
}
function csvxTopN(s){
  const lines=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(lines.length<3)return '首行「分组列,排序列,N」，其后 CSV，如\ncity,amount,1';
  const cfg=lines.shift().split(/[,，]/).map(x=>x.trim());
  if(cfg.length<3)return '首行需写 分组列,排序列,N';
  const [gk,sk,nRaw]=cfg;
  const n=Math.max(1,parseInt(nRaw,10)||1);
  const split=l=>l.split(',').map(x=>x.trim());
  const head=split(lines[0]);
  const gi=head.indexOf(gk),si=head.indexOf(sk);
  if(gi<0||si<0)return '列不存在：'+(gi<0?gk:sk);
  const groups=new Map();
  for(const l of lines.slice(1)){
    const c=split(l),k=c[gi];
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(c);
  }
  const out=[head.join(',')];
  for(const [,rows] of groups){
    rows.sort((x,y)=>{
      const a=Number(x[si]),b=Number(y[si]);
      if(!isNaN(a)&&!isNaN(b))return b-a;
      return String(y[si]).localeCompare(String(x[si]),'zh');
    });
    rows.slice(0,n).forEach(r=>out.push(r.join(',')));
  }
  return out.join('\n')+'\n\n分组 '+groups.size+' 个｜每组取前 '+n+' 行';
}
function csvxFillDown(s){
  const lines=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(lines.length<2)return '需要表头与至少一行数据';
  const split=l=>l.split(',').map(x=>x.trim());
  const head=split(lines[0]);
  const rows=lines.slice(1).map(split);
  let filled=0;
  for(let i=1;i<rows.length;i++){
    for(let j=0;j<head.length;j++){
      const cur=rows[i][j],prev=rows[i-1][j];
      if((cur===undefined||cur==='')&&prev!==undefined&&prev!==''){rows[i][j]=prev;filled++}
    }
  }
  return [head.join(','),...rows.map(r=>r.join(','))].join('\n')+'\n\n向下填充 '+filled+' 格';
}

// ===== 路径与文件（解析 / 重命名预览 / 斜杠 / 大小 / 拼接）=====
function fpParse(s){
  const p=s.trim();if(!p)return '请输入文件路径';
  const n=p.replace(/\\/g,'/');
  const abs=n.startsWith('/')||/^[A-Za-z]:\//.test(n);
  const segs=n.split('/').filter(Boolean);
  const file=segs.length?segs[segs.length-1]:'';
  const i=file.lastIndexOf('.');
  const ext=i>0?file.slice(i+1):'';
  const stem=i>0?file.slice(0,i):file;
  const dir=n.slice(0,Math.max(0,n.lastIndexOf('/')))||(abs?'/':'');
  return '路径: '+p+'\n绝对路径: '+(abs?'是':'否')+'\n目录: '+dir+
    '\n文件名: '+file+'\n主名: '+stem+'\n扩展名: '+(ext||'(无)')+'\n层级: '+segs.length;
}
function fpRename(s){
  const lines=String(s).split(/\r?\n/);
  const cfg=(lines.shift()||'').split('|');
  const pre=cfg[0]||'',suf=cfg[1]||'';
  const names=lines.map(x=>x.trim()).filter(Boolean);
  if(!names.length)return '首行「前缀|后缀」，其后每行一个文件名';
  return names.map((x,i)=>{
    const k=x.lastIndexOf('.');
    const stem=k>0?x.slice(0,k):x,ext=k>0?x.slice(k):'';
    return (i+1)+'. '+pre+stem+suf+ext;
  }).join('\n')+'\n\n共 '+names.length+' 个（仅预览，不修改文件）';
}
function fpSlash(s){
  const p=s.trim();if(!p)return '请输入路径';
  const unix=p.replace(/\\/g,'/').replace(/\/{2,}/g,'/');
  const win=unix.replace(/\//g,'\\');
  return 'Unix: '+unix+'\nWindows: '+win;
}
function fpSize(s){
  const t=String(s).trim().toLowerCase();
  const m=t.match(/^([\d.]+)\s*(b|kb|mb|gb|tb|k|m|g|t)?$/);
  if(!m)return '格式：1536 或 1.5 GB';
  const units={b:1,kb:1024,k:1024,mb:1048576,m:1048576,gb:1073741824,g:1073741824,tb:1099511627776,t:1099511627776};
  const bytes=Number(m[1])*(units[m[2]||'b']||1);
  const fmt=n=>n>=1099511627776?(n/1099511627776).toFixed(2)+' TB':n>=1073741824?(n/1073741824).toFixed(2)+' GB':n>=1048576?(n/1048576).toFixed(2)+' MB':n>=1024?(n/1024).toFixed(2)+' KB':n+' B';
  return '输入: '+m[1]+' '+(m[2]||'B').toUpperCase()+'\n字节: '+Math.round(bytes)+
    '\n格式化: '+fmt(bytes)+'\n1024 进制: '+(bytes/1024).toFixed(2)+' KB';
}
function fpJoin(s){
  const lines=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return '每行「基准路径, 相对路径」，如 /a/b/c.txt, ../d.txt';
  return lines.map(line=>{
    const i=line.search(/[,，]/);
    if(i<0)return line+' → (缺少逗号)';
    const base=line.slice(0,i).trim().replace(/\\/g,'/');
    const rel=line.slice(i+1).trim().replace(/\\/g,'/');
    if(rel.startsWith('/'))return line+' → '+rel;
    const abs=base.startsWith('/')||/^[A-Za-z]:\//.test(base);
    const segs=base.split('/').filter(Boolean);
    if(!base.endsWith('/'))segs.pop();
    for(const part of rel.split('/')){
      if(!part||part==='.')continue;
      if(part==='..'){if(segs.length)segs.pop();continue}
      segs.push(part);
    }
    return line+' → '+(abs?'/':'')+segs.join('/');
  }).join('\n');
}
function fpxPattern(pat){
  const s=pat.replace(/\\/g,'/');
  let re='^';
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(c==='*'){
      if(s[i+1]==='*'){re+='.*';i++}
      else re+='[^/]*';
    }else if(c==='?')re+='[^/]';
    else re+=c.replace(/[.+^${}()|[\]\\]/g,'\\$&');
  }
  return new RegExp(re+'$');
}
function fpxGlob(s){
  const lines=String(s).split(/\r?\n/).filter(x=>x.trim()!=='');
  if(lines.length<2)return '首行写通配符（支持 * ? **），其后每行一个路径';
  const pat=lines[0].trim();
  let re;
  try{re=fpxPattern(pat)}catch(e){return '通配符无效：'+e.message}
  const hits=lines.slice(1).filter(x=>re.test(x.trim().replace(/\\/g,'/')));
  return '匹配 '+hits.length+' / '+(lines.length-1)+'\n'+(hits.length?hits.join('\n'):'(无匹配)');
}
function fpxExt(s){
  const lines=String(s).split(/\r?\n/).filter(x=>x.trim()!=='');
  if(lines.length<2)return '首行写扩展名（逗号分隔，如 .md,.txt），其后每行一个路径';
  const exts=lines[0].split(/[,，\s]+/).map(x=>x.trim().toLowerCase().replace(/^\./,'')).filter(Boolean);
  const hits=lines.slice(1).filter(x=>{
    const m=x.trim().match(/\.([A-Za-z0-9]+)$/);
    return m&&exts.includes(m[1].toLowerCase());
  });
  return '命中 '+hits.length+' / '+(lines.length-1)+'（'+exts.map(e=>'.'+e).join(' ')+'）\n'+(hits.length?hits.join('\n'):'(无匹配)');
}
function fpxTree(s){
  const paths=String(s).split(/\r?\n/).map(x=>x.trim().replace(/\\/g,'/')).filter(Boolean);
  if(!paths.length)return '每行一个文件路径';
  const root={};
  paths.forEach(p=>{
    let node=root;
    p.split('/').filter(Boolean).forEach(seg=>{node[seg]=node[seg]||{};node=node[seg]});
  });
  const walk=(node,ind)=>Object.keys(node).sort().map(k=>{
    const kids=Object.keys(node[k]);
    const line='  '.repeat(ind)+(kids.length?'▸ ':'· ')+k;
    return kids.length?line+'\n'+walk(node[k],ind+1):line;
  }).join('\n');
  return '共 '+paths.length+' 个路径\n'+walk(root,0);
}
function fpxExtStat(s){
  const items=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!items.length)return '每行一个文件名或路径';
  const m=new Map();let none=0;
  items.forEach(x=>{
    const mm=x.match(/\.([A-Za-z0-9]+)$/);
    if(mm)m.set(mm[1].toLowerCase(),(m.get(mm[1].toLowerCase())||0)+1);
    else none++;
  });
  const rows=[...m.entries()].sort((a,b)=>b[1]-a[1]).map(([k,v])=>'.'+k+'  ×'+v);
  if(none)rows.push('(无扩展名)  ×'+none);
  return '共 '+items.length+' 个文件 / '+m.size+' 种扩展名\n'+rows.join('\n');
}
function fpxRel(s){
  const paths=String(s).split(/\r?\n/).map(x=>x.trim().replace(/\\/g,'/')).filter(Boolean);
  if(paths.length<2)return '至少两行路径，自动去掉公共目录前缀';
  const dirs=paths.map(p=>{const i=p.lastIndexOf('/');return i>=0?p.slice(0,i):''});
  const segs=dirs[0].split('/').filter(Boolean);
  let n=0;
  while(n<segs.length&&dirs.every(d=>d.split('/').filter(Boolean)[n]===segs[n]))n++;
  const prefix='/'+segs.slice(0,n).join('/');
  return '公共前缀: '+(n?prefix:'(无)')+'\n'+paths.map(p=>{
    const rel=p.slice(n?prefix.length+1:0);
    return p+' → '+rel;
  }).join('\n');
}
function fpzNorm(p){
  const t=String(p).trim().replace(/\\/g,'/');
  const abs=t.startsWith('/');
  const segs=[];
  for(const part of t.split('/')){
    if(!part||part==='.')continue;
    if(part==='..'){if(segs.length&&segs[segs.length-1]!=='..')segs.pop();else if(!abs)segs.push('..');continue}
    segs.push(part);
  }
  return (abs?'/':'')+segs.join('/');
}
function fpzRelcalc(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写基准目录，其后每行一个目标路径';
  const base=fpzNorm(s.slice(0,i));
  const targets=s.slice(i+1).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!targets.length)return '没有目标路径';
  const a=base.split('/').filter(Boolean);
  return targets.map(t=>{
    const b=fpzNorm(t).split('/').filter(Boolean);
    let k=0;while(k<a.length&&k<b.length&&a[k]===b[k])k++;
    const rel=[...Array(a.length-k).fill('..'),...b.slice(k)].join('/')||'.';
    return t+' → '+rel;
  }).join('\n');
}
function fpzRenum(s){
  const lines=String(s).split(/\r?\n/);
  const tpl=(lines.shift()||'').trim();
  if(!tpl)return '首行写命名模板，可用 {name} {ext} {i} {i:03d}';
  const names=lines.map(x=>x.trim()).filter(Boolean);
  if(!names.length)return '模板后每行一个原文件名';
  const pad=m=>{const mm=tpl.match(/\{i:0(\d)d\}/);return mm?String(m).padStart(+mm[1],'0'):String(m)};
  return names.map((x,i)=>{
    const k=x.lastIndexOf('.');
    const stem=k>0?x.slice(0,k):x,ext=k>0?x.slice(k+1):'';
    const out=tpl.replace(/\{i:0(\d)d\}/g,m=>pad(i+1)).replace(/\{i\}/g,String(i+1))
      .replace(/\{name\}/g,stem).replace(/\{ext\}/g,ext);
    return (i+1)+'. '+out;
  }).join('\n')+'\n\n共 '+names.length+' 个（仅预览，不修改文件）';
}
function fpzSanitize(s){
  const names=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!names.length)return '每行一个文件名，清洗非法字符与保留名';
  const resv=/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;
  let changed=0;
  const out=names.map(x=>{
    const k=x.lastIndexOf('.');
    const stem=k>0?x.slice(0,k):x,ext=k>0?x.slice(k):'';
    let y=stem.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/\s+/g,' ').replace(/^[. ]+|[. ]+$/g,'')||'untitled';
    if(resv.test(y))y='_'+y;
    const r=y+ext.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'');
    if(r!==x)changed++;
    return x+' → '+r;
  });
  return out.join('\n')+'\n\n修改 '+changed+' / '+names.length+' 个（仅预览，不修改文件）';
}
function natsortPaths(s){
  const rows=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个路径/文件名';
  const coll=new Intl.Collator('zh',{numeric:true,sensitivity:'base'});
  return [...rows].sort(coll.compare).join('\n')+'\n\n共 '+rows.length+' 条（自然排序：a2 < a10）';
}
function pathPrefixSwap(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写「旧前缀 => 新前缀」，其后为路径列表';
  const cfg=s.slice(0,i).trim(),body=s.slice(i+1);
  const m=cfg.match(/^(.+?)\s*=>\s*(.*)$/);
  if(!m)return '首行格式：旧前缀 => 新前缀';
  const rows=body.split(/\r?\n/).filter(x=>x.trim()!=='');
  if(!rows.length)return '其后每行一个路径';
  let hit=0;
  const out=rows.map(r=>{if(r.startsWith(m[1])){hit++;return m[2]+r.slice(m[1].length)}return r});
  return out.join('\n')+'\n\n替换 '+hit+' / '+rows.length+' 条';
}
function pathCheck(s){
  const rows=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个路径';
  const badChar=/[<>:"|?*\u0000-\u001f]/;
  const res=rows.slice(0,100).map(p=>{
    const issues=[];
    if(badChar.test(p))issues.push('含 Windows 非法字符');
    if(/(^|\/)\.{1,2}\//.test(p))issues.push('含 . 或 .. 段（建议规范化）');
    if(/\/\//.test(p))issues.push('连续斜杠');
    if(/\/$/.test(p)&&p.length>1)issues.push('末尾斜杠（多为目录）');
    if(p.length>260)issues.push('长度 > 260（Windows 传统上限）');
    if(/(^|\/)(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\.|$)/i.test(p))issues.push('Windows 保留名');
    if(!p.startsWith('/')&&!/^[A-Za-z]:/.test(p)&&!p.startsWith('~'))issues.push('相对路径');
    return (issues.length?'✗ ':'✓ ')+p+(issues.length?'\n   - '+issues.join('\n   - '):'');
  });
  return res.join('\n')+'\n\n检查 '+Math.min(rows.length,100)+' 条';
}

// ===== 路径扩展（目录提取 / 扩展名替换 / 深度分析）=====
function dirExtract(s){
  const rows=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个路径，如 /a/b/c.txt';
  const dirs=new Set();
  for(const p of rows){
    const q=p.replace(/\\/g,'/');
    const i=q.lastIndexOf('/');
    dirs.add(i>0?q.slice(0,i):(i===0?'/':'(当前目录)'));
  }
  const list=[...dirs];
  return '共 '+list.length+' 个目录 / '+rows.length+' 条路径\n'+list.join('\n');
}
function extSwap(s){
  const rows=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(rows.length<2)return '首行写新扩展名（如 .md，留空为去掉），其后每行文件名';
  let ext=rows[0];
  if(ext&&ext[0]!=='.')ext='.'+ext;
  return rows.slice(1,201).map(line=>{
    const m=line.match(/^(.*?)(\.[^./\\]+)?$/);
    return line+' → '+(m[1]||line)+ext;
  }).join('\n')+'\n\n共 '+(rows.length-1)+' 条（只替换最后一段扩展名，仅预览）';
}
function pathDepth(s){
  const p=String(s).trim();
  if(!p)return '输入一个路径，如 /srv/app/logs/a.log';
  const norm=p.replace(/\\/g,'/');
  const abs=norm.startsWith('/')||/^[A-Za-z]:\//.test(norm);
  const segs=norm.split('/').filter(x=>x&&x!=='.');
  const isDir=/\/$/.test(norm);
  const file=isDir?'(目录)':(segs[segs.length-1]||'');
  const dirs=isDir?segs:segs.slice(0,-1);
  return p+'\n类型: '+(abs?'绝对路径':'相对路径')+
    '\n目录深度: '+dirs.length+
    '\n总段数: '+segs.length+
    '\n文件名: '+file+
    '\n目录部分: '+(abs?'/':'')+dirs.join('/')+
    (dirs.length>8?'\n⚠ 层级较深（>8），注意 Windows 260 字符上限':'');
}

// ===== 路径再补充（清单转 CSV / 大小合计 / 同名文件检测）=====
function pathCsv(s){
  const rows=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个路径';
  const split=p=>{
    const norm=p.replace(/\\/g,'/');
    const idx=norm.lastIndexOf('/');
    const dir=idx>=0?norm.slice(0,idx):'';
    const base=idx>=0?norm.slice(idx+1):norm;
    const dot=base.lastIndexOf('.');
    const stem=dot>0?base.slice(0,dot):base;
    const ext=dot>0?base.slice(dot+1):'';
    return [dir,base,stem,ext];
  };
  const esc=v=>/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
  const out=['path,dir,name,stem,ext'].concat(rows.map(r=>[r,...split(r)].map(esc).join(',')));
  return out.join('\n')+'\n\n共 '+rows.length+' 条';
}
function sizeSum(s){
  const rows=String(s).split(/\r?\n|,/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个大小，如 1.5 GB / 200 MB / 1024';
  const U={b:1,kb:1024,mb:1048576,gb:1073741824,tb:1099511627776};
  const CN={字节:'b',千字节:'kb',兆:'mb',吉:'gb'};
  const norm=u=>{const t=String(u||'b').toLowerCase();return U[t]?t:(CN[t]||null)};
  let total=0;
  for(const r of rows){
    const m=r.match(/^([\d.]+)\s*([A-Za-z\u4e00-\u9fa5]+)?$/);
    if(!m)return '无法解析：'+r;
    const unit=norm(m[2]);
    if(!unit)return '不支持单位：'+(m[2]||'');
    total+=(+m[1])*U[unit];
  }
  return '条目 '+rows.length+'｜合计 '+total+' 字节\n= '+(total/1024).toFixed(2)+' KB\n= '+
    (total/1048576).toFixed(2)+' MB\n= '+(total/1073741824).toFixed(3)+' GB';
}
function dupBase(s){
  const rows=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个路径，检查同名文件';
  const m=new Map();
  for(const p of rows){
    const norm=p.replace(/\\/g,'/');
    const base=norm.slice(norm.lastIndexOf('/')+1);
    if(!m.has(base))m.set(base,[]);
    m.get(base).push(p);
  }
  const dups=[...m.entries()].filter(([,v])=>v.length>1);
  if(!dups.length)return '未发现同名文件 ✓（共 '+rows.length+' 条路径）';
  return '同名文件 '+dups.length+' 组（共 '+rows.length+' 条路径）\n'+
    dups.map(([k,v])=>'\n'+k+' ×'+v.length+'\n'+v.map(x=>'  '+x).join('\n')).join('\n');
}
// ===== 路径补充（file URL / shell 引号 / 层级分布）=====
function pathUrl(s){
  const t=String(s).trim();
  if(!t)return '输入本地路径或 file:// URL';
  if(/^file:\/\//i.test(t)){
    let p=t.replace(/^file:\/\//i,'');
    try{p=decodeURIComponent(p)}catch(e){}
    return '本地路径：'+p+'\nWindows 请去掉开头斜杠（/C:/x → C:/x）';
  }
  const n=t.replace(/\\/g,'/');
  const abs=n.startsWith('/')?n:'/'+n;
  return 'file URL：file://'+encodeURI(abs).replace(/#/g,'%23').replace(/\?/g,'%3F');
}
function pathQuote(s){
  const lines=String(s).split(/\r?\n/).filter(x=>x.trim());
  if(!lines.length)return '每行一个路径';
  const q=l=>/^[A-Za-z0-9_./@%+=:,~-]+$/.test(l)?l:"'"+l.replace(/'/g,"'\\''")+"'";
  const out=lines.map(q);
  return '需加引号 '+out.filter((x,i)=>x!==lines[i]).length+' / '+lines.length+' 条\n'+out.join('\n');
}
function pathLevelStat(s){
  const lines=String(s).split(/\r?\n/).map(x=>x.trim().replace(/\\/g,'/')).filter(Boolean);
  if(!lines.length)return '每行一个路径';
  const cnt=new Map();
  let max=0;
  lines.forEach(l=>{
    const seg=l.split('/').filter(Boolean);
    max=Math.max(max,seg.length);
    seg.forEach((x,i)=>cnt.set(i+1,(cnt.get(i+1)||0)+1));
  });
  const rows=[];
  for(let i=1;i<=max;i++)rows.push('第 '+i+' 层：'+(cnt.get(i)||0)+' 条');
  return '共 '+lines.length+' 个路径｜最大深度 '+max+'\n'+rows.join('\n');
}

// ===== 图片处理（本地 canvas：压缩 / 转格式 / 缩略图 / 信息 / 尺寸参数）=====
function imSrc(s){return typeof s==='string'?s:(s&&s.src)||''}
function imParam(s){const v=s&&s.param!==undefined?s.param:'';return String(v).trim()}
function imLoad(src){
  return new Promise((res,rej)=>{
    const img=new Image();
    img.onload=()=>res(img);
    img.onerror=()=>rej(new Error('图片解码失败'));
    img.src=imSrc(src);
  });
}
function imDraw(img,w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  c.getContext('2d').drawImage(img,0,0,w,h);
  return c;
}
async function imInfo(s){
  const img=await imLoad(s);
  const c=imDraw(img,img.width,img.height);
  const jpg=c.toDataURL('image/jpeg',0.8);
  return '尺寸: '+img.width+'×'+img.height+
    '\n宽高比: '+(img.width/img.height).toFixed(3)+
    '\n原图体积: ~'+Math.round(imSrc(s).length*0.75/1024)+' KB'+
    '\nJPEG 0.8 估算: ~'+Math.round(jpg.length*0.75/1024)+' KB'+
    '\n总像素: '+(img.width*img.height/1e6).toFixed(2)+' MP';
}
async function imJpeg(s){
  const img=await imLoad(s);
  const c=imDraw(img,img.width,img.height);
  const q=Math.min(1,Math.max(0.1,(Number(imParam(s))||80)/100));
  return {kind:'image',dataUrl:c.toDataURL('image/jpeg',q),name:'compressed.jpg'};
}
async function imPng(s){
  const img=await imLoad(s);
  const c=imDraw(img,img.width,img.height);
  return {kind:'image',dataUrl:c.toDataURL('image/png'),name:'converted.png'};
}
async function imWebp(s){
  const img=await imLoad(s);
  const c=imDraw(img,img.width,img.height);
  return {kind:'image',dataUrl:c.toDataURL('image/webp',0.9),name:'converted.webp'};
}
async function imThumb(s){
  const img=await imLoad(s);
  const r=Math.min(1,1280/Math.max(img.width,img.height));
  const w=Math.max(1,Math.round(img.width*r)),h=Math.max(1,Math.round(img.height*r));
  const c=imDraw(img,w,h);
  return {kind:'image',dataUrl:c.toDataURL('image/jpeg',0.85),name:'thumb_'+w+'x'+h+'.jpg'};
}
async function imWidth(s){
  const img=await imLoad(s);
  const w=Math.max(1,Math.min(8000,Math.round(Number(imParam(s))||img.width)));
  const h=Math.max(1,Math.round(img.height*w/img.width));
  const c=imDraw(img,w,h);
  return {kind:'image',dataUrl:c.toDataURL('image/jpeg',0.85),name:'resized_'+w+'x'+h+'.jpg'};
}
async function imQuality(s){
  const img=await imLoad(s);
  const n=Number(imParam(s));
  const q=n>1?Math.min(100,n)/100:(n>0?n:0.8);
  const c=imDraw(img,img.width,img.height);
  return {kind:'image',dataUrl:c.toDataURL('image/jpeg',q),name:'q'+Math.round(q*100)+'.jpg'};
}
async function imSquare(s){
  const img=await imLoad(s);
  const n=Number(imParam(s));
  const side=Math.max(1,Math.min(Math.min(img.width,img.height),n>0?Math.round(n):Math.min(img.width,img.height)));
  const x=Math.round((img.width-side)/2),y=Math.round((img.height-side)/2);
  const c=document.createElement('canvas');
  c.width=side;c.height=side;
  c.getContext('2d').drawImage(img,x,y,side,side,0,0,side,side);
  return {kind:'image',dataUrl:c.toDataURL('image/jpeg',0.9),name:'square_'+side+'.jpg'};
}

// ===== 文本分析（字数与阅读时长 / 词频 / 段落句 / 标点 / 重复）=====
function taStats(s){
  const t=String(s);if(!t.trim())return '粘贴一段文本，统计字数与阅读时长';
  const cjk=(t.match(/[\u4e00-\u9fa5]/g)||[]).length;
  const words=(t.match(/[A-Za-z][A-Za-z'-]*/g)||[]).length;
  const nums=(t.match(/\d+(?:\.\d+)?/g)||[]).length;
  const punct=(t.match(/[，。！？；：、,.!?;:'"“”‘’（）()\[\]【】《》<>—\-…]/g)||[]).length;
  const chars=t.replace(/\s/g,'').length;
  const lines=t.split(/\r?\n/).filter(x=>x.trim()).length;
  const paras=t.split(/\n\s*\n/).filter(x=>x.trim()).length;
  const mins=cjk/300+words/200;
  const read=mins<1?Math.max(1,Math.round(mins*60))+' 秒':mins.toFixed(1)+' 分钟';
  return '总字符（不含空白）: '+chars+'\n中文字: '+cjk+'\n英文词: '+words+'\n数字: '+nums+
    '\n标点: '+punct+'\n非空行: '+lines+'\n段落: '+paras+'\n预计阅读: '+read;
}
function taTop(s){
  const lines=String(s).split(/\r?\n/);
  let n=10;
  if(/^\d+$/.test((lines[0]||'').trim())){n=Math.max(1,Math.min(50,+lines[0].trim()));lines.shift()}
  const t=lines.join('\n').trim();if(!t)return '首行可写 TopN（如 20），其后粘贴文本';
  const stop=new Set(['的','了','和','是','在','我','有','就','不','人','都','一','上','也','很','到','说','要','去','你','会','着','这','那','与','及','或','而','被','把','让','对','从','为','以','于','中','之','其','并','等','个','可以','需要','进行','通过','这个','那个','什么','怎么','如何']);
  const freq=new Map();
  for(const seg of (t.match(/[\u4e00-\u9fa5]{2,}/g)||[])){
    for(let i=0;i<seg.length-1;i++){const g=seg.slice(i,i+2);if(stop.has(g))continue;freq.set(g,(freq.get(g)||0)+1)}
  }
  for(const w of (t.toLowerCase().match(/[a-z][a-z0-9_+-]{2,}/g)||[])){
    if(['the','and','for','with','that','this','from','are','was','were','have','has','had','not','but','you','your','can','will','would','should','there','their','they','them','then','than','into','about','over','under','more','most','some','such','only','also','been','being','when','what','which','who','how','why','all','any','each','other','our','out','use','using','used'].includes(w))continue;
    freq.set(w,(freq.get(w)||0)+1);
  }
  const top=[...freq.entries()].sort((a,b)=>b[1]-a[1]).slice(0,n);
  if(!top.length)return '未提取到关键词（文本过短或无有效词）';
  const max=top[0][1];
  return 'Top '+top.length+' 词频（权重=词频/最高词频）\n'+top.map(([k,v],i)=>String(i+1).padStart(2)+'. '+k+'  ×'+v+'  权重 '+(v/max).toFixed(2)).join('\n');
}
function taPara(s){
  const t=String(s).trim();if(!t)return '粘贴文本，统计段落与句子';
  const paras=t.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
  const sents=t.split(/[。！？!?；;]+/).map(x=>x.trim()).filter(Boolean);
  const lens=sents.map(x=>x.length);
  const avg=lens.length?(lens.reduce((a,b)=>a+b,0)/lens.length).toFixed(1):'0';
  const long=sents[lens.indexOf(Math.max(...lens))]||'';
  return '段落: '+paras.length+'\n句子: '+sents.length+'\n平均句长: '+avg+' 字'+
    '\n最长句: '+(long.length||0)+' 字\n'+(long?'最长句内容: '+long.slice(0,60):'');
}
function taPunct(s){
  const t=String(s);if(!t.trim())return '粘贴文本，统计标点';
  const cjkP=/[，。！？；：、（）【】《》“”‘’…—]/g;
  const enP=/[,.!?;:'"()\[\]<>-]/g;
  const n1=(t.match(cjkP)||[]).length,n2=(t.match(enP)||[]).length;
  const chars=t.replace(/\s/g,'').length||1;
  const map=new Map();
  (t.match(/[，。！？；：、,.!?;:'"()（）【】《》“”‘’…—\-]/g)||[]).forEach(c=>map.set(c,(map.get(c)||0)+1));
  const rows=[...map.entries()].sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' ×'+v);
  return '中文标点: '+n1+'\n英文标点: '+n2+'\n标点密度: '+(100*(n1+n2)/chars).toFixed(1)+'%'+
    '\n'+(rows.length?rows.join('｜'):'(无标点)');
}
function taDup(s){
  const lines=String(s).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return '每行一句或一条，检测重复';
  const cnt=new Map();lines.forEach(x=>cnt.set(x,(cnt.get(x)||0)+1));
  const dup=[...cnt.entries()].filter(([,v])=>v>1).sort((a,b)=>b[1]-a[1]);
  const dupLines=lines.length-new Set(lines).size;
  return '总行数: '+lines.length+'\n唯一行: '+new Set(lines).size+'\n重复行数: '+dupLines+
    '\n重复占比: '+Math.round(dupLines/lines.length*100)+'%'+
    (dup.length?'\n重复明细: '+dup.slice(0,10).map(([k,v])=>k.slice(0,20)+' ×'+v).join('｜'):'\n无重复内容');
}
function taRead(s){
  const t=String(s).trim();if(!t)return '粘贴文本，评估阅读难度';
  const sents=t.split(/[。！？!?；;]+/).map(x=>x.trim()).filter(Boolean);
  if(!sents.length)return '未识别到句子';
  const lens=sents.map(x=>x.length);
  const avg=lens.reduce((a,b)=>a+b,0)/lens.length;
  const long=lens.filter(n=>n>40).length;
  const longPct=Math.round(long/lens.length*100);
  const level=avg<=15?'易读':avg<=30?'中等':'偏难';
  return '句子数: '+sents.length+'\n平均句长: '+avg.toFixed(1)+' 字\n长句(>40字): '+long+'（'+longPct+'%）'+
    '\n评级：'+level+'\n建议：'+(level==='易读'?'保持当前节奏':'拆分长句，单句控制在 30 字内');
}
function taSensitive(s){
  const t=String(s);if(!t.trim())return '粘贴文案，扫描极限词与个人信息';
  const words=['最佳','最好','最低','最高','第一','唯一','首个','顶级','极致','国家级','世界级','100%','绝对','万能','永久','全网最'];
  const hit=words.filter(w=>t.includes(w));
  const phone=(t.match(/1[3-9]\d{9}/g)||[]).length;
  const idc=(t.match(/\d{17}[\dXx]/g)||[]).length;
  const mail=(t.match(/[\w.+-]+@[\w-]+\.[\w.]+/g)||[]).length;
  const rows=[];
  if(hit.length)rows.push('极限词: '+hit.join('、'));
  if(phone)rows.push('手机号: '+phone+' 处');
  if(idc)rows.push('身份证: '+idc+' 处');
  if(mail)rows.push('邮箱: '+mail+' 处');
  return rows.length?('命中 '+rows.length+' 类风险\n'+rows.join('\n')+'\n建议：外发前替换或脱敏'):'未命中极限词/手机号/身份证/邮箱\n仍建议人工复核行业禁用表述';
}
function taSpacing(s){
  const t=String(s);if(!t.trim())return '粘贴中英混排文本，检查缺失空格';
  let out='';let n=0;
  const isCjk=c=>/[\u4e00-\u9fa5]/.test(c);
  const isAscii=c=>/[A-Za-z0-9]/.test(c);
  for(let i=0;i<t.length;i++){
    out+=t[i];
    const a=t[i],b=t[i+1];
    if(!b)continue;
    if((isCjk(a)&&isAscii(b))||(isAscii(a)&&isCjk(b))){out+=' ';n++}
  }
  return '修改 '+n+' 处\n建议文本:\n'+out.slice(0,1200);
}
function taSimdup(s){
  const lines=String(s).split(/\r?\n/);
  let th=0.8;
  if(/^0?\.\d+$/.test((lines[0]||'').trim())){th=Math.max(0.5,Math.min(0.99,parseFloat(lines[0].trim())));lines.shift()}
  const rows=lines.map(x=>x.trim()).filter(Boolean).slice(0,300);
  if(!rows.length)return '首行可写阈值(0.5-0.99，默认0.8)，其后每行一条';
  const bg=x=>{const t=x.replace(/\s/g,'');const g=new Set();for(let i=0;i<t.length-1;i++)g.add(t.slice(i,i+2));if(!g.size)g.add(t);return g};
  const lev=(a,b)=>{
    a=a.slice(0,120);b=b.slice(0,120);
    const m=a.length,n=b.length;
    if(!m)return n;if(!n)return m;
    let prev=[];for(let j=0;j<=n;j++)prev[j]=j;
    for(let i=1;i<=m;i++){
      const cur=[i];
      for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
      prev=cur;
    }
    return prev[n];
  };
  const kept=[];let mergedN=0;const samples=[];
  for(const line of rows){
    const gl=bg(line);let hit=null;
    for(const k of kept){
      if(Math.abs(line.length-k.line.length)>Math.max(4,Math.round(Math.max(line.length,k.line.length)*0.3)))continue;
      let inter=0;gl.forEach(v=>{if(k.g.has(v))inter++});
      const jac=inter/(gl.size+k.g.size-inter||1);
      if(jac<0.4)continue;
      const sim=1-lev(line,k.line)/Math.max(line.length,k.line.length||1);
      if(sim>=th){hit=k;break}
    }
    if(hit){mergedN++;if(samples.length<8)samples.push(line+' ≈ '+hit.line)}
    else kept.push({line,g:gl});
  }
  return '输入行: '+rows.length+'\n保留: '+kept.length+'\n合并: '+mergedN+'（阈值 '+th+'）'+
    (mergedN?'\n被合并示例:\n'+samples.map(x=>'· '+x.slice(0,60)).join('\n'):'\n无近似重复行，可直接使用');
}
function taSummary(s){
  const lines=String(s).split(/\r?\n/);
  let n=3;
  if(/^\d+$/.test((lines[0]||'').trim())){n=Math.max(1,Math.min(10,parseInt(lines[0].trim(),10)));lines.shift()}
  const t=lines.join('\n').trim();
  if(!t)return '首行可写摘要句数（默认 3），其后粘贴长文';
  const sents=t.split(/[。！？!?；;\n]+/).map(x=>x.trim()).filter(x=>x.length>3);
  if(!sents.length)return '未识别到足够长的句子';
  if(sents.length<=n)return '共 '+sents.length+' 句，无需抽取\n\n'+sents.join('。')+'。';
  const stop=new Set(['的','了','和','是','在','我们','他们','这个','那个','可以','需要','进行','通过','以及','但是','因为','所以','如果','没有','一个','就是','不是','还是']);
  const freq=new Map();
  for(const w of (t.match(/[\u4e00-\u9fa5]{2,4}/g)||[])){if(!stop.has(w))freq.set(w,(freq.get(w)||0)+1)}
  const score=sents.map((x,i)=>{
    let sc=0;(x.match(/[\u4e00-\u9fa5]{2,4}/g)||[]).forEach(w=>{if(!stop.has(w))sc+=freq.get(w)||0});
    sc=sc/Math.sqrt(x.length||1);
    if(i===0)sc*=1.3;
    return {i,x,sc};
  });
  const pick=score.slice().sort((a,b)=>b.sc-a.sc).slice(0,n).sort((a,b)=>a.i-b.i);
  const chars=pick.reduce((a,b)=>a+b.x.length,0);
  return '原句数: '+sents.length+'\n摘要句数: '+pick.length+'（压缩至 '+Math.round(chars/t.length*100)+'%）\n\n'+
    pick.map(x=>'- '+x.x).join('\n');
}
function taLongsent(s){
  const lines=String(s).split(/\r?\n/);
  let th=40;
  if(/^\d+$/.test((lines[0]||'').trim())){th=Math.max(10,Math.min(200,parseInt(lines[0].trim(),10)));lines.shift()}
  const t=lines.join('\n').trim();
  if(!t)return '首行可写长句阈值（默认 40 字），其后粘贴文本';
  const sents=t.split(/[。！？!?；;\n]+/).map(x=>x.trim()).filter(Boolean);
  const long=sents.filter(x=>x.length>th).sort((a,b)=>b.length-a.length);
  if(!long.length)return '共 '+sents.length+' 句，无超过 '+th+' 字的长句';
  return '共 '+sents.length+' 句\n超过 '+th+' 字: '+long.length+' 句（'+Math.round(long.length/sents.length*100)+'%）\n\n'+
    long.slice(0,10).map((x,i)=>'#'+(i+1)+' '+x.length+' 字｜'+x.slice(0,60)+(x.length>60?'…':'')).join('\n')+
    '\n建议：按逗号拆分，单句控制在 30-40 字更易读';
}
function taKeywords(s){
  const lines=String(s).split(/\r?\n/);
  let n=10;
  if(/^\d+$/.test((lines[0]||'').trim())){n=Math.max(1,Math.min(30,parseInt(lines[0].trim(),10)));lines.shift()}
  const t=lines.join('\n').trim();
  if(!t)return '首行可写数量（默认 10），其后粘贴文本';
  const stop=new Set(['的','了','和','是','在','我们','他们','这个','那个','可以','需要','进行','通过','以及','但是','因为','所以','如果','没有','一个','就是','不是','还是','这些','那些','自己','什么','怎么','如何','已经','正在','同时','并且']);
  const freq=new Map();
  for(const seg of (t.match(/[\u4e00-\u9fa5]{2,}/g)||[])){
    for(let len=2;len<=4;len++)
      for(let i=0;i+len<=seg.length;i++){
        const g=seg.slice(i,i+len);
        if(stop.has(g))continue;
        freq.set(g,(freq.get(g)||0)+1);
      }
  }
  for(const w of (t.toLowerCase().match(/[a-z][a-z0-9_+-]{2,}/g)||[])){
    if(['the','and','for','with','that','this','from','are','was','were','have','has','not','but','you','your','can','will','all','any'].includes(w))continue;
    freq.set(w,(freq.get(w)||0)+1);
  }
  const rows=[...freq.entries()].filter(([,v])=>v>1).map(([k,v])=>({k,v,score:v*k.length}))
    .sort((a,b)=>b.score-a.score||b.v-a.v).slice(0,n);
  if(!rows.length)return '未提取到重复短语（文本过短或过于分散）';
  return 'Top '+rows.length+' 短语（得分=频次×字数）\n'+
    rows.map((x,i)=>String(i+1).padStart(2)+'. '+x.k+'  ×'+x.v+'  得分 '+x.score).join('\n');
}
function taSentDist(s){
  const t=String(s).trim();if(!t)return '粘贴文本，查看句长分布';
  const sents=t.split(/[。！？!?；;\n]+/).map(x=>x.trim()).filter(Boolean);
  if(!sents.length)return '未识别到句子';
  const buckets=[[0,10],[11,20],[21,30],[31,40],[41,60],[61,9999]];
  const counts=buckets.map(()=>0);
  sents.forEach(x=>{const L=x.length;const i=buckets.findIndex(([a,b])=>L>=a&&L<=b);counts[i>=0?i:5]++});
  const max=Math.max(...counts);
  const avg=(sents.reduce((a,b)=>a+b.length,0)/sents.length).toFixed(1);
  return '句子数: '+sents.length+'｜平均句长: '+avg+' 字\n'+
    buckets.map(([a,b],i)=>{
      const label=b>=9999?a+'+':a+'-'+b;
      const bar='█'.repeat(max?Math.round(counts[i]/max*10):0);
      return label.padEnd(6)+' '+counts[i]+'  '+bar;
    }).join('\n');
}
function taBracket(s){
  const t=String(s);if(!t.trim())return '粘贴文本，检查括号与引号配对';
  const pairs={'(':')','[':']','{':'}','（':'）','【':'】','《':'》','「':'」','“':'”','‘':'’'};
  const closers=new Set(Object.values(pairs));
  const stack=[],bad=[];
  for(let i=0;i<t.length;i++){
    const c=t[i];
    if(pairs[c])stack.push({c,i});
    else if(closers.has(c)){
      const top=stack.pop();
      if(!top||pairs[top.c]!==c)bad.push({pos:i,char:c});
    }
  }
  const n=bad.length+stack.length;
  if(!n)return '括号/引号全部配对 ✓\n共检查 '+t.length+' 字符';
  return '不匹配 '+n+' 处\n'+
    (bad.length?'多余/错序: '+bad.slice(0,5).map(x=>x.char+'@'+x.pos).join('、')+'\n':'')+
    (stack.length?'未闭合: '+stack.slice(0,5).map(x=>x.c+'@'+x.i).join('、'):'');
}

// ===== 代码生成（JSON → TypeScript / Go / Python / Java / SQL）=====
function tkCase(s){
  const t=String(s).trim();
  if(!t)return '输入文本，转换大小写/命名风格';
  const words=t.replace(/[_\-\s]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').trim().split(/\s+/).filter(Boolean);
  const cap=w=>w.charAt(0).toUpperCase()+w.slice(1).toLowerCase();
  return 'UPPER: '+t.toUpperCase()+
    '\nlower: '+t.toLowerCase()+
    '\nTitle: '+words.map(cap).join(' ')+
    '\nSentence: '+t.toLowerCase().replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g,c=>c.toUpperCase())+
    '\ncamel: '+words.map((w,i)=>i?cap(w):w.toLowerCase()).join('')+
    '\nPascal: '+words.map(cap).join('')+
    '\nsnake: '+words.map(w=>w.toLowerCase()).join('_')+
    '\nkebab: '+words.map(w=>w.toLowerCase()).join('-')+
    '\nCONSTANT: '+words.map(w=>w.toUpperCase()).join('_');
}
const CN_D={零:0,一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
const CN_U={十:10,百:100,千:1000,万:10000,亿:100000000};
function cnNum(s){
  const t=String(s).trim();
  if(/^-?\d+$/.test(t)){
    const n=Math.abs(+t);
    if(n>99999999)return '整数范围 0~99999999';
    const D='零一二三四五六七八九',U=['','十','百','千'];
    const sec=n.toString().padStart(8,'0');
    const conv=g=>{let out='',zero=false;for(let i=0;i<4;i++){const d=+g[i];if(d===0){zero=true;continue}if(zero&&out)out+='零';zero=false;out+=D[d]+U[3-i]}return out};
    const hi=conv(sec.slice(0,4)),lo=conv(sec.slice(4));
    let res=(hi?hi+'万':'')+(lo?(hi&&+sec.slice(4)<1000?'零':'')+lo:(hi?'':'零'));
    res=res.replace(/^一十/,'十');
    return t+' → '+(+t<0?'负':'')+res;
  }
  if(/^[零一二两三四五六七八九十百千万亿]+$/.test(t)){
    let total=0,section=0,num=0;
    for(const c of t){
      if(CN_D[c]!==undefined){num=CN_D[c];continue}
      const u=CN_U[c];
      if(u===10000||u===100000000){section=(section+num)*u;total+=section;section=0;num=0}
      else{section+=(num||1)*u;num=0}
    }
    return t+' → '+(total+section+num);
  }
  return '输入阿拉伯数字（123）或中文数字（一百二十三）';
}
function repWords(s){
  const t=String(s);if(!t.trim())return '粘贴文本，检测相邻重复词';
  const rows=[];
  t.split(/\r?\n/).forEach((line,li)=>{
    const m=line.match(/\b([A-Za-z]{2,})\b[\s,，]+(?:\1\b)/gi)||[];
    m.forEach(x=>rows.push('第 '+(li+1)+' 行：'+x.replace(/\s+/g,' ')));
  });
  const cn=t.match(/([\u4e00-\u9fa5]{2,})\1/g)||[];
  cn.forEach(x=>rows.push('中文重复：'+x));
  return rows.length?'发现 ' + rows.length + ' 处相邻重复：\n- '+rows.slice(0,20).join('\n- '):'未发现相邻重复词 ✓';
}

// ===== 文本分析补充（单字频次 / 标点统一 / 字符构成）=====
function taCharTop(s){
  const lines=String(s).split(/\r?\n/);
  let n=10;
  if(/^\d+$/.test((lines[0]||'').trim()))n=Math.max(1,Math.min(50,Number(lines.shift().trim())));
  const t=lines.join('\n');
  const m=new Map();
  for(const c of t){if(/\s/.test(c))continue;m.set(c,(m.get(c)||0)+1)}
  if(!m.size)return '请输入文本';
  const rows=[...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,n);
  return '共 '+m.size+' 种字符｜Top '+rows.length+'\n'+rows.map(([c,v],i)=>(i+1)+'. '+c+' ×'+v).join('\n');
}
function taPunctNorm(s){
  const t=String(s);
  let n=0;
  const P={',':'，',';':'；',':':'：','!':'！','?':'？','.':'。'};
  const fixed=t.replace(/([\u4e00-\u9fa5])\s*([,.;:!?])\s*/g,(m,ch,p)=>{n++;return ch+P[p]});
  if(!n)return '未发现需要统一的中文半角标点\n\n'+t;
  return '统一 '+n+' 处中文半角标点为全角\n\n'+fixed;
}
function taLangMix(s){
  const t=String(s);
  if(!t.length)return '请输入文本';
  let cjk=0,en=0,num=0,space=0,other=0;
  for(const c of t){
    if(/[\u4e00-\u9fa5]/.test(c))cjk++;
    else if(/[A-Za-z]/.test(c))en++;
    else if(/\d/.test(c))num++;
    else if(/\s/.test(c))space++;
    else other++;
  }
  const total=t.length;
  const p=x=>(x/total*100).toFixed(1)+'%';
  return '总字符: '+total+
    '\n中文: '+cjk+'（'+p(cjk)+'）'+
    '\n英文: '+en+'（'+p(en)+'）'+
    '\n数字: '+num+'（'+p(num)+'）'+
    '\n空白: '+space+'（'+p(space)+'）'+
    '\n其他符号: '+other+'（'+p(other)+'）';
}

// ===== 文本分析再补充（二元字组 / 行长度 / 合并断行）=====
function taBigram(s){
  const t=String(s).replace(/\s+/g,' ');
  const segs=t.match(/[\u4e00-\u9fa5]{2,}/g)||[];
  const m=new Map();
  segs.forEach(seg=>{
    for(let i=0;i<seg.length-1;i++){
      const k=seg.slice(i,i+2);
      m.set(k,(m.get(k)||0)+1);
    }
  });
  if(!m.size)return '未发现连续中文（二元字组按相邻汉字统计）';
  const rows=[...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,15);
  return '中文二元字组 Top '+rows.length+'\n'+rows.map(([k,v])=>k+' ×'+v).join('\n');
}
function taLineLen(s){
  const rows=String(s).split(/\r?\n/);
  if(!rows.length)return '请输入文本';
  const lens=rows.map(r=>[...r].length);
  const max=Math.max(...lens),min=Math.min(...lens);
  const avg=lens.reduce((a,b)=>a+b,0)/lens.length;
  const maxIdx=lens.indexOf(max);
  const over=lens.filter(x=>x>40).length;
  return '行数 '+rows.length+'\n最长 '+max+' 字（第 '+(maxIdx+1)+' 行）\n最短 '+min+' 字\n平均 '+avg.toFixed(1)+
    ' 字\n超过 40 字 '+over+' 行\n\n最长行预览: '+
    (rows[maxIdx].length>50?rows[maxIdx].slice(0,50)+'…':rows[maxIdx]);
}
function taParaMerge(s){
  const raw=String(s).split(/\r?\n/);
  let out='',merged=0;
  for(const line0 of raw){
    const line=line0.trim();
    if(!line){out+='\n';continue}
    if(out.trim()&&!/\n$/.test(out)){out+=' '+line;merged++}
    else out+=line;
  }
  return out.trim()+'\n\n合并断行 '+merged+' 处（空行视为分段）';
}
function cgInfer(v){
  if(v===null)return {t:'null'};
  if(Array.isArray(v)){
    let of=null;
    for(const x of v){const it=cgInfer(x);of=of?cgMerge(of,it):it}
    return {t:'array',of:of||{t:'any'}};
  }
  if(typeof v==='object'){
    const f={};for(const k of Object.keys(v))f[k]=cgInfer(v[k]);
    return {t:'object',f};
  }
  return {t:typeof v==='number'?'number':typeof v==='boolean'?'boolean':'string'};
}
function cgMerge(a,b){
  if(a.t==='null')return b;if(b.t==='null')return a;
  if(a.t!==b.t)return {t:'any'};
  if(a.t==='array')return {t:'array',of:cgMerge(a.of,b.of)};
  if(a.t==='object'){
    const f=Object.assign({},a.f);
    for(const k in b.f)f[k]=f[k]?cgMerge(f[k],b.f[k]):b.f[k];
    return {t:'object',f};
  }
  return a;
}
function cgRoot(s){
  try{
    const v=JSON.parse(s);
    if(v===null||typeof v!=='object')return {err:'请输入 JSON 对象或对象数组'};
    return {v};
  }catch(e){return {err:'JSON 解析失败：'+e.message}}
}
function cgName(s,style){
  const w=String(s).replace(/([a-z0-9])([A-Z])/g,'$1 $2').split(/[^A-Za-z0-9\u4e00-\u9fa5]+/).filter(Boolean);
  if(!w.length)return 'Item';
  if(style==='snake')return w.join('_').toLowerCase();
  if(style==='camel')return w.map((x,i)=>i?x.charAt(0).toUpperCase()+x.slice(1):x.toLowerCase()).join('');
  return w.map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join('');
}
function cgUniq(){
  const used={};
  return base=>{let n=base||'Item',i=2;while(used[n])n=(base||'Item')+i++;used[n]=1;return n};
}
function cgTs(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const out=[];const uniq=cgUniq();
  const ty=(node,nm)=>{
    if(node.t==='string')return 'string';
    if(node.t==='number')return 'number';
    if(node.t==='boolean')return 'boolean';
    if(node.t==='null')return 'null';
    if(node.t==='any')return 'any';
    if(node.t==='array')return ty(node.of,nm)+'[]';
    const u=uniq(nm);
    const body=Object.keys(node.f).map(k=>{
      const c=node.f[k];
      const key=/^[A-Za-z_$][\w$]*$/.test(k)?k:JSON.stringify(k);
      return '  '+key+': '+ty(c,cgName(k,''))+';';
    });
    out.push('export interface '+u+' {\n'+body.join('\n')+'\n}');
    return u;
  };
  const t=ty(cgInfer(r.v),'Root');
  if(!out.length)return '// 顶层类型：'+t;
  return out.join('\n\n')+(t==='Root'?'':'\n\n// 顶层类型：'+t);
}
function cgGo(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const out=[];const uniq=cgUniq();
  const scalar=n=>n.t==='string'?'string':n.t==='number'?'float64':n.t==='boolean'?'bool':n.t==='array'?'[]'+scalar(n.of):'interface{}';
  const struct=(node,nm)=>{
    const u=uniq(nm);
    const fields=Object.keys(node.f).map(k=>{
      const c=node.f[k];
      const fn=cgName(k,'');
      const t=c.t==='object'?struct(c,fn):c.t==='array'&&c.of.t==='object'?'[]'+struct(c.of,fn):scalar(c);
      return '    '+fn+' '+t+' `json:"'+k+'"`';
    });
    out.push('type '+u+' struct {\n'+(fields.length?fields.join('\n'):'')+'\n}');
    return u;
  };
  const tree=cgInfer(r.v);
  if(tree.t==='object')struct(tree,'Root');
  else if(tree.t==='array'&&tree.of.t==='object')out.push('type Root []'+struct(tree.of,'Item'));
  else return '根节点需为对象或对象数组';
  return 'package main\n\n'+out.join('\n\n');
}
function cgPy(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const out=[];const uniq=cgUniq();
  const scalar=n=>n.t==='string'?'str':n.t==='number'?'float':n.t==='boolean'?'bool':n.t==='array'?'List['+scalar(n.of)+']':'Any';
  const cls=(node,nm)=>{
    const u=uniq(nm);
    const fields=Object.keys(node.f).map(k=>{
      const c=node.f[k];
      const t=c.t==='object'?cls(c,cgName(k,'')):c.t==='array'&&c.of.t==='object'?'List['+cls(c.of,cgName(k,''))+']':scalar(c);
      return '    '+cgName(k,'snake')+': '+t;
    });
    out.push('@dataclass\nclass '+u+':\n'+(fields.length?fields.join('\n'):'    pass'));
    return u;
  };
  const tree=cgInfer(r.v);
  if(tree.t==='object')cls(tree,'Root');
  else if(tree.t==='array'&&tree.of.t==='object')out.push('Root = List['+cls(tree.of,'Item')+']');
  else return '根节点需为对象或对象数组';
  return 'from dataclasses import dataclass\nfrom typing import Any, List\n\n'+out.join('\n\n');
}
function cgJava(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const out=[];const uniq=cgUniq();
  const scalar=n=>n.t==='string'?'String':n.t==='number'?'Double':n.t==='boolean'?'Boolean':n.t==='array'?'List<'+scalar(n.of)+'>':'Object';
  const cls=(node,nm)=>{
    const u=uniq(nm);
    const fields=Object.keys(node.f).map(k=>{
      const c=node.f[k];
      const t=c.t==='object'?cls(c,cgName(k,'')):c.t==='array'&&c.of.t==='object'?'List<'+cls(c.of,cgName(k,''))+'>':scalar(c);
      return '    public '+t+' '+cgName(k,'camel')+';';
    });
    out.push('public static class '+u+' {\n'+fields.join('\n')+'\n}');
    return u;
  };
  const tree=cgInfer(r.v);
  if(tree.t==='object')cls(tree,'Root');
  else if(tree.t==='array'&&tree.of.t==='object')out.push('public static class Root extends ArrayList<'+cls(tree.of,'Item')+'> {}');
  else return '根节点需为对象或对象数组';
  return 'import java.util.ArrayList;\nimport java.util.List;\n\npublic class JsonModel {\n'+
    out.map(x=>x.replace(/^/gm,'    ')).join('\n\n')+'\n}';
}
function cgSql(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const v=Array.isArray(r.v)?r.v:[r.v];
  const tree=cgInfer(v);
  const f=tree.t==='object'?tree.f:(tree.of&&tree.of.t==='object'?tree.of.f:null);
  if(!f||!Object.keys(f).length)return '请输入对象数组，如 [{"id":1,"name":"a"}]';
  const col=n=>n.t==='number'?'DOUBLE PRECISION':n.t==='boolean'?'BOOLEAN':n.t==='object'||n.t==='array'?'JSONB':'TEXT';
  const lines=Object.keys(f).map(k=>'  '+cgName(k,'snake')+' '+col(f[k])+(k==='id'?' PRIMARY KEY':''));
  return 'CREATE TABLE data_table (\n'+lines.join(',\n')+'\n);';
}

// ===== 代码生成补充（Rust / Zod / C#）=====
function cgRust(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const out=[];const uniq=cgUniq();
  const ty=(node,nm)=>{
    if(node.t==='string')return 'String';
    if(node.t==='number')return 'f64';
    if(node.t==='boolean')return 'bool';
    if(node.t==='null'||node.t==='any')return 'serde_json::Value';
    if(node.t==='array')return 'Vec<'+ty(node.of,nm)+'>';
    const u=uniq(nm);
    const fields=Object.keys(node.f).map(k=>
      '    #[serde(rename = "'+k+'")]\n    pub '+cgName(k,'snake')+': '+ty(node.f[k],cgName(k,''))+',');
    out.push('#[derive(Debug, Clone, Serialize, Deserialize)]\npub struct '+u+' {\n'+fields.join('\n')+'\n}');
    return u;
  };
  const t=ty(cgInfer(r.v),'Root');
  if(!out.length)return '// 顶层类型：'+t;
  return 'use serde::{Serialize, Deserialize};\n\n'+out.join('\n\n');
}
function cgZod(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const out=[];const uniq=cgUniq();
  const ty=(node,nm)=>{
    if(node.t==='string')return 'z.string()';
    if(node.t==='number')return 'z.number()';
    if(node.t==='boolean')return 'z.boolean()';
    if(node.t==='null')return 'z.null()';
    if(node.t==='any')return 'z.unknown()';
    if(node.t==='array')return 'z.array('+ty(node.of,nm)+')';
    const u=uniq(nm);
    const fields=Object.keys(node.f).map(k=>'  '+JSON.stringify(k)+': '+ty(node.f[k],cgName(k,'')));
    out.push('const '+u+' = z.object({\n'+fields.join(',\n')+'\n});');
    return u;
  };
  const t=ty(cgInfer(r.v),'Root');
  if(!out.length)return '// 顶层：'+t;
  return "import { z } from 'zod';\n\n"+out.join('\n\n')+'\n\nexport type Root = z.infer<typeof '+t+'>;';
}
function cgCsharp(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const out=[];const uniq=cgUniq();
  const ty=(node,nm)=>{
    if(node.t==='string')return 'string';
    if(node.t==='number')return 'double';
    if(node.t==='boolean')return 'bool';
    if(node.t==='null'||node.t==='any')return 'object';
    if(node.t==='array')return 'List<'+ty(node.of,nm)+'>';
    return defs(node,nm);
  };
  const defs=(node,nm)=>{
    const u=uniq(nm);
    const fields=Object.keys(node.f).map(k=>'    public '+ty(node.f[k],cgName(k,''))+' '+cgName(k,'')+' { get; set; }');
    out.push('public class '+u+'\n{\n'+fields.join('\n')+'\n}');
    return u;
  };
  defs(cgInfer(r.v),'Root');
  return 'using System.Collections.Generic;\n\n'+out.join('\n\n');
}

// ===== 代码生成再补充（Kotlin / Swift / Dart）=====
function cgKotlin(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const out=[];const uniq=cgUniq();
  const scalar=n=>n.t==='string'?'String':n.t==='number'?'Double':n.t==='boolean'?'Boolean':n.t==='array'?'List<'+scalar(n.of)+'>':'Any?';
  const cls=(node,nm)=>{
    const u=uniq(nm);
    const fields=Object.keys(node.f).map(k=>{
      const c=node.f[k];
      const t=c.t==='object'?cls(c,cgName(k,'')):c.t==='array'&&c.of.t==='object'?'List<'+cls(c.of,cgName(k,''))+'>':scalar(c);
      return '    val '+cgName(k,'camel')+': '+t+'? = null';
    });
    out.push('data class '+u+'(\n'+fields.join(',\n')+'\n)');
    return u;
  };
  const tree=cgInfer(r.v);
  if(tree.t==='object')cls(tree,'Root');
  else return '根节点需为 JSON 对象';
  return out.join('\n\n');
}
function cgSwift(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const out=[];const uniq=cgUniq();
  const scalar=n=>n.t==='string'?'String':n.t==='number'?'Double':n.t==='boolean'?'Bool':n.t==='array'?'['+scalar(n.of)+']':'AnyCodable?';
  const cls=(node,nm)=>{
    const u=uniq(nm);
    const fields=Object.keys(node.f).map(k=>{
      const c=node.f[k];
      const t=c.t==='object'?cls(c,cgName(k,'')):c.t==='array'&&c.of.t==='object'?'['+cls(c.of,cgName(k,''))+']':scalar(c);
      return '    let '+cgName(k,'camel')+': '+t+'?';
    });
    out.push('struct '+u+': Codable {\n'+fields.join('\n')+'\n}');
    return u;
  };
  const tree=cgInfer(r.v);
  if(tree.t==='object')cls(tree,'Root');
  else return '根节点需为 JSON 对象';
  return out.join('\n\n');
}
function cgDart(s){
  const r=cgRoot(s);if(r.err)return r.err;
  const out=[];const uniq=cgUniq();
  const scalar=n=>n.t==='string'?'String':n.t==='number'?'double':n.t==='boolean'?'bool':n.t==='array'?'List<'+scalar(n.of)+'>':'dynamic';
  const cls=(node,nm)=>{
    const u=uniq(nm);
    const keys=Object.keys(node.f);
    const types={},subs={};
    keys.forEach(k=>{
      const c=node.f[k];
      if(c.t==='object'){const sub=cls(c,cgName(k,''));subs[k]=sub;types[k]=sub}
      else if(c.t==='array'&&c.of.t==='object'){const sub=cls(c.of,cgName(k,''));subs[k]='List<'+sub+'>';types[k]='List<'+sub+'>'}
      else types[k]=scalar(c);
    });
    const decl=keys.map(k=>'  final '+types[k]+'? '+cgName(k,'camel')+';');
    const ctor=keys.map(k=>'this.'+cgName(k,'camel'));
    const from=keys.map(k=>{
      const c=node.f[k],key=JSON.stringify(k),fld=cgName(k,'camel');
      if(subs[k])return '      '+fld+': j['+key+'] == null ? null : '+subs[k]+'.fromJson(j['+key+']),';
      return '      '+fld+': j['+key+'] as '+types[k]+'?,';
    });
    out.push('class '+u+' {\n'+decl.join('\n')+'\n  '+u+'({'+(ctor.length?ctor.join(', '):'')+'});\n'+
      '  factory '+u+'.fromJson(Map<String, dynamic> j) => '+u+'(\n'+from.join('\n')+'\n  );\n}');
    return u;
  };
  const tree=cgInfer(r.v);
  if(tree.t==='object')cls(tree,'Root');
  else return '根节点需为 JSON 对象';
  return out.join('\n\n');
}

// ===== 网络计算（IPv4 子网 / 掩码 / 整数 / 分类 / 网段关系）=====
function ipToInt(s){
  const p=String(s).trim().split('.');
  if(p.length!==4)return null;
  let n=0;
  for(const x of p){
    if(!/^\d{1,3}$/.test(x))return null;
    const v=Number(x);if(v>255)return null;
    n=n*256+v;
  }
  return n;
}
function ipStr(n){
  n=Math.floor(n)%4294967296;
  if(n<0)n+=4294967296;
  return [Math.floor(n/16777216),Math.floor(n/65536)%256,Math.floor(n/256)%256,n%256].join('.');
}
function ipMaskBits(bits){
  bits=Number(bits);
  if(!Number.isInteger(bits)||bits<0||bits>32)return null;
  return bits===0?0:(0xFFFFFFFF<<(32-bits))>>>0;
}
function ipParseCidr(s){
  const m=String(s).trim().match(/^([\d.]+)\/(\d{1,2})$/);
  if(!m)return null;
  const ip=ipToInt(m[1]),bits=Number(m[2]);
  if(ip===null||bits>32)return null;
  const mask=ipMaskBits(bits);
  const size=Math.pow(2,32-bits);
  const net=ip-(ip%size);
  return {ip,bits,mask,net,bcast:net+size-1,size};
}
function ipSubnet(s){
  const c=ipParseCidr(s);
  if(!c)return '请输入 CIDR，如 192.168.1.10/24';
  const hosts=c.bits===32?1:(c.bits===31?2:c.size-2);
  const first=c.bits>=31?c.net:c.net+1;
  const last=c.bits>=31?c.bcast:c.bcast-1;
  return '网络地址: '+ipStr(c.net)+'\n广播地址: '+ipStr(c.bcast)+
    '\n可用范围: '+ipStr(first)+' - '+ipStr(last)+'\n可用主机: '+hosts+
    '\n子网掩码: '+ipStr(c.mask)+'\n通配符: '+ipStr(4294967295-c.mask);
}
function ipMaskConv(s){
  const t=String(s).trim();
  if(/^\d{1,2}$/.test(t)){
    const b=Number(t);
    if(b>32)return '前缀需 0~32';
    const m=ipMaskBits(b);
    return '前缀: /'+b+'\n掩码: '+ipStr(m)+'\n通配符: '+ipStr(4294967295-m)+'\n地址数: '+Math.pow(2,32-b);
  }
  const n=ipToInt(t);
  if(n===null)return '请输入前缀（如 24）或掩码（如 255.255.255.0）';
  let bits=0,zero=false;
  for(let i=31;i>=0;i--){const bit=Math.floor(n/Math.pow(2,i))%2;if(bit===1){if(zero)return '掩码不连续：'+t;bits++}else zero=true}
  return '掩码: '+t+'\n前缀: /'+bits+'\n通配符: '+ipStr(4294967295-n)+'\n地址数: '+Math.pow(2,32-bits);
}
function ipIntConv(s){
  const t=String(s).trim();
  let n=null;
  if(/^\d{1,3}(\.\d{1,3}){3}$/.test(t))n=ipToInt(t);
  else if(/^\d+$/.test(t)&&Number(t)<=4294967295)n=Number(t);
  else if(/^0x[0-9a-fA-F]{1,8}$/.test(t))n=parseInt(t,16);
  if(n===null)return '请输入点分 IP、整数或 0x 十六进制';
  return '点分: '+ipStr(n)+'\n整数: '+n+'\n十六进制: 0x'+n.toString(16).toUpperCase().padStart(8,'0')+
    '\n二进制: '+n.toString(2).padStart(32,'0').replace(/(.{8})(?=.)/g,'$1.');
}
function ipClassify(s){
  const t=String(s).trim().split('/')[0];
  const n=ipToInt(t);
  if(n===null)return '请输入 IPv4 地址';
  const inR=(a,b)=>n>=ipToInt(a)&&n<=ipToInt(b);
  let tag='公网地址（可路由）';
  if(inR('0.0.0.0','0.255.255.255'))tag='本网络（0/8，保留）';
  else if(inR('10.0.0.0','10.255.255.255'))tag='私有地址（10/8）';
  else if(inR('100.64.0.0','100.127.255.255'))tag='运营商级 NAT（100.64/10）';
  else if(inR('127.0.0.0','127.255.255.255'))tag='回环地址（127/8）';
  else if(inR('169.254.0.0','169.254.255.255'))tag='链路本地（169.254/16）';
  else if(inR('172.16.0.0','172.31.255.255'))tag='私有地址（172.16/12）';
  else if(inR('192.0.0.0','192.0.0.255'))tag='IETF 协议保留（192.0.0/24）';
  else if(inR('192.0.2.0','192.0.2.255'))tag='文档示例（192.0.2/24）';
  else if(inR('192.168.0.0','192.168.255.255'))tag='私有地址（192.168/16）';
  else if(inR('198.18.0.0','198.19.255.255'))tag='基准测试（198.18/15）';
  else if(inR('224.0.0.0','239.255.255.255'))tag='组播地址（224/4）';
  else if(inR('240.0.0.0','255.255.255.255'))tag='保留 / 广播（240/4）';
  return t+' → '+tag;
}
function ipRangeCheck(s){
  const parts=String(s).split(/[,，\n]/).map(x=>x.trim()).filter(Boolean);
  if(parts.length<2)return '格式：网段,IP 或 网段1,网段2';
  const c1=ipParseCidr(parts[0]);
  if(!c1)return '第一段不是 CIDR：'+parts[0];
  if(parts[1].includes('/')){
    const c2=ipParseCidr(parts[1]);
    if(!c2)return '第二段 CIDR 无效：'+parts[1];
    const overlap=c1.net<=c2.bcast&&c2.net<=c1.bcast;
    return (overlap?'重叠':'不重叠')+'：'+parts[0]+' 与 '+parts[1]+
      (overlap?'\n交集: '+ipStr(Math.max(c1.net,c2.net))+' - '+ipStr(Math.min(c1.bcast,c2.bcast)):'');
  }
  const ip=ipToInt(parts[1]);
  if(ip===null)return '第二段不是合法 IP：'+parts[1];
  const hit=ip>=c1.net&&ip<=c1.bcast;
  return (hit?'在范围内':'不在范围内')+'：'+parts[1]+' ∈ '+parts[0];
}
function ipv6Norm(s){
  let t=String(s).trim().toLowerCase();
  if(!t)return '输入 IPv6（如 2001:db8::1）';
  if(t.includes('.')){
    const i=t.lastIndexOf(':'),v4=t.slice(i+1).split('.').map(Number);
    if(v4.length!==4||v4.some(x=>isNaN(x)||x<0||x>255))return '✗ 内嵌 IPv4 无效';
    t=t.slice(0,i+1)+((v4[0]<<8|v4[1]).toString(16)+':'+(v4[2]<<8|v4[3]).toString(16));
  }
  const parts=t.split('::');
  if(parts.length>2)return '✗ 出现多个 ::';
  const head=parts[0]?parts[0].split(':'):[];
  const tail=parts.length===2&&parts[1]?parts[1].split(':'):[];
  let groups;
  if(parts.length===2){
    const need=8-head.length-tail.length;
    if(need<1)return '✗ 段数超过 8 组';
    groups=head.concat(Array(need).fill('0'),tail);
  }else groups=head.concat(tail);
  if(groups.length!==8)return '✗ 需要 8 组（可用一个 :: 代替连续 0）';
  const bad=groups.find(g=>!/^[0-9a-f]{1,4}$/.test(g));
  if(bad)return '✗ 非法组：'+bad;
  const norm=groups.map(g=>g.replace(/^0+(?=.)/,''));
  let best={i:-1,len:1};
  for(let i=0;i<8;){if(norm[i]!=='0'){i++;continue}let j=i;while(j<8&&norm[j]==='0')j++;if(j-i>best.len)best={i,len:j-i};i=j}
  const comp=best.i>=0?norm.slice(0,best.i).join(':')+'::'+norm.slice(best.i+best.len).join(':'):norm.join(':');
  return '完整展开: '+groups.map(g=>g.padStart(4,'0')).join(':')+'\n压缩形式: '+comp+'\n零组 '+norm.filter(g=>g==='0').length+' / 8';
}
function ipSplit(s){
  const m=String(s).trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})\s+(\d{1,2})$/);
  if(!m)return '格式：192.168.0.0/24 26（按 /26 拆分）';
  const p=m[1].split('.').map(Number),base=+m[2],to=+m[3];
  if(p.some(x=>x>255)||base>32||to>32)return '参数无效（掩码 0~32）';
  if(to<=base)return '新前缀需大于原前缀（如 /24 → /26）';
  if(to-base>10)return '一次最多拆 1024 个（新前缀 - 原前缀 ≤ 10）';
  const c=ipParseCidr(m[1]+'/'+base);
  if(!c)return 'CIDR 无效';
  const step=2**(32-to),n=2**(to-base),out=[];
  for(let i=0;i<n;i++){
    const net=c.net+i*step,bcast=net+step-1;
    out.push(ipStr(net)+'/'+to+'  ('+ipStr(net)+' - '+ipStr(bcast)+')');
  }
  return out.join('\n')+'\n\n原网段 '+m[1]+'/'+base+' → '+n+' 个 /'+to+' 子网';
}
function macNorm(s){
  const hex=String(s).trim().toLowerCase().replace(/[^0-9a-f]/g,'');
  if(hex.length!==12)return '格式：12 位十六进制 MAC（可含 : - . 分隔）';
  const g=hex.match(/.{2}/g),b0=parseInt(hex.slice(0,2),16);
  return '冒号: '+g.join(':')+'\n短横: '+g.join('-')+'\n点分: '+hex.match(/.{4}/g).join('.')+'\n大写: '+g.join(':').toUpperCase()+
    '\nOUI '+g.slice(0,3).join(':')+'｜'+(b0&2?'本地管理':'全局唯一')+'｜'+(b0&1?'组播':'单播');
}

// ===== 网络补充（主机清单 / IPv4 校验 / IPv4 映射 IPv6）=====
function ipHosts(s){
  const c=ipParseCidr(s);
  if(!c)return '请输入 CIDR，如 192.168.1.0/29';
  const first=c.bits>=31?c.net:c.net+1;
  const last=c.bits>=31?c.bcast:c.bcast-1;
  const total=last-first+1;
  if(total<=0)return '该网段无可用主机（/'+c.bits+'）';
  const n=Math.min(total,64);
  const list=[];
  for(let i=0;i<n;i++)list.push(ipStr(first+i));
  return '网段 '+ipStr(c.net)+'/'+c.bits+'\n可用主机 '+total+' 个'+
    (total>64?'（仅列前 64 个）':'')+'\n'+list.join('\n');
}
function ipv4Check(s){
  const t=String(s).trim();
  if(!t)return '输入 IPv4 地址，如 192.168.1.1';
  const p=t.split('.');
  const issues=[];
  if(p.length!==4)issues.push('段数应为 4，当前 '+p.length);
  p.forEach((x,i)=>{
    if(!/^\d+$/.test(x)){issues.push('第 '+(i+1)+' 段含非数字');return}
    if(x.length>1&&x[0]==='0')issues.push('第 '+(i+1)+' 段有前导零');
    if(Number(x)>255)issues.push('第 '+(i+1)+' 段超过 255');
  });
  if(issues.length)return '✗ 无效：'+t+'\n- '+issues.join('\n- ');
  const n=ipToInt(t);
  const kind=/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(t)?'私有地址'
    :(/^127\./.test(t)?'回环地址':(/^169\.254\./.test(t)?'链路本地':'公网/其他'));
  return '✓ 有效：'+t+'\n整数: '+n+'\n十六进制: 0x'+n.toString(16).toUpperCase()+'\n类型: '+kind;
}
function ipv4MappedV6(s){
  const t=String(s).trim().toLowerCase();
  const m=t.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if(m){
    if(ipToInt(m[1])===null)return 'IPv4 部分无效';
    return '::ffff:'+m[1]+'\nIPv4: '+m[1]+'\n整数: '+ipToInt(m[1])+'\n说明：IPv4 映射 IPv6 地址';
  }
  const ip=ipToInt(t);
  if(ip===null)return '输入 IPv4（192.168.1.1）或映射地址（::ffff:192.168.1.1）';
  const hi=Math.floor(ip/65536).toString(16).padStart(4,'0');
  const lo=(ip%65536).toString(16).padStart(4,'0');
  return t+' → ::ffff:'+t+'\n展开: 0000:0000:0000:0000:0000:ffff:'+hi+':'+lo+
    '\n整数: '+ip+'\n用途：双栈监听、日志中的 IPv4 映射地址还原';
}

// ===== 网络再补充（批量排序 / 相邻网段 / 容量汇总）=====
function ipSortList(s){
  const rows=String(s).split(/[\s,，\n]+/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个 IPv4 地址';
  const nums=rows.map(x=>({x,n:ipToInt(x)}));
  const bad=nums.filter(o=>o.n===null);
  if(bad.length)return '存在无效 IPv4：'+bad.map(o=>o.x).join(', ');
  const sorted=nums.sort((a,b)=>a.n-b.n);
  const uniq=[];const seen=new Set();
  for(const o of sorted){if(!seen.has(o.n)){seen.add(o.n);uniq.push(o.x)}}
  return '共 '+rows.length+' 条｜去重 '+uniq.length+' 条（升序）\n'+uniq.join('\n');
}
function ipNeighbor(s){
  const c=ipParseCidr(String(s).trim());
  if(!c)return '输入 CIDR，如 192.168.1.0/24';
  const size=Math.pow(2,32-c.bits);
  const fmt=n=>n>=0&&n<=4294967295?ipStr(n)+'/'+c.bits:'(超出范围)';
  return '当前 '+ipStr(c.net)+'/'+c.bits+'\n上一个 '+fmt(c.net-size)+
    '\n下一个 '+fmt(c.net+size)+'\n每段地址数 '+size;
}
function ipCapacity(s){
  const rows=String(s).split(/[\s,，\n]+/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length)return '每行一个 CIDR，如 10.0.0.0/8';
  let addr=0,hosts=0,ok=0;
  const bad=[];
  for(const r of rows){
    const c=ipParseCidr(r);
    if(!c){bad.push(r);continue}
    ok++;
    const size=Math.pow(2,32-c.bits);
    addr+=size;
    hosts+=c.bits>=31?size:size-2;
  }
  return '网段 '+ok+' 个'+(bad.length?'（无效 '+bad.length+'）':'')+
    '\n地址总数 '+addr.toLocaleString()+'｜可用主机 '+hosts.toLocaleString()+
    (bad.length?'\n无效项：'+bad.join(', '):'');
}

// ===== Markdown 处理（表格 / 大纲 / 链接 / 任务清单）=====
function mdCells(line){
  let t=line.trim();
  if(t.startsWith('|'))t=t.slice(1);
  if(t.endsWith('|'))t=t.slice(0,-1);
  const out=[];let cur='';
  for(let i=0;i<t.length;i++){
    if(t[i]==='\\'&&t[i+1]==='|'){cur+='|';i++;continue}
    if(t[i]==='|'){out.push(cur.trim());cur='';continue}
    cur+=t[i];
  }
  out.push(cur.trim());
  return out;
}
function mdTable(s){
  const lines=String(s).split(/\r?\n/).filter(x=>x.trim().includes('|'));
  if(lines.length<2)return null;
  const head=mdCells(lines[0]);
  const sep=mdCells(lines[1]);
  const hasSep=sep.length>=head.length&&sep.every(c=>/^:?-{2,}:?$/.test(c));
  const body=lines.slice(hasSep?2:1).map(mdCells).filter(r=>r.some(c=>c!==''));
  return {head,rows:body};
}
function mdTableCsv(s){
  const t=mdTable(s);
  if(!t)return '未找到 Markdown 表格（需含 | 的表头与分隔行）';
  const esc=v=>/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
  const out=[t.head.map(esc).join(',')].concat(t.rows.map(r=>r.map(esc).join(',')));
  return out.join('\n')+'\n\n共 '+t.rows.length+' 行 / '+t.head.length+' 列';
}
function mdTableJson(s){
  const t=mdTable(s);
  if(!t)return '未找到 Markdown 表格（需含 | 的表头与分隔行）';
  const conv=v=>/^-?\d+(\.\d+)?$/.test(v)?Number(v):(v==='true'?true:v==='false'?false:v);
  const arr=t.rows.map(r=>{
    const o={};
    t.head.forEach((h,i)=>{o[h||('col'+(i+1))]=conv(r[i]===undefined?'':r[i])});
    return o;
  });
  return JSON.stringify(arr,null,2);
}
function mdOutline(s){
  const out=[];
  String(s).split(/\r?\n/).forEach(line=>{
    const m=line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if(m)out.push('  '.repeat(m[1].length-1)+'H'+m[1].length+' '+m[2]);
  });
  return out.length?out.join('\n')+'\n\n共 '+out.length+' 个标题':'未找到 Markdown 标题（# 开头）';
}
function mdLinks(s){
  const text=String(s);const out=[];
  const re=/!?\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;let m;
  while((m=re.exec(text))){
    const isImg=text.slice(Math.max(0,m.index),m.index+1)==='!';
    out.push((isImg?'图片':'链接')+' | '+(m[1]||'-')+' | '+m[2]);
  }
  const bare=text.replace(/!?\[[^\]]*\]\([^)]*\)/g,' ').match(/https?:\/\/[^\s)>"']+/g)||[];
  [...new Set(bare)].forEach(u=>out.push('裸链接 | - | '+u));
  return out.length?out.join('\n')+'\n\n共 '+out.length+' 条':'未找到链接或图片';
}
function mdTasks(s){
  const text=String(s);
  const done=(text.match(/^\s*[-*+]\s+\[[xX]\]/gm)||[]).length;
  const todo=(text.match(/^\s*[-*+]\s+\[\s\]/gm)||[]).length;
  const total=done+todo;
  if(!total)return '未找到任务清单（- [ ] / - [x]）';
  return '未完成: '+todo+'\n已完成: '+done+'\n总计: '+total+'\n完成率: '+Math.round(done/total*100)+'%';
}
function md2text(s){
  let t=String(s).replace(/\r\n/g,'\n');
  t=t.replace(/```[^\n]*\n([\s\S]*?)```/g,'$1');
  t=t.replace(/!\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1');
  t=t.replace(/^(#{1,6})\s+/gm,'').replace(/^\s*>\s?/gm,'');
  t=t.replace(/(\*\*|__)(.*?)\1/g,'$2').replace(/~~(.*?)~~/g,'$1').replace(/`([^`]*)`/g,'$1');
  t=t.replace(/^\s*[-*+]\s+/gm,'').replace(/^\s*\d+\.\s+/gm,'');
  t=t.replace(/^\s*(?:[-*_]\s*){3,}$/gm,'').replace(/\|/g,' ');
  return t.replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim()||'(空)';
}
function mdToc(s){
  const out=[],seen={};
  String(s).split(/\r?\n/).forEach(line=>{
    const m=line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);if(!m)return;
    const text=m[2].replace(/[`*_~]/g,'').trim();
    let slug=text.toLowerCase().replace(/[^\w\u4e00-\u9fa5\- ]/g,'').trim().replace(/\s+/g,'-');
    seen[slug]=(seen[slug]||0)+1;if(seen[slug]>1)slug+='-'+seen[slug];
    out.push('  '.repeat(m[1].length-1)+'- ['+text+'](#'+slug+')');
  });
  return out.length?out.join('\n')+'\n\n共 '+out.length+' 个条目':'未找到 Markdown 标题（# 开头）';
}
function mdTableAlign(s){
  const t=mdTable(s);
  if(!t)return '未找到 Markdown 表格（需含 | 的表头与分隔行）';
  const cols=t.head.length;
  const widths=Array.from({length:cols},(_,i)=>Math.max(3,...[t.head[i]||'',...t.rows.map(r=>r[i]||'')].map(v=>String(v).length)));
  const row=v=>'| '+Array.from({length:cols},(_,i)=>String(v[i]==null?'':v[i]).padEnd(widths[i])).join(' | ')+' |';
  return [row(t.head),'| '+widths.map(w=>'-'.repeat(w)).join(' | ')+' |'].concat(t.rows.map(row)).join('\n');
}

// ===== Markdown 补充（标题编号 / 代码块统计 / 表格转置）=====
function mdNumberHeadings(s){
  const lines=String(s).split(/\r?\n/);
  const cnt=[];let n=0;
  const out=lines.map(line=>{
    const m=line.match(/^(#{1,6})\s+(.*)$/);
    if(!m)return line;
    const lv=m[1].length;
    cnt[lv-1]=(cnt[lv-1]||0)+1;
    for(let i=lv;i<cnt.length;i++)cnt[i]=0;
    n++;
    const num=cnt.slice(0,lv).map(x=>x||1).join('.');
    return m[1]+' '+num+' '+m[2];
  });
  return out.join('\n')+'\n\n共编号 '+n+' 个标题';
}
function mdCodeStats(s){
  const lines=String(s).split(/\r?\n/);
  const blocks=[];let cur=null;
  lines.forEach(line=>{
    const m=line.match(/^\s*```(\S*)/);
    if(m){
      if(cur===null)cur={lang:m[1]||'(无)',lines:0};
      else{blocks.push(cur);cur=null}
      return;
    }
    if(cur)cur.lines++;
  });
  if(cur)blocks.push(cur);
  if(!blocks.length)return '未找到代码块（```lang 开头）';
  const byLang=new Map();
  blocks.forEach(b=>byLang.set(b.lang,(byLang.get(b.lang)||0)+b.lines));
  return '代码块 '+blocks.length+' 个｜总行数 '+blocks.reduce((a,b)=>a+b.lines,0)+
    '\n'+blocks.map((b,i)=>'#'+(i+1)+' '+b.lang+' '+b.lines+' 行').join('\n')+
    '\n\n按语言：'+[...byLang.entries()].map(([k,v])=>k+' '+v+' 行').join('，');
}
function mdTableTranspose(s){
  const t=mdTable(s);
  if(!t)return '未找到 Markdown 表格（需含 | 的表头与分隔行）';
  const isSep=r=>r.length>0&&r.every(c=>/^:?-+:?$/.test(c));
  const rows=[t.head].concat(t.rows.filter(r=>!isSep(r)));
  const w=Math.max(...rows.map(r=>r.length));
  const grid=rows.map(r=>{const c=[...r];while(c.length<w)c.push('');return c});
  const out=[];
  for(let c=0;c<w;c++)out.push('| '+grid.map(r=>r[c]).join(' | ')+' |');
  out.splice(1,0,'| '+Array(w).fill('---').join(' | ')+' |');
  return out.join('\n')+'\n\n转置后 '+w+' 行 × '+grid.length+' 列';
}

// ===== Markdown 再补充（引用块 / 规范检查 / 列表规整）=====
function mdQuote(s){
  const rows=String(s).split(/\r?\n/);
  const quoted=rows.filter(x=>/^\s*(>\s?)+/.test(x));
  if(!quoted.length)return '未发现引用块（> 开头）';
  const text=quoted.map(x=>x.replace(/^\s*(>\s?)+/,'')).join('\n');
  return '引用 '+quoted.length+' 行\n\n'+text;
}
function mdLint(s){
  const lines=String(s).split(/\r?\n/);
  const issues=[];
  let lastLevel=0,h1=0;
  lines.forEach((l,i)=>{
    const m=l.match(/^(#{1,6})\s+/);
    if(m){
      const lv=m[1].length;
      if(lv===1)h1++;
      if(lastLevel&&lv>lastLevel+1)issues.push('第 '+(i+1)+' 行标题跳级 H'+lastLevel+' → H'+lv);
      lastLevel=lv;
    }
    if(/[ \t]+$/.test(l)&&l.trim())issues.push('第 '+(i+1)+' 行行尾空格');
    if(/\[[^\]]*\]\(\s*\)/.test(l))issues.push('第 '+(i+1)+' 行空链接');
  });
  if(h1>1)issues.push('重复一级标题 '+h1+' 个');
  return issues.length?'发现 '+issues.length+' 处问题：\n- '+issues.slice(0,20).join('\n- '):'✓ 未发现结构问题';
}
function mdList(s){
  const lines=String(s).split(/\r?\n/);
  let n=0;
  const out=lines.map(l=>{
    const m=l.match(/^(\s*)[*+]\s+(.*)$/);
    if(!m)return l;
    n++;
    return m[1].replace(/\t/g,'  ')+'- '+m[2];
  });
  return (n?'已统一 '+n+' 行列表符号\n\n':'未发现 * 或 + 列表\n\n')+out.join('\n');
}


function yamlDocsJson(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYYdocs2json=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  let t=src, mode='array';
  const mm=t.match(/^(array|ndjson)\r?\n/);
  if(mm){mode=mm[1];t=t.slice(mm[0].length)}
  if(!t.trim())return fail('请输入 YAML（多文档用 --- 分隔）');
  const docs=t.split(/^[ \t]*---[ \t]*\r?$/m).map(x=>x.trim()).filter(Boolean);
  if(!docs.length)return fail('请输入 YAML（多文档用 --- 分隔）');
  const arr=[];
  for(let k=0;k<docs.length;k++){
    const label='第 '+(k+1)+' 个文档';
    const bad=yamlPreflight(docs[k]);
    if(bad){
      if(bad.startsWith('请输入有效 YAML：'))return fail('请输入有效 YAML（'+label+'）：'+bad.slice('请输入有效 YAML：'.length));
      if(bad.startsWith('格式：'))return fail('格式：'+label+' '+bad.slice(3));
      if(bad.startsWith('请输入 YAML（'))return fail('请输入 YAML（'+label+'没有有效内容）');
      return fail(bad);
    }
    try{arr.push(yamlParse(docs[k]))}catch(e){return fail('请输入有效 YAML（'+label+'）：'+e.message)}
  }
  const raw=mode==='ndjson'?arr.map(x=>JSON.stringify(x)).join('\n'):JSON.stringify(arr,null,2);
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const typeOf=x=>x===null?'null':Array.isArray(x)?'array':typeof x==='object'?'object':typeof x==='boolean'?'boolean':typeof x==='number'?'number':'string';
  const rows=[];let overflow=false;
  for(let k=0;k<arr.length;k++){
    if(rows.length<50)rows.push({rowId:'Y'+String(rows.length+1).padStart(5,'0'),key:'文档 '+(k+1),type:typeOf(arr[k]),value:JSON.stringify(arr[k])});
    else overflow=true;
  }
  if(overflow)rows.push({rowId:'Y'+String(rows.length+1).padStart(5,'0'),key:'…',type:'overflow',value:'—'});
  const st={status:'ok',mode,docs:arr.length,items:rows.length,outputLines:raw.split('\n').length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function schemaToTs(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYSchema2ts=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符','value');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行','value');
  if(!src.trim())return fail('请输入根类型名与 JSON Schema','value');
  let t=src,rootName='Root';
  const nl=src.indexOf('\n');
  if(nl>0){
    const first=src.slice(0,nl).trim();
    if(/^[A-Za-z_$][\w$]*$/.test(first)){rootName=first;t=src.slice(nl+1);}
    else if(first)return fail('格式：根类型名需为合法标识符（字母/数字/_/$，不以数字开头）','name');
  }
  if(!t.trim())return fail('请输入 JSON Schema','value');
  function jsonErrPos(text){
    let i=0;const n=text.length;
    const mk=()=>{const before=text.slice(0,i);const ln=before.split('\n').length;const col=i-before.lastIndexOf('\n');return {ln,col}};
    const isDigit=c=>c>='0'&&c<='9';
    const ws=()=>{while(i<n&&/\s/.test(text[i]))i++};
    const str=()=>{i++;while(i<n){const ch=text[i];if(ch==='\\'){i+=2;continue}if(ch==='"'){i++;return}if(ch==='\n'||ch==='\r')throw mk();i++}throw mk()};
    const num=()=>{if(text[i]==='-')i++;if(i>=n)throw mk();if(text[i]==='0'){i++}else if(isDigit(text[i])){i++;while(i<n&&isDigit(text[i]))i++}else throw mk();if(text[i]==='.'){i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}if(text[i]==='e'||text[i]==='E'){i++;if(text[i]==='+'||text[i]==='-')i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}};
    const val=()=>{
      ws();if(i>=n)throw mk();const c=text[i];
      if(c==='{'){i++;ws();if(text[i]==='}'){i++;return}while(true){ws();if(text[i]!=='"')throw mk();str();ws();if(text[i]!==':')throw mk();i++;val();ws();if(text[i]===','){i++;ws();if(text[i]==='}')throw mk();continue}if(text[i]==='}'){i++;return}throw mk()}}
      if(c==='['){i++;ws();if(text[i]===']'){i++;return}while(true){val();ws();if(text[i]===','){i++;ws();if(text[i]===']')throw mk();continue}if(text[i]===']'){i++;return}throw mk()}}
      if(c==='"'){str();return}
      if(c==='-'||isDigit(c)){num();return}
      if(text.startsWith('true',i)){i+=4;return}
      if(text.startsWith('false',i)){i+=5;return}
      if(text.startsWith('null',i)){i+=4;return}
      throw mk();
    };
    try{val();ws();if(i<n)throw mk();return {ln:1,col:1}}catch(e){return e&&e.ln?e:{ln:1,col:1}}
  }
  let o;
  try{o=JSON.parse(t)}catch(e){const pos=jsonErrPos(t);return fail('请输入有效 JSON：第 '+pos.ln+' 行第 '+pos.col+' 列，JSON 语法不正确，请检查括号、引号和逗号','value');}
  const isPlain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  if(!isPlain(o))return fail('请输入 JSON Schema 对象（不支持数组或标量根）','value');
  const cap=k=>{const x=String(k).replace(/[^A-Za-z0-9]+(.)?/g,(m,c)=>c?c.toUpperCase():'').replace(/^./,c=>c.toUpperCase());return x||'Type';};
  const decls=[],used=new Set([rootName]),bySchema=new Map();
  const nameFor=(k,sc)=>{const base=cap(k);let name=base,n=2;while(used.has(name))name=base+(n++);used.add(name);bySchema.set(JSON.stringify(sc),name);return name;};
  const refName=r=>cap(String(r).split('/').pop()||'Ref');
  const typeOf=(sc,k,force)=>{
    if(!isPlain(sc))return 'unknown';
    if(sc.$ref)return refName(sc.$ref);
    if(Array.isArray(sc.enum))return sc.enum.map(v=>JSON.stringify(v)).join(' | ');
    if(sc.const!==undefined)return JSON.stringify(sc.const);
    if(Array.isArray(sc.anyOf)||Array.isArray(sc.oneOf))return '('+(sc.anyOf||sc.oneOf).map(x=>typeOf(x,k)).join(' | ')+')';
    if(Array.isArray(sc.type))return sc.type.map(ty=>typeOf(Object.assign({},sc,{type:ty}),k)).join(' | ');
    if(sc.type==='array'||sc.items)return typeOf(sc.items,k)+'[]';
    if(sc.type==='object'||sc.properties||sc.additionalProperties){
      let iname;
      if(force)iname=force;
      else{const skey=JSON.stringify(sc);if(bySchema.has(skey))return bySchema.get(skey);iname=nameFor(k,sc);}
      const props=isPlain(sc.properties)?sc.properties:{};
      const reqSet=new Set(Array.isArray(sc.required)?sc.required:[]);
      const rows=Object.keys(props).map(p=>'  '+(/^[A-Za-z_$][\w$]*$/.test(p)?p:JSON.stringify(p))+(reqSet.has(p)?'':'?')+': '+typeOf(props[p],p)+';');
      const ap=sc.additionalProperties;
      if(isPlain(ap))rows.push('  [key: string]: '+typeOf(ap,'Value')+';');
      else if(ap===true)rows.push('  [key: string]: unknown;');
      const decl='export interface '+iname+(rows.length?' {\n'+rows.join('\n')+'\n}':' {}');
      decls.push({name:iname,kind:'interface',fields:rows.length,declaration:decl});
      return iname;
    }
    if(sc.type==='integer'||sc.type==='number')return 'number';
    if(sc.type==='string')return 'string';
    if(sc.type==='boolean')return 'boolean';
    if(sc.type==='null')return 'null';
    return 'unknown';
  };
  const defs=isPlain(o.$defs)?o.$defs:(isPlain(o.definitions)?o.definitions:{});
  for(const k of Object.keys(defs))typeOf(defs[k],k);
  let raw,declsOut;
  if(o.type==='object'||o.properties||o.additionalProperties){
    typeOf(o,rootName,rootName);
    raw=decls.map(d=>d.declaration).join('\n\n');
    declsOut=decls.slice();
  }else{
    const typ=typeOf(o,rootName);
    const decl='export type '+rootName+' = '+typ+';';
    raw=decl;
    declsOut=[{name:rootName,kind:'type',fields:'—',declaration:decl}];
  }
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符','value');
  const rows=[];let overflow=false;
  for(let i=0;i<declsOut.length;i++){
    const d=declsOut[i];
    if(rows.length<50)rows.push({rowId:'D'+String(rows.length+1).padStart(5,'0'),name:d.name,kind:d.kind,fields:d.fields,declaration:d.declaration});
    else overflow=true;
  }
  if(overflow)rows.push({rowId:'D'+String(rows.length+1).padStart(5,'0'),name:'…',kind:'overflow',fields:'—',declaration:'—'});
  let ic=0,tc=0,fieldsSum=0;
  for(const d of declsOut){if(d.kind==='interface'){ic++;fieldsSum+=d.fields;}else tc++;}
  const st={status:'ok',declarations:declsOut.length,interfaces:ic,types:tc,fields:fieldsSum,items:rows.length,outputLines:raw.split('\n').length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function schemaToMd(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=msg=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYSchema2md=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  if(!src.trim())return fail('请输入 JSON Schema');
  function jsonErrPos(text){
    let i=0;const n=text.length;
    const mk=()=>{const before=text.slice(0,i);const ln=before.split('\n').length;const col=i-before.lastIndexOf('\n');return {ln,col}};
    const isDigit=c=>c>='0'&&c<='9';
    const ws=()=>{while(i<n&&/\s/.test(text[i]))i++};
    const str=()=>{i++;while(i<n){const ch=text[i];if(ch==='\\'){i+=2;continue}if(ch==='"'){i++;return}if(ch==='\n'||ch==='\r')throw mk();i++}throw mk()};
    const num=()=>{if(text[i]==='-')i++;if(i>=n)throw mk();if(text[i]==='0'){i++}else if(isDigit(text[i])){i++;while(i<n&&isDigit(text[i]))i++}else throw mk();if(text[i]==='.'){i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}if(text[i]==='e'||text[i]==='E'){i++;if(text[i]==='+'||text[i]==='-')i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}};
    const val=()=>{
      ws();if(i>=n)throw mk();const c=text[i];
      if(c==='{'){i++;ws();if(text[i]==='}'){i++;return}while(true){ws();if(text[i]!=='"')throw mk();str();ws();if(text[i]!==':')throw mk();i++;val();ws();if(text[i]===','){i++;ws();if(text[i]==='}')throw mk();continue}if(text[i]==='}'){i++;return}throw mk()}}
      if(c==='['){i++;ws();if(text[i]===']'){i++;return}while(true){val();ws();if(text[i]===','){i++;ws();if(text[i]===']')throw mk();continue}if(text[i]===']'){i++;return}throw mk()}}
      if(c==='"'){str();return}
      if(c==='-'||isDigit(c)){num();return}
      if(text.startsWith('true',i)){i+=4;return}
      if(text.startsWith('false',i)){i+=5;return}
      if(text.startsWith('null',i)){i+=4;return}
      throw mk();
    };
    try{val();ws();if(i<n)throw mk();return {ln:1,col:1}}catch(e){return e&&e.ln?e:{ln:1,col:1}}
  }
  let o;
  try{o=JSON.parse(src)}catch(e){const pos=jsonErrPos(src);return fail('请输入有效 JSON：第 '+pos.ln+' 行第 '+pos.col+' 列，JSON 语法不正确，请检查括号、引号和逗号');}
  const isPlain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  if(!isPlain(o)||!isPlain(o.properties))return fail('请输入包含 properties 的 JSON Schema');
  const props=o.properties;
  const keys=Object.keys(props);
  if(!keys.length)return fail('请输入至少一个字段的 Schema');
  const esc=x=>String(x).replace(/\|/g,'\\|').replace(/\r?\n/g,' ');
  const typeOf=v=>{
    if(!v||typeof v!=='object')return 'unknown';
    if(v.$ref)return String(v.$ref).split('/').pop()||'ref';
    if(v.enum)return 'enum('+v.enum.map(x=>JSON.stringify(x)).join(', ')+')';
    if(v.const!==undefined)return 'const '+JSON.stringify(v.const);
    if(v.anyOf||v.oneOf)return (v.anyOf||v.oneOf).map(typeOf).join(' | ');
    if(Array.isArray(v.type))return v.type.join(' | ');
    if(v.type==='array'||v.items)return 'array<'+(v.items?typeOf(v.items):'unknown')+'>';
    return v.type||(v.properties?'object':'unknown');
  };
  const rowsAll=[];
  let nestedCount=0;
  const walk=(pdict,prefix,req)=>{
    const reqSet=req instanceof Set?req:new Set(Array.isArray(req)?req:[]);
    for(const k of Object.keys(pdict)){
      const v0=pdict[k],v=isPlain(v0)?v0:{};
      const name=prefix?prefix+'.'+k:k;
      const fEsc=esc(name),tEsc=esc(typeOf(v)),isReq=reqSet.has(k)?'是':'否';
      if(name.indexOf('.')>=0||name.indexOf('[]')>=0)nestedCount++;
      rowsAll.push({field:fEsc,type:tEsc,required:isReq,desc:esc(v.description||'')});
      if(isPlain(v.properties))walk(v.properties,name,new Set(Array.isArray(v.required)?v.required:[]));
      if(isPlain(v.items)&&isPlain(v.items.properties))walk(v.items.properties,name+'[]',new Set(Array.isArray(v.items.required)?v.items.required:[]));
    }
  };
  walk(props,'',new Set(Array.isArray(o.required)?o.required:[]));
  const raw='| 字段 | 类型 | 必填 | 说明 |\n|---|---|---|---|\n'+rowsAll.map(r=>'| '+r.field+' | '+r.type+' | '+r.required+' | '+r.desc+' |').join('\n');
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const rows=[];let overflow=false;
  for(let i=0;i<rowsAll.length;i++){
    if(rows.length<50){const r=rowsAll[i];rows.push({rowId:'F'+String(rows.length+1).padStart(5,'0'),field:r.field,type:r.type,required:r.required,desc:r.desc});}
    else overflow=true;
  }
  if(overflow)rows.push({rowId:'F'+String(rows.length+1).padStart(5,'0'),field:'…',type:'overflow',required:'—',desc:'—'});
  let reqCount=0,optCount=0;
  for(const r of rowsAll){if(r.required==='是')reqCount++;else optCount++;}
  const st={status:'ok',fields:rowsAll.length,required:reqCount,optional:optCount,nested:nestedCount,items:rows.length,outputLines:raw.split('\n').length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function jsonMultiPath(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'paths';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYMultiPath=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  if(!src.trim())return fail('请输入路径与 JSON');
  const i=src.indexOf('\n');
  if(i<0)return fail('格式：第 1 行写路径（逗号分隔，支持 a.b 或 /a/b），其后粘贴 JSON');
  const paths=src.slice(0,i).split(/[,，]/).map(x=>x.trim()).filter(Boolean);
  if(!paths.length)return fail('请输入至少一个路径（逗号分隔）');
  const body=src.slice(i+1);
  function jsonErrPos(text){
    let i=0;const n=text.length;
    const mk=()=>{const before=text.slice(0,i);const ln=before.split('\n').length;const col=i-before.lastIndexOf('\n');return {ln,col}};
    const isDigit=c=>c>='0'&&c<='9';
    const ws=()=>{while(i<n&&/\s/.test(text[i]))i++};
    const str=()=>{i++;while(i<n){const ch=text[i];if(ch==='\\'){i+=2;continue}if(ch==='"'){i++;return}if(ch==='\n'||ch==='\r')throw mk();i++}throw mk()};
    const num=()=>{if(text[i]==='-')i++;if(i>=n)throw mk();if(text[i]==='0'){i++}else if(isDigit(text[i])){i++;while(i<n&&isDigit(text[i]))i++}else throw mk();if(text[i]==='.'){i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}if(text[i]==='e'||text[i]==='E'){i++;if(text[i]==='+'||text[i]==='-')i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}};
    const val=()=>{
      ws();if(i>=n)throw mk();const c=text[i];
      if(c==='{'){i++;ws();if(text[i]==='}'){i++;return}while(true){ws();if(text[i]!=='"')throw mk();str();ws();if(text[i]!==':')throw mk();i++;val();ws();if(text[i]===','){i++;ws();if(text[i]==='}')throw mk();continue}if(text[i]==='}'){i++;return}throw mk()}}
      if(c==='['){i++;ws();if(text[i]===']'){i++;return}while(true){val();ws();if(text[i]===','){i++;ws();if(text[i]===']')throw mk();continue}if(text[i]===']'){i++;return}throw mk()}}
      if(c==='"'){str();return}
      if(c==='-'||isDigit(c)){num();return}
      if(text.startsWith('true',i)){i+=4;return}
      if(text.startsWith('false',i)){i+=5;return}
      if(text.startsWith('null',i)){i+=4;return}
      throw mk();
    };
    try{val();ws();if(i<n)throw mk();return {ln:1,col:1}}catch(e){return e&&e.ln?e:{ln:1,col:1}}
  }
  let o;
  try{o=JSON.parse(body)}catch(e){
    const pos=jsonErrPos(body);
    return fail('请输入有效 JSON：第 '+pos.ln+' 行第 '+pos.col+' 列，JSON 语法不正确，请检查括号、引号和逗号','json');
  }
  const segsOf=p=>{
    if(p==='/')return [];
    if(p.startsWith('/'))return p.slice(1).split('/').map(x=>x.replace(/~1/g,'/').replace(/~0/g,'~'));
    return p.split('.');
  };
  for(const p of paths){
    const segs=segsOf(p);
    if(p!=='/'&&segs.some(x=>x===''))return fail('格式：路径「'+p+'」含空段','paths');
  }
  const own=(obj,k)=>!!obj&&Object.prototype.hasOwnProperty.call(obj,k);
  const get=p=>{
    let cur=o;
    for(const seg of segsOf(p)){
      if(cur===null||cur===undefined)return undefined;
      if(typeof cur!=='object')return undefined;
      if(!own(cur,seg))return undefined;
      cur=cur[seg];
    }
    return cur;
  };
  const entries=paths.map(p=>{const v=get(p);const miss=v===undefined;return {path:p,status:miss?'缺失':'命中',value:miss?'(缺失)':JSON.stringify(v)}});
  const raw=entries.map(e=>e.path+' = '+e.value).join('\n');
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const rows=[];let overflow=false;
  for(const e of entries){
    if(rows.length<50)rows.push({rowId:'P'+String(rows.length+1).padStart(5,'0'),path:e.path,status:e.status,value:e.value});
    else overflow=true;
  }
  if(overflow)rows.push({rowId:'P'+String(rows.length+1).padStart(5,'0'),path:'…',status:'overflow',value:'—'});
  let found=0,missing=0;for(const e of entries){if(e.status==='命中')found++;else missing++;}
  const st={status:'ok',paths:entries.length,found,missing,items:rows.length,outputLines:raw.split('\n').length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function jsonKeyCase(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=800000;
  const EMPTY_SOURCE='请输入风格与 JSON（首行 camel|snake|kebab|pascal）';
  const BAD_STYLE='首行写 camel|snake|kebab|pascal，其后 JSON';
  const EMPTY_BODY='请输入 JSON（对象或数组，如 {"user_name":1}）';
  const SCALAR_ROOT='请输入 JSON 对象或数组（不支持标量根）';
  const EMPTY_RESULT='请输入至少一个键或元素的 JSON';
  const SYNTAX='JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个',output:'输出过大：最多支持 800000 个输出字符'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function throwFail(msg){const e={__failMsg:msg};throw e;}
  const IDENT=/^[A-Za-z_$][A-Za-z0-9_$]*$/,STYLES={camel:1,snake:1,kebab:1,pascal:1};
  function quote(str){
    const short={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};
    let out='"';
    for(let z=0;z<str.length;z++){
      const ch=str[z],code=str.charCodeAt(z);
      if(Object.prototype.hasOwnProperty.call(short,ch)){out+=short[ch];continue;}
      if(code<0x20){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      if(code>=0xD800&&code<=0xDBFF){
        const next=z+1<str.length?str.charCodeAt(z+1):0;
        if(next>=0xDC00&&next<=0xDFFF){out+=ch+str[z+1];z++;continue;}
        out+='\\u'+code.toString(16).padStart(4,'0');continue;
      }
      if(code>=0xDC00&&code<=0xDFFF){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      out+=ch;
    }
    return out+'"';
  }
  function keyPath(base,k){return base+(IDENT.test(k)?'.'+k:'['+quote(k)+']');}
  function wordsOf(k){return k.replace(/([a-z0-9])([A-Z])/g,'$1 $2').split(/[^A-Za-z0-9]+/).filter(Boolean).map(x=>x.toLowerCase());}
  function cap(x){return x?x[0].toUpperCase()+x.slice(1):x;}
  function convert(k,style){
    const w=wordsOf(k);if(!w.length)return k;
    if(style==='snake')return w.join('_');
    if(style==='kebab')return w.join('-');
    if(style==='pascal')return w.map(cap).join('');
    return w[0]+w.slice(1).map(cap).join('');
  }
  function serialize(node,level){
    if(node.kind==='object'){
      if(!node.pairs.length)return '{}';
      const pad='  '.repeat(level+1);
      return '{\n'+node.pairs.map(pair=>pad+quote(pair[0])+': '+serialize(pair[1],level+1)).join(',\n')+'\n'+'  '.repeat(level)+'}';
    }
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      const pad='  '.repeat(level+1);
      return '[\n'+node.items.map(item=>pad+serialize(item,level+1)).join(',\n')+'\n'+'  '.repeat(level)+']';
    }
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    return quote(node.value);
  }
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)throwFail(MSG.depth);}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>throwFail(SYNTAX);
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++;};
    function parseString(){
      i++;let out='';
      while(i<n){
        const ch=t[i],code=t.charCodeAt(i);
        if(ch==='"'){i++;return out;}
        if(code<0x20)syntax();
        if(ch!=='\\'){out+=ch;i++;continue;}
        i++;
        if(i>=n)syntax();
        const e=t[i];i++;
        if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
        if(e!=='u')syntax();
        if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(t.slice(i,i+4)))syntax();
        out+=String.fromCharCode(parseInt(t.slice(i,i+4),16));
        i+=4;
      }
      syntax();
    }
    function parseValue(){
      ws();if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){i++;const pairs=[];ws();if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){ws();if(i>=n||t[i]!=='"')syntax();const key=parseString();ws();if(t[i]!==':')syntax();i++;const val=parseValue();pairs.push([key,val]);ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}if(t[i]!==',')syntax();i++;ws();if(t[i]==='}')syntax();}}
      if(ch==='['){i++;const items=[];ws();if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){items.push(parseValue());ws();if(t[i]===']'){i++;return {kind:'array',items:items};}if(t[i]!==',')syntax();i++;ws();if(t[i]===']')syntax();}}
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw:raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT)throwFail(MSG.nodes);
    if(depth>DEPTH_LIMIT)throwFail(MSG.depth);
    if(v.kind==='object'){
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0]))throwFail(DUP);
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT)throwFail(MSG.arrayElements);
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY_SOURCE);
    const nl=text.indexOf('\n');
    if(nl<0)return fail(BAD_STYLE);
    const style=text.slice(0,nl).replace(/^[ \t\r]+|[ \t\r]+$/g,'').toLowerCase();
    if(!Object.prototype.hasOwnProperty.call(STYLES,style))return fail(BAD_STYLE);
    const body=text.slice(nl+1);
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY_BODY);
    lexicalDepth(body);
    const root=makeParser(body);
    const counter={nodes:0,arrayElements:0};
    scan(root,1,counter);
    if(root.kind!=='object'&&root.kind!=='array')return fail(SCALAR_ROOT);
    if((root.kind==='object'&&!root.pairs.length)||(root.kind==='array'&&!root.items.length))return fail(EMPTY_RESULT);
    const c={objects:0,arrays:0,nodes:0,maxDepth:0,keys:0,changed:0,leaves:0};
    const rows=[];
    function trans(v,path,depth){
      c.nodes++;
      if(c.nodes>NODE_LIMIT)throwFail(MSG.nodes);
      if(v.kind==='object'){
        c.objects++;if(depth>c.maxDepth)c.maxDepth=depth;
        const seen=new Map(),pairs=[];
        for(const pair of v.pairs){
          const k=pair[0],nk=convert(k,style);
          if(seen.has(nk))throwFail('失败：键「'+nk+'」冲突（'+seen.get(nk)+' 与 '+k+' 转换后同名）');
          seen.set(nk,k);
          const kp=keyPath(path,nk),changed=nk!==k;
          rows.push({rowId:'R'+String(rows.length+1).padStart(5,'0'),path:kp,original:k,renamed:nk,changed:changed});
          c.keys++;if(changed)c.changed++;
          pairs.push([nk,trans(pair[1],kp,depth+1)]);
        }
        return {kind:'object',pairs:pairs};
      }
      if(v.kind==='array'){
        c.arrays++;if(depth>c.maxDepth)c.maxDepth=depth;
        const items=[];
        for(let idx=0;idx<v.items.length;idx++)items.push(trans(v.items[idx],path+'['+idx+']',depth+1));
        return {kind:'array',items:items};
      }
      c.leaves++;return v;
    }
    const tree=trans(root,'$',1);
    const pretty=serialize(tree,0);
    const raw=pretty+'\n\n转换键名 '+c.changed+' 个（'+style+'）';
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const stats={status:'ok',style:style,lines:raw.split('\n').length,keys:c.keys,changed:c.changed,objects:c.objects,arrays:c.arrays,nodes:c.nodes,maxDepth:c.maxDepth,leaves:c.leaves,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
    const result=new String(raw);result.__xnKeycase={stats:stats,rows:rows};return result;
  }catch(e){
    if(e&&e.__failMsg)return fail(e.__failMsg);
    return fail(SYNTAX);
  }
}
function jsonSizeMap(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYSizemap=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  if(!src.trim())return fail('请输入 JSON');
  function jsonErrPos(text){
    let i=0;const n=text.length;
    const mk=()=>{const before=text.slice(0,i);const ln=before.split('\n').length;const col=i-before.lastIndexOf('\n');return {ln,col}};
    const isDigit=c=>c>='0'&&c<='9';
    const ws=()=>{while(i<n&&/\s/.test(text[i]))i++};
    const str=()=>{i++;while(i<n){const ch=text[i];if(ch==='\\'){i+=2;continue}if(ch==='"'){i++;return}if(ch==='\n'||ch==='\r')throw mk();i++}throw mk()};
    const num=()=>{if(text[i]==='-')i++;if(i>=n)throw mk();if(text[i]==='0'){i++}else if(isDigit(text[i])){i++;while(i<n&&isDigit(text[i]))i++}else throw mk();if(text[i]==='.'){i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}if(text[i]==='e'||text[i]==='E'){i++;if(text[i]==='+'||text[i]==='-')i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}};
    const val=()=>{
      ws();if(i>=n)throw mk();const c=text[i];
      if(c==='{'){i++;ws();if(text[i]==='}'){i++;return}while(true){ws();if(text[i]!=='"')throw mk();str();ws();if(text[i]!==':')throw mk();i++;val();ws();if(text[i]===','){i++;ws();if(text[i]==='}')throw mk();continue}if(text[i]==='}'){i++;return}throw mk()}}
      if(c==='['){i++;ws();if(text[i]===']'){i++;return}while(true){val();ws();if(text[i]===','){i++;ws();if(text[i]===']')throw mk();continue}if(text[i]===']'){i++;return}throw mk()}}
      if(c==='"'){str();return}
      if(c==='-'||isDigit(c)){num();return}
      if(text.startsWith('true',i)){i+=4;return}
      if(text.startsWith('false',i)){i+=5;return}
      if(text.startsWith('null',i)){i+=4;return}
      throw mk();
    };
    try{val();ws();if(i<n)throw mk();return {ln:1,col:1}}catch(e){return e&&e.ln?e:{ln:1,col:1}}
  }
  let o;
  try{o=JSON.parse(src)}catch(e){const pos=jsonErrPos(src);return fail('请输入有效 JSON：第 '+pos.ln+' 行第 '+pos.col+' 列，JSON 语法不正确，请检查括号、引号和逗号');}
  if(o===null||typeof o!=='object')return fail('请输入 JSON 对象或数组（不支持标量根）');
  const enc=x=>new TextEncoder().encode(JSON.stringify(x)).length;
  const total=enc(o),rawRows=[];
  if(Array.isArray(o))o.forEach((v,k)=>rawRows.push({field:'['+k+']',bytes:enc(v)}));
  else Object.keys(o).forEach(k=>rawRows.push({field:k,bytes:enc(k)+1+enc(o[k])}));
  if(!rawRows.length)return fail('请输入至少一个键或元素的 JSON');
  rawRows.sort((a,b)=>b.bytes-a.bytes);
  const sum=rawRows.reduce((x,y)=>x+y.bytes,0);
  const pct=n=>total?(n/total*100).toFixed(1)+'%':'0.0%';
  const rest=total-sum,coverage=pct(sum),sp=pct(rest);
  const lines=['总体积 '+total+' 字节｜顶层 '+rawRows.length+' 项｜覆盖 '+coverage];
  const entries=rawRows.map(r=>{const p=pct(r.bytes),line=r.field+': '+r.bytes+' B（'+p+'）';lines.push(line);return {field:r.field,bytes:r.bytes,percent:p,line};});
  const structLine='键名与结构: '+rest+' B（'+sp+'）';
  lines.push(structLine);
  const raw=lines.join('\n');
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  entries.push({field:'键名与结构',bytes:rest,percent:sp,line:structLine});
  const ledger=entries.length>50?entries.slice(0,50).concat([{field:'…',bytes:'—',percent:'—',line:'—'}]):entries;
  const rows=ledger.map((e,i)=>({rowId:'S'+String(i+1).padStart(5,'0'),field:e.field,bytes:e.bytes,percent:e.percent,line:e.line}));
  const st={status:'ok',topType:Array.isArray(o)?'array':'object',totalBytes:total,topItems:rawRows.length,items:rows.length,structureBytes:rest,coverage,structurePercent:sp,outputLines:raw.split('\n').length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function jsonMergePatch(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'left';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYMergePatch=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  if(!src.trim())return fail('请输入两份 JSON（用单独一行 --- 分隔）');
  const parts=src.split(/^[ \t]*---[ \t]*\r?$/m);
  if(parts.length<2)return fail('格式：两份 JSON 之间用单独一行 --- 分隔');
  const left=parts[0], right=parts.slice(1).join('\n---\n');
  if(!left.trim()&&!right.trim())return fail('请输入两份 JSON（用单独一行 --- 分隔）');
  if(!left.trim())return fail('请输入左侧 JSON（原对象）','left');
  if(!right.trim())return fail('请输入右侧 JSON（目标对象）','right');
  function jsonErrPos(text){
    let i=0;const n=text.length;
    const mk=()=>{const before=text.slice(0,i);const ln=before.split('\n').length;const col=i-before.lastIndexOf('\n');return {ln,col}};
    const isDigit=c=>c>='0'&&c<='9';
    const ws=()=>{while(i<n&&/\s/.test(text[i]))i++};
    const str=()=>{i++;while(i<n){const ch=text[i];if(ch==='\\'){i+=2;continue}if(ch==='"'){i++;return}if(ch==='\n'||ch==='\r')throw mk();i++}throw mk()};
    const num=()=>{if(text[i]==='-')i++;if(i>=n)throw mk();if(text[i]==='0'){i++}else if(isDigit(text[i])){i++;while(i<n&&isDigit(text[i]))i++}else throw mk();if(text[i]==='.'){i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}if(text[i]==='e'||text[i]==='E'){i++;if(text[i]==='+'||text[i]==='-')i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}};
    const val=()=>{
      ws();if(i>=n)throw mk();const c=text[i];
      if(c==='{'){i++;ws();if(text[i]==='}'){i++;return}while(true){ws();if(text[i]!=='"')throw mk();str();ws();if(text[i]!==':')throw mk();i++;val();ws();if(text[i]===','){i++;ws();if(text[i]==='}')throw mk();continue}if(text[i]==='}'){i++;return}throw mk()}}
      if(c==='['){i++;ws();if(text[i]===']'){i++;return}while(true){val();ws();if(text[i]===','){i++;ws();if(text[i]===']')throw mk();continue}if(text[i]===']'){i++;return}throw mk()}}
      if(c==='"'){str();return}
      if(c==='-'||isDigit(c)){num();return}
      if(text.startsWith('true',i)){i+=4;return}
      if(text.startsWith('false',i)){i+=5;return}
      if(text.startsWith('null',i)){i+=4;return}
      throw mk();
    };
    try{val();ws();if(i<n)throw mk();return {ln:1,col:1}}catch(e){return e&&e.ln?e:{ln:1,col:1}}
  }
  function parseJson(body,side,field){
    try{return {ok:true,val:JSON.parse(body)}}
    catch(e){const pos=jsonErrPos(body);return {ok:false,msg:'请输入有效 JSON（'+side+'）：第 '+pos.ln+' 行第 '+pos.col+' 列，JSON 语法不正确，请检查括号、引号和逗号',field}}
  }
  const pl=parseJson(left,'左侧','left');if(!pl.ok)return fail(pl.msg,pl.field);
  const pr=parseJson(right,'右侧','right');if(!pr.ok)return fail(pr.msg,pr.field);
  const a=pl.val,b=pr.val;
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const hasOwn=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
  const same=(x,y)=>{
    if(x===y)return true;
    if(x===null||y===null)return false;
    if(typeof x!==typeof y)return false;
    if(typeof x!=='object')return false;
    if(Array.isArray(x)!==Array.isArray(y))return false;
    if(Array.isArray(x))return x.length===y.length&&x.every((v,idx)=>same(v,y[idx]));
    const kx=Object.keys(x),ky=Object.keys(y);
    if(kx.length!==ky.length)return false;
    return kx.every(k=>hasOwn(y,k)&&same(x[k],y[k]));
  };
  const patch=(x,y)=>{
    if(!isObj(y))return y;
    if(!isObj(x))x={};
    const out=Object.create(null);
    for(const k of Object.keys(x))if(!hasOwn(y,k))out[k]=null;
    for(const k of Object.keys(y)){
      if(!hasOwn(x,k))out[k]=y[k];
      else if(isObj(x[k])&&isObj(y[k])){const p=patch(x[k],y[k]);if(Object.keys(p).length)out[k]=p;}
      else if(!same(x[k],y[k]))out[k]=y[k];
    }
    return out;
  };
  const patched=patch(a,b);
  const raw=JSON.stringify(patched,null,2);
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const IDENT=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  const keyText=k=>IDENT.test(k)?k:'['+JSON.stringify(k)+']';
  const childPath=(parent,k)=>{const part=keyText(k);return parent===''?part:(part.charAt(0)==='['?parent+part:parent+'.'+part)};
  const compact=v=>JSON.stringify(v);
  const rowsAll=[];
  const collect=(pv,x,path)=>{
    if(!isObj(pv))return;
    for(const k of Object.keys(pv)){
      const v=pv[k], np=childPath(path,k), has=isObj(x)&&hasOwn(x,k);
      if(v===null)rowsAll.push({path:np,action:'删除',value:'null'});
      else if(isObj(v)){
        if(!Object.keys(v).length)rowsAll.push({path:np,action:has?'替换':'新增',value:'{}'});
        else collect(v,has?x[k]:{},np);
      } else rowsAll.push({path:np,action:has?'替换':'新增',value:compact(v)});
    }
  };
  if(isObj(patched))collect(patched,isObj(a)?a:{},'');else rowsAll.push({path:'(root)',action:'替换',value:compact(patched)});
  let added=0,removed=0,replaced=0;
  for(const r of rowsAll){if(r.action==='新增')added++;else if(r.action==='删除')removed++;else replaced++;}
  const rows=[];let overflow=false;
  for(let i=0;i<rowsAll.length;i++){
    if(rows.length<50){const r=rowsAll[i];rows.push({rowId:'M'+String(rows.length+1).padStart(5,'0'),path:r.path,action:r.action,value:r.value})}
    else overflow=true;
  }
  if(overflow)rows.push({rowId:'M'+String(rows.length+1).padStart(5,'0'),path:'…',action:'overflow',value:'—'});
  const st={status:'ok',ops:rowsAll.length,added,removed,replaced,items:rows.length,outputLines:raw.split('\n').length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function jsonPatchApply(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'doc';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYPatchApply=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  if(!src.trim())return fail('请输入 JSON 文档与 Patch 数组');
  const parts=src.split(/^[ \t]*---[ \t]*\r?$/m);
  if(parts.length<2)return fail('格式：第一段 JSON、第二段 Patch 数组，用单独一行 --- 分隔');
  const left=parts[0], right=parts.slice(1).join('\n---\n');
  if(!left.trim()&&!right.trim())return fail('请输入 JSON 文档与 Patch 数组');
  if(!left.trim())return fail('请输入 JSON 文档（左侧）','doc');
  if(!right.trim())return fail('请输入 Patch 数组（右侧）','patch');
  function jsonErrPos(text){
    let i=0;const n=text.length;
    const mk=()=>{const before=text.slice(0,i);const ln=before.split('\n').length;const col=i-before.lastIndexOf('\n');return {ln,col}};
    const isDigit=c=>c>='0'&&c<='9';
    const ws=()=>{while(i<n&&/\s/.test(text[i]))i++};
    const str=()=>{i++;while(i<n){const ch=text[i];if(ch==='\\'){i+=2;continue}if(ch==='"'){i++;return}if(ch==='\n'||ch==='\r')throw mk();i++}throw mk()};
    const num=()=>{if(text[i]==='-')i++;if(i>=n)throw mk();if(text[i]==='0'){i++}else if(isDigit(text[i])){i++;while(i<n&&isDigit(text[i]))i++}else throw mk();if(text[i]==='.'){i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}if(text[i]==='e'||text[i]==='E'){i++;if(text[i]==='+'||text[i]==='-')i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}};
    const val=()=>{
      ws();if(i>=n)throw mk();const c=text[i];
      if(c==='{'){i++;ws();if(text[i]==='}'){i++;return}while(true){ws();if(text[i]!=='"')throw mk();str();ws();if(text[i]!==':')throw mk();i++;val();ws();if(text[i]===','){i++;ws();if(text[i]==='}')throw mk();continue}if(text[i]==='}'){i++;return}throw mk()}}
      if(c==='['){i++;ws();if(text[i]===']'){i++;return}while(true){val();ws();if(text[i]===','){i++;ws();if(text[i]===']')throw mk();continue}if(text[i]===']'){i++;return}throw mk()}}
      if(c==='"'){str();return}
      if(c==='-'||isDigit(c)){num();return}
      if(text.startsWith('true',i)){i+=4;return}
      if(text.startsWith('false',i)){i+=5;return}
      if(text.startsWith('null',i)){i+=4;return}
      throw mk();
    };
    try{val();ws();if(i<n)throw mk();return {ln:1,col:1}}catch(e){return e&&e.ln?e:{ln:1,col:1}}
  }
  function parseJson(body,label,field){
    try{return {ok:true,val:JSON.parse(body)}}
    catch(e){const pos=jsonErrPos(body);return {ok:false,msg:'请输入有效 JSON（'+label+'）：第 '+pos.ln+' 行第 '+pos.col+' 列，JSON 语法不正确，请检查括号、引号和逗号',field}}
  }
  const rl=parseJson(left,'文档','doc'); if(!rl.ok)return fail(rl.msg,'doc');
  const rr=parseJson(right,'Patch','patch'); if(!rr.ok)return fail(rr.msg,'patch');
  let doc=rl.val;
  const patch=rr.val;
  if(!Array.isArray(patch))return fail('格式：Patch 需为数组（[{op,path,value}]）','patch');
  const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const hasOwn=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
  const decode=p=>{
    if(p==='')return [];
    if(!p.startsWith('/'))throw new Error('path 需以 / 开头');
    return p.slice(1).split('/').map(x=>x.replace(/~1/g,'/').replace(/~0/g,'~'));
  };
  const parentOf=segs=>{
    if(!segs.length)return null;
    const last=segs[segs.length-1];
    let cur=doc;
    for(let i=0;i<segs.length-1;i++){
      const seg=segs[i];
      if(cur===null||cur===undefined)throw new Error('路径不存在');
      if(Array.isArray(cur)){
        if(/^(0|[1-9]\d*)$/.test(seg)&&+seg<cur.length)cur=cur[+seg]; else cur=undefined;
      }else if(cur&&typeof cur==='object'){
        cur=hasOwn(cur,seg)?cur[seg]:undefined;
      }else cur=undefined;
    }
    if(cur===null||cur===undefined||typeof cur!=='object')throw new Error('父路径不是对象');
    return [cur,last];
  };
  const setOwn=(obj,k,val)=>{Object.defineProperty(obj,k,{value:val,writable:true,enumerable:true,configurable:true})};
  const compact=v=>{const txt=JSON.stringify(v);return txt===undefined?'undefined':txt};
  const rowsAll=[];
  let replaceCount=0,addCount=0,removeCount=0;
  try{
    for(let idx=0;idx<patch.length;idx++){
      const op=patch[idx],no=idx+1;
      if(!op||typeof op!=='object'||Array.isArray(op))throw new Error('第 '+no+' 个操作需为对象');
      if(op.op!=='replace'&&op.op!=='add'&&op.op!=='remove')throw new Error('第 '+no+' 个操作不支持 op「'+String(op.op)+'」');
      if(typeof op.path!=='string')throw new Error('第 '+no+' 个操作缺少 path');
      const segs=decode(op.path);
      let result='';
      if(op.op==='replace'){
        if(!segs.length)doc=clone(op.value);
        else{
          const [par,k]=parentOf(segs);
          if(Array.isArray(par)){
            if(!/^\d+$/.test(k)||+k>=par.length)throw new Error('第 '+no+' 个操作 replace 路径不存在');
            par[+k]=clone(op.value);
          }else{
            if(!hasOwn(par,k))throw new Error('第 '+no+' 个操作 replace 路径不存在');
            setOwn(par,k,clone(op.value));
          }
        }
        replaceCount++;
        result='替换为 '+compact(op.value);
      }else if(op.op==='add'){
        if(!segs.length)doc=clone(op.value);
        else{
          const [par,k]=parentOf(segs);
          if(Array.isArray(par)){
            if(k==='-')par.push(clone(op.value));
            else if(/^\d+$/.test(k)&&+k<=par.length)par.splice(+k,0,clone(op.value));
            else throw new Error('第 '+no+' 个操作 add 下标越界');
          }else setOwn(par,k,clone(op.value));
        }
        addCount++;
        result='新增 '+compact(op.value);
      }else{
        if(!segs.length)throw new Error('第 '+no+' 个操作不能删除根');
        const [par,k]=parentOf(segs);
        if(Array.isArray(par)){
          if(!/^\d+$/.test(k)||+k>=par.length)throw new Error('第 '+no+' 个操作 remove 路径不存在');
          par.splice(+k,1);
        }else{
          if(!hasOwn(par,k))throw new Error('第 '+no+' 个操作 remove 路径不存在');
          delete par[k];
        }
        removeCount++;
        result='删除';
      }
      rowsAll.push({op:op.op,path:op.path===''?'(root)':op.path,result});
    }
  }catch(e){return fail('失败：'+e.message,'patch');}
  const raw=JSON.stringify(doc,null,2);
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const rows=[];let overflow=false;
  for(let i=0;i<rowsAll.length;i++){
    if(rows.length<50){const r=rowsAll[i];rows.push({rowId:'O'+String(rows.length+1).padStart(5,'0'),op:r.op,path:r.path,result:r.result});}
    else overflow=true;
  }
  if(overflow)rows.push({rowId:'O'+String(rows.length+1).padStart(5,'0'),op:'overflow',path:'…',result:'—'});
  const st={status:'ok',ops:patch.length,replace:replaceCount,add:addCount,remove:removeCount,items:rows.length,outputLines:raw.split('\n').length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function jsonToTable(s){
  const INPUT_LIMIT=1000000,LINE_LIMIT=100000,LINES_LIMIT=25000,COL_LIMIT=2000,OUTPUT_LIMIT=800000;
  const NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000;
  const EMPTY='粘贴对象数组（如 [{"name":"小凝"}]）';
  const NON_ARRAY='需要一个非空 JSON 数组';
  const EMPTY_ARRAY='请输入至少一行对象';
  const BAD_ELEMENT='数组元素需为对象';
  const NO_COLUMNS='对象数组缺少可展示的列';
  const COLUMNS_MSG='列数过多：最多支持 2000 列';
  const SYNTAX='JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',lineLength:'单行过长：最多支持 100000 个字符',lines:'行数过多：最多支持 25000 行',output:'输出过大：最多支持 800000 个输出字符',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function throwFail(msg){throw {__failMsg:msg};}
  function trimA(t){return t.replace(/^[ \t\r]+|[ \t\r]+$/g,'');}
  function quote(str){
    const short={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};
    let out='"';
    for(let z=0;z<str.length;z++){
      const ch=str[z],code=str.charCodeAt(z);
      if(Object.prototype.hasOwnProperty.call(short,ch)){out+=short[ch];continue;}
      if(code<0x20){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      if(code>=0xD800&&code<=0xDBFF){
        const next=z+1<str.length?str.charCodeAt(z+1):0;
        if(next>=0xDC00&&next<=0xDFFF){out+=ch+str[z+1];z++;continue;}
        out+='\\u'+code.toString(16).padStart(4,'0');continue;
      }
      if(code>=0xDC00&&code<=0xDFFF){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      out+=ch;
    }
    return out+'"';
  }
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)throwFail(MSG.depth);}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>throwFail(SYNTAX);
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++;};
    function parseString(){
      i++;let out='';
      while(i<n){
        const ch=t[i],code=t.charCodeAt(i);
        if(ch==='"'){i++;return out;}
        if(code<0x20)syntax();
        if(ch!=='\\'){out+=ch;i++;continue;}
        i++;
        if(i>=n)syntax();
        const e=t[i];i++;
        if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
        if(e!=='u')syntax();
        if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(t.slice(i,i+4)))syntax();
        out+=String.fromCharCode(parseInt(t.slice(i,i+4),16));
        i+=4;
      }
      syntax();
    }
    function parseValue(){
      ws();if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){i++;const pairs=[];ws();if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){ws();if(i>=n||t[i]!=='"')syntax();const key=parseString();ws();if(t[i]!==':')syntax();i++;const val=parseValue();pairs.push([key,val]);ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}if(t[i]!==',')syntax();i++;ws();if(t[i]==='}')syntax();}}
      if(ch==='['){i++;const items=[];ws();if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){items.push(parseValue());ws();if(t[i]===']'){i++;return {kind:'array',items:items};}if(t[i]!==',')syntax();i++;ws();if(t[i]===']')syntax();}}
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw:raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT)throwFail(MSG.nodes);
    if(depth>DEPTH_LIMIT)throwFail(MSG.depth);
    if(v.kind==='object'){
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0]))throwFail(DUP);
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT)throwFail(MSG.arrayElements);
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  function esc(x){return String(x).replace(/\|/g,'\\|').replace(/\r\n|\r|\n/g,'<br>');}
  function compact(node){
    if(node.kind==='object')return '{'+node.pairs.map(p=>quote(p[0])+':'+compact(p[1])).join(',')+'}';
    if(node.kind==='array')return '['+node.items.map(compact).join(',')+']';
    if(node.kind==='string')return quote(node.value);
    if(node.kind==='number')return node.raw;
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='null')return 'null';
    return quote(String(node.value));
  }
  function cellText(node){
    if(!node)return '';
    if(node.kind==='null')return '';
    if(node.kind==='string')return esc(node.value);
    if(node.kind==='number')return esc(node.raw);
    if(node.kind==='boolean')return node.value?'true':'false';
    return esc(compact(node));
  }
  function typeOf(node){
    if(!node)return null;
    if(node.kind==='string')return 'string';
    if(node.kind==='number')return 'number';
    if(node.kind==='boolean')return 'boolean';
    if(node.kind==='object')return 'object';
    if(node.kind==='array')return 'array';
    return null;
  }
  function countTypes(node,counts){
    if(node.kind==='object'){counts.objects++;for(const p of node.pairs)countTypes(p[1],counts);}
    else if(node.kind==='array'){counts.arrays++;for(const x of node.items)countTypes(x,counts);}
    else if(node.kind==='number')counts.numbers++;
    else if(node.kind==='boolean')counts.booleans++;
    else if(node.kind==='string')counts.strings++;
  }
  try{
    const source=s==null?'':String(s),inputChars=source.length;
    if(inputChars>INPUT_LIMIT)return fail(MSG.input);
    const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
    if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY);
    const rawLines=text.split('\n');
    if(rawLines.length>LINES_LIMIT)return fail(MSG.lines);
    for(let li=0;li<rawLines.length;li++){
      let ln=rawLines[li];if(ln.charCodeAt(ln.length-1)===13)ln=ln.slice(0,-1);
      if(ln.length>LINE_LIMIT)return fail(MSG.lineLength);
    }
    let align='left',body=text;
    const nl=text.indexOf('\n');
    if(nl>=1){
      const first=trimA(text.slice(0,nl)).toLowerCase();
      if(first==='left'||first==='center'){align=first;body=text.slice(nl+1);}
    }else if(trimA(text).toLowerCase()==='left'||trimA(text).toLowerCase()==='center'){
      return fail(EMPTY);
    }
    if(/^[ \t\r\n]*$/.test(body))return fail(EMPTY);
    lexicalDepth(body);
    const root=makeParser(body);
    const counter={nodes:0,arrayElements:0};
    scan(root,1,counter);
    if(root.kind!=='array')return fail(NON_ARRAY);
    if(root.items.length===0)return fail(EMPTY_ARRAY);
    for(const item of root.items)if(item.kind!=='object')return fail(BAD_ELEMENT);
    const cols=[],colset=new Set();
    for(const row of root.items)for(const p of row.pairs)if(!colset.has(p[0])){colset.add(p[0]);cols.push(p[0]);}
    if(!cols.length)return fail(NO_COLUMNS);
    if(cols.length>COL_LIMIT)return fail(COLUMNS_MSG);
    const counts={numbers:0,booleans:0,strings:0,objects:0,arrays:0};
    const colTypes=new Map(),colSamples=new Map(),grid=[];
    for(const row of root.items){
      const m=new Map();
      for(const p of row.pairs)m.set(p[0],p[1]);
      const cells=[];
      for(const c of cols){
        const node=m.get(c);
        const txt=cellText(node);
        cells.push(txt);
        const t=typeOf(node);
        if(t){
          if(!colTypes.has(c))colTypes.set(c,[]);
          const arr=colTypes.get(c);
          if(!arr.includes(t))arr.push(t);
          if(t!=='null'&&!colSamples.has(c)&&txt!=='')colSamples.set(c,txt);
        }
        if(node)countTypes(node,counts);
      }
      grid.push(cells);
    }
    const sep=align==='center'?':---:':'---';
    const lines=['| '+cols.map(esc).join(' | ')+' |','| '+cols.map(()=>sep).join(' | ')+' |'];
    for(const cells of grid)lines.push('| '+cells.join(' | ')+' |');
    const raw=lines.join('\n')+'\n\n共 '+grid.length+' 行';
    if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
    const order=['string','number','boolean','object','array'];
    const rows=[];
    for(let idx=0;idx<cols.length;idx++){
      const c=cols[idx],ts=order.filter(t=>(colTypes.get(c)||[]).includes(t));
      rows.push({rowId:'C'+String(idx+1).padStart(5,'0'),key:c,type:ts.length?ts.join(','):'empty',value:colSamples.get(c)||'',line:idx+1});
    }
    const stats={status:'ok',align:align,lines:raw.split('\n').length,items:grid.length,columns:cols.length,numbers:counts.numbers,booleans:counts.booleans,strings:counts.strings,objects:counts.objects,arrays:counts.arrays,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,lineLength:LINE_LIMIT,lines:LINES_LIMIT,columns:COL_LIMIT,output:OUTPUT_LIMIT,depth:DEPTH_LIMIT,nodes:NODE_LIMIT,arrayElements:ARRAY_LIMIT}};
    const result=new String(raw);result.__xnJ2t={stats:stats,rows:rows};return result;
  }catch(e){
    if(e&&e.__failMsg)return fail(e.__failMsg);
    return fail(SYNTAX);
  }
}

function jsonPtrSet(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'path';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYPtrSet=meta;return out};
  const src=String(s==null?'':s);
  const inputChars=src.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符','path');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行','path');
  if(!src.trim())return fail('请输入操作、路径与 JSON','path');
  const i=src.indexOf('\n');
  if(i<0)return fail('格式：第 1 行写 set,/路径,值 或 remove,/路径，其后粘贴 JSON','path');
  const cfg=src.slice(0,i).split(',').map(x=>x.trim());
  const op=(cfg[0]||'').toLowerCase(), ptr=(cfg[1]||'').trim(), val=cfg.slice(2).join(',');
  if(op!=='set'&&op!=='remove')return fail('格式：第 1 行写 set,/路径,值 或 remove,/路径','op');
  if(!ptr)return fail('请输入路径（以 / 开头；/ 表示根文档）','path');
  if(ptr.charAt(0)!=='/')return fail('格式：路径需以 / 开头（如 /user/age）','path');
  if(/~(?![01])/.test(ptr))return fail('格式：路径「'+ptr+'」含非法转义（仅支持 ~0 / ~1）','path');
  const body=src.slice(i+1);
  if(!body.trim())return fail('请输入 JSON 文本','json');
  function jsonErrPos(text){
    let i=0;const n=text.length;
    const mk=()=>{const before=text.slice(0,i);const ln=before.split('\n').length;const col=i-before.lastIndexOf('\n');return {ln,col}};
    const isDigit=c=>c>='0'&&c<='9';
    const ws=()=>{while(i<n&&/\s/.test(text[i]))i++};
    const str=()=>{i++;while(i<n){const ch=text[i];if(ch==='\\'){i+=2;continue}if(ch==='"'){i++;return}if(ch==='\n'||ch==='\r')throw mk();i++}throw mk()};
    const num=()=>{if(text[i]==='-')i++;if(i>=n)throw mk();if(text[i]==='0'){i++}else if(isDigit(text[i])){i++;while(i<n&&isDigit(text[i]))i++}else throw mk();if(text[i]==='.'){i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}if(text[i]==='e'||text[i]==='E'){i++;if(text[i]==='+'||text[i]==='-')i++;if(!(i<n&&isDigit(text[i])))throw mk();while(i<n&&isDigit(text[i]))i++}};
    const val=()=>{
      ws();if(i>=n)throw mk();const c=text[i];
      if(c==='{'){i++;ws();if(text[i]==='}'){i++;return}while(true){ws();if(text[i]!=='"')throw mk();str();ws();if(text[i]!==':')throw mk();i++;val();ws();if(text[i]===','){i++;ws();if(text[i]==='}')throw mk();continue}if(text[i]==='}'){i++;return}throw mk()}}
      if(c==='['){i++;ws();if(text[i]===']'){i++;return}while(true){val();ws();if(text[i]===','){i++;ws();if(text[i]===']')throw mk();continue}if(text[i]===']'){i++;return}throw mk()}}
      if(c==='"'){str();return}
      if(c==='-'||isDigit(c)){num();return}
      if(text.startsWith('true',i)){i+=4;return}
      if(text.startsWith('false',i)){i+=5;return}
      if(text.startsWith('null',i)){i+=4;return}
      throw mk();
    };
    try{val();ws();if(i<n)throw mk();return {ln:1,col:1}}catch(e){return e&&e.ln?e:{ln:1,col:1}}
  }
  let doc;
  try{doc=JSON.parse(body)}catch(e){const pos=jsonErrPos(body);return fail('请输入有效 JSON：第 '+pos.ln+' 行第 '+pos.col+' 列，JSON 语法不正确，请检查括号、引号和逗号','json');}
  const hasOwn=(obj,k)=>!!obj&&Object.prototype.hasOwnProperty.call(obj,k);
  const setOwn=(obj,k,v)=>{Object.defineProperty(obj,k,{value:v,writable:true,enumerable:true,configurable:true})};
  const compact=v=>{const txt=JSON.stringify(v);return txt===undefined?'undefined':txt};
  const parseVal=()=>{try{return JSON.parse(val)}catch(e){return val}};
  const finish=(outDoc,opLabel,valCompact)=>{
    const raw=JSON.stringify(outDoc,null,2);
    if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符','path');
    const rows=[{rowId:'O00001',op:opLabel,path:ptr,value:valCompact}];
    const st={status:'ok',op:op,path:ptr,items:1,outputLines:raw.split('\n').length,inputChars,outputChars:raw.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
    return ok(raw,{stats:st,rows});
  };
  if(ptr==='/'){
    if(op==='remove')return fail('失败：根文档不可删除；如需清空请把 JSON 改成 {}','path');
    if(!val.trim())return fail('请输入要设置的值（可直接写文本，或 JSON 字面量）','value');
    const nv=parseVal();
    return finish(nv,'设置',compact(nv));
  }
  const segs=ptr.slice(1).split('/').map(x=>x.replace(/~1/g,'/').replace(/~0/g,'~'));
  if(segs.some(x=>x===''))return fail('格式：路径「'+ptr+'」含空段（如 /a//b）','path');
  const last=segs.pop();
  let cur=doc;
  for(let k=0;k<segs.length;k++){
    const seg=segs[k];
    if(cur===null||cur===undefined)return fail('失败：路径不存在：'+ptr+'（「'+seg+'」之前为空）','path');
    if(Array.isArray(cur)){
      if(!/^\d+$/.test(seg))return fail('失败：路径「'+ptr+'」第 '+(k+1)+' 段需为数组下标','path');
      if(+seg>=cur.length)return fail('失败：数组下标越界：'+ptr+'（长度 '+cur.length+'）','path');
      cur=cur[+seg];
    }else if(cur&&typeof cur==='object'){
      if(!hasOwn(cur,seg))return fail('失败：父路径不存在：'+ptr+'（缺少「'+seg+'」）','path');
      cur=cur[seg];
    }else{
      return fail('失败：路径「'+ptr+'」在「'+seg+'」处无法继续（父级不是对象或数组）','path');
    }
  }
  if(Array.isArray(cur)){
    if(op==='remove'){
      if(last==='-')return fail('格式：删除数组元素请用下标，不支持 -','path');
      if(!/^\d+$/.test(last))return fail('格式：数组下标需为非负整数','path');
      if(+last>=cur.length)return fail('失败：数组下标越界：'+ptr+'（长度 '+cur.length+'）','path');
      const old=cur.splice(+last,1)[0];
      return finish(doc,'删除',compact(old));
    }
    if(!val.trim())return fail('请输入要设置的值（可直接写文本，或 JSON 字面量）','value');
    const nv=parseVal();
    if(last==='-'){cur.push(nv);return finish(doc,'设置',compact(nv));}
    if(!/^\d+$/.test(last))return fail('格式：数组下标需为非负整数，或用 - 追加','path');
    if(+last>cur.length)return fail('失败：数组下标越界：'+ptr+'（长度 '+cur.length+'，可用 - 追加）','path');
    if(+last===cur.length)cur.push(nv);else cur[+last]=nv;
    return finish(doc,'设置',compact(nv));
  }
  if(typeof cur!=='object'||cur===null)return fail('失败：路径「'+ptr+'」的父级不是对象或数组','path');
  if(op==='remove'){
    if(!hasOwn(cur,last))return fail('失败：要删除的键不存在：'+ptr,'path');
    const old=cur[last];delete cur[last];
    return finish(doc,'删除',compact(old));
  }
  if(!val.trim())return fail('请输入要设置的值（可直接写文本，或 JSON 字面量）','value');
  const nv=parseVal();
  setOwn(cur,last,nv);
  return finish(doc,'设置',compact(nv));
}
const GEN={ y2j:yaml2json,j2y:json2yaml,fmt:yamlFmt,flat:jsonFlat,unflat:jsonUnflat,ycheck:yamlCheck,ptr:jsonPtr,keysort:jsonKeysort,toenv:jxEnv,fromenv:envJx,docs:yamlDocs,schema:jsonSchemaCheck,props:propsJx,stats:jsonStats,merge:jsonMerge,diff:jsonDiff,query:jsonQuery,toini:json2ini,fromini:ini2json,tomd:json2md,toml:tomlConv,frontmatter:frontMatter,json5:json5Conv,ydocs2json:yamlDocsJson,schema2ts:schemaToTs,schema2md:schemaToMd,multipath:jsonMultiPath,keycase:jsonKeyCase,sizemap:jsonSizeMap,mergepatch:jsonMergePatch,patchapply:jsonPatchApply,json2table:jsonToTable,ptrset:jsonPtrSet };

window.TOOLSET_GEN=GEN;
