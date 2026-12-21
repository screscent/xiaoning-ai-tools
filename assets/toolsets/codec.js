
const TOOLS=[{"key": "b64e", "name": "Base64 编码", "desc": "文本 → Base64（UTF-8 安全）", "impl": "b64e"}, {"key": "b64d", "name": "Base64 解码", "desc": "Base64 → 文本", "impl": "b64d"}, {"key": "urle", "name": "URL 编码", "desc": "文本 → encodeURIComponent", "impl": "urlE"}, {"key": "urld", "name": "URL 解码", "desc": "编码串 → 文本", "impl": "urlD"}, {"key": "hexe", "name": "十六进制编码", "desc": "文本 → hex（UTF-8）", "impl": "hexE"}, {"key": "hexd", "name": "十六进制解码", "desc": "hex → 文本", "impl": "hexD"}, {"key": "bine", "name": "二进制编码", "desc": "文本 → 8 位二进制串", "impl": "binE"}, {"key": "bind", "name": "二进制解码", "desc": "二进制串 → 文本", "impl": "binD"}, {"key": "rot13", "name": "ROT13", "desc": "字母位移 13 位", "impl": "rot13"}, {"key": "caesar", "name": "凯撒位移 +3", "desc": "字母位移 3 位", "impl": "caesar"}, {"key": "morse", "name": "摩斯编码", "desc": "文本 → 摩斯电码", "impl": "morseE"}, {"key": "roman", "name": "罗马数字", "desc": "1~3999 数字 → 罗马数字", "impl": "romanE"}, {"key": "base32e", "name": "Base32 编码", "desc": "文本 → Base32（RFC 4648）", "impl": "base32e"}, {"key": "base32d", "name": "Base32 解码", "desc": "Base32 → 文本", "impl": "base32d"}, {"key": "uniEscape", "name": "Unicode 转义", "desc": "文本 → \\uXXXX 转义序列", "impl": "uniEscape"}, {"key": "uniUnescape", "name": "Unicode 还原", "desc": "\\uXXXX 转义 → 文本", "impl": "uniUnescape"}, {"key": "qpe", "name": "QP 编码", "desc": "文本 → Quoted-Printable", "impl": "qpe"}, {"key": "qpd", "name": "QP 解码", "desc": "Quoted-Printable → 文本", "impl": "qpd"}, {"key": "base58e", "name": "Base58 编码", "desc": "文本 → Base58（比特币字母表）", "impl": "base58e"}, {"key": "base58d", "name": "Base58 解码", "desc": "Base58 → 文本", "impl": "base58d"}, {"key": "adler32", "name": "Adler-32 校验", "desc": "文本 → 8 位十六进制校验值", "impl": "adler32"}, {"key": "utf8dump", "name": "UTF-8 字节表", "desc": "逐字符列出码点与 UTF-8 字节", "impl": "utf8dump"}];

