
const TOOLS=[{"key": "ts2iso", "name": "时间戳转日期", "desc": "秒/毫秒时间戳或日期 → ISO/本地/秒", "impl": "ts2iso"}, {"key": "date2ts", "name": "日期转时间戳", "desc": "日期时间 → 秒/毫秒时间戳", "impl": "date2ts"}, {"key": "daysbetween", "name": "日期相差", "desc": "选择起始与结束日期，计算相差天数", "impl": "daysBetween"}, {"key": "adddays", "name": "日期加减", "desc": "选择基准日期与增减天数，输出新日期与星期", "impl": "addDays"}, {"key": "weekno", "name": "ISO 周数", "desc": "日期 → ISO 周数", "impl": "weekNo"}, {"key": "weekday", "name": "星期几", "desc": "日期 → 周几", "impl": "weekday"}, {"key": "age", "name": "精确年龄", "desc": "生日 → 年龄与累计天数", "impl": "age"}, {"key": "countdown", "name": "倒计时", "desc": "目标日期 → 剩余天/小时", "impl": "countdown"}, {"key": "workdays", "name": "月度工作日", "desc": "选择年月，统计工作日数", "impl": "workdays"}, {"key": "duration", "name": "时长格式化", "desc": "秒 → 时/分/秒", "impl": "duration"}, {"key": "tz", "name": "时区换算", "desc": "选择时间与源/目标时区，换算目标时间", "impl": "tz"}, {"key": "monthdays", "name": "月度天数", "desc": "选择年月，查看当月天数", "impl": "monthdays"}, {"key": "weeksbetween", "name": "周数相差", "desc": "两个日期 → 相差周数与余天", "impl": "weeksBetween"}, {"key": "monthadd", "name": "月份加减", "desc": "基准日期 + 月数 → 新日期（自动月末对齐）", "impl": "monthAdd"}, {"key": "quarterly", "name": "季度信息", "desc": "日期 → 第几季度与季度进度", "impl": "quarterly"}, {"key": "leapyear", "name": "闰年判断", "desc": "年份 → 是否闰年与 2 月天数", "impl": "leapYear"}, {"key": "nthweekday", "name": "当月第 N 个周几", "desc": "年月 + 序号 + 周几 → 具体日期", "impl": "nthWeekday"}, {"key": "nextworkday", "name": "N 个工作日后", "desc": "起始日期 + 工作日数 → 新日期（跳过周末）", "impl": "nextWorkday"}, {"key": "businessdays", "name": "工作日天数", "desc": "两个日期 → 区间工作日数（含首尾）", "impl": "businessDays"}, {"key": "easter", "name": "复活节日期", "desc": "年份 → 西方复活节日期", "impl": "easter"}, {"key": "fmtconvert", "name": "日期格式转换", "desc": "日期 → 斜杠/短横/中文/紧凑多格式", "impl": "fmtConvert"}, {"key": "zodiacsign", "name": "生肖与星座", "desc": "出生日期 → 生肖与星座", "impl": "zodiacSign"}];

function timeTs2isoUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'ts';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写时间戳后点击「转换」','ts');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','ts');
  if(!/^\d+$/.test(t))return fail('格式无效：请输入非负整数时间戳（秒或毫秒，如 1763000000）','ts');
  const nv=Number(t);
  if(!Number.isFinite(nv)||nv>99999999999999)return fail('时间戳超出范围：请输入 0~99999999999999 之间的整数','ts');
  const rawOut=ts2iso(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','ts');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJK'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeTs2isoLedger={stats:stats,rows:rowsOut};return outObj;
}

function ts2iso(s){const t=String(s).trim();if(!t)return '请输入时间戳（秒或毫秒）';const n=/^\d+$/.test(t)?Number(t):NaN;const d=isNaN(n)?new Date(t):new Date(t.length>=13?n:n*1000);if(isNaN(d))return '参数无效：无法解析（可输入秒/毫秒时间戳或日期时间）';return `ISO: ${d.toISOString()}\n本地: ${d.toLocaleString('zh-CN')}\n秒: ${Math.floor(d.getTime()/1000)}`}
function timeDate2tsUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const okDate=function(v){const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return false;const y=+m[1];if(y<100)return false;const mo=+m[2],da=+m[3];const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];return mo>=1&&mo<=12&&da>=1&&da<=md[mo-1];};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择日期与时间后点击「转换」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const rawOut=date2ts(t);
  if(rawOut.indexOf('请输入时间')===0)return fail('格式无效：请填写时间（HH:mm，如 10:00）','time');
  if(rawOut.indexOf('请输入日期（')===0)return fail('格式无效：请填写日期（YYYY-MM-DD，如 2026-11-14）','date');
  if(rawOut.indexOf('参数无效：日期时间格式应为')===0){
    const first=(t.split(/\s+/).filter(Boolean)[0]||'');
    return fail('格式无效：日期时间格式应为 YYYY-MM-DD HH:mm（如 2026-11-14 10:00）',/^\d{4}-\d{2}-\d{2}$/.test(first)?'time':'date');
  }
  if(rawOut.indexOf('参数无效：日期时间无效')===0){
    const first=(t.split(/\s+/).filter(Boolean)[0]||'');
    return fail('日期时间无效：请填写真实存在的日期与 00~23 时、00~59 分的时间（如 2026-11-14 10:00）',okDate(first)?'time':'date');
  }
  if(rawOut.indexOf('请输入日期与时间')===0)return fail('格式无效：请填写日期与时间（如 2026-11-14 10:00）','date');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','date');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIY'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeDate2tsLedger={stats:stats,rows:rowsOut};return outObj;
}

