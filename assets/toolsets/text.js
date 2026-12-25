
const TOOLS=[{"key": "trim", "name": "去首尾空白", "desc": "每行 trim", "impl": "tTrim"}, {"key": "noempty", "name": "去空行", "desc": "删除空白行", "impl": "tNoEmpty"}, {"key": "dedupe", "name": "行去重", "desc": "保留首次出现的行", "impl": "tDedupe"}, {"key": "sort", "name": "行排序", "desc": "按中文/字母排序", "impl": "tSort"}, {"key": "lineno", "name": "加行号", "desc": "每行前加序号", "impl": "tLineNo"}, {"key": "affix", "name": "批量前后缀", "desc": "填写前缀与后缀，逐行包裹文本", "impl": "tAffix"}, {"key": "upper", "name": "转大写", "desc": "全部字母大写", "impl": "tUpper"}, {"key": "lower", "name": "转小写", "desc": "全部字母小写", "impl": "tLower"}, {"key": "tab", "name": "Tab 转空格", "desc": "选择每个 Tab 换成几个空格", "impl": "tTab"}, {"key": "full2half", "name": "全角转半角", "desc": "标点与字母全角转半角", "impl": "tFull2Half"}, {"key": "squeeze", "name": "合并多余空格", "desc": "连续空格/Tab 合并为一个", "impl": "tSqueeze"}, {"key": "join", "name": "多行合并", "desc": "选择行间分隔符，把多行合并成一行", "impl": "tJoin"}, {"key": "crlf", "name": "换行符转换", "desc": "LF / CRLF / CR 三种换行互换", "impl": "tCrlf"}, {"key": "spchars", "name": "特殊空白清理", "desc": "清除不间断空格、零宽字符与全角空格", "impl": "tSpchars"}, {"key": "fold", "name": "按宽度折行", "desc": "按显示宽度折行，中文按 2 列计算", "impl": "tFold"}, {"key": "sortlen", "name": "按长度排序", "desc": "每行按字符数从短到长排序", "impl": "tSortLen"}, {"key": "sortnum", "name": "按数值排序", "desc": "提取每行首个数字，按数值升序", "impl": "tSortNum"}, {"key": "reverse", "name": "行倒序", "desc": "把行顺序完全颠倒", "impl": "tReverse"}, {"key": "indent", "name": "统一缩进", "desc": "为每行增加或移除固定缩进", "impl": "tIndent"}, {"key": "renumber", "name": "重新编号", "desc": "自定义起始值与序号样式重排", "impl": "tRenumber"}, {"key": "striphtml", "name": "去 HTML 标签", "desc": "去掉标签与常见实体，保留正文", "impl": "tStripHtml"}, {"key": "textstat", "name": "文本统计", "desc": "统计行数 / 字符 / 词数 / 中文字数", "impl": "tTextStat"}];

function textTrimWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tTrim(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RZD'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'trim',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextTrimLedger={stats:stats,rows:rowsOut};return outObj;
}

function tTrim(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).map(x=>x.trim()).join('\n')}
function textNoEmptyWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tNoEmpty(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYS'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'noempty',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextNoEmptyLedger={stats:stats,rows:rowsOut};return outObj;
}

function tNoEmpty(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).filter(x=>x.trim()).join('\n')}
function textDedupeWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tDedupe(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYK'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'dedupe',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextDedupeLedger={stats:stats,rows:rowsOut};return outObj;
}

function tDedupe(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';const seen=new Set();return t.split(/\r?\n/).filter(x=>{if(seen.has(x))return false;seen.add(x);return true}).join('\n')}
function textSortWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tSort(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYV'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'sort',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextSortLedger={stats:stats,rows:rowsOut};return outObj;
}

function tSort(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).sort((a,b)=>a.localeCompare(b,'zh')).join('\n')}
function textLinenoWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tLineNo(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYQ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'lineno',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextLinenoLedger={stats:stats,rows:rowsOut};return outObj;
}

function tLineNo(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).map((x,i)=>`${i+1}. ${x}`).join('\n')}
function textAffixWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const lines0=sval.split(/\r?\n/);
  const body=lines0.slice(1).join('\n');
  if(!body.trim())return fail('请输入要处理的文本','text');
  const rawOut=tAffix(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYI'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'affix',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextAffixLedger={stats:stats,rows:rowsOut};return outObj;
}

function tAffix(s){const t=String(s);const lines=t.split(/\r?\n/);const [pre,suf]=(lines.shift()||'|').split('|');const body=lines.join('\n');if(!body.trim())return '请输入要处理的文本';return lines.map(x=>pre+x+(suf||'')).join('\n')}
function textUpperWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tUpper(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RZE'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'upper',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextUpperLedger={stats:stats,rows:rowsOut};return outObj;
}

