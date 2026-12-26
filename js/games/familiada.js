import{Q,FINAL}from'../data/familiada.js';import{best}from'../match.js';import{esc,nextOn,party}from'../tv.js';
const SAY=(q,s)=>({t:q,s,w:[{type:'say',id:'say'}]});
export default async c=>{
 await c.intro('Rodziniada',['Zgadujecie najpopularniejsze odpowiedzi.','Pojedynek: kto pierwszy wciśnie przycisk, ten odpowiada do telefonu.','Trzy pudła i rywale mogą przejąć punkty.'],'Rodziniada! Pytania ułożył Karp, więc proszę o reklamacje na piśmie.');
 const T=c.teams,S=c.back,r0=S?.r||0,sc=S?.sc||[0,0],ix=S?.ix||[0,0],MUL=[1,1,2,4],nxt=t=>nextOn(T,ix,t);
 for(const[i0,q]of(r0<4?c.deck('fam',Q,4-r0):[]).entries()){const r=r0+i0;c.keep({r,sc,ix});
  const open=new Set,ans=q.a.map(a=>a.al);let bank=0,x=0,ctl=null,fresh=-1,msg='';
  const draw=()=>c.stage(`<h2 class="c">${esc(q.q)}</h2><div class="fam">${[0,1].map(t=>`<div class="tsc ${ctl===t?'act':''}" style="order:${t*2}"><span class="on${t}">${c.tn(t)}</span><b>${sc[t]}</b></div>`).join('')}<div class="board" style="order:1;width:auto">${q.a.map((a,i)=>`<div class="${i===fresh?'new':''}"><span>${i+1}. ${open.has(i)?esc(a.al[0]):'.'.repeat(24)}</span><span>${open.has(i)?a.p:'--'}</span></div>`).join('')}<div><span>SUMA${MUL[r]>1?' ×'+MUL[r]:''}</span><span>${bank}</span></div></div></div><div class="row msg"><span class="xs">${'✗ '.repeat(x)}</span><b class="gold">${esc(msg)}</b></div>`);
  const show=i=>{open.add(i);fresh=i;bank+=q.a[i].p;c.sfx('ok');draw();fresh=-1};
  // zwraca indeks trafionej odpowiedzi albo -1
  const answer=async(p,sub,time=20,retry=true)=>{let hit=-1,heard='';msg=`Odpowiada ${p.name}`;draw();c.hint=q.a.filter((_,i)=>!open.has(i)).map(a=>a.al[0]);
   c.idle(c.players.filter(z=>z!==p),`Odpowiada ${p.name}`,p.team===ctl||ctl===null?'Podpowiadaj, ale cisza, gdy mówi do telefonu!':'Naradźcie się, może przejmiecie.');
   await c.ask([p],()=>SAY(q.q,sub),{time,each(_,d){heard=d.alts[0]||String(d.v);const free=ans.map((a,i)=>open.has(i)?[]:a);hit=best(d.alts.length?d.alts:[heard],free);if(hit<0&&best([heard],ans)>=0){c.talk(c.line('dup'));msg=`„${heard}” już było!`;draw();return false}}});
   if(hit>=0){msg=`„${heard}”`;show(hit);if(hit===0)party(false);await c.say(c.line(hit===0?'top':'good'));return hit}
   msg=heard?`Usłyszałem: „${heard}”`:'Czas minął!';draw();
   if(heard&&retry){c.sfx('bad');let ag=false;const tm=T[p.team];c.talk(c.line('bad'));await c.ask(tm,()=>({t:`Usłyszałem: „${heard}”`,w:[{type:'btns',id:'again',items:[{v:1,l:'To mikrofon źle usłyszał! Powtórz',c:'#f7bf45'}],tall:true}]}),{time:4,done:g=>g.size>0,each(){ag=true}});if(ag)return answer(p,'Jeszcze raz, wyraźnie:',time,false)}else{c.sfx('bad');await c.say(c.line(heard?'bad':'time'))}
   return -1};
  draw();await c.say(`Runda ${r+1}.${MUL[r]>1?` Punkty razy ${MUL[r]}!`:''}`);
  // pojedynek
  for(let tr=0;tr<2&&ctl===null;tr++){const d=[nxt(0),nxt(1)];msg=`Pojedynek: ${d[0].name} kontra ${d[1].name}`;draw();c.idle(undefined,'Pojedynek!',`${d[0].name} kontra ${d[1].name}`);if(!tr)c.talk(q.q);
   let f=null;await c.ask(d,()=>({t:q.q,w:[{type:'tap',id:'buzz',l:'WIEM!'}]}),{time:25,done:g=>g.size>0,each(p){f??=p}});c.hush();f??=d[Math.random()<.5?0:1];c.sfx('buzz');c.vib(f,150);const o=d.find(p=>p!==f);
   const a=await answer(f,'Masz pierwszeństwo!',12);if(a===0){ctl=f.team;break}
   const b=open.size===q.a.length?-1:await answer(o,'Twoja szansa na przebicie!',12);
   if(a>=0||b>=0)ctl=b<0||(a>=0&&a<b)?f.team:o.team}
  ctl??=Math.random()<.5?0:1;msg=`Grają ${c.tn(ctl)}`;draw();await c.say(`Grają ${c.tn(ctl)}!`);
  while(open.size<q.a.length&&x<3){if(await answer(nxt(ctl),'Twoja kolej!')<0){x++;draw();await c.wait(500)}}
  let w=ctl;
  if(x>=3){const o=1-ctl;msg='';draw();await c.say(c.line('steal',{n:c.tn(o)}));const h=await answer(nxt(o),'Przejmij punkty! Naradź się z drużyną.',30);if(h>=0){w=o;await c.say(c.line('stolen'))}else await c.say(c.line('kept'))}
  sc[w]+=bank*MUL[r];msg=`${bank*MUL[r]} pkt dla: ${c.tn(w)}`;c.sfx('win');draw();c.idle();c.keep({r:r+1,sc,ix});await c.wait(1500);
  for(let i=q.a.length-1;i>=0;i--)if(!open.has(i)){open.add(i);fresh=i;c.sfx('pop');draw();await c.wait(900)}
  await c.next(r<3?'Następna runda':'Finał')}
 let win=sc[0]>sc[1]?0:1;
 if(sc[0]===sc[1]){c.idle(undefined,'Dogrywka!','Zaraz pojawi się przycisk.');c.stage('<h1 class="c">Remis!</h1><h2 class="c gold">Dogrywka: do finału wchodzi drużyna, która pierwsza wciśnie przycisk.</h2>');await c.say('Remis! Dogrywka. Kto pierwszy wciśnie, ten gra w finale. Uwaga… teraz!');
  let f=null;await c.ask(c.players,()=>({t:'Dogrywka!',w:[{type:'tap',id:'buzz',l:'JA!'}]}),{time:15,done:g=>g.size>0,each(p){f??=p}});win=f?f.team:Math.random()<.5?0:1;c.sfx('buzz')}
 // finał: dwie osoby, pięć pytań na czas
 const duo=[nxt(win),nxt(win)],qs=c.deck('famf',FINAL,5),got=[[],[]];let rev=[0,0],seen=0;
 const tab=m=>c.stage(`<h2 class="c"><span class="on${win}">Finał.</span> ${esc(m)}</h2><div class="board"><div class="fin">${qs.map((q,i)=>`<span>${i<seen?esc(q.q):`Pytanie ${i+1}`}</span>${[0,1].map(k=>{const g=got[k][i];return`<b>${rev[k]>i?`<span>${esc((g?.w||'—').slice(0,16))}</span><span>${g?.p||0}</span>`:g?'▒▒▒▒▒▒▒':'·'}</b>`}).join('')}`).join('')}</div></div>`);
 tab('');await c.say(`Finał! ${c.tn(win)}, potrzebujecie stu trzydziestu punktów. Odpowiedzi zobaczymy dopiero na końcu.`);
 for(const k of[0,1]){const p=duo[k];c.idle(c.players.filter(z=>z!==p),`Finał: gra ${p.name}`,'Cisza na planie! Bez podpowiedzi.');tab(`Odpowiada ${p.name}. Pytania są na telefonie.`);
  await c.next(`${p.name}: start`,p);const end=performance.now()+(k?85:75)*1000/c.fast; // zegar rusza dopiero po naciśnięciu startu
  c.idle(c.players.filter(z=>z!==p),`Finał: gra ${p.name}`);
  for(const[i,q]of qs.entries()){const left=(end-performance.now())/1000*c.fast;if(left<1)break;seen=Math.max(seen,i+1);tab(`Odpowiada ${p.name}`);c.hint=q.a.map(a=>a.al[0]);
   await c.ask([p],()=>SAY(q.q,`Pytanie ${i+1} z 5`),{time:left,after:()=>({t:'…'}),each(_,d){const h=best(d.alts.length?d.alts:[String(d.v)],q.a.map(a=>a.al));if(k&&h>=0&&got[0][i]?.h===h){c.sfx('bad');c.vib(p,200);c.talk(c.line('dup'));return false}got[k][i]={h,w:h>=0?q.a[h].al[0]:d.alts[0]||String(d.v),p:h>=0?q.a[h].p:0}}});tab(`Odpowiada ${p.name}`);c.sfx('pop')}}
 seen=5;c.idle();await c.say(c.line('check'));let sum=0;
 for(const k of[0,1])for(let i=0;i<5;i++){rev[k]=i+1;const v=got[k][i]?.p||0;sum+=v;c.sfx(v?'ok':'bad');tab(`Razem: ${sum} z 130`);await c.wait(1100)}
 const yes=sum>=130;
 if(yes)party(true);await c.say(yes?`${sum} punktów! Finał wygrany!`:`${sum} punktów. Zabrakło ${130-sum}, ale i tak brawa!`);await c.next('Wyniki');
 await c.finish({bonus:yes?[...new Set(duo)]:[],team:win,note:`${c.tn(0)} ${sc[0]} : ${sc[1]} ${c.tn(1)}. Finał: ${sum} pkt${yes?', dodatkowa gwiazdka dla finalistów':''}.`})}
