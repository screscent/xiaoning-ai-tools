
const TOOLS=[{"key": "fmt", "name": "格式化", "desc": "可选 2/4 空格缩进与键排序，美化 JSON", "impl": "jsonFmt"}, {"key": "min", "name": "压缩", "desc": "去掉空白，输出紧凑 JSON", "impl": "jsonMin"}, {"key": "lint", "name": "校验", "desc": "检查是否为有效 JSON", "impl": "jsonLint"}, {"key": "esc", "name": "转义", "desc": "把文本转成 JSON 字符串字面量", "impl": "jsonEsc"}, {"key": "keys", "name": "键路径", "desc": "列出所有键的路径（a.b.0.c）", "impl": "jsonKeys"}, {"key": "path", "name": "JSONPath 简化查询", "desc": "按表达式提取字段，支持点号、数组序号与通配，如 $.users[0].name", "impl": "jxPath"}, {"key": "diff", "name": "JSON 差异比较", "desc": "并排粘贴两份 JSON，逐路径列出新增、删除、修改", "impl": "jxDiff"}, {"key": "merge", "name": "JSON 深度合并", "desc": "并排粘贴两份 JSON，递归合并（右侧覆盖左侧）", "impl": "jxMerge"}, {"key": "tocsv", "name": "JSON 转 CSV", "desc": "对象数组 → CSV，嵌套点号键，表头并集", "impl": "jxToCsv"}, {"key": "fromcsv", "name": "CSV 转 JSON", "desc": "粘贴 CSV 文本，表头自动作为字段名，数字与布尔自动识别", "impl": "csvToJx"}, {"key": "tree", "name": "JSON 结构树", "desc": "树状展示键、类型与数组长度", "impl": "jxTree"}, {"key": "flat", "name": "键路径扁平化", "desc": "嵌套对象 → 点号键单层对象（数组用 [i]）", "impl": "jxFlatten"}, {"key": "unflat", "name": "扁平对象还原", "desc": "点号键 → 嵌套对象", "impl": "jxUnflatten"}, {"key": "schema", "name": "生成 JSON Schema", "desc": "由样例推断 draft 2020-12 Schema", "impl": "jxSchema"}, {"key": "sort", "name": "数组排序", "desc": "选择排序键与升降序，对 JSON 数组排序", "impl": "jxSort"}, {"key": "clean", "name": "清理空值", "desc": "移除 null / 空串 / 空数组 / 空对象并统计", "impl": "jxClean"}, {"key": "keystats", "name": "键覆盖统计", "desc": "对象数组中每个键的出现/缺失次数与类型", "impl": "jxKeysStats"}, {"key": "types", "name": "节点类型分布", "desc": "递归统计 object/array/string/number/boolean/null 占比", "impl": "jxTypeStats"}, {"key": "pathvals", "name": "路径取值清单", "desc": "列出所有叶子节点的点号路径与值", "impl": "jxPathValues"}, {"key": "renamekey", "name": "键名批量改名", "desc": "用映射表批量把旧键名改成新键名，递归生效", "impl": "jxRenameKeys"}, {"key": "sortkeys", "name": "键名排序", "desc": "递归按键名排序，输出稳定的规范 JSON", "impl": "jxSortKeys"}, {"key": "uniq", "name": "数组去重", "desc": "JSON 数组按值去重（对象按结构比较），报告删除数", "impl": "jxUniq"}, {"key": "jsonl", "name": "JSONL 互转", "desc": "JSON 数组 ↔ JSON Lines 自动识别方向", "impl": "jxJsonl"}, {"key": "jsonptr", "name": "JSON Pointer 取值", "desc": "pointer + JSON → 按 RFC 6901 取值", "impl": "jxPointer"}, {"key": "pickkeys", "name": "保留指定键", "desc": "键列表 + JSON → 递归只留这些键", "impl": "jxPickKeys"}, {"key": "dropkeys", "name": "删除指定键", "desc": "键列表 + JSON → 递归删除并计数", "impl": "jxDropKeys"}, {"key": "jsonbase64", "name": "JSON 与 Base64", "desc": "encode/decode + JSON → 互转", "impl": "jxBase64"}, {"key": "groupby", "name": "数组按字段分组", "desc": "分组键 + 数组 → 分组对象", "impl": "jxGroupBy"}, {"key": "aggregate", "name": "数组字段汇总", "desc": "分组键,数值键,sum/avg/min/max/count", "impl": "jxAggregate"}, {"key": "jsonpatch", "name": "生成 JSON Patch", "desc": "两份 JSON + --- → RFC 6902 操作", "impl": "jxPatch"}, {"key": "jsonc", "name": "JSONC 去注释", "desc": "带注释 JSON → 标准 JSON", "impl": "jxJsonc"}, {"key": "json2ts", "name": "样例转 TS 接口", "desc": "JSON → TypeScript interface", "impl": "jxToTs"}, {"key": "jsonnum", "name": "大整数安全检测", "desc": "JSON → 超出 ±2^53-1 的数值", "impl": "jxNumSafe"}];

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
function jsonFmt(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=800000;
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',emptyInput:'请粘贴 JSON 文本，再点击「格式化」',syntax:'解析失败：JSON 语法不正确，请检查括号、引号和逗号',duplicate:'JSON 成员重复：同一对象不能出现重复成员',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个',output:'输出过大：最多支持 800000 个输出字符'};
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function isIdent(k){if(!k.length)return false;const c0=k.charCodeAt(0);if(!((c0>=65&&c0<=90)||(c0>=97&&c0<=122)||c0===95||c0===36))return false;for(let z=1;z<k.length;z++){const c=k.charCodeAt(z);if(!((c>=65&&c<=90)||(c>=97&&c<=122)||(c>=48&&c<=57)||c===95||c===36))return false;}return true;}
  const source=s==null?'':String(s),inputChars=source.length;
  if(inputChars>INPUT_LIMIT)return fail(MSG.input);
  const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
  if(/^[ \t\r\n]*$/.test(text))return fail(MSG.emptyInput);
  let indent=2,doSort=false,body=text;
  const nl=text.indexOf('\n');
  if(nl>0){
    const cand=text.slice(0,nl).trim();
    const m=cand.match(/^([248]),(keep|sort)$/i);
    if(m){indent=Number(m[1]);doSort=m[2].toLowerCase()==='sort';body=text.slice(nl+1);}
  }
  if(/^[ \t\r\n]*$/.test(body))return fail(MSG.emptyInput);
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e;};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items:items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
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
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  let root;
  try{lexicalDepth(body);root=makeParser(body);}
  catch(e){if(e&&e.__code==='depth')return fail(MSG.depth);return fail(MSG.syntax);}
  const counter={nodes:0,objects:0,arrayElements:0};
  try{scan(root,1,counter);}
  catch(e){
    if(e&&e.__code==='duplicate')return fail(MSG.duplicate);
    if(e&&e.__code==='depth')return fail(MSG.depth);
    if(e&&e.__code==='nodes')return fail(MSG.nodes);
    if(e&&e.__code==='arrayElements')return fail(MSG.arrayElements);
    return fail(MSG.syntax);
  }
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
  function cmpKey(a,b){return a<b?-1:(a>b?1:0);}
  function sortedPairList(pairs){
    if(!doSort)return pairs;
    return pairs.slice().sort((a,b)=>cmpKey(a[0],b[0]));
  }
  function pretty(v,level){
    if(v.kind==='object'){
      if(!v.pairs.length)return '{}';
      const pairs=sortedPairList(v.pairs),pad=' '.repeat(indent*(level+1));
      return '{\n'+pairs.map(p=>pad+quote(p[0])+': '+pretty(p[1],level+1)).join(',\n')+'\n'+' '.repeat(indent*level)+'}';
    }
    if(v.kind==='array'){
      if(!v.items.length)return '[]';
      const pad=' '.repeat(indent*(level+1));
      return '[\n'+v.items.map(x=>pad+pretty(x,level+1)).join(',\n')+'\n'+' '.repeat(indent*level)+']';
    }
    if(v.kind==='number')return v.raw;
    if(v.kind==='string')return quote(v.value);
    if(v.kind==='boolean')return v.value?'true':'false';
    return 'null';
  }
  function keyPath(base,k){return base+(isIdent(k)?'.'+k:'['+quote(k)+']');}
  const rows=[];let movedCount=0,arrays=0;
  function walk(v,path){
    if(v.kind==='object'){
      const keys=v.pairs.map(p=>p[0]);
      const ordered=doSort?keys.slice().sort(cmpKey):keys;
      const pos=new Map();
      ordered.forEach((k,i)=>pos.set(k,i+1));
      for(let i=0;i<v.pairs.length;i++){
        const pair=v.pairs[i],p=keyPath(path,pair[0]),to=pos.get(pair[0]);
        const moved=(i+1)!==to;
        if(moved)movedCount++;
        rows.push({rowId:'K'+String(rows.length+1).padStart(5,'0'),path:p,from:i+1,to:to,moved:moved});
        walk(pair[1],p);
      }
    }else if(v.kind==='array'){
      arrays++;
      for(let idx=0;idx<v.items.length;idx++)walk(v.items[idx],path+'['+idx+']');
    }
  }
  walk(root,'$');
  const raw=pretty(root,0);
  if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
  const stats={status:'ok',indent:indent,sort:doSort?'sort':'keep',keys:rows.length,moved:movedCount,lines:raw.split('\n').length,objects:counter.objects,arrays:arrays,nodes:counter.nodes,arrayElements:counter.arrayElements,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
  const result=new String(raw);result.__xnFmt={stats:stats,rows:rows};return result;
}
function jsonMin(s){
  const fail=(message)=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  const text=String(s??'');
  if(text.length>2000000)return fail('JSON 过大：最多 2000000 个字符');
  if(text.charCodeAt(0)===0xFEFF)return fail('JSON 不支持开头 BOM：请删除 BOM 后重试');
  if(!/[\x20\x09\x0A\x0D]/.test(text)&&text.length===0)return fail('请输入 JSON，例如 {"a":1}');
  if(!text.trim())return fail('请输入 JSON，例如 {"a":1}');
  let depth=0,maxDepth=0,inString=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(inString){
      if(c==='\\')i++;
      else if(c==='"')inString=false;
      continue;
    }
    if(c==='"'){inString=true;continue}
    if(c==='{'||c==='['){depth++;if(depth>maxDepth)maxDepth=depth;if(maxDepth>10000)return fail('JSON 嵌套过深：最多支持 10000 层，请减少层级');}
    else if(c==='}'||c===']')depth--;
  }
  const examples={comma:'{"a":1}',escape:'{"x":"a\\\\nb"}',unicode:'{"x":"\\u4e2d"}',unclosed:'{"a":[1,2]}',trailing:'{"a":1}'};
  const classify=(message)=>{
    if(/Bad Unicode escape/i.test(message))return ['Unicode 转义无效',examples.unicode];
    if(/Bad escaped character/i.test(message))return ['字符串转义无效',examples.escape];
    if(/Unexpected end|Unterminated|end of JSON input|Expected ',' or ']' after array element/i.test(message))return ['意外结束/内容不完整',examples.unclosed];
    if(/after JSON/i.test(message))return ['JSON 后存在多余内容',examples.trailing];
    if(/not valid JSON/i.test(message)&&/NaN|Infinity/.test(message))return ['包含不允许的 token',examples.trailing];
    if(/Expected property name or/i.test(message)){
      const at=Number((message.match(/at position (\d+)/)||[])[1]);
      return [text[at]==="'"?'标点或分隔符不正确':'多余逗号或缺少属性名',examples.comma];
    }
    if(/double-quoted property name|Expected property/i.test(message))return ['多余逗号或缺少属性名',examples.comma];
    if(/Unexpected token '}'/i.test(message))return ['多余逗号或缺少属性名',examples.comma];
    if(/Expected ','|Expected double-quoted|Unexpected token/i.test(message))return ['标点或分隔符不正确',examples.comma];
    return ['JSON 语法错误',examples.comma];
  };
  let parsed;
  try{parsed=JSON.parse(text)}catch(e){
    const msg=String(e&&e.message||'');
    const m=msg.match(/at position (\d+) \(line (\d+) column (\d+)\)\s*$/);
    let where='位置未知';
    if(m){
      const pos=Number(m[1]),reportedLine=Number(m[2]),reportedCol=Number(m[3]);
      if(Number.isSafeInteger(pos)&&pos>=0&&pos<=text.length){
        const before=text.slice(0,pos);let line=1,last=-1;
        for(let i=0;i<before.length;i++){
          const c=before[i];
          if(c==='\r'){line++;last=i;if(before[i+1]==='\n')i++;}
          else if(c==='\n'){line++;last=i;}
        }
        const col=pos-last;
        if(line===reportedLine&&col===reportedCol)where=`第 ${line} 行第 ${col} 列（偏移 ${pos+1}）`;
      }
    }
    const [reason,example]=classify(msg);
    return fail(`JSON 格式错误：${where}；${reason}；修复示例：${example}`);
  }
  let out='',quote=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quote){
      out+=c;
      if(c==='\\'){if(i+1<text.length){out+=text[i+1];i++;}}
      else if(c==='"')quote=false;
      continue;
    }
    if(c==='"'){quote=true;out+=c;continue}
    if(c===' '||c==='\t'||c==='\n'||c==='\r')continue;
    out+=c;
  }
  try{JSON.parse(out)}catch(e){return fail('压缩失败：输出校验未通过')}
  if(out.length>2000000)return fail('JSON 输出过大：最多 2000000 个字符');
  return out;
}
function jsonLint(s){
  const fail=(message)=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  const text=String(s??'');
  if(text.length>2000000)return fail('JSON 过大：最多 2000000 个字符');
  if(text.charCodeAt(0)===0xFEFF)return fail('JSON 不支持开头 BOM：请删除 BOM 后重试');
  if(/^[\x20\x09\x0A\x0D]*$/.test(text))return fail('请输入 JSON，例如 {"a":1}');
  let depth=0,inString=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(inString){if(c==='\\')i++;else if(c==='"')inString=false;continue}
    if(c==='"'){inString=true;continue}
    if(c==='{'||c==='['){depth++;if(depth>10000)return fail('JSON 嵌套过深：最多支持 10000 层，请减少层级');}
    else if(c==='}'||c===']')depth--;
  }
  const examples={comma:'{"a":1}',escape:'{"x":"a\\\\nb"}',unicode:'{"x":"\\u4e2d"}',unclosed:'{"a":[1,2]}',trailing:'{"a":1}'};
  const classify=(message)=>{
    if(/Bad Unicode escape/i.test(message))return ['Unicode 转义无效',examples.unicode];
    if(/Bad escaped character/i.test(message))return ['字符串转义无效',examples.escape];
    if(/Unexpected end|Unterminated|end of JSON input|Expected ',' or ']' after array element/i.test(message))return ['意外结束/内容不完整',examples.unclosed];
    if(/after JSON/i.test(message))return ['JSON 后存在多余内容',examples.trailing];
    if(/not valid JSON/i.test(message)&&/NaN|Infinity/.test(message))return ['包含不允许的 token',examples.trailing];
    if(/Expected property name or/i.test(message)){const at=Number((message.match(/at position (\d+)/)||[])[1]);return [text[at]==="'"?'标点或分隔符不正确':'多余逗号或缺少属性名',examples.comma]}
    if(/double-quoted property name|Expected property|Unexpected token '}'/i.test(message))return ['多余逗号或缺少属性名',examples.comma];
    if(/Expected ','|Expected double-quoted|Unexpected token/i.test(message))return ['标点或分隔符不正确',examples.comma];
    return ['JSON 语法错误',examples.comma];
  };
  let value;
  try{value=JSON.parse(text)}catch(e){
    if(e instanceof RangeError)return fail('JSON 嵌套过深或资源不足：请减少层级后重试');
    const msg=String(e&&e.message||''),m=msg.match(/at position (\d+) \(line (\d+) column (\d+)\)\s*$/);let where='位置未知';
    if(m){const pos=Number(m[1]),lr=Number(m[2]),cr=Number(m[3]);if(Number.isSafeInteger(pos)&&pos>=0&&pos<=text.length){const before=text.slice(0,pos);let line=1,last=-1;for(let i=0;i<before.length;i++){const c=before[i];if(c==='\r'){line++;last=i;if(before[i+1]==='\n')i++;}else if(c==='\n'){line++;last=i;}}const col=pos-last;if(line===lr&&col===cr)where=`第 ${line} 行第 ${col} 列（偏移 ${pos+1}）`;}}
    const [reason,example]=classify(msg);return fail(`JSON 格式错误：${where}；${reason}；修复示例：${example}`);
  }
  const type=value===null?'null':Array.isArray(value)?'array':typeof value;
  let extra='规模 = —';
  if(type==='object'||type==='array'){
    let i=0;while(i<text.length&&/[\x20\x09\x0A\x0D]/.test(text[i]))i++;
    const open=text[i],close=open==='{'?'}':']';let j=i+1;while(j<text.length&&/[\x20\x09\x0A\x0D]/.test(text[j]))j++;
    if(text[j]===close){extra=type==='object'?'顶层成员 = 0（key 出现次数，重复计）':'顶层元素 = 0';}
    else{
      let dep=0,quote=false,commas=0;
      for(;i<text.length;i++){const c=text[i];if(quote){if(c==='\\')i++;else if(c==='"')quote=false;continue}if(c==='"')quote=true;else if(c==='{'||c==='[')dep++;else if(c==='}'||c===']')dep--;else if(c===','&&dep===1)commas++;}
      const n=commas+1;extra=type==='object'?`顶层成员 = ${n}（key 出现次数，重复计）`:`顶层元素 = ${n}`;
    }
  }else if(type==='string'){
    let points=0;for(const _ of value)points++;extra=`字符数 = ${points}（解码后 Unicode 码点，孤立代理计 1）`;
  }
  return ['校验结果 = 有效 JSON',`长度 = ${text.length} UTF-16 码元`,`顶层类型 = ${type}`,extra].join('\n');
}
function jsonEsc(s,options){
  if(typeof s!=="string")return JSON.stringify(s);
  const fail=(message,field)=>{const e=new String(message);e.__xnError=1;e.__xnField=field||"value";return e};
  const mode=options&&options.mode!=null?String(options.mode):"standard";
  if(mode!=="standard"&&mode!=="ascii")return fail("转义模式无效：请选择标准 JSON 或 ASCII 安全","mode");
  if(s.length>1000000)return fail("待转义文本过大：最多支持 1000000 个 UTF-16 码元");
  let estimated=2;
  for(let i=0;i<s.length;i++){
    const u=s.charCodeAt(i);
    if(u<=0x1f||u===0x22||u===0x5c||(mode==="ascii"&&u>=0x7f)||(u>=0xd800&&u<=0xdfff&&!(u>=0xd800&&u<=0xdbff&&s.charCodeAt(i+1)>=0xdc00&&s.charCodeAt(i+1)<=0xdfff)&&!(u>=0xdc00&&u<=0xdfff&&s.charCodeAt(i-1)>=0xd800&&s.charCodeAt(i-1)<=0xdbff)))estimated+=6;
    else estimated++;
  }
  if(estimated>6000000)return fail("转义结果过大：最多支持 6000000 个 UTF-16 码元，请缩短文本后重试");
  try{
    const out=JSON.stringify(s);
    if(mode==="standard")return out;
    return out.replace(/[^\x20-\x7e]/g,ch=>"\\u"+ch.charCodeAt(0).toString(16).padStart(4,"0"));
  }catch(e){
    return fail("转义失败：文本过大或资源不足，请缩短后重试");
  }
}
function jsonKeys(s,options){
  const fail=(message,field)=>{const e=new String(message);e.__xnError=1;e.__xnField=field||'value';return e};
  const text=String(s??'');
  const style=options&&options.style!=null?String(options.style):'dot';
  if(style!=='dot'&&style!=='bracket')return fail('路径风格无效：请选择点号路径或括号路径','style');
  if(text.length>2000000)return fail('JSON 过大：最多 2000000 个字符');
  if(text.charCodeAt(0)===0xFEFF)return fail('JSON 不支持开头 BOM：请删除 BOM 后重试');
  if(/^[\x20\x09\x0A\x0D]*$/.test(text))return fail('请输入 JSON，例如 {"a":{"b":1}}');
  let depth=0,inString=false;
  for(let i=0;i<text.length;i++){const c=text[i];if(inString){if(c==='\\')i++;else if(c==='"')inString=false;continue}if(c==='"'){inString=true;continue}if(c==='{'||c==='['){depth++;if(depth>10000)return fail('JSON 嵌套过深：最多支持 10000 层，请减少层级')}else if(c==='}'||c===']')depth--}
  const examples={comma:'{"a":1}',escape:'{"x":"a\\\\nb"}',unclosed:'{"a":[1,2]}',trailing:'{"a":1}'};
  const classify=(message)=>{
    if(/Bad escaped character/i.test(message))return ['字符串转义无效',examples.escape];
    if(/Unexpected end|Unterminated|end of JSON input|Expected ',' or ']' after array element/i.test(message))return ['意外结束/内容不完整',examples.unclosed];
    if(/after JSON/i.test(message))return ['JSON 后存在多余内容',examples.trailing];
    if(/double-quoted property name|Expected property|Unexpected token '}'/i.test(message))return ['多余逗号或缺少属性名',examples.comma];
    if(/Expected property name or|Expected ','|Unexpected token/i.test(message))return ['标点或分隔符不正确',examples.comma];
    return ['JSON 语法错误',examples.comma];
  };
  let root;
  try{root=JSON.parse(text)}catch(e){
    if(e instanceof RangeError)return fail('JSON 嵌套过深或资源不足：请减少层级后重试');
    const msg=String(e&&e.message||''),m=msg.match(/at position (\d+) \(line (\d+) column (\d+)\)\s*$/);let where='位置未知';
    if(m){const pos=Number(m[1]),lr=Number(m[2]),cr=Number(m[3]);if(Number.isSafeInteger(pos)&&pos>=0&&pos<=text.length){const before=text.slice(0,pos);let line=1,last=-1;for(let i=0;i<before.length;i++){const c=before[i];if(c==='\r'){line++;last=i;if(before[i+1]==='\n')i++}else if(c==='\n'){line++;last=i}}const col=pos-last;if(line===lr&&col===cr)where=`第 ${line} 行第 ${col} 列（偏移 ${pos+1}）`}}
    const [reason,example]=classify(msg);return fail(`JSON 格式错误：${where}；${reason}；修复示例：${example}`);
  }
  const isContainer=v=>v!==null&&typeof v==='object'&&Object.keys(v).length>0;
  const quoteKey=k=>JSON.stringify(k);
  const childPath=(prefix,key,rootLevel)=>{
    if(typeof key==='number')return style==='bracket'?`${prefix}[${key}]`:(rootLevel?String(key):`${prefix}.${key}`);
    const ascii=/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key);
    if(style==='dot'&&ascii)return rootLevel?key:`${prefix}.${key}`;
    return `${prefix}[${quoteKey(key)}]`;
  };
  const lines=[];let pathChars=0,nodeCount=0,containers=0,maxDepth=0;
  if(isContainer(root)){containers=1;maxDepth=1}
  const stack=isContainer(root)?[{node:root,prefix:'',depth:1,keys:Object.keys(root),index:0,rootLevel:true}]:[];
  while(stack.length){
    const frame=stack[stack.length-1];
    if(frame.index>=frame.keys.length){stack.pop();continue}
    const key=Array.isArray(frame.node)?Number(frame.keys[frame.index++]):frame.keys[frame.index++],child=frame.node[key];
    nodeCount++;
    if(nodeCount>100000)return fail('键路径过多：最多支持 100000 个成员或元素，请减少 JSON 规模后重试');
    const p=childPath(frame.prefix,key,frame.rootLevel);
    lines.push(p);pathChars+=p.length+1;
    if(pathChars>2000000)return fail('键路径结果过大：最多支持 2000000 个字符，请减少成员或缩短键名');
    if(isContainer(child)){
      containers++;const d=frame.depth+1;if(d>maxDepth)maxDepth=d;
      stack.push({node:child,prefix:p,depth:d,keys:Object.keys(child),index:0,rootLevel:false});
    }
  }
  const body=lines.length?lines.join('\n'):'(无键)';
  const header=`路径 = ${lines.length} 条\n容器 = ${containers} 个（含非空根）\n最大深度 = ${maxDepth}\n\n`;
  const raw=header+body;
  if(raw.length>2000000)return fail('键路径结果过大：最多支持 2000000 个字符，请减少成员或缩短键名');
  return raw;
}
function jxPath(s,options){
  const form=options&&options.mode==="form";
  const fail=(message,field)=>{const e=new String(message);e.__xnError=1;e.__xnField=field||"value";return e};
  let query,json;
  if(form){
    const text=String(s??""),split=text.indexOf("\n");
    query=(split<0?"":text.slice(0,split)).trim();json=split<0?"":text.slice(split+1);
    if(!query)return fail("请输入查询路径，例如 $.a.b","query");
  }else{
    const text=String(s??""),i=text.search(/\r?\n/);
    if(i<0)return fail('首行写路径（如 $.a.b[0] 或 $["a.b"]），其后为 JSON');
    const lineEnd=text[i]==="\r"&&text[i+1]==="\n"?i+1:i;
    query=text.slice(0,i).trim();json=text.slice(lineEnd+1);
    if(!query)return fail("请输入查询路径，例如 $.a.b");
  }
  const pathError=(detail)=>fail("路径格式错误："+detail+"；支持 .字段、[\"键\"]、[0]、.* / [*]",form?"query":"value");
  let quote=null;
  for(let j=0;j<query.length;j++){
    const c=query[j];
    if(quote){if(c==="\\")j++;else if(c===quote)quote=null;continue}
    if(c==='"'||c==="'"){quote=c;continue}
    if(query.startsWith("..",j)||query.startsWith("?(",j)||c==="@")return fail("路径格式错误：不支持过滤、递归下降或脚本表达式；仅支持字段、下标与 * 通配",form?"query":"value");
  }
  const segs=[];let i=0;
  if(query[0]==="$")i=1;
  else if(query[0]===".")i=1;
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*/;
  function readQuoted(pos,quote){
    let out="";
    for(let j=pos+1;j<query.length;j++){
      const c=query[j];
      if(c===quote)return{value:out,end:j+1};
      if(c!=="\\"){out+=c;continue}
      const esc=query[j+1];
      if(esc==="u"){
        const hex=query.slice(j+2,j+6);if(!/^[0-9a-fA-F]{4}$/.test(hex))return{error:"Unicode 转义无效"};
        out+=String.fromCharCode(parseInt(hex,16));j+=5;continue;
      }
      const allowed=quote==="'"?["'","\\","/","b","f","n","r","t"]:['"',"\\","/","b","f","n","r","t"];
      if(!allowed.includes(esc))return{error:"字符串转义无效"};
      out+=({b:"\b",f:"\f",n:"\n",r:"\r",t:"\t"}[esc]||esc);j++;
    }
    return{error:"括号字符串未闭合"};
  }
  while(i<query.length){
    if(query[i]==="."){
      if(query[i+1]==="*"){segs.push(["wildcard"]);i+=2;continue}
      const m=query.slice(i+1).match(ident);if(!m)return pathError("第 "+(i+1)+" 列缺少字段名（中文等特殊键请用 [\"中文\"]）");
      segs.push(["field",m[0]]);i+=1+m[0].length;continue;
    }
    if(query[i]==="["){
      if(query[i+1]==="*"&&query[i+2]==="]"){segs.push(["wildcard"]);i+=3;continue}
      const quote=query[i+1];
      if(quote==='"'||quote==="'"){
        const r=readQuoted(i+1,quote);if(r.error)return pathError(r.error);
        if(query[r.end]!=="]")return pathError("括号键缺少 ]");
        segs.push(["field",r.value]);i=r.end+1;continue;
      }
      const close=query.indexOf("]",i+1),inside=close>=0?query.slice(i+1,close):"";
      if(close<0)return pathError("下标括号未闭合");
      if(!/^\d+$/.test(inside))return pathError("下标必须是非负整数，或使用 [\"键\"] / [*]");
      segs.push(["index",Number(inside)]);i=close+1;continue;
    }
    if(i===0||(query[0]!=="$"&&i===1&&query[0]===".")){
      const m=query.slice(i).match(ident);if(!m)return pathError("起始字段无效");
      segs.push(["field",m[0]]);i+=m[0].length;continue;
    }
    return pathError("第 "+(i+1)+" 列存在无法识别的字符或空段");
  }
  if(!json.trim())return fail('请输入 JSON，例如 {"a":1}');
  if(json.length>2000000)return fail("JSON 过大：最多支持 2000000 个字符");
  if(json.charCodeAt(0)===0xFEFF)return fail("JSON 不支持开头 BOM：请删除 BOM 后重试");
  let depth=0,inString=false;
  for(let j=0;j<json.length;j++){const c=json[j];if(inString){if(c==="\\")j++;else if(c==='"')inString=false;continue}if(c==='"'){inString=true;continue}if(c==="{"||c==="["){depth++;if(depth>10000)return fail("JSON 嵌套过深：最多支持 10000 层，请减少层级")}else if(c==="}"||c==="]")depth--}
  let data;try{data=JSON.parse(json)}catch(e){
    if(e instanceof RangeError)return fail("查询失败：JSON 或结果嵌套过深、资源不足，请缩小范围后重试");
    const msg=String(e&&e.message||""),m=msg.match(/at position (\d+) \(line (\d+) column (\d+)\)\s*$/);let where="位置未知";
    if(m){const pos=Number(m[1]),lineV8=Number(m[2]),colV8=Number(m[3]);if(pos>=0&&pos<=json.length){let line=1,last=-1;for(let j=0;j<pos;j++){if(json[j]==="\r"){line++;last=j;if(json[j+1]==="\n")j++}else if(json[j]==="\n"){line++;last=j}}const col=pos-last;if(line===lineV8&&col===colV8)where=`第 ${line} 行第 ${col} 列（偏移 ${pos+1}）`}}
    let reason="语法不正确",example='{"a":1}';
    if(/Bad escaped character/i.test(msg)){reason="字符串转义无效";example='{"x":"a\\\\nb"}'}
    else if(/Unexpected end|Unterminated/i.test(msg)){reason="内容不完整或未闭合";example='{"a":[1,2]}'}
    else if(/after JSON/i.test(msg)){reason="JSON 后存在多余内容"}
    else if(/double-quoted property name|Expected property|Unexpected token '}'/i.test(msg)){reason="多余逗号或缺少属性名"}
    return fail(`JSON 格式错误：${where}；${reason}；修复示例：${example}`);
  }
  let nodes=0;const stack=[data];
  while(stack.length){const v=stack.pop();if(!v||typeof v!=="object")continue;const keys=Object.keys(v);for(const k of keys){nodes++;if(nodes>100000)return fail("JSON 节点过多：最多支持 100000 个对象成员或数组元素");stack.push(v[k])}}
  let cur=[data],matches=1;
  for(const seg of segs){
    const next=[];
    for(const v of cur){
      if(seg[0]==="wildcard"){
        if(Array.isArray(v))for(const x of v){next.push(x);matches++}
        else if(v&&typeof v==="object")for(const k of Object.keys(v)){next.push(v[k]);matches++}
      }else if(seg[0]==="index"&&Array.isArray(v)){
        if(seg[1]<v.length){next.push(v[seg[1]]);matches++}
      }else if(seg[0]==="field"&&v&&typeof v==="object"&&!Array.isArray(v)&&Object.prototype.hasOwnProperty.call(v,seg[1])){next.push(v[seg[1]]);matches++}
      if(matches>100000)return fail("查询匹配过多：最多支持 100000 个结果，请缩小通配范围");
    }
    cur=next;if(!cur.length)break;
  }
  if(!cur.length)return "未命中："+query;
  const result=cur.length===1?cur[0]:cur;
  // Count JSON.stringify(value,null,2) exactly without recursively walking deep trees.
  let outputLength=0;const budgetExceeded={};
  const addOutput=n=>{outputLength+=n;if(outputLength>2000000)throw budgetExceeded};
  try{
    const stack=[];
    const start=(v,level)=>{
      if(v===null||typeof v!=="object"){addOutput(JSON.stringify(v).length);return}
      const keys=Object.keys(v),arr=Array.isArray(v);
      if(!keys.length){addOutput(2);return}
      addOutput(1);stack.push({v,level,keys,index:0,arr});
    };
    start(result,0);
    while(stack.length){
      const f=stack[stack.length-1];
      if(f.index>=f.keys.length){addOutput(1+levelIndent(f.level)+1);stack.pop();continue}
      const k=f.keys[f.index++];
      addOutput((f.index===1?0:1)+1+levelIndent(f.level+1));
      if(!f.arr)addOutput(JSON.stringify(k).length+2);
      start(f.v[k],f.level+1);
    }
    function levelIndent(level){return level*2}
  }catch(e){if(e===budgetExceeded)return fail("查询结果过大：最多支持 2000000 个字符，请缩小查询范围");return fail("查询失败：JSON 或结果嵌套过深、资源不足，请缩小范围后重试")}
  if(outputLength>2000000)return fail("查询结果过大：最多支持 2000000 个字符，请缩小查询范围");
  try{return JSON.stringify(result,null,2)}catch(e){return fail("查询失败：JSON 或结果嵌套过深、资源不足，请缩小范围后重试")}
}
function jxDiff(s,options){
  const form=options&&options.mode==="form";
  const fail=(message,side)=>{const e=new String(message);e.__xnError=1;e.__xnField=form&&side?side:null;return e};
  const text=String(s==null?"":s);
  function splitPair(){
    let start=0;
    for(let i=0;i<=text.length;i++){
      if(i===text.length||text[i]==="\n"||text[i]==="\r"){
        if(text.slice(start,i)==="---"){
          const next=text[i]==="\r"&&text[i+1]==="\n"?i+2:(i<text.length?i+1:i);
          return{left:text.slice(0,start),right:text.slice(next)};
        }
        if(text[i]==="\r"&&text[i+1]==="\n")i++;
        start=i+1;
      }
    }
    return null;
  }
  const pair=splitPair();
  if(!pair)return fail("两份 JSON 之间用单独一行 --- 分隔");
  function parseSide(raw,side){
    const label=side==="a"?"左侧":"右侧";
    const invalid=(detail)=>fail(label+" JSON 格式错误："+detail+"；修复示例：{\"a\":1}",side);
    if(!raw.trim())return invalid("请输入 JSON");
    if(raw.length>2000000)return fail(label+" JSON 过大：最多支持 2000000 个字符",side);
    if(raw.charCodeAt(0)===0xFEFF)return fail(label+" JSON 不支持开头 BOM：请删除 BOM 后重试",side);
    let depth=0,inString=false;
    for(let i=0;i<raw.length;i++){
      const c=raw[i];
      if(inString){if(c==="\\")i++;else if(c==='"')inString=false;continue}
      if(c==='"'){inString=true;continue}
      if(c==="{"||c==="["){depth++;if(depth>10000)return fail(label+" JSON 嵌套过深：最多支持 10000 层，请减少层级",side)}
      else if(c==="}"||c==="]")depth--;
    }
    let value;
    try{value=JSON.parse(raw)}catch(e){
      if(e instanceof RangeError)return fail(label+" JSON 嵌套过深或资源不足：请减少层级后重试",side);
      const msg=String(e&&e.message||""),m=msg.match(/at position (\d+)(?: \(line (\d+) column (\d+)\))?/);let where="位置未知";
      if(m){const pos=Number(m[1]);if(Number.isSafeInteger(pos)&&pos>=0&&pos<=raw.length){let line=1,last=-1;for(let i=0;i<pos;i++){if(raw[i]==="\r"){line++;last=i;if(raw[i+1]==="\n")i++}else if(raw[i]==="\n"){line++;last=i}}const col=pos-last;if(!m[2]||(line===Number(m[2])&&col===Number(m[3])))where=`第 ${line} 行第 ${col} 列（偏移 ${pos+1}）`}}
      let reason="语法不正确";
      if(/Bad escaped character/i.test(msg))reason="字符串转义无效";
      else if(/Unexpected end|Unterminated/i.test(msg))reason="内容不完整或未闭合";
      else if(/after JSON/i.test(msg))reason="JSON 后存在多余内容";
      else if(/double-quoted property|Expected property/i.test(msg))reason="多余逗号或缺少属性名";
      return invalid(`${where}；${reason}`);
    }
    let nodes=0;const stack=[value];
    while(stack.length){
      const v=stack.pop();
      if(typeof v==="number"&&!Number.isFinite(v))return fail(label+" JSON 包含非有限数值：请检查过大数值或 1e400 等写法",side);
      if(!v||typeof v!=="object")continue;
      const keys=Object.keys(v);
      for(const k of keys){
        nodes++;if(nodes>100000)return fail(label+" JSON 节点过多：最多支持 100000 个对象成员或数组元素",side);
        stack.push(v[k]);
      }
    }
    return{value};
  }
  const left=parseSide(pair.left,"a");if(left&&left.__xnError)return left;
  const right=parseSide(pair.right,"b");if(right&&right.__xnError)return right;
  const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  function childSegment(key,isIndex){return isIndex?`[${key}]`:(ident.test(key)?`.${key}`:`[${JSON.stringify(key)}]`)}
  function typeOf(v){if(v===null)return"null";if(Array.isArray(v))return"array";return typeof v}
  function sameKind(x,y){
    if(typeof x==="number"&&typeof y==="number")return true;
    return typeOf(x)===typeOf(y);
  }
  function compactLimited(value,maxChars){
    const parts=[];let length=0;const add=s=>{length+=s.length;if(length>maxChars)return false;parts.push(s);return true};
    const stack=[{value}];
    while(stack.length){
      const task=stack.pop();
      if(task.raw!==undefined){if(!add(task.raw))return;continue}
      const v=task.value;
      if(v===null||typeof v!=="object"){if(!add(JSON.stringify(v)))return;continue}
      const arr=Array.isArray(v),keys=Object.keys(v),n=arr?v.length:keys.length;
      if(!n){if(!add(arr?"[]":"{}"))return;continue}
      if(!add(arr?"[":"{"))return;
      stack.push({raw:arr?"]":"}"});
      for(let i=n-1;i>=0;i--){
        const key=arr?i:keys[i];
        stack.push({value:v[key]});
        if(!arr)stack.push({raw:JSON.stringify(key)+":"});
        if(i>0)stack.push({raw:","});
      }
    }
    return parts.join("");
  }
  const lines=[];let eventCount=0,outputUsed=0,resourceError=null;const MAX_OUTPUT=2000000;
  function pathBase(frame){
    if(frame.base!==undefined)return frame.base;
    const chain=[];let node=frame.pn;
    while(node&&node.cached===undefined){chain.push(node);node=node.parent}
    let base=node?node.cached:"$";
    for(let i=chain.length-1;i>=0;i--){const n=chain[i];n.cached=base+n.segment;base=n.cached}
    frame.base=base;return base;
  }
  function resourceFail(message){resourceError=fail(message);throw DIFF_RESOURCE}
  function emit(kind,frame,segment,x,y){
    eventCount++;if(eventCount>100000)resourceFail("差异过多：最多支持 100000 处变更，请缩小比较范围");
    const path=pathBase(frame)+segment;
    const stats=`\n\n共 ${eventCount} 处差异`;
    const separator=eventCount>1?1:0;
    const syntaxLength=path.length+(kind==="~"?7:4)+stats.length+separator;
    const remain=Math.max(0,MAX_OUTPUT-outputUsed-syntaxLength);
    const leftText=kind==="+"?null:compactLimited(x,remain);
    const rightText=kind==="-"?null:compactLimited(y,remain);
    if((kind!=="+"&&leftText===undefined)||(kind!=="-"&&rightText===undefined))resourceFail("差异结果过大：最多支持 2000000 个字符，请缩小比较范围");
    const line=kind==="+"?`+ ${path}: ${rightText}`:kind==="-"?`- ${path}: ${leftText}`:`~ ${path}: ${leftText} → ${rightText}`;
    if(outputUsed+separator+line.length+stats.length>MAX_OUTPUT)resourceFail("差异结果过大：最多支持 2000000 个字符，请缩小比较范围");
    outputUsed+=separator+line.length;
    lines.push(line);
  }
  const DIFF_RESOURCE={};
  const root={root:true,pn:{parent:null,segment:"",cached:"$"},x:left.value,y:right.value,keys:null,index:0,isArray:false};
  const stack=[root];
  try{
    while(stack.length){
      const f=stack[stack.length-1];
      if(f.root&&f.keys===null&&!(sameKind(f.x,f.y)&&f.x&&typeof f.x==="object")){
        if(!sameKind(f.x,f.y)||f.x!==f.y)emit("~",f,"",f.x,f.y);
        f.keys=[];
      }
      if(f.keys===null){
        if(sameKind(f.x,f.y)&&(Array.isArray(f.x)||(f.x&&typeof f.x==="object"&&!Array.isArray(f.x)))){
          f.isArray=Array.isArray(f.x);
          f.keys=f.isArray?Array.from({length:Math.max(f.x.length,f.y.length)},(_,i)=>i):Array.from(new Set([...Object.keys(f.x),...Object.keys(f.y)])).sort();
        }else f.keys=[];
      }
      if(f.index>=f.keys.length){stack.pop();continue}
      const key=f.keys[f.index++];
      const segment=childSegment(key,f.isArray);
      if(f.isArray){
        const lx=key<f.x.length?f.x[key]:undefined,ry=key<f.y.length?f.y[key]:undefined;
        const lhas=key<f.x.length,rhas=key<f.y.length;
        if(!lhas){emit("+",f,segment,null,ry);continue}
        if(!rhas){emit("-",f,segment,lx,null);continue}
        if(sameKind(lx,ry)&&(Array.isArray(lx)||(lx&&typeof lx==="object"&&!Array.isArray(lx)))){
          stack.push({pn:{parent:f.pn,segment},x:lx,y:ry,keys:null,index:0,isArray:false});
        }else if(typeof lx!=="number"||typeof ry!=="number"||lx!==ry){
          if(!sameKind(lx,ry)||lx!==ry)emit("~",f,segment,lx,ry);
        }
        continue;
      }
      const lhas=has(f.x,key),rhas=has(f.y,key),lx=f.x[key],ry=f.y[key];
      if(!lhas){emit("+",f,segment,null,ry);continue}
      if(!rhas){emit("-",f,segment,lx,null);continue}
      if(sameKind(lx,ry)&&(Array.isArray(lx)||(lx&&typeof lx==="object"&&!Array.isArray(lx)))){
        stack.push({pn:{parent:f.pn,segment},x:lx,y:ry,keys:null,index:0,isArray:false});
      }else if(!sameKind(lx,ry)||lx!==ry){
        emit("~",f,segment,lx,ry);
      }
    }
  }catch(e){if(e===DIFF_RESOURCE)return resourceError;throw e}
  if(!lines.length)return "两份 JSON 完全一致";
  const raw=lines.join("\n")+`\n\n共 ${lines.length} 处差异`;
  if(raw.length>2000000)return fail("差异结果过大：最多支持 2000000 个字符，请缩小比较范围");
  return raw;
}
function jxMerge(s,options){
  const form=options&&options.mode==="form";
  const fail=(message,side)=>{const e=new String(message);e.__xnError=1;e.__xnField=form&&side?side:null;return e};
  const text=String(s==null?"":s);
  function splitPair(){
    let start=0;
    for(let i=0;i<=text.length;i++){
      if(i===text.length||text[i]==="\n"||text[i]==="\r"){
        if(text.slice(start,i)==="---"){
          const next=text[i]==="\r"&&text[i+1]==="\n"?i+2:(i<text.length?i+1:i);
          return{left:text.slice(0,start),right:text.slice(next)};
        }
        if(text[i]==="\r"&&text[i+1]==="\n")i++;
        start=i+1;
      }
    }
    return null;
  }
  const pair=splitPair();
  if(!pair)return fail("两份 JSON 之间用单独一行 --- 分隔");
  function parseSide(raw,side){
    const label=side==="a"?"左侧":"右侧";
    const invalid=detail=>fail(label+" JSON 格式错误："+detail+"；请检查引号、逗号和括号，修复示例：{\"a\":1}",side);
    if(!raw.trim())return invalid("请输入 JSON");
    if(raw.length>2000000)return fail(label+" JSON 过大：最多支持 2000000 个字符",side);
    if(raw.charCodeAt(0)===0xFEFF)return fail(label+" JSON 不支持开头 BOM：请删除 BOM 后重试",side);
    let depth=0,inString=false;
    for(let i=0;i<raw.length;i++){
      const c=raw[i];
      if(inString){if(c==="\\")i++;else if(c==='"')inString=false;continue}
      if(c==='"'){inString=true;continue}
      if(c==="{"||c==="["){depth++;if(depth>10000)return fail(label+" JSON 嵌套过深：最多支持 10000 层，请减少层级",side)}
      else if(c==="}"||c==="]")depth--;
    }
    let value;
    try{value=JSON.parse(raw)}catch(e){
      if(e instanceof RangeError)return fail(label+" JSON 嵌套过深或资源不足：请减少层级后重试",side);
      const msg=String(e&&e.message||""),m=msg.match(/at position (\d+)(?: \(line (\d+) column (\d+)\))?/);let location="位置未知";
      if(m){const pos=Number(m[1]);if(Number.isSafeInteger(pos)&&pos>=0&&pos<=raw.length){let line=1,last=-1;for(let i=0;i<pos;i++){if(raw[i]==="\r"){line++;last=i;if(raw[i+1]==="\n")i++}else if(raw[i]==="\n"){line++;last=i}}const col=pos-last;location=`第 ${line} 行第 ${col} 列（偏移 ${pos+1}）`}}
      let reason="语法不正确";
      if(/Bad escaped character/i.test(msg))reason="字符串转义无效";
      else if(/Unexpected end|Unterminated/i.test(msg))reason="内容不完整或未闭合";
      else if(/after JSON/i.test(msg))reason="JSON 后存在多余内容";
      else if(/double-quoted property|Expected property/i.test(msg))reason="多余逗号或缺少属性名";
      return invalid(location+"；"+reason);
    }
    let nodes=0;const stack=[value];
    while(stack.length){
      const v=stack.pop();
      if(typeof v==="number"&&!Number.isFinite(v))return fail(label+" JSON 包含非有限数值：请检查过大数值或 1e400 等写法",side);
      if(!v||typeof v!=="object")continue;
      for(const k of Object.keys(v)){nodes++;if(nodes>100000)return fail(label+" JSON 节点过多：最多支持 100000 个对象成员或数组元素",side);stack.push(v[k])}
    }
    return{value};
  }
  const left=parseSide(pair.left,"a");if(left&&left.__xnError)return left;
  const right=parseSide(pair.right,"b");if(right&&right.__xnError)return right;
  const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
  const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const define=(o,k,v)=>Object.defineProperty(o,k,{value:v,enumerable:true,writable:true,configurable:true});
  let merged=right.value;
  if(isObj(left.value)&&isObj(right.value)){
    merged=Object.create(null);
    const tasks=[{x:left.value,y:right.value,out:merged}];
    while(tasks.length){
      const f=tasks.pop(),children=[];
      for(const k of Object.keys(f.x)){
        const xv=f.x[k],yv=f.y[k];
        if(has(f.y,k)&&isObj(xv)&&isObj(yv)){const child=Object.create(null);define(f.out,k,child);children.push({x:xv,y:yv,out:child})}
        else define(f.out,k,has(f.y,k)?yv:xv);
      }
      for(const k of Object.keys(f.y))if(!has(f.x,k))define(f.out,k,f.y[k]);
      for(let i=children.length-1;i>=0;i--)tasks.push(children[i]);
    }
  }
  const parts=[];let outputLength=0;const OUTPUT_BUDGET=2000000;const budget={};
  function addOutput(s){outputLength+=s.length;if(outputLength>OUTPUT_BUDGET)throw budget;parts.push(s)}
  function indent(level){return"  ".repeat(level)}
  try{
    if(merged===null||typeof merged!=="object")addOutput(JSON.stringify(merged));
    else{
      const stack=[];
      function start(v,level){
        if(v===null||typeof v!=="object"){addOutput(JSON.stringify(v));return}
        const arr=Array.isArray(v),keys=Object.keys(v);
        if(!keys.length){addOutput(arr?"[]":"{}");return}
        addOutput(arr?"[":"{");
        stack.push({v,level,keys,index:0,arr});
      }
      start(merged,0);
      while(stack.length){
        const frame=stack[stack.length-1];
        if(frame.index>=frame.keys.length){addOutput("\n"+indent(frame.level)+(frame.arr?"]":"}"));stack.pop();continue}
        const k=frame.keys[frame.index++];
        addOutput((frame.index===1?"":",")+"\n"+indent(frame.level+1));
        if(!frame.arr)addOutput(JSON.stringify(k)+": ");
        start(frame.v[k],frame.level+1);
      }
    }
  }catch(e){if(e===budget)return fail("合并结果过大：最多支持 2000000 个字符，请减少输入或缩小合并范围");return fail("合并结果嵌套过深或资源不足：请减少层级或节点后重试")}
  const raw=parts.join("");
  if(raw.length>OUTPUT_BUDGET)return fail("合并结果过大：最多支持 2000000 个字符，请减少输入或缩小合并范围");
  return raw;
}
function jxSort(s,options){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=2000000,MISSING=Symbol('missing');
  const fail=(message,field='value')=>{const e=new String(message);e.__xnError=1;e.__xnField=field;return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  let key='',direction='asc';
  if(options===undefined){
    const at=s.indexOf('\n');
    if(at>0){const first=s.slice(0,at).replace(/\r$/,'').trim();if(first&&!/^[\[{]/.test(first)){
      const m=/^(.*?)(?:\s*,\s*|\s+)(asc|desc)?$/i.exec(first);
      if(m&&m[2]){key=m[1].trim();direction=m[2].toLowerCase();s=s.slice(at+1)}
      else if(/^(asc|desc)$/i.test(first)){direction=first.toLowerCase();s=s.slice(at+1)}
    }}
  }else{key=options&&options.key!=null?String(options.key):'';direction=options&&options.direction?String(options.direction).toLowerCase():'asc'}
  if(!['asc','desc'].includes(direction))return fail('排序方向无效：请选择 asc 或 desc','direction');
  const parts=[];
  if(key.trim()){
    let i=0;key=key.trim();
    while(i<key.length){
      const bracket=key[i]==='[';
      if(bracket){
        const isString=key[i+1]==='"',start=i+1;let end=i+1;
        while(end<key.length&&key[end]!==']'){if(key[end]==='\\'&&end+1<key.length)end+=2;else end++}
        if(end>=key.length)return fail('排序键路径无效：] 未闭合；含点号的字面键请用 ["a.b"]','key');
        const token=key.slice(i+1,end).trim();
        if(isString){try{const v=JSON.parse(token);if(typeof v!=='string')throw new Error();parts.push({kind:'key',name:v})}catch(e){return fail('排序键路径无效：bracket 字符串需要合法 JSON 双引号形式','key')}}
        else if(/^(?:0|[1-9][0-9]*)$/.test(token)){if(token.length>10||Number(token)>4294967294)return fail('排序键路径无效：数组下标须为 0 到 4294967294','key');parts.push({kind:'index',name:Number(token)})}
        else return fail('排序键路径无效：数组下标须为非负整数，对象键须用 ["键名"]','key');
        i=end+1;
        if(i<key.length&&key[i]==='.'){i++;if(i>=key.length||'.['.includes(key[i]))return fail('排序键路径无效：点号后需要对象键','key')}
        else if(i<key.length&&isString)return fail('排序键路径无效：对象 bracket 后请使用 . 连接下一段','key');
        else if(i<key.length&&!isString&&key[i]!=='[')return fail('排序键路径无效：下标 bracket 后只能直接连接 [下标] 或 .对象键','key');
      }else{
        const start=i;while(i<key.length&&key[i]!=='.'&&key[i]!=='[')i++;
        const name=key.slice(start,i);if(!name)return fail('排序键路径无效：点号段不能为空','key');parts.push({kind:'key',name});
        if(i<key.length&&key[i]==='.'){i++;if(i>=key.length||'.['.includes(key[i]))return fail('排序键路径无效：点号后需要对象键','key')}
      }
    }
    if(parts.length>256)return fail('排序键路径过深：最多支持 256 段','key');
  }
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('JSON 输入为空：请粘贴 JSON 数组');
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const n=s.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;let i=0,arrayElements=0;
  const syntax=detail=>{const e=new Error('解析失败：'+detail);e.__sortCode='syntax';throw e};
  const resource=message=>{const e=new Error(message);e.__sortCode='resource';throw e};
  const ws=()=>{while(i<n&&(s[i]===' '||s[i]==='\t'||s[i]==='\r'||s[i]==='\n'))i++};
  const norm=v=>{let out='';for(let j=0;j<v.length;j++){const u=v.charCodeAt(j);if(u>=0xD800&&u<=0xDBFF&&j+1<v.length){const l=v.charCodeAt(j+1);if(l>=0xDC00&&l<=0xDFFF){out+=v[j]+v[j+1];j++;continue}}out+=v[j]}return out};
  function parseString(){const start=i;i++;let out='';const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};while(i<n){const ch=s[i],code=s.charCodeAt(i);if(ch==='"'){i++;return norm(out)}if(code<0x20)syntax('字符串中存在未转义控制字符');if(ch!=='\\'){out+=ch;i++;continue}i++;if(i>=n)syntax('字符串转义未完成');const esc=s[i];i++;if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}if(esc!=='u')syntax('非法字符串转义');if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(s.slice(i,i+4)))syntax('\\u 后需要四位十六进制数字');out+=String.fromCharCode(parseInt(s.slice(i,i+4),16));i+=4}syntax('字符串未闭合')}
  function lexicalDepth(){let depth=0,inStr=false,esc=false;for(let j=0;j<n;j++){const c=s[j];if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue}if(c==='"')inStr=true;else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)resource('JSON 嵌套过深：最多支持 256 层，根节点计 1 层')}else if(c==='}'||c===']')depth--}}
  function parseValue(depth,keyName){
    if(nodes.length>=NODE_LIMIT)resource('JSON 节点过多：最多支持 40000 个');if(depth>DEPTH_LIMIT)resource('JSON 嵌套过深：最多支持 256 层，根节点计 1 层');
    const node={kind:null,key:keyName,children:[],value:null,numberRaw:null};nodes.push(node);ws();if(i>=n)syntax('此处需要 JSON 值');const ch=s[i];
    if(ch==='{'){node.kind='object';i++;ws();if(s[i]==='}'){i++;return node}const seen=new Map();while(true){ws();if(i>=n)syntax('对象未闭合');if(s[i]!=='"')syntax('对象成员名必须是双引号字符串');const k=parseString();if(seen.has(k))resource('JSON 成员重复：同一对象不能出现重复成员：'+k.slice(0,100));seen.set(k,1);ws();if(s[i]!==':')syntax('成员名后需要冒号');i++;node.children.push(parseValue(depth+1,k));ws();if(s[i]==='}'){i++;return node}if(s[i]!==',')syntax('对象成员之间需要逗号');i++;ws();if(s[i]==='}')syntax('对象不允许尾逗号')}}
    if(ch==='['){node.kind='array';i++;ws();if(s[i]===']'){i++;return node}while(true){node.children.push(parseValue(depth+1,null));arrayElements++;if(arrayElements>ARRAY_LIMIT)resource('数组元素过多：合计最多支持 20000 个');ws();if(s[i]===']'){i++;return node}if(s[i]!==',')syntax('数组元素之间需要逗号');i++;ws();if(s[i]===']')syntax('数组不允许尾逗号')}}
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(s.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}if(s.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}if(s.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(s);if(m){const raw=m[0];i=numberRe.lastIndex;if(i<n&&(/[A-Za-z_]/.test(s[i])||s[i]==='.'))syntax('数字文法无效');node.kind='number';node.numberRaw=raw;return node}syntax('无法识别的 JSON 值');
  }
  function getPath(v){for(const p of parts){if(p.kind==='key'){if(!v||v.kind!=='object')return MISSING;let found=MISSING;for(const c of v.children)if(c.key===p.name){found=c;break}if(found===MISSING)return MISSING;v=found}else{if(!v||v.kind!=='array'||p.name>=v.children.length)return MISSING;v=v.children[p.name]}}return v}
  function numberParts(raw){let sign=raw[0]==='-'?-1:1,mantissa=sign<0?raw.slice(1):raw,es=1,ed='0';const m=/[eE]([+-]?\d+)$/.exec(mantissa);if(m){es=m[1][0]==='-'?-1:1;ed=m[1].replace(/^[+-]/,'').replace(/^0+/,'')||'0';mantissa=mantissa.slice(0,m.index)}const dot=mantissa.indexOf('.'),whole=dot<0?mantissa:mantissa.slice(0,dot),frac=dot<0?'':mantissa.slice(dot+1),combined=whole+frac,digits=combined.replace(/^0+/,''),leading=combined.length-digits.length;if(!digits)return[0,1,'0','0',0];return[sign,es,ed,digits,whole.length-1-leading]}
  function addDec(digits,delta){let out=digits.split(''),carry=delta,j=out.length-1;while(carry){const v=(j>=0?out[j].charCodeAt(0)-48:0)+carry;if(j>=0)out[j]=String(v%10);else{out.unshift(String(v%10));j=0}carry=Math.floor(v/10);j--}return out.join('').replace(/^0+/,'')||'0'}
  function subDec(digits,delta){const out=digits.split('');let borrow=delta,j=out.length-1;while(borrow){let v=out[j].charCodeAt(0)-48-(borrow%10);borrow=Math.floor(borrow/10);if(v<0){v+=10;borrow++}out[j]=String(v);j--}return out.join('').replace(/^0+/,'')||'0'}
  function adjustExp(es,ed,delta){if(!delta)return[es,ed];const ds=String(Math.abs(delta));if(delta>0){if(es>0)return[1,addDec(ed,delta)];if(ed.length>ds.length||(ed.length===ds.length&&ed>=ds))return[ed===ds?1:-1,subDec(ed,delta)];return[1,String(delta-Number(ed))]}const d=-delta;if(es<0)return[-1,addDec(ed,d)];if(ed.length>ds.length||(ed.length===ds.length&&ed>=ds))return[1,subDec(ed,d)];return[-1,String(d-Number(ed))]}
  function cmpExp(a,b){if(a[0]!==b[0])return a[0]<b[0]?-1:1;if(a[1]===b[1])return 0;let r;if(a[1].length!==b[1].length)r=a[1].length<b[1].length?-1:1;else r=a[1]<b[1]?-1:a[1]>b[1]?1:0;return r*a[0]}
  function cmpNumber(a,b){const pa=numberParts(a.numberRaw),pb=numberParts(b.numberRaw);if(!pa[0]&&!pb[0])return 0;if(pa[0]!==pb[0])return pa[0]<pb[0]?-1:1;const ea=adjustExp(pa[1],pa[2],pa[4]),eb=adjustExp(pb[1],pb[2],pb[4]);const mag=cmpExp(ea,eb);if(mag)return mag*pa[0];const da=pa[3],db=pb[3],len=Math.max(da.length,db.length);let result=0;for(let j=0;j<len;j++){const ca=j<da.length?da.charCodeAt(j)-48:0,cb=j<db.length?db.charCodeAt(j)-48:0;if(ca!==cb){result=ca<cb?-1:1;break}}return result*pa[0]}
  function preview(v){if(v.length<=80)return v;let out='',used=0;for(const ch of v){const units=ch.length;if(used+units>79)break;out+=ch;used+=units}return out+'…'}
  function orderedEntries(children){const indexed=[],other=[];for(const c of children){const k=c.key;if(k.length<=10&&/^(?:0|[1-9][0-9]*)$/.test(k)){const n=Number(k);if(n<=4294967294){indexed.push([n,c]);continue}}other.push(c)}indexed.sort((a,b)=>a[0]-b[0]);return indexed.map(x=>x[1]).concat(other)}
  function serialize(v,level=0){const pad='  '.repeat(level),inner='  '.repeat(level+1);if(v.kind==='null')return'null';if(v.kind==='boolean')return v.value?'true':'false';if(v.kind==='string')return JSON.stringify(v.value);if(v.kind==='number')return v.numberRaw;if(v.kind==='array'){if(!v.children.length)return'[]';return'[\n'+v.children.map(c=>inner+serialize(c,level+1)).join(',\n')+'\n'+pad+']'}if(!v.children.length)return'{}';return'{\n'+orderedEntries(v.children).map(c=>inner+JSON.stringify(c.key)+': '+serialize(c,level+1)).join(',\n')+'\n'+pad+'}'}
  try{
    if(s.charCodeAt(0)===0xFEFF)i++;lexicalDepth();ws();const root=parseValue(1,null);ws();if(i!==n)syntax('根值之后存在多余内容');if(root.kind!=='array')return fail('需要一个 JSON 数组（首行可写 键名,asc|desc）');
    const entries=[];let missing=0,nulls=0;const typeCounts={number:0,string:0,boolean:0};
    root.children.forEach((original,index)=>{const v=getPath(original);let family;if(v===MISSING){family='missing';missing++}else if(v.kind==='null'){family='null';nulls++}else if(v.kind==='number'){family='number';typeCounts.number++}else if(v.kind==='string'){family='string';typeCounts.string++}else if(v.kind==='boolean'){family='boolean';typeCounts.boolean++}else throw Object.assign(new Error('排序键值类型无效：第 '+(index+1)+' 项是对象或数组，请改用标量键'),{__sortCode:'sortValue'});entries.push({original,index,family,value:v})});
    const rank={number:0,string:1,boolean:2,missing:3,null:4};
    entries.sort((a,b)=>{if(a.family!==b.family){const d=rank[a.family]-rank[b.family];return d}if(a.family==='missing'||a.family==='null')return a.index-b.index;let result=0;if(a.family==='number')result=cmpNumber(a.value,b.value);else if(a.family==='string'){const av=a.value.value,bv=b.value.value;result=av<bv?-1:av>bv?1:0;}else result=a.value.value===b.value.value?0:a.value.value?1:-1;if(!result)return a.index-b.index;return direction==='desc'&&result? -result:result});
    const rows=entries.map((e,newIndex)=>{let text='';if(e.family==='null')text='null';else if(e.family==='string')text=preview(e.value.value);else if(e.family==='boolean')text=e.value.value?'true':'false';else if(e.family==='number')text=preview(e.value.numberRaw);return{rowId:'R'+String(newIndex+1).padStart(5,'0'),from:e.index+1,to:newIndex+1,keyType:e.family,keyPreview:text,moved:e.index!==newIndex}});
    const moved=rows.filter(r=>r.moved).length,keyText=key.trim(),summary='排序 '+entries.length+' 条｜'+(keyText?'键 '+keyText:'整个元素')+'｜'+direction,raw=summary+'\n\n'+serialize(root.kind==='array'?{kind:'array',children:entries.map(e=>e.original)}:root);if(raw.length>OUTPUT_LIMIT)resource('排序结果过大：最多支持 2000000 个输出字符');
    let objects=0,unsafeNumbers=0,overflowNumbers=0;for(const v of nodes){if(v.kind==='object')objects++;if(v.kind==='number'){const num=Number(v.numberRaw),finite=Number.isFinite(num);if(!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER)){unsafeNumbers++;if(!finite)overflowNumbers++}}}
    const stats={nodes:nodes.length,objects,arrayElements,unsafeNumbers,overflowNumbers,total:entries.length,moved,unchanged:entries.length-moved,missing,nulls,typeCounts,key:keyText,direction,outputChars:raw.length,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
    const out=new String(raw);out.__xnSort={stats,rows};return out;
  }catch(e){if(e&&e.__sortCode&&e.message)return fail(e.message);return fail('排序失败：当前 JSON 或排序键超出浏览器处理能力，请减少嵌套、节点或数组长度后重试')}
}
function jxClean(s,options){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,PATH_LIMIT=1000000,OUTPUT_LIMIT=2000000;
  const EXAMPLE='{"a":null,"b":1}';
  const TIPS={all:'\n\n提示：null / 空字符串 / 空数组 / 空对象均会被移除',nullString:'\n\n提示：仅移除 null 与空字符串；空数组和空对象保留，也不级联删除因此变空的容器',null:'\n\n提示：仅移除 null；空字符串、空数组和空对象保留，也不级联删除因此变空的容器'};
  const fail=(message,field='value')=>{const e=new String(message);e.__xnError=1;e.__xnField=field;return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  const profile=options&&options.profile!=null?String(options.profile):'all';
  if(!['all','nullString','null'].includes(profile))return fail('清理范围无效：请选择 all（全部空值）、nullString（null 和空字符串）或 null（仅 null）','profile');
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('JSON 输入为空：请粘贴 JSON，例如 '+EXAMPLE);
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const n=s.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;let i=0,arrayElements=0;
  const syntax=()=>{const e=new Error('解析失败：JSON 语法不正确，请检查双引号、逗号和括号；例如 '+EXAMPLE);e.__cleanCode='syntax';throw e};
  const resource=(code,message)=>{const e=new Error(message);e.__cleanCode=code;throw e};
  const ws=()=>{while(i<n&&(s[i]===' '||s[i]==='\t'||s[i]==='\r'||s[i]==='\n'))i++};
  const norm=v=>{let out='';for(let j=0;j<v.length;j++){const u=v.charCodeAt(j);if(u>=0xD800&&u<=0xDBFF&&j+1<v.length){const l=v.charCodeAt(j+1);if(l>=0xDC00&&l<=0xDFFF){out+=v[j]+v[j+1];j++;continue}}out+=v[j]}return out};
  function lexicalDepth(){let depth=0,inStr=false,esc=false;for(let j=0;j<n;j++){const c=s[j];if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue}if(c==='"')inStr=true;else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层')}else if(c==='}'||c===']')depth--}}
  function parseString(){i++;let out='';const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};while(i<n){const ch=s[i],code=s.charCodeAt(i);if(ch==='"'){i++;return norm(out)}if(code<0x20)syntax();if(ch!=='\\'){out+=ch;i++;continue}i++;if(i>=n)syntax();const esc=s[i];i++;if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}if(esc!=='u')syntax();if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(s.slice(i,i+4)))syntax();out+=String.fromCharCode(parseInt(s.slice(i,i+4),16));i+=4}syntax()}
  function parseValue(depth,key){
    if(nodes.length>=NODE_LIMIT)resource('nodes','JSON 节点过多：最多支持 40000 个');
    if(depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层');
    const node={kind:null,key:key==null?null:key,children:[],value:null,numberRaw:null};nodes.push(node);ws();if(i>=n)syntax();const ch=s[i];
    if(ch==='{'){node.kind='object';i++;ws();if(s[i]==='}'){i++;return node}const seen=new Map();while(true){ws();if(i>=n||s[i]!=='"')syntax();const k=parseString();if(seen.has(k))resource('duplicate','JSON 成员重复：同一对象不能出现重复成员：'+k.slice(0,100));seen.set(k,1);ws();if(s[i]!==':')syntax();i++;node.children.push(parseValue(depth+1,k));ws();if(s[i]==='}'){i++;return node}if(s[i]!==',')syntax();i++;ws();if(s[i]==='}')syntax()}}
    if(ch==='['){node.kind='array';i++;ws();if(s[i]===']'){i++;return node}while(true){node.children.push(parseValue(depth+1,null));arrayElements++;if(arrayElements>ARRAY_LIMIT)resource('arrayElements','数组元素过多：合计最多支持 20000 个');ws();if(s[i]===']'){i++;return node}if(s[i]!==',')syntax();i++;ws();if(s[i]===']')syntax()}}
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(s.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}
    if(s.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}
    if(s.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(s);if(m){const raw=m[0];i=numberRe.lastIndex;if(i<n&&(/[A-Za-z_]/.test(s[i])||s[i]==='.'))syntax();node.kind='number';node.numberRaw=raw;return node}syntax();
  }
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  const childPath=(path,key,index)=>{const seg=index!=null?'['+index+']':(ident.test(key)?'.'+key:'['+JSON.stringify(key)+']');return path+seg};
  const directReason=node=>{if(node.kind==='null')return'null';if(profile!=='null'&&node.kind==='string'&&node.value==='')return'emptyString';if(profile==='all'&&node.kind==='array'&&!node.children.length)return'emptyArray';if(profile==='all'&&node.kind==='object'&&!node.children.length)return'emptyObject';return null};
  const prunedReason=node=>node.kind==='array'?'prunedArray':node.kind==='object'?'prunedObject':null;
  const isEmptyContainer=node=>profile==='all'&&(node.kind==='array'||node.kind==='object')&&!node.children.length;
  function serialize(v,level=0){const pad='  '.repeat(level),inner='  '.repeat(level+1);if(v.kind==='null')return'null';if(v.kind==='boolean')return v.value?'true':'false';if(v.kind==='string')return JSON.stringify(v.value);if(v.kind==='number')return v.numberRaw;if(v.kind==='array'){if(!v.children.length)return'[]';return'[\n'+v.children.map(c=>inner+serialize(c,level+1)).join(',\n')+'\n'+pad+']'}if(!v.children.length)return'{}';const indexed=[],other=[];for(const c of v.children){const k=c.key;if(k.length<=10&&/^(?:0|[1-9][0-9]*)$/.test(k)){const num=Number(k);if(num<=4294967294){indexed.push([num,c]);continue}}other.push(c)}indexed.sort((a,b)=>a[0]-b[0]);const ordered=indexed.map(x=>x[1]).concat(other);return'{\n'+ordered.map(c=>inner+JSON.stringify(c.key)+': '+serialize(c,level+1)).join(',\n')+'\n'+pad+'}'}
  try{
    if(s.charCodeAt(0)===0xFEFF)i=1;
    lexicalDepth();ws();const root=parseValue(1,null);ws();if(i!==n)syntax();
    const rows=[],reasons={null:0,emptyString:0,emptyArray:0,emptyObject:0,prunedArray:0,prunedObject:0};let pathChars=0,objectMembersRemoved=0,arrayItemsRemoved=0,arraysChanged=0;
    function record(path,reason,origin,parentKind){pathChars+=path.length;if(pathChars>PATH_LIMIT)resource('pathChars','删除路径过大：全部路径合计最多支持 1000000 个 UTF-16 码元');rows.push({rowId:'D'+String(rows.length+1).padStart(5,'0'),path,reason,origin,parentKind});reasons[reason]++;if(parentKind==='object')objectMembersRemoved++;else arrayItemsRemoved++}
    const stack=[{node:root,path:'$',next:0,kept:[],removed:0,awaiting:null,awaitingPath:null}];
    while(stack.length){
      const f=stack[stack.length-1];
      if(f.awaiting){const child=f.awaiting,path=f.awaitingPath;f.awaiting=null;f.awaitingPath=null;if(isEmptyContainer(child)){record(path,prunedReason(child),'pruned',f.node.kind);f.removed++}else f.kept.push(child);continue}
      const children=f.node.children||[];
      if(f.next<children.length){
        const child=children[f.next],index=f.next;f.next++;const path=childPath(f.path,child.key, f.node.kind==='array'?index:null);const reason=directReason(child);
        if(reason){record(path,reason,'direct',f.node.kind);f.removed++;continue}
        if(child.kind==='object'||child.kind==='array'){f.awaiting=child;f.awaitingPath=path;stack.push({node:child,path,next:0,kept:[],removed:0,awaiting:null,awaitingPath:null})}else f.kept.push(child);
        continue;
      }
      f.node.children=f.kept;if(f.node.kind==='array'&&f.removed)arraysChanged++;stack.pop();
    }
    let retainedNodes=0;const countStack=[root];while(countStack.length){const v=countStack.pop();retainedNodes++;for(const c of v.children||[])countStack.push(c)}
    let secondPassRemoved=0;const second=[root];while(second.length){const v=second.pop();for(const c of v.children||[]){const direct=directReason(c);if(direct){secondPassRemoved++;continue}if(isEmptyContainer(c)){secondPassRemoved++;continue}if(c.kind==='object'||c.kind==='array')second.push(c)}}
    let unsafeNumbers=0,overflowNumbers=0;for(const v of nodes){if(v.kind==='number'){const num=Number(v.numberRaw),finite=Number.isFinite(num);if(!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER)){unsafeNumbers++;if(!finite)overflowNumbers++}}}
    const direct=rows.filter(r=>r.origin==='direct').length,pruned=rows.length-direct,jsonText=serialize(root),raw='清理空值 '+rows.length+' 处\n\n'+jsonText+TIPS[profile];
    if(raw.length>OUTPUT_LIMIT)resource('output','清理结果过大：最多支持 2000000 个输出字符');
    const stats={profile,nodes:nodes.length,objects:nodes.filter(v=>v.kind==='object').length,arrayElements,removed:rows.length,retainedNodes,direct,pruned,objectMembersRemoved,arrayItemsRemoved,arraysChanged,reasons,pathChars,inputChars:s.length,outputChars:raw.length,unsafeNumbers,overflowNumbers,duplicateMembers:0,truncated:false,secondPassRemoved,idempotent:secondPassRemoved===0,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,pathChars:PATH_LIMIT,output:OUTPUT_LIMIT}};
    const out=new String(raw);out.__xnClean={stats,rows};return out;
  }catch(e){if(e&&e.__cleanCode&&e.message)return fail(e.message);return fail('清理失败：当前 JSON 超出浏览器处理能力，请减少嵌套、节点或数组长度后重试')}
}