function date2ts(s){const t=String(s).trim();if(!t)return '请输入日期与时间（YYYY-MM-DD HH:mm）';if(/^\d{4}-\d{2}-\d{2}$/.test(t))return '请输入时间（HH:mm）';if(/^\d{2}:\d{2}$/.test(t))return '请输入日期（YYYY-MM-DD）';const m=t.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/);if(!m)return '参数无效：日期时间格式应为 YYYY-MM-DD HH:mm';const d=new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]);if(d.getFullYear()!==+m[1]||d.getMonth()!==+m[2]-1||d.getDate()!==+m[3]||d.getHours()!==+m[4]||d.getMinutes()!==+m[5])return '参数无效：日期时间无效';return `秒: ${Math.floor(d.getTime()/1000)}\n毫秒: ${d.getTime()}`}
function timeDaysbetweenUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'start';return out};
  const okDate=function(v){const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return false;const y=+m[1];if(y<100)return false;const mo=+m[2],da=+m[3];const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];return mo>=1&&mo<=12&&da>=1&&da<=md[mo-1];};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择起始与结束日期后点击「计算」','start');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','start');
  const p=t.split(/[,，]/);
  const r1=p.length>0?p[0].trim():'', r2=p.length>1?p[1].trim():'';
  if(p.length<2||!r1||!r2)return fail('格式无效：请填写起始日期与结束日期（如 2026-01-01, 2026-12-31）',okDate(r1)?'end':'start');
  if(!okDate(r1)||!okDate(r2))return fail('日期无效：请填写真实存在的公历日期（如 2026-01-01）',okDate(r1)?'end':'start');
  const rawOut=daysBetween(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','start');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIZ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeDaysbetweenLedger={stats:stats,rows:rowsOut};return outObj;
}

function daysBetween(s){const p=String(s).split(/[,，]/);const bad='请输入两个日期（如 2026-01-01,2026-12-31）';if(p.length<2)return bad;const r1=p[0].trim(),r2=p[1].trim();if(!r1||!r2)return bad;const mk=t=>{const m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(m){const d=new Date(+m[1],+m[2]-1,+m[3]);return (d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3])?d:null}const d=new Date(t);return isNaN(d.getTime())?null:d};const a=mk(r1),b=mk(r2);if(!a||!b)return '参数无效：日期无效';return `相差 ${Math.round((b-a)/86400000)} 天`}
function timeAdddaysUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择基准日期与天数后点击「计算」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const mm=t.match(/^(\d{4}-\d{2}-\d{2})\s*([+-]?\d+)$/);
  if(mm){const dv=Number(mm[2]);if(!Number.isFinite(dv)||Math.abs(dv)>100000)return fail('天数超出范围：请控制在 -100000~100000 之间','days');}
  let rawOut;
  try{rawOut=addDays(t);}catch(e){return fail('天数超出范围：请控制在 -100000~100000 之间','days');}
  if(rawOut.indexOf('请输入日期与天数')===0)return fail('格式无效：请填写日期与天数（如 2026-01-01 +30）',/^\d{4}-\d{2}-\d{2}$/.test(t)?'days':'date');
  if(rawOut.indexOf('参数无效：格式应为')===0){
    const p=t.split(/\s+/);
    return fail('格式无效：请按 日期 天数 填写（如 2026-01-01 +30 或 2026-01-01 -7）',/^\d{4}-\d{2}-\d{2}$/.test(p[0]||'')?'days':'date');
  }
  if(rawOut.indexOf('参数无效：日期无效')===0)return fail('日期无效：请填写真实存在的公历日期（如 2026-01-01）','date');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','date');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIT'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeAdddaysLedger={stats:stats,rows:rowsOut};return outObj;
}

function addDays(s){const t=String(s).trim();if(!t)return '请输入日期与天数（如 2026-01-01 +30）';if(/^\d{4}-\d{2}-\d{2}$/.test(t)||/^[+-]?\d+$/.test(t))return '请输入日期与天数（如 2026-01-01 +30）';const m=t.match(/^(\d{4}-\d{2}-\d{2})\s*([+-]?\d+)$/);if(!m)return '参数无效：格式应为 日期 天数（如 2026-01-01 +30）';const p=m[1].match(/^(\d{4})-(\d{2})-(\d{2})$/);const d=new Date(Date.UTC(+p[1],+p[2]-1,+p[3]));if(d.getUTCFullYear()!==+p[1]||d.getUTCMonth()!==+p[2]-1||d.getUTCDate()!==+p[3])return '参数无效：日期无效';d.setUTCDate(d.getUTCDate()+Number(m[2]));return d.toISOString().slice(0,10)+' '+'周'+'日一二三四五六'[d.getUTCDay()]}
function timeWeeknoUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择日期后点击「查询」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m)return fail('格式无效：请输入日期（YYYY-MM-DD，如 2026-01-01）','date');
  const y=+m[1],mo=+m[2],da=+m[3];
  const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];
  if(y<100||mo<1||mo>12||da<1||da>md[mo-1])return fail('日期无效：请填写真实存在的公历日期（如 2026-01-01）','date');
  const rawOut=weekNo(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','date');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJN'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeWeeknoLedger={stats:stats,rows:rowsOut};return outObj;
}

