import test from 'node:test';
import assert from 'node:assert/strict';
import {parseJSON,validateOutline,validateDeck,parseChartRows,demoDeck,safeFilename} from '../bundle/core.js';
import {buildPptx} from '../bundle/export.js';
import PptxGenJS from 'pptxgenjs';
import JSZip from 'jszip';
test('accepts JSON fences and rejects truncated AI text',()=>{assert.deepEqual(parseJSON('```json\n{"a":1}\n```'),{a:1});assert.throws(()=>parseJSON('{"slides":['),/格式不完整/);});
test('requires exact approved slide count and titles',()=>{assert.throws(()=>validateOutline({slides:[{title:'a',goal:'b'}]},5));assert.throws(()=>validateDeck({slides:[{}]}));assert.equal(validateDeck(demoDeck(),3).slides.length,3);});
test('chart input rejects missing, non-numeric and negative numbers',()=>{for(const text of ['A,','A,hello','A,-1','A,Infinity','A,1,2'])assert.throws(()=>parseChartRows(text,'bar'));assert.throws(()=>parseChartRows('A,0\nB,0','pie'));assert.deepEqual(parseChartRows('一月,12\n二月，18','line').values,[12,18]);});
test('PPTX has editable text and native chart XML for all chart types and themes',async()=>{
 for(const theme of ['paper','ocean','night'])for(const type of ['bar','line','pie']){
  const deck=demoDeck();deck.slides[2].chart.type=type;const {blob}=await buildPptx(deck,theme,PptxGenJS);assert.ok(blob.size>10000);const zip=await JSZip.loadAsync(await blob.arrayBuffer());assert.ok(zip.file('ppt/presentation.xml'));const chart=await zip.file(/ppt\/charts\/chart\d+\.xml$/)[0].async('string');assert.match(chart,new RegExp('c:'+type+'Chart'));assert.equal(zip.file(/ppt\/embeddings\/Microsoft_Excel_Worksheet\d+\.xlsx$/).length,1);const slide=await zip.file('ppt/slides/slide2.xml').async('string');assert.match(slide,/先确定故事/);assert.match(slide,/<a:t>/);
 }
});
test('filenames cannot contain filesystem separators',()=>assert.equal(safeFilename('a/b:c'), 'a_b_c'));
