'use strict';
const $=id=>document.getElementById(id),KEY='circle-rounds-v1';let result=null;
const fields=['diameter','gauge','density'],keys=['diameterCm','gaugePer10','rowsPer10'];
function input(){return Object.fromEntries(fields.map((id,i)=>[keys[i],$(id).value]))}
function apply(v){fields.forEach((id,i)=>$(id).value=v[keys[i]]);render()}
function render(){
 $('notice').textContent='';
 try{
 result=AppCore.calculate(input());$('error').textContent='';
 $('headline').textContent='从起环到第 '+result.rounds+' 圈';
 $('counts').textContent='首圈 '+result.firstStitches+' 针 → 末圈 '+result.finalStitches+' 针';
 $('extent').textContent='模型外径 '+result.edgeDiameter.toFixed(2)+' cm，比目标多 '+result.overshoot.toFixed(2)+' cm';
 const every=Math.max(1,Math.ceil(result.rounds/24)),selected=result.schedule.filter(x=>x.round%every===0||x.round===result.rounds);
 $('drawing').innerHTML=selected.map(x=>'<circle cx="180" cy="180" r="'+(x.round/result.rounds*150)+'" fill="none" stroke="'+(x.round===result.rounds?'#ab502f':'#80917f')+'" stroke-width="'+(x.round===result.rounds?3:1)+'"/>').join('')+'<circle cx="180" cy="180" r="3" fill="#303d35"/>';
 $('circleNote').textContent='同心圈按半径比例绘制'+(every>1?'，每 '+every+' 圈抽一圈显示':'')+'；第一圈直接起环，后续每底针最多加一次。';
 $('rows').innerHTML=result.schedule.map(x=>'<tr><td>'+x.round+'</td><td>'+x.radius.toFixed(2)+'</td><td>'+x.idealStitches.toFixed(2)+'</td><td>'+x.stitches+'</td><td>'+(x.add===null?'起环':'+'+x.add)+'</td></tr>').join('');
 }catch(e){result=null;$('error').textContent=e.message;$('headline').textContent='请先修正输入';for(const id of ['counts','extent','circleNote','rows','drawing'])$(id).textContent=''}
 for(const id of ['save','csv','md','json','png'])$(id).disabled=!result;
}
function download(name,data,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
fields.forEach(id=>$(id).addEventListener('input',render));
$('example').onclick=()=>apply({diameterCm:30,gaugePer10:20,rowsPer10:10});
$('save').onclick=()=>{if(!result)return;try{localStorage.setItem(KEY,JSON.stringify(input()));$('notice').textContent='已保存；刷新或重新打开后自动恢复。'}catch(e){$('notice').textContent='浏览器未允许保存；可下载 JSON 留存。'}};
function restore(auto=false){try{const text=localStorage.getItem(KEY);if(!text){if(!auto)$('notice').textContent='还没有保存的参数。';return}const v=JSON.parse(text);AppCore.calculate(v);apply(v);$('notice').textContent='已恢复保存的参数。'}catch(e){$('notice').textContent='保存的数据无法读取，请重新输入。'}}
$('restore').onclick=()=>restore();
$('csv').onclick=()=>result&&download('圆桌上那圈针.csv',AppCore.csv(result),'text/csv;charset=utf-8');
$('md').onclick=()=>result&&download('圆桌上那圈针.md',AppCore.markdown(result),'text/markdown;charset=utf-8');
$('json').onclick=()=>result&&download('圆桌上那圈针.json',JSON.stringify({version:1,input:input(),result},null,2),'application/json');
$('png').onclick=()=>{if(!result)return;const c=document.createElement('canvas');c.width=1080;c.height=1350;const ctx=c.getContext('2d');ctx.fillStyle='#eeeade';ctx.fillRect(0,0,1080,1350);ctx.fillStyle='#303d35';ctx.font='bold 64px sans-serif';ctx.fillText('圆桌上那圈针',76,130);ctx.font='30px sans-serif';const lines=['理想圆片 · 逐圈几何摘要','目标直径 '+result.diameterCm+' cm','横向 '+result.gaugePer10+' 针 / 10 cm','径向 '+result.rowsPer10+' 圈 / 10 cm','共 '+result.rounds+' 圈 · 首圈 '+result.firstStitches+' 针','末圈 '+result.finalStitches+' 针','模型外径 '+result.edgeDiameter.toFixed(2)+' cm'];lines.forEach((t,i)=>ctx.fillText(t,76,210+i*64));ctx.strokeStyle='#ab502f';for(let n=1;n<=Math.min(result.rounds,12);n++){ctx.beginPath();ctx.arc(540,930,n/Math.min(result.rounds,12)*220,0,Math.PI*2);ctx.stroke()}ctx.font='26px sans-serif';ctx.fillText('仅几何核对，不保证成品尺寸或平整度。',76,1240);ctx.fillText('第一圈直接起环；完整圈表见 CSV / MD。',76,1290);c.toBlob(blob=>blob&&download('圆桌上那圈针.png',blob,'image/png'),'image/png')};
render();restore(true);