function weekNo(s){const t=String(s).trim();if(!t)return '请输入日期';const m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return '参数无效：日期需为 YYYY-MM-DD';const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3])return '参数无效：日期无效';const day=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-day);const y0=new Date(Date.UTC(d.getUTCFullYear(),0,1));return 'ISO 周数：'+Math.ceil(((d-y0)/86400000+1)/7)}
function timeWeekdayUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择日期后点击「查询」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m)return fail('格式无效：请输入日期（YYYY-MM-DD，如 2026-01-01）','date');
  const y=+m[1],mo=+m[2],da=+m[3];
  const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];
  if(y<100||mo<1||mo>12||da<1||da>md[mo-1])return fail('日期无效：请填写真实存在的公历日期（如 2026-01-01）','date');
  const rawOut=weekday(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','date');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJM'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeWeekdayLedger={stats:stats,rows:rowsOut};return outObj;
}

function weekday(s){const t=String(s).trim();if(!t)return '请输入日期';const m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return '参数无效：日期需为 YYYY-MM-DD';const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3])return '参数无效：日期无效';return ['周日','周一','周二','周三','周四','周五','周六'][d.getUTCDay()]}
function timeAgeUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'birth';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择出生日期与参考日期后点击「计算」','birth');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','birth');
  const rawOut=age(t);
  if(rawOut.indexOf('请输入出生日期与参考日期')===0)return fail('格式无效：请填写出生日期与参考日期（如 1990-01-01, 2026-12-07）','birth');
  if(rawOut.indexOf('参数无效：出生日期无效')===0)return fail('出生日期无效：请填写真实存在的公历日期（如 1990-01-01）','birth');
  if(rawOut.indexOf('参数无效：参考日期无效')===0)return fail('参考日期无效：请填写真实存在的公历日期（如 2026-12-07）','ref');
  if(rawOut.indexOf('参数无效：参考日期早于出生日期')===0)return fail('参考日期不能早于出生日期','ref');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','birth');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIU'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeAgeLedger={stats:stats,rows:rowsOut};return outObj;
}

function age(s){const p=String(s).split(/[,，]/);const b=(p[0]||'').trim(),r=(p[1]||'').trim();if(!b)return '请输入出生日期与参考日期';const mk=t=>{const m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return null;const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3])return null;return d};const bd=mk(b);if(!bd)return '参数无效：出生日期无效';let rd;if(!r){const n=new Date();rd=new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))}else{rd=mk(r);if(!rd)return '参数无效：参考日期无效'}if(rd<bd)return '参数无效：参考日期早于出生日期';let y=rd.getUTCFullYear()-bd.getUTCFullYear();const mo=rd.getUTCMonth()-bd.getUTCMonth();if(mo<0||(mo===0&&rd.getUTCDate()<bd.getUTCDate()))y--;const days=Math.floor((rd-bd)/86400000);return `年龄：${y} 岁\n累计天数：${days}`}
function timeCountdownUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'tdate';return out};
  const okDate=function(v){const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return false;const y=+m[1];if(y<100)return false;const mo=+m[2],da=+m[3];const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];return mo>=1&&mo<=12&&da>=1&&da<=md[mo-1];};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择目标与参考日期后点击「计算」','tdate');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','tdate');
  const rawOut=countdown(t);
  if(rawOut.indexOf('请输入目标时间')===0||rawOut.indexOf('请输入目标日期')===0)return fail('格式无效：请填写目标日期与时间（如 2026-12-25 18:00）','tdate');
  if(rawOut.indexOf('参数无效：目标时间无效')===0){
    const p0=t.split(/[,，]/)[0].trim();
    const first=(p0.split(/\s+/).filter(Boolean)[0]||'');
    return fail('目标时间无效：请填写真实存在的日期与 00~23 时、00~59 分的时间（如 2026-12-25 18:00）',okDate(first)?'ttime':'tdate');
  }
  if(rawOut.indexOf('请输入参考日期')===0)return fail('格式无效：请填写参考日期（如 2026-12-07）','rdate');
  if(rawOut.indexOf('参数无效：参考时间无效')===0)return fail('参考日期无效：请填写真实存在的公历日期（如 2026-12-07）','rdate');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','tdate');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIX'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeCountdownLedger={stats:stats,rows:rowsOut};return outObj;
}

