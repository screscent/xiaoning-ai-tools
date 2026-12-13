
const TOOLS=[{"key": "hex2rgb", "name": "HEX 转 RGB", "desc": "#RRGGBB → rgb()", "impl": "cHex2Rgb"}, {"key": "rgb2hex", "name": "RGB 转 HEX", "desc": "滑块调节 RGB 分量，输出十六进制色值", "impl": "cRgb2Hex"}, {"key": "hex2hsl", "name": "HEX 转 HSL", "desc": "#RRGGBB → hsl()", "impl": "cHex2Hsl"}, {"key": "hsl2hex", "name": "HSL 转 HEX", "desc": "滑块调节 H/S/L，输出十六进制色值", "impl": "cHsl2Hex"}, {"key": "lighten", "name": "变亮", "desc": "选颜色与提亮幅度，输出新色值", "impl": "cLighten"}, {"key": "darken", "name": "变暗", "desc": "选颜色与压暗幅度，输出新色值", "impl": "cDarken"}, {"key": "rgba", "name": "转 RGBA", "desc": "选颜色与不透明度，输出 rgba()", "impl": "cRgba"}, {"key": "contrast", "name": "对比度检测", "desc": "选文字色与背景色，检测对比度", "impl": "cContrast"}, {"key": "luminance", "name": "相对亮度", "desc": "#hex → 0~1", "impl": "cLum"}, {"key": "palette", "name": "明暗色阶", "desc": "#hex → 5 档色阶", "impl": "cPalette"}, {"key": "gradient", "name": "渐变 CSS", "desc": "两个颜色 → linear-gradient", "impl": "cGradient"}, {"key": "shadow", "name": "阴影 CSS", "desc": "滑块调偏移/模糊/颜色，生成 box-shadow", "impl": "cShadow"}, {"key": "mix", "name": "混色", "desc": "两个颜色按比例混合，输出新色值", "impl": "cMix"}, {"key": "complement", "name": "互补色", "desc": "主色 → 补色与三元色", "impl": "cComplement"}, {"key": "grayscale", "name": "灰度化", "desc": "#hex → 灰度值与灰度色", "impl": "cGrayscale"}, {"key": "invert", "name": "反色", "desc": "#hex → 反色与 RGB", "impl": "cInvert"}, {"key": "blend", "name": "透明叠加", "desc": "前景 + 不透明度 + 背景 → 叠加色", "impl": "cBlend"}, {"key": "colortemp", "name": "色温转色", "desc": "色温 K → 近似 HEX / RGB", "impl": "cColorTemp"}, {"key": "hsl2rgb", "name": "HSL 转 RGB", "desc": "H/S/L 滑块 → RGB 与 HEX", "impl": "cHsl2Rgb"}, {"key": "contrastpick", "name": "文字色建议", "desc": "背景色 → 黑/白文字与对比度", "impl": "cContrastPick"}, {"key": "hexshort", "name": "色值简写", "desc": "#RGB ↔ #RRGGBB 互转", "impl": "cHexToggle"}, {"key": "cssvars", "name": "CSS 色阶变量", "desc": "基准色 → 6 档 CSS 变量", "impl": "cCssVars"}];

