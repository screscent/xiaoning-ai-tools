
const TOOLS=[{"key": "tzdiff", "name": "时差换算", "desc": "城市 A 时间 → 城市 B 时间（14 城）", "impl": "tzDiff"}, {"key": "flighttime", "name": "飞行时长估算", "desc": "距离 + 巡航速度 → 空中时长与含滑行时长", "impl": "flightTime"}, {"key": "mileage", "name": "油耗与油费", "desc": "里程 + 百公里油耗 + 油价 → 耗油与油费", "impl": "mileage"}, {"key": "costperkm", "name": "每公里成本", "desc": "总花费 + 里程 → 每公里 / 每百公里", "impl": "costPerKm"}, {"key": "splitbill", "name": "多人分摊", "desc": "总额 + 人数 + 服务费 → 每人应付", "impl": "splitBill"}, {"key": "luggage", "name": "行李重量换算", "desc": "公斤 → 磅 / 斤与常见托运上限", "impl": "luggage"}, {"key": "jetlag", "name": "倒时差建议", "desc": "时差小时数 → 适应天数与四条建议", "impl": "jetlag"}, {"key": "staydays", "name": "停留天数", "desc": "入境离境日期 → 天数 / 晚数 / 含首尾", "impl": "stayDays"}, {"key": "visastay", "name": "签证停留期校验", "desc": "允许天数 + 出入境日期 → 剩余或超期", "impl": "visaStay"}, {"key": "pace", "name": "行程节奏", "desc": "景点数 + 每天可逛 → 需要天数", "impl": "pace"}, {"key": "rate", "name": "汇率换算", "desc": "外币金额 × 汇率 → 本币与反向汇率", "impl": "rate"}, {"key": "packing", "name": "出行清单", "desc": "天数 + 天气 → 按条件生成的打包清单", "impl": "packing"}, {"key": "taxrefund", "name": "退税金额", "desc": "消费额 + 退税率 + 手续费 → 实得退税", "impl": "taxRefund"}, {"key": "baggagefee", "name": "行李超重费", "desc": "超重公斤 + 每公斤费用 → 超重费", "impl": "baggageFee"}, {"key": "roadtrip", "name": "自驾过路费", "desc": "里程 + 每公里过路费 → 预估费用", "impl": "roadToll"}, {"key": "cashsplit", "name": "现金面额拆分", "desc": "金额 + 面额列表 → 各面额张数", "impl": "cashSplit"}, {"key": "flightcarbon", "name": "航班碳排放", "desc": "里程 + 舱位系数 → CO₂ 估算", "impl": "flightCarbon"}, {"key": "arrival", "name": "到达当地时间", "desc": "出发时间 + 时差 + 飞行时长 → 到达当地", "impl": "arrivalTime"}, {"key": "tripbudget", "name": "旅行预算拆分", "desc": "总预算 + 天数 + 占比 → 住宿/餐饮/其他", "impl": "tripBudget"}, {"key": "splitnights", "name": "住宿费用分摊", "desc": "住宿总价 + 晚数 + 人数 → 每人每晚", "impl": "splitNights"}, {"key": "drivetime", "name": "自驾时长估算", "desc": "里程 + 均速 + 休息 → 含休息时长", "impl": "driveTime"}, {"key": "roomshare", "name": "房间数量估算", "desc": "人数 + 每间人数 → 房间数与余量", "impl": "roomShare"}];

const TZMAP={北京:8,上海:8,东京:9,首尔:9,新加坡:8,曼谷:7,迪拜:4,伦敦:0,巴黎:1,柏林:1,纽约:-5,洛杉矶:-8,悉尼:11,莫斯科:3};
function tzdiffUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'from';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('选择出发城市、到达城市并填写出发时间后点击「查询」','from');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('选择出发城市、到达城市并填写出发时间后点击「查询」','from');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','from');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==3)return fail('格式：出发城市,到达城市,出发时间（如 北京,东京,10:00）','time');
  if(!Object.prototype.hasOwnProperty.call(TZMAP,tokens[0]))return fail('出发城市未收录：请从可选城市中选择（如 北京）','from');
  if(!Object.prototype.hasOwnProperty.call(TZMAP,tokens[1]))return fail('到达城市未收录：请从可选城市中选择（如 东京）','to');
  const TIME_RE=/^(\d{1,2}):(\d{2})$/;
  const tm=tokens[2].match(TIME_RE);
  if(!tm)return fail('时间格式无效：请输入 HH:MM（如 10:00）','time');
  if(Number(tm[1])>23||Number(tm[2])>59)return fail('时间无效：小时 0–23、分钟 0–59（如 10:00）','time');
  const rawOut=tzDiff(tokens[0]+','+tokens[1]+','+tokens[2]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','time');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','from');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'ROQ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTzdiffLedger={stats:stats,rows:rowsOut};return outObj;
}

