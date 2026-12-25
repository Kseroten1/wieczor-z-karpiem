import{KTO}from'../data/inne.js';import{esc,pick}from'../tv.js';
export default async c=>{
 await c.intro('Kto z nas…?',['Głosujecie tajnie na telefonach. Na siebie też można.','Kto zagłosuje tak jak większość, dostaje punkt.','Na koniec każdy odbiera swój tytuł.'],'Kto z nas? Gra, po której poznacie się aż za dobrze.');
 const pt=new Map(c.players.map(p=>[p,0])),best=new Map;
 const L=c.deck('kto',KTO,10);
 for(const[n,[q,title]]of L.entries()){
  c.stage(`<p class="c gold">${n+1}/${L.length}</p><h1 class="c" style="font-size:5rem">${esc(q)}</h1>`);c.talk(q);
  const g=await c.ask(c.players,()=>({t:q,w:[{type:'btns',id:'v',cols:2,tall:true,items:c.players.map(z=>({v:z.i,l:z.emoji+' '+z.name}))}]}),{time:30,each:(_,d)=>c.players.some(z=>z.i===d.v)});
  const cnt=c.players.map(z=>({z,n:[...g.values()].filter(d=>d.v===z.i).length})).sort((a,b)=>b.n-a.n),mx=cnt[0].n,top=cnt.filter(x=>x.n===mx&&mx>0).map(x=>x.z);
  for(const[p,d]of g)if(top.some(z=>z.i===d.v)&&mx>1){pt.set(p,pt.get(p)+1)}
  for(const x of cnt)if(x.n>(best.get(x.z)?.n||0))best.set(x.z,{n:x.n,title});
  c.idle(undefined,top.length===1?`${top[0].name}!`:'Podział głosów!');c.sfx('win');
  c.stage(`<h2 class="c">${esc(q)}</h2><div class="bars">${cnt.filter(x=>x.n).map(x=>`<div class="bar"><span>${esc(x.z.emoji)} ${esc(x.z.name)}</span><i style="width:${x.n/mx*100}%"></i><b>${x.n}</b></div>`).join('')||'<p class="c">Nikt nie głosował!</p>'}</div>`);
  await c.say(top.length===1?c.line('vote',{o:top[0].name}):c.line('votetie'));await c.wait(4500)}
 const free=['Tajemnica Rodziny','Człowiek Zagadka','Cicha Woda'];c.idle();
 c.stage(`<h1 class="c">Tytuły rodzinne</h1><div class="bars">${c.players.map(p=>`<div class="bar" style="grid-template-columns:15rem 1fr"><span>${esc(p.emoji)} ${esc(p.name)}</span><b class="gold">${esc(best.get(p)?.title||pick(free))}</b></div>`).join('')}</div>`);
 await c.say('Czas na oficjalne tytuły. Odwołań nie przyjmuję!');await c.next('Punkty');
 await c.finish({rows:c.players.map(p=>({p,pts:pt.get(p)})),note:'Punkt za każdy głos zgodny z większością.'})}
