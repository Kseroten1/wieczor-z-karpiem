// Wirtualni gracze do testów: ?bots=6 (dodaj &fast=12, żeby przyspieszyć)
export default function(n,{addPlayer,input,presence,cmd,P,FAST,hint}){
 ['Ania','Bartek','Czesia','Darek','Ela','Franek','Gosia','Henio'].slice(0,n).forEach((x,i)=>addPlayer('bot-000000'+i,x,['🎅','🦌','⛄','🐟','🎄','🦊','🐱','🍪'][i]));
 const R=a=>a[Math.floor(Math.random()*a.length)];
 setInterval(()=>{for(const p of P()){const v=p.view;if(!v?.w)continue;const taps=v.w.filter(w=>w.type==='tap');
  if(p._k===v.k&&!taps.length&&Math.random()>.08)continue;if(Math.random()>.35)continue;p._k=v.k;
  const W=R(v.w.filter(w=>['tap','btns','say','num','draw'].includes(w.type)));if(!W)continue;
  let val=1,alts=[];if(W.type==='btns'){if(W.id==='game')continue;const it=W.items.filter(i=>!i.dis);if(!it.length)continue;val=R(it).v}
  if(W.type==='say'){val=Math.random()<.7&&hint().length?R(hint()):'kompletna bzdura';alts=[val]}
  if(W.type==='num'){val=String(Math.round((+hint()[0]||100)*(.5+Math.random())));alts=[val]}
  if(W.type==='draw')val={c:'#1b1b1b',n:1,p:[Math.random(),Math.random(),Math.random(),Math.random()]};
  input(p,{k:v.k,id:W.id,v:val,alts})}},FAST>1?25:350)
 // &chaos=1: zrywanie telefonów, śmieciowe dane i przypadkowe pomijanie
 if(new URLSearchParams(location.search).has('chaos')){const J=[null,-1,1e99,NaN,'',{},[],{p:'x'},{c:'#000000',p:[NaN]},{x:1},'<img src=x onerror=window.__xss=1>',true,99,'9'.repeat(500)];
  setInterval(()=>{const L=P();for(const p of L){if(Math.random()<.02){p.on=!p.on;presence()}const v=p.view;if(v&&Math.random()<.3){const w=R(v.w?.length?v.w:[{id:'x'}]);const x=R(J);input(p,{k:Math.random()<.8?v.k:0,id:Math.random()<.8?w.id:'zzz',v:x,alts:R([[],[x],null,'aa',[null,3,'<b>']])})}}if(Math.random()<.01)cmd('skip');if(!L.some(p=>p.on)&&Math.random()<.2){L[0].on=true;presence()}},40)}
}