function tzDiff(s){const p=s.trim().split(/[,，]/).map(x=>x.trim());if(p.length<3)return '格式：北京,东京,10:00\n可选城市：'+Object.keys(TZMAP).join('/');const a=TZMAP[p[0]],b=TZMAP[p[1]];if(a===undefined||b===undefined)return '(未收录城市)'+p[0]+' / '+p[1];const m=p[2].match(/^(\d{1,2}):(\d{2})$/);if(!m)return '时间格式：10:00';const d=b-a;const t=new Date(2000,0,1,+m[1],+m[2]);t.setHours(t.getHours()+d);return `${p[0]} ${p[2]} → ${p[1]} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}\n时差 ${d>=0?'+':''}${d} 小时`}
function flightTimeUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'dist';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写距离与巡航速度后点击「查询」','dist');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写距离与巡航速度后点击「查询」','dist');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','dist');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==2)return fail('格式：距离,巡航速度（如 2100,800）','speed');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('距离无效：请输入数字（如 2100）','dist');
  if(!N_RE.test(tokens[1]))return fail('巡航速度无效：请输入数字（如 800）','speed');
  if(Number(tokens[0])<0)return fail('距离无效：请输入非负数字（如 2100）','dist');
  if(!(Number(tokens[1])>0))return fail('巡航速度无效：请输入大于 0 的速度（如 800）','speed');
  const rawOut=flightTime(tokens[0]+','+tokens[1]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','dist');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','dist');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMV'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYFlighttimeLedger={stats:stats,rows:rowsOut};return outObj;
}

function flightTime(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：2100,800（距离km,巡航km/h）';const [d,v]=p;if(!(v>0))return '(速度需大于 0)';const h=d/v+0.6;return `距离 ${d} km｜巡航 ${v} km/h\n空中 ${(d/v).toFixed(1)} h\n含起降滑行约 ${h.toFixed(1)} h（${Math.floor(h)} 小时 ${Math.round(h%1*60)} 分）`}
function mileageUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'dist';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写里程、百公里油耗与油价后点击「查询」','dist');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写里程、百公里油耗与油价后点击「查询」','dist');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','dist');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==3)return fail('格式：里程,百公里油耗,油价（如 500,7.5,8.2）','price');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('里程无效：请输入数字（如 500）','dist');
  if(!N_RE.test(tokens[1]))return fail('百公里油耗无效：请输入数字（如 7.5）','fuel');
  if(!N_RE.test(tokens[2]))return fail('油价无效：请输入数字（如 8.2）','price');
  if(!(Number(tokens[0])>0))return fail('里程无效：请输入大于 0 的里程（如 500）','dist');
  if(!(Number(tokens[1])>0))return fail('百公里油耗无效：请输入大于 0 的数值（如 7.5）','fuel');
  if(Number(tokens[2])<0)return fail('油价无效：请输入非负数字（如 8.2）','price');
  const rawOut=mileage(tokens[0]+','+tokens[1]+','+tokens[2]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','dist');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','dist');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMW'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMileageLedger={stats:stats,rows:rowsOut};return outObj;
}

function mileage(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<3)return '格式：500,7.5,8.2（里程km,百公里油耗L,油价元/L）';const [d,l,pr]=p;const liters=d/100*l;return `里程 ${d} km\n耗油 ${liters.toFixed(1)} L\n油费 ${(liters*pr).toFixed(2)} 元\n每公里 ${(liters*pr/d).toFixed(3)} 元`}
function costPerKmUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'cost';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写总花费与里程后点击「查询」','cost');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写总花费与里程后点击「查询」','cost');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','cost');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==2)return fail('格式：总花费,里程（如 300,420）','dist');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('总花费无效：请输入数字（如 300）','cost');
  if(!N_RE.test(tokens[1]))return fail('里程无效：请输入数字（如 420）','dist');
  if(!(Number(tokens[1])>0))return fail('里程无效：请输入大于 0 的里程（如 420）','dist');
  const rawOut=costPerKm(tokens[0]+','+tokens[1]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','cost');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','cost');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMS'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYCostperkmLedger={stats:stats,rows:rowsOut};return outObj;
}

function costPerKm(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：300,420（总花费元,里程km）';const [c,d]=p;if(!(d>0))return '(里程需大于 0)';return `总花费 ${c} 元 / ${d} km\n每公里 ${(c/d).toFixed(3)} 元\n每百公里 ${(c/d*100).toFixed(2)} 元`}
function splitbillUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'amount';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写总额、人数与服务费后点击「查询」','amount');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写总额、人数与服务费后点击「查询」','amount');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','amount');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==3)return fail('格式：总额,人数,服务费（如 480,4,10）','fee');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('总额无效：请输入数字（如 480）','amount');
  if(!N_RE.test(tokens[1]))return fail('人数无效：请输入数字（如 4）','people');
  if(!N_RE.test(tokens[2]))return fail('服务费无效：请输入数字（如 10）','fee');
  if(!isFinite(Number(tokens[0]))||!isFinite(Number(tokens[1]))||!isFinite(Number(tokens[2])))return fail('数值超出范围：请输入有限数值','amount');
  if(Number(tokens[0])<0)return fail('总额无效：请输入非负数字（如 480）','amount');
  if(!(Number(tokens[1])>0))return fail('人数无效：请输入大于 0 的数字（如 4）','people');
  if(Number(tokens[2])<0)return fail('服务费无效：请输入非负数字（如 10）','fee');
  const rawOut=splitBill(tokens[0]+','+tokens[1]+','+tokens[2]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','amount');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','amount');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RNQ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYSplitbillLedger={stats:stats,rows:rowsOut};return outObj;
}