function jxKeysStats(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,KEY_LIMIT=20000,KEY_CHARS_LIMIT=1000000,OUTPUT_LIMIT=2000000;
  const EXAMPLE='[{"name":"小凝","age":3},{"name":"老王","city":"上海"}]';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('JSON 输入为空：请粘贴对象或对象数组，例如 '+EXAMPLE);
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const n=s.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;let i=0,arrayElements=0;
  const syntax=()=>{const e=new Error('解析失败：JSON 语法不正确，请检查双引号、逗号和括号；例如 '+EXAMPLE);e.__keyCode='syntax';throw e};
  const resource=(code,message)=>{const e=new Error(message);e.__keyCode=code;throw e};
  const ws=()=>{while(i<n&&(s[i]===' '||s[i]==='\t'||s[i]==='\r'||s[i]==='\n'))i++};
  const norm=v=>{let out='';for(let j=0;j<v.length;j++){const u=v.charCodeAt(j);if(u>=0xD800&&u<=0xDBFF&&j+1<v.length){const l=v.charCodeAt(j+1);if(l>=0xDC00&&l<=0xDFFF){out+=v[j]+v[j+1];j++;continue}}out+=v[j]}return out};
  function lexicalDepth(){let depth=0,inStr=false,esc=false;for(let j=0;j<n;j++){const c=s[j];if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue}if(c==='"')inStr=true;else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层')}else if(c==='}'||c===']')depth--}}
  function parseString(){i++;let out='';const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};while(i<n){const ch=s[i],code=s.charCodeAt(i);if(ch==='"'){i++;return norm(out)}if(code<0x20)syntax();if(ch!=='\\'){out+=ch;i++;continue}i++;if(i>=n)syntax();const esc=s[i];i++;if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}if(esc!=='u')syntax();if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(s.slice(i,i+4)))syntax();out+=String.fromCharCode(parseInt(s.slice(i,i+4),16));i+=4}syntax()}
  function parseValue(depth,key){
    if(nodes.length>=NODE_LIMIT)resource('nodes','JSON 节点过多：最多支持 40000 个');if(depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层');
    const node={kind:null,key:key==null?null:key,children:[],value:null,numberRaw:null};nodes.push(node);ws();if(i>=n)syntax();const ch=s[i];
    if(ch==='{'){node.kind='object';i++;ws();if(s[i]==='}'){i++;return node}const seen=new Map();while(true){ws();if(i>=n||s[i]!=='"')syntax();const k=parseString();if(seen.has(k))resource('duplicate','JSON 成员重复：同一对象不能出现重复成员：'+k.slice(0,100));seen.set(k,1);ws();if(s[i]!==':')syntax();i++;node.children.push(parseValue(depth+1,k));ws();if(s[i]==='}'){i++;return node}if(s[i]!==',')syntax();i++;ws();if(s[i]==='}')syntax()}}
    if(ch==='['){node.kind='array';i++;ws();if(s[i]===']'){i++;return node}while(true){node.children.push(parseValue(depth+1,null));arrayElements++;if(arrayElements>ARRAY_LIMIT)resource('arrayElements','数组元素过多：合计最多支持 20000 个');ws();if(s[i]===']'){i++;return node}if(s[i]!==',')syntax();i++;ws();if(s[i]==='}')syntax();if(s[i]===']')syntax()}}
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(s.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}if(s.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}if(s.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(s);if(m){const raw=m[0];i=numberRe.lastIndex;if(i<n&&(/[A-Za-z_]/.test(s[i])||s[i]==='.'))syntax();node.kind='number';node.numberRaw=raw;return node}syntax();
  }
  const TYPES=['number','string','boolean','array','object','null'];
  const typeName=v=>v.kind==='null'?'null':v.kind==='array'?'array':v.kind==='object'?'object':v.kind;
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  const rawKey=k=>ident.test(k)?k:JSON.stringify(k);
  const u16=k=>k.length;
  function analyze(root){
    if(root.kind==='array'&&!root.children.length)return{empty:true,total:0,agg:new Map(),order:[]};
    let rows;
    if(root.kind==='object')rows=[root];
    else if(root.kind==='array'&&root.children.every(v=>v.kind==='object'))rows=root.children;
    else return{error:'需要对象或对象数组：数组每一项都必须是 JSON 对象，或直接输入一个对象；例如 '+EXAMPLE};
    const agg=new Map(),order=[];
    rows.forEach((obj,rowIndex)=>{for(const child of obj.children){const key=child.key;if(!agg.has(key)){if(agg.size>=KEY_LIMIT)resource('uniqueKeys','唯一键过多：最多支持 20000 个不同的对象键');agg.set(key,{key,present:0,nulls:0,firstRow:rowIndex+1,types:{number:0,string:0,boolean:0,array:0,object:0,null:0}});order.push(key)}const item=agg.get(key);item.present++;item.types[typeName(child)]++;if(child.kind==='null')item.nulls++}});
    let keyChars=0;for(const k of agg.keys()){keyChars+=u16(k);if(keyChars>KEY_CHARS_LIMIT)resource('keyChars','键名总量过大：唯一键名合计最多支持 1000000 个 UTF-16 码元')}
    return{empty:false,total:rows.length,agg,order,keyChars};
  }
  try{
    if(s.charCodeAt(0)===0xFEFF)i=1;
    lexicalDepth();ws();const root=parseValue(1,null);ws();if(i!==n)syntax();
    const analyzed=analyze(root);if(analyzed.error)return fail(analyzed.error);
    let unsafeNumbers=0,overflowNumbers=0;for(const v of nodes){if(v.kind==='number'){const num=Number(v.numberRaw),finite=Number.isFinite(num);if(!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER)){unsafeNumbers++;if(!finite)overflowNumbers++}}}
    const limits={input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,uniqueKeys:KEY_LIMIT,keyChars:KEY_CHARS_LIMIT,output:OUTPUT_LIMIT};
    if(analyzed.empty){
      const stats={totalRows:0,totalKeys:0,presentCells:0,missingCells:0,nullCells:0,nonNullCells:0,mixedKeys:0,fullCoverageKeys:0,partialKeys:0,keyChars:0,outputChars:5,nodes:nodes.length,objects:0,arrayElements,unsafeNumbers,overflowNumbers,duplicateMembers:0,truncated:false,emptyArray:true,limits};
      const out=new String('(空数组)');out.__xnKeyStats={stats,rows:[]};return out;
    }
    const total=analyzed.total,list=[];
    for(const key of analyzed.order){const a=analyzed.agg.get(key),missing=total-a.present,counts=a.types,typeSummary=TYPES.filter(t=>counts[t]).join('/'),mixed=TYPES.filter(t=>counts[t]).length>1;list.push({key,present:a.present,missing,nulls:a.nulls,nonNull:a.present-a.nulls,coverageTenths:Math.floor(a.present*1000/total+0.5),typeCounts:counts,typeSummary,mixed,firstRow:a.firstRow})}
    list.sort((a,b)=>b.present-a.present||(a.key<b.key?-1:a.key>b.key?1:0));
    const rows=list.map((r,index)=>({keyId:'K'+String(index+1).padStart(5,'0'),key:r.key,rawKey:rawKey(r.key),present:r.present,missing:r.missing,nulls:r.nulls,nonNull:r.nonNull,coverageTenths:r.coverageTenths,typeCounts:r.typeCounts,typeSummary:r.typeSummary,mixed:r.mixed,firstRow:r.firstRow}));
    const lines=['共 '+total+' 条对象｜键 '+rows.length+' 个'];for(const r of rows)lines.push(r.rawKey+': 出现 '+r.present+'/'+total+'｜缺失 '+r.missing+'｜类型 '+r.typeSummary);
    const raw=lines.join('\n');if(raw.length>OUTPUT_LIMIT)resource('output','键统计结果过大：最多支持 2000000 个输出字符，请减少唯一键或缩短键名');
    const presentCells=rows.reduce((a,r)=>a+r.present,0),nullCells=rows.reduce((a,r)=>a+r.nulls,0);
    const stats={totalRows:total,totalKeys:rows.length,presentCells,missingCells:total*rows.length-presentCells,nullCells,nonNullCells:presentCells-nullCells,mixedKeys:rows.filter(r=>r.mixed).length,fullCoverageKeys:rows.filter(r=>r.missing===0).length,partialKeys:rows.filter(r=>r.present>0&&r.present<total).length,keyChars:analyzed.keyChars,outputChars:raw.length,nodes:nodes.length,objects:nodes.filter(v=>v.kind==='object').length,arrayElements,unsafeNumbers,overflowNumbers,duplicateMembers:0,truncated:false,emptyArray:false,limits};
    const out=new String(raw);out.__xnKeyStats={stats,rows};return out;
  }catch(e){if(e&&e.__keyCode&&e.message)return fail(e.message);return fail('键统计失败：当前 JSON 超出浏览器处理能力，请减少嵌套、节点或数组长度后重试')}
}

