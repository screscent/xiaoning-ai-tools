
const TOOLS=[{"key": "pwdstrength", "name": "密码强度评分", "desc": "长度 / 字符类 / 熵 → 五级评级与风险提示", "impl": "pwdStrength"}, {"key": "pwdgen", "name": "随机密码生成", "desc": "指定长度 → 四类字符随机密码（去易混）", "impl": "pwdGen"}, {"key": "passphrase", "name": "口令短语生成", "desc": "指定词数 → 易记短语与熵估算", "impl": "passphrase"}, {"key": "maskphone", "name": "手机号脱敏", "desc": "13812345678 → 138****5678", "impl": "maskPhone"}, {"key": "maskid", "name": "身份证脱敏", "desc": "18 位身份证 → 保留前 6 后 4", "impl": "maskId"}, {"key": "maskemail", "name": "邮箱脱敏", "desc": "name@example.com → n**e@example.com", "impl": "maskEmail"}, {"key": "maskcard", "name": "银行卡脱敏", "desc": "保留前 4 后 4，附 Luhn 校验", "impl": "maskCard"}, {"key": "maskname", "name": "姓名脱敏", "desc": "张三丰 → 张**", "impl": "maskName"}, {"key": "urlstrip", "name": "URL 敏感参数遮盖", "desc": "token / key / sign 等参数值替换为 ***", "impl": "urlStrip"}, {"key": "pinstrength", "name": "PIN 强度检测", "desc": "重复 / 连号 / 常见 PIN 检测", "impl": "pinStrength"}, {"key": "entropy", "name": "口令熵与破解时间", "desc": "熵 bits + 按 100 亿次/秒 估算破解时长", "impl": "entropy"}, {"key": "privacyscan", "name": "文本隐私扫描", "desc": "粘贴文本，扫描手机号 / 身份证 / 邮箱 / 卡号", "impl": "privacyScan"}, {"key": "maskip", "name": "IP 脱敏", "desc": "192.168.1.100 → 192.168.*.*", "impl": "maskIp"}, {"key": "maskaddr", "name": "地址脱敏", "desc": "保留前 6 个字，其余打码", "impl": "maskAddr"}, {"key": "masksocial", "name": "社交号脱敏", "desc": "QQ / 微信号 → 保留首尾", "impl": "maskSocial"}, {"key": "maskplate", "name": "车牌脱敏", "desc": "京A12345 → 京A***45", "impl": "maskPlate"}, {"key": "redact", "name": "关键词打码", "desc": "关键词 + 正文 → 关键词替换为 ***", "impl": "redactText"}, {"key": "anonymize", "name": "批量匿名编号", "desc": "逐行条目 → ID-0001 序号", "impl": "anonymize"}, {"key": "weaklist", "name": "弱口令检测", "desc": "口令 → 常见弱口令与连续模式告警", "impl": "weakList"}, {"key": "emailalias", "name": "邮箱别名生成", "desc": "邮箱 → +tag/+news/+shop 别名", "impl": "emailAlias"}, {"key": "secretcheck", "name": "密钥样式检测", "desc": "文本 → AWS/OpenAI/GitHub 等密钥告警", "impl": "secretCheck"}, {"key": "maskpassport", "name": "护照号脱敏", "desc": "E12345678 → E****5678", "impl": "maskPassport"}];

function pwdClasses(s){let n=0;if(/[a-z]/.test(s))n++;if(/[A-Z]/.test(s))n++;if(/\d/.test(s))n++;if(/[^a-zA-Z0-9]/.test(s))n++;return n}
function pwdPool(s){let p=0;if(/[a-z]/.test(s))p+=26;if(/[A-Z]/.test(s))p+=26;if(/\d/.test(s))p+=10;if(/[^a-zA-Z0-9]/.test(s))p+=32;return p||1}
function pwdstrengthUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写待检测的密码后点击「评分」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=pwdStrength(sval);
  if(rawOut.indexOf('请输入待检测的密码')===0)return fail('密码无效：请填写至少 1 个非空白字符','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPwdstrengthLedger={stats:stats,rows:rowsOut};return outObj;
}