function countdown(s){const p=String(s).split(/[,，]/);const t=(p[0]||'').trim(),r=(p[1]||'').trim();if(!t)return '请输入目标时间（YYYY-MM-DD HH:mm）';if(/^\d{2}:\d{2}$/.test(t))return '请输入目标日期';if(/^\d{2}:\d{2}$/.test(r))return '请输入参考日期';const mk=v=>{const m=v.match(/^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}))?$/);if(!m)return null;const hh=m[4]==null?0:+m[4],mm=m[5]==null?0:+m[5];const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],hh,mm));if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]||d.getUTCHours()!==hh||d.getUTCMinutes()!==mm)return null;return d};const td=mk(t);if(!td)return '参数无效：目标时间无效';let rd;if(!r){const n=new Date();rd=new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate(),n.getHours(),n.getMinutes()))}else{rd=mk(r);if(!rd)return '参数无效：参考时间无效'}let ms=td-rd;const sign=ms<0?'已过 ':'';ms=Math.abs(ms);const dd=Math.floor(ms/86400000);const hh=Math.floor(ms%86400000/3600000);return `${sign}${dd} 天 ${hh} 小时`}
function timeDurationUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'sec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写秒数后点击「换算」','sec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','sec');
  if(!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t))return fail('格式无效：请输入秒数（非负数字，如 3661）','sec');
  const n=Number(t);
  if(!isFinite(n)||n<0||n>99999999)return fail('数值无效：秒数需为 0~99999999 之间的数字','sec');
  const rawOut=duration(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','sec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJA'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeDurationLedger={stats:stats,rows:rowsOut};return outObj;
}

function duration(s){const t=String(s).trim();if(!t)return '请输入秒数';const n=Number(t);if(isNaN(n))return '参数无效：秒数需为数字';if(n<0)return '参数无效：秒数不能小于 0';const v=Math.floor(n);const h=Math.floor(v/3600),m=Math.floor(v%3600/60),sec=v%60;return `${h} 小时 ${m} 分 ${sec} 秒`}
function timeMonthdaysUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'year';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择年份与月份后点击「查询」','year');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','year');
  const m=t.match(/^(\d{4})-(\d{2})$/);
  if(!m)return fail('格式无效：请输入年月（YYYY-MM，如 2026-01）',/^\d{4}(-|$)/.test(t)?'month':'year');
  const y=+m[1],mo=+m[2];
  if(y<1970||y>2100)return fail('年份超出范围：请输入 1970~2100 之间的年份','year');
  if(mo<1||mo>12)return fail('月份超出范围：请输入 01~12 之间的月份','month');
  const rawOut=monthdays(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','year');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJF'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeMonthdaysLedger={stats:stats,rows:rowsOut};return outObj;
}

function monthdays(s){const t=String(s).trim();if(!t)return '请选择年月';const m=t.match(/^(\d{4})-(\d{1,2})$/);if(!m)return '参数无效：格式应为 YYYY-MM';const y=+m[1],mo=+m[2];if(y<1970||y>2100)return '参数无效：年份需为 1970~2100';if(mo<1||mo>12)return '参数无效：月份需为 01~12';const n=new Date(Date.UTC(y,mo,0)).getUTCDate();return `${m[1]}-${String(mo).padStart(2,'0')} 共 ${n} 天`}
function timeTzUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择时间与源/目标时区后点击「换算」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const p=t.split(/[,，]/).map(function(x){return x.trim()});
  if(p.length<3||!p[0])return fail('格式无效：请填写日期时间与源/目标时区（如 2026-12-07 10:00, +08:00, -05:00）',/^\d{4}-\d{2}-\d{2}/.test(p[0]||'')?(p.length<2?'src':'dst'):'date');
  const dt=p[0],m=dt.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/);
  if(!m){const tk0=dt.split(' ')[0];return fail('格式无效：请按 日期 时间 填写（如 2026-12-07 10:00）',/^\d{4}-\d{2}-\d{2}$/.test(tk0)?'time':'date');}
  const y=+m[1],mo=+m[2],da=+m[3],hh=+m[4],mi=+m[5];
  const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];
  if(y<100||mo<1||mo>12||da<1||da>md[mo-1])return fail('日期无效：请填写真实存在的公历日期（如 2026-12-07）','date');
  if(hh>23||mi>59)return fail('时间无效：请填写 00:00~23:59 之间的时间（如 10:00）','time');
  const offChk=function(v){const mm=String(v).match(/^([+-]?)(\d{1,2})(?::?(\d{2}))?$/);if(!mm)return 'format';const h=+mm[2],mi2=mm[3]?+mm[3]:0;if(h>14||mi2>59||(h===14&&mi2>0))return 'range';return 'ok';};
  const chkOff=function(v,fld){const r=offChk(v);if(r==='format')return fail('偏移格式无效：请输入 ±HH:MM（如 +08:00）',fld);if(r==='range')return fail('偏移超出范围：请输入 -14:00~+14:00 之间的偏移',fld);return null;};
  const e1=chkOff(p[1],'src');if(e1)return e1;
  const e2=chkOff(p[2],'dst');if(e2)return e2;
  const rawOut=tz(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','date');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJL'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeTzLedger={stats:stats,rows:rowsOut};return outObj;
}

