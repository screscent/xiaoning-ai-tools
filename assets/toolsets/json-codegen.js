
const TOOLS = [
 {key:'ts',name:'TypeScript 接口',desc:'JSON → interface，含嵌套',tpl:'{"id":1,"name":"x","tags":["a"]}',ext:'ts'},
 {key:'go',name:'Go 结构体',desc:'JSON → struct，带 json tag',tpl:'{"id":1,"name":"x"}',ext:'go'},
 {key:'java',name:'Java POJO',desc:'JSON → class',tpl:'{"id":1,"name":"x"}',ext:'java'},
 {key:'python',name:'Python dataclass',desc:'JSON → @dataclass',tpl:'{"id":1,"name":"x"}',ext:'py'},
 {key:'php',name:'PHP 类',desc:'JSON → class',tpl:'{"id":1,"name":"x"}',ext:'php'},
 {key:'rust',name:'Rust 结构体',desc:'JSON → struct + serde',tpl:'{"id":1,"name":"x"}',ext:'rs'},
 {key:'kotlin',name:'Kotlin data class',desc:'JSON → data class',tpl:'{"id":1,"name":"x"}',ext:'kt'},
 {key:'swift',name:'Swift Codable',desc:'JSON → struct: Codable',tpl:'{"id":1,"name":"x"}',ext:'swift'},
 {key:'csharp',name:'C# 类',desc:'JSON → class',tpl:'{"id":1,"name":"x"}',ext:'cs'},
 {key:'sql',name:'SQL DDL',desc:'JSON → CREATE TABLE',tpl:'{"id":1,"name":"x","ok":true}',ext:'sql'},
 {key:'schema',name:'JSON Schema',desc:'JSON → Schema draft-07',tpl:'{"id":1,"name":"x"}',ext:'json'},
 {key:'path',name:'JSON Path 提取',desc:'路径 a.b[0].c',tpl:'{"a":{"b":[{"c":"hit"}]}}',ext:'json'},
 {key:'yaml',name:'YAML 输出',desc:'JSON → YAML（缩进 / 数组）',tpl:'{"id":1,"name":"x","tags":["a"]}',ext:'yaml'},
 {key:'csvout',name:'CSV 输出',desc:'对象数组 → CSV（表头 / 转义）',tpl:'[{"id":1,"name":"x"},{"id":2,"name":"y"}]',ext:'csv'},
 {key:'env',name:'环境变量',desc:'JSON → KEY=VALUE（嵌套下划线）',tpl:'{"db":{"host":"localhost"},"debug":true}',ext:'env'},
 {key:'sqlinsert',name:'SQL INSERT',desc:'JSON → INSERT 语句（批量）',tpl:'[{"id":1,"name":"x"}]',ext:'sql'},
 {key:'tsguard',name:'TS 类型守卫',desc:'JSON → isType 守卫函数',tpl:'{"id":1,"name":"x"}',ext:'ts'},
 {key:'jsonpath',name:'JSONPath 路径',desc:'JSON → 路径清单',tpl:'{"a":{"b":[{"c":"hit"}]}}',ext:'txt'},
 {key:'mdtable',name:'Markdown 表格',desc:'对象数组 → Markdown 表格',tpl:'[{"id":1,"name":"x"}]',ext:'md'},
 {key:'toml',name:'TOML 输出',desc:'JSON → TOML（基础类型 / 表）',tpl:'{"title":"x","db":{"port":5432}}',ext:'toml'},
 {key:'xmlout',name:'XML 输出',desc:'JSON → XML（节点 / 数组）',tpl:'{"id":1,"name":"x","tags":["a"]}',ext:'xml'},
 {key:'querystring',name:'URL 查询串',desc:'JSON → a=1&b.c=2',tpl:'{"a":1,"b":{"c":"x"}}',ext:'txt'}
];
const $=s=>document.querySelector(s);
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function typeOf(v){return Array.isArray(v)?'array':(v===null?'null':typeof v)}
function tsType(v,k){const t=typeOf(v);if(t==='array'){const first=v.length?v[0]:null;return (first&&typeof first==='object')?pascal(k)+'Item[]':goPrim(first)+'[]'}if(t==='object')return pascal(k);return ({string:'string',number:'number',boolean:'boolean',null:'null'})[t]||'unknown'}
function goPrim(v){const t=typeOf(v);return ({string:'string',number:'float64',boolean:'bool',null:'interface{}',array:'[]interface{}',object:'map[string]interface{}'})[t]||'interface{}'}
function pascal(k){return String(k||'Item').replace(/(^|[_\-\s])(\w)/g,(m,a,b)=>b.toUpperCase()).replace(/[^A-Za-z0-9]/g,'')||'Item'}

