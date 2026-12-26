import{QUIZ}from'../data/quiz.js';import{esc,shuffle}from'../tv.js';
export const CC=['#f2715b','#6fb4f2','#f7bf45','#7ed3a0'];
export const mix=q=>{const o=shuffle(q.a.map((x,i)=>({x,ok:i===0})));return{o,ok:o.findIndex(z=>z.ok)}};
export const opts=(o,ok=-1)=>`<div class="opts">${o.map((z,i)=>`<div class="opt o${i} ${ok<0?'':i===ok?'yes':'no'}"><b>${'ABCD'[i]}</b>${esc(z.x)}</div>`).join('')}</div>`;
export const btns=o=>({type:'btns',id:'a',tall:true,items:o.map((z,i)=>({v:i,l:'ABCD'[i]+'. '+z.x,c:CC[i]}))});
export default async c=>{
 await c.intro('Pokolenia',['Pytania z PRL-u, lat 90., 2000. i z dzisiaj.','Każdy odpowiada na swoim telefonie, ale punkty idą na konto drużyny. Szybciej znaczy więcej.','Naradzajcie się! Wynik drużyny to średnia, więc liczy się każda odpowiedź.'],'Pokolenia! Rodzice pamiętają saturator, młodzi wiedzą, co to rizz. Razem jesteście niepokonani.');
 const S=c.back,pt=c.map(S?.pt,0),str=c.map(S?.str,0),av=()=>c.teams.map(t=>t.length?Math.round(t.reduce((s,p)=>s+pt.get(p),0)/t.length):0),eras=['PRL','Lata 90.','Lata 2000.','Nowe czasy','Święta'];
 const {QUIZ:Q}=await import('../data/quiz.js');const list=S?.list||shuffle(eras.flatMap((e,i)=>c.deck('quiz',Q.filter(q=>q.c===e),e==='PRL'||e==='Nowe czasy'?3:2)));
 for(const[n,q]of list.entries()){if(n<(S?.n||0))continue;c.keep({n,list,pt:c.out(pt),str:c.out(str)});const{o,ok}=mix(q),X=n===list.length-1?2:1;c.hint=[];
  const head=`<p class="c gold">${n+1}/${list.length} · ${q.c}${X>1?' · PUNKTY ×2!':''}</p><h1 class="c">${esc(q.q)}</h1>`;c.stage(head+opts(o));c.talk(q.q);
  const g=await c.ask(c.players,()=>({t:q.q,w:[btns(o)]}),{time:20,each:(_,d)=>Number.isInteger(d.v)&&d.v>=0&&d.v<4});
  const good=[];for(const p of c.players){const d=g.get(p);if(d?.v===ok){const s=(str.get(p)||0)+1;str.set(p,s);pt.set(p,pt.get(p)+X*(500+Math.round(500*Math.max(0,1-d.t/20))+(s>=3?200:0)));good.push(p);c.vib(p)}else str.set(p,0);}const A=av();for(const p of c.players)c.show(p,{t:good.includes(p)?'Dobrze! ✓':'Tym razem nie ✗',s:`${c.tn(p.team)}: ${A[p.team]} pkt${str.get(p)>=3?`. Twoja seria: ${str.get(p)} 🔥`:''}`});
  c.sfx(good.length?'ok':'bad');c.stage(head+opts(o,ok)+`<div class="duo">${[0,1].map(t=>`<div><h2><span class="on${t}">${c.tn(t)}</span> <b class="gold">${A[t]}</b></h2><div class="row">${c.teams[t].map(p=>`<span class="pl t${t} ${good.includes(p)?'ok':''}">${good.includes(p)?'✓':'✗'} ${esc(p.name)}</span>`).join('')}</div></div>`).join('')}</div>`);
  await c.say(good.length===c.players.length?c.line('allok'):good.length?c.line('someok',{o:good.map(p=>p.name).join(', ')}):c.line('nook'));await c.wait(1500)}
 const A=av(),mx=Math.max(...pt.values()),top=[...pt].filter(x=>x[1]===mx&&mx>0).map(x=>esc(x[0].name));
 await c.finish({team:A[0]===A[1]?-1:A[0]>A[1]?0:1,note:`${c.tn(0)} ${A[0]} : ${A[1]} ${c.tn(1)}.${top.length?` Najwięcej punktów dla drużyny: ${top.join(', ')}.`:''}`})}
