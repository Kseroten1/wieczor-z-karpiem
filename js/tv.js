import{hostNet,newCode}from'./net.js';
import*as S from'./sound.js';
import{LINES}from'./data/lines.js';
import*as Ear from'./ear.js';
import{V}from'./wersja.js';import{fresh,reloadAll}from'./aktualizacja.js';
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),BOTS=+Q.get('bots')||0,FAST=Q.has('fast')?+Q.get('fast')||12:1;
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const pick=a=>a[Math.floor(Math.random()*a.length)];
// kwestie Karpia bez powtórek: nowa runda losowania dopiero, gdy wszystkie w grupie już padły (pamięta też po odświeżeniu)
let said={};try{said=JSON.parse(localStorage.getItem('kwestie'))||{}}catch{}
export function line(k){const L=LINES[k];let u=(Array.isArray(said[k])?said[k]:[]).filter(i=>i<L.length);if(u.length>=L.length)u=L.length>1?u.slice(-Math.ceil(L.length/3)):[];const i=pick(L.map((_,i)=>i).filter(i=>!u.includes(i)));said[k]=[...u,i];try{localStorage.setItem('kwestie',JSON.stringify(said))}catch{}return L[i]}
// konfetti: na telewizorze i, na życzenie, na telefonach zwycięzców
let boom=null;
export function party(big,ps=[]){for(const p of ps)tx(p,{m:'boom'});if(typeof confetti==='undefined')return;if(!boom){const c=document.createElement('canvas');c.id='conf';document.body.append(c);boom=confetti.create(c,{resize:true,useWorker:false})}
 const o={colors:['#f7bf45','#e5533d','#4b9be8','#7ed3a0','#fff4dd'],scalar:1.5,ticks:220};
 if(!big)return boom({...o,particleCount:70,spread:80,startVelocity:42,origin:{y:.75}});
 for(const[t,n]of[[0,90],[450,70],[950,70]])setTimeout(()=>{boom({...o,particleCount:n,angle:58,spread:65,startVelocity:72,origin:{x:0,y:.85}});boom({...o,particleCount:n,angle:122,spread:65,startVelocity:72,origin:{x:1,y:.85}})},t)}
export const who=(p,n='')=>`<span class="who">${n}<u>${esc(p.emoji)}</u><span>${esc(p.name)}</span></span>`;
const COL=['#f2715b','#6fb4f2','#f7bf45','#7ed3a0','#c79af0','#ff9ecb','#8fe0e0','#d6c08a'];
const TN=['Renifery','Bałwany'];
// które gry są drużynowe: d = drużyny, m = każdy na siebie z premią dla drużyny, reszta: każdy na siebie
const MUZ={familiada:'quiz',quiz:'quiz',ile:'quiz',szpieg:'spy',sanie:'race'};// pozostałe: 'fun'
const mics=()=>S.micOn(P.some(p=>p.on&&p.mic===Infinity));
const TYP={familiada:'d',kalambury:'d',quiz:'m'},TAG=id=>({d:'Drużynowo',m:'Solo + premia drużyny'}[TYP[id]]||'Każdy na siebie');
const GAMES=[['familiada','📋','Rodziniada','Co mówi większość?'],['kalambury','🎭','Kalambury','Opisz, narysuj, pokaż'],['quiz','📼','Pokolenia','PRL kontra TikTok'],['ktoznas','👉','Kto z nas…?','Głosowanie na rodzinę'],['ile','🔢','Ile to będzie?','Najbliższy wygrywa'],['szpieg','🕵️','Szpieg','Kto z was ściemnia?'],['sanie','🛷','Wyścig sań','Skok i śnieżki'],['plansza','🎲','Planszówka','Kostka i pojedynki']];
const MIN={familiada:2,kalambury:4,szpieg:3,ktoznas:3};
let P=[],code=null,net=null,ctx=null,locked=false,pilot=null;
// Zapis wieczoru: gracze, gwiazdki i trwająca gra zostają na tym laptopie także po zamknięciu przeglądarki i po
// aktualizacji strony. NIE zmieniaj kluczy „karp-wieczor”, „karp-gra” ani ich pól bez obsługi starego formatu.
const mem={},store={get(k){if(BOTS)return mem[k]??null;try{return JSON.parse(localStorage.getItem('karp-'+k))}catch{return null}},set(k,v){if(BOTS){mem[k]=v&&JSON.parse(JSON.stringify(v));return}try{v==null?localStorage.removeItem('karp-'+k):localStorage.setItem('karp-'+k,JSON.stringify(v))}catch{}}};
const okRoom=o=>o&&/^[a-z0-9]{8}$/.test(o.code)&&Array.isArray(o.P)?o:null;
const saved=()=>{if(BOTS||Q.has('nowy'))return null;let o=okRoom(store.get('wieczor'));if(!o)try{o=okRoom(JSON.parse(sessionStorage.getItem('room')))}catch{}return o?.P.length?o:null}; // „room” to zapis sprzed tej wersji
const savedGame=()=>{const g=store.get('gra');return g&&g.code===code&&GAMES.some(x=>x[0]===g.id)&&g.d?g:null};
const save=()=>store.set('wieczor',{code,t:Date.now(),pilot:want||pilot?.pid,locked,P:P.map(({pid,name,emoji,team,stars,i})=>({pid,name,emoji,team,stars,i}))});
class Abort extends Error{}

