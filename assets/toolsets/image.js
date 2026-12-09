
const TOOLS=[{"key": "imgpixels", "name": "像素与打印尺寸", "desc": "宽高 → 总像素 / 百万像素 / 300dpi 打印厘米", "impl": "imgPixels"}, {"key": "imgratio", "name": "宽高比计算", "desc": "宽高 → 最简比与近似比例（16:9 / 4:3 / 1:1）", "impl": "imgRatio"}, {"key": "imgresize", "name": "等比缩放", "desc": "原宽高 + 目标宽 → 目标高与缩放比", "impl": "imgResize"}, {"key": "imgdpi", "name": "DPI 与打印尺寸", "desc": "像素 + DPI → 英寸 / 厘米打印尺寸", "impl": "imgDpi"}, {"key": "px2mm", "name": "像素转毫米", "desc": "像素 + DPI → 毫米 / 厘米", "impl": "px2mm"}, {"key": "mm2px", "name": "毫米转像素", "desc": "毫米 + DPI → 像素", "impl": "mm2px"}, {"key": "b64size", "name": "Base64 体积换算", "desc": "原始字节 → Base64 字符数与膨胀率", "impl": "b64Size"}, {"key": "cropratio", "name": "按比例裁剪", "desc": "原图 + 目标比例 → 裁后尺寸与裁掉像素", "impl": "cropRatio"}, {"key": "wmpos", "name": "水印坐标", "desc": "画布与水印尺寸 + 九宫格位置 → 坐标", "impl": "wmPos"}, {"key": "imgbits", "name": "未压缩体积", "desc": "宽高 + 位深 → 未压缩 MB 与 JPEG 估算", "impl": "imgBits"}, {"key": "fmtpick", "name": "图片格式选型", "desc": "photo / logo / transparent 等 → 推荐格式", "impl": "fmtPick"}, {"key": "tile9", "name": "九宫格切图", "desc": "整图尺寸 → 9 块坐标与单块尺寸", "impl": "tile9"}, {"key": "socialsize", "name": "社媒尺寸速查", "desc": "平台 → 推荐封面/配图尺寸", "impl": "socialSize"}, {"key": "aspectfit", "name": "适配画布", "desc": "原图 + 画布 → 等比缩放与留边", "impl": "aspectFit"}, {"key": "cropcenter", "name": "居中裁剪", "desc": "原图 + 目标比例 → 裁剪框坐标", "impl": "cropCenter"}, {"key": "wmtile", "name": "平铺水印", "desc": "画布 + 水印 + 间距 → 行列与坐标", "impl": "wmTile"}, {"key": "spritegrid", "name": "精灵图网格", "desc": "数量 + 列数 + 单格 → 画布与行数", "impl": "spriteGrid"}, {"key": "hidpi", "name": "多倍图尺寸", "desc": "1x 尺寸 → 2x / 3x 尺寸", "impl": "hiDpi"}, {"key": "ppi", "name": "屏幕 PPI", "desc": "分辨率 + 对角英寸 → PPI 与分级", "impl": "ppiCalc"}, {"key": "bleed", "name": "印刷出血", "desc": "成品 + 出血 → 含出血画布尺寸", "impl": "bleedCalc"}, {"key": "pctscale", "name": "百分比缩放", "desc": "原尺寸 + 百分比 → 新尺寸与面积", "impl": "pctScale"}, {"key": "safesize", "name": "安全区尺寸", "desc": "画布 + 边距 → 安全区与偏移", "impl": "safeSize"}];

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

