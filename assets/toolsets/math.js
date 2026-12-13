
const TOOLS=[{"key": "percent", "name": "百分比占比", "desc": "25, 200 → 12.50%", "impl": "mPercent"}, {"key": "percentof", "name": "按百分比取数", "desc": "15, 200 → 30", "impl": "mPercentOf"}, {"key": "discount", "name": "折扣到手价", "desc": "199, 8.5 → 到手价", "impl": "mDiscount"}, {"key": "tip", "name": "小费与合计", "desc": "200, 10 → 小费/合计", "impl": "mTip"}, {"key": "bmi", "name": "BMI 计算", "desc": "身高 cm + 体重 kg → BMI 与分级", "impl": "mBmi"}, {"key": "gcd", "name": "最大公约数", "desc": "12, 18 → 6", "impl": "mGcd"}, {"key": "lcm", "name": "最小公倍数", "desc": "4, 6 → 12", "impl": "mLcm"}, {"key": "prime", "name": "质数判断", "desc": "97 → 是质数", "impl": "mPrime"}, {"key": "factorial", "name": "阶乘", "desc": "10 → 3628800", "impl": "mFact"}, {"key": "stats", "name": "统计摘要", "desc": "数字列表 → 均值/中位/极值", "impl": "mStats"}, {"key": "sum", "name": "求和与求积", "desc": "数字列表", "impl": "mSum"}, {"key": "ratio", "name": "比例分配", "desc": "1, 2, 3, 600", "impl": "mRatio"}, {"key": "variance", "name": "方差与标准差", "desc": "数字列表 → 总体/样本方差与标准差", "impl": "mVariance"}, {"key": "comb", "name": "组合数 C(n,k)", "desc": "n 与 k → 组合数", "impl": "mComb"}, {"key": "perm", "name": "排列数 P(n,k)", "desc": "n 与 k → 排列数", "impl": "mPerm"}, {"key": "fib", "name": "斐波那契项", "desc": "序号 n → 第 n 项（支持大数）", "impl": "mFib"}, {"key": "primes", "name": "区间质数", "desc": "起止整数 → 质数列表与个数", "impl": "mPrimes"}, {"key": "scinote", "name": "科学计数法", "desc": "数字 ↔ 科学计数法互换", "impl": "mSciNote"}, {"key": "roundm", "name": "四舍五入", "desc": "数字 + 小数位 → 舍入结果", "impl": "mRoundNum"}, {"key": "pctchange", "name": "变化率", "desc": "原值与新值 → 涨跌幅百分比", "impl": "mPctChange"}, {"key": "fracsimp", "name": "分数化简", "desc": "12/18 → 2/3", "impl": "mFracSimp"}, {"key": "quad", "name": "一元二次方程", "desc": "a/b/c → 判别式与实根", "impl": "mQuad"}];