// gdy treść się nie mieści (dużo graczy, długie pytanie), zmniejsza ją zamiast ucinać
export function fit(b=$('#stage')){const k=[...b.children].filter(e=>!e.matches('.pb,#cv,#paper,.pop,.guess,.lobby'));if(!k.length||b.querySelector('#cv,#paper'))return;k.forEach(e=>e.style.zoom='');let z=1;for(let i=0;i<4&&b.scrollHeight>b.clientHeight+1&&z>.5;i++){z*=Math.max(.6,b.clientHeight/b.scrollHeight*.985);k.forEach(e=>e.style.zoom=z)}}

/* ---------- gracze ---------- */
const tx=(p,m)=>{if(p.conn)net.send(p.conn,m)};
const online=()=>P.filter(p=>p.on);
function setView(p,v){p.lv=null;p.key=(p.key||0)+1;p.view={...v,k:p.key};tx(p,{m:'view',v:p.view})}
const me=p=>tx(p,{m:'me',name:p.name,emoji:p.emoji,stars:p.stars,team:p.team});
function bars(){for(const p of P)tx(p,{m:'bar',b:p===pilot&&ctx?[{v:'skip',l:'Dalej ▸'},{v:'quit',l:'Menu gier',ask:'Przerwać tę grę?'}]:[]})}
let want=null; // osoba, która miała pilota przed odświeżeniem, dostaje go z powrotem
function fixPilot(){if(want){const w=P.find(p=>p.pid===want);if(!w)want=null;else if(w.on){pilot=w;want=null}}if(!pilot?.on)pilot=online()[0]||null;bars()}
export const chip=(p,x='')=>`<span class="pl t${p.team} ${p.on?'':'off'}">${esc(p.emoji)} ${esc(p.name)}${x}</span>`;
function strip(ok){$('#strip').innerHTML=ctx?P.map(p=>`<span class="pl t${p.team} ${p.on?'':'off'} ${ok?.has(p)?'ok':''}">${esc(p.emoji)} ${esc(p.name)}</span>`).join(''):''}
const str=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,n):'';
function onMsg(c,d){
 const w=P.find(x=>x.conn===c);if(w){w.last=Date.now();if(!w.on){w.on=true;presence()}}
 if(d.m==='ping'){net.send(c,{m:w?'pong':'who'});return}
 if(d.m==='join'){const pid=str(d.pid,40);if(pid.length<10)return;let p=P.find(x=>x.pid===pid);
  if(!p&&!ctx){const n=str(d.name,14).toLowerCase(),o=P.filter(x=>!x.on&&x.name.toLowerCase()===n);if(n&&o.length===1){p=o[0];if(want===p.pid)want=pid;const g=store.get('gra');if(g?.code===code){store.set('gra',JSON.parse(JSON.stringify(g).split(JSON.stringify(p.pid)).join(JSON.stringify(pid))))}p.pid=pid;save()}}
  if(!p){if(locked)return net.send(c,{m:'no',t:'Pokój jest zamknięty.'});if(P.length>=8)return net.send(c,{m:'no',t:'Pokój jest pełny (8 osób).'});
   p=addPlayer(pid,str(d.name,14)||'Gość',str(d.emoji,8)||'🎄')}
  else if(!ctx){p.name=str(d.name,14)||p.name;p.emoji=str(d.emoji,8)||p.emoji}
  const tid=str(d.tid,40);if(p.conn&&p.conn!==c){const o=p.conn;p.conn=null;
   // ten sam telefon w drugiej karcie: starsza karta ma się poddać, inaczej wyrzucałyby się nawzajem
   if(p.tid!==tid)net.send(o,{m:'no',t:'Gra jest otwarta w innej karcie.'});setTimeout(()=>{try{o.close()}catch{}},400)}
  if(p.tid!==tid)p.q=0;p.tid=tid;
  p.conn=c;p.on=true;p.last=Date.now();tx(p,{m:'ver',v:V});me(p);fixPilot();p.mic=0;if(ctx){if(!p.view||!ctx.players.includes(p))setView(p,{t:'Gra już trwa',s:'Wejdziesz do następnej.'});else tx(p,{m:'view',v:p.view})}
  presence();return}
 const p=P.find(x=>x.conn===c);if(!p)return;
 if(d.m==='mic'){p.mic=d.on?Infinity:Date.now()+500;if(d.on)S.hush();if(d.on&&Number.isInteger(d.s))Ear.earStart(p.pid,d.s,m=>tx(p,m));else if(!d.on)Ear.earStop(p.pid);mics();return}
 if(d.m==='au')return Ear.earData(p.pid,d.s,d.d);
 if(d.m==='ae')return Ear.earEnd(p.pid,d.s);
 if(d.m==='cmd'&&p===pilot)return cmd(d.v);
 if(d.m==='in')input(p,d)}