// ===== R1615 图片补充（社媒尺寸 / 适配 / 居中裁剪 / 水印平铺 / 精灵图 / HiDPI）=====
function imNums(s,n){const p=String(s).split(/[,，\s]+/).map(Number).filter(x=>isFinite(x));return p.length>=n?p:null}
function socialSize(s){
  const key=String(s).trim().toLowerCase();
  const T={wechat:['公众号封面','900 × 383','2.35:1'],xhs:['小红书竖图','1080 × 1440','3:4'],douyin:['抖音竖屏','1080 × 1920','9:16'],video:['视频号封面','1080 × 1260','6:7'],taobao:['淘宝主图','800 × 800','1:1'],instagram:['Instagram 方图','1080 × 1080','1:1']};
  const t=T[key];
  if(!t)return '可选：'+Object.keys(T).join(' / ');
  return t[0]+'：'+t[1]+' px（'+t[2]+'）\n建议导出 JPG/PNG，文字留安全边距';
}
function aspectFit(s){
  const p=imNums(s,4);if(!p)return '参数：原宽, 原高, 画布宽, 画布高';
  const [w,h,cw,ch]=p;
  if(!(w>0&&h>0&&cw>0&&ch>0))return '尺寸需大于 0';
  const k=Math.min(cw/w,ch/h),fw=Math.round(w*k),fh=Math.round(h*k);
  return '缩放比 '+k.toFixed(4)+'\n适配尺寸 '+fw+' × '+fh+'\n留边 左右 '+Math.round((cw-fw)/2)+'｜上下 '+Math.round((ch-fh)/2);
}
function cropCenter(s){
  const p=imNums(s,4);if(!p)return '参数：原宽, 原高, 目标宽比, 目标高比';
  const [w,h,rw,rh]=p;
  if(!(w>0&&h>0&&rw>0&&rh>0))return '尺寸需大于 0';
  const ratio=rw/rh;
  let cw=w,chh=Math.round(w/ratio);
  if(chh>h){chh=h;cw=Math.round(h*ratio)}
  return '原图 '+w+' × '+h+'\n裁剪框 '+cw+' × '+chh+'\n坐标 x='+Math.round((w-cw)/2)+' y='+Math.round((h-chh)/2)+'\n裁掉像素 '+((w*h)-(cw*chh));
}
function wmTile(s){
  const p=imNums(s,5);if(!p)return '参数：画布宽, 画布高, 水印宽, 水印高, 间距';
  const [W,H,w,h,g]=p;
  if(!(W>0&&H>0&&w>0&&h>0&&g>=0))return '尺寸需大于 0，间距 ≥ 0';
  const cols=Math.floor((W+g)/(w+g)),rows=Math.floor((H+g)/(h+g));
  if(!cols||!rows)return '水印过大，放不下';
  const xs=[],ys=[];
  for(let i=0;i<cols;i++)xs.push(i*(w+g));
  for(let j=0;j<rows;j++)ys.push(j*(h+g));
  return '可平铺 '+cols+' 列 × '+rows+' 行 = '+(cols*rows)+' 个\nX 起点 '+xs.slice(0,6).join(', ')+(xs.length>6?' …':'')+'\nY 起点 '+ys.slice(0,6).join(', ')+(ys.length>6?' …':'');
}
function spriteGrid(s){
  const p=imNums(s,4);if(!p)return '参数：数量, 列数, 单格宽, 单格高';
  const [n,cols,w,h]=p;
  if(!(n>0&&cols>0&&w>0&&h>0))return '参数需大于 0';
  const rows=Math.ceil(n/cols);
  return '网格 '+cols+' × '+rows+'\n画布 '+cols*w+' × '+rows*h+' px\n最后一行使用 '+(n-(rows-1)*cols)+' 格';
}
function hiDpi(s){
  const p=imNums(s,2);if(!p)return '参数：1x 宽, 1x 高';
  const [w,h]=p;
  if(!(w>0&&h>0))return '尺寸需大于 0';
  return '@1x '+w+' × '+h+'\n@2x '+(w*2)+' × '+(h*2)+'\n@3x '+(w*3)+' × '+(h*3);
}
function ppiCalc(s){
  const p=imNums(s,3);if(!p)return '参数：宽 px, 高 px, 对角线英寸';
  const [w,h,inch]=p;
  if(!(w>0&&h>0&&inch>0))return '参数需大于 0';
  const d=Math.sqrt(w*w+h*h),ppi=d/inch;
  return '对角线像素 '+Math.round(d)+' px（'+inch+' 英寸）\nPPI ≈ '+ppi.toFixed(2)+'（'+(ppi>=300?'高精细':ppi>=200?'精细':ppi>=120?'常规':'偏低')+'）';
}
function bleedCalc(s){
  const p=imNums(s,3);if(!p)return '参数：成品宽 mm, 成品高 mm, 出血 mm';
  const [w,h,b]=p;
  if(!(w>0&&h>0&&b>=0))return '参数需大于 0，出血 ≥ 0';
  return '含出血 '+(w+2*b)+' × '+(h+2*b)+' mm\n四边各加 '+b+' mm\n成品尺寸 '+w+' × '+h+' mm';
}
function pctScale(s){
  const p=imNums(s,3);if(!p)return '参数：原宽, 原高, 百分比';
  const [w,h,pct]=p;
  if(!(w>0&&h>0&&pct>0))return '参数需大于 0';
  return '新尺寸 '+Math.round(w*pct/100)+' × '+Math.round(h*pct/100)+'\n面积变为原图 '+((pct*pct/10000)*100).toFixed(2)+'%';
}
function safeSize(s){
  const p=imNums(s,3);if(!p)return '参数：画布宽, 画布高, 边距百分比';
  const [w,h,m]=p;
  if(!(w>0&&h>0&&m>=0&&m<50))return '边距需在 0–50%';
  const dx=Math.round(w*m/100),dy=Math.round(h*m/100);
  return '安全区 '+(w-2*dx)+' × '+(h-2*dy)+'\n偏移 x='+dx+' y='+dy+'\n边距 '+m+'%（四边）';
}

const GEN={ imgpixels:imgPixels,imgratio:imgRatio,imgresize:imgResize,imgdpi:imgDpi,px2mm:px2mm,mm2px:mm2px,b64size:b64Size,cropratio:cropRatio,wmpos:wmPos,imgbits:imgBits,fmtpick:fmtPick,tile9:tile9,socialsize:socialSize,aspectfit:aspectFit,cropcenter:cropCenter,wmtile:wmTile,spritegrid:spriteGrid,hidpi:hiDpi,ppi:ppiCalc,bleed:bleedCalc,pctscale:pctScale,safesize:safeSize };

window.TOOLSET_GEN=GEN;