function splitBill(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：480,4 或 480,4,10（总额,人数,服务费%）';const [t,n,fee]=p;if(!(n>0))return '(人数需大于 0)';const total=t*(1+(fee||0)/100);return `总额 ${t} 元${fee?` + 服务费 ${fee}%`:''}\n合计 ${total.toFixed(2)} 元\n每人 ${(total/n).toFixed(2)} 元（${n} 人）`}
function luggageUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'kg';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写行李重量（公斤）后点击「查询」','kg');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写行李重量（公斤）后点击「查询」','kg');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','kg');
  if(!/^[+-]?\d+(?:\.\d+)?$/.test(t))return fail('行李重量无效：请输入数字（如 23）','kg');
  if(!isFinite(Number(t)))return fail('数值超出范围：请输入有限数值','kg');
  if(!(Number(t)>0))return fail('行李重量无效：请输入大于 0 的公斤数（如 23）','kg');
  const rawOut=luggage(t);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','kg');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','kg');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMY'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYLuggageLedger={stats:stats,rows:rowsOut};return outObj;
}

function luggage(s){const kg=Number(s.trim());if(!isFinite(kg)||kg<=0)return '格式：23（公斤）';return `${kg} kg\n${(kg*2.20462).toFixed(1)} 磅\n${(kg*2).toFixed(1)} 斤\n常见托运上限：经济舱 23kg / 商务 32kg`}
function jetLagUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'hours';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写时差小时数后点击「查询」','hours');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写时差小时数后点击「查询」','hours');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','hours');
  if(!/^[+-]?\d+(?:\.\d+)?$/.test(t))return fail('时差小时数无效：请输入数字（如 8，可含负号）','hours');
  if(!isFinite(Number(t)))return fail('数值超出范围：请输入有限数值','hours');
  const rawOut=jetlag(t);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','hours');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','hours');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMX'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJetlagLedger={stats:stats,rows:rowsOut};return outObj;
}

function jetlag(s){const d=Math.abs(Number(s.trim()));if(!isFinite(d))return '格式：8（时差小时数，可含负号）';const days=Math.max(1,Math.round(d/1.5));return `时差 ${d} 小时\n预计 ${days} 天适应\n建议：\n1) 出发前 2 天按目的地时间作息\n2) 落地当天晒太阳 30 分钟\n3) 下午 2 点后避免咖啡因\n4) 短途（≤3h）不补觉，长途按当地时间睡`}
function staydaysUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'start';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写入境日期与离境日期后点击「查询」','start');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写入境日期与离境日期后点击「查询」','start');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','start');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==2)return fail('格式：入境日期,离境日期（如 2026-12-01,2026-12-10）','end');
  const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
  const validDate=function(x){if(!DATE_RE.test(x))return false;const d=new Date(x+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===x;};
  if(!DATE_RE.test(tokens[0]))return fail('入境日期无效：请输入 YYYY-MM-DD 格式的有效日期（如 2026-12-01）','start');
  if(!DATE_RE.test(tokens[1]))return fail('离境日期无效：请输入 YYYY-MM-DD 格式的有效日期（如 2026-12-10）','end');
  if(!validDate(tokens[0]))return fail('入境日期无效：日期不存在（如 2026-12-01）','start');
  if(!validDate(tokens[1]))return fail('离境日期无效：日期不存在（如 2026-12-10）','end');
  if(new Date(tokens[1]+'T00:00:00Z') < new Date(tokens[0]+'T00:00:00Z'))return fail('离境日期须不早于入境日期','end');
  const rawOut=stayDays(tokens[0]+','+tokens[1]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','start');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','start');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RNW'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYStaydaysLedger={stats:stats,rows:rowsOut};return outObj;
}