function pwdStrength(s){const t=s.trim();if(!t)return '请输入待检测的密码';const L=t.length,C=pwdClasses(t),P=pwdPool(t);const bits=Math.round(L*Math.log2(P));const weak=/^(?:\d+|[a-z]+|[A-Z]+)$/.test(t);const common=['123456','password','qwerty','111111','abc123','admin','letmein'].includes(t.toLowerCase());const score=common||weak?1:L<8?2:bits<50?2:bits<70?3:bits<90?4:5;return `长度 ${L}｜字符类 ${C}/4｜字符池 ${P}\n熵 ${bits} bits\n评级 ${['','极弱','弱','中','强','很强'][score]}\n${common?'⚠ 命中常见弱口令':weak?'⚠ 单一字符类型':'建议 ≥12 位并混合四类字符'}`}
function pwdgenUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写长度后点击「生成」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=pwdGen(sval);
  if(rawOut.indexOf('长度无效')===0)return fail('长度无效：请输入 4 到 128 的整数（如 16）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIA'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPwdgenLedger={stats:stats,rows:rowsOut};return outObj;
}

function pwdGen(s){const n=Math.min(Math.max(parseInt(s.trim())||16,4),128);const cs='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*-_=+';let r='';const buf=new Uint32Array(n);(crypto.getRandomValues?crypto.getRandomValues(buf):buf.forEach((_,i)=>buf[i]=Math.random()*4294967296));for(let i=0;i<n;i++)r+=cs[buf[i]%cs.length];return `长度 ${n}\n${r}\n含小写/大写/数字/符号，已去除易混字符 0O1lI`}
function passphraseUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写词数后点击「生成」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  if(!/^[0-9]+$/.test(t))return fail('词数无效：请输入 3 到 8 的整数（如 4）','spec');
  const n=parseInt(t,10);
  if(n<3||n>8)return fail('词数超出范围：请输入 3 到 8 的整数（如 4）','spec');
  const rawOut=passphrase(String(n));
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHX'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPassphraseLedger={stats:stats,rows:rowsOut};return outObj;
}

function passphrase(s){const n=Math.min(Math.max(parseInt(s.trim())||4,3),8);const W=['amber','breeze','cobalt','delta','ember','fjord','glide','harbor','indigo','jasper','kite','lunar','maple','nectar','onyx','pearl','quartz','river','solar','tundra','umber','violet','willow','xenon','yonder','zephyr','anchor','bloom','cedar','drift','echo','frost'];const pick=[];const buf=new Uint32Array(n);(crypto.getRandomValues?crypto.getRandomValues(buf):buf.forEach((_,i)=>buf[i]=Math.random()*4294967296));for(let i=0;i<n;i++)pick.push(W[buf[i]%W.length]);const p=pick.join('-');return `词数 ${n}\n${p}\n熵约 ${Math.round(n*Math.log2(W.length))} bits（易记型）`}
function maskphoneUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写手机号后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=maskPhone(sval);
  if(rawOut.indexOf('格式：13812345678（11 位手机号）')===0)return fail('手机号格式无效：需为 11 位数字（可含空格或连字符，如 13812345678）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHU'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMaskphoneLedger={stats:stats,rows:rowsOut};return outObj;
}

function maskPhone(s){const t=s.trim().replace(/\s|-/g,'');if(!/^\d{11}$/.test(t))return '格式：13812345678（11 位手机号）';return `${t.slice(0,3)}****${t.slice(7)}`}
function maskidUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写身份证号后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=maskId(sval);
  if(rawOut.indexOf('格式：110101199001011234（18 位身份证）')===0)return fail('身份证号格式无效：需为 18 位（前 17 位数字 + 末位数字或 X，如 110101199001011234）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHQ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMaskidLedger={stats:stats,rows:rowsOut};return outObj;
}