function addPlayer(pid,name,emoji){const n=[0,1].map(t=>P.filter(p=>p.on&&p.team===t).length);let i=0;while(P.some(p=>p.i===i))i++;const p={pid,name,emoji,team:n[0]<=n[1]?0:1,stars:0,i,on:true,conn:null};P.push(p);S.sfx('pop');
 if(!ctx)S.speak(line('join').replace('{n}',name),FAST>1);return p}
function input(p,d){if(Number.isInteger(d.q)){if(d.q<=p.q)return;p.q=d.q}if(!p.view||d.k!==p.view.k||typeof d.id!=='string')return;
 const alts=Array.isArray(d.alts)?d.alts.slice(0,5).map(a=>str(a,120)).filter(Boolean):[];
 const inp={id:d.id,v:typeof d.v==='string'?str(d.v,120):d.v,alts};
 if(ctx)ctx._in?.(p,inp);else lobbyIn(p,inp)}
function presence(){save();mics();fixPilot();if(ctx){strip();ctx._pres?.()}else lobby()}
const onClose=c=>{const p=P.find(x=>x.conn===c);if(p){p.conn=null;p.on=false;p.off=Date.now();presence()}};
// telefon uśpiony lub poza zasięgiem nie wysyła pingów, więc gra przestaje na niego czekać
if(!BOTS)setInterval(()=>{let ch=false;for(const p of P)if(p.on&&Date.now()-p.last>12000){p.on=false;p.off=0;ch=true}if(ch)presence()},2000);
let lastSkip=0;
function cmd(v){if(v==='skip'){const n=Date.now();if(n-lastSkip<700/FAST)return;lastSkip=n;ctx?.skip()}if(v==='quit')ctx?.abort()}