function stayDays(s){const p=s.trim().split(/[\s,，]+/);if(p.length<2)return '格式：2026-12-01,2026-12-10';const a=new Date(p[0]),b=new Date(p[1]);if(isNaN(a)||isNaN(b))return '(日期无效)';const n=Math.round((b-a)/86400000);return `${p[0]} → ${p[1]}\n相差 ${n} 天｜住宿 ${n} 晚\n含首尾共 ${n+1} 天`}
function visastayUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'allow';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写允许停留天数、入境日期与离境日期后点击「查询」','allow');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写允许停留天数、入境日期与离境日期后点击「查询」','allow');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','allow');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==3)return fail('格式：允许停留天数,入境日期,离境日期（如 90,2026-01-01,2026-03-15）','exit');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('允许停留天数无效：请输入数字（如 90）','allow');
  if(!isFinite(Number(tokens[0])))return fail('数值超出范围：请输入有限数值','allow');
  const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
  const validDate=function(x){if(!DATE_RE.test(x))return false;const d=new Date(x+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===x;};
  if(!DATE_RE.test(tokens[1]))return fail('入境日期无效：请输入 YYYY-MM-DD 格式的有效日期（如 2026-01-01）','entry');
  if(!DATE_RE.test(tokens[2]))return fail('离境日期无效：请输入 YYYY-MM-DD 格式的有效日期（如 2026-03-15）','exit');
  if(!validDate(tokens[1]))return fail('入境日期无效：日期不存在（如 2026-01-01）','entry');
  if(!validDate(tokens[2]))return fail('离境日期无效：日期不存在（如 2026-03-15）','exit');
  if(new Date(tokens[2]+'T00:00:00Z') < new Date(tokens[1]+'T00:00:00Z'))return fail('离境日期须不早于入境日期','exit');
  if(Number(tokens[0])<0)return fail('允许停留天数无效：请输入非负数字（如 90）','allow');
  const rawOut=visaStay(tokens[0]+','+tokens[1]+','+tokens[2]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','allow');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','allow');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RPA'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYVisastayLedger={stats:stats,rows:rowsOut};return outObj;
}

function visaStay(s){const p=s.trim().split(/[\s,]+/);if(p.length<3)return '格式：90,2026-01-01,2026-03-15（允许天数,入境,离境）';const allow=+p[0],a=new Date(p[1]),b=new Date(p[2]);if(!isFinite(allow)||isNaN(a)||isNaN(b))return '(格式或日期无效)';const used=Math.round((b-a)/86400000);const left=allow-used;return `允许停留 ${allow} 天\n已用 ${used} 天\n${left>=0?`剩余 ${left} 天`:`⚠ 超期 ${-left} 天`}`}
function paceUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spots';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写景点数与每天可逛后点击「查询」','spots');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写景点数与每天可逛后点击「查询」','spots');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spots');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==2)return fail('格式：景点数,每天可逛（如 5,2）','perDay');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('景点数无效：请输入数字（如 5）','spots');
  if(!N_RE.test(tokens[1]))return fail('每天可逛无效：请输入数字（如 2）','perDay');
  if(!isFinite(Number(tokens[0]))||!isFinite(Number(tokens[1])))return fail('数值超出范围：请输入有限数值','spots');
  if(Number(tokens[0])<0)return fail('景点数无效：请输入非负数字（如 5）','spots');
  if(!(Number(tokens[1])>0))return fail('每天可逛无效：请输入大于 0 的数字（如 2）','perDay');
  const rawOut=pace(tokens[0]+','+tokens[1]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','spots');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spots');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMZ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPaceLedger={stats:stats,rows:rowsOut};return outObj;
}

function pace(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：5,2（景点数,每天可逛）';const [n,per]=p;if(!(per>0))return '(每天数量需大于 0)';const d=n/per;return `景点 ${n} 个｜每天 ${per} 个\n约需 ${d.toFixed(1)} 天（${Math.ceil(d)} 天含缓冲）\n建议每 3 天留半天机动`}
function travelRateUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'amount';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写外币金额与汇率后点击「查询」','amount');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写外币金额与汇率后点击「查询」','amount');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','amount');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==2)return fail('格式：外币金额,汇率（如 100,7.2）','fxRate');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('外币金额无效：请输入数字（如 100）','amount');
  if(!N_RE.test(tokens[1]))return fail('汇率无效：请输入数字（如 7.2）','fxRate');
  if(!isFinite(Number(tokens[0]))||!isFinite(Number(tokens[1])))return fail('数值超出范围：请输入有限数值','amount');
  if(Number(tokens[0])<0)return fail('外币金额无效：请输入非负数字（如 100）','amount');
  if(!(Number(tokens[1])>0))return fail('汇率无效：请输入大于 0 的数字（如 7.2）','fxRate');
  const rawOut=rate(tokens[0]+','+tokens[1]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','amount');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','amount');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RNC'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTravelRateLedger={stats:stats,rows:rowsOut};return outObj;
}