function maskId(s){const t=s.trim().toUpperCase();if(!/^\d{17}[\dX]$/.test(t))return '格式：110101199001011234（18 位身份证）';return `${t.slice(0,6)}********${t.slice(14)}`}
function maskemailUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写邮箱后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=maskEmail(sval);
  if(rawOut.indexOf('格式：name@example.com')===0)return fail('邮箱格式无效：需为 本地部分@域名（至少 1 个 @ 且前后非空，如 name@example.com）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHP'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMaskemailLedger={stats:stats,rows:rowsOut};return outObj;
}

function maskEmail(s){const t=s.trim();const m=t.match(/^([^@]+)@(.+)$/);if(!m)return '格式：name@example.com';const u=m[1];const head=u.length<=2?u[0]+'*':u[0]+'*'.repeat(Math.min(u.length-2,4))+u[u.length-1];return `${head}@${m[2]}`}
function maskcardUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写银行卡号后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=maskCard(sval);
  if(rawOut.indexOf('格式：6222021234567890123（12~19 位卡号）')===0)return fail('卡号格式无效：需为 12~19 位数字（可含空格或连字符分隔，如 6222021234567890123）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHO'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMaskcardLedger={stats:stats,rows:rowsOut};return outObj;
}

function maskCard(s){const t=s.trim().replace(/\s|-/g,'');if(!/^\d{12,19}$/.test(t))return '格式：6222021234567890123（12~19 位卡号）';return `${t.slice(0,4)} **** **** ${t.slice(-4)}\n长度 ${t.length}｜Luhn ${luhnOk(t)?'通过':'未通过'}`}
function luhnOk(t){let n=0,alt=false;for(let i=t.length-1;i>=0;i--){let d=+t[i];if(alt){d*=2;if(d>9)d-=9}n+=d;alt=!alt}return n%10===0}
function masknameUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写姓名后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=maskName(sval);
  if(rawOut.indexOf('请输入姓名')===0)return fail('姓名格式无效：请填写至少 1 个非空白字符（如 张三）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHS'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMasknameLedger={stats:stats,rows:rowsOut};return outObj;
}

function maskName(s){const t=s.trim();if(!t)return '请输入姓名';if(t.length===1)return t;if(t.length===2)return t[0]+'*';return t[0]+'*'.repeat(t.length-1)}
function urlstripUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写 URL 后点击「遮盖」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  let rawOut;
  try{rawOut=urlStrip(sval);}catch(e){return fail('URL 无效：请检查协议与主机（如 https://a.com/path?token=abc）','spec');}
  if(rawOut.indexOf('格式：')===0)return fail('URL 格式无效：需以 http:// 或 https:// 开头（如 https://a.com/path?token=abc）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIE'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYUrlstripLedger={stats:stats,rows:rowsOut};return outObj;
}