/* ---------- lobby ---------- */
const url=()=>new URL('p.html#'+code,location.href.split(/[?#]/)[0]).href;
let netOk=false;
function lobby(){if(ctx||!code)return;document.body.classList.add('inlobby');$('#where').textContent='';$('#bMenu').hidden=$('#bSkip').hidden=true;$('#timer').hidden=true;strip();
 const resume=savedGame(),gname=id=>GAMES.find(g=>g[0]===id)[2];
 const rank=[...P].sort((a,b)=>b.stars-a.stars);
 const team=t=>`<div><h3 class="on${t}">${TN[t]}</h3>${rank.filter(p=>p.team===t).map(p=>`<button data-p="${p.i}" class="${p.on?'':'off'}" title="${p.on?'Zmień drużynę':'Telefon rozłączony. Kliknij dwa razy, żeby usunąć.'}">${esc(p.emoji)} <span>${esc(p.name)}</span>${p.stars?`<b class="gold">⭐${p.stars}</b>`:''}</button>`).join('')}</div>`;
 $('#stage').innerHTML=`<div class="lobby"><div class="games">${GAMES.map((g,i)=>`<button data-g="${g[0]}"><i>${g[1]}</i><b>${g[2]}</b><small>${g[3]}<em class="t${TYP[g[0]]||'s'}">${TAG(g[0])}</em></small></button>`).join('')}</div>
 <div class="join">${locked?'<p class="c">Pokój zamknięty dla nowych osób</p>':`<div id="qr"></div><div class="code">${code}</div><p class="c dim sm">${netOk?'Zeskanuj aparatem w telefonie':'Otwieram pokój… potrzebny internet'}</p>`}
 <div class="tm">${team(0)}${team(1)}</div>${resume?`<button data-g="wznow" class="res">▶ Dokończ: ${gname(resume.id)}</button>`:''}${newer?'<button id="upd" class="res">⬆ Nowa wersja gier. Wczytaj (wyniki zostają)</button>':''}<div class="row" style="gap:.5rem">${P.some(p=>p.stars)?'<button data-g="gala" class="sm">🏆 Gala</button>':''}<button id="mix" class="sm">Losuj drużyny</button><button id="lock" class="sm">${locked?'Otwórz pokój':'Zamknij pokój'}</button></div></div></div>`;
 if(!locked){const q=qrcode(0,'M');q.addData(url());q.make();$('#qr').innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true})}
 $('#mix').onclick=()=>{shuffle(P).sort((a,b)=>b.on-a.on).forEach((p,i)=>p.team=i%2);P.forEach(me);presence()};
 $('#lock').onclick=()=>{locked=!locked;presence()};
 if($('#upd'))$('#upd').onclick=()=>{save();reloadAll(null,true)};
 fit($('.join'));document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>launch(b.dataset.g));
 document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=P.find(x=>x.i==b.dataset.p);if(!p.on)return sure(b,'Usunąć?',()=>{P=P.filter(x=>x!==p);presence()});p.team=1-p.team;me(p);presence()});
 for(const p of online()){const tb={type:'btns',id:'team',cols:2,once:false,items:TN.map((l,v)=>({v,l:(p.team===v?'✓ ':'')+l,c:['#f2715b','#6fb4f2'][v]}))};
  const mt={type:'mictest',id:'mic'};const nv=(p===pilot?{t:'Masz pilota! Wybierz grę',w:[...(resume?[{type:'btns',id:'game',once:false,items:[{v:'wznow',l:'▶ Dokończ: '+gname(resume.id),c:'#f7bf45'}]}]:[]),{type:'btns',id:'game',cols:2,once:false,items:GAMES.map(g=>({v:g[0],l:g[1]+' '+g[2]})).concat(P.some(p=>p.stars)?{v:'gala',l:'🏆 Gala wieczoru'}:[])},{type:'info',text:'Drużyny liczą się w Rodziniadzie, Kalamburach i Pokoleniach. Twoja drużyna:'},tb,mt]}:{t:'Jesteś w grze!',s:`Grę wybiera ${pilot?.name||'pilot'}. Drużyny liczą się w Rodziniadzie, Kalamburach i Pokoleniach. Twoja drużyna:`,w:[tb,mt]}),sig=JSON.stringify(nv);
  if(p.lv===sig&&p.lc===p.conn)continue;setView(p,nv);p.lv=sig;p.lc=p.conn}}
function lobbyIn(p,d){if(d.id==='mic'){if(!P.some(x=>x!==p&&x.on&&x.mic>Date.now()))S.speak(`${p.name}, słyszę: „${str(String(d.v),60)}”. Mikrofon działa!`,FAST>1);return}if(d.id==='team'&&(d.v===0||d.v===1)){p.team=d.v;me(p);presence()}else if(d.id==='game'&&p===pilot&&(d.v==='gala'||(d.v==='wznow'&&savedGame())||GAMES.some(g=>g[0]===d.v)))launch(d.v)}

