
const TOOLS=[{"key": "outline", "name": "Markdown 标题大纲", "desc": "从长文提取标题层级，输出缩进大纲与各级数量", "impl": "agentOutline"}, {"key": "md2html", "name": "Markdown 转 HTML", "desc": "把 Markdown 报告转成可嵌入的 HTML 片段", "impl": "agentMd2Html"}, {"key": "keyword", "name": "关键词提取", "desc": "中文/英文段落 → Top10 高频词与权重", "impl": "agentKeywords"}, {"key": "linechart", "name": "SVG 折线图生成", "desc": "输入一组数值，生成折线图与最大最小值", "impl": "agentLineChart"}, {"key": "chart", "name": "SVG 图表生成", "desc": "每行一个标签与数值，生成柱状图", "impl": "agentSvgChart"}, {"key": "batchlist", "name": "批量裁剪清单", "desc": "每行一个条目 → 带检查点与进度的清单", "impl": "agentBatchTrim"}, {"key": "casestyle", "name": "命名风格转换", "desc": "英文词组 → camel/Pascal/snake/kebab/CONST 五种风格", "impl": "agentNameCase"}, {"key": "recovery", "name": "恢复码生成", "desc": "设置组数与每组位数，生成恢复码", "impl": "agentRecovery"}, {"key": "headers", "name": "HTTP 头速查", "desc": "状态码、常用请求/响应头与排查顺序", "impl": "agentHeaders"}, {"key": "zod", "name": "JSON 转 Zod Schema", "desc": "JSON 对象 → z.object 嵌套 schema 代码", "impl": "agentZod"}, {"key": "structdiff", "name": "JSON 结构对比", "desc": "两段 JSON 分区填写，按路径列出差异", "impl": "agentStructDiff"}, {"key": "hmac", "name": "HMAC 与加盐哈希", "desc": "设置密钥与消息，生成 HMAC 与加盐哈希", "impl": "agentHmac"}, {"key": "jwt", "name": "JWT 解码", "desc": "JWT → header / payload / 过期时间", "impl": "agentJwt"}, {"key": "j2yaml", "name": "JSON 转 YAML", "desc": "JSON 对象 → YAML 文本", "impl": "agentJ2Yaml"}, {"key": "ring", "name": "环形进度生成", "desc": "设置百分比/尺寸/线宽/颜色，生成环形进度 SVG", "impl": "agentRing"}, {"key": "table2json", "name": "表格转 JSON", "desc": "Markdown 表格 → JSON 数组", "impl": "agentTable2Json"}, {"key": "promptcheck", "name": "Prompt 结构检查", "desc": "粘贴 Prompt → 五项结构评分与缺失建议", "impl": "agentPromptCheck"}, {"key": "tokenbudget", "name": "上下文 Token 预算", "desc": "分段文本 → 各段 token 估算与预算余量", "impl": "agentTokenBudget"}, {"key": "tooldesc", "name": "工具描述生成", "desc": "工具名与参数 → function calling JSON Schema", "impl": "agentToolDesc"}, {"key": "ragchunk", "name": "RAG 分块预览", "desc": "块大小与正文 → 分块数量、重叠与片段预览", "impl": "agentRagChunk"}, {"key": "jsonschema", "name": "JSON Schema 校验", "desc": "schema 与数据 → 类型/必填/枚举校验结果", "impl": "agentJsonSchema"}, {"key": "sysprompt", "name": "系统提示拼装", "desc": "角色/任务/约束/输出 → 结构化系统提示", "impl": "agentSysPrompt"}, {"key": "citeformat", "name": "引用清单生成", "desc": "链接列表 → 编号引用与 Markdown 脚注", "impl": "agentCiteFormat"}, {"key": "fewshot", "name": "Few-shot 样例生成", "desc": "每行「输入=>输出」→ JSON 样例数组", "impl": "agentFewShot"}, {"key": "regexexplain", "name": "正则表达式解释", "desc": "输入正则 → 逐段含义与语法检查", "impl": "agentRegexExplain"}, {"key": "costcalc", "name": "模型成本估算", "desc": "tokens 与单价 → 单次调用费用明细", "impl": "agentCostCalc"}, {"key": "tooldef", "name": "工具定义生成", "desc": "名称|描述 + 参数 → function JSON", "impl": "agToolDef"}, {"key": "evalset", "name": "评测集生成", "desc": "输入|期望 → JSONL 用例", "impl": "agEvalset"}, {"key": "jsonlcheck", "name": "JSONL 校验", "desc": "逐行校验并定位错误行", "impl": "agJsonlCheck"}, {"key": "promptdiff", "name": "Prompt 差异", "desc": "两个 Prompt 行级差异", "impl": "agPromptDiff"}, {"key": "guardrail", "name": "输出护栏检查", "desc": "代码块/密钥/链接/TODO 检查", "impl": "agGuardrail"}, {"key": "taskplan", "name": "任务拆解模板", "desc": "目标 + 子任务 → 带验收字段", "impl": "agTaskPlan"}, {"key": "agentcard", "name": "能力卡生成", "desc": "名称|用途|输入|输出|限制 → MD", "impl": "agCard"}, {"key": "routertable", "name": "工具路由表", "desc": "工具:触发词 → Markdown 表", "impl": "agRouterTable"}, {"key": "jsonrepair", "name": "JSON 修复", "desc": "去注释/尾逗号后重新解析", "impl": "agJsonRepair"}, {"key": "msgtrim", "name": "对话裁剪", "desc": "预算 + 多轮对话 → 保留最近", "impl": "agMsgTrim"}];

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
function pctOf(s){const a=s.split('/').map(x=>Number(x.trim()));if(a.length<2||!a[1]||isNaN(a[0])||isNaN(a[1]))return '请输入 a/b，如 25/200';return (a[0]/a[1]*100).toFixed(2)+'%'}
function discPrice(s){const a=s.split(/[,，]/).map(x=>Number(x.trim()));if(a.length<2||isNaN(a[0])||isNaN(a[1]))return '请输入 原价,折扣，如 200,8';const pay=a[0]*a[1]/10;return '折后 '+pay.toFixed(2)+'（省 '+(a[0]-pay).toFixed(2)+'）'}
function avgMed(s){const a=s.split(/[,，\s]+/).map(Number).filter(x=>!isNaN(x));if(!a.length)return '请输入数字，逗号分隔';const avg=a.reduce((x,y)=>x+y,0)/a.length;const b=[...a].sort((x,y)=>x-y);const m=b.length%2?b[(b.length-1)/2]:(b[b.length/2-1]+b[b.length/2])/2;return '平均 '+avg+'｜中位数 '+m+'｜个数 '+a.length}
function roundN(s){const a=s.split(/[,，]/).map(x=>x.trim());const n=Number(a[0]),d=Number(a[1]||0);if(isNaN(n)||isNaN(d))return '请输入 数字,位数，如 3.14159,2';return n.toFixed(Math.max(0,Math.min(10,d)))}
function thousand(s){const t=s.trim();if(!t)return '';const neg=t.startsWith('-');const x=neg?t.slice(1):t;const p=x.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return (neg?'-':'')+p.join('.')}
function rnd(n){const a=new Uint32Array(n);crypto.getRandomValues(a);return a}
function pwGen(s){const n=Math.max(4,Math.min(64,Number(s)||16));const cs='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';return [...rnd(n)].map(x=>cs[x%cs.length]).join('')}
function pinGen(s){const n=Math.max(3,Math.min(12,Number(s)||6));return [...rnd(n)].map(x=>String(x%10)).join('')}
function uuid4(){const b=rnd(4);const h=[...b].map(x=>x.toString(16).padStart(8,'0')).join('');const y=(((parseInt(h.slice(16,20),16)&0x3fff)|0x8000).toString(16)).padStart(4,'0');return h.slice(0,8)+'-'+h.slice(8,12)+'-4'+h.slice(13,16)+'-'+y+'-'+h.slice(20,32)}
function randStr(s){const n=Math.max(1,Math.min(64,Number(s)||10));const cs='abcdefghijklmnopqrstuvwxyz0123456789';return [...rnd(n)].map(x=>cs[x%cs.length]).join('')}
function pwScore(s){if(!s)return '输入密码以评分';let sc=0;if(s.length>=8)sc++;if(s.length>=12)sc++;if(/[a-z]/.test(s)&&/[A-Z]/.test(s))sc++;if(/\d/.test(s))sc++;if(/[^A-Za-z0-9]/.test(s))sc++;return '长度 '+s.length+'｜得分 '+sc+'/5｜'+['很弱','弱','中','强','很强'][Math.min(sc,4)]}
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
function cleanTrim(s){return s.split('\n').map(x=>x.trim()).join('\n')}
function dropEmpty(s){return s.split('\n').filter(x=>x.trim()).join('\n')}
function dedupeLines(s){const seen=new Set();return s.split('\n').filter(x=>{if(seen.has(x))return false;seen.add(x);return true}).join('\n')}
function sortLines(s){return s.split('\n').sort((a,b)=>a.localeCompare(b,'zh')).join('\n')}
function textStat(s){const lines=s?s.split('\n').length:0;const words=(s.match(/[A-Za-z0-9_]+/g)||[]).length;const cjk=(s.match(/[\u4e00-\u9fa5]/g)||[]).length;return '行 '+lines+'｜字符 '+s.length+'｜英文词 '+words+'｜中文 '+cjk}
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
function baseConv(s){const p=s.trim().split(/\s+/);if(p.length<3)return '格式：值 源进制 目标进制，如 ff 16 10';const from=+p[1],to=+p[2];if(!(from>=2&&from<=36)||!(to>=2&&to<=36))return '进制范围 2~36';const n=parseInt(p[0],from);if(isNaN(n))return '值无法按 '+from+' 进制解析';return p[0]+' ('+from+') = '+n.toString(to)+' ('+to+')'}
function baseAll(s){const t=s.trim().toLowerCase();let n;if(/^-?0x/.test(t))n=parseInt(t,16);else if(/^-?0b/.test(t))n=parseInt(t.replace('0b',''),2);else if(/^-?0o/.test(t))n=parseInt(t.replace('0o',''),8);else n=parseInt(t,10);if(isNaN(n))return '格式：255 / 0xff / 0b1111 / 0o377';const sign=n<0?'-':'';const a=Math.abs(n);return 'DEC: '+n+'\nHEX: '+sign+a.toString(16)+'\nBIN: '+sign+a.toString(2)+'\nOCT: '+sign+a.toString(8)}
function bitView(s){const n=parseInt(s.trim(),0);if(isNaN(n))return '格式：255 或 0xff';const u=n>>>0;const bin=u.toString(2).padStart(32,'0');const idx=[];for(let i=0;i<32;i++)if((u>>>(31-i))&1)idx.push(31-i);return '32 位: '+bin.match(/.{4}/g).join(' ')+'\n置位下标: '+(idx.length?idx.join(', '):'(无)')+'\n置位个数: '+idx.length+'\n无符号值: '+u}
function bitOps(s){const t=s.trim();let m=t.match(/^(-?\d+)\s*(<<|>>>|>>|\^|&|\|)\s*(-?\d+)$/);if(m){const a=+m[1],b=+m[3],op=m[2];let r;if(op==='&')r=a&b;else if(op==='|')r=a|b;else if(op==='^')r=a^b;else if(op==='<<')r=a<<b;else if(op==='>>')r=a>>b;else r=a>>>b;return t+' = '+r+'（0x'+(r>>>0).toString(16)+'）'}m=t.match(/^~\s*(-?\d+)$/);if(m){const r=~(+m[1]);return t+' = '+r+'（0x'+(r>>>0).toString(16)+'）'}return '格式：12 & 10 / 12 | 10 / 12 ^ 10 / 12 << 2 / 12 >> 2 / ~5'}
function codePoints(s){if(!s)return '输入文本以查看码点';const cps=[...s].map(c=>c.codePointAt(0));return '字符数: '+cps.length+'\n码点(十进制): '+cps.join(' ')+'\n码点(十六进制): '+cps.map(c=>'U+'+c.toString(16).toUpperCase().padStart(4,'0')).join(' ')+'\nUTF-8 字节: '+[...new TextEncoder().encode(s)].join(' ')}
function splitPair(s){const i=s.indexOf('\n===\n');if(i<0)return null;return [s.slice(0,i),s.slice(i+5)]}
function lcsDiff(A,B){const n=A.length,m=B.length;const dp=Array.from({length:n+1},()=>new Uint32Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=A[i]===B[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);const out=[];let i=0,j=0;while(i<n||j<m){if(i<n&&j<m&&A[i]===B[j]){out.push({t:'=',v:A[i]});i++;j++}else if(j<m&&(i>=n||dp[i][j+1]>dp[i+1][j])){out.push({t:'+',v:B[j]});j++}else{out.push({t:'-',v:A[i]});i++}}return out}
function diffLines(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const A=p[0].split('\n'),B=p[1].split('\n');if(A.length*B.length>400000)return '文本过大（行数乘积 > 40 万）';return lcsDiff(A,B).map(d=>d.t+' '+d.v).join('\n')}
function diffStats(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const A=p[0].split('\n'),B=p[1].split('\n');if(A.length*B.length>400000)return '文本过大（行数乘积 > 40 万）';const rows=lcsDiff(A,B);const add=rows.filter(d=>d.t==='+').length,del=rows.filter(d=>d.t==='-').length,same=rows.filter(d=>d.t==='=').length;const tot=A.length+B.length;const sim=tot?2*same/tot*100:100;return '新增行 '+add+'\n删除行 '+del+'\n相同行 '+same+'\n行相似度 '+sim.toFixed(1)+'%'}
function textSim(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const bg=t=>{const m=new Map();for(let i=0;i<t.length-1;i++){const g=t.slice(i,i+2);m.set(g,(m.get(g)||0)+1)}return m};const a=bg(p[0]),b=bg(p[1]);let common=0,total=0;for(const [g,c] of a){total+=c;if(b.has(g))common+=Math.min(c,b.get(g))}for(const c of b.values())total+=c;const sim=total?2*common/total*100:100;return '字符二元组相似度: '+sim.toFixed(2)+'%\n原文长度 '+p[0].length+'｜新文长度 '+p[1].length}
function unifiedDiff(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const A=p[0].split('\n'),B=p[1].split('\n');if(A.length*B.length>400000)return '文本过大（行数乘积 > 40 万）';return '--- 原文\n+++ 新文\n@@\n'+lcsDiff(A,B).map(d=>(d.t==='='?' ':d.t)+d.v).join('\n')}
function firstDiff(s){const p=splitPair(s);if(!p)return '用一行 === 分隔两段文本';const a=p[0],b=p[1];const n=Math.min(a.length,b.length);let i=0;while(i<n&&a[i]===b[i])i++;if(i===n&&a.length===b.length)return '两段文本完全一致（长度 '+a.length+'）';const line=a.slice(0,i).split('\n').length;const col=i-a.lastIndexOf('\n',i-1);const c=8;return '首个差异：原文第 '+line+' 行第 '+col+' 列（字符偏移 '+i+'）\n原文: '+JSON.stringify(a.slice(Math.max(0,i-c),i+c))+'\n新文: '+JSON.stringify(b.slice(Math.max(0,i-c),i+c))}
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
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  if(!rawAll.trim())return fail('请输入 Markdown 文本','value');
  const lines=rawAll.split(/\r?\n/);const out=[];const cnt={1:0,2:0,3:0,4:0,5:0,6:0};
  for(const ln of lines){const m=ln.match(/^(#{1,6})\s+(.*)$/);if(!m)continue;const lv=m[1].length;cnt[lv]++;out.push('  '.repeat(lv-1)+'- '+m[2].trim()+'  [H'+lv+']')}
  if(!out.length)return fail('格式：未找到 Markdown 标题（以 # 开头）','value');
  const rawOut='标题 '+out.length+' 个\n'+out.join('\n')+'\n\n各级数量：'+[1,2,3,4,5,6].map(l=>'H'+l+' '+cnt[l]).join('｜');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const h1=cnt[1],h2=cnt[2],h3p=cnt[3]+cnt[4]+cnt[5]+cnt[6];
  const vals=[['一级标题',h1],['二级标题',h2],['三级及以下',h3p]];
  const mxc=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'O'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mxc>0?Math.round(it[1]/mxc*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,headings:out.length,h1:h1,h2:h2,h3plus:h3p,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYOutline={stats:stats,rows:rows};return outObj;
}
function agentMd2Html(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  if(!rawAll.trim())return fail('请输入 Markdown 文本','value');
  const esc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const inline=x=>esc(x).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>');
  const out=[];let list=false;let headings=0,listItems=0,paragraphs=0;
  for(const raw of rawAll.split(/\r?\n/)){
    const ln=raw.trimEnd();
    const h=ln.match(/^(#{1,6})\s+(.*)$/);
    if(h){if(list){out.push('</ul>');list=false}out.push('<h'+h[1].length+'>'+inline(h[2])+'</h'+h[1].length+'>');headings++;continue}
    const li=ln.match(/^\s*[-*]\s+(.*)$/);
    if(li){if(!list){out.push('<ul>');list=true}out.push('<li>'+inline(li[1])+'</li>');listItems++;continue}
    if(list){out.push('</ul>');list=false}
    if(!ln.trim()){continue}
    out.push('<p>'+inline(ln)+'</p>');paragraphs++;
  }
  if(list)out.push('</ul>');
  const rawOut=out.join('\n');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const vals=[['标题块',headings],['列表项',listItems],['段落块',paragraphs]];
  const mxc=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'M'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mxc>0?Math.round(it[1]/mxc*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,headings:headings,listItems:listItems,paragraphs:paragraphs,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMd={stats:stats,rows:rows};return outObj;
}
function agentKeywords(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const t=rawAll.trim();if(!t)return fail('请输入中文或英文段落','value');
  const stop=new Set(['的','了','和','是','在','我','有','就','不','人','都','一','一个','上','也','很','到','说','要','去','你','会','着','没有','看','好','自己','这','那','与','及','或','而','被','把','让','对','从','为','以','于','中','之','其','并','等','个','我们','你们','他们','以及','但是','因为','所以','如果','可以','需要','进行','通过','这个','那个','什么','怎么','如何']);
  const freq=new Map();let zhCount=0,enCount=0;
  for(const seg of (t.match(/[\u4e00-\u9fa5]{2,}/g)||[])){for(let i=0;i<seg.length-1;i++){const g=seg.slice(i,i+2);if(stop.has(g))continue;freq.set(g,(freq.get(g)||0)+1);zhCount++}}
  const enStop=new Set(['the','and','for','with','that','this','from','are','was','were','have','has','had','not','but','you','your','can','will','would','should','there','their','they','them','then','than','into','about','over','under','more','most','some','such','only','also','been','being','when','what','which','who','how','why','all','any','each','other','our','out','use','using','used']);
  for(const w of (t.toLowerCase().match(/[a-z][a-z0-9_+-]{2,}/g)||[])){if(enStop.has(w))continue;freq.set(w,(freq.get(w)||0)+1);enCount++}
  const top=[...freq.entries()].sort((a,b)=>b[1]-a[1]).slice(0,10);
  if(!top.length)return fail('格式：未提取到关键词（文本过短或无有效词）','value');
  const max=top[0][1];
  const rawOut='Top '+top.length+' 关键词（权重=词频/最高词频）\n'+top.map(([k,v],i)=>String(i+1).padStart(2)+'. '+k+'  ×'+v+'  权重 '+(v/max).toFixed(2)).join('\n');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const vals=[['中文词次',zhCount],['英文词次',enCount],['关键词种',freq.size]];
  const mxc=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const outRows=vals.map(function(it,k){return {rowId:'K'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mxc>0?Math.round(it[1]/mxc*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,zhCount:zhCount,enCount:enCount,uniq:freq.size,topCount:top.length,maxFreq:max,outputLines:rawOut.split('\n').length,items:outRows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYKeyword={stats:stats,rows:outRows};return outObj;
}
function agentLineChart(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  if(!rawAll.trim())return fail('格式：12,18,9,24（逗号分隔数值，至少 2 个）','value');
  const nums=rawAll.split(/[,，\s]+/).map(Number).filter(x=>isFinite(x));
  if(nums.length<2)return fail('格式：12,18,9,24（逗号分隔数值，至少 2 个）','value');
  const W=640,H=220,P=30;const mn=Math.min(...nums),mx=Math.max(...nums);const span=(mx-mn)||1;
  const pts=nums.map((v,i)=>[P+i*(W-2*P)/(nums.length-1), H-P-(v-mn)/span*(H-2*P)]);
  const poly=pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const dots=pts.map(p=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3" fill="#4338ca"/>').join('');
  const rawOut='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><rect width="100%" height="100%" fill="#fff"/><line x1="'+P+'" y1="'+(H-P)+'" x2="'+(W-P)+'" y2="'+(H-P)+'" stroke="#cbd5e1"/><line x1="'+P+'" y1="'+P+'" x2="'+P+'" y2="'+(H-P)+'" stroke="#cbd5e1"/><polyline fill="none" stroke="#4338ca" stroke-width="2" points="'+poly+'"/>'+dots+'</svg>\n\n最大值 '+mx+'｜最小值 '+mn+'｜个数 '+nums.length+'｜末值 '+nums[nums.length-1];
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  let up=0,down=0,flat=0;
  for(let i=1;i<nums.length;i++){const d=nums[i]-nums[i-1];if(d>0)up++;else if(d<0)down++;else flat++;}
  const vals=[['上升段',up],['下降段',down],['持平段',flat]];
  const mxc=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const outRows=vals.map(function(it,k){return {rowId:'L'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mxc>0?Math.round(it[1]/mxc*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,points:nums.length,mn:mn,mx:mx,last:nums[nums.length-1],up:up,down:down,flat:flat,outputLines:rawOut.split('\n').length,items:outRows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYLine={stats:stats,rows:outRows};return outObj;
}
function agentSvgChart(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const rows=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(.+?)\s*[:：,，]\s*(-?\d+(?:\.\d+)?)$/);return m?{k:m[1],v:+m[2]}:null}).filter(Boolean);
  if(!rows.length)return fail('格式：每行一个「标签:数值」，如 一月:12','value');
  const W=640,rowH=34,P=110,H=rows.length*rowH+20;const mx=Math.max(...rows.map(r=>Math.abs(r.v)))||1;
  const bars=rows.map((r,i)=>{const w=Math.max(2,Math.abs(r.v)/mx*(W-P-60));const y=10+i*rowH;const color=r.v<0?'#dc2626':'#4338ca';return '<text x="8" y="'+(y+15)+'" font-size="12" fill="#334155">'+String(r.k).slice(0,14)+'</text><rect x="'+P+'" y="'+y+'" width="'+w.toFixed(1)+'" height="18" rx="3" fill="'+color+'"/><text x="'+(P+w+6).toFixed(1)+'" y="'+(y+14)+'" font-size="12" fill="#475569">'+r.v+'</text>'}).join('');
  const rawOut='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><rect width="100%" height="100%" fill="#fff"/>'+bars+'</svg>\n\n共 '+rows.length+' 项｜最大绝对值 '+mx;
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const positive=rows.filter(r=>r.v>0).length,negative=rows.filter(r=>r.v<0).length,zero=rows.filter(r=>r.v===0).length;
  const vals=[['正数项',positive],['负数项',negative],['零值项',zero]];
  const mxc=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const outRows=vals.map(function(it,k){return {rowId:'C'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mxc>0?Math.round(it[1]/mxc*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,entries:rows.length,positive:positive,negative:negative,zero:zero,maxAbs:mx,outputLines:rawOut.split('\n').length,items:outRows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYChart={stats:stats,rows:outRows};return outObj;
}
function agentBatchTrim(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const items=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!items.length)return fail('请输入条目（每行一个文件名/任务）','value');
  const n=items.length;
  const out=items.map((x,i)=>'- ['+(i===0?'x':' ')+'] '+x+'  ('+(i+1)+'/'+n+')');
  const rawOut='共 '+n+' 项｜已完成 1｜进度 '+Math.round(1/n*100)+'%\n'+out.join('\n')+'\n\n进度条：'+'█'.repeat(Math.max(1,Math.round(1/n*20))).padEnd(20,'░');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const pct=Math.round(1/n*100),filled=Math.max(1,Math.round(1/n*20));
  const vals=[['条目数',n],['已完成',1],['待办',n-1]];
  const mx=n;
  const rows=vals.map(function(it,k){return {rowId:'B'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,entries:n,completed:1,pending:n-1,progressPct:pct,barFilled:filled,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYBatchTrim={stats:stats,rows:rows};return outObj;
}
function agentNameCase(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const t=rawAll.trim();if(!t)return fail('请输入英文词组或变量名，如 user profile id','value');
  const words=t.replace(/([a-z0-9])([A-Z])/g,'$1 $2').split(/[\s_\-]+/).filter(Boolean).map(w=>w.toLowerCase());
  if(!words.length)return fail('格式：未识别到英文单词','value');
  const cap=w=>w.charAt(0).toUpperCase()+w.slice(1);
  const rawOut='camelCase: '+words.map((w,i)=>i?cap(w):w).join('')+
    '\nPascalCase: '+words.map(cap).join('')+
    '\nsnake_case: '+words.join('_')+
    '\nkebab-case: '+words.join('-')+
    '\nCONSTANT_CASE: '+words.join('_').toUpperCase();
  const wc=words.length,longest=Math.max.apply(null,words.map(function(w){return w.length})),chars=words.reduce(function(a,w){return a+w.length},0);
  const vals=[['单词数',wc],['最长词',longest],['总字符',chars]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'N'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,words:wc,longest:longest,chars:chars,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYCaseStyle={stats:stats,rows:rows};return outObj;
}
function agentRecovery(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const m=rawAll.trim().match(/^(\d+)\s*[x×,\s]\s*(\d+)$/);if(!m)return fail('格式：10,4（组数,每组字符数）','value');
  const groups=Math.min(Math.max(+m[1],1),200),len=Math.min(Math.max(+m[2],4),12);
  const cs='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const buf=new Uint32Array(groups*len);
  (crypto.getRandomValues?crypto.getRandomValues(buf):buf.forEach((_,i)=>buf[i]=Math.random()*4294967296));
  const codes=[];for(let g=0;g<groups;g++){let c='';for(let i=0;i<len;i++)c+=cs[buf[g*len+i]%cs.length];codes.push(c.slice(0,Math.ceil(len/2))+'-'+c.slice(Math.ceil(len/2)))}
  const rawOut='恢复码 '+groups+' 组 × '+len+' 位（去除易混 0O1I）\n'+codes.join('\n');
  const chars=groups*len;
  const vals=[['组数',groups],['位长',len],['字符数',chars]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'R'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,groups:groups,len:len,chars:chars,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYRecovery={stats:stats,rows:rows};return outObj;
}
function agentHeaders(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'topic';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','topic');
  const t=rawAll.trim();
  const status='HTTP 状态码速查\n200 OK｜201 Created｜204 No Content\n301 永久重定向｜302 临时重定向｜304 Not Modified\n400 参数错误｜401 未认证｜403 无权限｜404 不存在｜409 冲突｜422 语义错误｜429 限流\n500 服务端错误｜502 网关错误｜503 不可用｜504 网关超时';
  const req='常用请求头\nAccept｜Accept-Encoding｜Authorization｜Content-Type｜Cookie｜Origin｜Referer｜User-Agent｜X-Request-Id';
  const res='常用响应头\nCache-Control｜Content-Type｜ETag｜Location｜Set-Cookie｜Strict-Transport-Security｜X-Content-Type-Options';
  const chk='排查顺序：确认状态码 → 看 X-Request-Id 关联日志 → 核 Request/Response 头 → 复现请求';
  let rawOut,topic;
  if(t==='状态码'){rawOut=status;topic='状态码'}
  else if(t==='请求头'){rawOut=req;topic='请求头'}
  else if(t==='响应头'){rawOut=res;topic='响应头'}
  else if(t==='排查顺序'){rawOut=chk;topic='排查顺序'}
  else {rawOut=status+'\n\n'+req+'\n\n'+res+'\n\n'+chk;topic='全部'}
  const codes=rawOut.match(/\b\d{3}\b/g);const statusCodes=codes?codes.length:0;
  const lines=rawOut.split('\n');
  const nextCount=function(title){const idx=lines.indexOf(title);return idx>=0&&lines[idx+1]?lines[idx+1].split('｜').length:0};
  const reqHeaders=nextCount('常用请求头'),resHeaders=nextCount('常用响应头');
  const vals=[['状态码',statusCodes],['请求头',reqHeaders],['响应头',resHeaders]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'T'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,topic:topic,statusCodes:statusCodes,reqHeaders:reqHeaders,resHeaders:resHeaders,outputLines:lines.length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYHeaders={stats:stats,rows:rows};return outObj;
}
function agentZod(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let o;try{o=JSON.parse(rawAll)}catch(e){return fail('失败：JSON 解析失败（'+e.message+'）','value')}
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
  const rawOut='import { z } from "zod";\n\nexport const schema = '+zod(o,0)+';\n\n// 推断类型\nexport type Data = z.infer<typeof schema>;';
  const acc={keys:0,arrays:0,scalars:0};
  const count=function(v){if(v===null||typeof v!=='object'){acc.scalars++;return}if(Array.isArray(v)){acc.arrays++;v.forEach(count);return}const ks=Object.keys(v);acc.keys+=ks.length;ks.forEach(function(k){count(v[k])})};
  count(o);
  const vals=[['对象键',acc.keys],['数组结点',acc.arrays],['标量字段',acc.scalars]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'Z'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,keys:acc.keys,arrays:acc.arrays,scalars:acc.scalars,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYZod={stats:stats,rows:rows};return outObj;
}
function agentStructDiff(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const i=rawAll.indexOf('\n===\n');if(i<0)return fail('格式：用一行 === 分隔两段 JSON','value');
  let a,b;try{a=JSON.parse(rawAll.slice(0,i));b=JSON.parse(rawAll.slice(i+5))}catch(e){return fail('失败：JSON 解析失败（'+e.message+'）','value')}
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
  const rawOut=out.length?'差异 '+out.length+' 处：\n'+out.join('\n'):'两段 JSON 结构一致';
  let added=0,removed=0,changed=0;
  for(const line of out){if(line.indexOf('+ ')===0)added++;else if(line.indexOf('- ')===0)removed++;else if(line.indexOf('~ ')===0)changed++;}
  const vals=[['新增',added],['删除',removed],['变更',changed]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'S'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,diffCount:out.length,added:added,removed:removed,changed:changed,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYStructdiff={stats:stats,rows:rows};return outObj;
}
async function agentHmac(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const i=rawAll.indexOf(',');if(i<0)return fail('格式：密钥,消息','value');
  const key=rawAll.slice(0,i).trim(),msg=rawAll.slice(i+1);
  try{
    const enc=new TextEncoder();
    const k=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
    const sig=await crypto.subtle.sign('HMAC',k,enc.encode(msg));
    const hex=[...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,'0')).join('');
    const salted=await crypto.subtle.digest('SHA-256',enc.encode(key+':'+msg));
    const shex=[...new Uint8Array(salted)].map(b=>b.toString(16).padStart(2,'0')).join('');
    const rawOut='HMAC-SHA256: '+hex+'\n加盐 SHA-256(key:msg): '+shex+'\n密钥长度 '+key.length+'｜消息长度 '+msg.length;
    const kb=enc.encode(key).length,mb=enc.encode(msg).length,digestBytes=64;
    const vals=[['密钥字节',kb],['消息字节',mb],['摘要字节',digestBytes]];
    const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
    const rows=vals.map(function(it,k2){return {rowId:'H'+String(k2+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
    const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,keyChars:key.length,msgChars:msg.length,keyBytes:kb,msgBytes:mb,hmacBytes:32,digestBytes:digestBytes,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
    const outObj=new String(rawOut);outObj.__xnYHmac={stats:stats,rows:rows};return outObj;
  }catch(e){return fail('失败：计算失败（'+e.message+'）','value')}
}
function agentJwt(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const t=rawAll.trim();const parts=t.split('.');if(parts.length<2)return fail('请输入 JWT（header.payload.signature）','value');
  const dec=(x)=>{try{return JSON.parse(decodeURIComponent(escape(atob(x.replace(/-/g,'+').replace(/_/g,'/')))))}catch(e){return null}};
  const h=dec(parts[0]),p=dec(parts[1]);
  if(!h&&!p)return fail('失败：无法解码（不是有效的 base64url JWT）','value');
  const hk=Object.keys(h||{}).length,pk=Object.keys(p||{}).length;
  const out=['JWT 解析｜header '+hk+' 键｜payload '+pk+' 键｜签名 '+(parts[2]?'已提供':'缺失'),'header: '+JSON.stringify(h,null,2),'payload: '+JSON.stringify(p,null,2)];
  if(p&&p.exp){const d=new Date(p.exp*1000);out.push('exp: '+d.toISOString()+'（'+(d>new Date()?'未过期':'已过期')+'）')}
  if(p&&p.iat)out.push('iat: '+new Date(p.iat*1000).toISOString());
  out.push('signature: '+(parts[2]?'已提供（长度 '+parts[2].length+'）':'缺失'));
  const rawOut=out.join('\n');
  const total=hk+pk;
  const vals=[['header 键',hk],['payload 键',pk],['键总数',total]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'J'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,headerKeys:hk,payloadKeys:pk,totalKeys:total,hasSignature:!!parts[2],signatureLength:parts[2]?parts[2].length:0,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJwt={stats:stats,rows:rows};return outObj;
}
function agentJ2Yaml(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let o;try{o=JSON.parse(rawAll)}catch(e){return fail('失败：解析失败（'+e.message+'）','value')}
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
  const rawOut=walk(o,0);
  const acc={keys:0,arrays:0,scalars:0};
  const count=function(v){if(Array.isArray(v)){acc.arrays+=v.length;v.forEach(count)}else if(v&&typeof v==='object'){const ks=Object.keys(v);acc.keys+=ks.length;ks.forEach(function(k){count(v[k])})}else acc.scalars++};
  count(o);
  const vals=[['对象键',acc.keys],['数组元素',acc.arrays],['标量值',acc.scalars]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'Y'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,keys:acc.keys,arrays:acc.arrays,scalars:acc.scalars,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJ2yaml={stats:stats,rows:rows};return outObj;
}
function agentRing(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const p=rawAll.trim().split(/[\s,]+/);
  const pct=Math.max(0,Math.min(100,Number(p[0])||0)),size=Math.max(60,Math.min(400,Number(p[1])||120)),w=Math.max(4,Math.min(30,Number(p[2])||12));
  const colorRaw=p[3]||'#4338ca';
  const color=/^#[0-9a-fA-F]{3,8}$/.test(colorRaw)||/^[a-zA-Z]{1,20}$/.test(colorRaw)?colorRaw:'#4338ca';
  const r=(size-w)/2,c=2*Math.PI*r,off=c*(1-pct/100);
  const rawOut='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="#e5e7eb" stroke-width="'+w+'"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/><text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" font-size="'+(size/5)+'" fill="#1f2937">'+pct+'%</text></svg>\n\n进度 '+pct+'%｜周长 '+c.toFixed(1)+'｜偏移 '+off.toFixed(1);
  const cR=+c.toFixed(1),offR=+off.toFixed(1),arcR=+(cR-offR).toFixed(1);
  const vals=[['周长',cR,c.toFixed(1)],['偏移',offR,off.toFixed(1)],['已绘制弧',arcR,arcR.toFixed(1)]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'G'+String(k+1).padStart(5,'0'),name:it[0],vol:it[2],pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,pct:pct,size:size,strokeWidth:w,color:color,circumference:cR,offset:offR,arc:arcR,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYRing={stats:stats,rows:rows};return outObj;
}
function agentTable2Json(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const rows=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(x=>x.startsWith('|'));
  if(rows.length<2)return fail('请输入 Markdown 表格（| 开头，第二行分隔）','value');
  const cells=r=>r.replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
  const head=cells(rows[0]);
  let empty=0;
  const arr=rows.slice(2).map(cells).map(r=>{const o={};head.forEach((h,i)=>{const v=r[i]??'';o[h]=v;if(v==='')empty++});return o});
  const json=JSON.stringify(arr,null,2);
  const rawOut='表格 '+arr.length+' 行 × '+head.length+' 列\n'+json;
  const dataCells=arr.length*head.length;
  const vals=[['表头单元格',head.length],['数据单元格',dataCells],['空值单元格',empty]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rws=vals.map(function(it,k){return {rowId:'D'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,rows:arr.length,cols:head.length,emptyCells:empty,outputLines:rawOut.split('\n').length,items:rws.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTable2json={stats:stats,rows:rws};return outObj;
}

// ===== R1605 Agent 扩展（Prompt / 上下文 / RAG / 引用 / 成本）=====
function agentPromptCheck(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const t=rawAll;
  if(!t.trim())return fail('请输入 Prompt 文本，检查结构完整度','value');
  const has=(re)=>re.test(t);
  const items=[
    ['角色设定',has(/(你是|您是一位|作为一个|扮演|You are|Act as)/i),'补充「你是一名…」的角色设定'],
    ['任务目标',has(/(任务|目标|请|需要|帮我|要求|Task|Goal)/i),'写清要完成的具体任务'],
    ['约束条件',has(/(约束|限制|不要|必须|禁止|只能|不超过|不得|avoid|must)/i),'补充长度/范围/禁止项等约束'],
    ['输出格式',has(/(输出格式|格式为|返回|JSON|Markdown|表格|列表|format|output)/i),'说明期望输出结构（如 JSON/表格）'],
    ['示例',has(/(示例|例如|比如|样例|example|e\.g\.)/i),'给 1 个输入→输出示例'],
  ];
  const passed=items.filter(x=>x[1]).length;const score=passed*20;const miss=items.filter(x=>!x[1]);
  const rawOut='Prompt 结构得分 '+score+'/100（'+passed+'/5 项）\n'+
    items.map(([n,ok])=>(ok?'✓ ':'✗ ')+n).join('\n')+
    (miss.length?'\n\n建议补全：\n'+miss.map(x=>'- '+x[0]+'：'+x[2]).join('\n'):'\n\n结构完整，可直接使用');
  const g1=(items[0][1]?1:0)+(items[1][1]?1:0),g2=(items[2][1]?1:0)+(items[3][1]?1:0),g3=items[4][1]?1:0;
  const vals=[['角色/任务',g1],['约束/格式',g2],['示例',g3]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'H'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,score:score,passed:passed,missing:miss.length,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPromptcheck={stats:stats,rows:rows};return outObj;
}
function agentTokenBudget(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const lines=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return fail('请输入分段文本，首行可写「预算:8000」，其后每行「标签:文本」','value');
  let budget=0;
  const m0=lines[0].match(/^(预算|budget)\s*[:：]\s*(\d+)$/i);
  if(m0){budget=+m0[2];lines.shift()}
  let total=0,cjkTotal=0,wordTotal=0;const segs=[];
  for(const ln of lines){
    const i=ln.search(/[:：]/);
    const label=i>0?ln.slice(0,i):('段'+(segs.length+1));
    const text=i>0?ln.slice(i+1):ln;
    const cjk=(text.match(/[\u4e00-\u9fa5]/g)||[]).length;
    const words=(text.replace(/[\u4e00-\u9fa5]/g,' ').match(/[A-Za-z0-9_]+/g)||[]).length;
    const wt=Math.ceil(words*1.3);const n=cjk+wt;
    total+=n;cjkTotal+=cjk;wordTotal+=wt;segs.push([label,n]);
  }
  const out=['估算 Token（中文按 1 字≈1 token，英文按 1 词≈1.3 token）','总计 '+total+' tokens｜'+segs.length+' 段'];
  segs.forEach(([l,n])=>out.push('- '+l+'：'+n+' tokens（占比 '+(total?Math.round(n/total*100):0)+'%）'));
  if(budget)out.push('\n预算 '+budget+'｜'+(total<=budget?'剩余 '+(budget-total):'超出 '+(total-budget))+' tokens');
  const rawOut=out.join('\n');
  const vals=[['中文估算',cjkTotal],['英文词估算',wordTotal],['合计估算',total]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'B'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,budget:budget,cjkTokens:cjkTotal,wordTokens:wordTotal,totalTokens:total,segments:segs.length,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTokenbudget={stats:stats,rows:rows};return outObj;
}
function agentToolDesc(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const lines=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return fail('请输入工具名，其后每行「参数:类型:说明」，可选行尾 @必填','value');
  const fn=lines.shift().replace(/[^\w\-.]/g,'_');
  const props={},required=[];
  for(const ln of lines){
    const m=ln.match(/^([\w.-]+)\s*[:：]\s*(string|number|integer|boolean|array|object)\s*[:：]\s*(.*)$/i);
    if(!m)continue;
    const desc=m[3].replace(/\s*@必填\s*$/,'').trim();
    const req=/@必填\s*$/.test(m[3]);
    const type=m[2].toLowerCase();
    props[m[1]]={type,description:desc||m[1]};
    if(type==='array')props[m[1]].items={type:'string'};
    if(req)required.push(m[1]);
  }
  const obj={name:fn||'tool_name',description:'（在此填写工具用途）',parameters:{type:'object',properties:props,required}};
  const rawOut=JSON.stringify({type:'function',function:obj},null,2)+'\n\n参数 '+Object.keys(props).length+' 个｜必填 '+required.length+' 个';
  const params=Object.keys(props).length,arr=Object.keys(props).filter(k=>props[k].type==='array').length;
  const vals=[['参数总数',params],['必填参数',required.length],['数组参数',arr]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'T'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,name:fn||'tool_name',params:params,requiredCount:required.length,arrayCount:arr,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTooldesc={stats:stats,rows:rows};return outObj;
}
function agentRagChunk(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const lines=rawAll.split(/\r?\n/);
  const m=(lines[0]||'').trim().match(/^(\d+)\s*[,，\s]\s*(\d+)$/);
  if(!m)return fail('请输入首行「块大小,重叠」，其后为正文；如 300,50','value');
  const size=Math.min(Math.max(+m[1],50),4000),overlap=Math.min(Math.max(+m[2],0),Math.floor(size/2));
  const text=lines.slice(1).join('\n').trim();
  if(!text)return fail('请输入正文（首行后粘贴）','value');
  const step=Math.max(1,size-overlap);const chunks=[];
  for(let i=0;i<text.length;i+=step){chunks.push(text.slice(i,i+size));if(i+size>=text.length)break}
  const out=['分块 '+chunks.length+' 个｜块大小 '+size+'｜重叠 '+overlap+'｜正文 '+text.length+' 字'];
  chunks.slice(0,8).forEach((c,i)=>out.push('#'+(i+1)+' ['+c.length+' 字] '+c.replace(/\s+/g,' ').slice(0,40)+(c.length>40?'…':'')));
  if(chunks.length>8)out.push('… 其余 '+(chunks.length-8)+' 块省略');
  const rawOut=out.join('\n');
  const shown=Math.min(chunks.length,8),omitted=Math.max(0,chunks.length-8);
  const vals=[['已展示块',shown],['省略块',omitted],['合计块',chunks.length]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'K'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,size:size,overlap:overlap,textChars:text.length,chunks:chunks.length,shown:shown,omitted:omitted,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYRagchunk={stats:stats,rows:rows};return outObj;
}
function agentJsonSchema(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const i=rawAll.indexOf('\n===\n');if(i<0)return fail('请输入 schema 与数据，用一行 === 分隔','value');
  let schema,data;
  try{schema=JSON.parse(rawAll.slice(0,i))}catch(e){return fail('格式：Schema 不是有效 JSON（'+e.message+'）','value')}
  try{data=JSON.parse(rawAll.slice(i+5))}catch(e){return fail('格式：数据不是有效 JSON（'+e.message+'）','value')}
  const errs=[];
  const typeOf=v=>v===null?'null':Array.isArray(v)?'array':typeof v;
  const check=(sc,v,p)=>{
    if(!sc||typeof sc!=='object')return;
    if(sc.type){const t=typeOf(v);const ok=t===sc.type||(sc.type==='integer'&&t==='number'&&Number.isInteger(v));if(!ok){errs.push({kind:'type',text:p+'：期望 '+sc.type+'，实际 '+t});return}}
    if(sc.enum&&!sc.enum.some(x=>JSON.stringify(x)===JSON.stringify(v)))errs.push({kind:'enum',text:p+'：不在枚举值内'});
    if(sc.type==='object'&&v&&typeof v==='object'){
      for(const r of (sc.required||[]))if(!(r in v))errs.push({kind:'missing',text:p+'.'+r+'：缺少必填字段'});
      for(const [k,sub] of Object.entries(sc.properties||{}))if(k in v)check(sub,v[k],p+'.'+k);
    }
    if(sc.type==='array'&&Array.isArray(v)&&sc.items)v.forEach((x,idx)=>check(sc.items,x,p+'['+idx+']'));
  };
  check(schema,data,'$');
  const rawOut=errs.length?('校验未通过，'+errs.length+' 处问题：\n'+errs.map(e=>e.text).join('\n')):'校验通过：数据符合 schema';
  const missing=errs.filter(e=>e.kind==='missing').length,typeE=errs.filter(e=>e.kind==='type').length,enumE=errs.filter(e=>e.kind==='enum').length;
  const vals=[['必填缺失',missing],['类型不符',typeE],['枚举不符',enumE]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'J'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,passed:errs.length===0,errors:errs.length,missing:missing,typeErrors:typeE,enumErrors:enumE,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJsonschema={stats:stats,rows:rows};return outObj;
}
function agentSysPrompt(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const lines=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return fail('请输入「角色:…」「任务:…」「约束:…」「输出:…」，每行一项','value');
  const g={};
  for(const ln of lines){
    const m=ln.match(/^(角色|任务|约束|输出|风格|role|task|rule|output)\s*[:：]\s*(.+)$/i);
    if(!m)continue;
    const k=m[1].toLowerCase().replace(/^role$/,'角色').replace(/^task$/,'任务').replace(/^rule$/,'约束').replace(/^output$/,'输出');
    (g[k]=g[k]||[]).push(m[2].trim());
  }
  const sec=(k)=>g[k]?g[k].join('\n'):null;
  const out=['# 系统提示','## 角色\n'+(sec('角色')||'（待补充：你是一名…）'),'## 任务\n'+(sec('任务')||'（待补充：具体目标）')];
  if(sec('风格'))out.push('## 风格\n'+sec('风格'));
  out.push('## 约束\n'+(sec('约束')||'- 不编造事实\n- 不确定时说明'));
  out.push('## 输出格式\n'+(sec('输出')||'（待补充：JSON/Markdown/表格）'));
  const miss=['角色','任务','输出'].filter(k=>!g[k]);
  const rawOut='系统提示 '+(out.length-1)+' 节｜待补全 '+miss.length+' 项\n'+out.join('\n\n')+(miss.length?'\n\n待补全：'+miss.join('、'):'');
  const filled=Object.keys(g).length,defaulted=g['约束']?0:1,missing=miss.length,sections=out.length-1;
  const vals=[['已填写节',filled],['默认补全节',defaulted],['待补全节',missing]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'P'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,sections:sections,filled:filled,defaulted:defaulted,missing:missing,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYSysprompt={stats:stats,rows:rows};return outObj;
}
function agentCiteFormat(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const lines=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return fail('请输入链接或「标题|链接」，每行一项','value');
  const items=lines.map((ln,i)=>{
    const p=ln.split('|');const has=!!p[1];
    const url=(p[1]||p[0]).trim();
    const title=((p[1]?p[0]:'').trim())||url.replace(/^https?:\/\//,'').split('/')[0];
    return {n:i+1,title:title,url:url,has:has};
  });
  const out=['引用清单（'+items.length+' 条）'];
  items.forEach(it=>out.push('['+it.n+'] '+it.title+' — '+it.url));
  out.push('\nMarkdown 脚注');
  items.forEach(it=>out.push('['+it.n+']: '+it.title+'. '+it.url));
  const rawOut=out.join('\n');
  const titled=items.filter(it=>it.has).length;const plain=items.length-titled;
  const vals=[['有标题引用',titled],['纯链接引用',plain],['合计引用',items.length]];
  const mx=Math.max.apply(null,vals.map(function(x){return x[1]}));
  const rows=vals.map(function(it,k){return {rowId:'L'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,refs:items.length,titled:titled,plain:plain,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYCiteformat={stats:stats,rows:rows};return outObj;
}
function agentFewShot(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const lines=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return fail('请输入「输入=>输出」行，生成 few-shot JSON 数组','value');
  const arr=[];const bad=[];
  lines.forEach((ln,i)=>{const j=ln.indexOf('=>');if(j<0){bad.push(i+1);return}arr.push({input:ln.slice(0,j).trim(),output:ln.slice(j+2).trim()})});
  if(!arr.length)return fail('格式：未找到「=>」分隔（示例：把 3 加 5=>8）','value');
  const tin=arr.reduce((a,b)=>a+b.input.length,0),tout=arr.reduce((a,b)=>a+b.output.length,0),total=tin+tout;
  const rawOut=JSON.stringify(arr,null,2)+'\n\n样例 '+arr.length+' 条｜输入 '+tin+' 字｜输出 '+tout+' 字'+(bad.length?'\n忽略无 => 的行：'+bad.join(','):'');
  const items=[['输入字数',tin],['输出字数',tout],['合计字数',total]];
  const mx=Math.max.apply(null,items.map(function(x){return x[1]}));
  const rows=items.map(function(it,k){return {rowId:'F'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,samples:arr.length,badCount:bad.length,totalInputChars:tin,totalOutputChars:tout,totalChars:total,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYFewshot={stats:stats,rows:rows};return outObj;
}
function agentRegexExplain(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const src=rawAll.trim().replace(/^\/|\/[gimsuy]*$/g,'');
  if(!src)return fail('请输入正则表达式，如 ^\\d{3}-[a-z]+$','value');
  const map=[['^','匹配开头'],['$','匹配结尾'],['\\d','数字 0-9'],['\\w','字母/数字/下划线'],['\\s','空白字符'],['.','任意单字符（换行除外）'],['*','前一项 0 次或多次'],['+','前一项 1 次或多次'],['?','前一项 0 或 1 次'],['|','或'],['[]','字符集合']];
  const toks=[];let i=0;
  while(i<src.length){
    const c=src[i];
    if(c==='\\'&&i+1<src.length){
      const two=src.slice(i,i+2);const hit=map.find(m=>m[0]===two);
      toks.push([two,hit?hit[1]:'转义字符 '+src[i+1]]);i+=2;continue;
    }
    if(c==='['){const end=src.indexOf(']',i+1);const seg=end>0?src.slice(i,end+1):'[';toks.push([seg,'字符集合：任一字符']);i=end>0?end+1:i+1;continue}
    if(c==='{'){const end=src.indexOf('}',i+1);const seg=end>0?src.slice(i,end+1):'{';toks.push([seg,'前一项重复次数']);i=end>0?end+1:i+1;continue}
    if(c==='('){toks.push(['(','分组开始']);i++;continue}
    if(c===')'){toks.push([')','分组结束']);i++;continue}
    const hit=map.find(m=>m[0]===c);
    toks.push([c,hit?hit[1]:'字面量 '+c]);i++;
  }
  const out=['正则解释（'+toks.length+' 段）'];
  toks.forEach(t=>out.push(t[0]+' → '+t[1]));
  let syntaxErr=false;
  try{new RegExp(src)}catch(e){syntaxErr=true;out.push('\n语法错误：'+e.message)}
  const rawOut=out.join('\n');
  const anchors=toks.filter(t=>t[0]==='^'||t[0]==='$').length;
  const literals=toks.filter(t=>t[1].indexOf('字面量 ')==0).length;
  const metas=toks.length-anchors-literals;
  const items=[['锚点',anchors],['元字符',metas],['字面量',literals]];
  const mx=Math.max.apply(null,items.map(function(x){return x[1]}));
  const rows=items.map(function(it,k){return {rowId:'S'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,segments:toks.length,anchors:anchors,metas:metas,literals:literals,outputLines:rawOut.split('\n').length,items:rows.length,valid:!syntaxErr,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYRegexexplain={stats:stats,rows:rows};return outObj;
}
function agentCostCalc(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'inTok';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','inTok');
  const toks=rawAll.split(/[,，\s]+/).filter(function(x){return x!==''});
  if(toks.length!==4)return fail('格式：输入token,输出token,输入单价,输出单价（元/百万token）','inTok');
  const ids=['inTok','outTok','inPrice','outPrice'];const nums=toks.map(Number);
  for(let i=0;i<4;i++){if(!isFinite(nums[i])||nums[i]<0)return fail('请输入有效参数：四个字段需为非负有限数字',ids[i]);}
  const inTok=nums[0],outTok=nums[1],inPrice=nums[2],outPrice=nums[3];
  const cin=inTok/1e6*inPrice,cout=outTok/1e6*outPrice;
  const inS=cin.toFixed(4),outS=cout.toFixed(4),totS=(cin+cout).toFixed(4);
  const rawOut='输入 '+inTok+' tokens → '+inS+' 元\n输出 '+outTok+' tokens → '+outS+' 元\n合计 '+totS+' 元\n总 tokens '+(inTok+outTok);
  const items=[['输入费用',cin,inS],['输出费用',cout,outS],['合计费用',cin+cout,totS]];
  const mx=Math.max.apply(null,items.map(function(x){return x[1]}));
  const rows=items.map(function(it,k){return {rowId:'C'+String(k+1).padStart(5,'0'),name:it[0],vol:it[2],pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,inTok:inTok,outTok:outTok,inPrice:inPrice,outPrice:outPrice,totalTokens:inTok+outTok,inputCost:inS,outputCost:outS,totalCost:totS,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYCostcalc={stats:stats,rows:rows};return outObj;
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

// ===== 代码生成（JSON → TypeScript / Go / Python / Java / SQL）=====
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


// ===== R1629 Agent 工具扩充：工具定义 / 评测集 / JSONL 校验 / Prompt 差异 / 输出护栏 / 任务拆解 / 能力卡 / 路由表 / JSON 修复 / 对话裁剪 =====
function agSplitPair(s){const i=s.indexOf('\n===\n');if(i<0)return null;return [s.slice(0,i),s.slice(i+5)]}
function agToolDef(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const lines=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return fail('请输入首行「名称|描述」，其后每行「参数名:类型[:required]」','value');
  const head=lines[0].split('|').map(x=>x.trim());const name=head[0]||'tool_name',desc=head[1]||'';
  const props={},req=[];const TYPES=['string','number','boolean','array','object'];
  for(const l of lines.slice(1)){const p=l.split(':').map(x=>x.trim());if(!p[0])continue;const type=TYPES.includes(p[1])?p[1]:'string';props[p[0]]={type:type};if(/^(1|true|y|yes|required|必填)$/i.test(p[2]||''))req.push(p[0])}
  const params=Object.keys(props).length,rq=req.length,opt=Math.max(0,params-rq);
  const rawOut='工具 '+name+'｜参数 '+params+' 个｜必填 '+rq+' 个\n'+JSON.stringify({name:name,description:desc,parameters:{type:'object',properties:props,required:req}},null,2);
  const items=[['参数个数',params],['必填参数',rq],['可选参数',opt]];
  const mx=Math.max.apply(null,items.map(x=>x[1]));
  const rows=items.map(function(it,k){return {rowId:'Q'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,name:name,params:params,requiredCount:rq,optionalCount:opt,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTooldef={stats:stats,rows:rows};return outObj;
}
function agEvalset(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const rowsIn=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rowsIn.length)return fail('请输入每行「输入|期望输出」','value');
  let withExpected=0;
  const js=rowsIn.map(function(r,i){const p=r.split('|');const inp=(p[0]||'').trim();const exp=(p[1]||'').trim();if(exp!=='')withExpected++;return JSON.stringify({id:i+1,input:inp,expected:exp})});
  const n=rowsIn.length,emptyExpected=n-withExpected;
  const rawOut=js.join('\n')+'\n\n共 '+n+' 条（JSONL）';
  const items=[['用例总数',n],['有期望输出',withExpected],['期望为空',emptyExpected]];
  const mx=Math.max.apply(null,items.map(x=>x[1]));
  const rows=items.map(function(it,k){return {rowId:'E'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,cases:n,withExpected:withExpected,emptyExpected:emptyExpected,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const out=new String(rawOut);out.__xnYEvalset={stats:stats,rows:rows};return out;
}
function agJsonlCheck(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const lines=rawAll.split(/\r?\n/);const rowsText=[];let ok=0,bad=0,skipped=0;
  lines.forEach(function(l,i){if(!l.trim()){skipped++;return}try{JSON.parse(l);ok++;rowsText.push('第 '+(i+1)+' 行 OK')}catch(e){bad++;rowsText.push('第 '+(i+1)+' 行 错误：JSON 语法错误')}});
  if(!rowsText.length)return fail('请输入 JSONL 内容（每行一个 JSON 对象）','value');
  const rawOut=(bad?'发现 '+bad+' 行错误':'全部合法')+'\n'+rowsText.slice(0,50).join('\n')+(rowsText.length>50?'\n…':'');
  const items=[['合法行',ok],['错误行',bad],['跳过空行',skipped]];
  const mx=Math.max.apply(null,items.map(x=>x[1]));
  const rows=items.map(function(it,k){return {rowId:'L'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,okLines:ok,badLines:bad,skippedLines:skipped,lines:ok+bad+skipped,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const out=new String(rawOut);out.__xnYJsonlcheck={stats:stats,rows:rows};return out;
}
function agPromptDiff(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const p=agSplitPair(rawAll);
  if(!p)return fail('请输入两个 Prompt，用一行 === 分隔','value');
  const A=p[0].split('\n'),B=p[1].split('\n'),n=A.length,m=B.length;
  const dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=A[i]===B[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const out=[];let i=0,j=0;
  while(i<n&&j<m){if(A[i]===B[j]){out.push('  '+A[i]);i++;j++}else if(dp[i+1][j]>=dp[i][j+1]){out.push('- '+A[i]);i++}else{out.push('+ '+B[j]);j++}}
  while(i<n)out.push('- '+A[i++]);
  while(j<m)out.push('+ '+B[j++]);
  const adds=out.filter(x=>x.startsWith('+ ')).length,dels=out.filter(x=>x.startsWith('- ')).length,sames=out.filter(x=>x.startsWith('  ')).length;
  const rawOut='新增 '+adds+' 行，删除 '+dels+' 行\n'+out.join('\n');
  const items=[['新增行',adds],['删除行',dels],['相同行',sames]];
  const mx=Math.max.apply(null,items.map(x=>x[1]));
  const rows=items.map(function(it,k){return {rowId:'D'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,adds:adds,dels:dels,sames:sames,diffLines:adds+dels,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPromptdiff={stats:stats,rows:rows};return outObj;
}
function agGuardrail(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const t=rawAll;
  if(!t.trim())return fail('请输入待检查的输出文本','value');
  const issues=[];const fences=(t.match(/```/g)||[]).length;
  if(fences%2)issues.push('代码块 ``` 数量为奇数（'+fences+'）');
  const links=t.match(/https?:\/\/[^\s)]+/g)||[];
  if(links.length>5)issues.push('包含 '+links.length+' 个链接，建议人工复核');
  if(/(password|secret|api[_-]?key|token)\s*[:=]\s*\S+/i.test(t))issues.push('疑似包含密钥/口令明文');
  if(/\bTODO\b|待补充|TBD/i.test(t))issues.push('包含 TODO/TBD');
  if(t.length>20000)issues.push('长度 '+t.length+' 字符，可能超出上下文预算');
  const rawOut=(issues.length?'需复核 '+issues.length+' 项：\n- '+issues.join('\n- '):'护栏检查通过')+'\n\n字符数 '+t.length+'｜代码块 '+Math.floor(fences/2)+' 对｜链接 '+links.length;
  const pairs=Math.floor(fences/2);
  const items=[['问题项',issues.length],['代码块对数',pairs],['链接数',links.length]];
  const mx=Math.max.apply(null,items.map(x=>x[1]));
  const rows=items.map(function(it,i){return {rowId:'G'+String(i+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,chars:t.length,fences:fences,fencePairs:pairs,links:links.length,issues:issues.length,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const out=new String(rawOut);out.__xnYGuardrail={stats:stats,rows:rows};return out;
}
function agTaskPlan(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const lines=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)return fail('请输入首行目标，其后每行一个子任务','value');
  const goal=lines[0],tasks=lines.slice(1);
  if(!tasks.length)return fail('请输入子任务（首行后每行一个）','value');
  const rawOut='目标：'+goal+'\n\n'+tasks.map((t,i)=>(i+1)+'. '+t+'\n   - 输入：\n   - 产出：\n   - 验收：').join('\n')+'\n\n共 '+tasks.length+' 步';
  const n=tasks.length;
  const items=[['目标数',1],['子任务数',n],['模板槽位',3*n]];
  const mx=Math.max.apply(null,items.map(x=>x[1]));
  const rows=items.map(function(it,i){return {rowId:'P'+String(i+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,goalChars:goal.length,tasks:n,slots:3*n,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const out=new String(rawOut);out.__xnYTaskplan={stats:stats,rows:rows};return out;
}
function agCard(s){
  const LIMITS={input:1000,output:10000};
  const MISS='格式：名称|用途|输入|输出|限制';
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const p=rawAll.split('|').map(x=>x.trim());
  if(p.length<2)return fail(MISS,'value');
  const name=p[0],purpose=p[1]||'',inp=p[2]||'',outp=p[3]||'',limRaw=p[4]||'',lim=limRaw||'无';
  const rawOut=['# '+name,'','- 用途：'+purpose,'- 输入：'+inp,'- 输出：'+outp,'- 限制：'+lim].join('\n');
  const filled=[name,purpose,inp,outp,limRaw].filter(x=>x!=='').length;
  const missing=5-filled,defaulted=limRaw===''?1:0;
  const items=[['已填字段',filled],['缺省字段',missing],['默认补全',defaulted]];
  const mx=Math.max.apply(null,items.map(x=>x[1]));
  const rows=items.map(function(it,i){return {rowId:'C'+String(i+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,fields:5,filled:filled,missing:missing,defaulted:defaulted,outputLines:6,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const out=new String(rawOut);out.__xnYAgentcard={stats:stats,rows:rows};return out;
}
function agRouterTable(s){
  const LIMITS={input:1000,output:10000};
  const MISS='格式：每行 工具名:关键词1,关键词2';
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const rowsIn=rawAll.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!rowsIn.length)return fail(MISS,'value');
  let kwTotal=0,noKw=0;
  const outRows=rowsIn.map(function(r){const i=r.indexOf(':');const name=i>0?r.slice(0,i).trim():r;const kws=i>0?r.slice(i+1).trim():'';if(kws==='')noKw++;else kwTotal+=kws.split(/[,，]/).map(x=>x.trim()).filter(Boolean).length;return '| '+name+' | '+(kws||'—')+' |'});
  const rawOut='| 工具 | 触发词 |\n|---|---|\n'+outRows.join('\n')+'\n\n共 '+rowsIn.length+' 个工具';
  const items=[['工具总数',rowsIn.length],['关键词总数',kwTotal],['无触发词工具',noKw]];
  const mx=Math.max.apply(null,items.map(x=>x[1]));
  const rows=items.map(function(it,i){return {rowId:'T'+String(i+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,tools:rowsIn.length,keywords:kwTotal,noKeywordTools:noKw,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const out=new String(rawOut);out.__xnYRoutertable={stats:stats,rows:rows};return out;
}
function agJsonRepair(s){
  const LIMITS={input:1000,output:10000};
  const E_EMPTY='失败：仍无法解析（内容为空）—— 已尝试去注释、尾逗号、零宽字符；单引号需手动替换';
  const E_PARSE='失败：仍无法解析（JSON 语法错误或含未支持语法）—— 已尝试去注释、尾逗号、零宽字符；单引号需手动替换';
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let t=rawAll.trim().replace(/^\uFEFF/,'');
  let comments=0,zeroWidth=0,trailing=0;
  t=t.replace(/\/\*[\s\S]*?\*\//g,function(){comments++;return ''});
  t=t.replace(/(^|[^:])\/\/.*$/gm,function(m,p1){comments++;return p1});
  t=t.replace(/[\u200B-\u200D\uFEFF]/g,function(){zeroWidth++;return ''});
  t=t.replace(/,\s*([}\]])/g,function(m,p1){trailing++;return p1});
  if(t.trim()==='')return fail(E_EMPTY,'value');
  let obj;
  try{obj=JSON.parse(t)}catch(e){return fail(E_PARSE,'value')}
  const formatted=JSON.stringify(obj,null,2);
  const lines=formatted.split('\n').length;
  const rawOut=formatted+'\n\n共 '+lines+' 行 · JSON 合法';
  const topType=Array.isArray(obj)?'array':(obj!==null&&typeof obj==='object'?'object':'scalar');
  const items=[['注释清理',comments],['尾逗号清理',trailing],['零宽字符清理',zeroWidth]];
  const mx=Math.max.apply(null,items.map(x=>x[1]));
  const rows=items.map(function(it,i){return {rowId:'J'+String(i+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const fixes=comments+trailing+zeroWidth;
  const stats={status:'ok',inputChars:rawAll.length,outputChars:rawOut.length,lines:lines,outputLines:rawOut.split('\n').length,topType:topType,commentsRemoved:comments,trailingRemoved:trailing,zeroWidthRemoved:zeroWidth,fixes:fixes,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const out=new String(rawOut);out.__xnYJsonrepair={stats:stats,rows:rows};return out;
}
function agMsgTrim(s){
  const LIMITS={input:1000,output:10000};
  const MISS='格式：首行预算 tokens，其后每行 角色:内容';
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const rawAll=String(s==null?'':s);
  if(rawAll.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const lines=rawAll.split(/\r?\n/);
  const budget=Math.max(20,Number(String(lines.shift()||'').replace(/[^\d]/g,''))||8000);
  const msgs=lines.filter(x=>x.trim());
  if(!msgs.length)return fail(MISS,'value');
  const est=t=>Math.ceil(t.length/2);
  let sys='',keep=[],used=0;
  for(let i=msgs.length-1;i>=0;i--){const m=msgs[i],e=est(m);if(/^system\s*:/i.test(m)){sys=m;continue}if(used+e<=budget){keep.unshift(m);used+=e}}
  const keptOut=(sys?[sys]:[]).concat(keep);
  const usedTotal=used+(sys?est(sys):0);
  const rawOut='预算 '+budget+' tokens（估算）\n保留 '+keptOut.length+' / '+msgs.length+' 条，约 '+usedTotal+' tokens\n\n'+keptOut.join('\n');
  const userTokens=keep.filter(m=>/^user\s*:/i.test(m)).reduce((a,m)=>a+est(m),0);
  const sysTokens=sys?est(sys):0;
  const asstTokens=keep.filter(m=>!/^user\s*:/i.test(m)).reduce((a,m)=>a+est(m),0);
  const items=[['用户消息',userTokens],['助手消息',asstTokens],['系统消息',sysTokens]];
  const mx=Math.max.apply(null,items.map(x=>x[1]));
  const rows=items.map(function(it,i){return {rowId:'M'+String(i+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:mx>0?Math.round(it[1]/mx*100):0};});
  const stats={status:'ok',budget:budget,total:msgs.length,kept:keptOut.length,dropped:msgs.length-keptOut.length,used:usedTotal,remain:Math.max(0,budget-usedTotal),outputChars:rawOut.length,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const out=new String(rawOut);out.__xnYMsgtrim={stats:stats,rows:rows};return out;
}

const GEN={ outline:agentOutline,md2html:agentMd2Html,keyword:agentKeywords,linechart:agentLineChart,chart:agentSvgChart,batchlist:agentBatchTrim,casestyle:agentNameCase,recovery:agentRecovery,headers:agentHeaders,zod:agentZod,structdiff:agentStructDiff,hmac:agentHmac,jwt:agentJwt,j2yaml:agentJ2Yaml,ring:agentRing,table2json:agentTable2Json,promptcheck:agentPromptCheck,tokenbudget:agentTokenBudget,tooldesc:agentToolDesc,ragchunk:agentRagChunk,jsonschema:agentJsonSchema,sysprompt:agentSysPrompt,citeformat:agentCiteFormat,fewshot:agentFewShot,regexexplain:agentRegexExplain,costcalc:agentCostCalc,tooldef:agToolDef,evalset:agEvalset,jsonlcheck:agJsonlCheck,promptdiff:agPromptDiff,guardrail:agGuardrail,taskplan:agTaskPlan,agentcard:agCard,routertable:agRouterTable,jsonrepair:agJsonRepair,msgtrim:agMsgTrim };

window.TOOLSET_GEN=GEN;