function mPercent(s){const [a,b]=s.split(/[\s,]+/).map(Number);if(!isFinite(a)||!isFinite(b)||!b)return '格式：25, 200';return `${a} 是 ${b} 的 ${(a/b*100).toFixed(2)}%`}
function mPercentOf(s){const [p,b]=s.split(/[\s,]+/).map(Number);if(!isFinite(p)||!isFinite(b))return '格式：15, 200';return `${b} 的 ${p}% = ${(b*p/100).toFixed(2)}`}
function mDiscount(s){const [price,off]=s.split(/[\s,]+/).map(Number);if(!isFinite(price)||!isFinite(off))return '格式：199, 8.5（原价, 折扣）';const pay=price*off/10;return `原价 ${price} · ${off} 折 → 到手 ${pay.toFixed(2)}（省 ${(price-pay).toFixed(2)}）`}
function mTip(s){const [amt,pct]=s.split(/[\s,]+/).map(Number);if(!isFinite(amt)||!isFinite(pct))return '格式：200, 10';const tip=amt*pct/100;return `小费 ${tip.toFixed(2)} · 合计 ${(amt+tip).toFixed(2)}`}
function bmiCategory(value){const b=Number(value);return b<18.5?{level:'thin',tag:'偏瘦'}:b<24?{level:'ok',tag:'正常'}:b<28?{level:'over',tag:'超重'}:{level:'obese',tag:'肥胖'}}
function mBmi(s){const [h,w]=s.split(/[\s,]+/).map(Number);if(!isFinite(h)||!isFinite(w)||h<=0)return '格式：1.75, 70（米, 公斤）';const b=w/(h*h);const text=b.toFixed(1),category=bmiCategory(Number(text));return `BMI ${text}（${category.tag}）`}
window.XN_BMI_CATEGORY={categorize:bmiCategory};
function gcd2(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a}
function parseGcdInputs(s){const tokens=String(s).trim().split(/[\s,]+/).filter(Boolean);return {tokens:tokens,values:tokens.map(Number)}}
function mGcd(s){const parsed=parseGcdInputs(s),a=parsed.values;if(a.length<2||a.some(x=>!Number.isFinite(x)||!Number.isInteger(x))){const e=new String('格式：12, 18');e.__xnError='1';e.__xnField='nums';return e}return '最大公约数 '+a.reduce((x,y)=>gcd2(x,y))}
window.XN_GCD_INPUTS={parse:parseGcdInputs};
function mLcm(s){const a=s.split(/[\s,]+/).map(Number);if(a.length<2||a.some(x=>!isFinite(x)))return '格式：4, 6';return '最小公倍数 '+a.reduce((x,y)=>Math.abs(x*y)/gcd2(x,y))}
function mPrime(s){const n=parseInt(s.trim());if(!(n>1))return '(请输入 >1 的整数)';if(n%2===0&&n!==2)return `${n} 不是质数`;for(let i=3;i*i<=n;i+=2)if(n%i===0)return `${n} 不是质数（可被 ${i} 整除）`;return `${n} 是质数`}
function mFact(s){const n=parseInt(s.trim());if(!(n>=0)||n>170)return '(0~170 的整数)';let r=1;for(let i=2;i<=n;i++)r*=i;return `${n}! = ${r}`}
function mStats(s){const a=String(s).split(/[\s,]+/).filter(t=>t!=="").map(Number).filter(x=>isFinite(x));if(!a.length)return '(请输入数字列表)';const sum=a.reduce((x,y)=>x+y,0);const sorted=[...a].sort((x,y)=>x-y);const med=sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;return `个数 ${a.length}\n和 ${sum}\n均值 ${(sum/a.length).toFixed(4)}\n中位数 ${med}\n最小 ${sorted[0]} / 最大 ${sorted[sorted.length-1]}`}
function mSum(s){const a=String(s).split(/[\s,]+/).filter(t=>t!=="").map(Number).filter(x=>isFinite(x));if(!a.length)return '(请输入数字列表)';return `个数 ${a.length}\n求和 ${a.reduce((x,y)=>x+y,0)}\n求积 ${a.reduce((x,y)=>x*y,1)}`}
function parseRatioInput(s){let text=String(s).replace(/^\s+|\s+$/g,'').replace(/^[,\s]+/,'');const values=text.split(/[\s,]+/).map(Number);const total=values.length?values.pop():NaN;return {ratios:values,total}}
function mRatio(s){const parsed=parseRatioInput(s),parts=parsed.ratios,total=parsed.total;if(!isFinite(total)||parts.some(x=>!isFinite(x))||!parts.length)return '格式：1, 2, 3, 600（比例项..., 总数）';const sum=parts.reduce((x,y)=>x+y,0);if(parts.some(x=>x<0)||!Number.isFinite(sum)||sum<=0)return '比例项必须是非负数字，且总和大于 0';return parts.map((x,i)=>`第 ${i+1} 份：${(total*x/sum).toFixed(2)}`).join('\n')}
window.XN_RATIO_INPUT={parse:parseRatioInput};

// ===== 图片处理（尺寸 / 体积 / 打印 / 切图）=====