/* ---------- silnik gry ---------- */
// następna osoba z drużyny, z pominięciem rozłączonych
export const nextOn=(T,ix,t)=>{const L=T[t];for(let i=0;i<L.length;i++){const p=L[ix[t]++%L.length];if(p.on)return p}return L[ix[t]++%L.length]};
class Ctx{
 constructor(id,back){this.id=id;this.back=back?.d||null;this.players=P.filter(p=>p.on||Date.now()-p.last<60000||back?.who?.includes(p.pid));/* telefon uśpiony na chwilę też gra */this.fast=FAST;this.sk=new Set;this.ab=new Set;this.dead=false;this.hint=[]}
 // punkt zapisu na początku każdej rundy; po odświeżeniu gra wraca do tego miejsca
 keep(d){this.chk();store.set('gra',{code,id:this.id,t:Date.now(),who:this.players.map(p=>p.pid),d})}
 out(m){return Object.fromEntries([...m].map(([p,v])=>[p.pid,v]))}
 map(o,def){return new Map(this.players.map(p=>[p,o?.[p.pid]??def]))}
 get teams(){return[0,1].map(t=>this.players.filter(p=>p.team===t))}
 tn(t){return TN[t]}
 color(p){return COL[p.i%8]}
 stage(h){this.chk();$('#stage').innerHTML=h;fit();return $('#stage')}
 chk(){if(this.dead)throw new Abort}
 skip(){[...this.sk].at(-1)?.()}
 abort(){if(this.dead)return;this.dead=true;S.hush();[...this.ab].forEach(f=>f())}
 // jedna wspólna bramka: każde oczekiwanie można pominąć pilotem albo przerwać
 gate(setup,canSkip=true){this.chk();return new Promise((res,rej)=>{let un;const off=()=>{this.sk.delete(sk);this.ab.delete(ab);un?.()},fin=v=>{off();res(v)},sk=()=>fin(undefined),ab=()=>{off();rej(new Abort)};this.ab.add(ab);if(canSkip)this.sk.add(sk);un=setup(fin)})}
 wait(ms){return this.gate(f=>{const t=setTimeout(f,ms/FAST);return()=>clearTimeout(t)})}
 async say(t){await this.gate(f=>{let on=true;S.speak(t,FAST>1).then(()=>on&&f());return()=>{on=false}});}
 talk(t){this.chk();S.speak(t,FAST>1)}
 line(k,o={}){return line(k).replace(/\{(\w)\}/g,(_,x)=>o[x]??'')}
 sfx(n){S.sfx(n)} hush(){S.hush()}
 vib(p,v=60){tx(p,{m:'vib',v})}
 show(p,v){setView(p,v)}
 idle(ps=this.players,t='Patrz na telewizor 📺',s=''){for(const p of ps)setView(p,{t,s})}
 strip(ok){strip(ok)}
 clock(sec,f){if(!sec)return()=>{};const el=$('#timer'),end=performance.now()+sec*1000/FAST;let lt=-1;el.hidden=false;const up=()=>{const l=Math.max(0,Math.ceil((end-performance.now())/1000*FAST));if(l!==lt){lt=l;el.textContent=l>=100?`${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}`:l;el.classList.toggle('low',l<=5);S.tense(l<=8);if(l<=5&&l>0&&FAST===1)S.sfx('tick')}if(performance.now()>=end)f()};up();const t=setInterval(up,FAST>1?20:200);return()=>{clearInterval(t);el.hidden=true;S.tense(false)}}
 // zbiera po jednej odpowiedzi od graczy; each()===false odrzuca odpowiedź
 ask(ps,mk,{time=0,each,done,after}={}){const got=new Map,t0=performance.now();ps=ps.filter(p=>P.includes(p));for(const p of ps)setView(p,mk(p));strip(got);
  return this.gate(f=>{let gr;const grace=p=>!p.on&&!got.has(p)&&p.off&&Date.now()-p.off<6000;const chk=()=>{const o=ps.filter(p=>p.on||grace(p));clearTimeout(gr);if(ps.some(grace))gr=setTimeout(chk,1500);else if(!o.length&&ps.length&&time)gr=setTimeout(f,5000/FAST);if(done?.(got)||(o.length?o.every(p=>got.has(p)):!time&&ps.length))f()};
   this._in=(p,d)=>{if(!ps.includes(p)||got.has(p))return;d.t=(performance.now()-t0)/1000*FAST;if(each&&each(p,d)===false)return;got.set(p,d);strip(got);setView(p,after?.(p,d)||{t:'Mam to! ✓',s:'Czekamy na resztę.'});chk()};
   this._pres=chk;// kto właśnie mówi, dostaje do 5 s na dokończenie
   const u=this.clock(time,()=>{if(performance.now()-t0<(time+5)*1000/FAST&&ps.some(p=>p.on&&p.mic>Date.now()&&!got.has(p)))return;f()});if(!ps.some(p=>p.on))chk();return()=>{u();clearTimeout(gr);this._in=this._pres=null}}).then(()=>{strip();return got})}
 // surowe wejścia przez określony czas; handler dostaje stop()
 live(h,time,tick){return this.gate(f=>{this._in=(p,d)=>h(p,d,f);const u=this.clock(time,()=>f());let r,l=performance.now();if(tick){const T=n=>{r=requestAnimationFrame(T);const dt=Math.min(.05,(n-l)/1000);l=n;for(let i=0;i<Math.ceil(FAST);i++)tick(dt,f)};r=requestAnimationFrame(T)}return()=>{u();cancelAnimationFrame(r);this._in=null}})}
 // przycisk dostaje osoba, której to tura (who); gdy zniknie albo jej nie ma, przejmuje go pilot
 async next(l='Dalej',who=null){$('#bSkip').textContent=l+' ▸';$('#bSkip').classList.add('hot');$('#stage').insertAdjacentHTML('beforeend','<p class="c gold go"></p>');const e=$('#stage').lastElementChild;let a=null;
  const give=()=>{const b=who?.on?who:pilot;if(!b||b===a)return;if(a)setView(a,{t:'Patrz na telewizor 📺'});a=b;setView(a,{t:a===who?'Twoja kolej!':'Gotowi?',w:[{type:'btns',id:'go',items:[{v:1,l:l+' ▸',c:'#f7bf45'}],tall:true}]});e.textContent=`${a.emoji} ${a.name}: naciśnij „${l}” na telefonie`;fit()};give();
  await this.gate(f=>{this._in=(p,d)=>{if(d.id==='go')f()};this._pres=give;const t=FAST>1?setTimeout(f,60):0;return()=>{clearTimeout(t);this._in=this._pres=null;$('#bSkip').textContent='Dalej ▸';$('#bSkip').classList.remove('hot')}})}
 async intro(title,rules,say){if(this.back){this.idle(undefined,title,'Wracamy do przerwanej gry.');this.stage(`<h1 class="c">${esc(title)}</h1><h2 class="c gold">Wracamy do gry. Punkty są zapisane.</h2>`);await this.say(this.line('back'));return this.next('Gramy dalej')}
  const g=TAG(this.id);this.idle(undefined,title,'Zasady są na telewizorze.');this.stage(`<div class="rules"><h1>${esc(title)}</h1><p class="gold">${g}</p>${rules.map(r=>`<p>${esc(r)}</p>`).join('')}</div>`);this.talk(say);await this.next('Zaczynamy');S.hush()}
 // talia bez powtórek między partiami
 deck(k,arr,n){let u=[];try{u=JSON.parse(localStorage.getItem('t_'+k))||[]}catch{}const id=arr.map(x=>JSON.stringify(x).slice(0,90)),c=shuffle(arr.map((_,i)=>i).filter(i=>!u.includes(id[i]))).slice(0,n);
  if(c.length<n){u=u.filter(x=>!id.includes(x));c.push(...shuffle(arr.map((_,i)=>i).filter(i=>!c.includes(i))).slice(0,n-c.length))}
  try{localStorage.setItem('t_'+k,JSON.stringify([...u,...c.map(i=>id[i])]))}catch{}return c.map(i=>arr[i])}
 // rows: [{p,pts}] indywidualnie albo team: 0|1|-1
 async finish({rows,team,note='',bonus=[]}){let h='';this.idle();store.set('gra',null);bonus.forEach(p=>p.stars++);
  if(team!=null){if(team>=0)this.players.filter(p=>p.team===team).forEach(p=>p.stars+=2);h=`<h1 class="c ${team<0?'':'on'+team}">${team<0?'Remis!':'Wygrywają '+TN[team]+'!'}</h1>`}
  if(rows){rows=[...rows].sort((a,b)=>b.pts-a.pts);if(team==null&&rows[0]?.pts>0)h=`<h1 class="c gold">🏆 ${rows.filter(r=>r.pts===rows[0].pts).map(r=>esc(r.p.name)).join(', ')}</h1>`;const lv=[...new Set(rows.map(r=>r.pts))];rows.forEach(r=>{const s=r.pts>0?[3,2,1][lv.indexOf(r.pts)]||0:0;r.p.stars+=s;r.s=s});
   h+=`<div class="bars">${rows.map(r=>`<div class="bar">${who(r.p)}<span class="dim">${Math.round(r.pts)} pkt ${esc(r.x||'')}</span><b class="gold">${'⭐'.repeat(r.s)}</b></div>`).join('')}</div>`}
  this.stage(h+(note?`<p class="c dim">${note}</p>`:''));P.forEach(me);save();S.playMusic('fun');S.sfx('win');if(team>=0||(rows&&rows[0]?.pts>0))party(true,this.players.filter(p=>team!=null?p.team===team:rows.some(r=>r.p===p&&r.pts===rows[0].pts)));
  const top=(rows||[]).filter(r=>r.pts>0&&r.pts===rows[0].pts).map(r=>r.p.name),w=team!=null?(team<0?null:TN[team]):top.length===1?top[0]:null;this.talk(w?this.line('win',{n:w}):top.length>1&&top.length<rows.length?`Remis na szczycie! Wygrywają: ${top.join(', ')}.`:this.line('tie'));await this.next('Kolejna gra')}}