function tUpper(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.toUpperCase()}
function textLowerWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tLower(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYR'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'lower',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextLowerLedger={stats:stats,rows:rowsOut};return outObj;
}

function tLower(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.toLowerCase()}
function textTabWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const lines=sval.split(/\r?\n/);
  const body=lines.slice(1).join('\n');
  if(!body.trim())return fail('请输入要处理的文本','text');
  const rawOut=tTab(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RZB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'tab',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextTabLedger={stats:stats,rows:rowsOut};return outObj;
}

function tTab(s){const t=String(s);const lines=t.split(/\r?\n/);const n=Number((lines.shift()||'4').trim())||4;const body=lines.join('\n');if(!body.trim())return '请输入要处理的文本';return lines.map(x=>x.replace(/\t/g,' '.repeat(n))).join('\n')}
function textFull2HalfWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tFull2Half(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYM'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'full2half',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextFull2HalfLedger={stats:stats,rows:rowsOut};return outObj;
}

function tFull2Half(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.replace(/[\uFF01-\uFF5E]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/\u3000/g,' ')}
function textSqueezeWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tSqueeze(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYZ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'squeeze',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextSqueezeLedger={stats:stats,rows:rowsOut};return outObj;
}

function tSqueeze(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).map(x=>x.replace(/[ \t]+/g,' ').trim()).join('\n')}
function textJoinWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const lines0=sval.split(/\r?\n/);
  const body0=lines0.slice(1).join('\n');
  if(!body0.trim())return fail('请输入要处理的文本','text');
  const rawOut=tJoin(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYO'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'join',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextJoinLedger={stats:stats,rows:rowsOut};return outObj;
}

function tJoin(s){const t=String(s);const lines=t.split(/\r?\n/);const sep=lines.shift()||',';const body=lines.join('\n');if(!body.trim())return '请输入要处理的文本';return lines.filter(x=>x.trim()).join(sep)}
function textCrlfWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const lines0=sval.split(/\r?\n/);
  const body=lines0.slice(1).join('\n');
  if(!body.trim())return fail('请输入要处理的文本','text');
  const rawOut=tCrlf(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYJ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'crlf',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextCrlfLedger={stats:stats,rows:rowsOut};return outObj;
}

function tCrlf(s){const t=String(s);const lines=t.split(/\r?\n/);const mode=(lines.shift()||'LF').trim().toUpperCase();const body=lines.join('\n');if(!body.trim())return '请输入要处理的文本';const eol=mode==='CRLF'?'\r\n':(mode==='CR'?'\r':'\n');return body.replace(/\n/g,eol)}
function textSpcharsWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tSpchars(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYY'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'spchars',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextSpcharsLedger={stats:stats,rows:rowsOut};return outObj;
}

function tSpchars(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.replace(/\u00A0/g,' ').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/\u3000/g,' ')}
function textFoldWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const lines0=sval.split(/\r?\n/);
  const body0=lines0.slice(1).join('\n');
  if(!body0.trim())return fail('请输入要处理的文本','text');
  const rawOut=tFold(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYL'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'fold',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextFoldLedger={stats:stats,rows:rowsOut};return outObj;
}

function tFold(s){const t=String(s);const lines=t.split(/\r?\n/);const n=Math.max(1,Number((lines.shift()||'40').trim())||40);const body=lines.join('\n');if(!body.trim())return '请输入要处理的文本';const out=[];for(const line of lines){if(!line){out.push('');continue}let buf='',w=0;for(const ch of Array.from(line)){const cw=/[\u4e00-\u9fa5\u3000-\u303f\uff00-\uffef]/.test(ch)?2:1;if(w+cw>n&&buf){out.push(buf);buf='';w=0}buf+=ch;w+=cw}if(buf)out.push(buf)}return out.join('\n')}
function textSortlenWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tSortLen(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYW'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'sortlen',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextSortlenLedger={stats:stats,rows:rowsOut};return outObj;
}

function tSortLen(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).map((x,i)=>[x,i]).sort((a,b)=>a[0].length-b[0].length||a[1]-b[1]).map(x=>x[0]).join('\n')}
function textSortnumWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tSortNum(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYX'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'sortnum',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextSortnumLedger={stats:stats,rows:rowsOut};return outObj;
}