function cHex2Rgb(s){const str=String(s),m=str.match(/^(detail|rgb|css|json)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}let h=t.trim().replace(/^#/,'');if(!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(h))return '请输入 #RRGGBB 或 #RGB 颜色';if(h.length===3)h=h.split('').map(x=>x+x).join('');const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);if(mode==='rgb')return r+', '+g+', '+b;if(mode==='json')return JSON.stringify({r:r,g:g,b:b});if(mode==='css')return 'rgb('+r+', '+g+', '+b+')';return '颜色 #'+h.toLowerCase()+'\nrgb('+r+', '+g+', '+b+')\n分量 '+r+', '+g+', '+b+' ｜ HEX '+h.slice(0,2).toUpperCase()+' '+h.slice(2,4).toUpperCase()+' '+h.slice(4,6).toUpperCase()}
function cRgb2Hex(s){const str=String(s),m=str.match(/^(detail|hex|short|css)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}const mm=t.match(/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*$/);if(!mm)return '请输入 R, G, B（0–255）';const v=[mm[1],mm[2],mm[3]].map(x=>Math.max(0,Math.min(255,+x)));const hex='#'+v.map(x=>x.toString(16).padStart(2,'0')).join('');if(mode==='css')return 'rgb('+v.join(', ')+')';if(mode==='hex')return hex;const h=hex.slice(1);const can=h[0]===h[1]&&h[2]===h[3]&&h[4]===h[5];if(mode==='short')return can?'#'+h[0]+h[2]+h[4]:hex;return '颜色 '+hex+'\nrgb('+v.join(', ')+')\n简写 '+(can?'#'+h[0]+h[2]+h[4]:'不可简写')}
function rgbOf(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function cHex2Hsl(s){const str=String(s),m=str.match(/^(detail|plain|css|json)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}let hx=t.trim().replace(/^#/,'').toLowerCase();if(!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hx))return '请输入 #RRGGBB 或 #RGB 颜色';if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');const [r,g,b]=[0,2,4].map(i=>parseInt(hx.slice(i,i+2),16)/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,sat=0,l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;sat=l>0.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);h*=60}const H=Math.round(h),S=Math.round(sat*100),L=Math.round(l*100);if(mode==='plain')return H+', '+S+'%, '+L+'%';if(mode==='json')return JSON.stringify({h:H,s:S,l:L});if(mode==='css')return 'hsl('+H+', '+S+'%, '+L+'%)';return '颜色 #'+hx+'\nhsl('+H+', '+S+'%, '+L+'%)\n色相 '+H+'° ｜ 饱和度 '+S+'% ｜ 亮度 '+L+'%'}
function cHsl2Hex(s){const str=String(s),m=str.match(/^(detail|hex|short|rgb)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}const mm=t.match(/^\s*(\d+)\s*,\s*(\d+)%?\s*,\s*(\d+)%?\s*$/);if(!mm)return '请输入 H, S, L（H 0–359，S/L 0–100）';const H=(((+mm[1])%360)+360)%360,S=Math.max(0,Math.min(100,+mm[2])),L=Math.max(0,Math.min(100,+mm[3]));const h=H/360,sat=S/100,l=L/100;const f=n=>{const k=(n+h*12)%12;const a=sat*Math.min(l,1-l);return Math.round((l-a*Math.max(-1,Math.min(k-3,9-k,1)))*255)};const rgb=[f(0),f(8),f(4)];const hex='#'+rgb.map(x=>Math.max(0,Math.min(255,x)).toString(16).padStart(2,'0')).join('');if(mode==='rgb')return 'rgb('+rgb.join(', ')+')';if(mode==='short'){const hx=hex.slice(1);return hx[0]===hx[1]&&hx[2]===hx[3]&&hx[4]===hx[5]?'#'+hx[0]+hx[2]+hx[4]:hex}if(mode==='hex')return hex;return '颜色 '+hex+'\nhsl('+H+', '+S+'%, '+L+'%)\nrgb('+rgb.join(', ')+')'}
function shift(h,p){let [r,g,b]=rgbOf(h);const f=v=>Math.max(0,Math.min(255,Math.round(v+255*p))).toString(16).padStart(2,'0');return '#'+f(r)+f(g)+f(b)}
function cLighten(s){const str=String(s),m=str.match(/^(detail|hex|rgb|css)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}const parts=t.split(/[\s,]+/).filter(Boolean);const bad='请输入 #RRGGBB 颜色与 0–100 幅度';if(!parts.length)return bad;let hx=parts[0].trim().replace(/^#/,'').toLowerCase();if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hx))return bad;if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');const p=parts.length>1?Number(parts[1]):10;if(!isFinite(p))return bad;const amt=Math.max(0,Math.min(100,p))/100;const [r,g,b]=rgbOf('#'+hx);const f=v=>Math.max(0,Math.min(255,Math.round(v+255*amt)));const v=[f(r),f(g),f(b)];const hex='#'+v.map(x=>x.toString(16).padStart(2,'0')).join('');if(mode==='hex')return hex;if(mode==='rgb')return v.join(', ');if(mode==='css')return 'rgb('+v.join(', ')+')';return '颜色 '+hex+'\n原色 #'+hx+'\nrgb('+v.join(', ')+')'}
function cDarken(s){const str=String(s),m=str.match(/^(detail|hex|rgb|css)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}const parts=t.split(/[\s,]+/).filter(Boolean);const bad='请输入 #RRGGBB 颜色与 0–100 幅度';if(!parts.length)return bad;let hx=parts[0].trim().replace(/^#/,'').toLowerCase();if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hx))return bad;if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');const p=parts.length>1?Number(parts[1]):10;if(!isFinite(p))return bad;const amt=Math.max(0,Math.min(100,p))/100;const [r,g,b]=rgbOf('#'+hx);const f=v=>Math.max(0,Math.min(255,Math.round(v-255*amt)));const v=[f(r),f(g),f(b)];const hex='#'+v.map(x=>x.toString(16).padStart(2,'0')).join('');if(mode==='hex')return hex;if(mode==='rgb')return v.join(', ');if(mode==='css')return 'rgb('+v.join(', ')+')';return '颜色 '+hex+'\n原色 #'+hx+'\nrgb('+v.join(', ')+')'}
function cRgba(s){const str=String(s),m=str.match(/^(detail|css|hex8|json)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}const parts=t.split(/[\s,]+/).filter(Boolean);const bad='请输入 #RRGGBB 颜色与 0–100 不透明度';if(!parts.length)return bad;let hx=parts[0].trim().replace(/^#/,'').toLowerCase();if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hx))return bad;if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');const p=parts.length>1?Number(parts[1]):50;if(!isFinite(p))return bad;const a=Math.max(0,Math.min(100,p))/100;const [r,g,b]=rgbOf('#'+hx);const aa=Math.round(a*255).toString(16).padStart(2,'0');if(mode==='hex8')return '#'+hx+aa;if(mode==='json')return JSON.stringify({r:r,g:g,b:b,a:a});if(mode==='css')return 'rgba('+r+', '+g+', '+b+', '+a+')';return 'rgba('+r+', '+g+', '+b+', '+a+')\n原色 #'+hx+'\nhex8 #'+hx+aa}
function lum(h){const c=rgbOf(h).map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]}
function cContrast(s){const str=String(s),m=str.match(/^(detail|ratio|level|json)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}const norm=tok=>{let hx=tok.trim().replace(/^#/,'').toLowerCase();if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hx))return null;if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');return '#'+hx};const p=t.split(/[\s,]+/).filter(Boolean);const bad='请输入两个 #RRGGBB 颜色';function colorField(){if(/[\r\n]/.test(t))return '';const parts=t.split(',');if(parts.length!==2)return '';if(!norm(parts[0]))return 'fg';if(!norm(parts[1]))return 'bg';return ''}function colorError(){const field=colorField();if(!field)return bad;const e=new String(bad);e.__xnError='1';e.__xnField=field;return e}if(p.length<2)return colorError();const a=norm(p[0]),b=norm(p[1]);if(!a||!b)return colorError();const l1=lum(a),l2=lum(b);const hi=Math.max(l1,l2),lo=Math.min(l1,l2);const ratio=(hi+0.05)/(lo+0.05);const fixed=ratio.toFixed(2);const aa=ratio>=4.5;const aaa=ratio>=7;if(mode==='ratio')return '对比度 '+fixed+' : 1';if(mode==='level')return 'AA '+(aa?'通过':'未通过')+' · AAA '+(aaa?'通过':'未通过');if(mode==='json')return JSON.stringify({ratio:Number(fixed),aa:aa,aaa:aaa});return '对比度 '+fixed+' : 1\nAA '+(aa?'通过':'未通过')+' · AAA '+(aaa?'通过':'未通过')+'\n文字 '+a+' ｜ 背景 '+b}
function cLum(s){const str=String(s),m=str.match(/^(detail|value|percent|json)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}let hx=t.trim().replace(/^#/,'').toLowerCase();const bad='请输入 #RRGGBB 或 #RGB 颜色';if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hx))return bad;if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');const L=lum('#'+hx);const hex='#'+hx;const tip=L>0.179?'#000000':'#ffffff';if(mode==='value')return '相对亮度 '+L.toFixed(4);if(mode==='percent')return (L*100).toFixed(2)+'%';if(mode==='json')return JSON.stringify({luminance:Number(L.toFixed(4))});return '相对亮度 '+L.toFixed(4)+'\n色值 '+hex+'\n百分比 '+(L*100).toFixed(2)+'%\n建议文字 '+tip+'（'+(tip==='#000000'?'深色文字':'浅色文字')+'）'}
function cPalette(s){const str=String(s),m=str.match(/^(detail|five|nine|css)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}let hx=t.trim().replace(/^#/,'').toLowerCase();const bad='请输入 #RRGGBB 或 #RGB 颜色';if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hx))return bad;if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');const h='#'+hx;const five=[-0.3,-0.15,0,0.15,0.3];const lines=five.map(p=>`${(p*100).toFixed(0).padStart(4)}%  ${shift(h,p)}`).join('\n');if(mode==='five')return lines;if(mode==='nine'){const st=[];for(let i=-4;i<=4;i++)st.push(i/10);return st.map(p=>`${(p*100).toFixed(0).padStart(4)}%  ${shift(h,p)}`).join('\n')}if(mode==='css')return five.map((p,i)=>`--p-${i+1}: ${shift(h,p)};`).join('\n');return '基准 '+h+'\n色阶 5 档（暗→亮）\n'+lines}
function cGradient(s){const str=String(s),m=str.match(/^(detail|css|stops|json)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}const norm=tok=>{let hx=tok.trim().replace(/^#/,'').toLowerCase();if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hx))return null;if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');return '#'+hx};const p=t.split(/[\s,]+/).filter(Boolean);const bad='请输入两个 #RRGGBB 颜色与 0–360 角度';function colorField(){if(/[\r\n]/.test(t))return '';const parts=t.split(',');if(parts.length!==3)return '';if(!norm(parts[0]))return 'from';if(!norm(parts[1]))return 'to';return ''}function colorError(){const field=colorField();if(!field)return bad;const e=new String(bad);e.__xnError='1';e.__xnField=field;return e}if(p.length<2)return colorError();const a=norm(p[0]),b=norm(p[1]);if(!a||!b)return colorError();let ang=p.length>2?Number(p[2]):90;if(!isFinite(ang))return bad;ang=((Math.round(ang)%360)+360)%360;if(mode==='stops')return a+' 0%, '+b+' 100%';if(mode==='json')return JSON.stringify({angle:ang,from:a,to:b});const css='linear-gradient('+ang+'deg, '+a+', '+b+')';if(mode==='css')return css;return css+'\n起始 '+a+' ｜ 结束 '+b+'\n角度 '+ang+'° ｜ 色标 0% → 100%'}
function cShadow(s){const str=String(s),m=str.match(/^(detail|css|value|json)\r?\n/);let mode='detail',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}const p=t.split(/[\s,]+/).filter(Boolean);const bad='请输入颜色与 X/Y/模糊/扩散/透明度';if(p.length<6)return bad;const norm=tok=>{let hx=tok.trim().replace(/^#/,'').toLowerCase();if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hx))return null;if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');return hx};const [x,y,blur,spread]=p.slice(0,4).map(Number);const hx=norm(p[4]);const al=Number(p[5]);if(![x,y,blur,spread,al].every(v=>isFinite(v))||!hx)return bad;const cl=Math.max(0,Math.min(100,al))/100;const r=parseInt(hx.slice(0,2),16),g=parseInt(hx.slice(2,4),16),b=parseInt(hx.slice(4,6),16);const px=v=>v===0?'0':v+'px';const sh=px(x)+' '+px(y)+' '+px(blur)+' '+px(spread)+' rgba('+r+', '+g+', '+b+', '+cl+')';if(mode==='value')return sh;if(mode==='json')return JSON.stringify({x:x,y:y,blur:blur,spread:spread,color:'#'+hx,alpha:cl});const css='box-shadow: '+sh+';';if(mode==='css')return css;return css+'\n颜色 #'+hx+' ｜ 透明度 '+Math.round(cl*100)+'%\n偏移 '+x+' / '+y+' ｜ 模糊 '+blur+' ｜ 扩散 '+spread}


// ===== R1609 颜色补充（混色 / 和谐 / 灰度 / 反色 / 叠加 / 色温 / 变量）=====
function colHex6(h){let x=String(h).trim().replace('#','');if(/^[0-9a-f]{3}$/i.test(x))x=x.split('').map(c=>c+c).join('');if(!/^[0-9a-f]{6}$/i.test(x))return null;return '#'+x.toLowerCase()}
function colRgb(h){const x=colHex6(h);if(!x)return null;return [parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)]}
function colToHex(r,g,b){return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function hexHsl(h){const [r0,g0,b0]=colRgb(h).map(v=>v/255);const mx=Math.max(r0,g0,b0),mn=Math.min(r0,g0,b0);let hh=0,ss=0,ll=(mx+mn)/2;if(mx!==mn){const d=mx-mn;ss=ll>0.5?d/(2-mx-mn):d/(mx+mn);hh=mx===r0?((g0-b0)/d+(g0<b0?6:0)):mx===g0?((b0-r0)/d+2):((r0-g0)/d+4);hh*=60}return [hh,ss*100,ll*100]}
function hslHex(hh,ss,ll){hh=((hh%360)+360)%360;ss/=100;ll/=100;const f=n=>{const k=(n+hh/30)%12;const a=ss*Math.min(ll,1-ll);return Math.round((ll-a*Math.max(-1,Math.min(k-3,9-k,1)))*255).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
function cMix(s){
  const str=String(s),m=str.match(/^(detail|hex|rgb|json)\r?\n/);let mode='detail',t=str;
  if(m){mode=m[1];t=str.slice(m[0].length)}
  const p=t.split(/[\s,]+/).filter(Boolean),bad='请输入两个 #RRGGBB 颜色与 0–100 比例';
  if(p.length<3)return bad;
  const norm=tok=>{let hx=tok.trim().replace(/^#/,'').toLowerCase();if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hx))return null;if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');return hx};
  const ha=norm(p[0]),hb=norm(p[1]);
  if(!ha||!hb)return bad;
  const r=Number(p[2]);if(!isFinite(r))return bad;
  const pc=Math.max(0,Math.min(100,r)),k=pc/100;
  const A=rgbOf('#'+ha),B=rgbOf('#'+hb);
  const v=[0,1,2].map(i=>Math.round(A[i]+(B[i]-A[i])*k));
  const hex='#'+v.map(x=>x.toString(16).padStart(2,'0')).join('');
  if(mode==='rgb')return v.join(', ');
  if(mode==='json')return JSON.stringify({from:'#'+ha,to:'#'+hb,ratio:pc,result:hex});
  if(mode==='hex')return hex;
  return '颜色 '+hex+'\nA #'+ha+' ｜ B #'+hb+' ｜ B 权重 '+pc+'%\nrgb('+v.join(', ')+')';
}
function cComplement(s){
  const str=String(s),m=str.match(/^(detail|comp|triad)\r?\n/);let mode='detail',t=str;
  if(m){mode=m[1];t=str.slice(m[0].length)}
  let hx=t.trim().replace(/^#/,'').toLowerCase();
  const bad='请输入 #RRGGBB 或 #RGB 颜色';
  if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hx))return bad;
  if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');
  const x='#'+hx,[h,s2,l]=hexHsl(x);
  const rot=d=>hslHex((h+d)%360,s2,l);
  if(mode==='comp')return '补色 '+rot(180);
  if(mode==='triad')return '三元色 '+rot(120)+'\n三元色 '+rot(240);
  return '原色 '+x+'\n补色 '+rot(180)+'\n三元色 '+rot(120)+'\n三元色 '+rot(240);
}
function cGrayscale(s){
  const str=String(s),m=str.match(/^(detail|value|css)\r?\n/);let mode='detail',t=str;
  if(m){mode=m[1];t=str.slice(m[0].length)}
  const x=colHex6(t);if(!x)return '请输入 #RRGGBB 或 #RGB 颜色';
  const [r,g,b]=colRgb(x);const v=Math.round(0.299*r+0.587*g+0.114*b);
  const gx=colToHex(v,v,v),pct=Math.round(v/255*100);
  const l=lum(gx),cw=(lum('#ffffff')+0.05)/(l+0.05),cb=(l+0.05)/(lum('#000000')+0.05);
  const white=cw>=cb,ratio=white?cw:cb,onGray=white?'#ffffff':'#000000';
  if(mode==='value')return String(v);
  if(mode==='css')return '--gray: '+gx+';\n--on-gray: '+onGray+';';
  const lvl=ratio>=7?'AAA 通过':ratio>=4.5?'AA 通过':'未达标';
  return '原色 '+x+'\n灰度值 '+v+'（'+pct+'%）\n灰度色 '+gx+'\n建议文字色 '+onGray+'（对比度 '+ratio.toFixed(2)+' : 1 · '+lvl+'）';
}
function cInvert(s){
  const str=String(s),m=str.match(/^(detail|hex|css)\r?\n/);let mode='detail',t=str;
  if(m){mode=m[1];t=str.slice(m[0].length)}
  const x=colHex6(t);if(!x)return '请输入 #RRGGBB 或 #RGB 颜色';
  const [r,g,b]=colRgb(x),ir=255-r,ig=255-g,ib=255-b,ix=colToHex(ir,ig,ib);
  if(mode==='hex')return ix;
  if(mode==='css')return '--invert: '+ix+';';
  return '原色 '+x+'\n反色 '+ix+'\nRGB '+ir+', '+ig+', '+ib;
}
function cBlend(s){
  const str=String(s),m=str.match(/^(detail|hex|css)\r?\n/);let mode='detail',t=str;
  if(m){mode=m[1];t=str.slice(m[0].length)}
  const p=t.split(/[\s,]+/).filter(Boolean);
  if(p.length<3)return '请输入前景色、不透明度与背景色';
  const fg=colRgb(p[0]),bg=colRgb(p[2]);
  if(!fg||!bg)return '请输入 #RRGGBB 或 #RGB 颜色';
  let a=Number(p[1]);
  if(!isFinite(a))return '请输入 0–100 的不透明度';
  if(a>1)a=a/100;
  a=Math.max(0,Math.min(1,a));
  const out=colToHex(fg[0]*a+bg[0]*(1-a),fg[1]*a+bg[1]*(1-a),fg[2]*a+bg[2]*(1-a));
  if(mode==='hex')return out;
  if(mode==='css')return '--blend: '+out+';';
  const fgPct=Number((a*100).toFixed(2)),bgPct=Number((100-fgPct).toFixed(2));
  return '叠加色 '+out+'\n前景 '+p[0]+' @'+fgPct+'% ｜ 背景 '+p[2]+'\n公式：前景×'+fgPct+'% + 背景×'+bgPct+'%';
}
function cColorTemp(s){
  const str=String(s),m=str.match(/^(detail|hex|css)\r?\n/);let mode='detail',t=str;
  if(m){mode=m[1];t=str.slice(m[0].length)}
  const raw=String(t).trim();
  if(!/^\d+(\.\d+)?$/.test(raw))return '请输入 1000–15000 的色温 K';
  const k=Math.max(1000,Math.min(15000,Number(raw))),tt=k/100;
  let r,g,b;
  if(tt<=66){r=255;g=99.4708025861*Math.log(tt)-161.1195681661}else{r=329.698727446*Math.pow(tt-60,-0.1332047592);g=288.1221695283*Math.pow(tt-60,-0.0755148492)}
  if(tt>=66)b=255;else if(tt<=19)b=0;else b=138.5177312231*Math.log(tt-10)-305.0447927307;
  const hex=colToHex(r,g,b),[rr,gg,bb]=colRgb(hex);
  if(mode==='hex')return hex;
  if(mode==='css')return '--temp: '+hex+';';
  const scene=k<=1900?'烛光':k<=2700?'白炽灯':k<=3500?'暖白':k<=5000?'中性白':k<=6000?'日光':k<=8000?'冷白':'蓝调';
  return k+'K 近似色 '+hex+'\nRGB '+rr+', '+gg+', '+bb+'\n场景 '+scene;
}
function cHsl2Rgb(s){
  const str=String(s),m=str.match(/^(detail|hex|css)\r?\n/);let mode='detail',t=str;
  if(m){mode=m[1];t=str.slice(m[0].length)}
  const mm=t.match(/^\s*(\d+)\s*,\s*(\d+)%?\s*,\s*(\d+)%?\s*$/);
  if(!mm)return '请输入 H, S, L（H 0–359，S/L 0–100）';
  const h=(((+mm[1])%360)+360)%360,sat=Math.max(0,Math.min(100,+mm[2])),lig=Math.max(0,Math.min(100,+mm[3]));
  const hex=hslHex(h,sat,lig),[r,g,b]=colRgb(hex);
  if(mode==='hex')return hex;
  if(mode==='css')return '--hsl-color: '+hex+';';
  return '颜色 '+hex+'\nhsl('+h+', '+sat+'%, '+lig+'%)\nrgb('+r+', '+g+', '+b+')';
}
function cContrastPick(s){
  const str=String(s),m=str.match(/^(detail|json|css)\r?\n/);let mode='detail',t=str;
  if(m){mode=m[1];t=str.slice(m[0].length)}
  const x=colHex6(t);if(!x)return '请输入背景色 #RRGGBB 或 #RGB';
  const ratio=a=>{const l1=lum(x),l2=lum(a);const hi=Math.max(l1,l2),lo=Math.min(l1,l2);return (hi+0.05)/(lo+0.05)};
  const black=ratio('#000000'),white=ratio('#ffffff'),best=black>=white?'#000000':'#ffffff';
  const lvl=r=>r>=7?'AAA 通过':r>=4.5?'AA 通过':'未达标';
  if(mode==='json')return JSON.stringify({bg:x,text:best,black:Number(black.toFixed(2)),white:Number(white.toFixed(2))});
  if(mode==='css')return '--bg: '+x+';\n--on-bg: '+best+';';
  return '背景 '+x+'\n建议文字色 '+best+'\n黑字 '+black.toFixed(2)+' : 1（'+lvl(black)+'）｜白字 '+white.toFixed(2)+' : 1（'+lvl(white)+'）';
}
function cHexToggle(s){
  const str=String(s),m=str.match(/^(detail|hex|css)\r?\n/);let mode='detail',t=str;
  if(m){mode=m[1];t=str.slice(m[0].length)}
  const raw=String(t).trim().replace('#','').toLowerCase();
  if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(raw))return '请输入 #RGB 或 #RRGGBB 色值';
  const six=raw.length===3?raw.split('').map(c=>c+c).join(''):raw;
  const short=(six[0]===six[1]&&six[2]===six[3]&&six[4]===six[5])?'#'+six[0]+six[2]+six[4]:'';
  if(mode==='hex')return short||('#'+six);
  if(mode==='css')return '--color: '+(short||('#'+six))+';';
  if(raw.length===3)return '展开 #'+six+'\n原输入 #'+raw+'\n说明：3 位简写 = 6 位展开';
  if(short)return '简写 '+short+'\n展开 #'+six+'\n说明：每两位相同，可简写';
  return '保持 #'+six+'\n不可简写\n说明：分量未成对，无法用 3 位表示';
}
function cCssVars(s){
  const str=String(s),m=str.match(/^(detail|css|json)\r?\n/);let mode='detail',t=str;
  if(m){mode=m[1];t=str.slice(m[0].length)}
  const x=colHex6(t);if(!x)return '请输入基准色 #RRGGBB 或 #RGB';
  const steps=[['50',0.45],['100',0.35],['300',0.15],['500',0],['700',-0.15],['900',-0.3]];
  const map=steps.map(([k,p])=>[k,shift(x,p)]);
  if(mode==='css')return ':root {\n'+map.map(([k,v])=>'  --color-'+k+': '+v+';').join('\n')+'\n}';
  if(mode==='json'){const o={};map.forEach(([k,v])=>o[k]=v);return JSON.stringify(o)}
  return '基准色 '+x+'\n'+map.map(([k,v])=>'--color-'+k+': '+v).join('\n');
}

const GEN={ hex2rgb:cHex2Rgb,rgb2hex:cRgb2Hex,hex2hsl:cHex2Hsl,hsl2hex:cHsl2Hex,lighten:cLighten,darken:cDarken,rgba:cRgba,contrast:cContrast,luminance:cLum,palette:cPalette,gradient:cGradient,shadow:cShadow,mix:cMix,complement:cComplement,grayscale:cGrayscale,invert:cInvert,blend:cBlend,colortemp:cColorTemp,hsl2rgb:cHsl2Rgb,contrastpick:cContrastPick,hexshort:cHexToggle,cssvars:cCssVars };

window.TOOLSET_GEN=GEN;
