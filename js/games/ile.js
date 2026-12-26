import{ILE}from'../data/inne.js';import{num,year}from'../match.js';import{esc,who,party}from'../tv.js';
const F=n=>n.toLocaleString('pl-PL',{maximumFractionDigits:1}),Y=q=>/którym roku/.test(q[0]),fm=(q,n)=>Y(q)?String(n):F(n);
export default async c=>{
 await c.intro('Ile to będzie?',['Każdy podaje liczbę. Najlepiej wpisz ją po cichu!','Najbliższy strzał 3 pkt, drugi 2, trzeci 1. Trafienie w punkt: 5.','Raz na grę możesz zagrać za podwójne punkty.'],'Ile to będzie? Nie musicie wiedzieć. Wystarczy pewna mina.');
 const S=c.back,pt=c.map(S?.pt,0),jk=new Set(c.players.filter(p=>!S?.jk?.includes(p.pid)));const L=S?.L||c.deck('ile',ILE,8);
 for(const[n,q]of L.entries()){if(n<(S?.n||0))continue;c.keep({n,L,pt:c.out(pt),jk:c.players.filter(p=>!jk.has(p)).map(p=>p.pid)});const dbl=new Set;c.hint=[q[1]];
  const head=`<p class="c gold">${n+1}/${L.length}</p><h1 class="c">${esc(q[0])}</h1>`;c.stage(head);c.talk(q[0]);
  const mk=p=>({t:q[0],s:dbl.has(p)?'Grasz za podwójne punkty! ×2':q[2]?'Jednostka: '+q[2]:'',w:[{type:'num',id:'n'},...(jk.has(p)&&!dbl.has(p)?[{type:'btns',id:'x2',items:[{v:1,l:'Podwajam! (raz na grę)',c:'#f7bf45'}]}]:[])]});
  const g=await c.ask(c.players,mk,{time:45,after:(p,d)=>({t:`Twój strzał: ${fm(q,d.n)}`,s:'Czekamy na resztę.'}),each(p,d){if(d.id==='x2'){if(jk.has(p)){dbl.add(p);jk.delete(p);c.show(p,mk(p))}return false}for(const a of[String(d.v),...d.alts]){const x=num(a);if(x!=null&&Math.abs(x)<1e13){d.n=Y(q)?year(x):x;return}}c.show(p,{...mk(p),s:'Nie wyłapałem liczby. Powiedz albo wpisz ją jeszcze raz.'});return false}});
  const r=[...g].map(([p,d])=>({p,n:d.n,e:Math.abs(d.n-q[1])})).sort((a,b)=>a.e-b.e),lv=[...new Set(r.map(x=>x.e))];
  for(const x of r){x.s=(x.e===0?5:[3,2,1][lv.indexOf(x.e)]||0)*(dbl.has(x.p)?2:1);pt.set(x.p,pt.get(x.p)+x.s)}
  c.idle();const rows=k=>`<div class="bars">${[...r].reverse().slice(0,k).map(x=>`<div class="bar">${who(x.p)}<span>${fm(q,x.n)} ${q[2]}</span><b class="gold">${x.s?'+'+x.s:''}${dbl.has(x.p)?' ×2':''}</b></div>`).join('')}</div>`;
  for(let k=1;k<=r.length;k++){c.stage(head+rows(k));c.sfx('pop');await c.wait(650)}
  c.stage(`<p class="c dim">${esc(q[0])}</p><p class="c big gold">${fm(q,q[1])} ${q[2]}</p>`+rows(r.length)+(q[3]?`<p class="c">${esc(q[3])}</p>`:''));c.sfx('win');if(r[0]?.e===0)party(false);
  if(r.length){const w=r.filter(x=>x.e===r[0].e).map(x=>x.p.name).join(', ');await c.say(`Prawidłowa odpowiedź: ${q[1]}. `+c.line(r[0].e?'near':'exact',{o:w}))}await c.wait(2500)}
 await c.finish({rows:c.players.map(p=>({p,pts:pt.get(p)}))})}