function rate(s){const p=s.trim().split(/[\s,]+/).map(Number);if(p.length<2)return '格式：100,7.2（外币金额,汇率）';const [n,r]=p;return `${n} × ${r}\n= ${(n*r).toFixed(2)} 本币\n反向：1 本币 = ${(1/r).toFixed(4)} 外币`}
function packingUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'days';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写出行天数与天气后点击「查询」','days');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写出行天数与天气后点击「查询」','days');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','days');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==2)return fail('格式：天数,天气（如 3,晴）','weather');
  if(!/^[+-]?\d+$/.test(tokens[0]))return fail('出行天数无效：请输入正整数（如 3）','days');
  if(!isFinite(Number(tokens[0])))return fail('数值超出范围：请输入有限数值','days');
  if(!(Number(tokens[0])>0))return fail('出行天数无效：请输入大于 0 的整数（如 3）','days');
  if(!/^[\u4e00-\u9fa5A-Za-z]{1,12}$/.test(tokens[1]))return fail('天气无效：请输入 1–12 位中文或英文字母（如 晴、雨、冷、热）','weather');
  const rawOut=packing(tokens[0]+','+tokens[1]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','days');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','days');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RNB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPackingLedger={stats:stats,rows:rowsOut};return outObj;
}

function packing(s){const p=s.trim().split(/[\s,，]+/);const days=parseInt(p[0])||3;const w=(p[1]||'').toLowerCase();const rain=/雨|rain/.test(w);const cold=/冷|cold|雪/.test(w);const hot=/热|hot|晴/.test(w);const base=['证件/身份证','手机+充电器','充电宝（≤100Wh）','现金+银行卡','常用药','洗漱包'];if(rain)base.push('折叠伞/雨衣','防水袋');if(cold)base.push('保暖外套','手套围巾');if(hot)base.push('防晒霜','遮阳帽');base.push(`换洗衣物 ×${Math.min(days,5)} 套`);return `${days} 天${w?'｜'+p[1]:''} 清单（${base.length} 项）：\n`+base.map((x,i)=>`${i+1}. ${x}`).join('\n')}

// ===== R1613 出行补充（退税 / 行李 / 过路费 / 现金 / 碳排 / 到达 / 预算 / 房间）=====
function fmtT(x,d=2){return String(+Number(x).toFixed(d))}
function taxrefundUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'amount';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写消费金额、退税率、手续费率后点击「查询」','amount');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写消费金额、退税率、手续费率后点击「查询」','amount');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','amount');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==3)return fail('格式：消费金额,退税率,手续费率（如 1000,10,5）','fee');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('消费金额无效：请输入数字（如 1000）','amount');
  if(!N_RE.test(tokens[1]))return fail('退税率无效：请输入数字（如 10）','rate');
  if(!N_RE.test(tokens[2]))return fail('手续费率无效：请输入数字（如 5）','fee');
  if(!isFinite(Number(tokens[0]))||!isFinite(Number(tokens[1]))||!isFinite(Number(tokens[2])))return fail('数值超出范围：请输入有限数值','amount');
  if(Number(tokens[0])<0)return fail('消费金额无效：请输入非负数字（如 1000）','amount');
  if(!(Number(tokens[1])>0))return fail('退税率无效：请输入大于 0 的数字（如 10）','rate');
  if(Number(tokens[2])<0)return fail('手续费率无效：请输入非负数字（如 5）','fee');
  const rawOut=taxRefund(tokens[0]+','+tokens[1]+','+tokens[2]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','amount');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','amount');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RNZ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTravelTaxrefundLedger={stats:stats,rows:rowsOut};return outObj;
}

function taxRefund(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)))return '参数：消费金额, 退税率%, 手续费%';
  const [amt,rate,fee=0]=p;
  const refund=amt*rate/100,f=fee?refund*fee/100:0;
  return '退税 '+fmtT(refund)+'｜手续费 '+fmtT(f)+'\n实得 '+fmtT(refund-f)+'（消费 '+amt+' × '+rate+'%）';
}
function baggageFeeUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'kg';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写超重公斤与每公斤费用后点击「查询」','kg');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写超重公斤与每公斤费用后点击「查询」','kg');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','kg');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==2)return fail('格式：超重公斤,每公斤费用（如 5,20）','price');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('超重公斤无效：请输入数字（如 5）','kg');
  if(!N_RE.test(tokens[1]))return fail('每公斤费用无效：请输入数字（如 20）','price');
  const rawOut=baggageFee(tokens[0]+','+tokens[1]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','kg');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','kg');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMQ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYBaggagefeeLedger={stats:stats,rows:rowsOut};return outObj;
}

function baggageFee(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)))return '参数：超重公斤, 每公斤费用';
  const [kg,price]=p;
  return '超重 '+kg+' kg × '+price+' = '+fmtT(kg*price)+'\n（以航司实际计费为准）';
}
function roadtripUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'km';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写里程与每公里过路费后点击「查询」','km');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写里程与每公里过路费后点击「查询」','km');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','km');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==2)return fail('格式：里程,每公里过路费（如 100,0.5）','per');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('里程无效：请输入数字（如 100）','km');
  if(!N_RE.test(tokens[1]))return fail('每公里过路费无效：请输入数字（如 0.5）','per');
  if(!isFinite(Number(tokens[0]))||!isFinite(Number(tokens[1])))return fail('数值超出范围：请输入有限数值','km');
  if(Number(tokens[0])<0)return fail('里程无效：请输入非负数字（如 100）','km');
  if(Number(tokens[1])<0)return fail('每公里过路费无效：请输入非负数字（如 0.5）','per');
  const rawOut=roadToll(tokens[0]+','+tokens[1]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','km');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','km');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RNJ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYRoadtripLedger={stats:stats,rows:rowsOut};return outObj;
}