function tz(s){const p=String(s).split(/[,，]/).map(x=>x.trim());if(p.length<3||!p[0])return '请输入日期时间与源/目标偏移';const m=p[0].match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/);if(!m)return '参数无效：格式应为 日期时间, 源偏移, 目标偏移';const wall=Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5]);const wd=new Date(wall);if(wd.getUTCFullYear()!==+m[1]||wd.getUTCMonth()!==+m[2]-1||wd.getUTCDate()!==+m[3]||wd.getUTCHours()!==+m[4]||wd.getUTCMinutes()!==+m[5])return '参数无效：日期时间无效';const off=v=>{const mm=v.match(/^([+-]?)(\d{1,2})(?::?(\d{2}))?$/);if(!mm)return null;const sign=mm[1]==='-'?-1:1;const h=+mm[2],mi=mm[3]?+mm[3]:0;if(h>14||mi>59||(h===14&&mi>0))return null;return sign*(h*60+mi)};const a=off(p[1]),b=off(p[2]);if(a==null||b==null)return '参数无效：偏移需在 ±14 内';const inst=wall-a*60000,tw=inst+b*60000;const z=n=>String(n).padStart(2,'0');const f=ms=>{const d=new Date(ms);return d.getUTCFullYear()+'-'+z(d.getUTCMonth()+1)+'-'+z(d.getUTCDate())+' '+z(d.getUTCHours())+':'+z(d.getUTCMinutes())};const lab=v=>{const sign=v>=0?'+':'-',ab=Math.abs(v),h=Math.floor(ab/60),mi=ab%60;return 'UTC'+sign+h+(mi?':'+z(mi):'')};return `源：${f(wall)} (${lab(a)})\n目标：${f(tw)} (${lab(b)})`}

function timeWorkdaysUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'year';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择年份与月份后点击「计算」','year');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','year');
  const m=t.match(/^(\d{4})-(\d{2})$/);
  if(!m)return fail('格式无效：请选择年份与月份（YYYY-MM，如 2026-01）',/^\d{4}-/.test(t)?'month':'year');
  const y=+m[1],mo=+m[2];
  if(y<1970||y>2100)return fail('年份超出范围：请选择 1970~2100 之间的年份','year');
  if(mo<1||mo>12)return fail('月份无效：请选择 01~12 之间的月份','month');
  const rawOut=workdays(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','year');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJP'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeWorkdaysLedger={stats:stats,rows:rowsOut};return outObj;
}

function workdays(s){const t=String(s).trim();if(!t)return '请选择年月';const m=t.match(/^(\d{4})-(\d{2})$/);if(!m)return '参数无效：格式应为 YYYY-MM';const y=+m[1],mo=+m[2]-1;if(y<1970||y>2100)return '参数无效：年份需为 1970~2100';if(mo<0||mo>11)return '参数无效：月份需为 01~12';const days=new Date(Date.UTC(y,mo+1,0)).getUTCDate();let n=0;for(let d=1;d<=days;d++){const wd=new Date(Date.UTC(y,mo,d)).getUTCDay();if(wd>=1&&wd<=5)n++}return y+'-'+String(mo+1).padStart(2,'0')+' 工作日 '+n+' 天（周一~周五，未扣法定节假日）'}

// ===== R1610 日期补充（周数 / 月份加减 / 季度 / 闰年 / 工作日 / 生肖）=====
function dtOf(s){const m=String(s).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(!m)return null;const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));return isNaN(d)?null:d}
function isoD(d){return d.toISOString().slice(0,10)}
function addMonths(d,n){const y=d.getUTCFullYear(),m=d.getUTCMonth()+n,day=d.getUTCDate();const last=new Date(Date.UTC(y,m+1,0)).getUTCDate();return new Date(Date.UTC(y,m,Math.min(day,last)))}
function timeWeeksbetweenUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'start';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择起始与结束日期后点击「计算」','start');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','start');
  const rawP=t.split(/[,，\s]+/);
  const p=rawP.filter(function(x){return x!==''});
  if(p.length<2)return fail('格式无效：请填写起始与结束日期（如 2026-01-01, 2026-12-31）',/^\d{4}-\d{2}-\d{2}/.test(p[0]||'')?(rawP[0]===''?'start':'end'):'start');
  const okD=function(v){const m=String(v).match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return 1;const y=+m[1],mo=+m[2],da=+m[3];const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];return (y<100||mo<1||mo>12||da<1||da>md[mo-1])?2:0;};
  const c1=okD(p[0]);if(c1===1)return fail('格式无效：请输入日期（YYYY-MM-DD，如 2026-01-01）','start');if(c1===2)return fail('日期无效：请填写真实存在的公历日期（如 2026-01-01）','start');
  const c2=okD(p[1]);if(c2===1)return fail('格式无效：请输入日期（YYYY-MM-DD，如 2026-01-01）','end');if(c2===2)return fail('日期无效：请填写真实存在的公历日期（如 2026-01-01）','end');
  const rawOut=weeksBetween(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','start');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJO'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeWeeksbetweenLedger={stats:stats,rows:rowsOut};return outObj;
}