function urlStrip(s){const t=s.trim();if(!/^https?:\/\//.test(t))return '格式：https://a.com/path?token=abc&id=1';const SENS=/^(token|key|apikey|access_token|secret|password|pwd|sig|signature|session|sid|auth|code)$/i;const u=new URL(t);let n=0;const keep=[];u.searchParams.forEach((v,k)=>{if(SENS.test(k)){keep.push(`${k}=***`);n++}else keep.push(`${k}=${v}`)});return `${u.origin}${u.pathname}${keep.length?'?'+keep.join('&'):''}\n已遮盖 ${n} 个敏感参数`}
function pinstrengthUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写 PIN 后点击「检测」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=pinStrength(sval);
  if(rawOut.indexOf('格式：1234（4~8 位数字）')===0)return fail('PIN 格式无效：需为 4~8 位数字（如 1234）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHY'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPinstrengthLedger={stats:stats,rows:rowsOut};return outObj;
}

function pinStrength(s){const t=s.trim();if(!/^\d{4,8}$/.test(t))return '格式：1234（4~8 位数字）';const seq='0123456789', rev='9876543210';const rep=/^(\d)\1+$/.test(t);const asc=seq.includes(t), desc=rev.includes(t);const common=['1234','0000','1111','2580','0852','1212','1122'].includes(t);const bad=rep||asc||desc||common;return `长度 ${t.length}\n${bad?'⚠ 弱 PIN':'✓ 未命中常见模式'}\n检查：重复 ${rep?'是':'否'}｜连续 ${asc||desc?'是':'否'}｜常见 ${common?'是':'否'}\n建议：避免生日、连号、重复数字`}
function privacyEntropyUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写密码或口令后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=entropy(sval);
  if(rawOut.indexOf('请输入密码或口令')===0)return fail('口令格式无效：请填写至少 1 个非空白字符（如 Password123!）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHM'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPrivacyEntropyLedger={stats:stats,rows:rowsOut};return outObj;
}

function entropy(s){const t=s.trim();if(!t)return '请输入密码或口令';const bits=Math.round(t.length*Math.log2(pwdPool(t)));const per=bits>0?Math.pow(2,bits):0;const guesses=per/2;const perSec=1e10;const sec=guesses/perSec;const units=[[31536000,'年'],[86400,'天'],[3600,'小时'],[60,'分'],[1,'秒']];let human='瞬间';for(const [u,name] of units){if(sec>=u){human=(sec/u).toFixed(sec/u>100?0:2)+' '+name;break}}return `长度 ${t.length}｜字符池 ${pwdPool(t)}\n熵 ${bits} bits\n组合数 2^${bits}\n按 100 亿次/秒 估算破解：${human}`}
function privacyscanUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('粘贴文本后点击「扫描」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=privacyScan(sval);
  if(rawOut.indexOf('粘贴一段文本，自动扫描个人信息')===0)return fail('文本无效：请填写至少 1 个非空白字符','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHZ'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPrivacyscanLedger={stats:stats,rows:rowsOut};return outObj;
}

function privacyScan(s){const t=s.trim();if(!t)return '粘贴一段文本，自动扫描个人信息';const hits=[];const ph=t.match(/1[3-9]\d{9}/g);if(ph)hits.push(`手机号 ×${ph.length}：${ph.slice(0,3).join(', ')}`);const id=t.match(/\d{17}[\dXx]/g);if(id)hits.push(`身份证 ×${id.length}`);const em=t.match(/[\w.+-]+@[\w-]+\.[\w.]+/g);if(em)hits.push(`邮箱 ×${em.length}：${em.slice(0,3).join(', ')}`);const card=t.match(/\b\d{16,19}\b/g);if(card)hits.push(`疑似卡号 ×${card.length}`);return hits.length?`命中 ${hits.length} 类敏感信息：\n`+hits.join('\n')+'\n建议：外发前用脱敏工具处理' : '未命中手机号/身份证/邮箱/卡号模式\n仍建议人工复核姓名、地址、工号'}

// ===== 出行旅行（时差 / 费用 / 行程 / 清单）=====

// ===== R1612 隐私补充（IP/地址/社交号/车牌/护照 / 打码 / 匿名编号 / 密钥检测）=====
function maskipUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写 IPv4 地址后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=maskIp(sval);
  if(rawOut.indexOf('请输入 IPv4')===0)return fail('IPv4 格式无效：需为 4 段 1~3 位数字、以点分隔（如 192.168.1.100）','spec');
  if(rawOut.indexOf('IPv4 段需在 0–255')===0)return fail('IPv4 格式无效：每段需在 0–255 之间','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHR'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMaskipLedger={stats:stats,rows:rowsOut};return outObj;
}

function maskIp(s){
  const t=String(s).trim();
  if(!/^(\d{1,3}\.){3}\d{1,3}$/.test(t))return '请输入 IPv4，如 192.168.1.100';
  const p=t.split('.');
  if(p.some(x=>+x>255))return 'IPv4 段需在 0–255';
  return p[0]+'.'+p[1]+'.*.*';
}
function maskaddrUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写地址后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=maskAddr(sval);
  if(rawOut.indexOf('粘贴地址，保留前 6 个字')===0)return fail('地址格式无效：请填写至少 1 个非空白字符（如 北京市朝阳区建国路88号）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHN'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMaskaddrLedger={stats:stats,rows:rowsOut};return outObj;
}

function maskAddr(s){
  const t=String(s).trim();
  if(!t)return '粘贴地址，保留前 6 个字';
  const n=[...t].length;
  if(n<=6)return '地址过短（<6 字），建议整段打码：***';
  return [...t].slice(0,6).join('')+'***（共 '+n+' 字）';
}
function masksocialUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写社交号后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=maskSocial(sval);
  if(rawOut.indexOf('请输入 QQ 号或微信号（6–20 位）')===0)return fail('社交号格式无效：需为 5~12 位数字 QQ 号，或字母开头的 6~20 位微信号（字母、数字、-、_）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHW'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMasksocialLedger={stats:stats,rows:rowsOut};return outObj;
}

function maskSocial(s){
  const t=String(s).trim();
  if(/^\d{5,12}$/.test(t))return t.slice(0,2)+'****'+t.slice(-2)+'（QQ）';
  if(/^[a-zA-Z][-_a-zA-Z0-9]{5,19}$/.test(t))return t.slice(0,2)+'****'+t.slice(-1)+'（微信）';
  return '请输入 QQ 号或微信号（6–20 位）';
}
function maskplateUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写车牌后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=maskPlate(sval);
  if(rawOut.indexOf('请输入车牌，如 京A12345')===0)return fail('车牌格式无效：需为 汉字 + 字母 + 5~6 位字母或数字（如 京A12345）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHV'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMaskplateLedger={stats:stats,rows:rowsOut};return outObj;
}

function maskPlate(s){
  const t=String(s).trim().toUpperCase();
  if(!/^[\u4e00-\u9fa5][A-Z][A-Z0-9]{5,6}$/.test(t))return '请输入车牌，如 京A12345';
  return t.slice(0,2)+'***'+t.slice(-2);
}
function redactUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写关键词与正文后点击「打码」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=redactText(sval);
  if(rawOut.indexOf('参数：')===0)return fail('关键词无效：首行需填写 1 个关键词（如 密码）','spec');
  if(rawOut==='请提供关键词与正文')return fail('正文无效：请在首行关键词后换行填写正文','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIC'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYRedactLedger={stats:stats,rows:rowsOut};return outObj;
}

function redactText(s){
  const lines=String(s).split(/\r?\n/);
  const c=(lines[0]||'').trim();
  if(!c)return '参数：关键词 + 正文';
  const body=lines.slice(1).join('\n');
  if(!body)return '请提供关键词与正文';
  const n=body.split(c).length-1;
  return body.split(c).join('***')+'\n\n打码 '+n+' 处「'+c+'」';
}
function anonymizeUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写条目后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=anonymize(sval);
  if(rawOut.indexOf('每行一个条目，输出 ID-0001 编号')===0)return fail('条目格式无效：每行一个条目（至少 1 行非空内容，如 张三、李四、王五）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHK'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYAnonymizeLedger={stats:stats,rows:rowsOut};return outObj;
}

function anonymize(s){
  const rows=String(s).split(/\r?\n/).filter(r=>r.trim()!=='');
  if(!rows.length)return '每行一个条目，输出 ID-0001 编号';
  const w=Math.max(4,String(rows.length).length);
  return rows.map((r,i)=>'ID-'+String(i+1).padStart(w,'0')+'  '+r).join('\n')+'\n\n共编号 '+rows.length+' 行';
}
const WEAK_PWD=['123456','password','12345678','qwerty','123456789','12345','1234','111111','1234567','dragon','123123','abc123','000000','iloveyou','admin','666666','888888','1q2w3e'];
function weaklistUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写口令后点击「检测」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=weakList(sval);
  if(rawOut.indexOf('输入口令，检测是否命中常见弱口令')===0)return fail('口令无效：请填写至少 1 个非空白字符','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RIF'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYWeaklistLedger={stats:stats,rows:rowsOut};return outObj;
}

function weakList(s){
  const t=String(s).trim().toLowerCase();
  if(!t)return '输入口令，检测是否命中常见弱口令';
  const hit=WEAK_PWD.indexOf(t)>=0;
  const pattern=/^(\d)\1+$/.test(t)||/(123456|abcdef|qwerty|asdf)/.test(t);
  return (hit?'命中常见弱口令 ✗':'未命中常见弱口令 ✓')+(pattern?'\n存在连续/重复模式 ✗':'\n无连续/重复模式 ✓');
}
function emailaliasUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写邮箱后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=emailAlias(sval);
  if(rawOut.indexOf('请输入邮箱')===0)return fail('邮箱格式无效：需为 本地部分@域名（域名含点，无空格，如 name@example.com）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHL'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYEmailaliasLedger={stats:stats,rows:rowsOut};return outObj;
}

function emailAlias(s){
  const t=String(s).trim();
  const m=t.match(/^([^@\s]+)@([^@\s]+\.[^@\s]+)$/);
  if(!m)return '请输入邮箱，如 name@example.com';
  return m[1]+'+tag@'+m[2]+'\n'+m[1]+'+news@'+m[2]+'\n'+m[1]+'+shop@'+m[2]+'\n\n（+ 别名可分类收信，无需新邮箱）';
}
function secretcheckUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写待检测文本后点击「检测」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=secretCheck(sval);
  if(rawOut.indexOf('粘贴文本，检测常见密钥样式')===0)return fail('文本无效：请填写至少 1 个非空白字符','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RID'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYSecretcheckLedger={stats:stats,rows:rowsOut};return outObj;
}

function secretCheck(s){
  const t=String(s);
  if(!t.trim())return '粘贴文本，检测常见密钥样式';
  const pats=[['AWS Access Key',/AKIA[0-9A-Z]{16}/g],['OpenAI Key',/sk-[A-Za-z0-9]{20,}/g],['GitHub Token',/gh[pousr]_[A-Za-z0-9]{20,}/g],['Google API Key',/AIza[0-9A-Za-z_-]{35}/g],['私钥块',/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/g],['JWT',/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g]];
  const hits=[];
  for(const p of pats){const m=t.match(p[1]);if(m)hits.push(p[0]+' × '+m.length)}
  return hits.length?'发现疑似密钥 '+hits.length+' 类：\n'+hits.join('\n')+'\n\n请勿外传，建议立即轮换':'未发现常见密钥样式 ✓';
}
function maskpassportUnitWrap(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'spec';return out};
  const sval=String(s==null?'':s);
  const t=sval.trim();
  if(!t)return fail('填写护照号后点击「校验」','spec');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','spec');
  const rawOut=maskPassport(sval);
  if(rawOut.indexOf('请输入护照号，如 E12345678')===0)return fail('护照号格式无效：需为 1 位字母 + 7~8 位数字，或 2 位字母 + 7 位数字（如 E12345678）','spec');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','spec');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字符',inputChars],['UTF-8 字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RHT'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'stats',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMaskpassportLedger={stats:stats,rows:rowsOut};return outObj;
}

function maskPassport(s){
  const t=String(s).trim().toUpperCase();
  if(!/^[A-Z][0-9]{7,8}$|^[A-Z]{2}[0-9]{7}$/.test(t))return '请输入护照号，如 E12345678';
  return t.slice(0,1)+'****'+t.slice(-4);
}

const GEN={ pwdstrength:pwdstrengthUnitWrap,pwdgen:pwdgenUnitWrap,passphrase:passphraseUnitWrap,maskphone:maskphoneUnitWrap,maskid:maskidUnitWrap,maskemail:maskemailUnitWrap,maskcard:maskcardUnitWrap,maskname:masknameUnitWrap,urlstrip:urlstripUnitWrap,pinstrength:pinstrengthUnitWrap,entropy:privacyEntropyUnitWrap,privacyscan:privacyscanUnitWrap,maskip:maskipUnitWrap,maskaddr:maskaddrUnitWrap,masksocial:masksocialUnitWrap,maskplate:maskplateUnitWrap,redact:redactUnitWrap,anonymize:anonymizeUnitWrap,weaklist:weaklistUnitWrap,emailalias:emailaliasUnitWrap,secretcheck:secretcheckUnitWrap,maskpassport:maskpassportUnitWrap };

window.TOOLSET_GEN=GEN;
