(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AppCore=factory()})(typeof self==='undefined'?globalThis:self,function(){
'use strict';
function calculate(input){
 const value=k=>{const v=input[k];if((typeof v!=='number'&&typeof v!=='string')||String(v).trim()==='')throw Error('请填完整三项数字');const n=Number(v);if(!Number.isFinite(n)||n<0.1||n>300)throw Error('直径与两项密度须在 0.1–300 之间');return n};
 const d=value('diameterCm'),g=value('gaugePer10'),h=value('rowsPer10');
 const rawRounds=d*h/20,nearest=Math.round(rawRounds),rounds=Math.abs(rawRounds-nearest)<=16*Number.EPSILON*Math.max(1,Math.abs(rawRounds))?Math.max(1,nearest):Math.ceil(rawRounds);if(rounds>300)throw Error('按此密度需超过 300 圈，请缩小直径或径向密度');
 const schedule=[];let previous=0;
 for(let n=1;n<=rounds;n++){
  const radius=n*10/h,idealStitches=2*Math.PI*radius*g/10,stitches=Math.max(1,Math.round(idealStitches)),add=n===1?null:stitches-previous;
  if(n>1&&add>previous)throw Error('第 '+n+' 圈需加 '+add+' 针，超过上一圈 '+previous+' 针；当前就近取整方案在每底针最多加一次的限制下无法排出。请复测密度。');
  schedule.push({round:n,radius,idealStitches,stitches,add});previous=stitches;
 }
 return {diameterCm:d,gaugePer10:g,rowsPer10:h,rounds,schedule,firstStitches:schedule[0].stitches,finalStitches:previous,edgeDiameter:2*rounds*10/h,overshoot:Math.max(0,2*rounds*10/h-d)};
}
function csv(r){return '\uFEFF圈数,模型半径cm,理论针数,取整针数,相对上一圈加针\r\n'+r.schedule.map(x=>[x.round,x.radius,x.idealStitches,x.stitches,x.add===null?'起环':x.add].join(',')).join('\r\n')}
function markdown(r){return '# 圆桌上那圈针\n\n目标直径 '+r.diameterCm+' cm；横向 '+r.gaugePer10+' 针/10cm；径向 '+r.rowsPer10+' 圈/10cm。\n\n共 '+r.rounds+' 圈；首圈 '+r.firstStitches+' 针；末圈 '+r.finalStitches+' 针；模型外径 '+r.edgeDiameter.toFixed(2)+' cm。\n\n|圈|模型半径cm|理论针数|取整针数|相对上一圈加针|\n|---:|---:|---:|---:|---:|\n'+r.schedule.map(x=>'|'+[x.round,x.radius.toFixed(3),x.idealStitches.toFixed(3),x.stitches,x.add===null?'起环':x.add].join('|')+'|').join('\n')+'\n\n模型：R=ceil(D×h/20)，r_n=10n/h，S_n=max(1,round(2πng/h))。圈密度按径向测量；第一圈直接起环，后续每根底针最多加一次。只做理想几何核对，不保证实际尺寸、平整度或花样适用。\n'}
return {calculate,csv,markdown};
});
