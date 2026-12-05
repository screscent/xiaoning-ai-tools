
const TOOLS=[{"key": "trim", "name": "去首尾空白", "desc": "每行 trim", "impl": "tTrim"}, {"key": "noempty", "name": "去空行", "desc": "删除空白行", "impl": "tNoEmpty"}, {"key": "dedupe", "name": "行去重", "desc": "保留首次出现的行", "impl": "tDedupe"}, {"key": "sort", "name": "行排序", "desc": "按中文/字母排序", "impl": "tSort"}, {"key": "lineno", "name": "加行号", "desc": "每行前加序号", "impl": "tLineNo"}, {"key": "affix", "name": "批量前后缀", "desc": "填写前缀与后缀，逐行包裹文本", "impl": "tAffix"}, {"key": "upper", "name": "转大写", "desc": "全部字母大写", "impl": "tUpper"}, {"key": "lower", "name": "转小写", "desc": "全部字母小写", "impl": "tLower"}, {"key": "tab", "name": "Tab 转空格", "desc": "选择每个 Tab 换成几个空格", "impl": "tTab"}, {"key": "full2half", "name": "全角转半角", "desc": "标点与字母全角转半角", "impl": "tFull2Half"}, {"key": "squeeze", "name": "合并多余空格", "desc": "连续空格/Tab 合并为一个", "impl": "tSqueeze"}, {"key": "join", "name": "多行合并", "desc": "选择行间分隔符，把多行合并成一行", "impl": "tJoin"}, {"key": "crlf", "name": "换行符转换", "desc": "LF / CRLF / CR 三种换行互换", "impl": "tCrlf"}, {"key": "spchars", "name": "特殊空白清理", "desc": "清除不间断空格、零宽字符与全角空格", "impl": "tSpchars"}, {"key": "fold", "name": "按宽度折行", "desc": "按显示宽度折行，中文按 2 列计算", "impl": "tFold"}, {"key": "sortlen", "name": "按长度排序", "desc": "每行按字符数从短到长排序", "impl": "tSortLen"}, {"key": "sortnum", "name": "按数值排序", "desc": "提取每行首个数字，按数值升序", "impl": "tSortNum"}, {"key": "reverse", "name": "行倒序", "desc": "把行顺序完全颠倒", "impl": "tReverse"}, {"key": "indent", "name": "统一缩进", "desc": "为每行增加或移除固定缩进", "impl": "tIndent"}, {"key": "renumber", "name": "重新编号", "desc": "自定义起始值与序号样式重排", "impl": "tRenumber"}, {"key": "striphtml", "name": "去 HTML 标签", "desc": "去掉标签与常见实体，保留正文", "impl": "tStripHtml"}, {"key": "textstat", "name": "文本统计", "desc": "统计行数 / 字符 / 词数 / 中文字数", "impl": "tTextStat"}];