async function gala(c){const r=P.filter(p=>p.stars||p.on).sort((a,b)=>b.stars-a.stars),t=[0,1].map(t=>P.reduce((s,p)=>s+(p.team===t?p.stars:0),0));c.idle(undefined,'Wielka gala! 🏆','Patrz na telewizor.');c.stage('<h1 class="c">Wielka gala</h1>');await c.say('Panie i panowie, czas na wyniki całego wieczoru!');
 for(let i=r.length-1;i>=0;i--){c.stage(`<h1 class="c">Wielka gala</h1><div class="bars">${r.slice(i).map(p=>`<div class="bar">${who(p)}<span></span><b class="gold">⭐ ${p.stars}</b></div>`).join('')}</div>`+(i?'':`<h2 class="c">${TN[0]} ${t[0]} : ${t[1]} ${TN[1]}</h2>`));c.sfx(i?'pop':'win');if(!i&&r[0]?.stars)party(true,r.filter(p=>p.stars===r[0].stars));await c.wait(1300)}
 const w=r.filter(p=>p.stars&&p.stars===r[0].stars).map(p=>p.name);await c.say(w.length?`Mistrzostwo wieczoru: ${w.join(', ')}! Wielkie brawa! Karp dziękuje i wraca do wanny.`:'Nikt nie ma jeszcze gwiazdek. Najpierw zagrajcie!');await c.next('Menu gier')}