function roadToll(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)))return '参数：里程 km, 每公里过路费';
  const [km,per]=p;
  return '里程 '+km+' km × '+per+' 元 = '+fmtT(km*per)+' 元\n（往返需 ×2）';
}
function cashSplitUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'amt';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写金额与面额列表后点击「查询」','amt');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写金额与面额列表后点击「查询」','amt');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','amt');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length<2)return fail('格式：金额,面额列表（如 888,100,50,20,10）','notes');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('金额无效：请输入数字（如 888）','amt');
  if(Math.round(Number(tokens[0]))<0)return fail('金额无效：请输入非负金额（如 888）','amt');
  for(let i=1;i<tokens.length;i++){
    if(!N_RE.test(tokens[i]))return fail('面额无效：请输入数字（如 100,50,20,10）','notes');
    if(Number(tokens[i])<=0)return fail('面额无效：请输入大于 0 的面额','notes');
  }
  const rawOut=cashSplit(tokens.join(','));
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','amt');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','amt');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMR'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYCashsplitLedger={stats:stats,rows:rowsOut};return outObj;
}

function cashSplit(s){
  const p=String(s).split(/[,，\s]+/).map(Number).filter(x=>isFinite(x));
  if(p.length<2)return '参数：金额, 面额列表（如 888,100,50,20,10）';
  let amt=Math.round(p[0]);const notes=p.slice(1).filter(x=>x>0).sort((a,b)=>b-a);
  if(amt<0)return '金额需 ≥ 0';
  const out=[];
  for(const n of notes){const c=Math.floor(amt/n);if(c){out.push(n+' × '+c);amt-=c*n}}
  return '拆分：\n'+(out.length?out.join('\n'):'（金额小于最小面额）')+(amt?('\n余 '+amt+' 元无法用这些面额凑齐'):'\n恰好凑齐');
}
function flightCarbonUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'km';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写里程与舱位系数后点击「查询」','km');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写里程与舱位系数后点击「查询」','km');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','km');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==2)return fail('格式：里程,舱位系数（如 1000,1）','factor');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('里程无效：请输入数字（如 1000）','km');
  if(!N_RE.test(tokens[1]))return fail('舱位系数无效：请输入数字（如 1）','factor');
  if(Number(tokens[0])<0)return fail('里程无效：请输入非负数字（如 1000）','km');
  if(!(Number(tokens[1])>0))return fail('舱位系数无效：请输入大于 0 的系数（如 1）','factor');
  const rawOut=flightCarbon(tokens[0]+','+tokens[1]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','km');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','km');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMU'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYFlightcarbonLedger={stats:stats,rows:rowsOut};return outObj;
}

function flightCarbon(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)))return '参数：里程 km, 舱位系数（经济1/商务2/头等3）';
  const [km,factor]=p;
  const kg=km*0.115*factor;
  return '里程 '+km+' km｜系数 '+factor+'\n碳排放 ≈ '+fmtT(kg,1)+' kg CO₂\n≈ 植树 '+Math.ceil(kg/20)+' 棵（每棵约 20kg/年）';
}
function arrivalUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'date';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写出发日期、时间、时差与飞行时长后点击「查询」','date');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写出发日期、时间、时差与飞行时长后点击「查询」','date');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','date');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==3)return fail('格式：YYYY-MM-DD HH:MM,时差小时,飞行小时（如 2026-12-04 08:00, 2, 10）','hours');
  const dt=tokens[0].split(/[ T]/);
  if(dt.length!==2)return fail('出发日期无效：请输入真实日期（YYYY-MM-DD）','date');
  const D_RE=/^(\d{4})-(\d{2})-(\d{2})$/;
  const dim=function(y,m){return [31,((y%4===0&&y%100!==0)||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][m-1]};
  const dm=dt[0].match(D_RE);
  const okD=function(){if(!dm)return false;const y=+dm[1],mo=+dm[2],d=+dm[3];return mo>=1&&mo<=12&&d>=1&&d<=dim(y,mo);};
  if(!okD())return fail('出发日期无效：请输入真实日期（YYYY-MM-DD）','date');
  const T_RE=/^(\d{2}):(\d{2})$/;
  const tm=dt[1].match(T_RE);
  if(!tm||+tm[1]>23||+tm[2]>59)return fail('出发时间无效：请输入真实时间（HH:MM）','time');
  if(!/^[+-]?\d+(?:\.\d+)?$/.test(tokens[1]))return fail('时差无效：请输入数字（如 2 或 -5）','offset');
  if(!/^\d+(?:\.\d+)?$/.test(tokens[2]))return fail('飞行时长无效：请输入非负数字（如 10）','hours');
  const rawOut=arrivalTime(tokens[0]+','+tokens[1]+','+tokens[2]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','hours');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','hours');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMO'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYArrivalLedger={stats:stats,rows:rowsOut};return outObj;
}