function tSortNum(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';const arr=t.split(/\r?\n/).map((x,i)=>{const m=x.match(/-?\d+(?:\.\d+)?/);return [x,i,m?parseFloat(m[0]):null]});arr.sort((a,b)=>{if(a[2]===null&&b[2]===null)return a[1]-b[1];if(a[2]===null)return 1;if(b[2]===null)return -1;return a[2]-b[2]||a[1]-b[1]});return arr.map(x=>x[0]).join('\n')}
function textReverseWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tReverse(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYU'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'reverse',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextReverseLedger={stats:stats,rows:rowsOut};return outObj;
}

function tReverse(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.split(/\r?\n/).reverse().join('\n')}
function textIndentWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const lines0=sval.split(/\r?\n/);
  const body0=lines0.slice(2).join('\n');
  if(!body0.trim())return fail('请输入要处理的文本','text');
  const rawOut=tIndent(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYN'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'indent',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextIndentLedger={stats:stats,rows:rowsOut};return outObj;
}

function tIndent(s){const t=String(s);const lines=t.split(/\r?\n/);const mode=(lines.shift()||'add').trim();const n=Math.max(1,Number((lines.shift()||'2').trim())||2);const body=lines.join('\n');if(!body.trim())return '请输入要处理的文本';const pad=' '.repeat(n);return lines.map(x=>mode==='remove'?(x.startsWith(pad)?x.slice(n):x.replace(/^[ \t]+/,'')):pad+x).join('\n')}
function textRenumberWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const lines=sval.split(/\r?\n/);
  const body=lines.slice(2).join('\n');
  if(!body.trim())return fail('请输入要处理的文本','text');
  const rawOut=tRenumber(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RYT'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'renumber',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextRenumberLedger={stats:stats,rows:rowsOut};return outObj;
}

function tRenumber(s){const t=String(s);const lines=t.split(/\r?\n/);const start=Number((lines.shift()||'1').trim())||1;const st=(lines.shift()||'.').trim();const body=lines.join('\n');if(!body.trim())return '请输入要处理的文本';const pre=i=>st==='\u3001'?i+'\u3001':(st===')'?'('+i+')':i+'.');return lines.map((x,k)=>pre(start+k)+(st==='\u3001'?'':' ')+x).join('\n')}
function textStriphtmlWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tStripHtml(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RZA'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'striphtml',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextStriphtmlLedger={stats:stats,rows:rowsOut};return outObj;
}

function tStripHtml(s){const t=String(s);if(!t.trim())return '请输入要处理的文本';return t.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").split(/\r?\n/).map(x=>x.trim()).join('\n').replace(/\n{3,}/g,'\n\n')}
function textTextstatWrap(s){
  const LIMITS={input:12000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'text';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入文本：粘贴后点击「计算」','text');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 12000 个输入字符','text');
  const rawOut=tTextStat(sval);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','text');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length,removed=inputChars-outputChars;
  const itemsArr=[['去除字符',removed],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RZC'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'textstat',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,removed:removed,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTextTextstatLedger={stats:stats,rows:rowsOut};return outObj;
}

function tTextStat(s){const text=String(s);if(!text.trim())return '请输入要处理的文本';const lines=text.split(/\r?\n/);return ['行数：'+lines.length,'非空行：'+lines.filter(x=>x.trim()).length,'字符数（含空白）：'+Array.from(text).length,'字符数（不含空白）：'+Array.from(text.replace(/\s/g,'')).length,'英文单词/数字串：'+(text.trim().match(/[A-Za-z0-9_]+/g)||[]).length,'中文字数：'+(text.match(/[\u4e00-\u9fa5]/g)||[]).length].join('\n')}

function rgbOf(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function shift(h,p){let [r,g,b]=rgbOf(h);const f=v=>Math.max(0,Math.min(255,Math.round(v+255*p))).toString(16).padStart(2,'0');return '#'+f(r)+f(g)+f(b)}

const GEN={ trim:textTrimWrap,noempty:textNoEmptyWrap,dedupe:textDedupeWrap,sort:textSortWrap,lineno:textLinenoWrap,affix:textAffixWrap,upper:textUpperWrap,lower:textLowerWrap,tab:textTabWrap,full2half:textFull2HalfWrap,squeeze:textSqueezeWrap,join:textJoinWrap,crlf:textCrlfWrap,spchars:textSpcharsWrap,fold:textFoldWrap,sortlen:textSortlenWrap,sortnum:textSortnumWrap,reverse:textReverseWrap,indent:textIndentWrap,renumber:textRenumberWrap,striphtml:textStriphtmlWrap,textstat:textTextstatWrap };

window.TOOLSET_GEN=GEN;