async function launch(id){if(ctx)return;const back=id==='wznow'?savedGame():null;if(id==='wznow'){if(!back)return lobby();id=back.id}const g=GAMES.find(x=>x[0]===id)||['gala','🏆','Wielka gala'],on=online(),need=MIN[id]||2;
 const teams=[0,1].map(t=>on.filter(p=>p.team===t).length),big=id==='kalambury'?2:1;
 if(on.length<need)return S.speak(`Za mało graczy. Do tej gry potrzebuję co najmniej ${need} osób.`);
 if(['familiada','kalambury','quiz'].includes(id)&&Math.min(...teams)<big){if(back)return S.speak('Czekam, aż wrócą gracze z obu drużyn.');if(on.length<big*2)return S.speak('Za mało osób na dwie drużyny.');shuffle(on).forEach((p,i)=>p.team=i%2);P.forEach(me)}
 S.playMusic(id==='gala'?'menu':MUZ[id]||'fun');S.hush();document.body.classList.remove('inlobby');const c=ctx=new Ctx(id,back);document.body.classList.toggle('solo',!TYP[id]&&id!=='gala');$('#where').textContent=g[2];$('#bMenu').hidden=$('#bSkip').hidden=false;bars();strip();let err=null;
 try{await(id==='gala'?gala:(await import(`./games/${id}.js`)).default)(c);window.__done=id}catch(e){if(!(e instanceof Abort)){if(back)store.set('gra',null);console.error(e);err=e;window.__err=String(e.stack||e)}}
 c.dead=true;S.hush();ctx=null;S.playMusic('menu');bars();$('#timer').hidden=true;lobby();save();if(err)S.speak('Coś mi się zacięło w płetwach. Wracamy do menu.')}