function arrivalTime(s){
  const m=String(s).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})\s*[,，]?\s*([+-]?\d+(?:\.\d+)?)\s*[,，]?\s*(\d+(?:\.\d+)?)$/);
  if(!m)return '参数：出发当地时间, 时差小时, 飞行小时（如 2026-12-04 08:00, +2, 10）';
  const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5]));
  const t=new Date(d.getTime()+(Number(m[6])+Number(m[7]))*3600000);
  const p2=n=>String(n).padStart(2,'0');
  return '到达当地 '+t.getUTCFullYear()+'-'+p2(t.getUTCMonth()+1)+'-'+p2(t.getUTCDate())+' '+p2(t.getUTCHours())+':'+p2(t.getUTCMinutes())+'\n'+['周日','周一','周二','周三','周四','周五','周六'][t.getUTCDay()];
}
function tripbudgetUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'total';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写总预算、天数、住宿占比、餐饮占比后点击「查询」','total');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写总预算、天数、住宿占比、餐饮占比后点击「查询」','total');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','total');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==4)return fail('格式：总预算,天数,住宿占比,餐饮占比（如 10000,5,0.4,0.3）','food');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('总预算无效：请输入数字（如 10000）','total');
  if(!N_RE.test(tokens[1]))return fail('天数无效：请输入数字（如 5）','days');
  if(!N_RE.test(tokens[2]))return fail('住宿占比无效：请输入数字（如 0.4）','hotel');
  if(!N_RE.test(tokens[3]))return fail('餐饮占比无效：请输入数字（如 0.3）','food');
  if(!isFinite(Number(tokens[0]))||!isFinite(Number(tokens[1]))||!isFinite(Number(tokens[2]))||!isFinite(Number(tokens[3])))return fail('数值超出范围：请输入有限数值','total');
  if(Number(tokens[0])<0)return fail('总预算无效：请输入非负数字（如 10000）','total');
  if(!(Number(tokens[1])>0))return fail('天数无效：请输入大于 0 的数字（如 5）','days');
  if(Number(tokens[2])<0||Number(tokens[2])>1)return fail('住宿占比无效：请输入 0 到 1 之间的小数（如 0.4）','hotel');
  if(Number(tokens[3])<0||Number(tokens[3])>1)return fail('餐饮占比无效：请输入 0 到 1 之间的小数（如 0.3）','food');
  if(Number(tokens[2])+Number(tokens[3])>1)return fail('住宿占比与餐饮占比之和不能超过 1','food');
  const rawOut=tripBudget(tokens[0]+','+tokens[1]+','+tokens[2]+','+tokens[3]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','total');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','total');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'ROE'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTripbudgetLedger={stats:stats,rows:rowsOut};return outObj;
}

function tripBudget(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<3||p.some(x=>!isFinite(x)))return '参数：总预算, 天数, 住宿占比, 餐饮占比';
  const [total,days,hotel,food=0.3]=p;
  if(!(days>0))return '天数需大于 0';
  const h=total*hotel,f=total*food,o=total-h-f;
  return '总预算 '+total+'｜天数 '+days+'\n住宿 '+fmtT(h)+'（每晚 '+fmtT(h/days)+'）\n餐饮 '+fmtT(f)+'（每天 '+fmtT(f/days)+'）\n其他 '+fmtT(o)+'（每天 '+fmtT(o/days)+'）';
}
function splitnightsUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'total';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写住宿总价、晚数、人数后点击「查询」','total');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写住宿总价、晚数、人数后点击「查询」','total');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','total');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==3)return fail('格式：住宿总价,晚数,人数（如 1200,3,2）','people');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('住宿总价无效：请输入数字（如 1200）','total');
  if(!N_RE.test(tokens[1]))return fail('晚数无效：请输入数字（如 3）','nights');
  if(!N_RE.test(tokens[2]))return fail('人数无效：请输入数字（如 2）','people');
  if(!isFinite(Number(tokens[0]))||!isFinite(Number(tokens[1]))||!isFinite(Number(tokens[2])))return fail('数值超出范围：请输入有限数值','total');
  if(Number(tokens[0])<0)return fail('住宿总价无效：请输入非负数字（如 1200）','total');
  if(!(Number(tokens[1])>0))return fail('晚数无效：请输入大于 0 的数字（如 3）','nights');
  if(!(Number(tokens[2])>0))return fail('人数无效：请输入大于 0 的数字（如 2）','people');
  const rawOut=splitNights(tokens[0]+','+tokens[1]+','+tokens[2]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','total');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','total');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RNU'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYSplitnightsLedger={stats:stats,rows:rowsOut};return outObj;
}