// ===== R1611 数学补充（方差 / 排列组合 / 数列 / 质数 / 方程）=====
function fmtM(x,d=6){if(!isFinite(x))return '—';const a=Math.abs(x);if(a!==0&&(a<1e-6||a>=1e12))return x.toExponential(4);return String(+x.toFixed(d))}
function mVariance(s){
  const a=String(s).split(/[,，\s]+/).filter(t=>t!=="").map(Number).filter(x=>isFinite(x));
  if(a.length<2)return '参数：至少两个数字（逗号或空格分隔）';
  const n=a.length,mean=a.reduce((x,y)=>x+y,0)/n;
  const ss=a.reduce((x,y)=>x+(y-mean)*(y-mean),0);
  const pv=ss/n,sv=ss/(n-1);
  return '样本数 '+n+'｜均值 '+fmtM(mean)+'\n总体方差 '+fmtM(pv)+'｜总体标准差 '+fmtM(Math.sqrt(pv))+'\n样本方差 '+fmtM(sv)+'｜样本标准差 '+fmtM(Math.sqrt(sv));
}
function mComb(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<2||p.some(x=>!Number.isInteger(x)||x<0))return '参数：n, k（非负整数）';
  const [n,k]=p;if(k>n)return 'C('+n+','+k+') = 0';
  let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;
  return 'C('+n+','+k+') = '+Math.round(r);
}
function mPerm(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<2||p.some(x=>!Number.isInteger(x)||x<0))return '参数：n, k（非负整数）';
  const [n,k]=p;if(k>n)return 'P('+n+','+k+') = 0';
  let r=1;for(let i=0;i<k;i++)r*=n-i;
  return 'P('+n+','+k+') = '+r;
}
function mFib(s){
  const n=Number(String(s).trim());
  if(!Number.isInteger(n)||n<1||n>300)return '参数：1–300 的整数';
  if(n<=2)return 'F('+n+') = 1';
  let a=1n,b=1n;
  for(let i=3;i<=n;i++){const c=a+b;a=b;b=c}
  return 'F('+n+') = '+b.toString();
}
function mPrimes(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<2||p.some(x=>!Number.isInteger(x)))return '参数：起始 与 结束（整数）';
  let [lo,hi]=p;if(lo>hi)[lo,hi]=[hi,lo];
  if(hi-lo>100000)return '区间过大（≤100000）';
  const isP=n=>{if(n<2)return false;if(n%2===0)return n===2;for(let i=3;i*i<=n;i+=2)if(n%i===0)return false;return true};
  const out=[];for(let n=Math.max(2,lo);n<=hi;n++)if(isP(n))out.push(n);
  return '区间 '+lo+'–'+hi+' 质数 '+out.length+' 个\n'+(out.slice(0,50).join(', ')+(out.length>50?' …':''));
}
function mSciNote(s){
  const t=String(s).trim();
  if(!t)return '参数：数字或科学计数法（如 0.000123 / 1.23e-4）';
  if(/[eE]/.test(t)){const v=Number(t);if(!isFinite(v))return '无法解析';return t+' = '+v.toString()}
  const v=Number(t);if(!isFinite(v))return '无法解析';
  if(v===0)return '0 = 0 × 10⁰';
  const e=Math.floor(Math.log10(Math.abs(v)));
  const m=v/Math.pow(10,e);
  const supDigits='⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup=String(e).split('').map(c=>c==='-'?'⁻':supDigits[+c]).join('');
  return v+' = '+fmtM(m)+' × 10'+sup;
}
function mRoundNum(s){
  const p=String(s).split(/[,，\s]+/);
  const v=Number(p[0]),d=Number(p[1]||0);
  if(!isFinite(v)||!Number.isInteger(d)||d<0||d>10)return '参数：数字 与 小数位（0–10）';
  return v+' 保留 '+d+' 位 = '+v.toFixed(d);
}
function mPctChange(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<2||!isFinite(p[0])||!isFinite(p[1])||p[0]===0)return '参数：原值 与 新值（原值不为 0）';
  const r=(p[1]-p[0])/Math.abs(p[0])*100;
  return (r>=0?'增长 ':'下降 ')+Math.abs(r).toFixed(2)+'%\n原值 '+p[0]+' → 新值 '+p[1];
}
function mFracSimp(s){
  const m=String(s).trim().match(/^(-?\d+)\s*[\/,，\s]\s*(-?\d+)$/);
  if(!m)return '参数：12/18 或 12, 18';
  let a=+m[1],b=+m[2];
  if(!b)return '分母不能为 0';
  const g=gcd2(a,b)||1;
  let na=a/g,nb=b/g;
  if(nb<0){na=-na;nb=-nb}
  return a+'/'+b+' = '+na+'/'+nb+(Number.isInteger(na/nb)?' = '+(na/nb):'');
}
function mQuad(s){
  const p=String(s).split(/[,，\s]+/).map(Number);
  if(p.length<3||p.some(x=>!isFinite(x)))return '参数：a, b, c（ax²+bx+c=0，a≠0）';
  const [a,b,c]=p;
  if(a===0)return 'a 不能为 0（降为一次方程：x = '+fmtM(-c/b)+'）';
  const d=b*b-4*a*c;
  if(d<0)return '判别式 '+fmtM(d)+' < 0：无实根\n复根 '+fmtM(-b/(2*a))+' ± '+fmtM(Math.sqrt(-d)/(2*a))+'i';
  if(d===0)return '判别式 0：重根 x = '+fmtM(-b/(2*a));
  return '判别式 '+fmtM(d)+' > 0\nx₁ = '+fmtM((-b+Math.sqrt(d))/(2*a))+'\nx₂ = '+fmtM((-b-Math.sqrt(d))/(2*a));
}

const GEN={ percent:mPercent,percentof:mPercentOf,discount:mDiscount,tip:mTip,bmi:mBmi,gcd:mGcd,lcm:mLcm,prime:mPrime,factorial:mFact,stats:mStats,sum:mSum,ratio:mRatio,variance:mVariance,comb:mComb,perm:mPerm,fib:mFib,primes:mPrimes,scinote:mSciNote,roundm:mRoundNum,pctchange:mPctChange,fracsimp:mFracSimp,quad:mQuad };

window.TOOLSET_GEN=GEN;