/* ---------- start ---------- */
$('#bSkip').onclick=()=>ctx?.skip();// bez okien confirm(): wyrzucałyby z pełnego ekranu i zatrzymywały grę
const sure=(b,t,fn)=>{if(b.dataset.sure){delete b.dataset.sure;clearTimeout(b._t);b.innerHTML=b._o;return fn()}b._o=b.innerHTML;b.dataset.sure=1;b.textContent=t;b._t=setTimeout(()=>{delete b.dataset.sure;b.innerHTML=b._o},3000)};
$('#bMenu').onclick=e=>sure(e.currentTarget,'Na pewno?',()=>ctx?.abort());
$('#bFull').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
let lv=1;try{const x=localStorage.getItem('karp-muzyka');if(x!==null)lv=+x}catch{}if(!S.LEVELS[lv])lv=1;const showLv=()=>{S.setLevel(lv);$('#bMuz').textContent='Muzyka: '+S.LEVELS[lv][0]};showLv();
$('#bMuz').onclick=()=>{lv=(lv+1)%3;try{localStorage.setItem('karp-muzyka',lv)}catch{}showLv()};
let mu=false;$('#bSnd').onclick=e=>{mu=!mu;S.setMuted(mu);e.target.textContent=mu?'🔇':'🔊'};
addEventListener('keydown',e=>{if(ctx&&!e.repeat&&(e.key===' '||e.key==='ArrowRight'||e.key==='PageDown')&&e.target.tagName!=='BUTTON'){e.preventDefault();ctx.skip()}});
navigator.wakeLock?.request('screen').catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)navigator.wakeLock?.request('screen').catch(()=>{})});
$('#stage').innerHTML=`<h1 class="c" style="font-size:6rem">Wieczór z Karpiem</h1><p class="c dim" style="font-size:1.8rem">Osiem gier na telewizor. Telefony są pilotami, przyciskami i mikrofonami.</p><div id="old"></div><div class="row"><button id="go" style="background:var(--gold);color:#10231c;font-size:2.2rem;font-weight:700;padding:1rem 2.4rem">Zaczynamy</button></div><p id="glos" class="c" style="font-size:1.4rem;min-height:3.8rem"></p>`;
let old=saved(),newer=false;
if(old){$('#go').textContent='Gramy dalej';$('#old').innerHTML=`<p class="c gold" style="font-size:1.8rem">Zapisany wieczór: ${[...old.P].sort((a,b)=>b.stars-a.stars).map(p=>esc(p.name)+(p.stars?' ⭐'+(+p.stars||0):'')).join(', ')}</p>`;$('#go').insertAdjacentHTML('afterend','<button id="new">Nowy wieczór</button>');$('#new').onclick=e=>sure(e.currentTarget,'Skasować wyniki?',()=>{store.set('wieczor',null);store.set('gra',null);try{sessionStorage.removeItem('room')}catch{}old=null;$('#go').click()})}
if(!BOTS){// nowsza wersja na serwerze: przed startem wczytaj od razu, w trakcie wieczoru tylko zaproponuj w menu
 fresh().then(v=>{if(!v)return;if(!code)reloadAll(v);else{newer=true;lobby()}});
 setInterval(async()=>{if(!code||newer)return;if(await fresh()){newer=true;lobby()}},60000)}
// ta sama gra otwarta w dwóch kartach: działa tylko najnowsza
const tab=Math.random();let bc=null;try{bc=new BroadcastChannel('karp')}catch{}if(bc)bc.onmessage=e=>{if(!BOTS&&code&&e.data?.code===code&&e.data.tab!==tab){net?.stop?.();code=null;location.replace(location.href)}};
// chwila zwłoki, żeby nie straszyć ostrzeżeniem, zanim przeglądarka wczyta głosy
setTimeout(()=>S.watchVoice((ok,name)=>{const e=$('#glos');if(e)e.innerHTML=ok?'<span class="dim">Głos Karpia: Marek ✓</span>':`<span class="gold">Ta przeglądarka nie ma głosu Marek${name?', Karp zabrzmi jak automat':', Karp będzie tylko pisał'}.<br>Otwórz tę stronę w Microsoft Edge.</span>`}),1500);
$('#go').onclick=async()=>{S.unlock();Ear.earOn();if(!BOTS)document.documentElement.requestFullscreen?.().catch(()=>{});
 if(old){code=old.code;locked=!!old.locked;want=old.pilot||null;P=old.P.slice(0,8).map(p=>({...p,stars:+p.stars||0,on:false,conn:null}))}else code=newCode();if(!BOTS)bc?.postMessage({code,tab});
 if(BOTS){const b=await import('./bots.js');b.default(BOTS,{addPlayer,input,presence,P:()=>P,cmd,FAST,hint:()=>ctx?.hint||[]});fixPilot();window.__launch=launch;window.__state=()=>({ctx:!!ctx,P:P.map(p=>({n:p.name,s:p.stars}))})}
 else net=hostNet({code,onMsg,onClose,onState(s){const o=s==='ok';if(o===netOk)return;netOk=o;if(!ctx)lobby()}});
 save();lobby();S.playMusic('menu');
 // wszystkie gry od razu do pamięci: później start gry nie zależy od internetu
 Promise.all(GAMES.map(g=>import(`./games/${g[0]}.js`))).then(()=>window.__ready=1).catch(()=>{});setTimeout(()=>S.speak(line('hello'),FAST>1),500)};
