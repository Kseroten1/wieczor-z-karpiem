import{QUIZ}from'../data/quiz.js';import{esc,shuffle}from'../tv.js';
export const CC=['#f2715b','#6fb4f2','#f7bf45','#7ed3a0'];
export const mix=q=>{const o=shuffle(q.a.map((x,i)=>({x,ok:i===0})));return{o,ok:o.findIndex(z=>z.ok)}};
export const opts=(o,ok=-1)=>`<div class="opts">${o.map((z,i)=>`<div class="opt o${i} ${ok<0?'':i===ok?'yes':'no'}"><b>${'ABCD'[i]}</b>${esc(z.x)}</div>`).join('')}</div>`;
export const btns=o=>({type:'btns',id:'a',tall:true,items:o.map((z,i)=>({v:i,l:'ABCD'[i]+'. '+z.x,c:CC[i]}))});
export default async c=>{
 await c.intro('Pokolenia',['Pytania z PRL-u, lat 90., 2000. i z dzisiaj.','Każdy odpowiada na swoim telefonie. Szybciej znaczy więcej punktów.','Podpowiadanie w drużynie jest legalne, a nawet wskazane.'],'Pokolenia! Rodzice pamiętają saturator, młodzi wiedzą, co to rizz. Razem jesteście niepokonani.');
 const S=c.back,pt=c.map(S?.pt,0),str=c.map(S?.str,0),eras=['PRL','Lata 90.','Lata 2000.','Nowe czasy','Święta'];
 const {QUIZ:Q}=await import('../data/quiz.js');const list=S?.list||shuffle(eras.flatMap((e,i)=>c.deck('quiz',Q.filter(q=>q.c===e),e==='PRL'||e==='Nowe czasy'?3:2)));
 for(const[n,q]of list.entries()){if(n<(S?.n||0))continue;c.keep({n,list,pt:c.out(pt),str:c.out(str)});const{o,ok}=mix(q),X=n===list.length-1?2:1;c.hint=[];
  const head=`<p class="c gold">${n+1}/${list.length} · ${q.c}${X>1?' · PUNKTY ×2!':''}</p><h1 class="c">${esc(q.q)}</h1>`;c.stage(head+opts(o));c.talk(q.q);
  const g=await c.ask(c.players,()=>({t:q.q,w:[btns(o)]}),{time:20,each:(_,d)=>Number.isInteger(d.v)&&d.v>=0&&d.v<4});
  const good=[];for(const p of c.players){const d=g.get(p);if(d?.v===ok){const s=(str.get(p)||0)+1;str.set(p,s);pt.set(p,pt.get(p)+X*(500+Math.round(500*Math.max(0,1-d.t/20))+(s>=3?200:0)));good.push(p);c.vib(p)}else str.set(p,0);c.show(p,{t:d?.v===ok?'Dobrze! ✓':'Tym razem nie ✗',s:`Masz ${pt.get(p)} pkt${str.get(p)>=3?`, seria ${str.get(p)} 🔥`:''}`})}
  c.sfx(good.length?'ok':'bad');c.stage(head+opts(o,ok)+`<div class="row">${[...pt].sort((a,b)=>b[1]-a[1]).map(([p,v])=>`<span class="pl t${p.team} ${good.includes(p)?'ok':''}">${esc(p.emoji)} ${esc(p.name)} <b>${v}</b></span>`).join('')}</div>`);
  await c.say(good.length===c.players.length?c.line('allok'):good.length?c.line('someok',{o:good.map(p=>p.name).join(', ')}):c.line('nook'));await c.wait(1500)}
 const av=c.teams.map(t=>t.length?t.reduce((s,p)=>s+pt.get(p),0)/t.length:0),w=av[0]===av[1]?null:av[0]>av[1]?0:1;
 await c.finish({bonus:w==null?[]:c.teams[w],rows:c.players.map(p=>({p,pts:pt.get(p)})),note:w==null?'':`Lepsza średnia: ${c.tn(w)}. Każdy z tej drużyny dostaje dodatkową gwiazdkę.`})}