function hexD(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const BAD='UTF-8 解码失败：字节不是有效 UTF-8 文本（非法字节或多字节字符被截断）';
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYHexD=meta;return out};
  const raw=String(s==null?'':s);
  const inputChars=raw.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  if(!raw.trim())return fail('请输入十六进制字符串');
  const t=raw.replace(/0x/gi,'').replace(/[\s,;:_-]+/g,'');
  if(/[^0-9a-fA-F]/.test(t))return fail('格式：含非法十六进制字符');
  if(t.length%2)return fail('格式：十六进制位数为奇数');
  const bytes=[];for(let i=0;i<t.length;i+=2)bytes.push(parseInt(t.slice(i,i+2),16));
  let k=0;if(bytes.length>=3&&bytes[0]===0xEF&&bytes[1]===0xBB&&bytes[2]===0xBF)k=3;
  const rows=[];let rawOut='',codepoints=0;
  const bytesHex=(a)=>a.map(b=>b.toString(16).padStart(2,'0')).join(' ');
  while(k<bytes.length){
    const b0=bytes[k];let cp,blen;
    if(b0<=0x7F){cp=b0;blen=1;}
    else if(b0>=0xC2&&b0<=0xDF){if(k+1>=bytes.length||(bytes[k+1]&0xC0)!==0x80)return fail(BAD);cp=((b0&0x1F)<<6)|(bytes[k+1]&0x3F);blen=2;}
    else if(b0>=0xE0&&b0<=0xEF){if(k+2>=bytes.length||(bytes[k+1]&0xC0)!==0x80||(bytes[k+2]&0xC0)!==0x80)return fail(BAD);if(b0===0xE0&&bytes[k+1]<0xA0)return fail(BAD);if(b0===0xED&&bytes[k+1]>0x9F)return fail(BAD);cp=((b0&0x0F)<<12)|((bytes[k+1]&0x3F)<<6)|(bytes[k+2]&0x3F);blen=3;}
    else if(b0>=0xF0&&b0<=0xF4){if(k+3>=bytes.length||(bytes[k+1]&0xC0)!==0x80||(bytes[k+2]&0xC0)!==0x80||(bytes[k+3]&0xC0)!==0x80)return fail(BAD);if(b0===0xF0&&bytes[k+1]<0x90)return fail(BAD);if(b0===0xF4&&bytes[k+1]>0x8F)return fail(BAD);cp=((b0&0x07)<<18)|((bytes[k+1]&0x3F)<<12)|((bytes[k+2]&0x3F)<<6)|(bytes[k+3]&0x3F);if(cp>0x10FFFF)return fail(BAD);blen=4;}
    else return fail(BAD);
    const chunk=bytes.slice(k,k+blen);const ch=String.fromCodePoint(cp);rawOut+=ch;codepoints++;
    if(rows.length<50)rows.push({rowId:'H'+String(rows.length+1).padStart(5,'0'),source:bytesHex(chunk),count:blen,codepoint:'U+'+cp.toString(16).toUpperCase().padStart(4,'0'),char:ch});
    k+=blen;
  }
  if(rawOut.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  if(codepoints>50&&rows.length===50)rows.push({rowId:'H00051',source:'\u2026',count:'\u2014',codepoint:'\u2026',char:'\u2026'});
  const st={status:'ok',inputChars,byteCount:bytes.length,outputChars:rawOut.length,codepoints,items:rows.length,outputLines:rawOut.split(/\r?\n/).length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(rawOut,{stats:st,rows});
}
function binE(s){
  const LIMITS={input:1000000,lines:25000,output:500000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYBinE=meta;return out};
  const src=String(s==null?'':s);
  const sourceChars=src.length;
  if(sourceChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=src.match(/^(space|plain)\r?\n/);
  const mode=m?m[1]:'space';
  const text=m?src.slice(m[0].length):src;
  if(!text.trim())return fail('请输入要编码的文本');
  const rows=[],frags=[];let utf8Bytes=0,codepoints=0;
  for(const ch of text){
    let code=ch.codePointAt(0),real=ch;
    if(code>=0xD800&&code<=0xDFFF){code=0xFFFD;real='\uFFFD';}
    const b=[];
    if(code<0x80)b.push(code);else if(code<0x800)b.push(0xC0|(code>>6),0x80|(code&63));else if(code<0x10000)b.push(0xE0|(code>>12),0x80|((code>>6)&63),0x80|(code&63));else b.push(0xF0|(code>>18),0x80|((code>>12)&63),0x80|((code>>6)&63),0x80|(code&63));
    const byteHex=b.map(x=>x.toString(16).padStart(2,'0')).join(' ');
    const bits=b.map(x=>x.toString(2).padStart(8,'0'));
    const frag=mode==='plain'?bits.join(''):bits.join(' ');
    frags.push(frag);utf8Bytes+=b.length;codepoints++;
    if(rows.length<50)rows.push({rowId:'B'+String(rows.length+1).padStart(5,'0'),char:real,codepoint:'U+'+code.toString(16).toUpperCase().padStart(4,'0'),bytes:byteHex,count:b.length,fragment:frag});
  }
  const raw=mode==='plain'?frags.join(''):frags.join(' ');
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 500000 个输出字符');
  if(codepoints>50&&rows.length===50)rows.push({rowId:'B00051',char:'\u2026',codepoint:'\u2026',bytes:'\u2014',count:'\u2014',fragment:'\u2014'});
  const st={status:'ok',mode,modeLabel:mode==='plain'?'连写':'带空格',inputChars:text.length,sourceChars,utf8Bytes,outputChars:raw.length,codepoints,items:rows.length,outputLines:1,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function binD(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYBinD=meta;return out};
  const raw=String(s==null?'':s);
  const inputChars=raw.length;
  if(inputChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  if(!raw.trim())return fail('请输入二进制字符串');
  const t=raw.replace(/\s+/g,'');
  if(/[^01]/.test(t))return fail('格式：含非法二进制字符');
  if(t.length%8)return fail('格式：二进制位数不是 8 的倍数');
  const bytes=[];for(let i=0;i<t.length;i+=8)bytes.push(parseInt(t.slice(i,i+8),2));
  let start=0;if(bytes.length>=3&&bytes[0]===0xEF&&bytes[1]===0xBB&&bytes[2]===0xBF)start=3;
  const rows=[];let rawOut='',codepoints=0;
  const bitsOf=(arr)=>arr.map(b=>b.toString(2).padStart(8,'0')).join(' ');
  let i=start;const n=bytes.length;
  while(i<n){
    const b0=bytes[i];let cp,blen;
    if(b0<=0x7F){cp=b0;blen=1;}
    else if(b0>=0xC2&&b0<=0xDF){if(i+1<n&&(bytes[i+1]&0xC0)===0x80){cp=((b0&0x1F)<<6)|(bytes[i+1]&0x3F);blen=2;}else{cp=0xFFFD;blen=1;}}
    else if(b0>=0xE0&&b0<=0xEF){
      if(i+1>=n){cp=0xFFFD;blen=1;}
      else{const b1=bytes[i+1];const valid2=(b1&0xC0)===0x80&&!(b0===0xE0&&b1<0xA0)&&!(b0===0xED&&b1>0x9F);
        if(!valid2){cp=0xFFFD;blen=1;}
        else if(i+2>=n||(bytes[i+2]&0xC0)!==0x80){cp=0xFFFD;blen=2;}
        else{cp=((b0&0x0F)<<12)|((b1&0x3F)<<6)|(bytes[i+2]&0x3F);blen=3;}}
    } else if(b0>=0xF0&&b0<=0xF4){
      if(i+1>=n){cp=0xFFFD;blen=1;}
      else{const b1=bytes[i+1];const valid2=(b1&0xC0)===0x80&&!(b0===0xF0&&b1<0x90)&&!(b0===0xF4&&b1>0x8F);
        if(!valid2){cp=0xFFFD;blen=1;}
        else if(i+2>=n||(bytes[i+2]&0xC0)!==0x80){cp=0xFFFD;blen=2;}
        else if(i+3>=n||(bytes[i+3]&0xC0)!==0x80){cp=0xFFFD;blen=3;}
        else{cp=((b0&0x07)<<18)|((b1&0x3F)<<12)|((bytes[i+2]&0x3F)<<6)|(bytes[i+3]&0x3F);blen=4;}}
    } else {cp=0xFFFD;blen=1;}
    const chunk=bytes.slice(i,i+blen);const ch=String.fromCodePoint(cp);rawOut+=ch;codepoints++;
    if(rows.length<50)rows.push({rowId:'I'+String(rows.length+1).padStart(5,'0'),source:bitsOf(chunk),count:blen,codepoint:'U+'+cp.toString(16).toUpperCase().padStart(4,'0'),char:ch});
    i+=blen;
  }
  if(rawOut.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  if(codepoints>50&&rows.length===50)rows.push({rowId:'I00051',source:'\u2026',count:'\u2014',codepoint:'\u2026',char:'\u2026'});
  const st={status:'ok',inputChars,byteCount:bytes.length,outputChars:rawOut.length,codepoints,items:rows.length,outputLines:rawOut.split(/\r?\n/).length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(rawOut,{stats:st,rows});
}
function rot13(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYRot13=meta;return out};
  const raw=String(s==null?'':s);
  if(raw.length>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=raw.match(/^(r13|r5|r18)\r?\n/);let mode='r13',t=raw;
  if(m){mode=m[1];t=raw.slice(m[0].length);}
  if(!t.trim())return fail('请输入要位移的文本');
  const rows=[];const cps=Array.from(t);let rawOut='',letters=0,digits=0;
  for(let i=0;i<cps.length;i++){
    const ch=cps[i],o=ch.codePointAt(0);let rch=ch,rule='不变';
    if((mode==='r13'||mode==='r18')&&((o>=65&&o<=90)||(o>=97&&o<=122))){const base=o<=90?65:97;rch=String.fromCharCode(base+(o-base+13)%26);rule='字母 ROT13';letters++;}
    else if((mode==='r5'||mode==='r18')&&o>=48&&o<=57){rch=String.fromCharCode(48+(o-48+5)%10);rule='数字 ROT5';digits++;}
    else if((o>=65&&o<=90)||(o>=97&&o<=122))letters++;
    else if(o>=48&&o<=57)digits++;
    rawOut+=rch;
    if(rows.length<50)rows.push({rowId:'I'+String(rows.length+1).padStart(5,'0'),original:ch,codepoint:'U+'+o.toString(16).toUpperCase().padStart(4,'0'),rule,result:rch});
  }
  if(rawOut.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  if(cps.length>50&&rows.length===50)rows.push({rowId:'I00051',original:'\u2026',codepoint:'\u2026',rule:'\u2026',result:'\u2026'});
  const st={status:'ok',inputChars:raw.length,chars:cps.length,letters,digits,outputChars:rawOut.length,outputLines:rawOut.split(/\r?\n/).length,items:rows.length,mode,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(rawOut,{stats:st,rows});
}
function caesar(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYCaesar=meta;return out};
  const raw=String(s==null?'':s);
  if(raw.length>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  if(!raw.trim())return fail('请输入要位移的文本');
  let shift=3,t=raw;const m=raw.match(/^([0-9]{1,2})\r?\n/);
  if(m){const n=parseInt(m[1],10);if(n>=1&&n<=25){shift=n;t=raw.slice(m[0].length);}}
  if(!t.trim())return fail('请输入要位移的文本');
  const rows=[];const cps=Array.from(t);let rawOut='',letters=0;
  for(let i=0;i<cps.length;i++){
    const ch=cps[i],o=ch.codePointAt(0);let rch=ch,rule='不变';
    if(o>=65&&o<=90){rch=String.fromCharCode((o-65+shift)%26+65);rule='字母 +'+shift;letters++;}
    else if(o>=97&&o<=122){rch=String.fromCharCode((o-97+shift)%26+97);rule='字母 +'+shift;letters++;}
    rawOut+=rch;
    if(rows.length<50)rows.push({rowId:'I'+String(rows.length+1).padStart(5,'0'),original:ch,codepoint:'U+'+o.toString(16).toUpperCase().padStart(4,'0'),rule,result:rch});
  }
  if(rawOut.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  if(cps.length>50&&rows.length===50)rows.push({rowId:'I00051',original:'\u2026',codepoint:'\u2026',rule:'\u2026',result:'\u2026'});
  const st={status:'ok',inputChars:raw.length,chars:cps.length,letters,shift,outputChars:rawOut.length,outputLines:rawOut.split(/\r?\n/).length,items:rows.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(rawOut,{stats:st,rows});
}
const MORSE={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.'};
function morseE(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYMorse=meta;return out};
  const raw=String(s==null?'':s);
  if(raw.length>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=raw.match(/^(slash|pipe)\r?\n/);let sep='/',t=raw;
  if(m){sep=m[1]==='pipe'?'|':'/';t=raw.slice(m[0].length);}
  if(!t.trim())return fail('请输入要编码的文本');
  const tokens=[];const up=t.toUpperCase().split('');
  for(let i=0;i<up.length;i++){
    const c=up[i];
    if(c===' ')tokens.push({original:' ',codepoint:'U+0020',type:'空格',symbol:sep});
    else if(Object.prototype.hasOwnProperty.call(MORSE,c))tokens.push({original:c,codepoint:'U+'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'),type:(c>='0'&&c<='9')?'数字':'字母',symbol:MORSE[c]});
  }
  const rawOut=tokens.map(x=>x.symbol).join(' ');
  if(rawOut.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const rows=[];const capped=Math.min(tokens.length,50);
  for(let i=0;i<capped;i++)rows.push({rowId:'I'+String(i+1).padStart(5,'0'),original:tokens[i].original,codepoint:tokens[i].codepoint,type:tokens[i].type,symbol:tokens[i].symbol});
  if(tokens.length>50&&rows.length===50)rows.push({rowId:'I00051',original:'\u2026',codepoint:'\u2026',type:'\u2026',symbol:'\u2026'});
  let encoded=0;for(let i=0;i<tokens.length;i++)if(tokens[i].type!=='空格')encoded++;
  const st={status:'ok',inputChars:raw.length,chars:Array.from(t).length,encoded,tokens:tokens.length,outputChars:rawOut.length,outputLines:1,items:rows.length,sep,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(rawOut,{stats:st,rows});
}
function romanE(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='number';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYRoman=meta;return out};
  const raw=String(s==null?'':s);
  if(raw.length>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const t=raw.trim();
  if(!t||!/^\d+$/.test(t))return fail('请输入 1~3999 的整数');
  const n=Number(t);
  if(n<1||n>3999)return fail('请输入 1~3999 的整数');
  const m=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
  let x=n,r='';const rows=[];
  for(let i=0;i<m.length;i++){
    const v=m[i][0],sym=m[i][1];
    while(x>=v){
      r+=sym;
      if(rows.length<50)rows.push({rowId:'I'+String(rows.length+1).padStart(5,'0'),value:v,symbol:sym,kind:sym.length===2?'减法组合':'加法',cumulative:n-(x-v)});
      x-=v;
    }
  }
  if(r.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const st={status:'ok',inputChars:raw.length,number:n,digits:t.length,tokens:rows.length,outputChars:r.length,outputLines:1,items:rows.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(r,{stats:st,rows});
}
function b64e(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYB64e=meta;return out};
  const src=String(s==null?'':s);
  const sourceChars=src.length;
  if(sourceChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=src.match(/^(std|url)\r?\n/);
  const mode=m?m[1]:'std';
  const text=m?src.slice(m[0].length):src;
  if(!text.trim())return fail('请输入要编码的文本');
  const bytes=new TextEncoder().encode(text);
  if(bytes.length>75000)return fail('输出过大：最多支持 100000 个输出字符');
  const ALPHA='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const rawRows=[];
  let raw='';
  for(let i=0;i<bytes.length;i+=3){
    const b0=bytes[i],b1=i+1<bytes.length?bytes[i+1]:0,b2=i+2<bytes.length?bytes[i+2]:0;
    const n=(b0<<16)|(b1<<8)|b2;
    let frag=ALPHA[(n>>18)&63]+ALPHA[(n>>12)&63]+(i+1<bytes.length?ALPHA[(n>>6)&63]:'=')+(i+2<bytes.length?ALPHA[n&63]:'=');
    if(mode==='url')frag=frag.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    raw+=frag;
    const chunk=[b0];if(i+1<bytes.length)chunk.push(b1);if(i+2<bytes.length)chunk.push(b2);
    rawRows.push({segment:(i+1)+'\u2013'+(i+chunk.length),hex:chunk.map(b=>b.toString(16).toUpperCase().padStart(2,'0')).join(' '),count:chunk.length,fragment:frag});
  }
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const quantums=rawRows.length;
  const ledger=quantums>50?rawRows.slice(0,50).concat([{segment:'\u2026',hex:'\u2014',count:'\u2014',fragment:'\u2014'}]):rawRows;
  const rows=ledger.map((r,i)=>({rowId:'S'+String(i+1).padStart(5,'0'),segment:r.segment,hex:r.hex,count:r.count,fragment:r.fragment}));
  const st={status:'ok',mode,modeLabel:mode==='url'?'URL-safe':'标准',inputChars:text.length,sourceChars,utf8Bytes:bytes.length,outputChars:raw.length,quantums,items:rows.length,outputLines:1,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function b64d(s){
  const fail=(message)=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  const t=String(s).replace(/\s+/g,'');
  if(!t)return fail('请输入 Base64 字符串');
  let b=t.replace(/-/g,'+').replace(/_/g,'/');
  while(b.length%4)b+='=';
  let bytes;
  try{bytes=Uint8Array.from(atob(b),c=>c.charCodeAt(0))}catch(e){return fail('Base64 解码失败：'+e.message)}
  try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch(e){return fail('UTF-8 解码失败：字节不是有效 UTF-8 文本（非法字节或多字节字符被截断）')}
}
// ===== R1620 编码扩充：Base32 / Unicode 转义 / Quoted-Printable / Base58 / Adler-32 / UTF-8 字节表 =====
const B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32e(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYB32e=meta;return out};
  const raw=String(s==null?'':s);
  if(raw.length>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=raw.match(/^(pad|nopad|group8)\r?\n/);let mode='pad',t=raw;
  if(m){mode=m[1];t=raw.slice(m[0].length);}
  if(t.length===0)return fail('请输入要编码的文本');
  const bytes=[...new TextEncoder().encode(t)];
  const rows=[];const frags=[];
  for(let i=0;i<bytes.length;i+=5){
    const chunk=bytes.slice(i,i+5);let bits=0,v=0,frag8='';
    for(const x of chunk){v=(v<<8)|x;bits+=8;while(bits>=5){frag8+=B32[(v>>>(bits-5))&31];bits-=5;}}
    if(bits>0)frag8+=B32[(v<<(5-bits))&31];
    while(frag8.length<8)frag8+='=';
    const frag=(mode==='nopad'&&i+5>=bytes.length)?frag8.replace(/=+$/,''):frag8;
    frags.push(frag);
    if(rows.length<50)rows.push({rowId:'S'+String(rows.length+1).padStart(5,'0'),segment:(i+1)+'\u2013'+(i+chunk.length),hex:chunk.map(b=>b.toString(16).toUpperCase().padStart(2,'0')).join(' '),count:chunk.length,fragment:frag});
  }
  const rawOut=mode==='group8'?frags.join(' '):frags.join('');
  if(rawOut.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const quantums=frags.length;
  if(quantums>50&&rows.length===50)rows.push({rowId:'S00051',segment:'\u2026',hex:'\u2014',count:'\u2014',fragment:'\u2014'});
  const st={status:'ok',mode,inputChars:raw.length,chars:Array.from(t).length,utf8Bytes:bytes.length,outputChars:rawOut.length,quantums,items:rows.length,outputLines:1,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(rawOut,{stats:st,rows});
}
function base32d(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYB32d=meta;return out};
  const raw=String(s==null?'':s);
  if(raw.length>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  if(!raw.trim())return fail('请输入 Base32 字符串');
  const t=raw.replace(/\s+/g,'').replace(/=+$/,'').toUpperCase();
  if(!t)return fail('请输入 Base32 字符串');
  let bits=0,v=0;const out=[];
  for(let k=0;k<t.length;k++){
    const c=t[k],i=B32.indexOf(c);
    if(i<0)return fail('格式：第 '+(k+1)+' 位含非法字符 '+c);
    v=((v<<5)|i)>>>0;bits+=5;
    if(bits>=8){out.push((v>>>(bits-8))&255);bits-=8;}
  }
  if(bits>=5)return fail('格式：Base32 长度非法');
  const decoded=new TextDecoder().decode(new Uint8Array(out));
  if(decoded.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const pad=(8-(t.length%8))%8,tp=t+'='.repeat(pad),rows=[];
  for(let i=0;i<tp.length;i+=8){
    const blk=tp.slice(i,i+8);let bb=0,bbits=0,bv=0;const bytes=[];
    for(let j=0;j<blk.length;j++){
      if(blk[j]==='=')continue;
      const idx=B32.indexOf(blk[j]);bv=((bv<<5)|idx)>>>0;bbits+=5;
      if(bbits>=8){bytes.push((bv>>>(bbits-8))&255);bbits-=8;}
    }
    if(rows.length<50)rows.push({rowId:'B'+String(rows.length+1).padStart(5,'0'),segment:(i+1)+'\u2013'+(i+8),fragment:blk,count:bytes.length,hex:bytes.map(b=>b.toString(16).toUpperCase().padStart(2,'0')).join(' ')});
  }
  const quantums=tp.length/8;
  if(quantums>50&&rows.length===50)rows.push({rowId:'B00051',segment:'\u2026',fragment:'\u2026',count:'\u2014',hex:'\u2014'});
  const st={status:'ok',inputChars:raw.length,base32Chars:t.length,quantums,bytes:out.length,outputChars:decoded.length,outputLines:decoded.split(/\r?\n/).length,items:rows.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(decoded,{stats:st,rows});
}
function uniEscape(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 Unicode 文本：粘贴要转义的文本后点击「转义」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const m=sval.match(/^(js|uplus|html)\r?\n/);let mode='js',t=sval;if(m){mode=m[1];t=sval.slice(m[0].length)}
  if(!t)return fail('请输入要转义的文本：首行格式后请填写内容','value');
  const rawOut=[...t].map(c=>{const cp=c.codePointAt(0);if(mode==='uplus')return 'U+'+cp.toString(16).toUpperCase().padStart(cp>0xffff?5:4,'0');if(mode==='html')return '&#x'+cp.toString(16).toUpperCase()+';';return cp>0xffff?'\\u{'+cp.toString(16).toUpperCase()+'}':'\\u'+cp.toString(16).toUpperCase().padStart(4,'0')}).join(mode==='uplus'?' ':'');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const codePointCount=[...t].length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['码点数',codePointCount],['输入字节',inputBytes],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'UE'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'uniEscape',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,codePointCount:codePointCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYUniEscapeLedger={stats:stats,rows:rowsOut};return outObj;
}
function uniUnescape(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 Unicode 转义串：粘贴转义文本后点击「还原」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const norm=sval.replace(/(U\+[0-9A-Fa-f]{4,6})\s+(?=U\+)/g,'$1');let hit=0;
  const rawOut=norm.replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})|U\+([0-9a-fA-F]{4,6})|&#x([0-9a-fA-F]+);|&#(\d+);/g,function(m,a,b,c,d,e){hit++;const cp=(a!==undefined||b!==undefined||c!==undefined||d!==undefined)?parseInt(a||b||c||d,16):parseInt(e,10);try{return String.fromCodePoint(cp)}catch(err){return m}});
  if(!hit)return fail('格式：未识别到转义序列：请粘贴包含 \\uXXXX、U+XXXX 或 &#xXXXX; 的转义文本','value');
  const outRaw=rawOut;
  if(outRaw.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const codePointCount=[...outRaw].length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=outRaw.length,outputLines=outRaw.split('\n').length;
  const itemsArr=[['码点数',codePointCount],['命中转义',hit],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'UU'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'uniUnescape',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,codePointCount:codePointCount,hitCount:hit,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(outRaw);outObj.__xnYUniUnescapeLedger={stats:stats,rows:rowsOut};return outObj;
}
function qpe(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 QP 文本：粘贴要编码的文本后点击「编码」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const m=sval.match(/^(wrap76|wrap40|nowrap)\r?\n/);let mode='wrap76',t=sval;if(m){mode=m[1];t=sval.slice(m[0].length)}
  if(!t)return fail('请输入要编码的文本：首行模式后请填写内容','value');
  const b=new TextEncoder().encode(t);const limit=mode==='wrap40'?39:(mode==='nowrap'?0:75);let out='',cur='',escapeCount=0,softBreakCount=0;
  for(const x of b){const lit=(x>=33&&x<=60)||(x>=62&&x<=126);const tok=lit?String.fromCharCode(x):'='+x.toString(16).toUpperCase().padStart(2,'0');if(!lit)escapeCount++;if(limit&&cur.length+tok.length>limit){out+=cur+'=\r\n';cur='';softBreakCount++;}cur+=tok}
  const rawOut=out+cur;
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['输入字节',inputBytes],['转义字节',escapeCount],['软换行',softBreakCount]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'QP'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'qpe',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,escapeCount:escapeCount,softBreakCount:softBreakCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYQpeLedger={stats:stats,rows:rowsOut};return outObj;
}
function qpd(s){
  const fail=(message)=>{const e=new String(message);e.__xnError=1;e.__xnField='value';return e};
  const utf8Fail=()=>fail('QP UTF-8 解码失败：字节不是有效 UTF-8 文本（非法字节或多字节字符被截断）');
  const raw=String(s);
  if(!raw.trim())return fail('请输入 QP 字符串');
  const t=raw.replace(/=\r?\n/g,'');const bytes=[];const encoder=new TextEncoder();
  for(let i=0;i<t.length;i++){
    if(t[i]==='='){const hx=t.slice(i+1,i+3);if(!/^[0-9A-Fa-f]{2}$/.test(hx))return fail('格式：第 '+(i+1)+' 位含非法转义');bytes.push(parseInt(hx,16));i+=2}
    else{const cp=t.codePointAt(i);if(cp>=0xD800&&cp<=0xDFFF)return utf8Fail();const ch=String.fromCodePoint(cp);bytes.push(...encoder.encode(ch));i+=ch.length-1}
  }
  try{return new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(bytes))}catch(e){return utf8Fail()}
}
const B58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const B58A={btc:B58,flickr:'123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ',ripple:'rpshnaf39wBUDNEGHJKLM4PQRST7VWXYZ2bcdeCg65jkm8oFqi1tuvAxyz'};
function base58e(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYB58e=meta;return out};
  const raw=String(s==null?'':s);
  if(raw.length>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=raw.match(/^(btc|flickr|ripple)\r?\n/);let mode='btc',t=raw;
  if(m){mode=m[1];t=raw.slice(m[0].length);}
  if(t.length===0)return fail('请输入要编码的文本');
  const alpha=B58A[mode],b=[...new TextEncoder().encode(t)];
  let n=0n;for(const x of b)n=n*256n+BigInt(x);
  let digits='';while(n>0n){digits=alpha[Number(n%58n)]+digits;n=n/58n;}
  let z=0;while(z<b.length&&b[z]===0)z++;
  const rawOut=alpha[0].repeat(z)+digits;
  if(rawOut.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const cps=Array.from(t),rows=[];
  for(let i=0;i<cps.length;i++){
    const ch=cps[i],o=ch.codePointAt(0),ub=[...new TextEncoder().encode(ch)];
    if(rows.length<50)rows.push({rowId:'B'+String(rows.length+1).padStart(5,'0'),char:ch,codepoint:'U+'+o.toString(16).toUpperCase().padStart(4,'0'),hex:ub.map(x=>x.toString(16).toUpperCase().padStart(2,'0')).join(' '),count:ub.length});
  }
  if(cps.length>50&&rows.length===50)rows.push({rowId:'B00051',char:'\u2026',codepoint:'\u2026',hex:'\u2014',count:'\u2014'});
  const st={status:'ok',mode,inputChars:raw.length,chars:cps.length,utf8Bytes:b.length,leadingZeros:z,outputChars:rawOut.length,outputLines:1,items:rows.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(rawOut,{stats:st,rows});
}
function base58d(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYB58d=meta;return out};
  const raw=String(s==null?'':s);
  if(raw.length>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=raw.match(/^(btc|flickr|ripple)\r?\n/);let mode='btc',t=raw;
  if(m){mode=m[1];t=raw.slice(m[0].length);}
  t=t.trim();
  if(!t)return fail('请输入 Base58 字符串');
  const A=B58A[mode];let n=0n;
  for(let k=0;k<t.length;k++){
    const i=A.indexOf(t[k]);
    if(i<0)return fail('格式：第 '+(k+1)+' 位含非法字符 '+t[k]);
    n=n*58n+BigInt(i);
  }
  const bytes=[];while(n>0n){bytes.unshift(Number(n%256n));n=n/256n;}
  let z=0;while(z<t.length&&t[z]===A[0])z++;
  const data=new Uint8Array([...Array(z).fill(0),...bytes]);
  let decoded;try{decoded=new TextDecoder().decode(data)}catch(e){return fail('Base58 解码失败')}
  if(decoded.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const cps=Array.from(decoded),rows=[];
  for(let i=0;i<cps.length;i++){
    const ch=cps[i],o=ch.codePointAt(0),ub=[...new TextEncoder().encode(ch)];
    if(rows.length<50)rows.push({rowId:'B'+String(rows.length+1).padStart(5,'0'),char:ch,codepoint:'U+'+o.toString(16).toUpperCase().padStart(4,'0'),hex:ub.map(x=>x.toString(16).toUpperCase().padStart(2,'0')).join(' '),count:ub.length});
  }
  if(cps.length>50&&rows.length===50)rows.push({rowId:'B00051',char:'\u2026',codepoint:'\u2026',hex:'\u2014',count:'\u2014'});
  const st={status:'ok',mode,inputChars:raw.length,base58Chars:t.length,leadingZeros:z,outputChars:decoded.length,outputLines:decoded.split(/\r?\n/).length,items:rows.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(decoded,{stats:st,rows});
}
function adler32(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYAdler=meta;return out};
  const raw=String(s==null?'':s);
  if(raw.length>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(raw.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=raw.match(/^(hex|dec|detail)\r?\n/);let mode='hex',t=raw;
  if(m){mode=m[1];t=raw.slice(m[0].length);}
  if(t.length===0)return fail('请输入要计算校验的文本');
  const bs=[...new TextEncoder().encode(t)];let a=1,d=0;
  for(const x of bs){a=(a+x)%65521;d=(d+a)%65521;}
  const hx=(((d<<16)|a)>>>0).toString(16).padStart(8,'0'),dec=String((d<<16|a)>>>0);
  let rawOut;if(mode==='dec')rawOut=dec;else if(mode==='detail')rawOut='adler32: '+hx+'\ns1='+a+' s2='+d;else rawOut=hx;
  if(rawOut.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  const cps=Array.from(t),rows=[];
  for(let i=0;i<cps.length;i++){
    const ch=cps[i],o=ch.codePointAt(0),ub=[...new TextEncoder().encode(ch)];
    if(rows.length<50)rows.push({rowId:'B'+String(rows.length+1).padStart(5,'0'),char:ch,codepoint:'U+'+o.toString(16).toUpperCase().padStart(4,'0'),hex:ub.map(x=>x.toString(16).toUpperCase().padStart(2,'0')).join(' '),count:ub.length});
  }
  if(cps.length>50&&rows.length===50)rows.push({rowId:'B00051',char:'\u2026',codepoint:'\u2026',hex:'\u2014',count:'\u2014'});
  const st={status:'ok',mode,inputChars:raw.length,chars:cps.length,utf8Bytes:bs.length,s1:a,s2:d,hex:hx,dec,outputChars:rawOut.length,outputLines:rawOut.split('\n').length,items:rows.length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(rawOut,{stats:st,rows});
}
function utf8dump(s){const str=String(s),m=str.match(/^(table|tsv|json)\r?\n/);let mode='table',t=str;if(m){mode=m[1];t=str.slice(m[0].length)}if(!t)return '请输入要查看的文本';const b=[...new TextEncoder().encode(t)];const rows=[...t].map(c=>{const cp=c.codePointAt(0);const bs=[...new TextEncoder().encode(c)].map(x=>x.toString(16).padStart(2,'0').toUpperCase()).join(' ');return {cp:'U+'+cp.toString(16).toUpperCase().padStart(4,'0'),bs,ch:c}});if(mode==='tsv')return rows.map(r=>r.cp+'\t'+r.bs+'\t'+r.ch).join('\n');if(mode==='json')return JSON.stringify(rows.map(r=>({cp:r.cp,hex:r.bs,char:r.ch})));return '字符 '+rows.length+' 个，字节 '+b.length+' 个\n'+rows.map(r=>r.cp+'  '+r.bs+'  '+(r.ch==='\n'?'\\n':r.ch)).join('\n')}
// ===== 编码基础补充（自动识别 / Base64 体积反算 / Hex 美化）=====
function urlE(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYUrlE=meta;return out};
  const src=String(s==null?'':s);
  const sourceChars=src.length;
  if(sourceChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=src.match(/^(comp|full)\r?\n/);
  const mode=m?m[1]:'comp';
  const text=m?src.slice(m[0].length):src;
  if(!text.trim())return fail('请输入要编码的文本');
  const COMMON='-_.!~*\'()';
  const FULL_ONLY=';/?:@&=+$,#';
  const rows=[];let raw='',codepoints=0,preserved=0,utf8Bytes=0,overflow=false;
  for(const ch of text){
    const code=ch.codePointAt(0);
    if(code>=0xD800&&code<=0xDFFF)return fail('文本包含无效的 Unicode 代理项');
    codepoints++;
    const bytes=[];
    if(code<0x80)bytes.push(code);
    else if(code<0x800){bytes.push(0xC0|(code>>6),0x80|(code&63));}
    else if(code<0x10000){bytes.push(0xE0|(code>>12),0x80|((code>>6)&63),0x80|(code&63));}
    else{bytes.push(0xF0|(code>>18),0x80|((code>>12)&63),0x80|((code>>6)&63),0x80|(code&63));}
    utf8Bytes+=bytes.length;
    let frag='';
    if(code<0x80&&(((code>=48&&code<=57)||(code>=65&&code<=90)||(code>=97&&code<=122))||COMMON.indexOf(ch)>=0||(mode==='full'&&FULL_ONLY.indexOf(ch)>=0))){
      frag=ch;preserved++;
    }else{
      for(const b of bytes)frag+='%'+b.toString(16).toUpperCase().padStart(2,'0');
    }
    raw+=frag;
    if(rows.length<50){
      let hex='';for(const b of bytes)hex+=(hex?' ':'')+b.toString(16).toUpperCase().padStart(2,'0');
      rows.push({rowId:'U'+String(codepoints).padStart(5,'0'),codepoint:'U+'+code.toString(16).toUpperCase().padStart(4,'0'),char:ch,hex,count:bytes.length,fragment:frag});
    }else overflow=true;
  }
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  if(overflow)rows.push({rowId:'U00051',codepoint:'\u2026',char:'\u2026',hex:'\u2014',count:'\u2014',fragment:'\u2014'});
  const st={status:'ok',mode,modeLabel:mode==='full'?'整条 URL':'组件',inputChars:text.length,sourceChars,utf8Bytes,outputChars:raw.length,codepoints,preserved,items:rows.length,outputLines:1,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}
function urlD(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYUrlD=meta;return out};
  const src=String(s==null?'':s);
  const sourceChars=src.length;
  if(sourceChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=src.match(/^(std|form)\r?\n/);
  const mode=m?m[1]:'std';
  const text=m?src.slice(m[0].length):src;
  if(!text.trim())return fail('请输入要解码的文本');
  const BAD='URL 解码失败：URI malformed';
  const rows=[];let out='',utf8Bytes=0,codepoints=0,literals=0,escapes=0,pluses=0;
  const hex2=(b)=>b.toString(16).toUpperCase().padStart(2,'0');
  function pushRow(source,kind,bytes,result){
    if(rows.length<50){
      let hex='';if(bytes){for(const b of bytes)hex+=(hex?' ':'')+hex2(b);}
      rows.push({rowId:'D'+String(rows.length+1).padStart(5,'0'),source,kind,hex:bytes?hex:'\u2014',count:bytes?bytes.length:0,result});
    }
  }
  const HEX=/^[0-9a-fA-F]$/;
  let i=0;const n=text.length;
  while(i<n){
    if(text[i]==='%'){
      const rawBytes=[],sources=[];
      let j=i;
      while(j<n&&text[j]==='%'){
        if(j+2>=n||!HEX.test(text[j+1])||!HEX.test(text[j+2]))return fail(BAD);
        rawBytes.push(parseInt(text.slice(j+1,j+3),16));sources.push(text.slice(j,j+3));j+=3;
      }
      let k=0;
      while(k<rawBytes.length){
        const b0=rawBytes[k];let cp,blen;
        if(b0<=0x7F){cp=b0;blen=1;}
        else if(b0>=0xC2&&b0<=0xDF){if(k+1>=rawBytes.length||(rawBytes[k+1]&0xC0)!==0x80)return fail(BAD);cp=((b0&0x1F)<<6)|(rawBytes[k+1]&0x3F);blen=2;}
        else if(b0>=0xE0&&b0<=0xEF){if(k+2>=rawBytes.length||(rawBytes[k+1]&0xC0)!==0x80||(rawBytes[k+2]&0xC0)!==0x80)return fail(BAD);if(b0===0xE0&&rawBytes[k+1]<0xA0)return fail(BAD);if(b0===0xED&&rawBytes[k+1]>0x9F)return fail(BAD);cp=((b0&0x0F)<<12)|((rawBytes[k+1]&0x3F)<<6)|(rawBytes[k+2]&0x3F);blen=3;}
        else if(b0>=0xF0&&b0<=0xF4){if(k+3>=rawBytes.length||(rawBytes[k+1]&0xC0)!==0x80||(rawBytes[k+2]&0xC0)!==0x80||(rawBytes[k+3]&0xC0)!==0x80)return fail(BAD);if(b0===0xF0&&rawBytes[k+1]<0x90)return fail(BAD);if(b0===0xF4&&rawBytes[k+1]>0x8F)return fail(BAD);cp=((b0&0x07)<<18)|((rawBytes[k+1]&0x3F)<<12)|((rawBytes[k+2]&0x3F)<<6)|(rawBytes[k+3]&0x3F);if(cp>0x10FFFF)return fail(BAD);blen=4;}
        else return fail(BAD);
        const bytes=rawBytes.slice(k,k+blen);const srcTok=sources.slice(k,k+blen).join('');const result=String.fromCodePoint(cp);
        out+=result;utf8Bytes+=blen;codepoints++;escapes++;
        pushRow(srcTok,'转义',bytes,result);
        k+=blen;
      }
      i=j;
    }else{
      const code=text.codePointAt(i),ch=String.fromCodePoint(code);
      if(mode==='form'&&ch==='+'){
        out+=' ';utf8Bytes+=1;codepoints++;pluses++;
        pushRow('+','加号',[0x20],' ');
      }else{
        let bytes=null;
        if(!(code>=0xD800&&code<=0xDFFF)){
          const arr=[];
          if(code<0x80)arr.push(code);
          else if(code<0x800)arr.push(0xC0|(code>>6),0x80|(code&63));
          else if(code<0x10000)arr.push(0xE0|(code>>12),0x80|((code>>6)&63),0x80|(code&63));
          else arr.push(0xF0|(code>>18),0x80|((code>>12)&63),0x80|((code>>6)&63),0x80|(code&63));
          bytes=arr;utf8Bytes+=arr.length;
        }
        out+=ch;codepoints++;literals++;
        pushRow(ch,'字面',bytes,ch);
      }
      i+=ch.length;
    }
  }
  if(out.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  if(codepoints>50&&rows.length===50)rows.push({rowId:'D00051',source:'\u2026',kind:'\u2026',hex:'\u2014',count:'\u2014',result:'\u2014'});
  const st={status:'ok',mode,modeLabel:mode==='form'?'表单':'标准',inputChars:text.length,sourceChars,utf8Bytes,outputChars:out.length,codepoints,literals,escapes,pluses,items:rows.length,outputLines:out.split(/\r?\n/).length,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(out,{stats:st,rows});
}
function hexE(s){
  const LIMITS={input:1000000,lines:25000,output:100000};
  const fail=(msg)=>{const out=new String(msg);out.__xnError=1;out.__xnField='value';return out};
  const ok=(raw,meta)=>{const out=new String(raw);out.__xnYHexE=meta;return out};
  const src=String(s==null?'':s);
  const sourceChars=src.length;
  if(sourceChars>LIMITS.input)return fail('输入过长：最多支持 1000000 个输入字符');
  if(src.split(/\r?\n/).length>LIMITS.lines)return fail('行数过多：最多支持 25000 行');
  const m=src.match(/^(space|plain)\r?\n/);
  const mode=m?m[1]:'space';
  const text=m?src.slice(m[0].length):src;
  if(!text.trim())return fail('请输入要编码的文本');
  const rows=[],frags=[];let utf8Bytes=0,codepoints=0;
  for(const ch of text){
    let code=ch.codePointAt(0),real=ch;
    if(code>=0xD800&&code<=0xDFFF){code=0xFFFD;real='\uFFFD';}
    const b=[];
    if(code<0x80)b.push(code);
    else if(code<0x800)b.push(0xC0|(code>>6),0x80|(code&63));
    else if(code<0x10000)b.push(0xE0|(code>>12),0x80|((code>>6)&63),0x80|(code&63));
    else b.push(0xF0|(code>>18),0x80|((code>>12)&63),0x80|((code>>6)&63),0x80|(code&63));
    const bytesHex=b.map(x=>x.toString(16).padStart(2,'0')).join(' ');
    const frag=mode==='plain'?bytesHex.replace(/ /g,''):bytesHex;
    frags.push(frag);utf8Bytes+=b.length;codepoints++;
    if(rows.length<50)rows.push({rowId:'C'+String(rows.length+1).padStart(5,'0'),char:real,codepoint:'U+'+code.toString(16).toUpperCase().padStart(4,'0'),bytes:bytesHex,count:b.length,fragment:frag});
  }
  const raw=mode==='plain'?frags.join(''):frags.join(' ');
  if(raw.length>LIMITS.output)return fail('输出过大：最多支持 100000 个输出字符');
  if(codepoints>50&&rows.length===50)rows.push({rowId:'C00051',char:'\u2026',codepoint:'\u2026',bytes:'\u2014',count:'\u2014',fragment:'\u2014'});
  const st={status:'ok',mode,modeLabel:mode==='plain'?'连写':'带空格',inputChars:text.length,sourceChars,utf8Bytes,outputChars:raw.length,codepoints,items:rows.length,outputLines:1,limits:{input:LIMITS.input,lines:LIMITS.lines,output:LIMITS.output}};
  return ok(raw,{stats:st,rows});
}

const GEN={ b64e:b64e,b64d:b64d,urle:urlE,urld:urlD,hexe:hexE,hexd:hexD,bine:binE,bind:binD,rot13:rot13,caesar:caesar,morse:morseE,roman:romanE,base32e:base32e,base32d:base32d,uniEscape:uniEscape,uniUnescape:uniUnescape,qpe:qpe,qpd:qpd,base58e:base58e,base58d:base58d,adler32:adler32,utf8dump:utf8dump };

window.TOOLSET_GEN=GEN;