function weeksBetween(s){
  const p=String(s).split(/[,，\s]+/).filter(Boolean);
  if(p.length<2)return '请输入两个日期（如 2026-01-01,2026-12-31）';
  const a=dtOf(p[0]),b=dtOf(p[1]);if(!a||!b)return '参数无效：日期无效';
  const days=Math.round((b-a)/86400000);
  return '相差 '+Math.floor(days/7)+' 周 '+(((days%7)+7)%7)+' 天（共 '+Math.abs(days)+' 天）';
}
function timeMonthaddUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const okDate=function(v){const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return false;const y=+m[1];if(y<100)return false;const mo=+m[2],da=+m[3];const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];return mo>=1&&mo<=12&&da>=1&&da<=md[mo-1];};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择基准日期与月数后点击「计算」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const p=t.split(/[\s,，]+/).filter(Boolean);
  if(p.length<2)return fail('格式无效：请填写日期与月数（如 2026-01-31 1）',/^\d{4}-\d{2}-\d{2}$/.test(p[0]||'')?'months':'date');
  if(p.length>2)return fail('格式无效：请按 日期 月数 填写（如 2026-01-31 1 或 2026-01-31 -2）',/^\d{4}-\d{2}-\d{2}$/.test(p[0])?'months':'date');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(p[0]))return fail('格式无效：请按 日期 月数 填写（如 2026-01-31 1 或 2026-01-31 -2）','date');
  if(!okDate(p[0]))return fail('日期无效：请填写真实存在的公历日期（如 2026-01-31）','date');
  if(!/^[+-]?\d+$/.test(p[1]))return fail('月数无效：请输入 -1200~1200 之间的整数（如 1）','months');
  const n=Number(p[1]);
  if(!Number.isInteger(n)||n<-1200||n>1200)return fail('月数超出范围：请输入 -1200~1200 之间的整数','months');
  const rawOut=monthAdd(p[0]+' '+p[1]);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','date');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJE'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeMonthaddLedger={stats:stats,rows:rowsOut};return outObj;
}

function monthAdd(s){
  const p=String(s).split(/[,，\s]+/).filter(Boolean);
  if(p.length<2)return '请输入日期与月数（如 2026-01-31 1）';
  const d=dtOf(p[0]);if(!d)return '参数无效：日期无效';
  const n=Number(p[1]);if(!isFinite(n))return '参数无效：月数需为数字';
  const nd=addMonths(d,Math.round(n));
  return isoD(nd)+' '+['周日','周一','周二','周三','周四','周五','周六'][nd.getUTCDay()];
}
function timeQuarterlyUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择日期后点击「查询」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m)return fail('格式无效：请输入日期（YYYY-MM-DD，如 2026-01-01）','date');
  const y=+m[1],mo=+m[2],da=+m[3];
  const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];
  if(y<100||mo<1||mo>12||da<1||da>md[mo-1])return fail('日期无效：请填写真实存在的公历日期（如 2026-01-01）','date');
  const rawOut=quarterly(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','date');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJI'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeQuarterlyLedger={stats:stats,rows:rowsOut};return outObj;
}

function quarterly(s){
  const t=String(s).trim();if(!t)return '请输入日期';
  const d=dtOf(t);if(!d)return '参数无效：日期无效';
  const y=d.getUTCFullYear(),q=Math.floor(d.getUTCMonth()/3)+1;
  const start=new Date(Date.UTC(y,(q-1)*3,1)),end=new Date(Date.UTC(y,q*3,1));
  const idx=Math.floor((d-start)/86400000)+1,total=Math.round((end-start)/86400000);
  const remain=total-idx;
  return y+' 年第 '+q+' 季度（'+(q*3-2)+'–'+(q*3)+' 月）\n季度第 '+idx+' 天 / 共 '+total+' 天\n距季度结束 '+remain+' 天';
}
function timeLeapyearUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'year';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择年份后点击「查询」','year');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','year');
  if(!/^[+-]?\d+$/.test(t))return fail('格式无效：请输入年份（1–9999 的整数，如 2026）','year');
  const y=Number(t);
  if(!Number.isInteger(y)||y<1||y>9999)return fail('年份超出范围：请输入 1–9999 之间的年份','year');
  const rawOut=leapYear(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','year');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJD'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeLeapyearLedger={stats:stats,rows:rowsOut};return outObj;
}

function leapYear(s){
  const y=Number(String(s).trim());
  if(!Number.isInteger(y)||y<1||y>9999)return '请输入年份，如 2026';
  const leap=(y%4===0&&y%100!==0)||y%400===0;
  return y+' 年：'+(leap?'闰年（366 天，2 月 29 天）':'平年（365 天，2 月 28 天）');
}
function timeNthweekdayUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'year';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择年月、序号与周几后点击「计算」','year');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','year');
  const p=t.split(/[\s,，]+/).filter(Boolean);
  if(p.length<3){const fld=(!p.length||!/^\d{4}-\d{2}$/.test(p[0]||''))?'year':(p.length<2?'nth':'wd');return fail('格式无效：请选择年月、序号与周几（如 2026-01, 1, 4）',fld);}
  if(p.length>3)return fail('格式无效：请按 年月, 序号, 周几 填写（如 2026-01, 1, 4）',/^\d{4}-\d{2}$/.test(p[0])?'wd':'year');
  if(!/^\d{4}-\d{2}$/.test(p[0]))return fail('格式无效：请按 年月, 序号, 周几 填写（如 2026-01, 1, 4）','year');
  const m=p[0].match(/^(\d{4})-(\d{2})$/);const y=+m[1],mo=+m[2];
  if(y<1970||y>2100||mo<1||mo>12)return fail('年月无效：请输入 1970~2100 年与 01~12 月（如 2026-01）','year');
  if(!/^[+-]?\d+$/.test(p[1]))return fail('序号或周几无效：请输入序号 1~5、周几 1~7','nth');
  if(!/^[+-]?\d+$/.test(p[2]))return fail('序号或周几无效：请输入序号 1~5、周几 1~7','wd');
  const n=+p[1],wd=+p[2];
  if(n<1||n>5)return fail('序号或周几无效：请输入序号 1~5、周几 1~7','nth');
  if(wd<1||wd>7)return fail('序号或周几无效：请输入序号 1~5、周几 1~7','wd');
  const rawOut=nthWeekday(p[0]+', '+p[1]+', '+p[2]);
  if(rawOut.indexOf('参数无效：')===0)return fail('日期不存在：该年月没有第 N 个周X（请调整序号）','nth');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','year');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJH'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeNthweekdayLedger={stats:stats,rows:rowsOut};return outObj;
}