function jxTypeStats(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000;
  const EXAMPLE='{"a":1,"b":"x","c":[true,null]}',TYPES=['object','array','string','number','boolean','null'];
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('JSON 输入为空：请粘贴 JSON，例如 '+EXAMPLE);
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const n=s.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;let i=0,arrayElements=0;
  const syntax=()=>{const e=new Error('解析失败：JSON 语法不正确，请检查双引号、逗号和括号；例如 '+EXAMPLE);e.__typeCode='syntax';throw e};
  const resource=(code,message)=>{const e=new Error(message);e.__typeCode=code;throw e};
  const ws=()=>{while(i<n&&(s[i]===' '||s[i]==='\t'||s[i]==='\r'||s[i]==='\n'))i++};
  const norm=v=>{let out='';for(let j=0;j<v.length;j++){const u=v.charCodeAt(j);if(u>=0xD800&&u<=0xDBFF&&j+1<v.length){const l=v.charCodeAt(j+1);if(l>=0xDC00&&l<=0xDFFF){out+=v[j]+v[j+1];j++;continue}}out+=v[j]}return out};
  function lexicalDepth(){let depth=0,inStr=false,esc=false;for(let j=0;j<n;j++){const c=s[j];if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue}if(c==='"')inStr=true;else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层')}else if(c==='}'||c===']')depth--}}
  function parseString(){i++;let out='';const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};while(i<n){const ch=s[i],code=s.charCodeAt(i);if(ch==='"'){i++;return norm(out)}if(code<0x20)syntax();if(ch!=='\\'){out+=ch;i++;continue}i++;if(i>=n)syntax();const esc=s[i];i++;if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}if(esc!=='u')syntax();if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(s.slice(i,i+4)))syntax();out+=String.fromCharCode(parseInt(s.slice(i,i+4),16));i+=4}syntax()}
  function parseValue(depth,key){
    if(nodes.length>=NODE_LIMIT)resource('nodes','JSON 节点过多：最多支持 40000 个');if(depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层');
    const node={kind:null,key:key==null?null:key,children:[],numberRaw:null};nodes.push(node);ws();if(i>=n)syntax();const ch=s[i];
    if(ch==='{'){node.kind='object';i++;ws();if(s[i]==='}'){i++;return node}const seen=new Map();while(true){ws();if(i>=n||s[i]!=='"')syntax();const k=parseString();if(seen.has(k))resource('duplicate','JSON 成员重复：同一对象不能出现重复成员');seen.set(k,1);ws();if(s[i]!==':')syntax();i++;node.children.push(parseValue(depth+1,k));ws();if(s[i]==='}'){i++;return node}if(s[i]!==',')syntax();i++;ws();if(s[i]==='}')syntax()}}
    if(ch==='['){node.kind='array';i++;ws();if(s[i]===']'){i++;return node}while(true){node.children.push(parseValue(depth+1,null));arrayElements++;if(arrayElements>ARRAY_LIMIT)resource('arrayElements','数组元素过多：合计最多支持 20000 个');ws();if(s[i]===']'){i++;return node}if(s[i]!==',')syntax();i++;ws();if(s[i]===']')syntax()}}
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(s.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}if(s.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}if(s.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(s);if(m){const raw=m[0];i=numberRe.lastIndex;if(i<n&&(/[A-Za-z_]/.test(s[i])||s[i]==='.'))syntax();node.kind='number';node.numberRaw=raw;return node}syntax();
  }
  try{
    if(s.charCodeAt(0)===0xFEFF)i=1;
    lexicalDepth();ws();const root=parseValue(1,null);ws();if(i!==n)syntax();
    const counts={object:0,array:0,string:0,number:0,boolean:0,null:0};let maxDepth=0;const stack=[{node:root,depth:1}];
    while(stack.length){const item=stack.pop(),v=item.node;maxDepth=Math.max(maxDepth,item.depth);counts[v.kind]++;for(const child of v.children||[])stack.push({node:child,depth:item.depth+1})}
    const totalNodes=TYPES.reduce((a,k)=>a+counts[k],0),percentTenths={};for(const k of TYPES)percentTenths[k]=Math.floor(counts[k]*1000/totalNodes+0.5);
    const rows=TYPES.map((type,index)=>({typeId:'T'+(index+1),type,count:counts[type],percentTenths:percentTenths[type],percent:(percentTenths[type]/10).toFixed(1)+'%'}));
    const raw='节点总数 '+totalNodes+'\n'+rows.map(r=>r.type+': '+r.count+'（'+r.percent+'）').join('\n');
    let unsafeNumbers=0,overflowNumbers=0;for(const v of nodes){if(v.kind==='number'){const num=Number(v.numberRaw),finite=Number.isFinite(num);if(!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER)){unsafeNumbers++;if(!finite)overflowNumbers++}}}
    const stats={totalNodes,counts,percentTenths,objectNodes:counts.object,arrayNodes:counts.array,containerNodes:counts.object+counts.array,scalarNodes:counts.string+counts.number+counts.boolean+counts.null,maxDepth,rootType:root.kind,nodes:nodes.length,objects:nodes.filter(v=>v.kind==='object').length,arrayElements,unsafeNumbers,overflowNumbers,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT}};
    const out=new String(raw);out.__xnTypeStats={stats,rows};return out;
  }catch(e){if(e&&e.__typeCode&&e.message)return fail(e.message);return fail('类型统计失败：当前 JSON 超出浏览器处理能力，请减少嵌套、节点或数组长度后重试')}
}

