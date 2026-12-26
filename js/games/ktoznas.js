import{KTO}from'../data/inne.js';import{esc,pick,who}from'../tv.js';
export default async c=>{
 await c.intro('Kto z nas…?',['Głosujecie tajnie na telefonach. Na siebie też można.','Kto zagłosuje tak jak większość, dostaje punkt.','Na koniec każdy odbiera swój tytuł.'],'Kto z nas? Gra, po której poznacie się aż za dobrze.');
 const S=c.back,pt=c.map(S?.pt,0),best=new Map([...c.map(S?.best,null)].filter(x=>x[1]));
 const L=S?.L||c.deck('kto',KTO,10);
 for(const[n,[q,title]]of L.entries()){if(n<(S?.n||0))continue;c.keep({n,L,pt:c.out(pt),best:c.out(best)});
  c.stage(`<p class="c gold">${n+1}/${L.length}</p><h1 class="c" style="font-size:5rem">${esc(q)}</h1>`);c.talk(q);
  const g=await c.ask(c.players,()=>({t:q,w:[{type:'btns',id:'v',cols:2,tall:true,items:c.players.map(z=>({v:z.i,l:z.emoji+' '+z.name}))}]}),{time:30,each:(_,d)=>c.players.some(z=>z.i===d.v)});
  const cnt=c.players.map(z=>({z,n:[...g.values()].filter(d=>d.v===z.i).length})).sort((a,b)=>b.n-a.n),mx=cnt[0].n,top=cnt.filter(x=>x.n===mx&&mx>0).map(x=>x.z);
  for(const[p,d]of g)if(top.some(z=>z.i===d.v)&&mx>1){pt.set(p,pt.get(p)+1)}
  for(const x of cnt)if(x.n>(best.get(x.z)?.n||0))best.set(x.z,{n:x.n,title});
  c.idle(undefined,top.length===1?`${top[0].name}!`:'Podział głosów!');c.sfx('win');
  c.stage(`<h2 class="c">${esc(q)}</h2><div class="bars">${cnt.filter(x=>x.n).map(x=>`<div class="bar">${who(x.z)}<i style="width:${x.n/mx*100}%"></i><b>${x.n}</b></div>`).join('')||'<p class="c">Nikt nie głosował!</p>'}</div>`);
  await c.say(top.length===1?c.line('vote',{o:top[0].name}):c.line('votetie'));await c.wait(4500)}
 c.keep({n:L.length,L,pt:c.out(pt),best:c.out(best)});const free=['Tajemnica Rodziny','Człowiek Zagadka','Cicha Woda'];c.idle();
 c.stage(`<h1 class="c">Tytuły rodzinne</h1><div class="bars">${c.players.map(p=>`<div class="bar ti">${who(p)}<b class="gold">${esc(best.get(p)?.title||pick(free))}</b></div>`).join('')}</div>`);
 await c.say(c.line('titles'));await c.next('Punkty');
 await c.finish({rows:c.players.map(p=>({p,pts:pt.get(p)})),note:'Punkt za każdy głos zgodny z większością.'})}