function nthWeekday(s){
  const p=String(s).split(/[,，\s]+/).filter(Boolean);
  if(p.length<3)return '请选择年月、序号与周几';
  const m=p[0].match(/^(\d{4})-(\d{1,2})$/);if(!m)return '参数无效：年月需为 YYYY-MM';
  const y=+m[1],mo=+m[2]-1,n=Number(p[1]),wd=Number(p[2]);
  if(!(n>=1&&n<=5)||!(wd>=1&&wd<=7))return '参数无效：序号 1–5，周几 1–7';
  const first=new Date(Date.UTC(y,mo,1));
  const firstWd=first.getUTCDay()||7;
  const day=1+((wd-firstWd+7)%7)+(n-1)*7;
  const last=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
  if(day>last)return '参数无效：'+y+'-'+String(mo+1).padStart(2,'0')+' 没有第 '+n+' 个周'+['一','二','三','四','五','六','日'][wd-1];
  const d=new Date(Date.UTC(y,mo,day));
  return isoD(d)+' 周'+['一','二','三','四','五','六','日'][wd-1];
}
function timeNextworkdayUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const okDate=function(v){const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return false;const y=+m[1];if(y<100)return false;const mo=+m[2],da=+m[3];const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];return mo>=1&&mo<=12&&da>=1&&da<=md[mo-1];};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择起始日期与工作日数后点击「计算」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const p=t.split(/[\s,，]+/).filter(Boolean);
  if(p.length<2)return fail('格式无效：请填写起始日期与工作日数（如 2026-12-04 1）',/^\d{4}-\d{2}-\d{2}$/.test(p[0]||'')?'workdays':'date');
  if(p.length>2)return fail('格式无效：请按 日期 工作日数 填写（如 2026-12-04 1 或 2026-12-07 -3）',/^\d{4}-\d{2}-\d{2}$/.test(p[0])?'workdays':'date');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(p[0]))return fail('格式无效：请按 日期 工作日数 填写（如 2026-12-04 1 或 2026-12-07 -3）','date');
  if(!okDate(p[0]))return fail('日期无效：请填写真实存在的公历日期（如 2026-12-04）','date');
  if(!/^[+-]?\d+$/.test(p[1]))return fail('工作日数无效：请输入 -260~260 之间的整数（如 1）','workdays');
  const n=Number(p[1]);
  if(!Number.isInteger(n)||n<-260||n>260)return fail('工作日数超出范围：请输入 -260~260 之间的整数','workdays');
  const rawOut=nextWorkday(p[0]+' '+p[1]);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','date');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJG'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeNextworkdayLedger={stats:stats,rows:rowsOut};return outObj;
}

function nextWorkday(s){
  const p=String(s).split(/[,，\s]+/).filter(Boolean);
  if(p.length<2)return '请输入起始日期与工作日数';
  const d=dtOf(p[0]);if(!d)return '参数无效：日期无效';
  let n=Math.round(Number(p[1]));if(!isFinite(n))return '参数无效：工作日数需为数字';
  const dir=n>=0?1:-1;n=Math.abs(n);
  let cur=new Date(d.getTime()),left=n;
  while(left>0){cur.setUTCDate(cur.getUTCDate()+dir);const wd=cur.getUTCDay();if(wd!==0&&wd!==6)left--}
  return isoD(cur)+' '+['周日','周一','周二','周三','周四','周五','周六'][cur.getUTCDay()]+'（'+(dir>0?'之后':'之前')+' '+n+' 个工作日）';
}
function timeBusinessdaysUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'start';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择起始与结束日期后点击「计算」','start');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','start');
  const pre=t.split(/[,，\s]+/).filter(Boolean);
  if(pre.length>=2){const da=dtOf(pre[0]),db=dtOf(pre[1]);if(da&&db){const span=Math.abs(db-da)/86400000+1;if(span>36600)return fail('区间过大：请控制在 36600 天内','end');}}
  const rawOut=businessDays(t);
  if(rawOut.indexOf('请输入起始日期与结束日期')===0){
    const p=t.split(/[,，\s]+/).filter(Boolean);
    return fail('格式无效：请填写起始日期与结束日期（如 2026-01-01, 2026-12-31）',(p.length>=1&&/^\d{4}-\d{1,2}-\d{1,2}$/.test(p[0]))?'end':'start');
  }
  if(rawOut.indexOf('参数无效：日期无效')===0){
    const p=t.split(/[,，\s]+/).filter(Boolean);
    return fail('日期无效：请填写真实存在的公历日期（如 2026-01-01）',dtOf(p[0]||'')?'end':'start');
  }
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','start');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIW'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeBusinessdaysLedger={stats:stats,rows:rowsOut};return outObj;
}