function splitNights(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<3||p.some(x=>!isFinite(x)))return '参数：住宿总价, 晚数, 人数';
  const [total,nights,people]=p;
  if(!(nights>0)||!(people>0))return '晚数与人数需大于 0';
  return '每人每晚 '+fmtT(total/nights/people)+'\n每人合计 '+fmtT(total/people)+'\n（总价 '+total+' / '+nights+' 晚 / '+people+' 人）';
}
function driveTimeUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'km';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写里程、均速与休息分钟（可空）后点击「查询」','km');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写里程、均速与休息分钟（可空）后点击「查询」','km');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','km');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length<2)return fail('格式：里程,均速[,休息分钟]（如 300,80,20）','speed');
  if(tokens.length>3)return fail('格式：里程,均速[,休息分钟]（如 300,80,20）','rest');
  const N_RE=/^[+-]?\d+(?:\.\d+)?$/;
  if(!N_RE.test(tokens[0]))return fail('里程无效：请输入数字（如 300）','km');
  if(!N_RE.test(tokens[1]))return fail('均速无效：请输入数字（如 80）','speed');
  if(!(Number(tokens[1])>0))return fail('均速无效：请输入大于 0 的均速（如 80）','speed');
  if(tokens.length===3){
    if(!N_RE.test(tokens[2]))return fail('休息分钟无效：请输入数字（如 20）','rest');
    if(Number(tokens[2])<0)return fail('休息分钟无效：请输入非负数字（如 20）','rest');
  }
  const rawOut=driveTime(tokens.join(','));
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','km');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','km');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RMT'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYDrivetimeLedger={stats:stats,rows:rowsOut};return outObj;
}

function driveTime(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)))return '参数：里程 km, 均速 km/h, 休息分钟';
  const [km,speed,rest=0]=p;
  if(!(speed>0))return '均速需大于 0';
  const h=km/speed+rest/60;
  return '纯驾驶 '+fmtT(km/speed)+' 小时\n含休息 '+fmtT(h)+' 小时（休息 '+rest+' 分钟）';
}
function roomshareUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'people';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写人数与每间可住人数后点击「查询」','people');
  if(t.replace(/[\s,，;；]+/g,'')==='')return fail('填写人数与每间可住人数后点击「查询」','people');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','people');
  const tokens=t.split(/[,，]/).map(function(x){return x.trim()});
  if(tokens.length!==2)return fail('格式：人数,每间可住人数（如 5,2）','per');
  const N_RE=/^[+-]?\d+$/;
  if(!N_RE.test(tokens[0]))return fail('人数无效：请输入正整数（如 5）','people');
  if(!N_RE.test(tokens[1]))return fail('每间可住人数无效：请输入正整数（如 2）','per');
  if(!isFinite(Number(tokens[0]))||!isFinite(Number(tokens[1])))return fail('数值超出范围：请输入有限数值','people');
  if(!(Number(tokens[0])>0))return fail('人数无效：请输入大于 0 的整数（如 5）','people');
  if(!(Number(tokens[1])>0))return fail('每间可住人数无效：请输入大于 0 的整数（如 2）','per');
  const rawOut=roomShare(tokens[0]+','+tokens[1]);
  if(rawOut.indexOf('—')>=0||rawOut.indexOf('Infinity')>=0||rawOut.indexOf('NaN')>=0||rawOut.indexOf('undefined')>=0)return fail('数值超出范围：请输入有限数值','people');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','people');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RNL'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYRoomshareLedger={stats:stats,rows:rowsOut};return outObj;
}

function roomShare(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<2||p.some(x=>!isFinite(x)||x<=0))return '参数：人数, 每间可住人数';
  const [people,per]=p;
  const rooms=Math.ceil(people/per),left=people%per;
  return '需要 '+rooms+' 间\n'+(left?('其中 '+left+' 间少 1 人'):'刚好住满');
}

const GEN={ tzdiff:tzdiffUnitWrap,flighttime:flightTimeUnitWrap,mileage:mileageUnitWrap,costperkm:costPerKmUnitWrap,splitbill:splitbillUnitWrap,luggage:luggageUnitWrap,jetlag:jetLagUnitWrap,staydays:staydaysUnitWrap,visastay:visastayUnitWrap,pace:paceUnitWrap,rate:travelRateUnitWrap,packing:packingUnitWrap,taxrefund:taxrefundUnitWrap,baggagefee:baggageFeeUnitWrap,roadtrip:roadtripUnitWrap,cashsplit:cashSplitUnitWrap,flightcarbon:flightCarbonUnitWrap,arrival:arrivalUnitWrap,tripbudget:tripbudgetUnitWrap,splitnights:splitnightsUnitWrap,drivetime:driveTimeUnitWrap,roomshare:roomshareUnitWrap };

window.TOOLSET_GEN=GEN;