function genTs(o,k='Root'){let out=`interface ${pascal(k)} {\n`;for(const [key,v] of Object.entries(o)){out+=`  ${key}: ${tsType(v,key)};\n`}out+='}';const nested=[];for(const [key,v] of Object.entries(o)){if(typeOf(v)==='object')nested.push([v,key]);if(Array.isArray(v)&&v[0]&&typeof v[0]==='object')nested.push([v[0],key+'Item'])}return out+nested.map(([v,n])=>'\n\n'+genTs(v,n)).join('')}
function genGo(o,k='Root'){const n=pascal(k);let out=`type ${n} struct {\n`;for(const [key,v] of Object.entries(o)){out+=`\t${pascal(key)} ${goPrim(v)} \`json:"${key}"\`\n`}return out+'}'}
function genJava(o,k='Root'){let out=`public class ${pascal(k)} {\n`;for(const [key,v] of Object.entries(o)){const t={string:'String',number:'Double',boolean:'Boolean'}[typeof v]||'Object';out+=`    public ${t} ${key};\n`}return out+'}'}
function genPy(o,k='Root'){let out=`from dataclasses import dataclass\n\n@dataclass\nclass ${pascal(k)}:\n`;for(const [key,v] of Object.entries(o)){const t={string:'str',number:'float',boolean:'bool'}[typeof v]||'object';out+=`    ${key}: ${t}\n`}return out}
function genPhp(o,k='Root'){let out=`<?php\nclass ${pascal(k)} {\n`;for(const key of Object.keys(o)){out+=`    public $${key};\n`}return out+'}'}
function genRust(o,k='Root'){let out=`use serde::{Deserialize, Serialize};\n\n#[derive(Debug, Serialize, Deserialize)]\nstruct ${pascal(k)} {\n`;for(const [key,v] of Object.entries(o)){const t={string:'String',number:'f64',boolean:'bool'}[typeof v]||'serde_json::Value';out+=`    ${key}: ${t},\n`}return out+'}'}
function genKotlin(o,k='Root'){let out=`data class ${pascal(k)}(\n`;const parts=Object.entries(o).map(([key,v])=>{const t={string:'String',number:'Double',boolean:'Boolean'}[typeof v]||'Any';return `    val ${key}: ${t}? = null`});return out+parts.join(',\n')+'\n)'}
function genSwift(o,k='Root'){let out=`struct ${pascal(k)}: Codable {\n`;for(const [key,v] of Object.entries(o)){const t={string:'String',number:'Double',boolean:'Bool'}[typeof v]||'String';out+=`    let ${key}: ${t}?\n`}return out+'}'}
function genCs(o,k='Root'){let out=`public class ${pascal(k)} {\n`;for(const [key,v] of Object.entries(o)){const t={string:'string',number:'double',boolean:'bool'}[typeof v]||'object';out+=`    public ${t}? ${pascal(key)} { get; set; }\n`}return out+'}'}
function sqlType(v){if(Array.isArray(v))return 'TEXT';if(v===null)return 'TEXT';if(typeof v==='number')return Number.isInteger(v)?'INTEGER':'REAL';if(typeof v==='boolean')return 'BOOLEAN';return 'TEXT'}
function genSql(o,k='Root'){const n=String(k||'Root').toLowerCase();let out=`CREATE TABLE ${n} (\n`;out+=Object.entries(o).map(([key,v])=>`  ${key} ${sqlType(v)}`).join(',\n');return out+'\n);'}
function schemaOf(v){if(Array.isArray(v))return {type:'array',items:v.length?schemaOf(v[0]):{}};if(v===null)return {type:'null'};if(typeof v==='object'){const props={};const req=[];for(const [k2,v2] of Object.entries(v)){props[k2]=schemaOf(v2);req.push(k2)}return {type:'object',properties:props,required:req}}return {type:typeof v==='number'?(Number.isInteger(v)?'integer':'number'):typeof v}}
function genSchema(o){return JSON.stringify({$schema:'http://json-schema.org/draft-07/schema#',...schemaOf(o)},null,2)}
function getPath(o,p){const parts=String(p||'').replace(/\[(\d+)\]/g,'.$1').split('.').filter(Boolean);let cur=o;for(const k of parts){if(cur==null)return undefined;cur=cur[k]}return cur}
// ===== R1617 输出格式补充（YAML / CSV / ENV / INSERT / 守卫 / 路径 / 表格 / TOML / XML / Query）=====
function genYaml(o){
  const q=v=>{
    if(v===null)return 'null';
    if(typeof v==='number'||typeof v==='boolean')return String(v);
    if(typeof v==='string')return /^[A-Za-z0-9_\-./\u4e00-\u9fa5]+$/.test(v)&&!/^(true|false|null|yes|no)$/i.test(v)?v:JSON.stringify(v);
    return JSON.stringify(v);
  };
  const walk=(v,ind)=>{
    const p='  '.repeat(ind);
    if(Array.isArray(v)){if(!v.length)return '[]';return v.map(x=>typeof x==='object'&&x!==null?p+'- '+walk(x,ind+1).trim():p+'- '+q(x)).join('\n')}
    if(v&&typeof v==='object'){const ks=Object.keys(v);if(!ks.length)return '{}';return ks.map(k=>v[k]&&typeof v[k]==='object'?p+k+':\n'+walk(v[k],ind+1):p+k+': '+q(v[k])).join('\n')}
    return p+q(v);
  };
  return walk(o,0);
}
function genCsv(o){
  const rows=Array.isArray(o)?o:[o];
  if(!rows.length)return '(空数组)';
  if(rows.some(r=>!r||typeof r!=='object'||Array.isArray(r)))return '需要对象或对象数组';
  const keys=[];rows.forEach(r=>Object.keys(r).forEach(k=>{if(keys.indexOf(k)<0)keys.push(k)}));
  const esc=v=>{const s=v===null||v===undefined?'':(typeof v==='object'?JSON.stringify(v):String(v));return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  return [keys.map(esc).join(',')].concat(rows.map(r=>keys.map(k=>esc(r[k])).join(','))).join('\n');
}
function genEnv(o){
  const out=[];
  const walk=(v,pre)=>{
    if(v&&typeof v==='object'&&!Array.isArray(v)){Object.keys(v).forEach(k=>{const kk=String(k).toUpperCase();walk(v[k],pre?pre+'_'+kk:kk)});return}
    out.push((pre||'VALUE')+'='+(v===null?'':typeof v==='object'?JSON.stringify(v):String(v)));
  };
  walk(o,'');
  return out.join('\n');
}
function genSqlInsert(o,k){
  const table=String(k||'Root').toLowerCase();
  const rows=Array.isArray(o)?o:[o];
  if(!rows.length)return '-- 空数组';
  if(rows.some(r=>!r||typeof r!=='object'||Array.isArray(r)))return '-- 需要对象或对象数组';
  const keys=[];rows.forEach(r=>Object.keys(r).forEach(x=>{if(keys.indexOf(x)<0)keys.push(x)}));
  const val=v=>{if(v===null||v===undefined)return 'NULL';if(typeof v==='number')return String(v);if(typeof v==='boolean')return v?'TRUE':'FALSE';return "'"+String(typeof v==='object'?JSON.stringify(v):v).replace(/'/g,"''")+"'"};
  return rows.map(r=>'INSERT INTO '+table+' ('+keys.join(', ')+') VALUES ('+keys.map(x=>val(r[x])).join(', ')+');').join('\n');
}
function genTsGuard(o,k){
  const name=pascal(k||'Root');
  const keys=Object.keys(o||{});
  if(!keys.length)return 'export function is'+name+'(value: unknown): value is Record<string, unknown> {\n  return typeof value === "object" && value !== null;\n}';
  return 'export function is'+name+'(value: unknown): value is '+name+' {\n  if (typeof value !== "object" || value === null) return false;\n  const obj = value as Record<string, unknown>;\n  return (\n'+keys.map(x=>"    '"+x+"' in obj").join(' &&\n')+'\n  );\n}\n\n// 配合 interface '+name+' 使用；严格运行时校验建议 Zod';
}
function genJsonPath(o){
  const out=[];
  const walk=(v,p)=>{
    out.push(p);
    if(Array.isArray(v)){if(v.length)walk(v[0],p+'[0]')}
    else if(v&&typeof v==='object'){Object.keys(v).forEach(k=>walk(v[k],p+'.'+k))}
  };
  walk(o,'$');
  return out.slice(0,30).join('\n')+'\n\n共 '+out.length+' 条路径（数组只展开首个元素）';
}
function genMdTable(o){
  const rows=Array.isArray(o)?o:[o];
  if(!rows.length)return '(空数组)';
  if(rows.some(r=>!r||typeof r!=='object'||Array.isArray(r)))return '需要对象或对象数组';
  const keys=[];rows.forEach(r=>Object.keys(r).forEach(k=>{if(keys.indexOf(k)<0)keys.push(k)}));
  const cell=v=>v===null||v===undefined?'':String(typeof v==='object'?JSON.stringify(v):v).replace(/\|/g,'\\|');
  return ['| '+keys.join(' | ')+' |','| '+keys.map(()=>'---').join(' | ')+' |'].concat(rows.map(r=>'| '+keys.map(k=>cell(r[k])).join(' | ')+' |')).join('\n');
}
function genToml(o){
  const val=v=>{
    if(typeof v==='string')return JSON.stringify(v);
    if(typeof v==='number'||typeof v==='boolean')return String(v);
    if(Array.isArray(v))return '['+v.map(val).join(', ')+']';
    if(v===null)return '""';
    return JSON.stringify(v);
  };
  const rows=Array.isArray(o)?{items:o}:o;
  const scalars=[],sections=[];
  Object.keys(rows).forEach(k=>{
    const v=rows[k];
    if(v&&typeof v==='object'&&!Array.isArray(v))sections.push('['+k+']\n'+Object.keys(v).map(kk=>kk+' = '+val(v[kk])).join('\n'));
    else scalars.push(k+' = '+val(v));
  });
  return [scalars.join('\n'),...sections].filter(Boolean).join('\n\n');
}
function genXml(o,k){
  const root=pascal(k||'Root');
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const tag=n=>{const t=String(n).replace(/[^A-Za-z0-9_\-]/g,'_');return /^[A-Za-z_]/.test(t)?t:'item_'+t};
  const node=(v,n,ind)=>{
    const p='  '.repeat(ind);
    if(Array.isArray(v))return p+'<'+tag(n)+'>\n'+v.map(x=>node(x,'item',ind+1)).join('\n')+'\n'+p+'</'+tag(n)+'>';
    if(v&&typeof v==='object')return p+'<'+tag(n)+'>\n'+Object.keys(v).map(k=>node(v[k],k,ind+1)).join('\n')+'\n'+p+'</'+tag(n)+'>';
    return p+'<'+tag(n)+'>'+esc(v===null?'':v)+'</'+tag(n)+'>';
  };
  return '<?xml version="1.0" encoding="UTF-8"?>\n'+node(o,root,0);
}
function genQueryString(o){
  const parts=[];
  const walk=(v,pre)=>{
    if(v&&typeof v==='object'&&!Array.isArray(v)){Object.keys(v).forEach(k=>walk(v[k],pre?pre+'.'+k:k));return}
    const s=v===null?'':(typeof v==='object'?JSON.stringify(v):String(v));
    parts.push(encodeURIComponent(pre||'value')+'='+encodeURIComponent(s));
  };
  walk(o,'');
  return parts.join('&');
}

function jsonCodegenCsharp(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genCs(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const lines=rawOut.split('\n');
  const classCount=lines.filter(function(x){return x.indexOf('public class ')===0}).length;
  const propCount=lines.filter(function(x){return x.indexOf('{ get; set; }')>=0}).length;
  const itemsArr=[['类总数',classCount],['属性总数',propCount],['输出行数',outputLines]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'JCS'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'csharp',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,classCount:classCount,propCount:propCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJcsLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenCsvout(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  const rawOut=genCsv(obj);
  if(rawOut==='需要对象或对象数组')return fail('需要对象或对象数组','value');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const rows=Array.isArray(obj)?obj:[obj];
  let dataRowCount=0,columnCount=0;
  if(rows.length){const keys=[];rows.forEach(function(r){Object.keys(r).forEach(function(k){if(keys.indexOf(k)<0)keys.push(k)})});dataRowCount=rows.length;columnCount=keys.length;}
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['数据行',dataRowCount],['列数',columnCount],['输出行',outputLines]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'JCO'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'csvout',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,columnCount:columnCount,dataRowCount:dataRowCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJcoLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenEnv(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  let maxDepth=0;
  (function walk(v,depth){if(v&&typeof v==='object'&&!Array.isArray(v)){Object.keys(v).forEach(function(k){walk(v[k],depth+1)});return}if(depth>maxDepth)maxDepth=depth})(obj,0);
  const rawOut=genEnv(obj);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const keyCount=rawOut===''?0:rawOut.split('\n').length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['键数',keyCount],['嵌套层数',maxDepth],['输出行数',outputLines]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'JCE'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'env',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,keyCount:keyCount,maxDepth:maxDepth,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJceLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenGo(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genGo(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const entries=Array.isArray(obj)?obj.map(function(v,i){return [String(i),v]}):Object.keys(obj).map(function(k){return [k,obj[k]]});
  const fieldCount=entries.length;
  const typeSet={}; entries.forEach(function(e){typeSet[goPrim(e[1])]=1});
  const typeCount=Object.keys(typeSet).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['类型种类',typeCount],['输出行数',outputLines]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'JGE'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'go',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,typeCount:typeCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJgeLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenJava(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genJava(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const entries=Array.isArray(obj)?obj.map(function(v,i){return [String(i),v]}):Object.keys(obj).map(function(k){return [k,obj[k]]});
  const fieldCount=entries.length;
  const typeSet={}; entries.forEach(function(e){typeSet[({string:'String',number:'Double',boolean:'Boolean'})[typeof e[1]]||'Object']=1});
  const typeCount=Object.keys(typeSet).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['类型种类',typeCount],['输出行数',outputLines]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'JVA'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'java',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,typeCount:typeCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJvaLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenJsonpath(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genJsonPath(obj);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const allPaths=[];
  const walk=function(v,p){allPaths.push(p);if(Array.isArray(v)){if(v.length)walk(v[0],p+'[0]')}else if(v&&typeof v==='object'){Object.keys(v).forEach(function(k){walk(v[k],p+'.'+k)})}};
  walk(obj,'$');
  const pathCount=allPaths.length,shownCount=Math.min(pathCount,30);
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['路径总数',pathCount],['展示路径数',shownCount],['输出行数',outputLines]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'JPA'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'jsonpath',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,pathCount:pathCount,shownCount:shownCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJpLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenKotlin(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genKotlin(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const entries=Array.isArray(obj)?obj.map(function(v,i){return [String(i),v]}):Object.keys(obj).map(function(k){return [k,obj[k]]});
  const fieldCount=entries.length;
  const typeSet={}; entries.forEach(function(e){typeSet[({string:'String',number:'Double',boolean:'Boolean'})[typeof e[1]]||'Any']=1});
  const typeCount=Object.keys(typeSet).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['类型种类',typeCount],['输出行数',outputLines]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'KTA'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'kotlin',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,typeCount:typeCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYKtLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenMdtable(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genMdTable(obj);
  if(rawOut==='需要对象或对象数组')return fail('数组元素须为 JSON 对象','value');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const rows=Array.isArray(obj)?obj:[obj];
  const keys=[]; rows.forEach(function(r){Object.keys(r).forEach(function(k){if(keys.indexOf(k)<0)keys.push(k)})});
  const rowCount=rows.length, colCount=keys.length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['行数',rowCount],['列数',colCount],['输出行数',outputLines]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'MTB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'mdtable',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,rowCount:rowCount,colCount:colCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYMdLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenPath(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入路径与 JSON：首行路径，第二行起为 JSON','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  const nl=sval.indexOf('\n');
  const pathRaw=nl<0?sval:sval.slice(0,nl), jsonRaw=nl<0?'':sval.slice(nl+1);
  const path=pathRaw.trim();
  if(!path||!jsonRaw.trim())return fail('请输入路径与 JSON：首行路径，第二行起为 JSON','value');
  let obj;
  try{obj=JSON.parse(jsonRaw)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const v=getPath(obj,path);
  const rawOut=v===undefined?'(路径不存在)':JSON.stringify(v,null,2);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const pathSegments=String(path).replace(/\[(\d+)\]/g,'.$1').split('.').filter(Boolean).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['路径段数',pathSegments],['输出行数',outputLines],['提取字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'PTB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'path',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,pathSegments:pathSegments,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPthLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenPhp(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genPhp(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const fieldCount=Array.isArray(obj)?obj.length:Object.keys(obj).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'PHB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'php',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYJphLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenPython(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genPy(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const fieldCount=Array.isArray(obj)?obj.length:Object.keys(obj).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'PYB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'python',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYPycLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenQuerystring(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genQueryString(obj);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const segs=rawOut?rawOut.split('&'):[];
  const paramCount=segs.length;
  let keyChars=0; segs.forEach(function(p){const eq=p.indexOf('=');keyChars+=(eq<0?p.length:eq)});
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['参数个数',paramCount],['键字符',keyChars],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'QSB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'querystring',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,paramCount:paramCount,keyChars:keyChars,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYQsLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenRust(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genRust(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const fieldCount=Array.isArray(obj)?obj.length:Object.keys(obj).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'RSB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'rust',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYRscLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenSchema(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genSchema(obj);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  function countNodes(node){if(!node||typeof node!=='object')return 0;let n=(typeof node.type==='string')?1:0;if(node.properties&&typeof node.properties==='object'){Object.keys(node.properties).forEach(function(k){n+=countNodes(node.properties[k])})}if(node.items){n+=countNodes(node.items)}return n}
  const nodeCount=countNodes(JSON.parse(rawOut));
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['节点数',nodeCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'SCB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'schema',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,nodeCount:nodeCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYSchmLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenSql(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genSql(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const fieldCount=Array.isArray(obj)?obj.length:Object.keys(obj).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'DDB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'sql',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYSqlDdlLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenSqlinsert(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genSqlInsert(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const recordCount=Array.isArray(obj)?obj.length:1;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['记录数',recordCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'ISB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'sqlinsert',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,recordCount:recordCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYIsLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenSwift(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genSwift(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const fieldCount=Array.isArray(obj)?obj.length:Object.keys(obj).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'SWB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'swift',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYSwcLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenToml(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genToml(obj);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const fieldCount=Array.isArray(obj)?1:Object.keys(obj).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'TMB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'toml',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTomlLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenTs(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genTs(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const fieldCount=Array.isArray(obj)?obj.length:Object.keys(obj).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'TIB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'ts',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTsIfaceLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenTsguard(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genTsGuard(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const fieldCount=Array.isArray(obj)?obj.length:Object.keys(obj).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'TGB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'tsguard',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYTsGuardLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenXmlout(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genXml(obj,'Root');
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const fieldCount=Array.isArray(obj)?obj.length:Object.keys(obj).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'XOB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'xmlout',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYXmlOutLedger={stats:stats,rows:rowsOut};return outObj;
}

function jsonCodegenYaml(s){
  const LIMITS={input:1000,output:10000};
  const fail=(msg,field)=>{const out=new String(msg);out.__xnError=1;out.__xnField=field||'value';return out};
  const sval=String(s==null?'':s);
  if(sval.length===0||!sval.trim())return fail('请输入 JSON：粘贴后点击「生成」','value');
  if(sval.length>LIMITS.input)return fail('输入过长：最多支持 1000 个输入字符','value');
  let obj;
  try{obj=JSON.parse(sval)}catch(e){return fail('JSON 解析失败：请输入合法 JSON','value')}
  if(obj===null||typeof obj!=='object')return fail('请输入 JSON 对象或对象数组','value');
  const rawOut=genYaml(obj);
  if(rawOut.length>LIMITS.output)return fail('输出过长：最多支持 10000 个输出字符','value');
  const fieldCount=Array.isArray(obj)?obj.length:Object.keys(obj).length;
  const inputChars=sval.length,inputBytes=new TextEncoder().encode(sval).length,outputChars=rawOut.length,outputLines=rawOut.split('\n').length;
  const itemsArr=[['字段总数',fieldCount],['输出行数',outputLines],['输出字符',outputChars]];
  const maxVol=Math.max.apply(null,itemsArr.map(function(x){return x[1]}));
  const rowsOut=itemsArr.map(function(it,k){return {rowId:'YOB'+String(k+1).padStart(5,'0'),name:it[0],vol:String(it[1]),pct:maxVol>0?Math.round(it[1]/maxVol*100):0};});
  const stats={status:'ok',mode:'yaml',inputChars:inputChars,inputBytes:inputBytes,outputChars:outputChars,outputLines:outputLines,fieldCount:fieldCount,items:rowsOut.length,limits:{input:LIMITS.input,output:LIMITS.output}};
  const outObj=new String(rawOut);outObj.__xnYYamlOutLedger={stats:stats,rows:rowsOut};return outObj;
}

const GEN={ts:jsonCodegenTs,go:jsonCodegenGo,java:jsonCodegenJava,python:jsonCodegenPython,php:jsonCodegenPhp,rust:jsonCodegenRust,kotlin:jsonCodegenKotlin,swift:jsonCodegenSwift,csharp:jsonCodegenCsharp,sql:jsonCodegenSql,schema:jsonCodegenSchema,yaml:jsonCodegenYaml,csvout:jsonCodegenCsvout,env:jsonCodegenEnv,sqlinsert:jsonCodegenSqlinsert,tsguard:jsonCodegenTsguard,jsonpath:jsonCodegenJsonpath,mdtable:jsonCodegenMdtable,toml:jsonCodegenToml,xmlout:jsonCodegenXmlout,querystring:jsonCodegenQuerystring,
 path:jsonCodegenPath}

window.TOOLSET_GEN=GEN;
