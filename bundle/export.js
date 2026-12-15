import {THEMES,safeFilename} from './core.js';
export async function buildPptx(deck,themeKey,Pptx=globalThis.PptxGenJS){
 if(!Pptx)throw Error('PPTX 导出组件未加载，请刷新页面。');
 const p=new Pptx();p.layout='LAYOUT_WIDE';p.author='Slidecraft';p.subject='AI-assisted presentation';p.title=deck.title;p.company='';p.lang='zh-CN';
 p.theme={headFontFace:'Microsoft YaHei',bodyFontFace:'Microsoft YaHei',lang:'zh-CN'};
 const t=THEMES[themeKey]||THEMES.paper;
 deck.slides.forEach((s,i)=>{
  const slide=p.addSlide();slide.background={color:t.bg};
  slide.addShape(p.ShapeType.rect,{x:0,y:0,w:13.333,h:.09,line:{color:t.accent},fill:{color:t.accent}});
  const text=(value,opts)=>slide.addText(value,{fontFace:'Microsoft YaHei',color:t.ink,margin:0,breakLine:false,fit:'shrink',...opts});
  text('SLIDECRAFT  /  '+deck.title,{x:.65,y:.36,w:11.8,h:.25,fontSize:10,color:t.accent,charSpacing:1.5});
  if(s.layout==='cover'){
   text(s.title,{x:.8,y:1.55,w:11.8,h:2.5,fontSize:42,bold:true,valign:'mid'});
   text(s.subtitle,{x:.85,y:4.45,w:11.6,h:.7,fontSize:20});
   text(s.points.join('\n'),{x:.85,y:5.5,w:11.6,h:.7,fontSize:15,color:t.accent});
  }else{
   text(s.title,{x:.65,y:.95,w:12,h:.95,fontSize:30,bold:true});
   text(s.subtitle,{x:.65,y:1.95,w:12,h:.65,fontSize:15});
   if(s.chart){
    slide.addChart(p.ChartType[s.chart.type==='bar'?'bar':s.chart.type], [{name:s.chart.unit||s.chart.title||'数据',labels:s.chart.labels,values:s.chart.values}],{x:.7,y:2.85,w:8.2,h:3.55,catAxisLabelFontSize:12,valAxisLabelFontSize:11,showLegend:false,showTitle:!!s.chart.title,title:s.chart.title,titleFontSize:15,showValue:true,showCatName:s.chart.type==='pie',showPercent:s.chart.type==='pie',showBorder:false,chartColors:[t.accent,'279E9B','EBB657','DA837D','A3B4CE'],showCatName:true,showShadow:false,catAxisLabelColor:t.ink,valAxisLabelColor:t.ink,legendColor:t.ink,dataLabelColor:t.ink,titleColor:t.ink,showMarker:s.chart.type==='line',barDir:'col',valAxisMinVal:0,showLine:false});
    text(s.points.join('\n\n'),{x:9.35,y:3.0,w:3.25,h:3.4,fontSize:17,valign:'top'});
   }else if(s.layout==='split'){
    s.points.forEach((point,j)=>{const cols=2;const x=.7+(j%cols)*6.15,y=2.85+Math.floor(j/cols)*1.03;slide.addShape(p.ShapeType.roundRect,{x,y,w:5.8,h:.9,rectRadius:.1,line:{color:t.soft},fill:{color:t.soft},radius:.1});text(point,{x:x+.2,y:y+.12,w:5.4,h:.65,fontSize:17});});
   }else{s.points.forEach((point,j)=>{text(String(j+1).padStart(2,'0'),{x:.7,y:2.85+j*.69,w:.55,h:.4,fontSize:17,bold:true,color:t.accent});text(point,{x:1.45,y:2.83+j*.69,w:11.0,h:.6,fontSize:20});});}
  }
  text('AI 生成内容，请核对事实与数据',{x:.65,y:7.0,w:10.5,h:.22,fontSize:9,color:t.accent});
  text(`${String(i+1).padStart(2,'0')} / ${String(deck.slides.length).padStart(2,'0')}`,{x:11.65,y:7.0,w:1.0,h:.22,fontSize:10,align:'right'});
 });
 return {blob:await p.write({outputType:'blob'}),filename:safeFilename(deck.title)+'.pptx'};
}
