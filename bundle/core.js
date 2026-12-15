export const THEMES = {
  paper:{name:'纸白 · 商务',bg:'FFFFFF',ink:'20273B',accent:'6554C0',soft:'F1EFF9'},
  ocean:{name:'海蓝 · 清晰',bg:'F4F8FC',ink:'16324F',accent:'167D9A',soft:'E0EEF3'},
  night:{name:'深色 · 演讲',bg:'192335',ink:'F4F6FB',accent:'AFA1FF',soft:'28364B'}
};
const str=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
export function parseJSON(text){
 if(typeof text!=='string')throw Error('AI 没有返回文本，请重试。');
 const clean=text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
 try{return JSON.parse(clean);}catch{throw Error('AI 返回的格式不完整，原有内容已保留。请手动重试。');}
}
export function validateOutline(v,count){
 if(!v||!Array.isArray(v.slides)||v.slides.length!==count)throw Error(`大纲必须包含 ${count} 页。请重试。`);
 return {title:str(v.title,80)||'未命名演示',slides:v.slides.map(s=>{if(!str(s.title,80)||!str(s.goal,250))throw Error('大纲缺少标题或内容说明。');return {title:str(s.title,80),goal:str(s.goal,250)};})};
}
export function validateSlide(v){
 if(!v||typeof v!=='object'||!str(v.title,80))throw Error('幻灯片缺少标题。');
 const points=Array.isArray(v.points)?v.points.map(p=>str(p,180)).filter(Boolean).slice(0,5):[];
 const chart=v.chart?validateChart(v.chart):null;
 return {title:str(v.title,80),subtitle:str(v.subtitle,180),points,chart,layout:['cover','bullets','split','chart'].includes(v.layout)?v.layout:'bullets'};
}
export function validateChart(v){
 if(!v||!Array.isArray(v.labels)||!Array.isArray(v.values)||v.labels.length!==v.values.length||v.labels.length<1||v.labels.length>8)throw Error('图表需要 1–8 行，标签和数值必须对应。');
 const values=v.values.map(Number);
 if(values.some(x=>!Number.isFinite(x)||x<0))throw Error('图表数值必须是大于或等于 0 的有限数字。');
 const labels=v.labels.map(x=>str(x,30));
 if(labels.some(x=>!x))throw Error('图表标签不能为空。');
 if(v.type==='pie'&&values.every(x=>x===0))throw Error('饼图至少需要一个大于 0 的数值。');
 return {type:['bar','line','pie'].includes(v.type)?v.type:'bar',title:str(v.title,60),unit:str(v.unit,15),labels,values};
}
export function validateDeck(v,count){
 if(!v||!Array.isArray(v.slides)||v.slides.length!==(count??v.slides.length)||v.slides.length<1||v.slides.length>12)throw Error('幻灯片页数不正确。');
 return {title:str(v.title,80)||'未命名演示',slides:v.slides.map(validateSlide)};
}
export function chartCSV(chart){return chart.labels.map((s,i)=>`${s},${chart.values[i]}`).join('\n');}
export function parseChartRows(text,type,title='',unit=''){
 const rows=text.trim().split('\n').filter(x=>x.trim()).map(x=>x.split(/[,，\t]/));
 if(rows.some(x=>x.length!==2||!x[1].trim()))throw Error('每行请填写“标签,数值”，例如：一月,12');
 return validateChart({type,title,unit,labels:rows.map(x=>x[0]),values:rows.map(x=>x[1].trim())});
}
export function safeFilename(title){return (title||'presentation').replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').slice(0,70)||'presentation';}
export function demoDeck(){return {title:'把想法变成清晰的演示',slides:[
 {layout:'cover',title:'让每一次表达，\n都有清晰的起点。',subtitle:'Slidecraft · AI 演示工作台',points:['从一个想法，到一份可以继续编辑的 PPT'],chart:null},
 {layout:'split',title:'先确定故事，再打磨页面',subtitle:'把时间花在内容上，而不是反复排版。',points:['01  输入主题、受众和你的原始材料','02  先检查大纲，确认叙事顺序','03  生成内容后逐页修改，导出可编辑文件'],chart:null},
 {layout:'chart',title:'用数据，让重点更直观',subtitle:'示例数据，仅用于演示编辑与导出。',points:['点击右侧数据面板即可修改标签、数值和图表类型。'],chart:{type:'bar',title:'示例：各阶段完成数量',unit:'项',labels:['需求','设计','开发','验证'],values:[12,9,7,5]}}
]};}