function businessDays(s){
  const p=String(s).split(/[,，\s]+/).filter(Boolean);
  if(p.length<2)return '请输入起始日期与结束日期';
  const a=dtOf(p[0]),b=dtOf(p[1]);if(!a||!b)return '参数无效：日期无效';
  const lo=a<=b?a:b,hi=a<=b?b:a;let n=0;
  const cur=new Date(lo.getTime());
  while(cur<=hi){const wd=cur.getUTCDay();if(wd!==0&&wd!==6)n++;cur.setUTCDate(cur.getUTCDate()+1)}
  return '区间 '+isoD(lo)+' ~ '+isoD(hi)+'\n工作日 '+n+' 天（周一~周五，含首尾，未扣节假日）';
}
function timeEasterUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'year';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择年份后点击「查询」','year');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','year');
  if(!/^[+-]?\d+$/.test(t))return fail('格式无效：请输入年份（1583–4099 的整数，如 2026）','year');
  const y=Number(t);
  if(!Number.isInteger(y)||y<1583||y>4099)return fail('年份超出范围：请输入 1583–4099 之间的年份','year');
  const rawOut=easter(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','year');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeEasterLedger={stats:stats,rows:rowsOut};return outObj;
}

function easter(s){
  const y=Number(String(s).trim());
  if(!Number.isInteger(y)||y<1583||y>4099)return '请输入 1583–4099 之间的年份';
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
  const mo=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1;
  return y+' 年复活节：'+y+'-'+String(mo).padStart(2,'0')+'-'+String(day).padStart(2,'0');
}
function timeFmtconvertUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择日期后点击「转换」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m)return fail('格式无效：请输入日期（YYYY-MM-DD，如 2026-01-01）','date');
  const y=+m[1],mo=+m[2],da=+m[3];
  const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];
  if(y<100||mo<1||mo>12||da<1||da>md[mo-1])return fail('日期无效：请填写真实存在的公历日期（如 2026-01-01）','date');
  const rawOut=fmtConvert(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','date');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJC'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeFmtconvertLedger={stats:stats,rows:rowsOut};return outObj;
}

function fmtConvert(s){
  const t=String(s).trim();if(!t)return '请输入日期';
  const d=dtOf(t);if(!d)return '参数无效：日期无效';
  const y=d.getUTCFullYear(),m=String(d.getUTCMonth()+1).padStart(2,'0'),day=String(d.getUTCDate()).padStart(2,'0');
  return ['YYYY/MM/DD: '+y+'/'+m+'/'+day,'MM-DD-YYYY: '+m+'-'+day+'-'+y,'中文: '+y+'年'+m+'月'+day+'日','紧凑: '+y+m+day,'星期: '+['周日','周一','周二','周三','周四','周五','周六'][d.getUTCDay()]].join('\n');
}
function timeZodiacsignUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择日期后点击「查询」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m)return fail('格式无效：请输入日期（YYYY-MM-DD，如 1990-01-01）','date');
  const y=+m[1],mo=+m[2],da=+m[3];
  const md=[31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];
  if(y<100||mo<1||mo>12||da<1||da>md[mo-1])return fail('日期无效：请填写真实存在的公历日期（如 1990-01-01）','date');
  const rawOut=zodiacSign(t);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','date');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RJQ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTimeZodiacsignLedger={stats:stats,rows:rowsOut};return outObj;
}

function zodiacSign(s){
  const t=String(s).trim();if(!t)return '请输入日期';
  const d=dtOf(t);if(!d)return '参数无效：日期无效';
  const y=d.getUTCFullYear(),m=d.getUTCMonth()+1,day=d.getUTCDate();
  const animals=['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'];
  const animal=animals[((y-4)%12+12)%12];
  const signs=[[1,20,'水瓶座'],[2,19,'双鱼座'],[3,21,'白羊座'],[4,20,'金牛座'],[5,21,'双子座'],[6,22,'巨蟹座'],[7,23,'狮子座'],[8,23,'处女座'],[9,23,'天秤座'],[10,24,'天蝎座'],[11,23,'射手座'],[12,22,'摩羯座']];
  let sign='摩羯座';
  for(const [mm,dd,name] of signs){if(m>mm||(m===mm&&day>=dd))sign=name}
  return '生肖 '+animal+'\n星座 '+sign;
}

const GEN={ ts2iso:timeTs2isoUnitWrap,date2ts:timeDate2tsUnitWrap,daysbetween:timeDaysbetweenUnitWrap,adddays:timeAdddaysUnitWrap,weekno:timeWeeknoUnitWrap,weekday:timeWeekdayUnitWrap,age:timeAgeUnitWrap,countdown:timeCountdownUnitWrap,workdays:timeWorkdaysUnitWrap,duration:timeDurationUnitWrap,tz:timeTzUnitWrap,monthdays:timeMonthdaysUnitWrap,weeksbetween:timeWeeksbetweenUnitWrap,monthadd:timeMonthaddUnitWrap,quarterly:timeQuarterlyUnitWrap,leapyear:timeLeapyearUnitWrap,nthweekday:timeNthweekdayUnitWrap,nextworkday:timeNextworkdayUnitWrap,businessdays:timeBusinessdaysUnitWrap,easter:timeEasterUnitWrap,fmtconvert:timeFmtconvertUnitWrap,zodiacsign:timeZodiacsignUnitWrap };

window.TOOLSET_GEN=GEN;