function tTrim(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).map(x=>x.trim()).join('\n')}
function tNoEmpty(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).filter(x=>x.trim()).join('\n')}
function tDedupe(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';const seen=new Set();return t.split(/\r?\n/).filter(x=>{if(seen.has(x))return false;seen.add(x);return true}).join('\n')}
function tSort(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).sort((a,b)=>a.localeCompare(b,'zh')).join('\n')}
function tLineNo(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).map((x,i)=>`${i+1}. ${x}`).join('\n')}
function tAffix(s){const lines=s.split(/\r?\n/);const [pre,suf]=(lines.shift()||'|').split('|');return lines.map(x=>pre+x+(suf||'')).join('\n')}
function tUpper(s){return s.toUpperCase()}
function tLower(s){return s.toLowerCase()}
function tTab(s){const lines=s.split(/\r?\n/);const n=Number((lines.shift()||'4').trim())||4;return lines.map(x=>x.replace(/\t/g,' '.repeat(n))).join('\n')}
function tFull2Half(s){return s.replace(/[\uFF01-\uFF5E]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/\u3000/g,' ')}
function tSqueeze(s){return s.split(/\r?\n/).map(x=>x.replace(/[ \t]+/g,' ').trim()).join('\n')}
function tJoin(s){const lines=s.split(/\r?\n/);const sep=lines.shift()||',';return lines.filter(x=>x.trim()).join(sep)}
function tCrlf(s){const lines=s.split(/\r?\n/);const mode=(lines.shift()||'LF').trim().toUpperCase();const body=lines.join('\n');const eol=mode==='CRLF'?'\r\n':(mode==='CR'?'\r':'\n');return body.replace(/\n/g,eol)}
function tSpchars(s){return String(s).replace(/\u00A0/g,' ').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/\u3000/g,' ')}
function tFold(s){const lines=s.split(/\r?\n/);const n=Math.max(1,Number((lines.shift()||'40').trim())||40);const out=[];for(const line of lines){if(!line){out.push('');continue}let buf='',w=0;for(const ch of Array.from(line)){const cw=/[\u4e00-\u9fa5\u3000-\u303f\uff00-\uffef]/.test(ch)?2:1;if(w+cw>n&&buf){out.push(buf);buf='';w=0}buf+=ch;w+=cw}if(buf)out.push(buf)}return out.join('\n')}
function tSortLen(s){return s.split(/\r?\n/).map((x,i)=>[x,i]).sort((a,b)=>a[0].length-b[0].length||a[1]-b[1]).map(x=>x[0]).join('\n')}
function tSortNum(s){const arr=s.split(/\r?\n/).map((x,i)=>{const m=x.match(/-?\d+(?:\.\d+)?/);return [x,i,m?parseFloat(m[0]):null]});arr.sort((a,b)=>{if(a[2]===null&&b[2]===null)return a[1]-b[1];if(a[2]===null)return 1;if(b[2]===null)return -1;return a[2]-b[2]||a[1]-b[1]});return arr.map(x=>x[0]).join('\n')}
function tReverse(s){return s.split(/\r?\n/).reverse().join('\n')}
function tIndent(s){const lines=s.split(/\r?\n/);const mode=(lines.shift()||'add').trim();const n=Math.max(1,Number((lines.shift()||'2').trim())||2);const pad=' '.repeat(n);return lines.map(x=>mode==='remove'?(x.startsWith(pad)?x.slice(n):x.replace(/^[ \t]+/,'')):pad+x).join('\n')}
function tRenumber(s){const lines=s.split(/\r?\n/);const start=Number((lines.shift()||'1').trim())||1;const st=(lines.shift()||'.').trim();const pre=i=>st==='\u3001'?i+'\u3001':(st===')'?'('+i+')':i+'.');return lines.map((x,k)=>pre(start+k)+(st==='\u3001'?'':' ')+x).join('\n')}
function tStripHtml(s){return String(s).replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").split(/\r?\n/).map(x=>x.trim()).join('\n').replace(/\n{3,}/g,'\n\n')}
function tTextStat(s){const text=String(s);const lines=text.split(/\r?\n/);return ['行数：'+lines.length,'非空行：'+lines.filter(x=>x.trim()).length,'字符数（含空白）：'+Array.from(text).length,'字符数（不含空白）：'+Array.from(text.replace(/\s/g,'')).length,'英文单词/数字串：'+(text.trim().match(/[A-Za-z0-9_]+/g)||[]).length,'中文字数：'+(text.match(/[\u4e00-\u9fa5]/g)||[]).length].join('\n')}

function rgbOf(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function shift(h,p){let [r,g,b]=rgbOf(h);const f=v=>Math.max(0,Math.min(255,Math.round(v+255*p))).toString(16).padStart(2,'0');return '#'+f(r)+f(g)+f(b)}

const GEN={ trim:tTrim,noempty:tNoEmpty,dedupe:tDedupe,sort:tSort,lineno:tLineNo,affix:tAffix,upper:tUpper,lower:tLower,tab:tTab,full2half:tFull2Half,squeeze:tSqueeze,join:tJoin,crlf:tCrlf,spchars:tSpchars,fold:tFold,sortlen:tSortLen,sortnum:tSortNum,reverse:tReverse,indent:tIndent,renumber:tRenumber,striphtml:tStripHtml,textstat:tTextStat };

window.TOOLSET_GEN=GEN;