function jxPathValues(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,PATH_LIMIT=1000000,OUTPUT_LIMIT=2000000;
  const EXAMPLE='{"a":1,"b":{"c":[10,20]}}';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('JSON 输入为空：请粘贴 JSON，例如 '+EXAMPLE);
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const n=s.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;let i=0,arrayElements=0;
  const syntax=()=>{const e=new Error('解析失败：JSON 语法不正确，请检查双引号、逗号和括号；例如 '+EXAMPLE);e.__pathCode='syntax';throw e};
  const resource=(code,message)=>{const e=new Error(message);e.__pathCode=code;throw e};
  const ws=()=>{while(i<n&&(s[i]===' '||s[i]==='\t'||s[i]==='\r'||s[i]==='\n'))i++};
  const norm=v=>{let out='';for(let j=0;j<v.length;j++){const u=v.charCodeAt(j);if(u>=0xD800&&u<=0xDBFF&&j+1<v.length){const l=v.charCodeAt(j+1);if(l>=0xDC00&&l<=0xDFFF){out+=v[j]+v[j+1];j++;continue}}out+=v[j]}return out};
  function lexicalDepth(){let depth=0,inStr=false,esc=false;for(let j=0;j<n;j++){const c=s[j];if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue}if(c==='"')inStr=true;else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层')}else if(c==='}'||c===']')depth--}}
  function parseString(){i++;let out='';const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};while(i<n){const ch=s[i],code=s.charCodeAt(i);if(ch==='"'){i++;return norm(out)}if(code<0x20)syntax();if(ch!=='\\'){out+=ch;i++;continue}i++;if(i>=n)syntax();const esc=s[i];i++;if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}if(esc!=='u')syntax();if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(s.slice(i,i+4)))syntax();out+=String.fromCharCode(parseInt(s.slice(i,i+4),16));i+=4}syntax()}
  function parseValue(depth,key){
    if(nodes.length>=NODE_LIMIT)resource('nodes','JSON 节点过多：最多支持 40000 个');
    if(depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层');
    const node={kind:null,key:key==null?null:key,children:[],value:null,numberRaw:null};nodes.push(node);ws();if(i>=n)syntax();const ch=s[i];
    if(ch==='{'){node.kind='object';i++;ws();if(s[i]==='}'){i++;return node}const seen=new Map();while(true){ws();if(i>=n||s[i]!=='"')syntax();const k=parseString();if(seen.has(k))resource('duplicate','JSON 成员重复：同一对象不能出现重复成员');seen.set(k,1);ws();if(s[i]!==':')syntax();i++;node.children.push(parseValue(depth+1,k));ws();if(s[i]==='}'){i++;return node}if(s[i]!==',')syntax();i++;ws();if(s[i]==='}')syntax()}}
    if(ch==='['){node.kind='array';i++;ws();if(s[i]===']'){i++;return node}while(true){node.children.push(parseValue(depth+1,null));arrayElements++;if(arrayElements>ARRAY_LIMIT)resource('arrayElements','数组元素过多：合计最多支持 20000 个');ws();if(s[i]===']'){i++;return node}if(s[i]!==',')syntax();i++;ws();if(s[i]===']')syntax()}}
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(s.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}
    if(s.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}
    if(s.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(s);if(m){const raw=m[0];i=numberRe.lastIndex;if(i<n&&(/[A-Za-z_]/.test(s[i])||s[i]==='.'))syntax();node.kind='number';node.numberRaw=raw;return node}syntax();
  }
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  const childPath=(parent,child,index)=>{
    if(index!=null)return parent+'['+index+']';
    const key=child.key;
    if(ident.test(key))return parent+(parent?'.':'')+key;
    return parent+'['+JSON.stringify(key)+']';
  };
  try{
    if(s.charCodeAt(0)===0xFEFF)i=1;
    lexicalDepth();ws();const root=parseValue(1,null);ws();if(i!==n)syntax();
    const rows=[],counts={string:0,number:0,boolean:0,null:0};let pathChars=0,maxDepth=1;
    const valueText=v=>v.kind==='null'?'null':v.kind==='boolean'?(v.value?'true':'false'):v.kind==='number'?v.numberRaw:JSON.stringify(v.value);
    const stack=[{node:root,path:'',depth:1,next:0}];
    while(stack.length){
      const f=stack[stack.length-1],v=f.node;maxDepth=Math.max(maxDepth,f.depth);
      if(v.kind!=='object'&&v.kind!=='array'){
        let path=f.path||'(root)',value=valueText(v);pathChars+=path.length;
        if(pathChars>PATH_LIMIT)resource('pathChars','叶子路径过大：全部路径合计最多支持 1000000 个 UTF-16 码元');
        counts[v.kind]++;const index=rows.length+1;
        rows.push({leafId:'L'+String(index).padStart(5,'0'),index,path,value,kind:v.kind,pathChars:path.length,line:path+' = '+value});
        stack.pop();continue;
      }
      if(f.next>=v.children.length){stack.pop();continue}
      const childIndex=f.next++;
      const child=v.children[childIndex],path=childPath(f.path,child,v.kind==='array'?childIndex:null);
      stack.push({node:child,path,depth:f.depth+1,next:0});
    }
    const totalLeaves=rows.length;
    const raw=totalLeaves?(rows.map(r=>r.line).join('\n')+'\n\n共 '+totalLeaves+' 个叶子'):'无叶子节点';
    if(raw.length>OUTPUT_LIMIT)resource('output','叶子清单过大：最多支持 2000000 个输出字符，请减少或缩短字符串与路径');
    let unsafeNumbers=0,overflowNumbers=0;for(const v of nodes){if(v.kind==='number'){const num=Number(v.numberRaw),finite=Number.isFinite(num);if(!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER)){unsafeNumbers++;if(!finite)overflowNumbers++}}}
    const objects=nodes.filter(v=>v.kind==='object').length;
    const stats={totalLeaves,nodes:nodes.length,objects,arrays:nodes.length-objects-counts.string-counts.number-counts.boolean-counts.null,arrayElements,maxDepth,pathChars,outputChars:raw.length,string:counts.string,number:counts.number,boolean:counts.boolean,null:counts.null,unsafeNumbers,overflowNumbers,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,pathChars:PATH_LIMIT,output:OUTPUT_LIMIT}};
    const out=new String(raw);out.__xnPathValues={stats,rows};return out;
  }catch(e){if(e&&e.__pathCode&&e.message)return fail(e.message);return fail('叶子路径分析失败：当前 JSON 超出浏览器处理能力，请减少嵌套、节点或数组长度后重试')}
}
function jxRenameKeys(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,MAPPING_LIMIT=2000,PATH_LIMIT=1000000,OUTPUT_LIMIT=2000000;
  const EXAMPLE='name=title\n{"name":"小凝","age":3}',MISSING='首行写映射（old=new），其后 JSON',FORMAT='首行格式：旧键=新键，逗号分隔';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('请输入映射首行和 JSON：第一行写 旧键=新键，换行后粘贴 JSON，例如 '+EXAMPLE);
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const at=s.indexOf('\n');if(at<0)return fail(MISSING);
  const first=s.slice(0,at).replace(/\r$/,''),jsonSource0=s.slice(at+1);
  const segments=first.split(/[,，]/).map(x=>x.trim()).filter(Boolean);
  if(segments.length>MAPPING_LIMIT)return fail('映射项过多：首行最多支持 2000 个非空逗号分隔项');
  const mappings=new Map(),mappingOrder=[];let mappingPairs=0,duplicateMappings=0,invalidMappingSegments=0,ignoredEmptyTargets=0;
  for(const pair of segments){const eq=pair.indexOf('='),oldKey=eq>0?pair.slice(0,eq).trim():'',newKey=eq>=0?pair.slice(eq+1).trim():'';if(eq<=0||!oldKey){invalidMappingSegments++;continue}mappingPairs++;if(!newKey)ignoredEmptyTargets++;if(mappings.has(oldKey))duplicateMappings++;else mappingOrder.push(oldKey);mappings.set(oldKey,newKey)}
  if(!mappings.size)return fail(FORMAT);
  if(!jsonSource0||/^[\t\r\n ]*$/.test(jsonSource0))return fail('JSON 输入为空：映射首行之后需要换行粘贴 JSON，例如 '+EXAMPLE);
  let source=jsonSource0.charCodeAt(0)===0xFEFF?jsonSource0.slice(1):jsonSource0;
  const n=source.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;let i=0,arrayElements=0,maxDepth=1;
  const syntax=()=>{const e=new Error('解析失败：JSON 语法不正确，请检查双引号、逗号和括号；映射首行之后的 JSON 例如 {"name":"小凝"}');e.__renameCode='syntax';throw e};
  const resource=(code,message)=>{const e=new Error(message);e.__renameCode=code;throw e};
  const ws=()=>{while(i<n&&(source[i]===' '||source[i]==='\t'||source[i]==='\r'||source[i]==='\n'))i++};
  const norm=v=>{let out='';for(let j=0;j<v.length;j++){const u=v.charCodeAt(j);if(u>=0xD800&&u<=0xDBFF&&j+1<v.length){const l=v.charCodeAt(j+1);if(l>=0xDC00&&l<=0xDFFF){out+=v[j]+v[j+1];j++;continue}}out+=v[j]}return out};
  function lexicalDepth(){let depth=0,inStr=false,esc=false;for(let j=0;j<n;j++){const c=source[j];if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue}if(c==='"')inStr=true;else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层')}else if(c==='}'||c===']')depth--}}
  function parseString(){i++;let out='';const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};while(i<n){const ch=source[i],code=source.charCodeAt(i);if(ch==='"'){i++;return norm(out)}if(code<0x20)syntax();if(ch!=='\\'){out+=ch;i++;continue}i++;if(i>=n)syntax();const esc=source[i];i++;if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}if(esc!=='u')syntax();if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(source.slice(i,i+4)))syntax();out+=String.fromCharCode(parseInt(source.slice(i,i+4),16));i+=4}syntax()}
  function parseValue(depth){if(nodes.length>=NODE_LIMIT)resource('nodes','JSON 节点过多：最多支持 40000 个');if(depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层');maxDepth=Math.max(maxDepth,depth);const node={kind:null,children:[],value:null,numberRaw:null};nodes.push(node);ws();if(i>=n)syntax();const ch=source[i];
    if(ch==='{'){node.kind='object';i++;ws();if(source[i]==='}'){i++;return node}const seen=new Set();while(true){ws();if(i>=n||source[i]!=='"')syntax();const key=parseString();if(seen.has(key))resource('duplicate','JSON 成员重复：同一对象不能出现重复成员');seen.add(key);ws();if(source[i]!==':')syntax();i++;const child=parseValue(depth+1);node.children.push([key,child]);ws();if(source[i]==='}'){i++;return node}if(source[i]!==',')syntax();i++;ws();if(source[i]==='}')syntax()}}
    if(ch==='['){node.kind='array';i++;ws();if(source[i]===']'){i++;return node}while(true){node.children.push(parseValue(depth+1));arrayElements++;if(arrayElements>ARRAY_LIMIT)resource('arrayElements','数组元素过多：合计最多支持 20000 个');ws();if(source[i]===']'){i++;return node}if(source[i]!==',')syntax();i++;ws();if(source[i]===']')syntax()}}
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(source.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}
    if(source.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}
    if(source.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(source);if(m){const raw=m[0];i=numberRe.lastIndex;if(i<n&&(/[A-Za-z_]/.test(source[i])||source[i]==='.'))syntax();node.kind='number';node.numberRaw=raw;return node}syntax();
  }
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  const childPath=(parent,key,index)=>{if(index!=null)return parent+'['+index+']';if(ident.test(key))return parent+(parent?'.':'')+key;return parent+'['+JSON.stringify(key)+']'};
  try{
    lexicalDepth();ws();const root=parseValue(1);ws();if(i!==n)syntax();
    let renamed=0,pathChars=0,estimatedOutput=0;const rows=[];
    const stack=[{v:root,path:'',assign:function(node){out=node},stage:0,index:0,children:null,pairs:null,seen:null}];let out=null;
    while(stack.length){
      const f=stack[stack.length-1],v=f.v;
      if(v.kind==='array'){
        if(f.stage===0){f.children=[];f.stage=1}
        if(f.index>=v.children.length){f.assign({kind:'array',children:f.children});stack.pop();continue}
        const idx=f.index++,child=v.children[idx];
        stack.push({v:child,path:childPath(f.path,null,idx),assign:function(node){f.children.push(node)},stage:0,index:0,children:null,pairs:null,seen:null});
        continue;
      }
      if(v.kind==='object'){
        if(f.stage===0){f.pairs=[];f.seen=new Set();f.stage=1}
        if(f.index>=v.children.length){f.assign({kind:'object',children:f.pairs});stack.pop();continue}
        const pair=v.children[f.index++],oldKey=pair[0],child=pair[1],mapped=mappings.get(oldKey),newKey=mapped||oldKey;
        if(f.seen.has(newKey))resource('collision','改名后键冲突：同一对象的多个成员将变为同一键名，请调整映射');
        f.seen.add(newKey);
        const p=childPath(f.path,oldKey,null);
        if(mapped){pathChars+=p.length;if(pathChars>PATH_LIMIT)resource('pathChars','命中路径过大：全部改名路径合计最多支持 1000000 个 UTF-16 码元');renamed++;rows.push({rowId:'R'+String(renamed).padStart(5,'0'),index:renamed,oldKey,newKey,path:p})}
        estimatedOutput+=JSON.stringify(newKey).length+2;
        if(estimatedOutput>OUTPUT_LIMIT)resource('output','改名结果过大：最多支持 2000000 个输出字符，请减少输入或缩短新键名');
        stack.push({v:child,path:p,assign:function(node){f.pairs.push([newKey,node])},stage:0,index:0,children:null,pairs:null,seen:null});
        continue;
      }
      f.assign(v);stack.pop();
    }
    function serialize(v,level){const pad='  '.repeat(level),inner='  '.repeat(level+1);if(v.kind==='null')return'null';if(v.kind==='boolean')return v.value?'true':'false';if(v.kind==='number')return v.numberRaw;if(v.kind==='string')return JSON.stringify(v.value);if(v.kind==='array'){if(!v.children.length)return'[]';return'[\n'+v.children.map(x=>inner+serialize(x,level+1)).join(',\n')+'\n'+pad+']'}if(!v.children.length)return'{}';return'{\n'+v.children.map(([k,x])=>inner+JSON.stringify(k)+': '+serialize(x,level+1)).join(',\n')+'\n'+pad+'}'}
    const jsonText=serialize(out,0),raw=jsonText+'\n\n改名 '+renamed+' 处';if(raw.length>OUTPUT_LIMIT)resource('output','改名结果过大：最多支持 2000000 个输出字符，请减少输入或缩短新键名');
    let unsafeNumbers=0,overflowNumbers=0;for(const v of nodes){if(v.kind==='number'){const num=Number(v.numberRaw),finite=Number.isFinite(num);if(!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER)){unsafeNumbers++;if(!finite)overflowNumbers++}}}
    const objects=nodes.filter(v=>v.kind==='object').length,arrays=nodes.filter(v=>v.kind==='array').length;
    const stats={status:'ok',mappingItems:segments.length,mappingPairs,mappingCount:mappings.size,duplicateMappings,invalidMappingSegments,ignoredEmptyTargets,renamed,nodes:nodes.length,objects,arrays,arrayElements,unsafeNumbers,overflowNumbers,maxDepth,pathChars,outputChars:raw.length,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,mappings:MAPPING_LIMIT,pathChars:PATH_LIMIT,output:OUTPUT_LIMIT}};
    const mappingRows=mappingOrder.map(oldKey=>({oldKey,newKey:mappings.get(oldKey)}));
    const result=new String(raw);result.__xnRenameKeys={stats,rows,mappings:mappingRows};return result;
  }catch(e){if(e&&e.__renameCode&&e.message)return fail(e.message);return fail('改名失败：当前 JSON 超出浏览器处理能力，请减少嵌套、节点或数组长度后重试')}
}
// ===== JSON 补充（键名排序 / 数组去重 / JSONL 互转）=====
function jxSortKeys(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,PATH_LIMIT=1000000,OUTPUT_LIMIT=2000000;
  const EXAMPLE='{"b":1,"a":2}';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('请输入 JSON：粘贴对象或数组后点击「排序键」，例如 '+EXAMPLE);
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  let source=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
  const n=source.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;let i=0,arrayElements=0,maxDepth=1;
  const syntax=()=>{const e=new Error('解析失败：JSON 语法不正确，请检查双引号、逗号和括号；例如 {"b":1,"a":2}');e.__sortCode='syntax';throw e};
  const resource=(code,message)=>{const e=new Error(message);e.__sortCode=code;throw e};
  const ws=()=>{while(i<n&&(source[i]===' '||source[i]==='\t'||source[i]==='\r'||source[i]==='\n'))i++};
  const norm=v=>{let out='';for(let j=0;j<v.length;j++){const u=v.charCodeAt(j);if(u>=0xD800&&u<=0xDBFF&&j+1<v.length){const l=v.charCodeAt(j+1);if(l>=0xDC00&&l<=0xDFFF){out+=v[j]+v[j+1];j++;continue}}out+=v[j]}return out};
  function lexicalDepth(){let depth=0,inStr=false,esc=false;for(let j=0;j<n;j++){const c=source[j];if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue}if(c==='"')inStr=true;else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层')}else if(c==='}'||c===']')depth--}}
  function parseString(){i++;let out='';const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};while(i<n){const ch=source[i],code=source.charCodeAt(i);if(ch==='"'){i++;return norm(out)}if(code<0x20)syntax();if(ch!=='\\'){out+=ch;i++;continue}i++;if(i>=n)syntax();const esc=source[i];i++;if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}if(esc!=='u')syntax();if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(source.slice(i,i+4)))syntax();out+=String.fromCharCode(parseInt(source.slice(i,i+4),16));i+=4}syntax()}
  function parseValue(depth){if(nodes.length>=NODE_LIMIT)resource('nodes','JSON 节点过多：最多支持 40000 个');if(depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根节点计 1 层');maxDepth=Math.max(maxDepth,depth);const node={kind:null,children:[],value:null,numberRaw:null};nodes.push(node);ws();if(i>=n)syntax();const ch=source[i];
    if(ch==='{'){node.kind='object';i++;ws();if(source[i]==='}'){i++;return node}const seen=new Set();while(true){ws();if(i>=n||source[i]!=='"')syntax();const key=parseString();if(seen.has(key))resource('duplicate','JSON 成员重复：同一对象不能出现重复成员');seen.add(key);ws();if(source[i]!==':')syntax();i++;const child=parseValue(depth+1);node.children.push([key,child]);ws();if(source[i]==='}'){i++;return node}if(source[i]!==',')syntax();i++;ws();if(source[i]==='}')syntax()}}
    if(ch==='['){node.kind='array';i++;ws();if(source[i]===']'){i++;return node}while(true){node.children.push(parseValue(depth+1));arrayElements++;if(arrayElements>ARRAY_LIMIT)resource('arrayElements','数组元素过多：合计最多支持 20000 个');ws();if(source[i]===']'){i++;return node}if(source[i]!==',')syntax();i++;ws();if(source[i]==='}')syntax()}}
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(source.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}
    if(source.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}
    if(source.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(source);if(m){const raw=m[0];i=numberRe.lastIndex;if(i<n&&(/[A-Za-z_]/.test(source[i])||source[i]==='.'))syntax();node.kind='number';node.numberRaw=raw;return node}syntax();
  }
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  const childPath=(parent,key,index)=>{if(index!=null)return parent+'['+index+']';if(ident.test(key))return parent+(parent?'.':'')+key;return parent+'['+JSON.stringify(key)+']'};
  try{
    lexicalDepth();ws();const root=parseValue(1);ws();if(i!==n)syntax();
    const rows=[];let keys=0,movedKeys=0,changedObjects=0,unchangedObjects=0,pathChars=0;
    function chargePath(path){pathChars+=path.length;if(pathChars>PATH_LIMIT)resource('pathChars','对象与数组路径过大：全部容器路径合计最多支持 1000000 个 UTF-16 码元')}
    const stack=[{v:root,path:'',depth:1,assign:function(node){out=node},stage:0,index:0,children:null,sourcePairs:null,sortedPairs:null,transformed:null}];let out=null;
    while(stack.length){
      const f=stack[stack.length-1],v=f.v;
      if(v.kind==='array'){
        if(f.stage===0){chargePath(f.path);f.children=[];f.stage=1}
        if(f.index>=v.children.length){f.assign({kind:'array',children:f.children});stack.pop();continue}
        const idx=f.index++,child=v.children[idx],p=child.kind==='object'||child.kind==='array'?childPath(f.path,null,idx):'';
        if(child.kind!=='object'&&child.kind!=='array'){f.children.push(child);continue}
        stack.push({v:child,path:p,depth:f.depth+1,assign:function(node){f.children.push(node)},stage:0,index:0,children:null,sourcePairs:null,sortedPairs:null,transformed:null});continue;
      }
      if(v.kind==='object'){
        if(f.stage===0){
          chargePath(f.path);f.sourcePairs=v.children;f.sortedPairs=v.children.slice().sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);f.transformed=new Map();f.stage=1;
          const before=f.sourcePairs.map(x=>x[0]),after=f.sortedPairs.map(x=>x[0]),beforePos=new Map(before.map((k,idx)=>[k,idx]));let moved=0;after.forEach((k,idx)=>{if(beforePos.get(k)!==idx)moved++});keys+=before.length;movedKeys+=moved;
          let orderChanged=before.length!==after.length;for(let ki=0;!orderChanged&&ki<before.length;ki++)if(before[ki]!==after[ki])orderChanged=true;
          if(orderChanged){changedObjects++;rows.push({rowId:'S'+String(rows.length+1).padStart(5,'0'),index:rows.length+1,path:f.path||'(root)',depth:f.depth,keyCount:before.length,movedCount:moved,beforeKeys:before,afterKeys:after})}else unchangedObjects++;
        }
        if(f.index>=f.sourcePairs.length){const pairs=f.sortedPairs.map(x=>[x[0],f.transformed.get(x[0])]);f.assign({kind:'object',children:pairs});stack.pop();continue}
        const pair=f.sourcePairs[f.index++],oldKey=pair[0],child=pair[1],p=child.kind==='object'||child.kind==='array'?childPath(f.path,oldKey,null):'';
        if(child.kind!=='object'&&child.kind!=='array'){f.transformed.set(oldKey,child);continue}
        stack.push({v:child,path:p,depth:f.depth+1,assign:function(node){f.transformed.set(oldKey,node)},stage:0,index:0,children:null,sourcePairs:null,sortedPairs:null,transformed:null});continue;
      }
      f.assign(v);stack.pop();
    }
    function serialize(v,level){const pad='  '.repeat(level),inner='  '.repeat(level+1);if(v.kind==='null')return'null';if(v.kind==='boolean')return v.value?'true':'false';if(v.kind==='number')return v.numberRaw;if(v.kind==='string')return JSON.stringify(v.value);if(v.kind==='array'){if(!v.children.length)return'[]';return'[\n'+v.children.map(x=>inner+serialize(x,level+1)).join(',\n')+'\n'+pad+']'}if(!v.children.length)return'{}';return'{\n'+v.children.map(([k,x])=>inner+JSON.stringify(k)+': '+serialize(x,level+1)).join(',\n')+'\n'+pad+'}'}
    const jsonText=serialize(out,0);if(jsonText.length>OUTPUT_LIMIT)resource('output','排序结果过大：最多支持 2000000 个输出字符，请减少输入或缩短键名');
    let unsafeNumbers=0,overflowNumbers=0;for(const v of nodes){if(v.kind==='number'){const num=Number(v.numberRaw),finite=Number.isFinite(num);if(!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER)){unsafeNumbers++;if(!finite)overflowNumbers++}}}
    const objects=nodes.filter(v=>v.kind==='object').length,arrays=nodes.filter(v=>v.kind==='array').length;
    const stats={status:'ok',nodes:nodes.length,objects,arrays,arrayElements,keys,movedKeys,changedObjects,unchangedObjects,maxDepth,pathChars,unsafeNumbers,overflowNumbers,outputChars:jsonText.length,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,pathChars:PATH_LIMIT,output:OUTPUT_LIMIT}};
    const result=new String(jsonText);result.__xnSortKeys={stats,rows};return result;
  }catch(e){if(e&&e.__sortCode&&e.message)return fail(e.message);return fail('排序失败：当前 JSON 超出浏览器处理能力，请减少嵌套、节点或数组长度后重试')}
}
function jxUniq(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=2000000;
  const SYNTAX_MSG='解析失败：JSON 语法不正确，请检查双引号、逗号和括号；例如 [1,2,2,3]';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('请输入 JSON 数组：最外层必须是数组，例如 [1,2,2,3]');
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  let source=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
  const n=source.length;
  {
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<n;j++){
      const c=source[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT)return fail('JSON 嵌套过深：最多支持 256 层，根节点计 1 层');}
      else if(c==='}'||c===']')depth--;
    }
  }
  let i=0;
  const syntax=()=>{const e=new Error(SYNTAX_MSG);e.__syn=1;throw e};
  const ws=()=>{while(i<n&&(source[i]===' '||source[i]==='\t'||source[i]==='\r'||source[i]==='\n'))i++};
  const escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
  function parseString(){
    i++;let out='';
    while(i<n){
      const ch=source[i],code=source.charCodeAt(i);
      if(ch==='"'){i++;return out;}
      if(code<0x20)syntax();
      if(ch!=='\\'){out+=ch;i++;continue;}
      i++;
      if(i>=n)syntax();
      const e=source[i];i++;
      if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
      if(e!=='u')syntax();
      if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(source.slice(i,i+4)))syntax();
      out+=String.fromCharCode(parseInt(source.slice(i,i+4),16));
      i+=4;
    }
    syntax();
  }
  const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
  function parseValue(depth){
    ws();
    if(i>=n)syntax();
    const ch=source[i];
    if(ch==='{'){
      i++;const pairs=[];ws();
      if(source[i]==='}'){i++;return {kind:'object',pairs};}
      while(true){
        ws();if(i>=n||source[i]!=='"')syntax();
        const key=parseString();
        ws();if(source[i]!==':')syntax();i++;
        const val=parseValue(depth+1);
        pairs.push([key,val]);
        ws();
        if(source[i]==='}'){i++;return {kind:'object',pairs};}
        if(source[i]!==',')syntax();i++;
        ws();if(source[i]==='}')syntax();
      }
    }
    if(ch==='['){
      i++;const items=[];ws();
      if(source[i]===']'){i++;return {kind:'array',items};}
      while(true){
        items.push(parseValue(depth+1));
        ws();
        if(source[i]===']'){i++;return {kind:'array',items};}
        if(source[i]!==',')syntax();i++;
        ws();if(source[i]===']')syntax();
      }
    }
    if(ch==='"')return {kind:'string',value:parseString()};
    if(source.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
    if(source.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
    if(source.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
    numberRe.lastIndex=i;const m=numberRe.exec(source);
    if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw};}
    syntax();
  }
  let root;
  try{ws();root=parseValue(1);ws();if(i!==n)syntax();}catch(e){return fail(SYNTAX_MSG);}
  let nodes=0,objects=0,arrays=0,arrayElements=0,unsafeNumbers=0,overflowNumbers=0,scanFail=null;
  function scan(v,depth){
    if(scanFail)return;
    nodes++;
    if(nodes>NODE_LIMIT){scanFail='JSON 节点过多：最多支持 40000 个';return;}
    if(depth>DEPTH_LIMIT){scanFail='JSON 嵌套过深：最多支持 256 层，根节点计 1 层';return;}
    if(v.kind==='object'){
      objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        const k=pair[0];
        if(seen.has(k)){scanFail='JSON 成员重复：同一对象不能出现重复成员';return;}
        seen.add(k);
        scan(pair[1],depth+1);
        if(scanFail)return;
      }
    }else if(v.kind==='array'){
      arrays++;
      arrayElements+=v.items.length;
      if(arrayElements>ARRAY_LIMIT){scanFail='数组元素过多：合计最多支持 20000 个';return;}
      for(const child of v.items){scan(child,depth+1);if(scanFail)return;}
    }else if(v.kind==='number'){
      const num=Number(v.raw),finite=Number.isFinite(num);
      const unsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);
      if(unsafe){unsafeNumbers++;if(!finite)overflowNumbers++;}
    }
  }
  scan(root,1);
  if(scanFail)return fail(scanFail);
  if(root.kind!=='array')return fail('请输入 JSON 数组，例如 [1,2,2,3]');
  function numberKey(raw){
    const sign=raw[0]==='-'?-1:1;
    const s=sign<0?raw.slice(1):raw;
    let mantissa=s,exp=0n;
    const ei=s.search(/[eE]/);
    if(ei>=0){mantissa=s.slice(0,ei);let et=s.slice(ei+1);if(et[0]==='+')et=et.slice(1);exp=BigInt(et);}
    const dot=mantissa.indexOf('.');
    const whole=dot>=0?mantissa.slice(0,dot):mantissa;
    const frac=dot>=0?mantissa.slice(dot+1):'';
    const digits=whole+frac;
    let leading=0;while(leading<digits.length&&digits[leading]==='0')leading++;
    const nonzero=digits.slice(leading);
    if(!nonzero.length)return 'zero';
    const scientific=BigInt(whole.length-1-leading)+exp;
    let end=nonzero.length;while(end>0&&nonzero[end-1]==='0')end--;
    const significant=nonzero.slice(0,end);
    return (sign<0?'-':'+')+significant+'e'+scientific.toString();
  }
  function canonical(node){
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return 'bool:'+(node.value?'true':'false');
    if(node.kind==='string')return 'string:'+JSON.stringify(node.value);
    if(node.kind==='number')return 'number:'+numberKey(node.raw);
    if(node.kind==='array')return 'array:['+node.items.map(canonical).join(',')+']';
    const pairs=node.pairs.slice().sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
    return 'object:{'+pairs.map(p=>JSON.stringify(p[0])+':'+canonical(p[1])).join(',')+'}';
  }
  function serialize(node,level){
    const pad='  '.repeat(level),inner='  '.repeat(level+1);
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      return '[\n'+node.items.map(x=>inner+serialize(x,level+1)).join(',\n')+'\n'+pad+']';
    }
    if(!node.pairs.length)return '{}';
    return '{\n'+node.pairs.map(p=>inner+JSON.stringify(p[0])+': '+serialize(p[1],level+1)).join(',\n')+'\n'+pad+'}';
  }
  function utf16Slice(str,max){
    if(str.length<=max)return str;
    const budget=max-1;let out='',units=0;
    for(const ch of str){const u=ch.length;if(units+u>budget)break;out+=ch;units+=u;}
    return out+'…';
  }
  try{
    const kept=[],rows=[],groups=[],firstByKey=new Map(),groupByKey=new Map();
    for(let idx=0;idx<root.items.length;idx++){
      const item=root.items[idx],index=idx+1,key=canonical(item);
      if(!firstByKey.has(key)){firstByKey.set(key,index);kept.push(item);continue;}
      let g=groupByKey.get(key);
      if(!g){
        g={groupId:'G'+String(groups.length+1).padStart(5,'0'),keptIndex:firstByKey.get(key),indices:[firstByKey.get(key)],count:1};
        groupByKey.set(key,g);groups.push(g);
      }
      g.indices.push(index);g.count++;
      rows.push({rowId:'D'+String(rows.length+1).padStart(5,'0'),index:index,keptIndex:firstByKey.get(key),groupId:g.groupId,kind:item.kind,preview:utf16Slice(serialize(item,0),80)});
    }
    const arrayText=serialize({kind:'array',items:kept},0);
    const raw='去重 '+rows.length+' / '+root.items.length+' 项\n'+arrayText;
    if(raw.length>OUTPUT_LIMIT)return fail('去重结果过大：最多支持 2000000 个输出字符，请减少输入');
    const stats={status:'ok',total:root.items.length,kept:kept.length,removed:rows.length,duplicateGroups:groups.length,nodes:nodes,objects:objects,arrays:arrays,arrayElements:arrayElements,unsafeNumbers:unsafeNumbers,overflowNumbers:overflowNumbers,outputChars:raw.length,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
    const result=new String(raw);
    result.__xnUniq={stats:stats,rows:rows,groups:groups};
    return result;
  }catch(e){
    return fail('去重失败：当前 JSON 超出浏览器处理能力，请减少嵌套、节点或数组长度后重试');
  }
}
function jxJsonl(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=2000000;
  const EMPTY='请输入 JSON 或 JSON Lines：粘贴 JSON 数组或每行一条记录';
  const SYNTAX_ARRAY='解析失败：JSON 语法不正确，请检查双引号、逗号和括号；例如 [{"a":1}]';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const DEPTH='JSON 嵌套过深：最多支持 256 层，根节点计 1 层';
  const NODES='JSON 节点过多：最多支持 40000 个';
  const ARR='数组元素过多：合计最多支持 20000 个';
  const OUTPUT='转换结果过大：最多支持 2000000 个输出字符';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  const inputChars=s.length;
  if(!s||/^[\t\r\n ]*$/.test(s))return fail(EMPTY);
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  let source=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
  if(!source||/^[\t\r\n ]*$/.test(source))return fail(EMPTY);
  let sniff=0;while(sniff<source.length&&(source[sniff]===' '||source[sniff]==='\t'||source[sniff]==='\r'||source[sniff]==='\n'))sniff++;
  const isToLines=source[sniff]==='[';
  function lexicalDepth(text){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<text.length;j++){
      const c=text[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(text){
    const n=text.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e};
    const ws=()=>{while(i<n&&(text[i]===' '||text[i]==='\t'||text[i]==='\r'||text[i]==='\n'))i++};
    function parseString(){
      i++;let out='';
      while(i<n){
        const ch=text[i],code=text.charCodeAt(i);
        if(ch==='"'){i++;return out;}
        if(code<0x20)syntax();
        if(ch!=='\\'){out+=ch;i++;continue;}
        i++;
        if(i>=n)syntax();
        const e=text[i];i++;
        if(Object.prototype.hasOwnProperty.call(escMap,e)){out+=escMap[e];continue;}
        if(e!=='u')syntax();
        if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(text.slice(i,i+4)))syntax();
        out+=String.fromCharCode(parseInt(text.slice(i,i+4),16));
        i+=4;
      }
      syntax();
    }
    function parseValue(depth){
      ws();
      if(i>=n)syntax();
      const ch=text[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(text[i]==='}'){i++;return {kind:'object',pairs};}
        while(true){
          ws();if(i>=n||text[i]!=='"')syntax();
          const key=parseString();
          ws();if(text[i]!==':')syntax();i++;
          const val=parseValue(depth+1);
          pairs.push([key,val]);
          ws();
          if(text[i]==='}'){i++;return {kind:'object',pairs};}
          if(text[i]!==',')syntax();i++;
          ws();if(text[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(text[i]===']'){i++;return {kind:'array',items};}
        while(true){
          items.push(parseValue(depth+1));
          ws();
          if(text[i]===']'){i++;return {kind:'array',items};}
          if(text[i]!==',')syntax();i++;
          ws();if(text[i]===']')syntax();
        }
      }
      if(ch==='"')return {kind:'string',value:parseString()};
      if(text.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(text.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(text.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(text);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw};}
      syntax();
    }
    ws();const root=parseValue(1);ws();if(i!==n)syntax();
    return root;
  }
  function newCounter(){return {nodes:0,objects:0,arrays:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};}
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrays++;
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }else if(v.kind==='number'){
      const num=Number(v.raw),finite=Number.isFinite(num);
      const unsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);
      if(unsafe){counter.unsafeNumbers++;if(!finite)counter.overflowNumbers++;}
    }
  }
  function compact(node){
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array')return '['+node.items.map(compact).join(',')+']';
    return '{'+node.pairs.map(p=>JSON.stringify(p[0])+':'+compact(p[1])).join(',')+'}';
  }
  function pretty(node,level){
    const pad='  '.repeat(level),inner='  '.repeat(level+1);
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      return '[\n'+node.items.map(x=>inner+pretty(x,level+1)).join(',\n')+'\n'+pad+']';
    }
    if(!node.pairs.length)return '{}';
    return '{\n'+node.pairs.map(p=>inner+JSON.stringify(p[0])+': '+pretty(p[1],level+1)).join(',\n')+'\n'+pad+'}';
  }
  function utf16Slice(str,max){
    if(str.length<=max)return str;
    const budget=max-1;let out='',units=0;
    for(const ch of str){const u=ch.length;if(units+u>budget)break;out+=ch;units+=u;}
    return out+'…';
  }
  const limits={input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT};
  try{
    if(isToLines){
      let root,counter=newCounter();
      try{lexicalDepth(source);root=makeParser(source);scan(root,1,counter);}
      catch(e){
        if(e&&e.__code==='depth')return fail(DEPTH);
        if(e&&e.__code==='duplicate')return fail(DUP);
        if(e&&e.__code==='nodes')return fail(NODES);
        if(e&&e.__code==='arrayElements')return fail(ARR);
        return fail(SYNTAX_ARRAY);
      }
      if(root.kind!=='array')return fail('请输入 JSON 数组：最外层必须是数组');
      const rows=[],texts=[];
      for(let idx=0;idx<root.items.length;idx++){
        const text=compact(root.items[idx]);
        texts.push(text);
        rows.push({rowId:'L'+String(idx+1).padStart(5,'0'),pos:idx+1,kind:root.items[idx].kind,chars:text.length,preview:utf16Slice(text,80),text:text});
      }
      let raw='JSON → JSON Lines（'+root.items.length+' 行）';
      if(texts.length)raw+='\n'+texts.join('\n');
      if(raw.length>OUTPUT_LIMIT)return fail(OUTPUT);
      const stats={status:'ok',dir:'toLines',records:root.items.length,physicalLines:0,blankLines:0,nodes:counter.nodes,objects:counter.objects,arrays:counter.arrays,arrayElements:counter.arrayElements,unsafeNumbers:counter.unsafeNumbers,overflowNumbers:counter.overflowNumbers,inputChars:inputChars,outputChars:raw.length,duplicateMembers:0,truncated:false,limits:limits};
      const result=new String(raw);result.__xnJsonl={dir:'toLines',stats:stats,rows:rows};return result;
    }
    const lines=source.split(/\r\n|\n|\r/);
    if(lines.length>1&&lines[lines.length-1]==='')lines.pop();
    const physicalLines=lines.length,counter=newCounter(),values=[],rows=[];let blankLines=0;
    for(let li=0;li<lines.length;li++){
      const line=lines[li],lineno=li+1;
      if(/^[\t\r\n ]*$/.test(line)){blankLines++;continue;}
      let value;
      try{lexicalDepth(line);}catch(e){return fail('第 '+lineno+' 行解析失败：'+DEPTH);}
      try{value=makeParser(line);}
      catch(e){return fail('第 '+lineno+' 行解析失败：JSON 语法不正确，请检查双引号、逗号和括号；例如 {"a":1}');}
      try{scan(value,1,counter);}
      catch(e){
        if(e&&e.__code==='duplicate')return fail('第 '+lineno+' 行解析失败：'+DUP);
        if(e&&e.__code==='depth')return fail('第 '+lineno+' 行解析失败：'+DEPTH);
        if(e&&e.__code==='nodes')return fail(NODES);
        if(e&&e.__code==='arrayElements')return fail(ARR);
        return fail('第 '+lineno+' 行解析失败：JSON 语法不正确，请检查双引号、逗号和括号；例如 {"a":1}');
      }
      const text=compact(value);
      values.push(value);
      rows.push({rowId:'L'+String(rows.length+1).padStart(5,'0'),pos:lineno,kind:value.kind,chars:text.length,preview:utf16Slice(text,80),text:text});
    }
    if(!rows.length)return fail(EMPTY);
    const raw='JSON Lines → JSON（'+rows.length+' 项）\n'+pretty({kind:'array',items:values},0);
    if(raw.length>OUTPUT_LIMIT)return fail(OUTPUT);
    const stats={status:'ok',dir:'toArray',records:rows.length,physicalLines:physicalLines,blankLines:blankLines,nodes:counter.nodes,objects:counter.objects,arrays:counter.arrays,arrayElements:counter.arrayElements,unsafeNumbers:counter.unsafeNumbers,overflowNumbers:counter.overflowNumbers,inputChars:inputChars,outputChars:raw.length,duplicateMembers:0,truncated:false,limits:limits};
    const result=new String(raw);result.__xnJsonl={dir:'toArray',stats:stats,rows:rows};return result;
  }catch(e){
    return fail('转换失败：当前输入超出浏览器处理能力，请减少嵌套、节点或记录数后重试');
  }
}
function jxToCsv(s,options){
  const opts=options&&typeof options==="object"?options:{};
  const arrayMode=opts.arrayMode==="index"?"index":"json";
  const formulaMode=opts.formulaMode==="off"?"off":"quote";
  const INPUT_LIMIT=2000000,DEPTH_LIMIT=10000,NODE_LIMIT=100000,OUTPUT_LIMIT=2000000;
  const fail=(message)=>{const e=new String(message);e.__xnError=1;e.__xnField="value";return e};
  const text=String(s==null?"":s);
  if(text.length>INPUT_LIMIT)return fail("JSON 输入过大：最多支持 2000000 个字符，请减少数据后重试");
  if(!text.replace(/^\uFEFF/,"").trim())return fail("JSON 输入为空：请粘贴对象或对象数组");
  let root;
  try{root=JSON.parse(text.charCodeAt(0)===0xFEFF?text.slice(1):text)}
  catch(e){
    let where="";
    const match=String(e&&e.message||"").match(/position\s+(\d+)/i);
    if(match){const at=Math.max(0,Math.min(text.length,Number(match[1])));let line=1,last=0;for(let i=0;i<at;i++){if(text[i]==="\n"){line++;last=i+1}else if(text[i]==="\r"&&text[i+1]!=="\n"){line++;last=i+1}}where="（约第 "+line+" 行，第 "+(at-last+1)+" 列）"}
    return fail("JSON 格式错误：请检查逗号、引号和括号"+where);
  }
  const isObject=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
  if(root===null||typeof root!=="object")return fail("需要对象或对象数组：根节点应为一个对象，或由对象组成的数组");
  if(Array.isArray(root)&&root.length===0)return special("(空数组)",0,0,0);
  if(isObject(root)&&Object.keys(root).length===0)return special("(空对象)",0,0,0);
  const rows=Array.isArray(root)?root:[root];
  if(rows.some(row=>!isObject(row)))return fail("需要对象或对象数组：数组中的每一项都必须是普通对象，不能是 null、数组、数字或字符串");
  let nodes=0;
  const scanStack=[{v:root,d:1}];
  while(scanStack.length){
    const f=scanStack.pop();nodes++;
    if(nodes>NODE_LIMIT)return fail("JSON 节点过多：最多支持 100000 个节点，请减少数据后重试");
    if(f.d>DEPTH_LIMIT)return fail("JSON 嵌套过深：最多支持 10000 层，请减少层级后重试");
    const v=f.v;
    if(typeof v==="number"&&!Number.isFinite(v))return fail("JSON 包含非有限数值：请移除 1e400 等超出 JS 有限范围的数字");
    if(v&&typeof v==="object")for(const k of Object.keys(v))scanStack.push({v:v[k],d:f.d+1});
  }
  function special(message,dataRows,columns,guarded){
    const out=new String(message);
    out.__xnCsvTable={dataRows,columns,formulaGuarded:guarded,truncatedRows:0,truncatedColumns:0,header:[],rows:[],special:message};
    return out;
  }
  const seen=new Set(),header=[],rowValues=[];
  let formulaGuarded=0,headerPathChars=0;
  function childPath(parent,key){return {parent,key,index:null}}
  function childIndex(parent,index){return {parent,key:null,index}}
  function materializePath(frame){
    if(!frame)return "";
    if(frame.materialized!=null)return frame.materialized;
    const chain=[];let f=frame;
    while(f&&f.materialized==null){chain.push(f);f=f.parent}
    let parent=f?f.materialized:"";
    for(let i=chain.length-1;i>=0;i--){const cur=chain[i];if(cur.index!==null)cur.materialized=parent+"["+cur.index+"]";else{const k=cur.key,simple=/^[^.[\]"\\\r\n]+$/.test(k);cur.materialized=simple?(parent?parent+".":"")+k:parent+"["+JSON.stringify(k)+"]"}parent=cur.materialized}
    return frame.materialized;
  }
  function guardString(v){if(formulaMode==="quote"&&/^[=+\-@\t\r\0]/.test(v)){formulaGuarded++;return "'"+v}return v}
  for(const row of rows){
    const values=new Map(),pending=new Set();let pendingChars=0,pathBudgetExceeded=false;
    const store=(p,v)=>{const path=materializePath(p);if(!seen.has(path)&&!pending.has(path)){pending.add(path);pendingChars+=path.length;if(headerPathChars+pendingChars>4000000){pathBudgetExceeded=true;return}}values.set(path,v)};
    const stack=[{v:row,p:null,d:0,root:true}];
    while(stack.length){
      if(pathBudgetExceeded)break;
      const f=stack.pop(),v=f.v,p=f.p;
      if(!f.root&&v===null){store(p,"");continue}
      if(!f.root&&Array.isArray(v)){
        if(arrayMode==="json"||v.length===0){try{store(p,JSON.stringify(v))}catch(e){return fail("CSV 生成失败：数组嵌套过深或资源不足，请减少层级后重试")}continue}
        for(let i=v.length-1;i>=0;i--)stack.push({v:v[i],p:childIndex(p,i),d:f.d+1});
        continue;
      }
      if(v&&typeof v==="object"&&!Array.isArray(v)){
        const keys=Object.keys(v);
        if(!f.root&&!keys.length){store(p,"{}");continue}
        for(let i=keys.length-1;i>=0;i--){const k=keys[i];stack.push({v:v[k],p:childPath(p,k),d:f.d+1})}
        continue;
      }
      if(!f.root)store(p,typeof v==="string"?guardString(v):String(v));
    }
    if(pathBudgetExceeded)return fail("CSV 表头路径过长：唯一表头累计超过 4000000 个字符，请缩短键名或减少嵌套");
    for(const k of pending){seen.add(k);header.push(k);headerPathChars+=k.length}
    rowValues.push(values);
    if(header.length>NODE_LIMIT)return fail("CSV 列过多：最多支持 100000 个节点");
    if(rowValues.length*header.length>NODE_LIMIT*4)return fail("CSV 输出过大：行数 × 列数超过 400000 个单元格，请减少数据或字段");
  }
  if(!header.length)return special("(没有可导出的字段)",rows.length,0,0);
  const rawHeader=header.slice();
  if(formulaMode==="quote")for(let i=0;i<header.length;i++)if(/^[=+\-@\t\r\0]/.test(header[i])){header[i]="'"+header[i];formulaGuarded++}
  function csvCell(v){const text=String(v==null?"":v);return /[",\n\r]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text}
  const lines=[],outputLength={value:0};
  function appendLine(cells){const encoded=cells.map(csvCell);const line=encoded.length===1&&encoded[0]===""?'""':encoded.join(",");outputLength.value+=line.length+(lines.length?1:0);if(outputLength.value>OUTPUT_LIMIT)throw new Error("CSV_OUTPUT_LIMIT");lines.push(line)}
  try{
    appendLine(header);
    for(const values of rowValues)appendLine(rawHeader.map(h=>values.has(h)?values.get(h):""));
  }catch(e){if(String(e&&e.message)==="CSV_OUTPUT_LIMIT")return fail("CSV 结果过大：最多支持 2000000 个字符，请减少数据或缩短字段");return fail("CSV 生成失败：JSON 嵌套过深或资源不足，请减少层级后重试")}
  const raw=lines.join("\n"),out=new String(raw);
  const previewHeader=header.slice(0,20);
  const previewRows=rowValues.slice(0,50).map(values=>rawHeader.slice(0,20).map(h=>values.has(h)?values.get(h):""));
  out.__xnCsvTable={dataRows:rowValues.length,columns:header.length,formulaGuarded,truncatedRows:Math.max(0,rowValues.length-50),truncatedColumns:Math.max(0,header.length-20),header:previewHeader,rows:previewRows,special:""};
  return out;
}
function csvToJx(s,options){
  const opts=options&&typeof options==="object"?options:{};
  const types=opts.types==="text"?"text":"infer",duplicates=opts.duplicates==="error"?"error":"suffix";
  const INPUT_LIMIT=2000000,ROWS_LIMIT=100000,CELLS_LIMIT=400000,OUTPUT_LIMIT=2000000;
  const fail=(message,line,column)=>{const e=new String(message+(line?`（约第 ${line} 行${column?`，第 ${column} 列`:""}）`:""));e.__xnError=1;e.__xnField="value";return e};
  const text=String(s==null?"":s);
  if(text.length>INPUT_LIMIT)return fail("CSV 输入过大：最多支持 2000000 个字符，请减少数据");
  const input=text.charCodeAt(0)===0xFEFF?text.slice(1):text;
  if(!input.replace(/[ \t\r\n]/g,""))return fail("CSV 输入为空：请粘贴首行表头和至少一行数据");
  const trimAscii=v=>v.replace(/^[ \t]+|[ \t]+$/g,"");
  const records=[];let row=[],chars="",quoted=false,inQuotes=false,afterQuote=false,dirty=false;
  let line=1,column=1,quoteLine=1,quoteColumn=1;
  function finishField(){row.push({value:quoted?chars:trimAscii(chars),quoted});chars="";quoted=false;afterQuote=false}
  function isBlankRecord(){return row.length===1&&!row[0].quoted&&row[0].value===""}
  function endRecord(){finishField();if(row.length&&!isBlankRecord())records.push({cells:row,line});row=[];dirty=false}
  function consumeNewline(i){if(input[i]==="\r"&&input[i+1]==="\n"){line++;column=1;return 2}line++;column=1;return 1}
  let i=0;
  try{
    while(i<input.length){
      const c=input[i];
      if(inQuotes){
        dirty=true;
        if(c==='"'){
          if(input[i+1]==='"'){chars+='"';i+=2;column+=2;continue}
          inQuotes=false;afterQuote=true;i++;column++;continue;
        }
        if(c==="\r"&&input[i+1]==="\n")chars+="\r\n";else chars+=c;
        if(c==="\n"||c==="\r"){const step=consumeNewline(i);i+=step}else{i++;column++}
        continue;
      }
      if(afterQuote){
        if(c===","){finishField();dirty=true;i++;column++;continue}
        if(c==="\n"||c==="\r"){endRecord();const step=consumeNewline(i);i+=step;continue}
        return fail("CSV 格式错误：闭合引号后只能是逗号或记录结束",line,column);
      }
      if(c==='"'&&chars===""){
        inQuotes=true;quoted=true;dirty=true;quoteLine=line;quoteColumn=column;i++;column++;continue;
      }
      if(c==='"')return fail("CSV 格式错误：未引用字段中不能出现双引号",line,column);
      if(c===","){finishField();dirty=true;i++;column++;continue}
      if(c==="\n"||c==="\r"){endRecord();const step=consumeNewline(i);i+=step;continue}
      chars+=c;dirty=true;i++;column++;
    }
    if(inQuotes)return fail("CSV 格式错误：存在未闭合的双引号",quoteLine,quoteColumn);
    if(dirty||row.length||chars||afterQuote){endRecord()}
  }catch(e){return fail("CSV 格式错误：记录无法解析，请检查引号和分隔符",line,column)}
  if(!records.length)return fail("需要表头和至少一行数据：请保留首行表头，并添加至少一条数据");
  const bases=records[0].cells.map((cell,index)=>trimAscii(cell.value)||`column_${index+1}`);
  if(duplicates==="error"){
    const seen=new Set();
    for(let i=0;i<bases.length;i++){if(seen.has(bases[i]))return fail(`重复表头：${bases[i]}（第 ${i+1} 列）`,records[0].line,i+1);seen.add(bases[i])}
  }
  const reserved=new Set(bases),used=new Set(),headers=[],renamed=[],suffixCursor=new Map();
  for(let i=0;i<bases.length;i++){
    const base=bases[i];let name=base;
    if(used.has(name)){
      let n=suffixCursor.get(base)||2;
      while(used.has(`${base}_${n}`)||(reserved.has(`${base}_${n}`)&&!used.has(`${base}_${n}`)))n++;
      suffixCursor.set(base,n+1);
      name=`${base}_${n}`;renamed.push({index:i,from:base,to:name});
    }
    used.add(name);headers.push(name);
  }
  if(records.length<2)return fail("需要表头和至少一行数据：请保留首行表头，并添加至少一条数据",1,1);
  if(records.length-1>ROWS_LIMIT)return fail("CSV 记录过多：最多支持 100000 条数据记录");
  let totalCells=headers.length;for(let ri=1;ri<records.length;ri++)totalCells+=Math.max(records[ri].cells.length,headers.length);
  if(totalCells>CELLS_LIMIT)return fail("CSV 单元格过多：表头与数据行合计最多支持 400000 个单元格");
  const numberRe=/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?$/;
  const stats={numbers:0,booleans:0,nulls:0,strings:0,largeNumbers:0};
  function cellValue(cell,missing){
    if(missing)return {value:null,kind:"null"};
    const value=cell.value;
    if(!cell.quoted&&value==="")return {value:null,kind:"null"};
    if(cell.quoted||types==="text")return {value,kind:"string"};
    if(value==="true")return {value:true,kind:"boolean"};
    if(value==="false")return {value:false,kind:"boolean"};
    if(numberRe.test(value)){
      const number=Number(value);
      if(Number.isFinite(number)){
        if(Number.isInteger(number)&&!Number.isSafeInteger(number))return {value,kind:"largeNumber"};
        return {value:number,kind:"number"};
      }
      return {value,kind:"largeNumber"};
    }
    return {value,kind:"string"};
  }
  const rows=[];
  for(let ri=1;ri<records.length;ri++){
    const record=records[ri].cells,physical=records[ri].line;
    if(record.length>headers.length)return fail(`CSV 行列数不匹配：第 ${ri} 条数据记录有 ${record.length} 列，表头为 ${headers.length} 列`,physical,headers.length+1);
    const obj={};
    for(let hi=0;hi<headers.length;hi++){
      const cell=record[hi]||{value:"",quoted:false},missing=!record[hi];
      const converted=cellValue(cell,missing),value=converted.value;
      if(converted.kind==="number")stats.numbers++;else if(converted.kind==="boolean")stats.booleans++;else if(converted.kind==="null")stats.nulls++;else if(converted.kind==="largeNumber")stats.largeNumbers++;else stats.strings++;
      Object.defineProperty(obj,headers[hi],{value,enumerable:true,writable:true,configurable:true});
    }
    rows.push(obj);
  }
  let raw;
  try{raw=JSON.stringify(rows,null,2)}catch(e){return fail("JSON 结果生成失败：资源不足或结果过大，请减少数据后重试")}
  if(raw.length>OUTPUT_LIMIT)return fail("JSON 结果过大：最多支持 2000000 个字符，请减少记录或字段");
  const out=new String(raw);
  out.__xnJsonTable={dataRows:rows.length,columns:headers.length,headers,renamed,stats};
  return out;
}
function jxTree(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=10000,DEPTH_LIMIT=256,OUTPUT_LIMIT=2000000,PATH_LIMIT=1000000;
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('JSON 输入为空：请粘贴对象、数组或标量，例如 {"a":1}');
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const n=s.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
  let i=0,duplicateExtra=0,duplicateGroups=0,pathChars=0;
  const syntax=(detail,pos=i)=>{
    const before=s.slice(0,pos),breaks=before.match(/\r\n|\r|\n/g)||[];
    const line=breaks.length+1,last=Math.max(before.lastIndexOf('\n'),before.lastIndexOf('\r'));
    const column=pos-last;
    const e=new Error('JSON 解析失败：第 '+line+' 行第 '+column+' 列，'+detail);e.__treeCode='syntax';throw e;
  };
  const resource=(code,message)=>{const e=new Error(message);e.__treeCode=code;throw e};
  const ws=()=>{while(i<n&&(s[i]===' '||s[i]==='\t'||s[i]==='\r'||s[i]==='\n'))i++};
  const quote=v=>JSON.stringify(v);
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  function parseString(){
    const start=i;i++;let out='';
    while(i<n){
      const ch=s[i],code=s.charCodeAt(i);
      if(ch==='"'){i++;return out}
      if(code<0x20)syntax('字符串中存在未转义控制字符');
      if(ch!=='\\'){out+=ch;i++;continue}
      i++;if(i>=n)syntax('字符串转义未完成',start);
      const esc=s[i];i++;
      const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
      if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}
      if(esc!=='u')syntax('非法字符串转义');
      if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(s.slice(i,i+4)))syntax('\\u 后需要四位十六进制数字');
      const unit=parseInt(s.slice(i,i+4),16);i+=4;
      if(unit>=0xD800&&unit<=0xDBFF&&s.slice(i,i+2)==='\\u'&&i+6<=n&&/^[0-9a-fA-F]{4}$/.test(s.slice(i+2,i+6))){
        const low=parseInt(s.slice(i+2,i+6),16);
        if(low>=0xDC00&&low<=0xDFFF){out+=String.fromCharCode(unit,low);i+=6;continue}
      }
      out+=String.fromCharCode(unit);
    }
    syntax('字符串未闭合',start);
  }
  function parseValue(depth,key,index,parent,pathLength){
    if(depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：节点 depth 最多支持 256（根为 0），请减少嵌套后重试');
    if(nodes.length>=NODE_LIMIT)resource('nodes','JSON 节点过多：最多支持 10000 个节点');
    pathChars+=pathLength;
    if(pathChars>PATH_LIMIT)resource('path','结构树过大：节点路径总量最多支持 1000000 个 UTF-16 码元，请缩短键或减少同级节点');
    const node={id:nodes.length,parent,depth,kind:null,key,index,path:null,pathLength,label:'',value:null,valueText:'',
      childCount:0,children:[],memberIndex:1,duplicate:false,numberRaw:null,numberFinite:null,numberUnsafe:null};
    nodes.push(node);ws();if(i>=n)syntax('此处需要 JSON 值');
    const ch=s[i];
    if(ch==='{'){
      node.kind='object';i++;ws();if(s[i]==='}'){i++;return node}
      const seen=Object.create(null);
      while(true){
        ws();if(i>=n)syntax('对象未闭合');if(s[i]!=='"')syntax('对象成员名必须是双引号字符串');
        const childKey=parseString(),has=Object.prototype.hasOwnProperty.call(seen,childKey);
        const occurrence=has?seen[childKey]+1:1;seen[childKey]=occurrence;
        if(occurrence>1){duplicateExtra++;if(occurrence===2)duplicateGroups++}
        ws();if(i>=n||s[i]!==':')syntax('成员名后需要冒号');i++;
        const child=parseValue(depth+1,childKey,null,node.id,pathLength+2+quote(childKey).length);
        child.memberIndex=occurrence;child.duplicate=occurrence>1;node.children.push(child.id);ws();
        if(i>=n)syntax('对象未闭合');const sep=s[i];
        if(sep==='}'){i++;return node}
        if(sep!==',')syntax('对象成员之间需要逗号');i++;ws();
        if(s[i]==='}')syntax('对象不允许尾逗号');
      }
    }
    if(ch==='['){
      node.kind='array';i++;ws();if(s[i]===']'){i++;return node}
      let childIndex=0;
      while(true){
        const child=parseValue(depth+1,null,childIndex,node.id,pathLength+2+String(childIndex).length);
        node.children.push(child.id);childIndex++;ws();
        if(i>=n)syntax('数组未闭合');const sep=s[i];
        if(sep===']'){i++;return node}
        if(sep!==',')syntax('数组元素之间需要逗号');i++;ws();
        if(s[i]===']')syntax('数组不允许尾逗号');
      }
    }
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(s.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}
    if(s.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}
    if(s.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(s);
    if(m){
      const lexeme=m[0];i=numberRe.lastIndex;const num=Number(lexeme),finite=Number.isFinite(num);
      node.kind='number';node.value=lexeme;node.numberRaw=lexeme;node.numberFinite=finite;
      node.numberUnsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);return node;
    }
    syntax('无法识别的 JSON 值');
  }
  try{
    if(s.charCodeAt(0)===0xFEFF)i++;
    ws();const root=parseValue(0,null,null,null,1);ws();if(i!==n)syntax('根值之后存在多余内容');
    const lines=[];let objects=0,arrays=0,primitives=0,maxDepth=0,unsafeNumbers=0,overflowNumbers=0;
    for(const node of nodes){
      if(node.parent===null)node.path='$';
      else{const parent=nodes[node.parent];node.path=parent.path+(node.key!==null?'['+quote(node.key)+']':'['+node.index+']')}
      maxDepth=Math.max(maxDepth,node.depth);
      const label=node.parent===null?'(root)':(node.key!==null?(ident.test(node.key)?node.key:quote(node.key)):'['+node.index+']');
      node.label=label;
      if(node.kind==='object'){objects++;node.valueText='';lines.push('  '.repeat(node.depth)+label+' {object '+node.children.length+'}')}
      else if(node.kind==='array'){arrays++;node.valueText='';lines.push('  '.repeat(node.depth)+label+' [array '+node.children.length+']')}
      else{
        primitives++;let valueText;
        if(node.kind==='string')valueText=JSON.stringify(node.value);
        else if(node.kind==='number'){valueText=node.numberRaw;if(node.numberUnsafe)unsafeNumbers++;if(!node.numberFinite)overflowNumbers++}
        else if(node.kind==='null')valueText='null';else valueText=node.value?'true':'false';
        node.valueText=valueText;lines.push('  '.repeat(node.depth)+label+' : '+node.kind+' = '+valueText);
      }
      node.childCount=node.children.length;
    }
    const raw=lines.join('\n')+'\n\n共 '+nodes.length+' 行结构';
    if(raw.length>OUTPUT_LIMIT)resource('output','结构树过大：最多支持 2000000 个输出字符，请减少节点或缩短键/值');
    const stats={rootType:root.kind,nodes:nodes.length,objects,arrays,primitives,maxDepth,
      duplicateKeys:duplicateExtra,duplicateGroups,unsafeNumbers,overflowNumbers,pathChars,truncated:false,
      limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,output:OUTPUT_LIMIT,path:PATH_LIMIT}};
    const out=new String(raw);out.__xnJsonTree={stats,rows:nodes};return out;
  }catch(e){
    if(e&&e.__treeCode&&e.message)return fail(e.message);
    return fail('结构生成失败：当前 JSON 超出浏览器处理能力，请减少嵌套或节点后重试');
  }
}
// ===== JSON 扩展（扁平化 / 还原 / Schema 生成）=====
function jxFlatten(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,LEAF_LIMIT=20000,PATH_LIMIT=1000000,OUTPUT_LIMIT=2000000;
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('JSON 输入为空：请粘贴对象、数组或标量');
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const n=s.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
  let i=0,pathChars=0,duplicateExtra=0,duplicateGroups=0;
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  const syntax=(detail,pos=i)=>{const before=s.slice(0,pos),breaks=before.match(/\r\n|\r|\n/g)||[];const line=breaks.length+1,last=Math.max(before.lastIndexOf('\n'),before.lastIndexOf('\r'));const e=new Error('解析失败：第 '+line+' 行第 '+(pos-last)+' 列，'+detail);e.__flatCode='syntax';throw e};
  const resource=(code,message)=>{const e=new Error(message);e.__flatCode=code;throw e};
  const ws=()=>{while(i<n&&(s[i]===' '||s[i]==='\t'||s[i]==='\r'||s[i]==='\n'))i++};
  function parseString(){
    const start=i;i++;let out='';
    const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    while(i<n){
      const ch=s[i],code=s.charCodeAt(i);
      if(ch==='"'){i++;return out}
      if(code<0x20)syntax('字符串中存在未转义控制字符');
      if(ch!=='\\'){out+=ch;i++;continue}
      i++;if(i>=n)syntax('字符串转义未完成',start);const esc=s[i];i++;
      if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}
      if(esc!=='u')syntax('非法字符串转义');
      if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(s.slice(i,i+4)))syntax('\\u 后需要四位十六进制数字');
      const unit=parseInt(s.slice(i,i+4),16);i+=4;out+=String.fromCharCode(unit);
    }
    syntax('字符串未闭合',start);
  }
  function parseValue(depth,key,index,path,parent,pathLength){
    if(depth>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：节点 depth 最多支持 256（根为 0）');
    if(nodes.length>=NODE_LIMIT)resource('nodes','JSON 节点过多：最多支持 40000 个节点');
    pathChars+=pathLength;if(pathChars>PATH_LIMIT)resource('path','扁平化路径总量过大：所有节点路径合计最多 1000000 个 UTF-16 码元');
    const node={id:nodes.length,parent,depth,kind:null,key,index,path,pathLength,children:[],value:null,numberRaw:null,numberFinite:null,numberUnsafe:null,memberIndex:1,duplicate:false};
    nodes.push(node);ws();if(i>=n)syntax('此处需要 JSON 值');const ch=s[i];
    if(ch==='{'){
      node.kind='object';i++;ws();if(s[i]==='}'){i++;return node}
      const seen=Object.create(null);
      while(true){
        ws();if(i>=n)syntax('对象未闭合');if(s[i]!=='"')syntax('对象成员名必须是双引号字符串');
        const childKey=parseString(),has=Object.prototype.hasOwnProperty.call(seen,childKey),occurrence=has?seen[childKey]+1:1;
        seen[childKey]=occurrence;if(occurrence>1){duplicateExtra++;if(occurrence===2)duplicateGroups++}
        ws();if(i>=n||s[i]!==':')syntax('成员名后需要冒号');i++;
        const segment=ident.test(childKey)?'.'+childKey:'['+JSON.stringify(childKey)+']';
        const child=parseValue(depth+1,childKey,null,path+segment,node.id,pathLength+segment.length);
        child.memberIndex=occurrence;child.duplicate=occurrence>1;node.children.push(child.id);ws();
        if(i>=n)syntax('对象未闭合');const sep=s[i];if(sep==='}'){i++;return node}
        if(sep!==',')syntax('对象成员之间需要逗号');i++;ws();if(s[i]==='}')syntax('对象不允许尾逗号');
      }
    }
    if(ch==='['){
      node.kind='array';i++;ws();if(s[i]===']'){i++;return node}let childIndex=0;
      while(true){
        const segment='['+childIndex+']';
        const child=parseValue(depth+1,null,childIndex,path+segment,node.id,pathLength+segment.length);
        node.children.push(child.id);childIndex++;ws();if(i>=n)syntax('数组未闭合');const sep=s[i];
        if(sep===']'){i++;return node}if(sep!==',')syntax('数组元素之间需要逗号');i++;ws();if(s[i]===']')syntax('数组不允许尾逗号');
      }
    }
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(s.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}
    if(s.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}
    if(s.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(s);
    if(m){const lexeme=m[0];i=numberRe.lastIndex;const num=Number(lexeme),finite=Number.isFinite(num);
      if(i<n&&( /[A-Za-z_]/.test(s[i])||s[i]==='.'))syntax('数字文法无效');
      node.kind='number';node.value=lexeme;node.numberRaw=lexeme;node.numberFinite=finite;
      node.numberUnsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);return node}
    syntax('无法识别的 JSON 值');
  }
  try{
    if(s.charCodeAt(0)===0xFEFF)i++;ws();const root=parseValue(0,null,null,'$',null,1);ws();if(i!==n)syntax('根值之后存在多余内容');
    const leaves=[];let unsafeNumbers=0,overflowNumbers=0;
    function walk(node,inheritedDuplicate=false,inheritedIndex=1){
      const activeDuplicate=inheritedDuplicate||node.duplicate;
      const activeIndex=node.duplicate?node.memberIndex:inheritedIndex;
      if(node.kind==='object'&&node.children.length||node.kind==='array'&&node.children.length){node.children.forEach(id=>walk(nodes[id],activeDuplicate,activeIndex));return}
      let path=node.path;
      if(path==='$')path='$';else if(path.startsWith('$.'))path=path.slice(2);else path=path.slice(1);
      let valueText;
      if(node.kind==='object')valueText='{}';else if(node.kind==='array')valueText='[]';
      else if(node.kind==='string')valueText=JSON.stringify(node.value);else if(node.kind==='number')valueText=node.numberRaw;
      else if(node.kind==='boolean')valueText=node.value?'true':'false';else valueText='null';
      if(node.numberUnsafe)unsafeNumbers++;if(node.numberFinite===false)overflowNumbers++;
      if(leaves.length>=LEAF_LIMIT)resource('leaves','扁平叶子过多：最多支持 20000 个');
      leaves.push({path,valueText,kind:node.kind,sourceNode:node.id,duplicate:activeDuplicate,memberIndex:activeIndex,
        numberRaw:node.numberRaw,numberFinite:node.numberFinite,numberUnsafe:node.numberUnsafe});
    }
    walk(root);
    const seen=new Map();
    for(const leaf of leaves){if(seen.has(leaf.path))resource('collision','扁平化路径冲突：'+leaf.path+' 对应多个值；请改用无歧义的唯一键或先重命名');seen.set(leaf.path,leaf.sourceNode)}
    const isIndex=p=>/^(?:0|[1-9][0-9]*)$/.test(p)&&Number(p)<4294967295;
    const ordered=leaves.map((leaf,index)=>({leaf,index})).sort((a,b)=>{
      const ai=isIndex(a.leaf.path),bi=isIndex(b.leaf.path);
      if(ai&&bi)return Number(a.leaf.path)-Number(b.leaf.path);if(ai)return -1;if(bi)return 1;return a.index-b.index;
    });
    const lines=['{'];ordered.forEach((entry,index)=>{const leaf=entry.leaf;lines.push('  '+JSON.stringify(leaf.path)+': '+leaf.valueText+(index+1<ordered.length?',':''))});lines.push('}');
    const raw=lines.join('\n')+'\n\n共 '+leaves.length+' 个叶子';
    if(raw.length>OUTPUT_LIMIT)resource('output','扁平化结果过大：最多支持 2000000 个输出字符');
    const stats={nodes:nodes.length,leaves:leaves.length,pathChars,duplicateKeys:duplicateExtra,duplicateGroups,unsafeNumbers,overflowNumbers,truncated:false,
      limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,leaves:LEAF_LIMIT,path:PATH_LIMIT,output:OUTPUT_LIMIT}};
    const out=new String(raw);out.__xnFlat={stats,leaves};return out;
  }catch(e){if(e&&e.__flatCode&&e.message)return fail(e.message);return fail('扁平化失败：当前 JSON 超出浏览器处理能力，请减少嵌套、节点或路径长度后重试')}
}
function jxUnflatten(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,MEMBER_LIMIT=20000,SEGMENT_LIMIT=40000,PATH_LIMIT=1000000,OUTPUT_LIMIT=2000000;
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('JSON 输入为空：请粘贴扁平对象，例如 {"a.b":1}');
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const n=s.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
  let i=0,pathChars=0,pathSegments=0,inputArrays=0,unsafeNumbers=0,overflowNumbers=0;
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  const syntax=(detail,pos=i)=>{const before=s.slice(0,pos),breaks=before.match(/\r\n|\r|\n/g)||[];const line=breaks.length+1,last=Math.max(before.lastIndexOf('\n'),before.lastIndexOf('\r'));const e=new Error('解析失败：第 '+line+' 行第 '+(pos-last)+' 列，'+detail);e.__unflatCode='syntax';throw e};
  const resource=(code,message)=>{const e=new Error(message);e.__unflatCode=code;throw e};
  const ws=()=>{while(i<n&&(s[i]===' '||s[i]==='\t'||s[i]==='\r'||s[i]==='\n'))i++};
  const normalizeSurrogates=v=>{let out='';for(let j=0;j<v.length;j++){const u=v.charCodeAt(j);if(u>=0xD800&&u<=0xDBFF&&j+1<v.length){const l=v.charCodeAt(j+1);if(l>=0xDC00&&l<=0xDFFF){out+=v[j]+v[j+1];j++;continue}}out+=v[j]}return out};
  function parseString(){
    const start=i;i++;let out='';
    const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    while(i<n){const ch=s[i],code=s.charCodeAt(i);if(ch==='"'){i++;return normalizeSurrogates(out)}if(code<0x20)syntax('字符串中存在未转义控制字符');if(ch!=='\\'){out+=ch;i++;continue}
      i++;if(i>=n)syntax('字符串转义未完成',start);const esc=s[i];i++;if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}if(esc!=='u')syntax('非法字符串转义');
      if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(s.slice(i,i+4)))syntax('\\u 后需要四位十六进制数字');out+=String.fromCharCode(parseInt(s.slice(i,i+4),16));i+=4;}
    syntax('字符串未闭合',start);
  }
  function parseValue(depth,key,index,topLevelObject=false){
    if(nodes.length>=NODE_LIMIT)resource('nodes','JSON 节点过多：最多支持 40000 个节点');
    const node={id:nodes.length,kind:null,key,index,children:[],value:null,numberRaw:null};nodes.push(node);
    ws();if(i>=n)syntax('此处需要 JSON 值');const ch=s[i];
    if(ch==='{'||ch==='['){if(depth>=DEPTH_LIMIT)resource('depth','JSON 嵌套过深：最多支持 256 层，根容器计 1 层，请减少嵌套');if(ch==='[')inputArrays++}
    if(ch==='{'){
      node.kind='object';i++;ws();if(s[i]==='}'){i++;return node}const seen=new Map();
      while(true){ws();if(i>=n)syntax('对象未闭合');if(s[i]!=='"')syntax('对象成员名必须是双引号字符串');const childKey=parseString(),occurrence=(seen.get(childKey)||0)+1;seen.set(childKey,occurrence);
        if(occurrence>1&&!topLevelObject)resource('duplicateMember','JSON 成员重复：嵌套值中同一对象不能出现重复成员：'+childKey.slice(0,120));
        ws();if(i>=n||s[i]!==':')syntax('成员名后需要冒号');i++;const child=parseValue(depth+1,childKey,null,false);child.occurrence=occurrence;node.children.push(child);ws();
        if(i>=n)syntax('对象未闭合');const sep=s[i];if(sep==='}'){i++;return node}if(sep!==',')syntax('对象成员之间需要逗号');i++;ws();if(s[i]==='}')syntax('对象不允许尾逗号');}
    }
    if(ch==='['){
      node.kind='array';i++;ws();if(s[i]===']'){i++;return node}let childIndex=0;
      while(true){const child=parseValue(depth+1,null,childIndex,false);node.children.push(child);childIndex++;ws();if(i>=n)syntax('数组未闭合');const sep=s[i];if(sep===']'){i++;return node}if(sep!==',')syntax('数组元素之间需要逗号');i++;ws();if(s[i]===']')syntax('数组不允许尾逗号');}
    }
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(s.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}if(s.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}if(s.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(s);
    if(m){const lexeme=m[0];i=numberRe.lastIndex;if(i<n&&(/[A-Za-z_]/.test(s[i])||s[i]==='.'))syntax('数字文法无效');const num=Number(lexeme),finite=Number.isFinite(num),unsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);
      node.kind='number';node.numberRaw=lexeme;node.numberFinite=finite;node.numberUnsafe=unsafe;if(unsafe)unsafeNumbers++;if(!finite)overflowNumbers++;return node}
    syntax('无法识别的 JSON 值');
  }
  function parsePath(key){
    if(!key)resource('path','路径格式错误：成员路径不能为空；示例 a.b 或 ["a.b"]');if(key[0]==='.')resource('path','路径格式错误：不能以点号开头；根标记只能是 $. 或 $[');
    if(key==='$'||key.startsWith('$.')||key.startsWith('$['))resource('ambiguousDollar','根标记有歧义：裸 $、$. 和 $[ 不能作为还原路径；字面美元键请写 ["$"]');
    const parts=[];let at=0;
    function readBare(){const start=at;while(at<key.length&&key[at]!=='.'&&key[at]!=='['){if(key[at]===']')resource('path','路径格式错误：对象键中的 ] 必须使用 bracket 引号');at++}if(at===start)resource('path','路径格式错误：点号后缺少对象键；空键请使用 [""]');parts.push({kind:'key',name:key.slice(start,at)})}
    if(key[0]!=='[')readBare();
    while(at<key.length){
      if(key[at]==='.'){at++;readBare();continue}if(key[at]!=='[')resource('path','路径格式错误：路径段后只能使用 .key、["key"] 或 [i]');
      if(key[at+1]==='"'){const start=at+1;at+=2;let escaped=false;while(at<key.length){const c=key[at];if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')break;at++}if(at>=key.length||key[at+1]!==']')resource('path','路径格式错误：对象 bracket 需要 JSON 字符串和 ]；示例 ["a.b"]');let name;try{name=JSON.parse(key.slice(start,at+1))}catch(e){resource('path','路径格式错误：bracket 字符串不是合法 JSON 字符串')}parts.push({kind:'key',name:normalizeSurrogates(name)});at+=2;continue}
      const m=/^\[([0-9]+)\]/.exec(key.slice(at));if(!m)resource('path','路径格式错误：数组下标应为 [0]，对象键应为 ["key"]');const digits=m[1];if(digits.length>1&&digits[0]==='0')resource('path','路径格式错误：数组下标不允许前导零');if(digits.length>10||(digits.length===10&&digits>'4294967294'))resource('path','路径格式错误：数组下标超出范围；最大 4294967294');parts.push({kind:'index',name:Number(digits)});at+=m[0].length;
    }
    if(!parts.length)resource('path','路径格式错误：未识别到有效路径');if(parts.length>DEPTH_LIMIT)resource('depth','JSON 嵌套过深：路径最多 256 段，请减少层级');return parts;
  }
  function normalizedPath(parts){return parts.map((p,pos)=>p.kind==='index'?'['+p.name+']':(pos===0&&p.name==='$'||!ident.test(p.name))?'['+JSON.stringify(p.name)+']':(pos===0?p.name:'.'+p.name)).join('')}
  function makeNode(kind){return{kind,children:new Map(),value:null}}
  function insert(root,parts,value,sourceKey){
    let cur=root;
    for(let pos=0;pos<parts.length;pos++){
      const p=parts[pos],expected=p.kind==='index'?'array':'object';if(cur.kind!==expected)resource('pathType','还原路径冲突：对象键与数组下标不能用于同一容器；成员 '+sourceKey.slice(0,120));const last=pos===parts.length-1;
      if(last){if(cur.children.has(p.name))resource('collision','还原路径冲突：同一路径或重复成员对应多个值；成员 '+sourceKey.slice(0,120));const leaf=makeNode('value');leaf.value=value;cur.children.set(p.name,leaf);return}
      let child=cur.children.get(p.name),nextKind=parts[pos+1].kind==='index'?'array':'object';if(!child){child=makeNode(nextKind);cur.children.set(p.name,child)}else if(child.kind==='value')resource('overlap','还原路径冲突：已有叶子值不能继续展开为对象或数组；成员 '+sourceKey.slice(0,120));else if(child.kind!==nextKind)resource('overlap','还原路径冲突：同一前缀不能同时作为对象和数组；成员 '+sourceKey.slice(0,120));cur=child;
    }
  }
  function validateArrays(node){
    if(node.kind==='value')return;
    if(node.kind==='array'){inputArrays++;const indices=[...node.children.keys()].sort((a,b)=>a-b);let missing=null;if(indices.length&&indices[0]!==0)missing=0;else for(let j=1;j<indices.length;j++)if(indices[j]!==indices[j-1]+1){missing=indices[j-1]+1;break}if(missing!==null)resource('gap','数组索引不连续：缺少下标 ['+missing+']；请补齐从 [0] 开始的所有索引')}
    for(const child of node.children.values())validateArrays(child);
  }
  function orderedEntries(children){const indexed=[],other=[];for(const [k,v] of children){if(typeof k==='string'&&k.length<=10&&/^(?:0|[1-9][0-9]*)$/.test(k)){const num=Number(k);if(num<=4294967294){indexed.push([num,k,v]);continue}}other.push([k,v])}indexed.sort((a,b)=>a[0]-b[0]);return indexed.map(x=>[x[1],x[2]]).concat(other)}
  function quoteKey(k){return JSON.stringify(String(k))}
  function serializeAst(node,level){
    const pad='  '.repeat(level),inner='  '.repeat(level+1);if(node.kind==='number')return node.numberRaw;if(node.kind==='string')return JSON.stringify(node.value);if(node.kind==='boolean')return node.value?'true':'false';if(node.kind==='null')return 'null';
    if(node.kind==='array'){if(!node.children.length)return '[]';return '[\n'+node.children.map(c=>inner+serializeAst(c,level+1)).join(',\n')+'\n'+pad+']'}
    if(!node.children.length)return '{}';return '{\n'+orderedEntries(new Map(node.children.map(c=>[c.key,c]))).map(([k,c])=>inner+quoteKey(k)+': '+serializeAst(c,level+1)).join(',\n')+'\n'+pad+'}';
  }
  function serializeTree(node,level){
    if(node.kind==='value')return serializeAst(node.value,level);const pad='  '.repeat(level),inner='  '.repeat(level+1);
    if(node.kind==='object'){if(!node.children.size)return '{}';return '{\n'+orderedEntries(node.children).map(([k,c])=>inner+quoteKey(k)+': '+serializeTree(c,level+1)).join(',\n')+'\n'+pad+'}'}
    if(!node.children.size)return '[]';return '[\n'+[...node.children.entries()].sort((a,b)=>a[0]-b[0]).map(([,c])=>inner+serializeTree(c,level+1)).join(',\n')+'\n'+pad+']';
  }
  try{
    if(s.charCodeAt(0)===0xFEFF)i++;ws();const rootValue=parseValue(0,null,null,true);ws();if(i!==n)syntax('根值之后存在多余内容');if(rootValue.kind!=='object')return fail('需要扁平对象，如 {"a.b":1}');if(rootValue.children.length>MEMBER_LIMIT)resource('members','还原成员过多：最多支持 20000 个顶层成员');
    const rows=[];let trie=null;
    for(const member of rootValue.children){const key=member.key;pathChars+=key.length;if(pathChars>PATH_LIMIT)resource('pathChars','路径总量过大：成员键合计最多 1000000 个 UTF-16 码元');const parts=parsePath(key);pathSegments+=parts.length;if(pathSegments>SEGMENT_LIMIT)resource('segments','还原路径段过多：合计最多 40000 段');if(!trie)trie=makeNode(parts[0].kind==='index'?'array':'object');const rootKind=parts[0].kind==='index'?'array':'object';if(trie.kind!==rootKind)resource('rootMix','还原路径冲突：不能混用根对象键与根数组下标');insert(trie,parts,member,key);rows.push({sourceKey:key,normalizedPath:normalizedPath(parts),segments:parts.map(p=>({kind:p.kind==='index'?'index':'key',name:p.name})),valueKind:member.kind,status:'ok'})}
    if(!trie)trie=makeNode('object');validateArrays(trie);const raw=serializeTree(trie,0);if(raw.length>OUTPUT_LIMIT)resource('output','还原结果过大：最多支持 2000000 个输出字符');
    const stats={inputMembers:rootValue.children.length,inputNodes:nodes.length,pathSegments,pathChars,arrayCount:inputArrays,unsafeNumbers,overflowNumbers,outputChars:raw.length,rootType:trie.kind,duplicateNestedMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,inputDepth:DEPTH_LIMIT,pathDepth:DEPTH_LIMIT,members:MEMBER_LIMIT,segments:SEGMENT_LIMIT,pathChars:PATH_LIMIT,output:OUTPUT_LIMIT}};const out=new String(raw);out.__xnUnflat={stats,rows};return out;
  }catch(e){if(e&&e.__unflatCode&&e.message)return fail(e.message);return fail('还原失败：当前 JSON 或路径超出浏览器处理能力，请减少嵌套、节点或路径长度后重试')}
}
function jxSchema(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,FIELD_LIMIT=20000,PATH_CHARS_LIMIT=1000000,OUTPUT_LIMIT=2000000;
  const TIP='\n\n提示：由单条样例推断，字段可选性/格式需人工补充';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  if(!s||/^[\t\r\n ]*$/.test(s))return fail('JSON 输入为空：请粘贴样例 JSON');
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const n=s.length,nodes=[],numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
  let i=0,arrayElements=0,unsafeNumbers=0,overflowNumbers=0;
  const syntax=(detail,pos=i)=>{const before=s.slice(0,pos),breaks=before.match(/\r\n|\r|\n/g)||[],line=breaks.length+1,last=Math.max(before.lastIndexOf('\n'),before.lastIndexOf('\r'));const e=new Error('解析失败：第 '+line+' 行第 '+(pos-last)+' 列，'+detail);e.__schemaCode='syntax';throw e};
  const resource=message=>{const e=new Error(message);e.__schemaCode='resource';throw e};
  const ws=()=>{while(i<n&&(s[i]===' '||s[i]==='\t'||s[i]==='\r'||s[i]==='\n'))i++};
  const norm=v=>{let out='';for(let j=0;j<v.length;j++){const u=v.charCodeAt(j);if(u>=0xD800&&u<=0xDBFF&&j+1<v.length){const l=v.charCodeAt(j+1);if(l>=0xDC00&&l<=0xDFFF){out+=v[j]+v[j+1];j++;continue}}out+=v[j]}return out};
  function parseString(){
    const start=i;i++;let out='';const simple={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    while(i<n){const ch=s[i],code=s.charCodeAt(i);if(ch==='"'){i++;return norm(out)}if(code<0x20)syntax('字符串中存在未转义控制字符');if(ch!=='\\'){out+=ch;i++;continue}
      i++;if(i>=n)syntax('字符串转义未完成',start);const esc=s[i];i++;if(Object.prototype.hasOwnProperty.call(simple,esc)){out+=simple[esc];continue}if(esc!=='u')syntax('非法字符串转义');
      if(i+4>n||!/^[0-9a-fA-F]{4}$/.test(s.slice(i,i+4)))syntax('\\u 后需要四位十六进制数字');out+=String.fromCharCode(parseInt(s.slice(i,i+4),16));i+=4}
    syntax('字符串未闭合',start);
  }
  function lexicalDepth(){let depth=0,inStr=false,esc=false;for(let j=0;j<s.length;j++){const c=s[j];if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue}if(c==='"')inStr=true;else if(c==='{'||c==='['){depth++;if(depth>DEPTH_LIMIT)resource('JSON 嵌套过深：最多支持 256 层，根节点计 1 层')}else if(c==='}'||c===']')depth--}}
  function numberKind(raw){
    let mantissa=raw.replace(/^-/,''),exp=0,huge=false;const m=/[eE]([+-]?\d+)$/.exec(mantissa);
    if(m){const text=m[1],sign=text[0]==='-'?-1:1;let digits=text.replace(/^[+-]/,'').replace(/^0+/,'')||'0';if(digits.length>9){huge=true;exp=1000000000}else exp=Number(digits);exp*=sign;mantissa=mantissa.slice(0,m.index)}
    const dot=mantissa.indexOf('.'),whole=dot<0?mantissa:mantissa.slice(0,dot),frac=dot<0?'':mantissa.slice(dot+1),digits=(whole+frac).replace(/^0+/,'')||'0';
    if(/^0+$/.test(digits))return'integer';if(huge)return exp>0?'integer':'number';if(!frac&&exp>=0)return'integer';const scale=frac.length-exp;
    if(scale<=0)return'integer';if(scale>digits.length)return'number';return /^0+$/.test(digits.slice(-scale))?'integer':'number';
  }
  function parseValue(depth,key){
    if(nodes.length>=NODE_LIMIT)resource('JSON 节点过多：最多支持 40000 个');if(depth>DEPTH_LIMIT)resource('JSON 嵌套过深：最多支持 256 层，根节点计 1 层');const node={kind:null,key,children:[],value:null,numberRaw:null};nodes.push(node);ws();if(i>=n)syntax('此处需要 JSON 值');const ch=s[i];
    if(ch==='{'){
      node.kind='object';i++;ws();if(s[i]==='}'){i++;return node}const seen=new Map();
      while(true){ws();if(i>=n)syntax('对象未闭合');if(s[i]!=='"')syntax('对象成员名必须是双引号字符串');const childKey=parseString();if(seen.has(childKey))resource('JSON 成员重复：同一对象不能出现重复成员：'+childKey.slice(0,100));seen.set(childKey,1);ws();if(s[i]!==':')syntax('成员名后需要冒号');i++;const child=parseValue(depth+1,childKey);node.children.push(child);ws();if(s[i]==='}'){i++;return node}if(s[i]!==',')syntax('对象成员之间需要逗号');i++;ws();if(s[i]==='}')syntax('对象不允许尾逗号')}
    }
    if(ch==='['){
      node.kind='array';i++;ws();if(s[i]===']'){i++;return node}
      while(true){const child=parseValue(depth+1,null);node.children.push(child);arrayElements++;if(arrayElements>ARRAY_LIMIT)resource('数组元素过多：合计最多支持 20000 个');ws();if(s[i]===']'){i++;return node}if(s[i]!==',')syntax('数组元素之间需要逗号');i++;ws();if(s[i]===']')syntax('数组不允许尾逗号')}
    }
    if(ch==='"'){node.kind='string';node.value=parseString();return node}
    if(s.startsWith('true',i)){i+=4;node.kind='boolean';node.value=true;return node}if(s.startsWith('false',i)){i+=5;node.kind='boolean';node.value=false;return node}if(s.startsWith('null',i)){i+=4;node.kind='null';node.value=null;return node}
    numberRe.lastIndex=i;const m=numberRe.exec(s);if(m){const raw=m[0];i=numberRe.lastIndex;if(i<n&&(/[A-Za-z_]/.test(s[i])||s[i]==='.'))syntax('数字文法无效');const num=Number(raw),finite=Number.isFinite(num),unsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);node.kind=numberKind(raw)==='integer'?'integer':'number';node.numberRaw=raw;if(unsafe)unsafeNumbers++;if(!finite)overflowNumbers++;return node}
    syntax('无法识别的 JSON 值');
  }
  const ident=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  function pathText(segments){return segments.map((seg,pos)=>seg.kind==='index'?'[]':ident.test(seg.name)&&!(pos===0&&seg.name==='$')?(pos?'.':'')+seg.name:'['+JSON.stringify(seg.name)+']').join('')}
  function infer(values,segments,state){
    const typeSet=[...new Set(values.map(v=>v.kind))].sort();if(typeSet.includes('integer')&&typeSet.includes('number'))typeSet.splice(typeSet.indexOf('integer'),1);
    const nonNull=typeSet.filter(t=>t!=='null');if(nonNull.length>1)state.typeConflictLocations++;if(typeSet.includes('null'))state.nullableLocations++;
    const schema={};if(typeSet.length)schema.type=typeSet.length===1?typeSet[0]:typeSet;
    const objects=values.filter(v=>v.kind==='object');
    if(objects.length){
      state.objectInstances+=objects.length;const order=[],observed=new Map();
      for(const obj of objects){const present=new Set();for(const child of obj.children){const k=child.key;if(!observed.has(k)){observed.set(k,{count:0,values:[]});order.push(k)}if(!present.has(k)){observed.get(k).count++;present.add(k)}observed.get(k).values.push(child)}}
      const props=Object.create(null),required=[];
      for(const k of order){const item=observed.get(k),childSeg=segments.concat([{kind:'key',name:k}]),path=pathText(childSeg);state.pathChars+=path.length;if(state.pathChars>PATH_CHARS_LIMIT)resource('字段路径过大：字段路径合计最多支持 1000000 个字符');const child=infer(item.values,childSeg,state);props[k]=child;const isRequired=item.count===objects.length;if(isRequired)required.push(k);const types=Array.isArray(child.type)?child.type:child.type?[child.type]:[];
        state.rows.push({rowId:'F'+String(state.rows.length+1).padStart(5,'0'),path,segments:childSeg,types,observed:item.count,instances:objects.length,required:isRequired,nullable:types.includes('null')});state.fields++;if(isRequired)state.requiredFields++;else state.optionalFields++}
      schema.properties=props;schema.required=required;
    }
    const arrays=values.filter(v=>v.kind==='array');if(arrays.length){const elements=[];for(const arr of arrays)elements.push(...arr.children);schema.items=elements.length?infer(elements,segments.concat([{kind:'index',name:null}]),state):{}}
    return schema;
  }
  function orderedEntries(obj){
    const indexed=[],other=[];for(const k of Object.keys(obj)){if(k.length<=10&&/^(?:0|[1-9][0-9]*)$/.test(k)){const n=Number(k);if(n<=4294967294){indexed.push([n,k]);continue}}other.push(k)}indexed.sort((a,b)=>a[0]-b[0]);return indexed.map(x=>x[1]).concat(other)
  }
  function serialize(v,level=0){
    const pad='  '.repeat(level),inner='  '.repeat(level+1);
    if(v===null)return'null';if(typeof v==='boolean')return v?'true':'false';if(typeof v==='string')return JSON.stringify(v);if(typeof v==='number')return String(v);
    if(Array.isArray(v)){if(!v.length)return'[]';return'[\n'+v.map(x=>inner+serialize(x,level+1)).join(',\n')+'\n'+pad+']'}
    const keys=orderedEntries(v);if(!keys.length)return'{}';return'{\n'+keys.map(k=>inner+JSON.stringify(k)+': '+serialize(v[k],level+1)).join(',\n')+'\n'+pad+'}'
  }
  try{
    if(s.charCodeAt(0)===0xFEFF)i++;lexicalDepth();ws();const root=parseValue(1,null);ws();if(i!==n)syntax('根值之后存在多余内容');
    const state={rows:[],fields:0,pathChars:0,requiredFields:0,optionalFields:0,objectInstances:0,typeConflictLocations:0,nullableLocations:0};const schema=infer([root],[],state);if(state.fields>FIELD_LIMIT)resource('推断字段过多：最多支持 20000 个唯一字段路径');
    const result=Object.assign(Object.create(null),{$schema:'https://json-schema.org/draft/2020-12/schema'});for(const k of Object.keys(schema))result[k]=schema[k];
    const raw=serialize(result,0)+TIP;if(raw.length>OUTPUT_LIMIT)resource('Schema 结果过大：最多支持 2000000 个输出字符');
    const stats={nodes:nodes.length,objects:nodes.filter(x=>x.kind==='object').length,arrayElements,unsafeNumbers,overflowNumbers,fields:state.fields,pathChars:state.pathChars,requiredFields:state.requiredFields,optionalFields:state.optionalFields,objectInstances:state.objectInstances,typeConflictLocations:state.typeConflictLocations,nullableLocations:state.nullableLocations,outputChars:raw.length,rootType:root.kind,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,fields:FIELD_LIMIT,pathChars:PATH_CHARS_LIMIT,output:OUTPUT_LIMIT}};
    const out=new String(raw);out.__xnSchema={stats,rows:state.rows};return out;
  }catch(e){if(e&&e.__schemaCode&&e.message)return fail(e.message);return fail('Schema 推断失败：当前样例超出浏览器处理能力，请减少嵌套、节点或字段后重试')}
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
function yaml2json(s){
  if(!s.trim())return '粘贴 YAML（映射/列表/标量，支持 # 注释）';
  try{return JSON.stringify(yamlParse(s),null,2)}catch(e){return '解析失败：'+e.message}
}
function yamlDump(v,ind){
  const pad='  '.repeat(ind);
  if(v===null||typeof v!=='object')return pad+(typeof v==='string'?JSON.stringify(v):String(v));
  if(Array.isArray(v))return v.map(x=>pad+'- '+(x&&typeof x==='object'?('\n'+yamlDump(x,ind+1)).trimStart():yamlDump(x,0).trim())).join('\n');
  return Object.keys(v).map(k=>{
    const x=v[k];
    if(x&&typeof x==='object')return pad+k+':\n'+yamlDump(x,ind+1);
    return pad+k+': '+(x===null?'null':(typeof x==='string'?JSON.stringify(x):String(x)));
  }).join('\n');
}
function json2yaml(s){
  let o;try{o=JSON.parse(s)}catch(e){return 'JSON 解析失败：'+e.message}
  return yamlDump(o,0)
}
function yamlFmt(s){
  try{return yamlDump(yamlParse(s),0)}catch(e){return '解析失败：'+e.message}
}
function jsonFlat(s){
  let o;try{o=JSON.parse(s)}catch(e){return 'JSON 解析失败：'+e.message}
  const out={};
  const walk=(v,p)=>{if(v&&typeof v==='object'){for(const k of Object.keys(v))walk(v[k],p?p+'.'+k:k)}else out[p]=v};
  walk(o,'');
  return JSON.stringify(out,null,2)
}
function jsonUnflat(s){
  let o;try{o=JSON.parse(s)}catch(e){return 'JSON 解析失败：'+e.message}
  const out={};
  for(const k of Object.keys(o)){
    const parts=k.split('.');let cur=out;
    for(let i=0;i<parts.length-1;i++){if(typeof cur[parts[i]]!=='object'||cur[parts[i]]===null)cur[parts[i]]={};cur=cur[parts[i]]}
    cur[parts[parts.length-1]]=o[k];
  }
  return JSON.stringify(out,null,2)
}
function jsonMerge(s){
  const p=String(s).split(/\r?\n---\r?\n/);
  if(p.length<2)return '两段 JSON 用单独一行 --- 分隔，后者覆盖前者';
  let a,b;
  try{a=JSON.parse(p[0]);b=JSON.parse(p.slice(1).join('\n---\n'))}catch(e){return 'JSON 解析失败：'+e.message}
  const deep=(x,y)=>{
    if(Array.isArray(x)&&Array.isArray(y))return [...x,...y];
    if(x&&typeof x==='object'&&y&&typeof y==='object'&&!Array.isArray(x)&&!Array.isArray(y)){
      const o={...x};
      for(const k of Object.keys(y))o[k]=k in o?deep(o[k],y[k]):y[k];
      return o;
    }
    return y;
  };
  return '深合并完成\n\n'+JSON.stringify(deep(a,b),null,2)+
    '\n\n提示：对象递归合并、数组拼接、标量以后者为准';
}
function jsonDiff(s){
  const p=String(s).split(/\r?\n---\r?\n/);
  if(p.length<2)return '两段 JSON 用单独一行 --- 分隔（前者旧、后者新）';
  let a,b;
  try{a=JSON.parse(p[0]);b=JSON.parse(p.slice(1).join('\n---\n'))}catch(e){return 'JSON 解析失败：'+e.message}
  const flat=(v,pre,out)=>{
    if(v&&typeof v==='object'&&!Array.isArray(v)){
      const ks=Object.keys(v);
      if(!ks.length)out[pre||'(root)']='{}';
      for(const k of ks)flat(v[k],pre?pre+'.'+k:k,out);
    }else out[pre||'(root)']=Array.isArray(v)?JSON.stringify(v):v;
    return out;
  };
  const A=flat(a,'',{}),B=flat(b,'',{});
  const keys=[...new Set([...Object.keys(A),...Object.keys(B)])].sort();
  const add=[],del=[],chg=[];
  for(const k of keys){
    const ha=Object.prototype.hasOwnProperty.call(A,k),hb=Object.prototype.hasOwnProperty.call(B,k);
    if(!ha)add.push(k+' = '+JSON.stringify(B[k]));
    else if(!hb)del.push(k+' (旧 '+JSON.stringify(A[k])+')');
    else if(JSON.stringify(A[k])!==JSON.stringify(B[k]))chg.push(k+': '+JSON.stringify(A[k])+' → '+JSON.stringify(B[k]));
  }
  const show=(t,arr)=>arr.length?'\n--- '+t+' ('+arr.length+') ---\n'+arr.slice(0,20).join('\n')+(arr.length>20?'\n…':''):'';
  return '新增 '+add.length+'｜删除 '+del.length+'｜变更 '+chg.length+show('新增',add)+show('删除',del)+show('变更',chg);
}
// ===== JSON/YAML 再补充（INI 互转 / Markdown 大纲）=====
function json2ini(s){
  let o;try{o=JSON.parse(String(s))}catch(e){return 'JSON 解析失败：'+e.message}
  if(!o||typeof o!=='object'||Array.isArray(o))return '需要 JSON 对象';
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const val=v=>v===null?'':String(v);
  const lines=[],roots=[];
  for(const k of Object.keys(o)){
    if(isObj(o[k])){
      lines.push('['+k+']');
      for(const kk of Object.keys(o[k]))lines.push(kk+'='+val(o[k][kk]));
      lines.push('');
    }else roots.push(k);
  }
  if(roots.length){
    lines.push('[default]');
    roots.forEach(k=>lines.push(k+'='+val(o[k])));
  }
  return lines.join('\n').trim()+'\n\n节 '+lines.filter(x=>x.startsWith('[')).length+' 个';
}
function ini2json(s){
  const out={};let cur=null;
  for(const raw of String(s).split(/\r?\n/)){
    const l=raw.trim();
    if(!l||l.startsWith(';')||l.startsWith('#'))continue;
    const m=l.match(/^\[(.+)\]$/);
    if(m){out[m[1]]=out[m[1]]||{};cur=out[m[1]];continue}
    const i=l.indexOf('=');
    if(i<1)continue;
    const k=l.slice(0,i).trim(),raw2=l.slice(i+1).trim();
    const v=/^-?\d+$/.test(raw2)?Number(raw2):raw2==='true'?true:raw2==='false'?false:raw2;
    if(cur)cur[k]=v;else out[k]=v;
  }
  return JSON.stringify(out,null,2);
}
function json2md(s){
  let o;try{o=JSON.parse(String(s))}catch(e){return 'JSON 解析失败：'+e.message}
  const lines=[];
  const walk=(v,d)=>{
    const pad='  '.repeat(d);
    if(Array.isArray(v)){
      v.forEach((x,i)=>{
        if(x&&typeof x==='object'){lines.push(pad+'- item '+(i+1));walk(x,d+1)}
        else lines.push(pad+'- '+String(x));
      });
    }else if(v&&typeof v==='object'){
      for(const k of Object.keys(v)){
        const x=v[k];
        if(x&&typeof x==='object'){lines.push(pad+'- **'+k+'**');walk(x,d+1)}
        else lines.push(pad+'- '+k+': '+String(x));
      }
    }else lines.push(pad+'- '+String(v));
  };
  walk(o,0);
  return lines.join('\n');
}
function jsonQuery(s){
  let data;try{data=JSON.parse(String(s))}catch(e){return 'JSON 解析失败：'+e.message}
  const flat=(v,pre,out)=>{
    if(v&&typeof v==='object'&&!Array.isArray(v)){
      const ks=Object.keys(v);
      if(!ks.length)out[pre||'(root)']='';
      for(const k of ks)flat(v[k],pre?pre+'.'+k:k,out);
    }else out[pre||'(root)']=Array.isArray(v)?JSON.stringify(v):v;
    return out;
  };
  const f=flat(data,'',{});
  const keys=Object.keys(f);
  if(!keys.length)return '(空对象)';
  return keys.map(k=>encodeURIComponent(k)+'='+encodeURIComponent(f[k]===null?'':String(f[k]))).join('&');
}
function yamlCheck(s){
  if(!String(s).trim())return '粘贴 YAML（映射/列表/标量）';
  let o;try{o=yamlParse(s)}catch(e){return '✗ 解析失败：'+e.message}
  let keys=0,lists=0,depth=0;
  const walk=(v,d)=>{
    depth=Math.max(depth,d);
    if(Array.isArray(v)){lists++;v.forEach(x=>{if(x&&typeof x==='object')walk(x,d+1)})}
    else if(v&&typeof v==='object'){for(const k of Object.keys(v)){keys++;const x=v[k];if(x&&typeof x==='object')walk(x,d+1)}}
  };
  walk(o,1);
  return '✓ YAML 结构有效\n键 '+keys+'｜列表 '+lists+'｜最大深度 '+depth;
}
function jxEnv(s){
  let o;try{o=JSON.parse(s)}catch(e){return 'JSON 解析失败：'+e.message}
  if(!o||typeof o!=='object'||Array.isArray(o))return '需要 JSON 对象（可嵌套，将扁平化为点号键）';
  const flat={};
  const walk=(v,p)=>{if(v&&typeof v==='object'){for(const k of Object.keys(v))walk(v[k],p?p+'_'+k:k)}else flat[p]=v};
  walk(o,'');
  const key=k=>k.toUpperCase().replace(/[^A-Z0-9_]/g,'_');
  const lines=Object.keys(flat).map(k=>key(k)+'='+(flat[k]===null?'':String(flat[k])));
  return lines.join('\n')+'\n\n共 '+lines.length+' 个变量';
}
function envJx(s){
  const lines=String(s).split(/\r?\n/);
  if(!lines.length)return '粘贴 .env（KEY=VALUE，# 注释）';
  const out={};let n=0;
  lines.forEach(line=>{
    const t=line.trim();
    if(!t||t.startsWith('#'))return;
    const i=t.indexOf('=');if(i<1)return;
    const k=t.slice(0,i).trim();
    let v=t.slice(i+1).trim();
    if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1);
    out[k]=/^-?\d+(\.\d+)?$/.test(v)?Number(v):(v==='true'?true:v==='false'?false:v);
    n++;
  });
  if(!n)return '未解析到变量（格式：KEY=VALUE）';
  return JSON.stringify(out,null,2)+'\n\n共 '+n+' 个变量';
}
function yamlDocs(s){
  const t=String(s);
  if(!t.trim())return '粘贴 YAML，按 --- 拆分多文档';
  const docs=t.split(/^---\s*$/m).map(x=>x.trim()).filter(Boolean);
  if(docs.length<=1)return '未发现多文档分隔（---）\n整份作为 1 个文档，共 '+t.split(/\r?\n/).length+' 行';
  const out=docs.map((d,i)=>{
    let name='(未解析)';
    try{const o=yamlParse(d);name=(o&&typeof o==='object'&&o.name)?String(o.name):(o&&typeof o==='object'?'object '+Object.keys(o).length+' 键':typeof o)}catch(e){}
    return '#'+(i+1)+' '+name+'｜'+d.split(/\r?\n/).length+' 行';
  });
  return '共 '+docs.length+' 个文档\n'+out.join('\n');
}

// ===== JSON/YAML 补充（Schema 校验 / properties / 结构统计）=====
function jsonSchemaCheck(s){
  const parts=String(s).split(/\n---\n/);
  if(parts.length<2)return '写法：JSON Schema + 单独一行 --- + 待校验 JSON';
  let sch,data;
  try{sch=JSON.parse(parts[0])}catch(e){return 'Schema 解析失败：'+e.message}
  try{data=JSON.parse(parts.slice(1).join('\n---\n'))}catch(e){return '数据解析失败：'+e.message}
  const errs=[];
  const tv=v=>v===null?'null':Array.isArray(v)?'array':Number.isInteger(v)?'integer':typeof v;
  const walk=(node,v,p)=>{
    if(!node||typeof node!=='object')return;
    if(node.type){
      const t=tv(v);
      const ok=node.type==='number'?['number','integer'].includes(t):node.type===t;
      if(!ok)errs.push(p+' 类型应为 '+node.type+'，实际 '+t);
    }
    if(node.enum&&!node.enum.some(x=>JSON.stringify(x)===JSON.stringify(v)))errs.push(p+' 不在 enum 内');
    if(node.required&&v&&typeof v==='object'&&!Array.isArray(v)){
      node.required.forEach(k=>{if(!(k in v))errs.push(p+' 缺少必填字段 '+k)});
    }
    if(node.properties&&v&&typeof v==='object'){
      Object.keys(node.properties).forEach(k=>{if(k in v)walk(node.properties[k],v[k],p?p+'.'+k:k)});
    }
    if(node.items&&Array.isArray(v)&&v.length)v.forEach((x,i)=>walk(node.items,x,p+'['+i+']'));
  };
  walk(sch,data,'$');
  return errs.length?'校验未通过 '+errs.length+' 项：\n- '+errs.slice(0,20).join('\n- '):'✓ 校验通过（type/required/enum 子集）';
}
function propsJx(s){
  const t=String(s).trim();
  if(!t)return '粘贴 .properties（key=value）或 JSON 对象';
  if(t.startsWith('{')){
    let o;try{o=JSON.parse(t)}catch(e){return 'JSON 解析失败：'+e.message}
    const lines=[];
    const walk=(v,p)=>{if(v&&typeof v==='object'&&!Array.isArray(v)){Object.keys(v).forEach(k=>walk(v[k],p?p+'.'+k:k))}else lines.push((p||'key')+'='+String(v))};
    walk(o,'');
    return lines.join('\n')+'\n\n共 '+lines.length+' 项';
  }
  const out={};let n=0;
  t.split(/\r?\n/).forEach(line=>{
    const l=line.trim();
    if(!l||l.startsWith('#')||l.startsWith('!'))return;
    const i=l.search(/[=:]/);
    if(i<0)return;
    const k=l.slice(0,i).trim(),v=l.slice(i+1).trim();
    n++;
    out[k]=/^(true|false)$/i.test(v)?v.toLowerCase()==='true':(/^-?\d+(\.\d+)?$/.test(v)?Number(v):v);
  });
  return JSON.stringify(out,null,2)+'\n\n共 '+n+' 项';
}
function jsonStats(s){
  let o;try{o=JSON.parse(s)}catch(e){return 'JSON 解析失败：'+e.message}
  let keys=0,arrs=0,leaves=0,maxD=0;
  const walk=(v,d)=>{
    maxD=Math.max(maxD,d);
    if(Array.isArray(v)){arrs++;v.forEach(x=>walk(x,d+1));return}
    if(v&&typeof v==='object'){const ks=Object.keys(v);keys+=ks.length;ks.forEach(k=>walk(v[k],d+1));return}
    leaves++;
  };
  walk(o,1);
  const bytes=new TextEncoder().encode(String(s)).length;
  return '顶层类型: '+(Array.isArray(o)?'array':typeof o)+
    '\n键总数: '+keys+'\n数组个数: '+arrs+'\n叶子值: '+leaves+
    '\n最大深度: '+maxD+'\n原文字节: '+bytes+'（'+(bytes/1024).toFixed(2)+' KB）';
}
function jsonPtr(s){
  const i=String(s).indexOf('\n');
  if(i<0)return '首行写 JSON Pointer（如 /a/0/b），其后为 JSON';
  const ptr=s.slice(0,i).trim();
  let cur;try{cur=JSON.parse(s.slice(i+1))}catch(e){return 'JSON 解析失败：'+e.message}
  if(!ptr||ptr==='/')return JSON.stringify(cur,null,2);
  for(const raw of ptr.replace(/^\//,'').split('/')){
    const seg=raw.replace(/~1/g,'/').replace(/~0/g,'~');
    if(cur==null)return '未命中：'+ptr;
    if(Array.isArray(cur)){if(!/^\d+$/.test(seg)||+seg>=cur.length)return '未命中：'+ptr;cur=cur[+seg]}
    else if(typeof cur==='object'){if(!(seg in cur))return '未命中：'+ptr;cur=cur[seg]}
    else return '未命中：'+ptr;
  }
  return typeof cur==='object'?JSON.stringify(cur,null,2):JSON.stringify(cur);
}
function jsonKeysort(s){
  let o;try{o=JSON.parse(s)}catch(e){return 'JSON 解析失败：'+e.message}
  const sort=v=>{
    if(Array.isArray(v))return v.map(sort);
    if(v&&typeof v==='object'){const out={};Object.keys(v).sort().forEach(k=>{out[k]=sort(v[k])});return out}
    return v;
  };
  return JSON.stringify(sort(o),null,2);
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


function jxPointer(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=2000000;
  const SPLIT='首行写 JSON Pointer（如 /users/0/name），其后 JSON';
  const PTR_INVALID='Pointer 需以 / 开头';
  const PTR_ESCAPE='Pointer 转义无效：~ 后只能跟 0 或 1（~0 表示 ~，~1 表示 /）';
  const ARRAY_INDEX='数组索引无效：数组下标须为 0 或不带前导零的非负整数';
  const SYNTAX='JSON 解析失败：语法不正确，请检查双引号和括号；例如 {"users":[{"name":"小凝"}]}';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const DEPTH='JSON 嵌套过深：最多支持 256 层，根节点计 1 层';
  const NODES='JSON 节点过多：最多支持 40000 个';
  const ARR='数组元素过多：合计最多支持 20000 个';
  const OUTPUT='取值结果过大：最多支持 2000000 个输出字符';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  const inputChars=s.length;
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const text=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
  const nl=text.indexOf('\n');
  if(nl<0)return fail(SPLIT);
  let ptrLine=text.slice(0,nl);
  if(ptrLine.endsWith('\r'))ptrLine=ptrLine.slice(0,-1);
  const ptr=ptrLine.replace(/^[ \t\r]+|[ \t\r]+$/g,'');
  const jsonText=text.slice(nl+1);
  let display='/',rawSteps=[],tokens=[];
  if(ptr===''||ptr==='/'){
    display='/';
  }else if(!ptr.startsWith('/')){
    return fail(PTR_INVALID);
  }else{
    const regs=ptr.split('/').slice(1);
    for(const seg of regs){
      let dec='';
      for(let j=0;j<seg.length;){
        const c=seg[j];
        if(c==='~'){
          if(j+1>=seg.length||(seg[j+1]!=='0'&&seg[j+1]!=='1'))return fail(PTR_ESCAPE);
          dec+=seg[j+1]==='0'?'~':'/';
          j+=2;
          continue;
        }
        dec+=c;
        j++;
      }
      rawSteps.push(seg);
      tokens.push(dec);
    }
    display=ptr;
  }
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e};
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrays++;
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }else if(v.kind==='number'){
      const num=Number(v.raw),finite=Number.isFinite(num);
      const unsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);
      if(unsafe){counter.unsafeNumbers++;if(!finite)counter.overflowNumbers++;}
    }
  }
  function compact(node){
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array')return '['+node.items.map(compact).join(',')+']';
    return '{'+node.pairs.map(p=>JSON.stringify(p[0])+':'+compact(p[1])).join(',')+'}';
  }
  function pretty(node,level){
    const pad='  '.repeat(level),inner='  '.repeat(level+1);
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      return '[\n'+node.items.map(x=>inner+pretty(x,level+1)).join(',\n')+'\n'+pad+']';
    }
    if(!node.pairs.length)return '{}';
    return '{\n'+node.pairs.map(p=>inner+JSON.stringify(p[0])+': '+pretty(p[1],level+1)).join(',\n')+'\n'+pad+'}';
  }
  function utf16Slice(str,max){
    if(str.length<=max)return str;
    const budget=max-1;let out='',units=0;
    for(const ch of str){const u=ch.length;if(units+u>budget)break;out+=ch;units+=u;}
    return out+'…';
  }
  let root;
  try{lexicalDepth(jsonText);root=makeParser(jsonText);}
  catch(e){if(e&&e.__code==='depth')return fail(DEPTH);return fail(SYNTAX);}
  const counter={nodes:0,objects:0,arrays:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};
  try{scan(root,1,counter);}
  catch(e){
    if(e&&e.__code==='duplicate')return fail(DUP);
    if(e&&e.__code==='depth')return fail(DEPTH);
    if(e&&e.__code==='nodes')return fail(NODES);
    if(e&&e.__code==='arrayElements')return fail(ARR);
    return fail(SYNTAX);
  }
  try{
    let cur=root;
    const rows=[];
    for(let idx=0;idx<tokens.length;idx++){
      const token=tokens[idx];
      if(cur.kind==='array'){
        if(!/^(0|[1-9][0-9]*)$/.test(token))return fail(ARRAY_INDEX);
        if(token.length>16)return fail('路径不存在：'+display);
        const at=Number(token);
        if(at>=cur.items.length)return fail('路径不存在：'+display);
        cur=cur.items[at];
      }else if(cur.kind==='object'){
        let found=false,hit=null;
        for(const pair of cur.pairs){if(pair[0]===token){found=true;hit=pair[1];break;}}
        if(!found)return fail('路径不存在：'+display);
        cur=hit;
      }else{
        return fail('路径不存在：'+display);
      }
      const c=compact(cur);
      rows.push({rowId:'S'+String(idx+1).padStart(5,'0'),step:idx+1,raw:rawSteps[idx],decoded:token,pointer:'/'+rawSteps.slice(0,idx+1).join('/'),kind:cur.kind,chars:c.length,preview:utf16Slice(c,80)});
    }
    const raw='Pointer '+display+'\n'+pretty(cur,0);
    if(raw.length>OUTPUT_LIMIT)return fail(OUTPUT);
    const stats={status:'ok',pointer:display,segments:tokens.length,rootKind:root.kind,resultKind:cur.kind,nodes:counter.nodes,objects:counter.objects,arrays:counter.arrays,arrayElements:counter.arrayElements,unsafeNumbers:counter.unsafeNumbers,overflowNumbers:counter.overflowNumbers,inputChars:inputChars,pointerChars:display.length,jsonChars:jsonText.length,outputChars:raw.length,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
    const result=new String(raw);result.__xnJsonptr={stats:stats,rows:rows};return result;
  }catch(e){
    return fail('取值失败：当前输入超出浏览器处理能力，请减少嵌套、节点或指针段后重试');
  }
}
function jxPickKeys(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=2000000;
  const HEAD='首行写要保留的键（逗号分隔），其后 JSON';
  const KEYS_EMPTY='请填写要保留的键';
  const SYNTAX='JSON 解析失败：语法不正确，请检查双引号和括号；例如 {"name":"小凝","age":3}';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const DEPTH='JSON 嵌套过深：最多支持 256 层，根节点计 1 层';
  const NODES='JSON 节点过多：最多支持 40000 个';
  const ARR='数组元素过多：合计最多支持 20000 个';
  const OUTPUT='裁剪结果过大：最多支持 2000000 个输出字符';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  const inputChars=s.length;
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const text=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
  const nl=text.indexOf('\n');
  if(nl<0)return fail(HEAD);
  let keyLine=text.slice(0,nl);
  if(keyLine.endsWith('\r'))keyLine=keyLine.slice(0,-1);
  keyLine=keyLine.replace(/^[ \t\r]+|[ \t\r]+$/g,'');
  const keys=[];const keySeen=new Set();
  for(const part of keyLine.split(/[,，]/)){
    const k=part.replace(/^[ \t\r]+|[ \t\r]+$/g,'');
    if(k&&!keySeen.has(k)){keySeen.add(k);keys.push(k);}
  }
  if(!keys.length)return fail(KEYS_EMPTY);
  const jsonText=text.slice(nl+1);
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e};
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrays++;
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }else if(v.kind==='number'){
      const num=Number(v.raw),finite=Number.isFinite(num);
      const unsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);
      if(unsafe){counter.unsafeNumbers++;if(!finite)counter.overflowNumbers++;}
    }
  }
  function compact(node){
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array')return '['+node.items.map(compact).join(',')+']';
    return '{'+node.pairs.map(p=>JSON.stringify(p[0])+':'+compact(p[1])).join(',')+'}';
  }
  function pretty(node,level){
    const pad='  '.repeat(level),inner='  '.repeat(level+1);
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      return '[\n'+node.items.map(x=>inner+pretty(x,level+1)).join(',\n')+'\n'+pad+']';
    }
    if(!node.pairs.length)return '{}';
    return '{\n'+node.pairs.map(p=>inner+JSON.stringify(p[0])+': '+pretty(p[1],level+1)).join(',\n')+'\n'+pad+'}';
  }
  function utf16Slice(str,max){
    if(str.length<=max)return str;
    const budget=max-1;let out='',units=0;
    for(const ch of str){const u=ch.length;if(units+u>budget)break;out+=ch;units+=u;}
    return out+'…';
  }
  let root;
  try{lexicalDepth(jsonText);root=makeParser(jsonText);}
  catch(e){if(e&&e.__code==='depth')return fail(DEPTH);return fail(SYNTAX);}
  const counter={nodes:0,objects:0,arrays:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};
  try{scan(root,1,counter);}
  catch(e){
    if(e&&e.__code==='duplicate')return fail(DUP);
    if(e&&e.__code==='depth')return fail(DEPTH);
    if(e&&e.__code==='nodes')return fail(NODES);
    if(e&&e.__code==='arrayElements')return fail(ARR);
    return fail(SYNTAX);
  }
  try{
    const keep=new Set(keys),rows=[];let kept=0,dropped=0;
    function escKey(k){return k.replace(/~/g,'~0').replace(/\//g,'~1');}
    function record(path,key,action,val){
      const c=compact(val);
      rows.push({rowId:'K'+String(rows.length+1).padStart(5,'0'),path:path,key:key,action:action,kind:val.kind,chars:c.length,preview:utf16Slice(c,80)});
      if(action==='keep')kept++;else dropped++;
    }
    function walk(v,path){
      if(v.kind==='array')return {kind:'array',items:v.items.map((x,i)=>walk(x,path+'/'+i))};
      if(v.kind==='object'){
        const pairs=[];
        for(const pair of v.pairs){
          const childPath=path+'/'+escKey(pair[0]);
          if(keep.has(pair[0])){
            record(childPath,pair[0],'keep',pair[1]);
            pairs.push([pair[0],walk(pair[1],childPath)]);
          }else{
            record(childPath,pair[0],'drop',pair[1]);
          }
        }
        return {kind:'object',pairs};
      }
      return v;
    }
    const out=walk(root,'');
    const raw=pretty(out,0);
    if(raw.length>OUTPUT_LIMIT)return fail(OUTPUT);
    const stats={status:'ok',keyCount:keys.length,kept:kept,dropped:dropped,nodes:counter.nodes,objects:counter.objects,arrays:counter.arrays,arrayElements:counter.arrayElements,unsafeNumbers:counter.unsafeNumbers,overflowNumbers:counter.overflowNumbers,inputChars:inputChars,jsonChars:jsonText.length,outputChars:raw.length,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
    const result=new String(raw);result.__xnPickKeys={stats:stats,rows:rows};return result;
  }catch(e){
    return fail('裁剪失败：当前输入超出浏览器处理能力，请减少嵌套、节点或记录数后重试');
  }
}
function jxDropKeys(s){
  const INPUT_LIMIT=2000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=2000000;
  const HEAD='首行写要删除的键（逗号分隔），其后 JSON';
  const KEYS_EMPTY='请填写要删除的键';
  const SYNTAX='JSON 解析失败：语法不正确，请检查双引号和括号；例如 {"name":"小凝","age":3,"city":"上海"}';
  const DUP='JSON 成员重复：同一对象不能出现重复成员';
  const DEPTH='JSON 嵌套过深：最多支持 256 层，根节点计 1 层';
  const NODES='JSON 节点过多：最多支持 40000 个';
  const ARR='数组元素过多：合计最多支持 20000 个';
  const OUTPUT='删除结果过大：最多支持 2000000 个输出字符';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(typeof s!=='string')s=String(s==null?'':s);
  const inputChars=s.length;
  if(s.length>INPUT_LIMIT)return fail('JSON 输入过大：最多支持 2000000 个 UTF-16 码元');
  const text=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
  const nl=text.indexOf('\n');
  if(nl<0)return fail(HEAD);
  let keyLine=text.slice(0,nl);
  if(keyLine.endsWith('\r'))keyLine=keyLine.slice(0,-1);
  keyLine=keyLine.replace(/^[ \t\r]+|[ \t\r]+$/g,'');
  const keys=[];const keySeen=new Set();
  for(const part of keyLine.split(/[,，]/)){
    const k=part.replace(/^[ \t\r]+|[ \t\r]+$/g,'');
    if(k&&!keySeen.has(k)){keySeen.add(k);keys.push(k);}
  }
  if(!keys.length)return fail(KEYS_EMPTY);
  const jsonText=text.slice(nl+1);
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e};
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrays++;
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }else if(v.kind==='number'){
      const num=Number(v.raw),finite=Number.isFinite(num);
      const unsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);
      if(unsafe){counter.unsafeNumbers++;if(!finite)counter.overflowNumbers++;}
    }
  }
  function compact(node){
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array')return '['+node.items.map(compact).join(',')+']';
    return '{'+node.pairs.map(p=>JSON.stringify(p[0])+':'+compact(p[1])).join(',')+'}';
  }
  function pretty(node,level){
    const pad='  '.repeat(level),inner='  '.repeat(level+1);
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      return '[\n'+node.items.map(x=>inner+pretty(x,level+1)).join(',\n')+'\n'+pad+']';
    }
    if(!node.pairs.length)return '{}';
    return '{\n'+node.pairs.map(p=>inner+JSON.stringify(p[0])+': '+pretty(p[1],level+1)).join(',\n')+'\n'+pad+'}';
  }
  function utf16Slice(str,max){
    if(str.length<=max)return str;
    const budget=max-1;let out='',units=0;
    for(const ch of str){const u=ch.length;if(units+u>budget)break;out+=ch;units+=u;}
    return out+'…';
  }
  let root;
  try{lexicalDepth(jsonText);root=makeParser(jsonText);}
  catch(e){if(e&&e.__code==='depth')return fail(DEPTH);return fail(SYNTAX);}
  const counter={nodes:0,objects:0,arrays:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};
  try{scan(root,1,counter);}
  catch(e){
    if(e&&e.__code==='duplicate')return fail(DUP);
    if(e&&e.__code==='depth')return fail(DEPTH);
    if(e&&e.__code==='nodes')return fail(NODES);
    if(e&&e.__code==='arrayElements')return fail(ARR);
    return fail(SYNTAX);
  }
  try{
    const drop=new Set(keys),rows=[];let kept=0,dropped=0;
    function escKey(k){return k.replace(/~/g,'~0').replace(/\//g,'~1');}
    function record(path,key,action,val){
      const c=compact(val);
      rows.push({rowId:'K'+String(rows.length+1).padStart(5,'0'),path:path,key:key,action:action,kind:val.kind,chars:c.length,preview:utf16Slice(c,80)});
      if(action==='keep')kept++;else dropped++;
    }
    function walk(v,path){
      if(v.kind==='array')return {kind:'array',items:v.items.map((x,i)=>walk(x,path+'/'+i))};
      if(v.kind==='object'){
        const pairs=[];
        for(const pair of v.pairs){
          const childPath=path+'/'+escKey(pair[0]);
          if(drop.has(pair[0])){
            record(childPath,pair[0],'drop',pair[1]);
          }else{
            record(childPath,pair[0],'keep',pair[1]);
            pairs.push([pair[0],walk(pair[1],childPath)]);
          }
        }
        return {kind:'object',pairs};
      }
      return v;
    }
    const out=walk(root,'');
    const raw=pretty(out,0)+'\n\n删除键 '+dropped+' 个';
    if(raw.length>OUTPUT_LIMIT)return fail(OUTPUT);
    const stats={status:'ok',keyCount:keys.length,kept:kept,dropped:dropped,nodes:counter.nodes,objects:counter.objects,arrays:counter.arrays,arrayElements:counter.arrayElements,unsafeNumbers:counter.unsafeNumbers,overflowNumbers:counter.overflowNumbers,inputChars:inputChars,jsonChars:jsonText.length,outputChars:raw.length,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
    const result=new String(raw);result.__xnDropKeys={stats:stats,rows:rows};return result;
  }catch(e){
    return fail('删除失败：当前输入超出浏览器处理能力，请减少嵌套、节点或记录数后重试');
  }
}
function jxBase64(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=2000000;
  const HEAD='首行写 encode 或 decode，其后 JSON/Base64';
  const MODE_MSG='首行只支持 encode 或 decode';
  const EMPTY_ENCODE='请粘贴要编码的 JSON';
  const EMPTY_DECODE='请粘贴要解码的 Base64';
  const INPUT_MSG='输入过大：最多支持 1000000 个 UTF-16 码元';
  const SYNTAX_MSG='JSON 解析失败：语法不正确，请检查双引号和括号；例如 {"name":"小凝","age":3}';
  const DUP_MSG='JSON 成员重复：同一对象不能出现重复成员';
  const DEPTH_MSG='JSON 嵌套过深：最多支持 256 层，根节点计 1 层';
  const NODES_MSG='JSON 节点过多：最多支持 40000 个';
  const ARRAY_MSG='数组元素过多：合计最多支持 20000 个';
  const B64_CHARS='Base64 解码失败：只支持标准 Base64 字符（A-Z a-z 0-9 + / =）';
  const B64_LENGTH='Base64 解码失败：长度必须是 4 的倍数';
  const B64_PADDING='Base64 解码失败：等号只能出现在末尾且最多 2 个';
  const B64_CANON='Base64 解码失败：编码不规范（存在非零填充位）';
  const UTF8_MSG='Base64 解码失败：结果不是有效的 UTF-8 文本';
  const OUTPUT_MSG='输出过大：最多支持 2000000 个输出字符';
  const ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const B64MAP={};for(let mi=0;mi<ALPHABET.length;mi++)B64MAP[ALPHABET[mi]]=mi;
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(s==null)s='';else if(typeof s!=='string')s=String(s);
  const inputChars=s.length;
  if(inputChars>INPUT_LIMIT)return fail(INPUT_MSG);
  const text=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
  const nl=text.indexOf('\n');
  if(nl<0)return fail(HEAD);
  let modeLine=text.slice(0,nl);
  if(modeLine.endsWith('\r'))modeLine=modeLine.slice(0,-1);
  modeLine=modeLine.replace(/^[ \t\r]+|[ \t\r]+$/g,'');
  const mode=modeLine.toLowerCase();
  if(mode!=='encode'&&mode!=='decode')return fail(MODE_MSG);
  const body=text.slice(nl+1);
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e};
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrays++;
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }else if(v.kind==='number'){
      const num=Number(v.raw),finite=Number.isFinite(num);
      const unsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);
      if(unsafe){counter.unsafeNumbers++;if(!finite)counter.overflowNumbers++;}
    }
  }
  function countArrays(root){
    let count=0,stack=[root];
    while(stack.length){
      const v=stack.pop();
      if(v.kind==='array'){count++;for(const x of v.items)stack.push(x);}
      else if(v.kind==='object'){for(const p of v.pairs)stack.push(p[1]);}
    }
    return count;
  }
  function compact(node){
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array')return '['+node.items.map(compact).join(',')+']';
    return '{'+node.pairs.map(p=>JSON.stringify(p[0])+':'+compact(p[1])).join(',')+'}';
  }
  function pretty(node,level){
    const pad='  '.repeat(level),inner='  '.repeat(level+1);
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      return '[\n'+node.items.map(x=>inner+pretty(x,level+1)).join(',\n')+'\n'+pad+']';
    }
    if(!node.pairs.length)return '{}';
    return '{\n'+node.pairs.map(p=>inner+JSON.stringify(p[0])+': '+pretty(p[1],level+1)).join(',\n')+'\n'+pad+'}';
  }
  function utf8Encode(str){
    const a=[];
    for(let i=0;i<str.length;i++){
      let c=str.charCodeAt(i);
      if(c>=0xD800&&c<=0xDBFF&&i+1<str.length){const d=str.charCodeAt(i+1);if(d>=0xDC00&&d<=0xDFFF){c=0x10000+((c-0xD800)<<10)+(d-0xDC00);i++;}}
      if(c<0x80)a.push(c);
      else if(c<0x800)a.push(0xC0|(c>>6),0x80|(c&0x3F));
      else if(c<0x10000)a.push(0xE0|(c>>12),0x80|((c>>6)&0x3F),0x80|(c&0x3F));
      else a.push(0xF0|(c>>18),0x80|((c>>12)&0x3F),0x80|((c>>6)&0x3F),0x80|(c&0x3F));
    }
    return a;
  }
  function base64Encode(bytes){
    let out='';
    for(let i=0;i<bytes.length;i+=3){
      const b0=bytes[i],b1=i+1<bytes.length?bytes[i+1]:0,b2=i+2<bytes.length?bytes[i+2]:0;
      out+=ALPHABET[b0>>2]+ALPHABET[((b0&3)<<4)|(b1>>4)]+(i+1<bytes.length?ALPHABET[((b1&15)<<2)|(b2>>6)]:'=')+(i+2<bytes.length?ALPHABET[b2&63]:'=');
    }
    return out;
  }
  function utf8Decode(bytes){
    let out='';
    for(let i=0;i<bytes.length;){
      const b=bytes[i];let cp,len;
      if(b<0x80){cp=b;len=1;}
      else if(b>=0xC2&&b<=0xDF){len=2;if(i+1>=bytes.length)return null;const b1=bytes[i+1];if((b1&0xC0)!==0x80)return null;cp=((b&0x1F)<<6)|(b1&0x3F);}
      else if(b>=0xE0&&b<=0xEF){len=3;if(i+2>=bytes.length)return null;const b1=bytes[i+1],b2=bytes[i+2];if((b1&0xC0)!==0x80||(b2&0xC0)!==0x80)return null;if(b===0xE0&&b1<0xA0)return null;if(b===0xED&&b1>0x9F)return null;cp=((b&0x0F)<<12)|((b1&0x3F)<<6)|(b2&0x3F);}
      else if(b>=0xF0&&b<=0xF4){len=4;if(i+3>=bytes.length)return null;const b1=bytes[i+1],b2=bytes[i+2],b3=bytes[i+3];if((b1&0xC0)!==0x80||(b2&0xC0)!==0x80||(b3&0xC0)!==0x80)return null;if(b===0xF0&&b1<0x90)return null;if(b===0xF4&&b1>0x8F)return null;cp=((b&0x07)<<18)|((b1&0x3F)<<12)|((b2&0x3F)<<6)|(b3&0x3F);}
      else return null;
      if(cp<0||cp>0x10FFFF||(cp>=0xD800&&cp<=0xDFFF))return null;
      out+=String.fromCodePoint(cp);i+=len;
    }
    return out;
  }
  function makeSteps(stageDetails){
    return stageDetails.map((x,i)=>({stepId:'S'+(i+1),stage:x[0],detail:x[1],chars:x[1].length}));
  }
  function makeStats(modeName,bodyChars,outputChars,byteLength,padding,counter,arrays){
    return {status:'ok',mode:modeName,inputChars:inputChars,bodyChars:bodyChars,outputChars:outputChars,byteLength:byteLength,padding:padding,nodes:counter.nodes,objects:counter.objects,arrays:arrays,arrayElements:counter.arrayElements,unsafeNumbers:counter.unsafeNumbers,overflowNumbers:counter.overflowNumbers,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
  }
  if(mode==='encode'){
    if(body==='')return fail(EMPTY_ENCODE);
    const jsonText=body;
    let root;
    try{lexicalDepth(jsonText);root=makeParser(jsonText);}
    catch(e){if(e&&e.__code==='depth')return fail(DEPTH_MSG);return fail(SYNTAX_MSG);}
    const counter={nodes:0,objects:0,arrays:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};
    try{scan(root,1,counter);}
    catch(e){
      if(e&&e.__code==='duplicate')return fail(DUP_MSG);
      if(e&&e.__code==='depth')return fail(DEPTH_MSG);
      if(e&&e.__code==='nodes')return fail(NODES_MSG);
      if(e&&e.__code==='arrayElements')return fail(ARRAY_MSG);
      return fail(SYNTAX_MSG);
    }
    const arrays=countArrays(root);
    const compactText=compact(root);
    const bytes=utf8Encode(compactText);
    const b64=base64Encode(bytes);
    if(b64.length>OUTPUT_LIMIT)return fail(OUTPUT_MSG);
    const padding=(b64.match(/=/g)||[]).length;
    const stats=makeStats('encode',jsonText.length,b64.length,bytes.length,padding,counter,arrays);
    const steps=makeSteps([
      ['模式识别','mode=encode；JSON 源 '+stats.bodyChars+' 字符'],
      ['严格解析','节点 '+stats.nodes+'；对象 '+stats.objects+'；数组 '+arrays+'；数组元素 '+stats.arrayElements],
      ['UTF-8 编码','紧凑 JSON '+compactText.length+' 字符 → '+stats.byteLength+' 字节'],
      ['Base64 编码','输出 '+stats.outputChars+' 字符；填充 '+padding+' 个 =']
    ]);
    const result=new String(b64);result.__xnBase64={stats:stats,steps:steps,contentKind:'json'};return result;
  }
  const clean=body.replace(/[ \t\r\n]/g,'');
  if(clean==='')return fail(EMPTY_DECODE);
  for(let ci=0;ci<clean.length;ci++){const ch=clean[ci];if(ch!=='='&&!Object.prototype.hasOwnProperty.call(B64MAP,ch))return fail(B64_CHARS);}
  if(clean.length%4!==0)return fail(B64_LENGTH);
  const firstEq=clean.indexOf('=');
  if(firstEq>=0){const suffix=clean.slice(firstEq);if(/[^=]/.test(suffix)||suffix.length>2)return fail(B64_PADDING);}
  const pad=(clean.match(/=/g)||[]).length;
  if(pad===1){const last=B64MAP[clean[clean.length-2]];if(last&3)return fail(B64_CANON);}
  else if(pad===2){const last=B64MAP[clean[clean.length-3]];if(last&15)return fail(B64_CANON);}
  const outBytes=[];let acc=0,bits=0;
  for(let di=0;di<clean.length;di++){
    const ch=clean[di];if(ch==='=')continue;
    acc=(acc<<6)|B64MAP[ch];bits+=6;
    if(bits>=8){bits-=8;outBytes.push((acc>>bits)&0xFF);if(bits>0)acc&=(1<<bits)-1;else acc=0;}
  }
  const decodedText=utf8Decode(outBytes);
  if(decodedText===null)return fail(UTF8_MSG);
  let contentKind='text',root=null;
  let counter={nodes:0,objects:0,arrays:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};
  let arrays=0;
  try{
    lexicalDepth(decodedText);
    const parsed=makeParser(decodedText);
    const c2={nodes:0,objects:0,arrays:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};
    scan(parsed,1,c2);
    const arr2=countArrays(parsed);
    root=parsed;counter=c2;arrays=arr2;contentKind='json';
  }catch(e){contentKind='text';root=null;counter={nodes:0,objects:0,arrays:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};arrays=0;}
  const raw=contentKind==='json'?pretty(root,0):decodedText;
  if(raw.length>OUTPUT_LIMIT)return fail(OUTPUT_MSG);
  const stats=makeStats('decode',clean.length,raw.length,outBytes.length,pad,counter,arrays);
  const steps=makeSteps([
    ['模式识别','mode=decode；Base64 源 '+stats.bodyChars+' 字符'],
    ['Base64 校验','标准字符；长度 '+stats.bodyChars+'（4 的倍数）；填充 '+pad+' 个 ='],
    ['UTF-8 解码','解码 '+stats.byteLength+' 字节 → '+decodedText.length+' 字符'],
    ['结果识别',contentKind==='json'?('JSON 美化；节点 '+stats.nodes+'；对象 '+stats.objects+'；数组 '+arrays):('纯文本原样；'+decodedText.length+' 字符')]
  ]);
  const result=new String(raw);result.__xnBase64={stats:stats,steps:steps,contentKind:contentKind};return result;
}
function jxGroupBy(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=2000000;
  const HEAD='首行写分组键（支持 a.b），其后 JSON 数组';
  const KEY_EMPTY='分组键为空';
  const KEY_PATH='分组键格式无效：路径段不能为空';
  const INPUT_MSG='输入过大：最多支持 1000000 个 UTF-16 码元';
  const SYNTAX_MSG='JSON 解析失败：语法不正确，请检查双引号和括号；例如 [{"name":"小凝","city":"上海"},{"name":"阿寂","city":"北京"}]';
  const DUP_MSG='JSON 成员重复：同一对象不能出现重复成员';
  const DEPTH_MSG='JSON 嵌套过深：最多支持 256 层，根节点计 1 层';
  const NODES_MSG='JSON 节点过多：最多支持 40000 个';
  const ARRAY_MSG='数组元素过多：合计最多支持 20000 个';
  const NOT_ARRAY='需要一个 JSON 数组';
  const OUTPUT_MSG='输出过大：最多支持 2000000 个输出字符';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(s==null)s='';else if(typeof s!=='string')s=String(s);
  const inputChars=s.length;
  if(inputChars>INPUT_LIMIT)return fail(INPUT_MSG);
  const text=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
  const nl=text.indexOf('\n');
  if(nl<0)return fail(HEAD);
  let keyLine=text.slice(0,nl);
  if(keyLine.endsWith('\r'))keyLine=keyLine.slice(0,-1);
  keyLine=keyLine.replace(/^[ \t\r]+|[ \t\r]+$/g,'');
  if(keyLine==='')return fail(KEY_EMPTY);
  const segs=keyLine.split('.');
  for(const seg of segs){if(seg==='')return fail(KEY_PATH);}
  const jsonText=text.slice(nl+1);
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e};
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrays++;
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }else if(v.kind==='number'){
      const num=Number(v.raw),finite=Number.isFinite(num);
      const unsafe=!finite||(Number.isInteger(num)&&Math.abs(num)>Number.MAX_SAFE_INTEGER);
      if(unsafe){counter.unsafeNumbers++;if(!finite)counter.overflowNumbers++;}
    }
  }
  function compact(node){
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array')return '['+node.items.map(compact).join(',')+']';
    return '{'+node.pairs.map(p=>JSON.stringify(p[0])+':'+compact(p[1])).join(',')+'}';
  }
  function pretty(node,level){
    const pad='  '.repeat(level),inner='  '.repeat(level+1);
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      return '[\n'+node.items.map(x=>inner+pretty(x,level+1)).join(',\n')+'\n'+pad+']';
    }
    if(!node.pairs.length)return '{}';
    return '{\n'+node.pairs.map(p=>inner+JSON.stringify(p[0])+': '+pretty(p[1],level+1)).join(',\n')+'\n'+pad+'}';
  }
  let root;
  try{lexicalDepth(jsonText);root=makeParser(jsonText);}
  catch(e){if(e&&e.__code==='depth')return fail(DEPTH_MSG);return fail(SYNTAX_MSG);}
  const counter={nodes:0,objects:0,arrays:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};
  try{scan(root,1,counter);}
  catch(e){
    if(e&&e.__code==='duplicate')return fail(DUP_MSG);
    if(e&&e.__code==='depth')return fail(DEPTH_MSG);
    if(e&&e.__code==='nodes')return fail(NODES_MSG);
    if(e&&e.__code==='arrayElements')return fail(ARRAY_MSG);
    return fail(SYNTAX_MSG);
  }
  if(root.kind!=='array')return fail(NOT_ARRAY);
  function resolveKey(item){
    let node=item;
    for(const seg of segs){
      if(node.kind==='object'){
        let found=null;
        for(const pair of node.pairs){if(pair[0]===seg){found=pair[1];break;}}
        if(!found)return 'undefined';
        node=found;
      }else if(node.kind==='array'){
        if(!/^(?:0|[1-9][0-9]*)$/.test(seg))return 'undefined';
        const idx=Number(seg);
        if(idx<0||idx>=node.items.length)return 'undefined';
        node=node.items[idx];
      }else return 'undefined';
    }
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return node.value;
    return compact(node);
  }
  const map=new Map(),groups=[];
  for(let i=0;i<root.items.length;i++){
    const item=root.items[i],key=resolveKey(item);
    let g=map.get(key);
    if(!g){g={key:key,indices:[],items:[]};map.set(key,g);groups.push(g);}
    g.indices.push(i);g.items.push(item);
  }
  const out={kind:'object',pairs:groups.map(g=>[g.key,{kind:'array',items:g.items}])};
  const raw=pretty(out,0)+'\n\n分组 '+groups.length+' 组';
  if(raw.length>OUTPUT_LIMIT)return fail(OUTPUT_MSG);
  const stats={status:'ok',keyPath:keyLine,groups:groups.length,items:root.items.length,nodes:counter.nodes,objects:counter.objects,arrays:counter.arrays,arrayElements:counter.arrayElements,unsafeNumbers:counter.unsafeNumbers,overflowNumbers:counter.overflowNumbers,inputChars:inputChars,jsonChars:jsonText.length,outputChars:raw.length,duplicateMembers:0,truncated:false,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
  const rows=groups.map((g,i)=>({rowId:'G'+String(i+1).padStart(5,'0'),key:g.key,count:g.indices.length,indices:g.indices.join(',')}));
  const result=new String(raw);result.__xnGroupBy={stats:stats,rows:rows};return result;
}
function jxAggregate(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=800000;
  const HEAD='首行写 分组键,数值键,sum|avg|min|max|count，其后 JSON 数组';
  const SPEC_EMPTY='请填写分组键、数值键与操作';
  const SPEC_PARTS='首行格式无效：应写 分组键,数值键,sum|avg|min|max|count';
  const PATH_INVALID='路径格式无效：路径段不能为空';
  const OP_INVALID='不支持的操作：只支持 sum、avg、min、max、count';
  const INPUT_MSG='输入过大：最多支持 1000000 个 UTF-16 码元';
  const SYNTAX_MSG='JSON 解析失败：语法不正确，请检查双引号和括号；例如 [{"name":"小凝","age":3,"city":"上海"}]';
  const DUP_MSG='JSON 成员重复：同一对象不能出现重复成员';
  const DEPTH_MSG='JSON 嵌套过深：最多支持 256 层，根节点计 1 层';
  const NODES_MSG='JSON 节点过多：最多支持 40000 个';
  const ARRAY_MSG='数组元素过多：合计最多支持 20000 个';
  const NOT_ARRAY='需要一个 JSON 数组';
  const OUTPUT_MSG='输出过大：最多支持 800000 个输出字符';
  const OPS={sum:1,avg:1,min:1,max:1,count:1};
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(s==null)s='';else if(typeof s!=='string')s=String(s);
  const inputChars=s.length;
  if(inputChars>INPUT_LIMIT)return fail(INPUT_MSG);
  const text=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
  const nl=text.indexOf('\n');
  if(nl<0)return fail(HEAD);
  let specLine=text.slice(0,nl);
  if(specLine.endsWith('\r'))specLine=specLine.slice(0,-1);
  specLine=specLine.replace(/^[ \t\r]+|[ \t\r]+$/g,'');
  if(specLine==='')return fail(SPEC_EMPTY);
  const parts=specLine.split(/[,，]/).map(x=>x.replace(/^[ \t\r]+|[ \t\r]+$/g,''));
  if(parts.length<2||parts.length>3||parts[0]===''||parts[1]==='')return fail(SPEC_PARTS);
  const groupKey=parts[0],valueKey=parts[1],op=((parts[2]||'sum').toLowerCase()||'sum');
  if(!Object.prototype.hasOwnProperty.call(OPS,op))return fail(OP_INVALID);
  const gsegs=groupKey.split('.'),vsegs=valueKey.split('.');
  for(const seg of gsegs){if(seg==='')return fail(PATH_INVALID);}
  for(const seg of vsegs){if(seg==='')return fail(PATH_INVALID);}
  const jsonText=text.slice(nl+1);
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e};
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrays++;
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  function compact(node){
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return JSON.stringify(node.value);
    if(node.kind==='array')return '['+node.items.map(compact).join(',')+']';
    return '{'+node.pairs.map(p=>JSON.stringify(p[0])+':'+compact(p[1])).join(',')+'}';
  }
  let root;
  try{lexicalDepth(jsonText);root=makeParser(jsonText);}
  catch(e){if(e&&e.__code==='depth')return fail(DEPTH_MSG);return fail(SYNTAX_MSG);}
  const counter={nodes:0,objects:0,arrays:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};
  try{scan(root,1,counter);}
  catch(e){
    if(e&&e.__code==='duplicate')return fail(DUP_MSG);
    if(e&&e.__code==='depth')return fail(DEPTH_MSG);
    if(e&&e.__code==='nodes')return fail(NODES_MSG);
    if(e&&e.__code==='arrayElements')return fail(ARRAY_MSG);
    return fail(SYNTAX_MSG);
  }
  if(root.kind!=='array')return fail(NOT_ARRAY);
  const MISSING={};
  function resolvePath(item,segs){
    let node=item;
    for(const seg of segs){
      if(node.kind==='object'){
        let found=MISSING;
        for(const pair of node.pairs){if(pair[0]===seg){found=pair[1];break;}}
        if(found===MISSING)return MISSING;
        node=found;
      }else if(node.kind==='array'){
        if(!/^(?:0|[1-9][0-9]*)$/.test(seg))return MISSING;
        const idx=Number(seg);
        if(idx<0||idx>=node.items.length)return MISSING;
        node=node.items[idx];
      }else return MISSING;
    }
    return node;
  }
  function groupKeyOf(node){
    if(node===MISSING)return 'undefined';
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return node.value;
    return compact(node);
  }
  function numValue(node){
    if(node===MISSING||node.kind!=='number')return null;
    const x=Number(node.raw);
    if(!Number.isFinite(x))return null;
    return x===0?0:x;
  }
  const map=new Map(),groups=[];
  let numericValues=0,ignoredValues=0;
  for(let i=0;i<root.items.length;i++){
    const item=root.items[i];
    const key=groupKeyOf(resolvePath(item,gsegs));
    let g=map.get(key);
    if(!g){g={key:key,items:0,nums:[]};map.set(key,g);groups.push(g);}
    g.items++;
    const nv=numValue(resolvePath(item,vsegs));
    if(nv===null){ignoredValues++;}else{numericValues++;g.nums.push(nv);}
  }
  function round4(x){return Number(x.toFixed(4));}
  function numObj(x){if(x===0)return 0;if(Number.isInteger(x)&&Math.abs(x)<1e21)return x;return x;}
  function scalarText(v){if(v===null)return 'null';return JSON.stringify(v);}
  const outLines=[];const rows=[];
  groups.forEach((g,gi)=>{
    let result;
    if(op==='count')result=g.items;
    else if(!g.nums.length)result=null;
    else if(op==='sum'){let s=0;for(const x of g.nums)s+=x;result=numObj(round4(s));}
    else if(op==='avg'){let s=0;for(const x of g.nums)s+=x;result=numObj(round4(s/g.nums.length));}
    else if(op==='min'){let m=g.nums[0];for(const x of g.nums)if(x<m)m=x;result=numObj(m);}
    else{let m=g.nums[0];for(const x of g.nums)if(x>m)m=x;result=numObj(m);}
    if(result!==null&&!Number.isFinite(result))result=null;
    const rtext=scalarText(result);
    outLines.push('  '+JSON.stringify(g.key)+': '+rtext);
    rows.push({rowId:'G'+String(gi+1).padStart(5,'0'),key:g.key,count:g.items,numeric:g.nums.length,result:rtext});
  });
  const raw=(groups.length?'{\n'+outLines.join(',\n')+'\n}':'{}')+'\n\n汇总 '+groups.length+' 组（'+op+'）';
  if(raw.length>OUTPUT_LIMIT)return fail(OUTPUT_MSG);
  const stats={status:'ok',groupKey:groupKey,valueKey:valueKey,op:op,groups:groups.length,items:root.items.length,numericValues:numericValues,ignoredValues:ignoredValues,nodes:counter.nodes,objects:counter.objects,arrays:counter.arrays,arrayElements:counter.arrayElements,inputChars:inputChars,jsonChars:jsonText.length,outputChars:raw.length,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
  const result=new String(raw);result.__xnAggregate={stats:stats,rows:rows};return result;
}
function jxPatch(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=800000;
  const SPLIT='两份 JSON 之间用单独一行 --- 分隔';
  const SEP_MULTI='只能出现一个单独一行 --- 分隔';
  const LEFT_EMPTY='左侧 JSON 为空：请填写左侧 JSON';
  const RIGHT_EMPTY='右侧 JSON 为空：请填写右侧 JSON';
  const PATCH_EMPTY='补丁为空：请填写 JSON Patch 操作数组';
  const INPUT_MSG='输入过大：最多支持 1000000 个 UTF-16 码元';
  const SYNTAX={left:'左侧 JSON 解析失败：语法不正确，请检查双引号和括号',right:'右侧 JSON 解析失败：语法不正确，请检查双引号和括号',patch:'补丁 JSON 解析失败：语法不正确，请检查双引号和括号'};
  const DUP={left:'左侧 JSON 成员重复：同一对象不能出现重复成员',right:'右侧 JSON 成员重复：同一对象不能出现重复成员',patch:'补丁 JSON 成员重复：同一对象不能出现重复成员'};
  const DEPTH_MSG='JSON 嵌套过深：最多支持 256 层，根节点计 1 层';
  const NODES_MSG='JSON 节点过多：最多支持 40000 个';
  const ARRAY_MSG='数组元素过多：合计最多支持 20000 个';
  const OUTPUT_MSG='输出过大：最多支持 800000 个输出字符';
  const PATCH_NOT_ARRAY='补丁必须是一个 JSON 数组';
  const OPS6=['add','remove','replace','move','copy','test'];
  const msgElem=n=>'补丁第 '+n+' 条操作无效：每条操作必须是 JSON 对象';
  const msgOp=n=>'补丁第 '+n+' 条操作无效：op 必须是 add、remove、replace、move、copy、test';
  const msgPath=n=>'补丁第 '+n+' 条操作无效：path 必须是 JSON Pointer 字符串';
  const msgPathSyntax=n=>'补丁第 '+n+' 条操作无效：path 不是合法 JSON Pointer';
  const msgFrom=(n,op)=>'补丁第 '+n+' 条操作无效：'+op+' 需要 from 字符串 JSON Pointer';
  const msgFromSyntax=n=>'补丁第 '+n+' 条操作无效：from 不是合法 JSON Pointer';
  const msgValue=(n,op)=>'补丁第 '+n+' 条操作无效：'+op+' 需要 value 成员';
  const msgParent=n=>'补丁第 '+n+' 条操作失败：路径的父级不存在';
  const msgIndex=n=>'补丁第 '+n+' 条操作失败：路径命中数组的非法下标';
  const msgRange=n=>'补丁第 '+n+' 条操作失败：数组下标越界';
  const msgMissing=n=>'补丁第 '+n+' 条操作失败：目标成员不存在';
  const msgRemoveRoot=n=>'补丁第 '+n+' 条操作失败：不能移除整个文档';
  const msgFromParent=n=>'补丁第 '+n+' 条操作失败：from 的父级不存在';
  const msgFromIndex=n=>'补丁第 '+n+' 条操作失败：from 路径命中数组的非法下标';
  const msgFromRange=n=>'补丁第 '+n+' 条操作失败：from 数组下标越界';
  const msgFromMissing=n=>'补丁第 '+n+' 条操作失败：from 目标成员不存在';
  const msgMovePrefix=n=>'补丁第 '+n+' 条操作失败：不能把值移动到它自己的子路径下';
  const msgTest=n=>'补丁第 '+n+' 条操作失败：test 值不相等';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  const stop=message=>{const e=new Error('xnfail');e.__fail=message;throw e};
  if(s==null)s='';else if(typeof s!=='string')s=String(s);
  const inputChars=s.length;
  if(inputChars>INPUT_LIMIT)return fail(INPUT_MSG);
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e};
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  function quote(str){
    const short={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};
    let out='"';
    for(let i=0;i<str.length;i++){
      const ch=str[i],code=str.charCodeAt(i);
      if(Object.prototype.hasOwnProperty.call(short,ch)){out+=short[ch];continue;}
      if(code<0x20){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      if(code>=0xD800&&code<=0xDBFF){
        const next=i+1<str.length?str.charCodeAt(i+1):0;
        if(next>=0xDC00&&next<=0xDFFF){out+=ch+str[i+1];i++;continue;}
        out+='\\u'+code.toString(16).padStart(4,'0');continue;
      }
      if(code>=0xDC00&&code<=0xDFFF){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      out+=ch;
    }
    return out+'"';
  }
  function compact(node){
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return quote(node.value);
    if(node.kind==='array')return '['+node.items.map(compact).join(',')+']';
    return '{'+node.pairs.map(p=>quote(p[0])+':'+compact(p[1])).join(',')+'}';
  }
  function pretty(node,indent){
    if(node.kind==='object'){
      if(!node.pairs.length)return '{}';
      const pad=' '.repeat(indent+2);
      return '{\n'+node.pairs.map(p=>pad+quote(p[0])+': '+pretty(p[1],indent+2)).join(',\n')+'\n'+' '.repeat(indent)+'}';
    }
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      const pad=' '.repeat(indent+2);
      return '[\n'+node.items.map(x=>pad+pretty(x,indent+2)).join(',\n')+'\n'+' '.repeat(indent)+']';
    }
    return compact(node);
  }
  function clone(node){
    if(node.kind==='object')return {kind:'object',pairs:node.pairs.map(p=>[p[0],clone(p[1])])};
    if(node.kind==='array')return {kind:'array',items:node.items.map(clone)};
    if(node.kind==='number')return {kind:'number',raw:node.raw};
    if(node.kind==='string')return {kind:'string',value:node.value};
    if(node.kind==='boolean')return {kind:'boolean',value:node.value};
    return {kind:'null',value:null};
  }
  function numFloat(raw){const x=Number(raw);return Number.isFinite(x)?x:Infinity;}
  function scalarEqual(a,b){
    if(a.kind==='number'&&b.kind==='number'){
      const fa=numFloat(a.raw),fb=numFloat(b.raw);
      if(Number.isFinite(fa)&&Number.isFinite(fb))return fa===fb;
      if(!Number.isFinite(fa)&&!Number.isFinite(fb))return a.raw===b.raw;
      return false;
    }
    if(a.kind!==b.kind)return false;
    if(a.kind==='null')return true;
    if(a.kind==='boolean')return a.value===b.value;
    if(a.kind==='string')return a.value===b.value;
    return false;
  }
  function deepEqual(a,b){
    if(a.kind==='object'&&b.kind==='object'){
      if(a.pairs.length!==b.pairs.length)return false;
      const map=new Map();
      for(const p of b.pairs)map.set(p[0],p[1]);
      if(map.size!==a.pairs.length)return false;
      for(const p of a.pairs){if(!map.has(p[0]))return false;if(!deepEqual(p[1],map.get(p[0])))return false;}
      return true;
    }
    if(a.kind==='array'&&b.kind==='array'){
      if(a.items.length!==b.items.length)return false;
      for(let i=0;i<a.items.length;i++)if(!deepEqual(a.items[i],b.items[i]))return false;
      return true;
    }
    if(a.kind==='object'||b.kind==='object'||a.kind==='array'||b.kind==='array')return false;
    return scalarEqual(a,b);
  }
  function escKey(k){return k.replace(/~/g,'~0').replace(/\//g,'~1');}
  function walkDiff(a,b,path,ops){
    if(a.kind==='object'&&b.kind==='object'){
      const amap=new Map(),bmap=new Map(),keys=[],seen=new Set();
      for(const p of a.pairs){amap.set(p[0],p[1]);keys.push(p[0]);seen.add(p[0]);}
      for(const p of b.pairs){bmap.set(p[0],p[1]);if(!seen.has(p[0])){keys.push(p[0]);seen.add(p[0]);}}
      for(const k of keys){
        const child=path+'/'+escKey(k);
        if(!amap.has(k))ops.push({op:'add',path:child,value:clone(bmap.get(k))});
        else if(!bmap.has(k))ops.push({op:'remove',path:child,value:null});
        else walkDiff(amap.get(k),bmap.get(k),child,ops);
      }
      return;
    }
    if(a.kind==='array'&&b.kind==='array'){
      const n=Math.max(a.items.length,b.items.length);
      for(let i=0;i<n;i++){
        const child=path+'/'+i;
        if(i>=a.items.length)ops.push({op:'add',path:child,value:clone(b.items[i])});
        else if(i>=b.items.length)ops.push({op:'remove',path:child,value:null});
        else walkDiff(a.items[i],b.items[i],child,ops);
      }
      return;
    }
    if(a.kind==='object'||b.kind==='object'||a.kind==='array'||b.kind==='array'){
      ops.push({op:'replace',path:path,value:clone(b)});
      return;
    }
    if(!scalarEqual(a,b))ops.push({op:'replace',path:path,value:clone(b)});
  }
  function opsToNode(ops){
    const items=ops.map(o=>{
      const pairs=[['op',{kind:'string',value:o.op}],['path',{kind:'string',value:o.path}]];
      if(o.op==='add'||o.op==='replace')pairs.push(['value',o.value]);
      return {kind:'object',pairs:pairs};
    });
    return {kind:'array',items:items};
  }
  function parsePointer(str){
    if(str==='')return [];
    if(str[0]!=='/')return null;
    const rawTokens=str.slice(1).split('/'),tokens=[];
    for(const tok of rawTokens){
      let out='',i=0;
      while(i<tok.length){
        const c=tok[i];
        if(c==='~'){
          if(i+1>=tok.length||(tok[i+1]!=='0'&&tok[i+1]!=='1'))return null;
          out+=tok[i+1]==='0'?'~':'/';i+=2;
        }else{out+=c;i++;}
      }
      tokens.push(out);
    }
    return tokens;
  }
  const isIndex=tok=>/^(?:0|[1-9][0-9]*)$/.test(tok);
  function validatePatch(root){
    if(root.kind!=='array')stop(PATCH_NOT_ARRAY);
    const result=[];
    for(let idx=0;idx<root.items.length;idx++){
      const n=idx+1,item=root.items[idx];
      if(item.kind!=='object')stop(msgElem(n));
      const members=new Map();
      for(const p of item.pairs)members.set(p[0],p[1]);
      const opNode=members.get('op');
      const op=opNode&&opNode.kind==='string'?opNode.value:null;
      if(op===null||OPS6.indexOf(op)<0)stop(msgOp(n));
      const pathNode=members.get('path');
      if(!pathNode||pathNode.kind!=='string')stop(msgPath(n));
      const path=pathNode.value,pathTokens=parsePointer(path);
      if(pathTokens===null)stop(msgPathSyntax(n));
      const entry={op:op,path:path,pathTokens:pathTokens,from:'',fromTokens:null,value:null};
      if(op==='move'||op==='copy'){
        const fromNode=members.get('from');
        if(!fromNode||fromNode.kind!=='string')stop(msgFrom(n,op));
        const from=fromNode.value,fromTokens=parsePointer(from);
        if(fromTokens===null)stop(msgFromSyntax(n));
        entry.from=from;entry.fromTokens=fromTokens;
      }
      if(op==='add'||op==='replace'||op==='test'){
        if(!members.has('value'))stop(msgValue(n,op));
        entry.value=members.get('value');
      }
      result.push(entry);
    }
    return result;
  }
  function getMember(obj,key){
    for(let i=0;i<obj.pairs.length;i++)if(obj.pairs[i][0]===key)return i;
    return -1;
  }
  const isCont=c=>c.kind==='object'||c.kind==='array';
  function resolveParent(root,tokens,n,fromSide){
    let parent=root;
    for(let i=0;i<tokens.length-1;i++){
      const tok=tokens[i];
      if(parent.kind==='object'){
        const idx=getMember(parent,tok);
        if(idx<0)stop(fromSide?msgFromParent(n):msgParent(n));
        parent=parent.pairs[idx][1];
      }else if(parent.kind==='array'){
        if(!isIndex(tok))stop(fromSide?msgFromIndex(n):msgIndex(n));
        const idx=Number(tok);
        if(idx>=parent.items.length)stop(fromSide?msgFromRange(n):msgRange(n));
        parent=parent.items[idx];
      }else stop(fromSide?msgFromParent(n):msgParent(n));
    }
    if(!isCont(parent))stop(fromSide?msgFromParent(n):msgParent(n));
    return {parent:parent,last:tokens[tokens.length-1]};
  }
  function getTarget(root,tokens,n,fromSide){
    if(!tokens.length)return root;
    const loc=resolveParent(root,tokens,n,fromSide),parent=loc.parent,last=loc.last;
    if(parent.kind==='object'){
      const idx=getMember(parent,last);
      if(idx<0)stop(fromSide?msgFromMissing(n):msgMissing(n));
      return parent.pairs[idx][1];
    }
    if(!isIndex(last))stop(fromSide?msgFromIndex(n):msgIndex(n));
    const i=Number(last);
    if(i>=parent.items.length)stop(fromSide?msgFromRange(n):msgRange(n));
    return parent.items[i];
  }
  function addNode(root,tokens,value,n){
    if(!tokens.length)return clone(value);
    const loc=resolveParent(root,tokens,n,false),parent=loc.parent,last=loc.last;
    if(parent.kind==='object'){
      const idx=getMember(parent,last);
      if(idx>=0)parent.pairs[idx]=[last,clone(value)];
      else parent.pairs.push([last,clone(value)]);
      return root;
    }
    if(last==='-'){parent.items.push(clone(value));return root;}
    if(!isIndex(last))stop(msgIndex(n));
    const i=Number(last);
    if(i>parent.items.length)stop(msgRange(n));
    parent.items.splice(i,0,clone(value));
    return root;
  }
  function replaceNode(root,tokens,value,n){
    if(!tokens.length)return clone(value);
    const loc=resolveParent(root,tokens,n,false),parent=loc.parent,last=loc.last;
    if(parent.kind==='object'){
      const idx=getMember(parent,last);
      if(idx<0)stop(msgMissing(n));
      parent.pairs[idx]=[last,clone(value)];
      return root;
    }
    if(!isIndex(last))stop(msgIndex(n));
    const i=Number(last);
    if(i>=parent.items.length)stop(msgRange(n));
    parent.items[i]=clone(value);
    return root;
  }
  function removeNode(root,tokens,n,fromSide){
    if(!tokens.length)stop(msgRemoveRoot(n));
    const loc=resolveParent(root,tokens,n,fromSide),parent=loc.parent,last=loc.last;
    if(parent.kind==='object'){
      const idx=getMember(parent,last);
      if(idx<0)stop(fromSide?msgFromMissing(n):msgMissing(n));
      parent.pairs.splice(idx,1);
      return root;
    }
    if(!isIndex(last))stop(fromSide?msgFromIndex(n):msgIndex(n));
    const i=Number(last);
    if(i>=parent.items.length)stop(fromSide?msgFromRange(n):msgRange(n));
    parent.items.splice(i,1);
    return root;
  }
  function tokensEqual(a,b){
    if(a.length!==b.length)return false;
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;
    return true;
  }
  function strictPrefix(prefix,full){
    if(prefix.length>=full.length)return false;
    for(let i=0;i<prefix.length;i++)if(prefix[i]!==full[i])return false;
    return true;
  }
  function moveNode(root,fromTokens,pathTokens,n){
    if(tokensEqual(fromTokens,pathTokens)){getTarget(root,fromTokens,n,true);return root;}
    if(strictPrefix(fromTokens,pathTokens))stop(msgMovePrefix(n));
    const source=getTarget(root,fromTokens,n,true);
    if(!fromTokens.length)stop(msgMovePrefix(n));
    root=removeNode(root,fromTokens,n,true);
    return addNode(root,pathTokens,source,n);
  }
  function copyNode(root,fromTokens,pathTokens,n){
    const source=getTarget(root,fromTokens,n,true);
    return addNode(root,pathTokens,source,n);
  }
  function testNode(root,pathTokens,value,n){
    const target=getTarget(root,pathTokens,n,false);
    if(!deepEqual(target,value))stop(msgTest(n));
    return root;
  }
  function applyPatch(root,patchOps){
    root=clone(root);
    for(let i=0;i<patchOps.length;i++){
      const n=i+1,e=patchOps[i];
      if(e.op==='add')root=addNode(root,e.pathTokens,e.value,n);
      else if(e.op==='remove')root=removeNode(root,e.pathTokens,n,false);
      else if(e.op==='replace')root=replaceNode(root,e.pathTokens,e.value,n);
      else if(e.op==='move')root=moveNode(root,e.fromTokens,e.pathTokens,n);
      else if(e.op==='copy')root=copyNode(root,e.fromTokens,e.pathTokens,n);
      else root=testNode(root,e.pathTokens,e.value,n);
    }
    return root;
  }
  try{
    const text=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
    const lines=text.split('\n'),seps=[];
    for(let i=0;i<lines.length;i++){
      let line=lines[i];
      if(line.endsWith('\r'))line=line.slice(0,-1);
      if(line==='---')seps.push([i,'diff']);
      else if(line==='--- patch ---')seps.push([i,'apply']);
    }
    if(!seps.length)return fail(SPLIT);
    if(seps.length>1)return fail(SEP_MULTI);
    const sepIdx=seps[0][0],mode=seps[0][1];
    const leftText=lines.slice(0,sepIdx).join('\n');
    const rightText=lines.slice(sepIdx+1).join('\n');
    const blank=t=>/^[ \t\r\n]*$/.test(t);
    if(blank(leftText))return fail(LEFT_EMPTY);
    if(mode==='diff'){if(blank(rightText))return fail(RIGHT_EMPTY);}
    else{if(blank(rightText))return fail(PATCH_EMPTY);}
    const counter={nodes:0,objects:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};
    function parseSection(t,side){
      let root;
      try{lexicalDepth(t);root=makeParser(t);}
      catch(e){if(e&&e.__code==='depth')stop(DEPTH_MSG);stop(SYNTAX[side]);}
      try{scan(root,1,counter);}
      catch(e){
        if(e&&e.__code==='duplicate')stop(DUP[side]);
        if(e&&e.__code==='depth')stop(DEPTH_MSG);
        if(e&&e.__code==='nodes')stop(NODES_MSG);
        if(e&&e.__code==='arrayElements')stop(ARRAY_MSG);
        stop(SYNTAX[side]);
      }
      return root;
    }
    const left=parseSection(leftText,'left');
    const leftNodes=counter.nodes;
    const rightSide=mode==='apply'?'patch':'right';
    const right=parseSection(rightText,rightSide);
    const totalNodes=counter.nodes,rightNodes=totalNodes-leftNodes;
    const baseStats={status:'ok',mode:mode,ops:0,add:0,remove:0,replace:0,move:0,copy:0,test:0,nodes:totalNodes,leftNodes:leftNodes,rightNodes:rightNodes,inputChars:inputChars,outputChars:0,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
    let raw,rows=[],counts={add:0,remove:0,replace:0,move:0,copy:0,test:0};
    if(mode==='diff'){
      const ops=[];walkDiff(left,right,'',ops);
      raw=pretty(opsToNode(ops),0)+'\n\n共 '+ops.length+' 个操作';
      if(raw.length>OUTPUT_LIMIT)stop(OUTPUT_MSG);
      for(let i=0;i<ops.length;i++){
        const o=ops[i];counts[o.op]++;
        rows.push({rowId:'O'+String(i+1).padStart(5,'0'),op:o.op,path:o.path,from:'',value:(o.op==='add'||o.op==='replace')?compact(o.value):'',status:'生成'});
      }
      baseStats.ops=ops.length;
    }else{
      const patchOps=validatePatch(right);
      const out=applyPatch(left,patchOps);
      raw=pretty(out,0)+'\n\n已应用 '+patchOps.length+' 条操作';
      if(raw.length>OUTPUT_LIMIT)stop(OUTPUT_MSG);
      for(let i=0;i<patchOps.length;i++){
        const e=patchOps[i];counts[e.op]++;
        rows.push({rowId:'O'+String(i+1).padStart(5,'0'),op:e.op,path:e.path,from:e.from,value:(e.op==='add'||e.op==='replace'||e.op==='test')?compact(e.value):'',status:'成功'});
      }
      baseStats.ops=patchOps.length;
    }
    const stats=Object.assign({},baseStats,{add:counts.add,remove:counts.remove,replace:counts.replace,move:counts.move,copy:counts.copy,test:counts.test,outputChars:raw.length});
    const result=new String(raw);result.__xnJsonPatch={stats:stats,rows:rows};return result;
  }catch(e){
    if(e&&e.__fail!==undefined)return fail(e.__fail);
    throw e;
  }
}
function jxJsonc(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=800000;
  const EMPTY_INPUT='请粘贴带注释的 JSON 文本';
  const EMPTY_CLEANED='去注释后没有可解析的 JSON 内容';
  const UNTERMINATED='块注释没有闭合：请检查 /* 与 */';
  const SYNTAX_MSG='去注释后仍无法解析：JSON 语法不正确，请检查括号和逗号';
  const DUP_MSG='JSON 成员重复：同一对象不能出现重复成员';
  const DEPTH_MSG='JSON 嵌套过深：最多支持 256 层，根节点计 1 层';
  const NODES_MSG='JSON 节点过多：最多支持 40000 个';
  const ARRAY_MSG='数组元素过多：合计最多支持 20000 个';
  const INPUT_MSG='输入过大：最多支持 1000000 个 UTF-16 码元';
  const OUTPUT_MSG='输出过大：最多支持 800000 个输出字符';
  const fail=message=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  if(s==null)s='';else if(typeof s!=='string')s=String(s);
  const inputChars=s.length;
  if(inputChars>INPUT_LIMIT)return fail(INPUT_MSG);
  const text=s.charCodeAt(0)===0xFEFF?s.slice(1):s;
  if(/^[ \t\r\n]*$/.test(text))return fail(EMPTY_INPUT);
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e};
    const ws=()=>{while(i<n&&(t[i]===' '||t[i]==='\t'||t[i]==='\r'||t[i]==='\n'))i++};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  function quote(str){
    const short={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};
    let out='"';
    for(let i=0;i<str.length;i++){
      const ch=str[i],code=str.charCodeAt(i);
      if(Object.prototype.hasOwnProperty.call(short,ch)){out+=short[ch];continue;}
      if(code<0x20){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      if(code>=0xD800&&code<=0xDBFF){
        const next=i+1<str.length?str.charCodeAt(i+1):0;
        if(next>=0xDC00&&next<=0xDFFF){out+=ch+str[i+1];i++;continue;}
        out+='\\u'+code.toString(16).padStart(4,'0');continue;
      }
      if(code>=0xDC00&&code<=0xDFFF){out+='\\u'+code.toString(16).padStart(4,'0');continue;}
      out+=ch;
    }
    return out+'"';
  }
  function compact(node){
    if(node.kind==='null')return 'null';
    if(node.kind==='boolean')return node.value?'true':'false';
    if(node.kind==='number')return node.raw;
    if(node.kind==='string')return quote(node.value);
    if(node.kind==='array')return '['+node.items.map(compact).join(',')+']';
    return '{'+node.pairs.map(p=>quote(p[0])+':'+compact(p[1])).join(',')+'}';
  }
  function pretty(node,indent){
    if(node.kind==='object'){
      if(!node.pairs.length)return '{}';
      const pad=' '.repeat(indent+2);
      return '{\n'+node.pairs.map(p=>pad+quote(p[0])+': '+pretty(p[1],indent+2)).join(',\n')+'\n'+' '.repeat(indent)+'}';
    }
    if(node.kind==='array'){
      if(!node.items.length)return '[]';
      const pad=' '.repeat(indent+2);
      return '[\n'+node.items.map(x=>pad+pretty(x,indent+2)).join(',\n')+'\n'+' '.repeat(indent)+']';
    }
    return compact(node);
  }
  function countArrays(node){
    let count=0;const stack=[node];
    while(stack.length){
      const v=stack.pop();
      if(v.kind==='array'){count++;for(const x of v.items)stack.push(x);}
      else if(v.kind==='object'){for(const p of v.pairs)stack.push(p[1]);}
    }
    return count;
  }
  const n=text.length;
  let i=0,line=1,col=1,clean='';
  const outParts=[],removeList=[];
  function adv(c){if(c==='\n'){line++;col=1;}else col+=c.length;}
  function isWs(c){return c===' '||c==='\t'||c==='\r'||c==='\n';}
  function skipWsComments(pos){
    let j=pos;
    while(j<n){
      const c=text[j];
      if(isWs(c)){j++;continue;}
      if(c==='/'&&j+1<n&&text[j+1]==='/'){
        j+=2;
        while(j<n&&text[j]!=='\n'){
          if(text[j]==='\r'&&j+1<n&&text[j+1]==='\n')break;
          j++;
        }
        continue;
      }
      if(c==='/'&&j+1<n&&text[j+1]==='*'){
        const k=text.indexOf('*/',j+2);
        if(k<0)return n;
        j=k+2;continue;
      }
      return j;
    }
    return n;
  }
  while(i<n){
    const c=text[i];
    if(c==='\"'){
      outParts.push(c);adv(c);i++;
      while(i<n){
        const ch=text[i];
        if(ch==='\\'){
          outParts.push(ch);adv(ch);i++;
          if(i<n){outParts.push(text[i]);adv(text[i]);i++;}
          continue;
        }
        outParts.push(ch);adv(ch);i++;
        if(ch==='\"')break;
      }
      continue;
    }
    if(c==='/'&&i+1<n&&text[i+1]==='/'){
      const sl=line,sc=col;let j=i+2;
      while(j<n&&text[j]!=='\n'){
        if(text[j]==='\r'&&j+1<n&&text[j+1]==='\n')break;
        j++;
      }
      if(j<n&&text[j]==='\r'&&j+1<n&&text[j+1]==='\n')j=j;
      const raw=text.slice(i,j).replace(/\r\n?/g,'\n');
      removeList.push({kind:'行注释',line:sl,column:sc,text:raw});
      for(let k=i;k<j;k++)adv(text[k]);
      i=j;continue;
    }
    if(c==='/'&&i+1<n&&text[i+1]==='*'){
      const sl=line,sc=col;
      const end=text.indexOf('*/',i+2);
      if(end<0)return fail(UNTERMINATED);
      const raw=text.slice(i,end+2).replace(/\r\n?/g,'\n');
      removeList.push({kind:'块注释',line:sl,column:sc,text:raw});
      for(let k=i;k<end+2;k++)adv(text[k]);
      i=end+2;outParts.push(' ');continue;
    }
    if(c===','){
      const nxt=skipWsComments(i+1);
      if(nxt<n&&(text[nxt]==='}'||text[nxt]===']')){
        removeList.push({kind:'尾逗号',line:line,column:col,text:','});
        adv(c);i++;continue;
      }
      outParts.push(c);adv(c);i++;continue;
    }
    outParts.push(c);adv(c);i++;
  }
  clean=outParts.join('');
  if(/^[ \t\r\n]*$/.test(clean))return fail(EMPTY_CLEANED);
  let root;
  try{lexicalDepth(clean);root=makeParser(clean);}
  catch(e){if(e&&e.__code==='depth')return fail(DEPTH_MSG);return fail(SYNTAX_MSG);}
  const counter={nodes:0,objects:0,arrayElements:0,unsafeNumbers:0,overflowNumbers:0};
  try{scan(root,1,counter);}
  catch(e){
    if(e&&e.__code==='duplicate')return fail(DUP_MSG);
    if(e&&e.__code==='depth')return fail(DEPTH_MSG);
    if(e&&e.__code==='nodes')return fail(NODES_MSG);
    if(e&&e.__code==='arrayElements')return fail(ARRAY_MSG);
    return fail(SYNTAX_MSG);
  }
  const raw=pretty(root,0);
  if(raw.length>OUTPUT_LIMIT)return fail(OUTPUT_MSG);
  let lineComments=0,blockComments=0,trailing=0;
  const rows=[];
  for(let idx=0;idx<removeList.length;idx++){
    const r=removeList[idx];
    if(r.kind==='行注释')lineComments++;
    else if(r.kind==='块注释')blockComments++;
    else trailing++;
    rows.push({rowId:'R'+String(idx+1).padStart(5,'0'),kind:r.kind,line:r.line,column:r.column,text:r.text});
  }
  const stats={status:'ok',comments:lineComments+blockComments,lineComments:lineComments,blockComments:blockComments,trailingCommas:trailing,removals:rows.length,nodes:counter.nodes,objects:counter.objects,arrays:countArrays(root),arrayElements:counter.arrayElements,inputChars:inputChars,outputChars:raw.length,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
  const result=new String(raw);result.__xnJsonc={stats:stats,rows:rows};return result;
}
function jxToTs(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=800000;
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',emptyInput:'请粘贴 JSON 样例；第一行可写接口名',emptyBody:'接口名后没有 JSON 内容：请粘贴 JSON 样例',invalidName:'接口名不合法：请使用英文字母、数字、_ 或 $，不能以数字开头且不能是保留字',syntax:'JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号',duplicate:'JSON 成员重复：同一对象不能出现重复成员',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个',output:'输出过大：最多支持 800000 个输出字符'};
  const RESERVED=['break','case','catch','class','const','continue','debugger','default','delete','do','else','enum','export','extends','false','finally','for','function','if','import','in','instanceof','interface','let','new','null','package','private','protected','public','return','static','super','switch','this','throw','true','try','typeof','var','void','while','with','yield','implements','await'];
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function isIdent(k){if(!k.length)return false;const c0=k.charCodeAt(0);if(!((c0>=65&&c0<=90)||(c0>=97&&c0<=122)||c0===95||c0===36))return false;for(let z=1;z<k.length;z++){const c=k.charCodeAt(z);if(!((c>=65&&c<=90)||(c>=97&&c<=122)||(c>=48&&c<=57)||c===95||c===36))return false;}return true;}
  const source=s==null?'':String(s),inputChars=source.length;
  if(inputChars>INPUT_LIMIT)return fail(MSG.input);
  const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
  if(/^[ \t\r\n]*$/.test(text))return fail(MSG.emptyInput);
  let name='Root',body=text;
  const nl=text.indexOf('\n');
  if(nl>=0){
    const cand=text.slice(0,nl).replace(/^[ \t\r]+|[ \t\r]+$/g,'');
    if(cand){
      const c0=cand.charAt(0);
      const isJsonStart=c0==='{'||c0==='['||c0==='"'||c0==='-'||(c0>='0'&&c0<='9')||cand==='true'||cand==='false'||cand==='null';
      if(!isJsonStart){
        if(!isIdent(cand)||RESERVED.indexOf(cand)>=0)return fail(MSG.invalidName);
        name=cand;body=text.slice(nl+1);
      }
    }
  }
  if(/^[ \t\r\n]*$/.test(body))return fail(MSG.emptyBody);
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e;};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items:items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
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
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  let root;
  try{lexicalDepth(body);root=makeParser(body);}
  catch(e){if(e&&e.__code==='depth')return fail(MSG.depth);return fail(MSG.syntax);}
  const counter={nodes:0,objects:0,arrayElements:0};
  try{scan(root,1,counter);}
  catch(e){
    if(e&&e.__code==='duplicate')return fail(MSG.duplicate);
    if(e&&e.__code==='depth')return fail(MSG.depth);
    if(e&&e.__code==='nodes')return fail(MSG.nodes);
    if(e&&e.__code==='arrayElements')return fail(MSG.arrayElements);
    return fail(MSG.syntax);
  }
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
  const interfaces=[],used=new Map();
  function reserve(base){let nm=base,k=2;while(used.has(nm)){nm=base+String(k);k++;}used.set(nm,true);return nm;}
  function pascal(k){
    const segs=String(k).split(/[^A-Za-z0-9]+/).filter(Boolean);
    if(!segs.length)return 'Type';
    let out=segs.map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join('');
    if(out.charAt(0)>='0'&&out.charAt(0)<='9')out='Type'+out;
    return out;
  }
  function hasTopUnion(t){
    let d=0;
    for(let z=0;z<t.length-2;z++){
      const c=t[z];
      if(c==='(')d++;
      else if(c===')')d--;
      else if(d===0&&t.slice(z,z+3)===' | ')return true;
    }
    return false;
  }
  function wrapArray(t){if(t==='unknown')return 'unknown[]';return hasTopUnion(t)?'('+t+')[]':t+'[]';}
  function cat(v){if(v.kind==='object')return 'object';if(v.kind==='array')return 'array';if(v.kind==='null')return 'null';if(v.kind==='boolean')return 'boolean';if(v.kind==='number')return 'number';return 'string';}
  function buildInterface(nodes,base,kind){
    const nm=reserve(base);
    const iface={name:nm,kind:kind||'nested',fields:[]};
    interfaces.push(iface);
    const order=[],per=new Map();
    for(const obj of nodes){
      for(const pair of obj.pairs){
        const k=pair[0];
        if(!per.has(k)){per.set(k,[]);order.push(k);}
        per.get(k).push(pair[1]);
      }
    }
    for(const k of order){
      const vals=per.get(k);
      const optional=vals.length<nodes.length;
      iface.fields.push({key:k,type:inferValues(vals,pascal(k)),optional:optional});
    }
    return nm;
  }
  function inferSingle(v,base){
    const c=cat(v);
    if(c==='object')return buildInterface([v],base);
    if(c==='array')return inferValues([v],base);
    return c;
  }
  function inferValues(vals,base){
    if(!vals.length)return 'unknown';
    const cats=vals.map(cat);
    if(cats.every(c=>c==='object'))return buildInterface(vals,base);
    if(cats.every(c=>c==='array')){
      const elems=[];
      for(const arr of vals)for(const x of arr.items)elems.push(x);
      if(!elems.length)return 'unknown[]';
      return wrapArray(inferValues(elems,base));
    }
    const types=[];
    for(const v of vals){const t=inferSingle(v,base);if(types.indexOf(t)<0)types.push(t);}
    return types.join(' | ');
  }
  function keyText(k){return isIdent(k)?k:quote(k);}
  function renderInterface(iface){
    const lines=['export interface '+iface.name+' {'];
    for(const f of iface.fields)lines.push('  '+keyText(f.key)+(f.optional?'?':'')+': '+f.type+';');
    lines.push('}');
    return lines.join('\n');
  }
  let rootKind,raw;
  if(root.kind==='object'){
    rootKind='object';
    buildInterface([root],name,'root');
    raw=interfaces.map(renderInterface).join('\n\n');
  }else if(root.kind==='array'){
    rootKind='array';
    let rootType;
    if(!root.items.length)rootType='unknown[]';
    else rootType=wrapArray(inferValues(root.items,name+'Item'));
    const decl='export type '+name+' = '+rootType+';';
    if(interfaces.length){interfaces[0].kind='item';raw=decl+'\n\n'+interfaces.map(renderInterface).join('\n\n');}
    else raw=decl;
  }else{
    rootKind='scalar';
    raw='export type '+name+' = '+inferSingle(root,name)+';';
  }
  if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
  let arrays=0;const stack=[root];
  while(stack.length){
    const v=stack.pop();
    if(v.kind==='array'){arrays++;for(const x of v.items)stack.push(x);}
    else if(v.kind==='object'){for(const pair of v.pairs)stack.push(pair[1]);}
  }
  const rows=[];
  let totalFields=0,totalOptional=0;
  for(let idx=0;idx<interfaces.length;idx++){
    const iface=interfaces[idx];
    let optional=0;
    for(const f of iface.fields)if(f.optional)optional++;
    rows.push({rowId:'I'+String(idx+1).padStart(5,'0'),name:iface.name,kind:iface.kind,fields:iface.fields.length,optional:optional});
    totalFields+=iface.fields.length;totalOptional+=optional;
  }
  const stats={status:'ok',interfaces:rows.length,fields:totalFields,optional:totalOptional,arrays:arrays,objects:counter.objects,nodes:counter.nodes,arrayElements:counter.arrayElements,inputChars:inputChars,outputChars:raw.length,rootKind:rootKind,limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
  const result=new String(raw);result.__xnJson2ts={stats:stats,rows:rows};return result;
}
function jxNumSafe(s){
  const INPUT_LIMIT=1000000,NODE_LIMIT=40000,DEPTH_LIMIT=256,ARRAY_LIMIT=20000,OUTPUT_LIMIT=800000,MAX_SAFE='9007199254740991';
  const MSG={input:'输入过大：最多支持 1000000 个 UTF-16 码元',emptyInput:'请粘贴 JSON 文本，再点击「检测」',syntax:'JSON 解析失败：JSON 语法不正确，请检查括号、引号和逗号',duplicate:'JSON 成员重复：同一对象不能出现重复成员',depth:'JSON 嵌套过深：最多支持 256 层，根节点计 1 层',nodes:'JSON 节点过多：最多支持 40000 个',arrayElements:'数组元素过多：合计最多支持 20000 个',output:'输出过大：最多支持 800000 个输出字符'};
  const SAFE_LINE='未发现超出安全范围的整数（±2^53-1）';
  function fail(msg){const e=new String(msg);e.__xnError=1;e.__xnField='value';return e;}
  function isIdent(k){if(!k.length)return false;const c0=k.charCodeAt(0);if(!((c0>=65&&c0<=90)||(c0>=97&&c0<=122)||c0===95||c0===36))return false;for(let z=1;z<k.length;z++){const c=k.charCodeAt(z);if(!((c>=65&&c<=90)||(c>=97&&c<=122)||(c>=48&&c<=57)||c===95||c===36))return false;}return true;}
  const source=s==null?'':String(s),inputChars=source.length;
  if(inputChars>INPUT_LIMIT)return fail(MSG.input);
  const text=source.charCodeAt(0)===0xFEFF?source.slice(1):source;
  if(/^[ \t\r\n]*$/.test(text))return fail(MSG.emptyInput);
  function lexicalDepth(t){
    let depth=0,inStr=false,esc=false;
    for(let j=0;j<t.length;j++){
      const c=t[j];
      if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue;}
      if(c==='"')inStr=true;
      else if(c==='{'||c==='['){if(++depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}}
      else if(c==='}'||c===']')depth--;
    }
  }
  function makeParser(t){
    const n=t.length,escMap={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
    const numberRe=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    let i=0;
    const syntax=()=>{const e=new Error('syntax');e.__code='syntax';throw e;};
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
      ws();
      if(i>=n)syntax();
      const ch=t[i];
      if(ch==='{'){
        i++;const pairs=[];ws();
        if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
        while(true){
          ws();if(i>=n||t[i]!=='"')syntax();
          const key=parseString();
          ws();if(t[i]!==':')syntax();i++;
          const val=parseValue();
          pairs.push([key,val]);
          ws();
          if(t[i]==='}'){i++;return {kind:'object',pairs:pairs};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]==='}')syntax();
        }
      }
      if(ch==='['){
        i++;const items=[];ws();
        if(t[i]===']'){i++;return {kind:'array',items:items};}
        while(true){
          items.push(parseValue());
          ws();
          if(t[i]===']'){i++;return {kind:'array',items:items};}
          if(t[i]!==',')syntax();i++;
          ws();if(t[i]===']')syntax();
        }
      }
      if(ch==='"')return {kind:'string',value:parseString()};
      if(t.startsWith('true',i)){i+=4;return {kind:'boolean',value:true};}
      if(t.startsWith('false',i)){i+=5;return {kind:'boolean',value:false};}
      if(t.startsWith('null',i)){i+=4;return {kind:'null',value:null};}
      numberRe.lastIndex=i;const m=numberRe.exec(t);
      if(m){const start=i,raw=m[0];i=numberRe.lastIndex;return {kind:'number',raw:raw,start:start};}
      syntax();
    }
    ws();const root=parseValue();ws();if(i!==n)syntax();
    return root;
  }
  function scan(v,depth,counter){
    counter.nodes++;
    if(counter.nodes>NODE_LIMIT){const e=new Error('nodes');e.__code='nodes';throw e;}
    if(depth>DEPTH_LIMIT){const e=new Error('depth');e.__code='depth';throw e;}
    if(v.kind==='object'){
      counter.objects++;
      const seen=new Set();
      for(const pair of v.pairs){
        if(seen.has(pair[0])){const e=new Error('duplicate');e.__code='duplicate';throw e;}
        seen.add(pair[0]);
        scan(pair[1],depth+1,counter);
      }
    }else if(v.kind==='array'){
      counter.arrayElements+=v.items.length;
      if(counter.arrayElements>ARRAY_LIMIT){const e=new Error('arrayElements');e.__code='arrayElements';throw e;}
      for(const child of v.items)scan(child,depth+1,counter);
    }
  }
  let root;
  try{lexicalDepth(text);root=makeParser(text);}
  catch(e){if(e&&e.__code==='depth')return fail(MSG.depth);return fail(MSG.syntax);}
  const counter={nodes:0,objects:0,arrayElements:0};
  try{scan(root,1,counter);}
  catch(e){
    if(e&&e.__code==='duplicate')return fail(MSG.duplicate);
    if(e&&e.__code==='depth')return fail(MSG.depth);
    if(e&&e.__code==='nodes')return fail(MSG.nodes);
    if(e&&e.__code==='arrayElements')return fail(MSG.arrayElements);
    return fail(MSG.syntax);
  }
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
  function analyzeNumber(raw){
    let str=raw;
    if(str.charAt(0)==='-')str=str.slice(1);
    let exp=0,mant=str;
    const eIdx=str.search(/[eE]/);
    if(eIdx>=0){
      mant=str.slice(0,eIdx);
      const expstr=str.slice(eIdx+1);
      const sign=expstr.charAt(0)==='-'?-1:1;
      const d=expstr.replace(/^[+-]/,'').replace(/^0+/,'')||'0';
      exp=(d.length>9?1000000000:Number(d))*sign;
    }
    let intp=mant,frac='';
    const dot=mant.indexOf('.');
    if(dot>=0){intp=mant.slice(0,dot);frac=mant.slice(dot+1);}
    const digits=(intp+frac).replace(/^0+/,'');
    if(!digits)return {isInt:true,unsafe:false};
    const shift=exp-frac.length;
    if(shift>=0){
      const eff=digits.length+shift;
      if(eff>16)return {isInt:true,unsafe:true};
      if(eff<16)return {isInt:true,unsafe:false};
      return {isInt:true,unsafe:digits+'0'.repeat(shift)>MAX_SAFE};
    }
    const k=-shift;
    if(k>digits.length)return {isInt:false,unsafe:false};
    if(/[^0]/.test(digits.slice(digits.length-k)))return {isInt:false,unsafe:false};
    const intdigits=digits.slice(0,digits.length-k)||'0';
    if(intdigits.length>16)return {isInt:true,unsafe:true};
    if(intdigits.length<16)return {isInt:true,unsafe:false};
    return {isInt:true,unsafe:intdigits>MAX_SAFE};
  }
  function lineCol(t,pos){
    let line=1,lineStart=0;
    for(let z=0;z<pos;z++){if(t[z]==='\n'){line++;lineStart=z+1;}}
    return {line:line,column:pos-lineStart+1};
  }
  function keyPath(base,k){return base+(isIdent(k)?'.'+k:'['+quote(k)+']');}
  const rows=[];let integers=0,numbers=0,arrays=0;
  function walk(v,path){
    if(v.kind==='object'){
      for(const pair of v.pairs)walk(pair[1],keyPath(path,pair[0]));
    }else if(v.kind==='array'){
      arrays++;
      for(let idx=0;idx<v.items.length;idx++)walk(v.items[idx],path+'['+idx+']');
    }else if(v.kind==='number'){
      numbers++;
      const a=analyzeNumber(v.raw);
      if(a.isInt)integers++;
      if(a.unsafe){
        const lc=lineCol(text,v.start);
        rows.push({rowId:'U'+String(rows.length+1).padStart(5,'0'),path:path,value:v.raw,line:lc.line,column:lc.column});
      }
    }
  }
  walk(root,'$');
  let raw;
  if(rows.length){
    raw='不安全数值 '+rows.length+' 处\n'+rows.map(r=>r.path+': '+r.value+'（超出安全整数）').join('\n');
  }else raw=SAFE_LINE;
  if(raw.length>OUTPUT_LIMIT)return fail(MSG.output);
  const stats={status:'ok',unsafe:rows.length,integers:integers,numbers:numbers,objects:counter.objects,arrays:arrays,nodes:counter.nodes,arrayElements:counter.arrayElements,inputChars:inputChars,outputChars:raw.length,resultKind:rows.length?'unsafe':'safe',limits:{input:INPUT_LIMIT,nodes:NODE_LIMIT,depth:DEPTH_LIMIT,arrayElements:ARRAY_LIMIT,output:OUTPUT_LIMIT}};
  const result=new String(raw);result.__xnJsonNum={stats:stats,rows:rows};return result;
}
const GEN={ fmt:jsonFmt,min:jsonMin,lint:jsonLint,esc:jsonEsc,keys:jsonKeys,path:jxPath,diff:jxDiff,merge:jxMerge,tocsv:jxToCsv,fromcsv:csvToJx,tree:jxTree,flat:jxFlatten,unflat:jxUnflatten,schema:jxSchema,sort:jxSort,clean:jxClean,keystats:jxKeysStats,types:jxTypeStats,pathvals:jxPathValues,renamekey:jxRenameKeys,sortkeys:jxSortKeys,uniq:jxUniq,jsonl:jxJsonl,jsonptr:jxPointer,pickkeys:jxPickKeys,dropkeys:jxDropKeys,jsonbase64:jxBase64,groupby:jxGroupBy,aggregate:jxAggregate,jsonpatch:jxPatch,jsonc:jxJsonc,json2ts:jxToTs,jsonnum:jxNumSafe };

window.TOOLSET_GEN=GEN;
